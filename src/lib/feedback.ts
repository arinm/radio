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

/**
 * The part of an IP that identifies one visitor: the whole IPv4 address, or the /64
 * prefix of an IPv6 address (one home or phone gets a whole /64 and can rotate inside it).
 */
function visitorKey(ip: string): string {
  const v4 = ip.match(/^(?:::ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/i);
  if (v4) return v4[1];
  if (!ip.includes(':')) return ip;
  const [head, tail = ''] = ip.toLowerCase().split('%')[0].split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const groups = ip.includes('::')
    ? [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right]
    : left;
  return `${groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, '')).join(':')}::/64`;
}

/** A salted per-day hash of the visitor's IP: enough to limit repeat votes, not to identify anyone. */
export function dailyIpHash(ip: string): string {
  const salt = process.env.FEEDBACK_SALT || process.env.CRON_SECRET || 'radiovibe';
  const day = new Date().toISOString().slice(0, 10);
  return createHash('sha256').update(`${salt}:${day}:${visitorKey(ip)}`).digest('hex').slice(0, 32);
}
