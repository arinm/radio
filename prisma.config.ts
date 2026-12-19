import { config } from 'dotenv';
import { defineConfig } from 'prisma/config';

// Prisma 7 no longer loads .env files itself. .env.local (from `vercel env pull`) wins over .env;
// on Vercel the variables come from the environment and neither file exists.
config({ path: ['.env.local', '.env'], quiet: true });

export default defineConfig({
  schema: 'prisma/schema.prisma',
  datasource: {
    // Direct postgres:// URL, used by `prisma db push` / `migrate`. `prisma generate` needs no URL,
    // so an unset variable must not fail the Vercel build (env() would throw).
    url: process.env.DATABASE_URL ?? '',
  },
});
