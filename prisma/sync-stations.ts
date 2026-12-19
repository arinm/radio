/**
 * Sync stream URLs, genres and the active flag from the seed into the DB.
 * Unlike seed.ts it leaves descriptions (seed-descriptions.ts) and everything else untouched.
 * Run with: npx tsx prisma/sync-stations.ts
 */
import { config } from 'dotenv';
import { createPrismaClient } from '../src/lib/prisma-client';
import { seedStationsExtended } from '../src/data/seed-stations-extended';

// Prisma 7 no longer loads env files; .env.local (vercel env pull) wins over .env.
config({ path: ['.env.local', '.env'], quiet: true });
const prisma = createPrismaClient();

async function main() {
  let updated = 0;
  for (const station of seedStationsExtended) {
    const result = await prisma.station.updateMany({
      where: { slug: station.slug },
      data: {
        streamUrl: station.streamUrl,
        streamUrlBackup: station.streamUrlBackup,
        genres: JSON.stringify(station.genres),
        isActive: station.isActive,
      },
    });
    if (result.count === 0) console.warn(`Not in DB, skipped: ${station.slug}`);
    updated += result.count;
  }
  console.log(`Synced ${updated} stations.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
