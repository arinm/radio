/**
 * Insert the new stations described in src/data/station-details/*.json (the
 * files with a "seed" block) into the database.
 *
 * Create-only: a slug that already exists is skipped, never updated, so
 * existing stations are not touched. Safe to run again.
 *
 *   npx tsx prisma/add-stations.ts            # dry run: prints what it would add
 *   npx tsx prisma/add-stations.ts --write    # inserts
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { config } from 'dotenv';
import { createPrismaClient } from '../src/lib/prisma-client';
import type { StationDetails } from '../src/types';

// Prisma 7 no longer loads env files; .env.local (vercel env pull) wins over .env.
config({ path: ['.env.local', '.env'], quiet: true });
const prisma = createPrismaClient();
const DIR = join(__dirname, '..', 'src', 'data', 'station-details');
const SCORE = { high: 55, medium: 35, low: 20 } as const;

async function main() {
  const write = process.argv.includes('--write');
  const files = readdirSync(DIR).filter((f) => f.endsWith('.json'));
  const fresh = files
    .map((f) => JSON.parse(readFileSync(join(DIR, f), 'utf8')) as StationDetails)
    .filter((d) => d.seed);

  const existing = new Set(
    (await prisma.station.findMany({ select: { slug: true } })).map((s: { slug: string }) => s.slug),
  );
  const toAdd = fresh.filter((d) => !existing.has(d.slug));
  console.log(`${fresh.length} new-station files, ${toAdd.length} not in the DB yet.`);

  for (const d of toAdd) {
    const s = d.seed!;
    const data = {
      name: d.name!,
      slug: d.slug,
      streamUrl: s.streamUrl,
      streamUrlBackup: null,
      homepage: s.homepage,
      description: d.description ?? null,
      genres: JSON.stringify(s.genres),
      city: d.city ?? null,
      region: d.region ?? null,
      language: s.language || 'ro',
      logoUrl: s.logoUrl,
      bitrate: null,
      codec: null,
      frequency: s.frequency,
      isActive: true,
      isFeatured: false,
      listenScore: SCORE[s.popularity] ?? 20,
      socialLinks: d.social ? JSON.stringify(d.social) : null,
    };
    console.log(`${write ? 'add ' : 'would add '} ${d.country} ${d.slug} (${d.name})`);
    if (write) await prisma.station.create({ data });
  }
  if (!write) console.log('\nDry run. Run again with --write to insert.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
