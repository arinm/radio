import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { StationGrid } from '@/components/StationGrid';
import { FAQSection } from '@/components/FAQSection';
import { getStations, getGenresWithCounts, getForeignStationsByGenre } from '@/lib/stations';
import { getPostsByGenre } from '@/lib/blog';
import {
  genreTitle,
  genreDescription,
  genreCanonical,
  breadcrumbJsonLd,
  stationListJsonLd,
  openGraphMeta,
  faqJsonLd,
  generateGenreFAQs,
} from '@/lib/seo';
import { GENRES, SITE_URL, FULL_LIST_SIZE } from '@/lib/constants';
import { postCount } from '@/lib/utils';

export const revalidate = 300;

// Only slugs from generateStaticParams exist; anything else is a real 404.
export const dynamicParams = false;

// No searchParams: reading them made every visit a fresh server render. All of a
// genre's stations fit on one page; an old ?page=N URL gets the same page, whose
// canonical is the bare genre URL.
interface GenrePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const genres = await getGenresWithCounts();
  return genres.map((genre) => ({ slug: genre.slug }));
}

export async function generateMetadata({ params }: GenrePageProps): Promise<Metadata> {
  const { slug } = await params;
  const genreInfo = GENRES[slug];
  if (!genreInfo) return { title: 'Gen negasit' };

  const genre = {
    slug,
    name: genreInfo.name,
    nameRo: genreInfo.nameRo,
    description: genreInfo.description,
    stationCount: 0,
  };

  const title = genreTitle(genre);
  const description = genreDescription(genre);
  const canonical = genreCanonical(slug);

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: openGraphMeta({ title, description, url: canonical }),
  };
}

export default async function GenrePage({ params }: GenrePageProps) {
  const { slug } = await params;
  const genreInfo = GENRES[slug];
  if (!genreInfo) notFound();

  const [result, foreign, genreCounts] = await Promise.all([
    getStations({ genre: slug }, 1, FULL_LIST_SIZE),
    getForeignStationsByGenre(slug),
    getGenresWithCounts(),
  ]);
  // A genre left without stations (after an ISR revalidation) is out of the sitemap and 404s.
  if (result.total === 0 && foreign.length === 0) notFound();

  const genre = {
    slug,
    name: genreInfo.name,
    nameRo: genreInfo.nameRo,
    description: genreInfo.description,
    // Every country, as on /radio-genuri: the Romanian list plus the "din alte țări"
    // section. result.total alone said "1 posturi" on /radio-genuri/craciun, which shows 7.
    stationCount: genreCounts.find((g) => g.slug === slug)?.stationCount ?? result.total,
  };

  const breadcrumbs = [
    { name: 'Acasă', url: SITE_URL },
    { name: 'Genuri muzicale', url: `${SITE_URL}/radio-genuri` },
    { name: genre.nameRo, url: genreCanonical(slug) },
  ];

  const genreFaqs = generateGenreFAQs(genre);
  const guides = getPostsByGenre(slug);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(breadcrumbs)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            stationListJsonLd(result.stations, `Radio ${genre.nameRo}`, genreCanonical(slug)),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(genreFaqs)) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-12">
        {/* Breadcrumb */}
        <nav className="mb-6" aria-label="Breadcrumb">
          <ol className="text-muted-foreground flex items-center gap-1.5 text-sm">
            <li>
              <Link href="/" className="hover:text-foreground">
                Acasă
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/radio-genuri" className="hover:text-foreground">
                Genuri
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-foreground font-medium">{genre.nameRo}</li>
          </ol>
        </nav>

        <h1 className="text-foreground text-3xl font-bold sm:text-4xl">
          Radio {genre.nameRo} Online
        </h1>
        <p className="text-muted-foreground mt-2 text-lg">
          {genre.description} ({postCount(genre.stationCount)})
        </p>
        <p className="text-muted-foreground mt-3 max-w-3xl text-sm leading-relaxed">
          Ascultă cele mai bune posturi de radio {genre.nameRo.toLowerCase()} din România, live și
          gratuit. Alege din {postCount(genre.stationCount)} și apasă play: pornește direct în browser,
          fără aplicații sau înregistrare.
        </p>

        <div className="mt-8">
          <h2 className="text-foreground mb-4 text-2xl font-bold">
            Radio {genre.nameRo.toLowerCase()} din România
          </h2>
          <StationGrid
            stations={result.stations}
            emptyMessage={`Nu avem încă posturi românești cu genul ${genre.nameRo}.`}
          />
        </div>

        {foreign.length > 0 && (
          <section aria-labelledby="alte-tari" className="mt-12">
            <h2 id="alte-tari" className="text-foreground mb-2 text-2xl font-bold">
              Radio {genre.nameRo.toLowerCase()} din alte țări
            </h2>
            <p className="text-muted-foreground mb-6 text-sm">
              Posturi {genre.nameRo.toLowerCase()} din Republica Moldova și din străinătate, la fel de ușor de ascultat.
            </p>
            <StationGrid stations={foreign} />
          </section>
        )}

        {guides.length > 0 && (
          <section className="border-border mt-12 border-t pt-12">
            <h2 className="text-foreground mb-4 text-xl font-bold">
              Ghiduri despre radio {genre.nameRo.toLowerCase()}
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {guides.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="border-border bg-card hover:border-primary hover:bg-primary/5 rounded-lg border p-4 transition-colors"
                >
                  <h3 className="text-foreground font-semibold">{post.title}</h3>
                  <p className="text-muted-foreground mt-1 line-clamp-2 text-sm">
                    {post.description}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* FAQ Section */}
        <div className="border-border mt-12 border-t pt-12">
          <FAQSection
            faqs={genreFaqs}
            title={`Întrebări frecvente despre radio ${genre.nameRo.toLowerCase()}`}
          />
        </div>
      </div>
    </>
  );
}
