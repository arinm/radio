/**
 * Listener feedback on station pages: 1–5 ratings and problem reports.
 * Reads are wrapped so pages render without ratings if the table is missing.
 */
import { createHash } from 'node:crypto';
import { prisma } from './db';

export const ISSUES = {
  'nu-porneste': 'Nu pornește',
  'se-opreste': 'Se oprește sau se întrerupe',
  'sunet-slab': 'Sunet slab',
  'prea-multe-reclame': 'Prea multe reclame',
  'alt-post': 'Se aude alt post',
} as const;

export type IssueKey = keyof typeof ISSUES;

export interface RatingSummary {
  average: number;
  count: number;
}

/** Ratings shown (and put in schema.org) only from this many votes up. */
export const MIN_RATINGS_SHOWN = 3;

export async function getRatingSummary(slug: string): Promise<RatingSummary | null> {
  try {
    const agg = await prisma.stationFeedback.aggregate({
      where: { stationSlug: slug, rating: { not: null } },
      _avg: { rating: true },
      _count: { rating: true },
    });
    const count = agg._count.rating;
    if (!count) return null;
    return { average: Math.round((agg._avg.rating ?? 0) * 10) / 10, count };
  } catch {
    return null;
  }
}

/** A salted per-day hash of the IP: enough to limit repeat votes, not to identify anyone. */
export function dailyIpHash(ip: string): string {
  const salt = process.env.FEEDBACK_SALT || process.env.CRON_SECRET || 'radiovibe';
  const day = new Date().toISOString().slice(0, 10);
  return createHash('sha256').update(`${salt}:${day}:${ip}`).digest('hex').slice(0, 32);
}
