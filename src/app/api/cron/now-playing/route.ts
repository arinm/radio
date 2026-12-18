import { NextResponse, type NextRequest } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { prisma } from '@/lib/db';
import { fetchStreamTitle, parseStreamTitle } from '@/lib/now-playing';
import { getStationDetails } from '@/lib/station-details';

// Node runtime (raw sockets) and room for slow streams.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const CONCURRENCY = 16;
const STREAM_TIMEOUT_MS = 5_000;
const BUDGET_MS = 40_000;
const RETENTION_DAYS = 30;

function authorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = request.headers.get('authorization') ?? '';
  const expected = `Bearer ${secret}`;
  return given.length === expected.length && timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

/**
 * GET /api/cron/now-playing  (header: Authorization: Bearer $CRON_SECRET)
 *
 * Called every minute by an external cron (cron-job.org). Stations are split
 * into NOW_PLAYING_SHARDS groups (default 2) and each call reads one group,
 * so every station is checked every N minutes. Writes a SongPlay only when
 * the song changed, skips ads and station IDs, and prunes old rows hourly.
 */
export async function GET(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const started = Date.now();
  const shards = Math.max(1, Number(process.env.NOW_PLAYING_SHARDS) || 2);
  const minute = Math.floor(started / 60_000);
  const shard = minute % shards;

  type Row = { slug: string; name: string; streamUrl: string };
  const stations = (
    (await prisma.station.findMany({
      where: { isActive: true },
      select: { slug: true, name: true, streamUrl: true },
      orderBy: { slug: 'asc' },
    })) as Row[]
  ).filter(
    (s, i) =>
      i % shards === shard && !s.streamUrl.includes('.m3u8') && getStationDetails(s.slug)?.icy !== 'skip',
  );

  // The last stored song per station, to skip repeats. DISTINCT ON runs in
  // Postgres on the (stationSlug, playedAt) index; Prisma's `distinct` would
  // fetch every row of the last 30 days and dedupe in memory.
  type Last = { stationSlug: string; artist: string | null; title: string };
  const slugs = stations.map((s) => s.slug);
  const last: Last[] = slugs.length
    ? await prisma.$queryRaw<Last[]>`
        SELECT DISTINCT ON ("stationSlug") "stationSlug", "artist", "title"
        FROM "SongPlay"
        WHERE "stationSlug" = ANY(${slugs}) AND "playedAt" > ${new Date(started - 86_400_000)}
        ORDER BY "stationSlug", "playedAt" DESC`
    : [];
  const lastBySlug = new Map(last.map((l) => [l.stationSlug, `${l.artist ?? ''}|${l.title}`]));

  const toWrite: { stationSlug: string; artist: string | null; title: string }[] = [];
  let read = 0;
  let queue = 0;
  async function worker() {
    while (queue < stations.length && Date.now() - started < BUDGET_MS) {
      const s = stations[queue++];
      const raw = await fetchStreamTitle(s.streamUrl, STREAM_TIMEOUT_MS);
      if (raw === null) continue;
      read++;
      const song = parseStreamTitle(raw, s.name, getStationDetails(s.slug)?.icy);
      if (!song) continue;
      if (lastBySlug.get(s.slug) === `${song.artist ?? ''}|${song.title}`) continue;
      toWrite.push({ stationSlug: s.slug, ...song });
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  if (toWrite.length) await prisma.songPlay.createMany({ data: toWrite });

  let pruned = 0;
  if (minute % 60 === 0) {
    const res = await prisma.songPlay.deleteMany({
      where: { playedAt: { lt: new Date(started - RETENTION_DAYS * 86_400_000) } },
    });
    pruned = res.count;
  }

  return NextResponse.json({
    shard: `${shard + 1}/${shards}`,
    stations: stations.length,
    withMetadata: read,
    newSongs: toWrite.length,
    pruned,
    ms: Date.now() - started,
  });
}
