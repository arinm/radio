import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { MapPin, Radio } from 'lucide-react';
import { StationGrid } from '@/components/StationGrid';
import { FAQSection } from '@/components/FAQSection';
import { PlayMini } from '@/components/station/PlayMini';
import { getCityPages, getCityPage, citiesInCounty, type CityPage } from '@/lib/city-pages';
import { getAllActiveStations } from '@/lib/stations';
import { bandLabel, getStationDetails, formatFrequency, isAM } from '@/lib/station-details';
import { slugify } from '@/lib/utils';
import { SITE_URL, GENRES } from '@/lib/constants';
import { breadcrumbJsonLd, faqJsonLd, openGraphMeta } from '@/lib/seo';
import type { FAQItem, Station } from '@/types';

export const revalidate = 3600;

// Only cities from generateStaticParams exist; anything else is a real 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return getCityPages().map((c) => ({ city: c.slug }));
}

interface Row {
  station: Station;
  mhz: string;
}

/** Our active stations with an FM frequency in the city, by MHz, plus online-only stations based there. */
async function loadCity(page: CityPage) {
  const all = await getAllActiveStations();
  const bySlug = new Map(all.map((s) => [s.slug, s]));
  const rows: Row[] = page.entries
    .filter((e) => bySlug.has(e.stationSlug))
    .map((e) => ({ station: bySlug.get(e.stationSlug)!, mhz: e.mhz }));
  const onAir = new Set(rows.map((r) => r.station.slug));
  const online = all.filter((s) => s.city && slugify(s.city) === page.slug && !onAir.has(s.slug));
  return { rows, online };
}

/** One row per station (its first, lowest-FM row), in row order: a station can have several frequencies in a city. */
function distinctStations(rows: Row[]): Row[] {
  const seen = new Set<string>();
  return rows.filter((r) => !seen.has(r.station.slug) && seen.add(r.station.slug));
}

/** "95.6 FM, 98.8 FM și 909 kHz AM": every frequency a station has in this city. */
function stationFrequencies(rows: Row[], slug: string): string {
  const list = rows.filter((r) => r.station.slug === slug).map((r) => formatFrequency(r.mhz));
  return list.length > 1 ? `${list.slice(0, -1).join(', ')} și ${list[list.length - 1]}` : list[0];
}

/** "pe FM de la 88.0 FM la 107.5 FM, iar pe AM pe 909 kHz AM": rows are sorted FM first, then AM. */
function frequencyRange(rows: Row[]): string {
  const fm = rows.filter((r) => !isAM(r.mhz));
  const am = rows.filter((r) => isAM(r.mhz)).map((r) => formatFrequency(r.mhz));
  const amText = am.length > 1 ? `${am.slice(0, -1).join(', ')} și ${am[am.length - 1]}` : am[0];
  const fmText =
    fm.length > 1
      ? `de la ${formatFrequency(fm[0].mhz)} la ${formatFrequency(fm[fm.length - 1].mhz)}`
      : fm.length === 1
        ? `pe ${formatFrequency(fm[0].mhz)}`
        : '';
  if (!am.length) return fmText;
  return fmText ? `pe FM ${fmText}, iar pe AM pe ${amText}` : `pe ${amText}`;
}

function cityTitle(page: CityPage): string {
  return `Radio ${page.name} - Posturi și Frecvențe FM`;
}

function cityDescription(page: CityPage, rows: Row[]): string {
  const names = distinctStations(rows)
    .sort((a, b) => b.station.listenScore - a.station.listenScore)
    .slice(0, 3)
    .map((r) => r.station.name)
    .join(', ');
  const text = `${distinctStations(rows).length} posturi de radio cu frecvențe ${bandLabel(rows)} în ${page.name}: ${names}. Vezi pe ce frecvență se aude fiecare și ascultă-le live, gratuit, online.`;
  return text.length <= 155 ? text : `${text.slice(0, 152).replace(/\s+\S*$/, '')}…`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city: slug } = await params;
  const page = getCityPage(slug);
  if (!page) return {};
  const { rows } = await loadCity(page);
  const title = cityTitle(page);
  const description = cityDescription(page, rows);
  const url = `${SITE_URL}/radio-orase/${page.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: openGraphMeta({ title, description, url }),
  };
}

function cityFaqs(page: CityPage, rows: Row[], online: Station[]): FAQItem[] {
  const faqs: FAQItem[] = [];
  const stations = distinctStations(rows);
  const byScore = stations.slice().sort((a, b) => b.station.listenScore - a.station.listenScore);
  if (rows.length > 0) {
    faqs.push({
      question: `Ce posturi de radio se prind în ${page.name}?`,
      answer: `În ${page.name} poți asculta pe ${bandLabel(rows)} ${stations.length} dintre posturile de pe RadioVibe, ${frequencyRange(rows)}: ${byScore
        .slice(0, 8)
        .map((r) => `${r.station.name} (${formatFrequency(r.mhz)})`)
        .join(', ')}${stations.length > 8 ? ' și altele' : ''}.`,
    });
  }
  for (const r of byScore.slice(0, 3)) {
    faqs.push({
      question: `Pe ce frecvență se aude ${r.station.name} în ${page.name}?`,
      answer: `${r.station.name} emite în ${page.name} pe ${stationFrequencies(rows, r.station.slug)}. Dacă nu ai semnal bun, îl poți asculta online, gratuit, pe pagina postului.`,
    });
  }
  const local = stations.filter((r) => {
    const t = getStationDetails(r.station.slug)?.type;
    return t === 'local' || t === 'regional';
  });
  if (local.length > 0) {
    faqs.push({
      question: `Ce posturi de radio locale are ${page.name}?`,
      answer: `Posturile locale și regionale care se aud în ${page.name} sunt ${local
        .map((r) => `${r.station.name} (${stationFrequencies(rows, r.station.slug)})`)
        .join(', ')}${online.length > 0 ? `. Online, din ${page.name} emite și ${online.map((s) => s.name).join(', ')}` : ''}.`,
    });
  }
  faqs.push({
    question: `Pot asculta posturile din ${page.name} pe internet?`,
    answer: `Da. Toate posturile de pe această pagină se pot asculta online, gratuit, de oriunde: apasă butonul de play din dreptul postului, pe telefon sau pe calculator.`,
  });
  return faqs;
}

export default async function CityPageView({ params }: { params: Promise<{ city: string }> }) {
  const { city: slug } = await params;
  const page = getCityPage(slug);
  if (!page) notFound();

  const { rows, online } = await loadCity(page);
  const pageUrl = `${SITE_URL}/radio-orase/${page.slug}`;
  const breadcrumbs = [
    { name: 'Acasă', url: SITE_URL },
    { name: 'Radio pe orașe', url: `${SITE_URL}/radio-orase` },
    { name: `Radio ${page.name}`, url: pageUrl },
  ];
  const faqs = cityFaqs(page, rows, online);
  const neighbours = citiesInCounty(page).slice(0, 12);
  const stations = distinctStations(rows);
  const nationals = stations.filter((r) => getStationDetails(r.station.slug)?.type === 'national');

  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: cityTitle(page),
    url: pageUrl,
    inLanguage: 'ro-RO',
    about: { '@type': 'City', name: page.name, containedInPlace: { '@type': 'Country', name: 'România' } },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: stations.length + online.length,
      itemListElement: [...stations.map((r) => r.station), ...online].map((s, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${SITE_URL}/radio/${s.slug}-online`,
        name: s.name,
      })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(breadcrumbs)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(faqs)) }} />

      <div className="mx-auto max-w-7xl px-4 py-12">
        <nav className="text-muted-foreground mb-6 text-sm" aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-foreground">Acasă</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/radio-orase" className="hover:text-foreground">Radio pe orașe</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-foreground font-medium">Radio {page.name}</li>
          </ol>
        </nav>

        <div className="flex items-center gap-3">
          <div className="bg-primary/10 text-primary flex h-12 w-12 items-center justify-center rounded-xl">
            <MapPin className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-foreground text-3xl font-bold sm:text-4xl">Radio {page.name}: posturi și frecvențe FM</h1>
            <p className="text-muted-foreground text-sm">
              {page.county && page.county !== page.name ? `Județul ${page.county} · ` : ''}
              {stations.length} posturi pe {bandLabel(rows)}{online.length > 0 ? ` · ${online.length} online` : ''}
            </p>
          </div>
        </div>

        <div className="text-muted-foreground mt-6 max-w-3xl space-y-3 leading-relaxed">
          {rows.length > 0 && (
            <p>
              În {page.name} se aud pe {bandLabel(rows)} {stations.length} dintre posturile de pe RadioVibe,{' '}
              {frequencyRange(rows)}.
              {nationals.length > 0 &&
                ` Rețelele naționale cu emițător în oraș sunt ${nationals
                  .slice(0, 6)
                  .map((r) => r.station.name)
                  .join(', ')}${nationals.length > 6 ? ' și altele' : ''}.`}{' '}
              Mai jos găsești frecvența fiecărui post. Dacă semnalul e slab, apasă play și ascultă postul online.
            </p>
          )}
          {page.info?.localContext && <p>{page.info.localContext}</p>}
        </div>

        {rows.length > 0 && (
          <section aria-labelledby="frecvente" className="mt-10">
            <h2 id="frecvente" className="text-foreground mb-4 text-2xl font-bold">
              Frecvențe radio în {page.name}
            </h2>
            <div className="border-border overflow-x-auto rounded-2xl border">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/50 text-muted-foreground text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3 font-medium">Frecvență</th>
                    <th className="px-4 py-3 font-medium">Post de radio</th>
                    <th className="hidden px-4 py-3 font-medium sm:table-cell">Gen</th>
                    <th className="px-4 py-3 text-right font-medium">Ascultă</th>
                  </tr>
                </thead>
                <tbody className="divide-border divide-y">
                  {rows.map(({ station, mhz }) => (
                    <tr key={`${station.slug}-${mhz}`}>
                      <td className="text-primary whitespace-nowrap px-4 py-3 font-semibold tabular-nums">
                        {formatFrequency(mhz)}
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/radio/${station.slug}-online`} className="text-foreground flex items-center gap-3 font-medium hover:underline">
                          <span className="bg-muted flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg">
                            {station.logoUrl ? (
                              <Image src={station.logoUrl} alt="" width={32} height={32} className="h-7 w-7 object-contain" />
                            ) : (
                              <Radio className="text-muted-foreground h-4 w-4" />
                            )}
                          </span>
                          {station.name}
                        </Link>
                      </td>
                      <td className="text-muted-foreground hidden px-4 py-3 sm:table-cell">
                        {station.genres.map((g) => GENRES[g]?.nameRo || g).join(', ')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end">
                          <PlayMini station={station} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {online.length > 0 && (
          <section aria-labelledby="online" className="mt-12">
            <h2 id="online" className="text-foreground mb-4 text-2xl font-bold">
              Posturi online din {page.name}
            </h2>
            <StationGrid stations={online} />
          </section>
        )}

        <div className="border-border mt-12 border-t pt-12">
          <FAQSection faqs={faqs} title={`Întrebări frecvente despre radio în ${page.name}`} />
        </div>

        {neighbours.length > 0 && (
          <section aria-labelledby="judet" className="border-border mt-12 border-t pt-12">
            <h2 id="judet" className="text-foreground mb-4 text-xl font-bold">
              Alte orașe din județul {page.county}
            </h2>
            <ul className="flex flex-wrap gap-2">
              {neighbours.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/radio-orase/${c.slug}`}
                    className="border-border bg-card hover:border-primary rounded-full border px-4 py-2 text-sm transition-colors"
                  >
                    Radio {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="text-muted-foreground mt-12 text-xs">
          Frecvențele provin din paginile oficiale ale posturilor și din Wikipedia; pot exista emițătoare mutate
          sau oprite recent. Lista completă a licențelor este publicată de CNA.
        </p>
      </div>
    </>
  );
}
