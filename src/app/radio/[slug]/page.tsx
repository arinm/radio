import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Globe, MapPin, Signal, ExternalLink, Radio } from 'lucide-react';
import { getStationBySlug, getSimilarStations, getAllStationSlugs } from '@/lib/stations';
import { StationGrid } from '@/components/StationGrid';
import { FAQSection } from '@/components/FAQSection';
import { StationListenPill, StationPlayButton } from './StationPlayButton';
import { ShareButton } from '@/components/station/ShareButton';
import { NowPlaying } from '@/components/station/NowPlaying';
import { StationFeedback } from '@/components/station/StationFeedback';
import { StationDetailsSections } from '@/components/station/StationDetailsSections';
import { cityCount, getStationDetails } from '@/lib/station-details';
import { getNowPlaying, getRecentSongs } from '@/lib/now-playing';
import { getRatingSummary, MIN_RATINGS_SHOWN } from '@/lib/feedback';
import {
  stationTitle,
  stationDescription,
  stationCanonical,
  stationJsonLd,
  breadcrumbJsonLd,
  openGraphMeta,
  faqJsonLd,
  generateStationFAQs,
  primaryFrequency,
} from '@/lib/seo';
import { SITE_URL, GENRES } from '@/lib/constants';
import { sanitizeUrl } from '@/lib/url-sanitizer';

// 10 minutes: keeps the server-rendered "Acum se aude" list reasonably fresh.
export const revalidate = 600;

interface StationPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getAllStationSlugs();
  // Add -online suffix to all slugs for SEO-friendly URLs
  return slugs.map((slug) => ({ slug: `${slug}-online` }));
}

// Helper to strip -online suffix from URL slug to get DB slug
function getDbSlug(urlSlug: string): string {
  return urlSlug.endsWith('-online') ? urlSlug.slice(0, -7) : urlSlug;
}

export async function generateMetadata({ params }: StationPageProps): Promise<Metadata> {
  const { slug: urlSlug } = await params;
  const dbSlug = getDbSlug(urlSlug);
  const station = await getStationBySlug(dbSlug);
  if (!station || !station.isActive) return { title: 'Post de radio negasit' };

  const details = getStationDetails(station.slug);
  const title = stationTitle(station, details);
  const description = stationDescription(station, details);
  const canonical = stationCanonical(station.slug);

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: openGraphMeta({ title, description, url: canonical, image: station.logoUrl || undefined }),
    twitter: { card: 'summary', title, description },
  };
}

export default async function StationPage({ params }: StationPageProps) {
  const { slug: urlSlug } = await params;
  const dbSlug = getDbSlug(urlSlug);
  const station = await getStationBySlug(dbSlug);
  // Unknown or deactivated station: real 404 (no loading.tsx, so the status sticks)
  if (!station || !station.isActive) notFound();

  const details = getStationDetails(station.slug);
  const [similarStations, nowPlaying, recentSongs, rating] = await Promise.all([
    getSimilarStations(station),
    getNowPlaying(station.slug),
    getRecentSongs(station.slug, 10),
    getRatingSummary(station.slug),
  ]);
  const toJson = (s: { artist: string | null; title: string; playedAt: Date }) => ({
    artist: s.artist,
    title: s.title,
    playedAt: s.playedAt.toISOString(),
  });

  const breadcrumbs = [
    { name: 'Acasă', url: SITE_URL },
    { name: 'Posturi radio', url: `${SITE_URL}/cauta-radio-romania` },
    { name: station.name, url: stationCanonical(station.slug) },
  ];

  const homepage = sanitizeUrl(station.homepage);

  // Brand color for dynamic theming (fallback to primary-like blue)
  const bc = station.brandColor || '#6366f1';

  // The "what's playing" question only where we actually have a playlist.
  const stationFaqs = generateStationFAQs(station, details).filter(
    (f) => recentSongs.length > 0 || !f.question.startsWith('Ce melodie'),
  );
  const frequency = primaryFrequency(station, details);
  const ld = stationJsonLd(station, details);
  if (rating && rating.count >= MIN_RATINGS_SHOWN) {
    Object.assign(ld['@graph'][0], {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: rating.average,
        ratingCount: rating.count,
        bestRating: 5,
        worstRating: 1,
      },
    });
  }

  return (
    <>
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(breadcrumbs)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(stationFaqs)) }}
      />

      {/* Hero Section with Decorative Background */}
      <section className="relative overflow-hidden">
        {/* Gradient Background — uses station brand color */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(135deg, ${bc}22 0%, ${bc}0a 40%, transparent 70%)`,
          }}
        />

        {/* Decorative Blobs in station brand colors */}
        <div
          className="absolute -left-20 -top-20 h-72 w-72 rounded-full blur-3xl"
          style={{ backgroundColor: `${bc}1a` }}
        />
        <div
          className="absolute -right-20 top-10 h-60 w-60 rounded-full blur-3xl"
          style={{ backgroundColor: `${bc}15` }}
        />
        <div
          className="absolute bottom-0 left-1/3 h-48 w-48 rounded-full blur-3xl"
          style={{ backgroundColor: `${bc}12` }}
        />

        {/* Dot Pattern — tinted with brand color */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, ${bc}40 1px, transparent 0)`,
            backgroundSize: '24px 24px',
          }}
        />

        {/* Large Faded Logo in Background */}
        {station.logoUrl && (
          <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/4 opacity-[0.07] pointer-events-none select-none">
            <Image
              src={station.logoUrl}
              alt=""
              width={400}
              height={400}
              className="h-[400px] w-[400px] object-contain blur-sm"
              aria-hidden="true"
            />
          </div>
        )}

        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-6">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-foreground transition-colors">Acasă</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/cauta-radio-romania" className="hover:text-foreground transition-colors">Posturi radio</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="truncate font-medium text-foreground">{station.name}</li>
            </ol>
          </nav>

          {/* Station Header */}
          <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-start">
            {/* Logo + Info */}
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start lg:flex-1">
              {/* Station Logo */}
              <div className="relative">
                <div
                  className="absolute -inset-2 rounded-2xl blur-xl"
                  style={{
                    background: `linear-gradient(135deg, ${bc}33, ${bc}1a)`,
                  }}
                />
                <div
                  className="relative flex h-32 w-32 items-center justify-center rounded-2xl border bg-card/80 shadow-2xl backdrop-blur-sm sm:h-40 sm:w-40"
                  style={{ borderColor: `${bc}30` }}
                >
                  {station.logoUrl ? (
                    <Image
                      src={station.logoUrl}
                      alt={`${station.name} logo`}
                      width={140}
                      height={140}
                      className="h-28 w-28 object-contain p-2 sm:h-36 sm:w-36"
                      priority
                    />
                  ) : (
                    <Radio className="h-16 w-16 sm:h-20 sm:w-20" style={{ color: bc }} />
                  )}
                </div>
              </div>

              {/* Station Info */}
              <div className="text-center sm:text-left">
                <h1 className="text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
                  Ascultă {station.name} <span className="text-primary">Live Online</span>
                </h1>

                <StationListenPill station={station} />

                <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-sm text-muted-foreground sm:justify-start">
                  {station.city && (
                    <span className="flex items-center gap-1.5 rounded-full bg-card/50 px-3 py-1 backdrop-blur-sm">
                      <MapPin className="h-4 w-4" style={{ color: bc }} />
                      {station.city}{station.region ? `, ${station.region}` : ''}
                    </span>
                  )}
                  {frequency && (
                    <a
                      href={details && details.frequencies.length > 1 ? '#frecvente' : undefined}
                      className="flex items-center gap-1.5 rounded-full bg-card/50 px-3 py-1 backdrop-blur-sm"
                    >
                      <Signal className="h-4 w-4" style={{ color: bc }} />
                      {frequency}
                      {details && cityCount(details.frequencies) > 1 && ` · ${cityCount(details.frequencies)} orașe`}
                    </a>
                  )}
                  {station.codec && station.bitrate && (
                    <span className="rounded-full bg-card/50 px-3 py-1 backdrop-blur-sm">
                      {station.codec.toUpperCase()} {station.bitrate}kbps
                    </span>
                  )}
                </div>

                {/* Genres */}
                {station.genres.length > 0 && (
                  <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                    {station.genres.map((genre) => {
                      const genreInfo = GENRES[genre];
                      return (
                        <Link
                          key={genre}
                          href={`/radio-genuri/${genre}`}
                          className="rounded-full px-4 py-1.5 text-sm font-medium transition-all hover:scale-105"
                          style={{
                            backgroundColor: `${bc}18`,
                            color: bc,
                          }}
                        >
                          {genreInfo?.nameRo || genre}
                        </Link>
                      );
                    })}
                  </div>
                )}

                {/* Description */}
                {station.description && (
                  <p className="mt-4 max-w-2xl text-base text-muted-foreground">
                    {station.description}
                  </p>
                )}

                {/* Links */}
                <div className="mt-6 flex flex-wrap justify-center gap-3 sm:justify-start">
                  {homepage && (
                    <a
                      href={homepage}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 rounded-xl border border-border/50 bg-card/50 px-4 py-2.5 text-sm font-medium text-muted-foreground backdrop-blur-sm transition-all hover:bg-card hover:text-foreground hover:shadow-lg"
                    >
                      <Globe className="h-4 w-4" />
                      Website oficial
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <ShareButton
                    url={stationCanonical(station.slug)}
                    title={`Ascultă ${station.name} live`}
                    className="flex items-center gap-1.5 rounded-xl border border-border/50 bg-card/50 px-4 py-2.5 text-sm font-medium text-muted-foreground backdrop-blur-sm transition-all hover:bg-card hover:text-foreground hover:shadow-lg"
                  />
                </div>
              </div>
            </div>

            {/* Play Card with Glassmorphism */}
            <div className="flex justify-center lg:justify-end">
              <div className="relative">
                <div
                  className="absolute -inset-1 rounded-2xl blur-lg opacity-50"
                  style={{
                    background: `linear-gradient(135deg, ${bc}4d, ${bc}26)`,
                  }}
                />
                <div className="relative">
                  <StationPlayButton station={station} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Wave Decoration */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-background to-transparent" />
      </section>

      {/* Now playing, details, feedback */}
      <div className="mx-auto max-w-7xl space-y-14 px-4 py-8">
        <NowPlaying
          slug={station.slug}
          urlSlug={urlSlug}
          stationName={station.name}
          initialNow={nowPlaying ? toJson(nowPlaying) : null}
          initialRecent={recentSongs.map(toJson)}
        />
        {details && <StationDetailsSections station={station} details={details} />}
        <StationFeedback
          slug={station.slug}
          stationName={station.name}
          initialSummary={rating}
          minShown={MIN_RATINGS_SHOWN}
        />
      </div>

      {/* FAQ Section */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <FAQSection
          faqs={stationFaqs}
          title={`Întrebări frecvente despre ${station.name}`}
        />
      </section>

      {/* Similar Stations */}
      {similarStations.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12">
          <div className="mb-8 flex items-center gap-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
            <h2 className="text-2xl font-bold text-foreground">Posturi similare</h2>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
          </div>
          <StationGrid stations={similarStations} />
        </section>
      )}
    </>
  );
}
