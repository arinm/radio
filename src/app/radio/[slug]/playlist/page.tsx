import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Music2, TrendingUp, Clock } from 'lucide-react';
import { getStationBySlug, getAllStationSlugs } from '@/lib/stations';
import { getNowPlaying, getSongsSince, getTopSongs, playTime } from '@/lib/now-playing';
import { breadcrumbJsonLd, openGraphMeta, stationCanonical } from '@/lib/seo';
import { SITE_URL } from '@/lib/constants';
import { StationPlayButton } from '../StationPlayButton';

export const revalidate = 300;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getAllStationSlugs();
  return slugs.map((slug) => ({ slug: `${slug}-online` }));
}

const dbSlug = (urlSlug: string) => (urlSlug.endsWith('-online') ? urlSlug.slice(0, -7) : urlSlug);
const playlistUrl = (slug: string) => `${stationCanonical(slug)}/playlist`;
const DAY_MS = 86_400_000;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const station = await getStationBySlug(dbSlug(slug));
  if (!station || !station.isActive) return { title: 'Playlist negăsit' };
  const songs = await getSongsSince(station.slug, new Date(Date.now() - DAY_MS), 1);
  const title = `Playlist ${station.name} azi - Ce melodii s-au difuzat`;
  const description = `Ce melodie se aude acum la ${station.name}, toate piesele difuzate în ultimele 24 de ore și topul săptămânii. Actualizat la câteva minute.`;
  const url = playlistUrl(station.slug);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: openGraphMeta({ title, description, url, image: station.logoUrl || undefined }),
    // Without songs yet this would be an empty page: keep it out of the index until it has some.
    ...(songs.length === 0 && { robots: { index: false, follow: true } }),
  };
}

export default async function PlaylistPage({ params }: Props) {
  const { slug: urlSlug } = await params;
  const station = await getStationBySlug(dbSlug(urlSlug));
  if (!station || !station.isActive) notFound();

  const [now, day, top] = await Promise.all([
    getNowPlaying(station.slug),
    // eslint-disable-next-line react-hooks/purity -- server component, one render per ISR revalidation
    getSongsSince(station.slug, new Date(Date.now() - DAY_MS), 400),
    getTopSongs(station.slug, 7, 20),
  ]);
  const url = playlistUrl(station.slug);
  const breadcrumbs = [
    { name: 'Acasă', url: SITE_URL },
    { name: station.name, url: stationCanonical(station.slug) },
    { name: 'Playlist', url },
  ];
  const playlistLd = {
    '@context': 'https://schema.org',
    '@type': 'MusicPlaylist',
    name: `Playlist ${station.name} - ultimele 24 de ore`,
    url,
    numTracks: day.length,
    track: day.slice(0, 50).map((s) => ({
      '@type': 'MusicRecording',
      name: s.title,
      ...(s.artist && { byArtist: { '@type': 'MusicGroup', name: s.artist } }),
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(breadcrumbs)) }} />
      {day.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(playlistLd) }} />
      )}
      <div className="mx-auto max-w-5xl px-4 py-12">
        <nav className="text-muted-foreground mb-6 text-sm" aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-foreground">Acasă</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={`/radio/${station.slug}-online`} className="hover:text-foreground">{station.name}</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-foreground font-medium">Playlist</li>
          </ol>
        </nav>

        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-foreground text-3xl font-bold sm:text-4xl">Playlist {station.name}: ce s-a difuzat azi</h1>
            <p className="text-muted-foreground mt-3 max-w-2xl">
              Melodiile difuzate la {station.name} în ultimele 24 de ore, cu ora la care au rulat, și cele mai
              difuzate piese din ultimele 7 zile. Lista se actualizează la câteva minute, din datele transmise de
              streamul postului.
            </p>
            <p className="mt-5 flex items-start gap-3">
              <Music2 className="text-primary mt-1 h-5 w-5 shrink-0" />
              {now ? (
                <span>
                  <span className="text-muted-foreground block text-xs uppercase tracking-wide">Acum se aude</span>
                  <span className="text-foreground text-lg font-semibold">{now.title}</span>
                  {now.artist && <span className="text-muted-foreground"> · {now.artist}</span>}
                </span>
              ) : (
                <span className="text-muted-foreground">Acum e o pauză, o emisiune sau publicitate.</span>
              )}
            </p>
          </div>
          <div className="flex justify-center">
            <StationPlayButton station={station} />
          </div>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-5">
          <section aria-labelledby="azi" className="lg:col-span-3">
            <h2 id="azi" className="text-foreground mb-4 flex items-center gap-2 text-2xl font-bold">
              <Clock className="text-primary h-5 w-5" />
              Ultimele 24 de ore
            </h2>
            {day.length === 0 ? (
              <p className="text-muted-foreground">
                Încă nu avem melodii pentru {station.name}. Lista se completează automat pe măsură ce rulează piese.
              </p>
            ) : (
              <ol className="divide-border border-border divide-y rounded-2xl border text-sm">
                {day.map((s) => (
                  <li key={s.playedAt.toISOString()} className="flex gap-4 px-4 py-2.5">
                    <time dateTime={s.playedAt.toISOString()} className="text-muted-foreground w-12 shrink-0 tabular-nums">
                      {playTime(s.playedAt)}
                    </time>
                    <span>
                      <span className="text-foreground font-medium">{s.title}</span>
                      {s.artist && <span className="text-muted-foreground"> – {s.artist}</span>}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section aria-labelledby="top" className="lg:col-span-2">
            <h2 id="top" className="text-foreground mb-4 flex items-center gap-2 text-2xl font-bold">
              <TrendingUp className="text-primary h-5 w-5" />
              Top {station.name} săptămâna asta
            </h2>
            {top.length === 0 ? (
              <p className="text-muted-foreground">Topul apare după primele zile de date.</p>
            ) : (
              <ol className="border-border space-y-1 rounded-2xl border p-3 text-sm">
                {top.map((s, i) => (
                  <li key={`${s.artist}-${s.title}`} className="flex items-center gap-3 rounded-lg px-2 py-1.5">
                    <span className="text-primary w-6 shrink-0 text-right font-bold tabular-nums">{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="text-foreground block truncate font-medium">{s.title}</span>
                      {s.artist && <span className="text-muted-foreground block truncate text-xs">{s.artist}</span>}
                    </span>
                    <span className="text-muted-foreground shrink-0 text-xs">{s.plays}×</span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
