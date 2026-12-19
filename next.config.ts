import type { NextConfig } from 'next';

// Content Security Policy, static (no nonce, so pages stay prerendered and cached).
// 'unsafe-inline' scripts: Next.js inline bootstrap and the next-themes script need it without a nonce.
// Streams come from many hosts over HTTPS: hls.js fetches them (connect-src) and plays them
// through MediaSource blobs (media-src), with its transmuxing worker on a blob: URL (worker-src);
// it also loads an empty `data:,WEBVTT` caption track.
// GA4 loads gtag.js from googletagmanager.com after consent and sends hits to google-analytics.com.
const isDev = process.env.NODE_ENV !== 'production';
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com https://*.g.doubleclick.net https://www.google.com",
  "font-src 'self'",
  "connect-src 'self' https: https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
  "media-src 'self' https: blob: data:",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const nextConfig: NextConfig = {
  // Performance: Enable React strict mode for catching issues early
  reactStrictMode: true,

  // Service worker cache generation: the deployed commit on Vercel, a fixed value elsewhere.
  env: {
    NEXT_PUBLIC_SW_VERSION: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 12) || 'v2',
  },

  // Images: every logo is local (/logos). No remotePatterns, so /_next/image
  // cannot be used to optimize images from other sites on our quota.
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 86400, // 24h
  },

  // Performance: Enable compression
  compress: true,

  // Security: Strict powered-by header removal
  poweredByHeader: false,

  // SEO: Trailing slash consistency
  trailingSlash: false,

  // Performance: Output standalone for Docker deployments
  output: 'standalone',

  // Security headers
  async headers() {
    const securityHeaders = [
      { key: 'Content-Security-Policy', value: contentSecurityPolicy },
      { key: 'X-DNS-Prefetch-Control', value: 'on' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=(), payment=()',
      },
    ];

    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
      {
        // Cache static assets aggressively
        source: '/icons/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },

  // Redirects for SEO consistency
  async redirects() {
    return [
      {
        source: '/home',
        destination: '/',
        permanent: true,
      },
      // Old routes to new SEO-friendly routes
      {
        source: '/browse',
        destination: '/cauta-radio-romania',
        permanent: true,
      },
      {
        source: '/station/:slug',
        destination: '/radio/:slug-online',
        permanent: true,
      },
      // Renamed genre; listed before the /genre and /gen rules so old URLs take one hop
      {
        source: '/:prefix(radio-genuri|genre|gen)/religioas',
        destination: '/radio-genuri/religios',
        permanent: true,
      },
      {
        source: '/genre',
        destination: '/radio-genuri',
        permanent: true,
      },
      {
        source: '/genre/:slug',
        destination: '/radio-genuri/:slug',
        permanent: true,
      },
      {
        source: '/gen',
        destination: '/radio-genuri',
        permanent: true,
      },
      {
        source: '/gen/:slug',
        destination: '/radio-genuri/:slug',
        permanent: true,
      },
      {
        source: '/favorites',
        destination: '/radio-favorite',
        permanent: true,
      },
      {
        source: '/favorite',
        destination: '/radio-favorite',
        permanent: true,
      },
      {
        source: '/search',
        destination: '/cauta',
        permanent: true,
      },
      // Renamed slugs
      {
        source: '/blog/istoria-radioulului-romanesc',
        destination: '/blog/istoria-radioului-romanesc',
        permanent: true,
      },
      // Retired stations (set inactive in the DB) go to their closest live page.
      // Listed before the -online rule below so old URLs take one hop.
      {
        source: '/radio/:slug(magic-sunset|magic-sunset-online)',
        destination: '/radio/magic-fm-online',
        permanent: true,
      },
      // Station URLs always end in -online; the lookahead keeps this from looping.
      {
        source: '/radio/:slug((?!.*-online$)[^/]+)',
        destination: '/radio/:slug-online',
        permanent: true,
      },
    ];
  },

  // Experimental features — only stable, security-reviewed ones
  experimental: {
    // Optimize server component payloads
    optimizePackageImports: ['lucide-react'],
  },
};

export default nextConfig;
