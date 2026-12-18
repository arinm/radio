import type { MetadataRoute } from 'next';
import { getStationSitemapEntries, getGenresWithCounts } from '@/lib/stations';
import { getCityPages } from '@/lib/city-pages';
import { COUNTRIES } from '@/lib/countries';
import { slugsForCountry } from '@/lib/station-details';
import { prisma } from '@/lib/db';
import { BLOG_POSTS } from '@/lib/blog';
import { SITE_URL, CONTENT_LAST_UPDATED } from '@/lib/constants';

// Stations live in the DB, so refresh hourly instead of freezing the list at build time.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [stations, genres] = await Promise.all([getStationSitemapEntries(), getGenresWithCounts()]);

  // Stable content date for config-driven pages (genres/cities/static), so we
  // never stamp the crawl date on every URL — Google discounts `lastmod` that
  // always equals "now". Stations use their real per-record `updatedAt`.
  const contentDate = new Date(CONTENT_LAST_UPDATED);
  // Newest station change = a meaningful lastmod for the listing/home pages.
  const newestStationUpdate = stations.reduce<Date>(
    (latest, s) => (s.updatedAt > latest ? s.updatedAt : latest),
    contentDate,
  );

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: newestStationUpdate,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${SITE_URL}/cauta-radio-romania`,
      lastModified: newestStationUpdate,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/radio-genuri`,
      lastModified: contentDate,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/radio-orase`,
      lastModified: contentDate,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/blog`,
      lastModified: contentDate,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/despre`,
      lastModified: contentDate,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: contentDate,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/mod-condus`,
      lastModified: contentDate,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/instaleaza`,
      lastModified: contentDate,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
  ];

  const stationPages: MetadataRoute.Sitemap = stations.map(({ slug, updatedAt }) => ({
    url: `${SITE_URL}/radio/${slug}-online`,
    lastModified: updatedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const genrePages: MetadataRoute.Sitemap = genres.map((genre) => ({
    url: `${SITE_URL}/radio-genuri/${genre.slug}`,
    lastModified: contentDate,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  const cityPages: MetadataRoute.Sitemap = getCityPages().map((city) => ({
    url: `${SITE_URL}/radio-orase/${city.slug}`,
    lastModified: contentDate,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  // Country hubs that have stations (their station lists come from the curated details).
  const countryPages: MetadataRoute.Sitemap = COUNTRIES.filter((c) => slugsForCountry(c.code).length > 0).map(
    (c) => ({
      url: c.code === 'MD' ? `${SITE_URL}/radio-moldova` : `${SITE_URL}/radio-international/${c.slug}`,
      lastModified: contentDate,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }),
  );
  if (countryPages.length > 0) {
    countryPages.push({
      url: `${SITE_URL}/radio-international`,
      lastModified: contentDate,
      changeFrequency: 'weekly',
      priority: 0.6,
    });
  }

  const blogPages: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  // Playlist pages only for stations with songs in the last 2 days (the others are noindex).
  let playlistPages: MetadataRoute.Sitemap = [];
  try {
    const recent: { stationSlug: string; playedAt: Date }[] = await prisma.songPlay.findMany({
      where: { playedAt: { gte: new Date(Date.now() - 2 * 86_400_000) } },
      distinct: ['stationSlug'],
      orderBy: [{ stationSlug: 'asc' }, { playedAt: 'desc' }],
      select: { stationSlug: true, playedAt: true },
    });
    const active = new Set(stations.map((s) => s.slug));
    playlistPages = recent
      .filter((r) => active.has(r.stationSlug))
      .map((r) => ({
        url: `${SITE_URL}/radio/${r.stationSlug}-online/playlist`,
        lastModified: r.playedAt,
        changeFrequency: 'hourly' as const,
        priority: 0.5,
      }));
  } catch {
    // SongPlay table not created yet: no playlist pages.
  }

  return [...staticPages, ...stationPages, ...genrePages, ...cityPages, ...countryPages, ...blogPages, ...playlistPages];
}
