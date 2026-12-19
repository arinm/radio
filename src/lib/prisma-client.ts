import { PrismaClient } from '../generated/prisma/client';
import { withAccelerate } from '@prisma/extension-accelerate';

// Prisma Postgres is reached over Accelerate (prisma+postgres:// via HTTPS), which works from
// Vercel builds and serverless. Prisma still serves Accelerate for Prisma Postgres, with at least
// 30 days' notice before a cutoff; moving off it means @prisma/adapter-pg and a pooled URL.
// No side effects on import: the app keeps one instance in db.ts, the scripts in prisma/ make their own.
export function createPrismaClient() {
  const accelerateUrl = process.env.PRISMA_DATABASE_URL;
  if (!accelerateUrl) throw new Error('PRISMA_DATABASE_URL is not set');
  return new PrismaClient({
    accelerateUrl,
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  }).$extends(withAccelerate());
}
