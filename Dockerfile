# Multi-stage build for production deployment
# Based on Next.js official Docker example

# --- Stage 1: Dependencies ---
FROM node:26-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json ./
# All dependencies: the build needs the dev tools (prisma, typescript, tailwind).
# Scripts skipped: postinstall runs prisma generate, which needs the schema (build stage).
RUN npm ci --ignore-scripts

# --- Stage 2: Build ---
FROM node:26-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build Next.js. Static pages read the database while building, so the Accelerate URL
# comes in as a build secret (not baked into the image):
#   docker build --secret id=prisma_url,env=PRISMA_DATABASE_URL -t radiovibe .
ENV NEXT_TELEMETRY_DISABLED=1
RUN --mount=type=secret,id=prisma_url PRISMA_DATABASE_URL="$(cat /run/secrets/prisma_url)" npm run build

# --- Stage 3: Production ---
FROM node:26-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Security: run as non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy built assets
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Prisma 7 + Accelerate: the generated client is bundled into the standalone server and
# there is no query engine to copy. Run with -e PRISMA_DATABASE_URL=...

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
