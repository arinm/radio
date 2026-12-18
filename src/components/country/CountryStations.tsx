import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Globe2 } from 'lucide-react';
import { StationGrid } from '@/components/StationGrid';
import { Pagination } from '@/components/Pagination';
import { FAQSection } from '@/components/FAQSection';
import { getStations } from '@/lib/stations';
import { breadcrumbJsonLd, faqJsonLd, stationListJsonLd } from '@/lib/seo';
import { SITE_URL, DEFAULT_PAGE_SIZE, GENRES } from '@/lib/constants';
import { COUNTRIES, type CountryInfo } from '@/lib/countries';
import type { FAQItem } from '@/types';
import { postCount } from '@/lib/utils';

export function countryPath(c: CountryInfo): string {
  return c.code === 'MD' ? '/radio-moldova' : `/radio-international/${c.slug}`;
}

export function countryTitle(c: CountryInfo): string {
  return c.code === 'MD'
    ? 'Radio Moldova Online - Posturi din Chișinău Live'
    : `Radio ${c.name} Online - Posturi ${c.adjective[0].toUpperCase()}${c.adjective.slice(1)} Live`;
}

/** Station list for one country, shared by /radio-moldova and /radio-international/[country]. */
export async function CountryStations({ country, page }: { country: CountryInfo; page: number }) {
  const result = await getStations({ country: country.code }, page, DEFAULT_PAGE_SIZE);
  const totalPages = Math.ceil(result.total / DEFAULT_PAGE_SIZE);
  if (totalPages === 0 || page > totalPages) notFound();

  const path = countryPath(country);
  const url = `${SITE_URL}${path}`;
  const isMd = country.code === 'MD';
  const breadcrumbs = [
    { name: 'Acasă', url: SITE_URL },
    ...(isMd ? [] : [{ name: 'Radio internațional', url: `${SITE_URL}/radio-international` }]),
    { name: isMd ? 'Radio Moldova' : `Radio ${country.name}`, url },
  ];
  const genres = [...new Set(result.stations.flatMap((s) => s.genres))]
    .map((g) => GENRES[g]?.nameRo.toLowerCase())
    .filter(Boolean)
    .slice(0, 6);
  const names = result.stations.slice(0, 6).map((s) => s.name);
  const faqs: FAQItem[] = [
    {
      question: `Ce posturi de radio ${isMd ? 'din Moldova' : `din ${country.name}`} pot asculta online?`,
      answer: `Pe RadioVibe găsești ${postCount(result.total)} ${isMd ? 'din Republica Moldova' : country.adjective}, între care ${names.join(', ')}. Apasă play și ascultă-le gratuit, fără cont.`,
    },
    {
      question: `Pot asculta radio ${isMd ? 'moldovenesc' : `din ${country.name}`} din România?`,
      answer:
        'Da. Streamurile se aud de oriunde ai internet, pe telefon sau pe calculator, direct din browser, fără aplicație.',
    },
    ...(genres.length
      ? [
          {
            question: `Ce gen de muzică au posturile ${isMd ? 'din Moldova' : country.adjective}?`,
            answer: `Posturile de pe această pagină acoperă ${genres.join(', ')}. Fiecare post are pagina lui, cu istoric și posturi asemănătoare.`,
          },
        ]
      : []),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(breadcrumbs)) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(stationListJsonLd(result.stations, countryTitle(country), url)) }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(faqs)) }} />

      <div className="mx-auto max-w-7xl px-4 py-12">
        <nav className="text-muted-foreground mb-6 text-sm" aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-foreground">Acasă</Link>
            </li>
            {!isMd && (
              <>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href="/radio-international" className="hover:text-foreground">Radio internațional</Link>
                </li>
              </>
            )}
            <li aria-hidden="true">/</li>
            <li className="text-foreground font-medium">{isMd ? 'Radio Moldova' : `Radio ${country.name}`}</li>
          </ol>
        </nav>

        <div className="flex items-center gap-3">
          <div className="bg-primary/10 text-primary flex h-12 w-12 items-center justify-center rounded-xl">
            <Globe2 className="h-6 w-6" />
          </div>
          <h1 className="text-foreground text-3xl font-bold sm:text-4xl">
            {isMd ? 'Radio online din Republica Moldova' : `Radio ${country.name}: posturi ${country.adjective} online`}
          </h1>
        </div>
        <p className="text-muted-foreground mt-4 max-w-3xl leading-relaxed">
          {country.intro} {postCount(result.total)}, toate live și gratuite.
        </p>

        <div className="mt-8">
          <StationGrid stations={result.stations} />
        </div>
        {totalPages > 1 && (
          <div className="mt-8">
            <Pagination currentPage={page} totalPages={totalPages} basePath={path} />
          </div>
        )}

        <div className="border-border mt-12 border-t pt-12">
          <FAQSection faqs={faqs} title={`Întrebări frecvente: radio ${isMd ? 'din Moldova' : `din ${country.name}`}`} />
        </div>

        <section className="border-border mt-12 border-t pt-12">
          <h2 className="text-foreground mb-4 text-xl font-bold">Radio din alte țări</h2>
          <ul className="flex flex-wrap gap-2">
            {COUNTRIES.filter((c) => c.code !== country.code).map((c) => (
              <li key={c.code}>
                <Link
                  href={countryPath(c)}
                  className="border-border bg-card hover:border-primary rounded-full border px-4 py-2 text-sm transition-colors"
                >
                  {c.code === 'MD' ? 'Radio Moldova' : `Radio ${c.name}`}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/cauta-radio-romania" className="border-border bg-card hover:border-primary rounded-full border px-4 py-2 text-sm transition-colors">
                Radio România
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </>
  );
}
