import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getNowPlaying, getRecentSongs } from '@/lib/now-playing';
import { checkRateLimit, getClientIp, rateLimitHeaders } from '@/lib/rate-limiter';
import { RATE_LIMIT } from '@/lib/constants';

const slugSchema = z.string().regex(/^[a-z0-9-]{1,80}$/);

/**
 * GET /api/now-playing?slug=magic-fm
 * The song on air now (seen in the last 15 minutes) and the last 10 songs.
 * Read-only from the SongPlay table the cron fills; never touches the stream.
 */
export async function GET(request: NextRequest) {
  const limit = checkRateLimit(`now-playing:${getClientIp(request)}`, RATE_LIMIT.API);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Prea multe cereri' }, { status: 429, headers: rateLimitHeaders(limit) });
  }
  const slug = slugSchema.safeParse(request.nextUrl.searchParams.get('slug'));
  if (!slug.success) return NextResponse.json({ error: 'slug invalid' }, { status: 400 });

  const [now, recent] = await Promise.all([getNowPlaying(slug.data), getRecentSongs(slug.data, 10)]);
  return NextResponse.json(
    { now, recent },
    { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60' } },
  );
}
