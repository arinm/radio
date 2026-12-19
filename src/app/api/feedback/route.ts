import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { ISSUES, dailyIpHash, getRatingSummary } from '@/lib/feedback';
import { checkRateLimit, getClientIp, rateLimitHeaders } from '@/lib/rate-limiter';

const slugSchema = z.string().regex(/^[a-z0-9-]{1,80}$/);
const bodySchema = z
  .object({
    slug: slugSchema,
    rating: z.number().int().min(1).max(5).optional(),
    issue: z.enum(Object.keys(ISSUES) as [keyof typeof ISSUES, ...(keyof typeof ISSUES)[]]).optional(),
  })
  .refine((b) => b.rating !== undefined || b.issue !== undefined, 'rating sau issue');

const FEEDBACK_LIMIT = { max: 10, windowMs: 60_000 };
/** Rows one visitor may write per hour, counted in the DB so the cap holds across serverless instances. */
const FEEDBACK_HOURLY_MAX = 30;

/** GET /api/feedback?slug=magic-fm → { average, count } or null */
export async function GET(request: NextRequest) {
  const slug = slugSchema.safeParse(request.nextUrl.searchParams.get('slug'));
  if (!slug.success) return NextResponse.json({ error: 'slug invalid' }, { status: 400 });
  return NextResponse.json(await getRatingSummary(slug.data), {
    headers: { 'Cache-Control': 'public, s-maxage=60' },
  });
}

/**
 * POST /api/feedback  { slug, rating?: 1–5, issue?: IssueKey }
 * One rating and one report of each kind per station, per visitor, per day.
 */
export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`feedback:${ip}`, FEEDBACK_LIMIT);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Prea multe cereri' }, { status: 429, headers: rateLimitHeaders(limit) });
  }
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'date invalide' }, { status: 400 });
  const { slug, rating, issue } = parsed.data;
  const ipHash = dailyIpHash(ip);

  try {
    // The in-memory limiter above is per instance; this one is shared.
    const lastHour = await prisma.stationFeedback.count({
      where: { ipHash, createdAt: { gte: new Date(Date.now() - 3_600_000) } },
    });
    if (lastHour >= FEEDBACK_HOURLY_MAX) {
      return NextResponse.json({ error: 'Prea multe cereri' }, { status: 429, headers: { 'Retry-After': '3600' } });
    }
  } catch {
    return NextResponse.json({ error: 'Feedbackul nu este disponibil momentan' }, { status: 503 });
  }

  let station: { isActive: boolean } | null;
  try {
    station = await prisma.station.findUnique({ where: { slug }, select: { isActive: true } });
  } catch {
    return NextResponse.json({ error: 'Feedbackul nu este disponibil momentan' }, { status: 503 });
  }
  if (!station?.isActive) return NextResponse.json({ error: 'post negăsit' }, { status: 404 });

  const since = new Date(Date.now() - 86_400_000);
  try {
    const already = await prisma.stationFeedback.findFirst({
      where: {
        stationSlug: slug,
        ipHash,
        createdAt: { gte: since },
        ...(rating !== undefined ? { rating: { not: null } } : { issue }),
      },
      select: { id: true },
    });
    if (!already) {
      await prisma.stationFeedback.create({ data: { stationSlug: slug, rating: rating ?? null, issue: issue ?? null, ipHash } });
    }
    return NextResponse.json({ ok: true, duplicate: Boolean(already), summary: await getRatingSummary(slug) });
  } catch {
    return NextResponse.json({ error: 'Feedbackul nu este disponibil momentan' }, { status: 503 });
  }
}
