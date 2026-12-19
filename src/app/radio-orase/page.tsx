import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { getCityPages } from '@/lib/city-pages';
import { SITE_URL } from '@/lib/constants';
import { breadcrumbJsonLd, openGraphMeta } from '@/lib/seo';

export const revalidate = 86400;

const CITIES_TITLE = 'Radio pe Orașe - Posturi și Frecvențe FM în România';
const CITIES_DESCRIPTION =
  'Frecvențele FM ale posturilor de radio în peste 60 de orașe din România: București, Cluj-Napoca, Iași, Brașov, Timișoara, Constanța și altele. Ascultă-le live, online.';

export const metadata: Metadata = {
  title: CITIES_TITLE,
  description: CITIES_DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/radio-orase` },
  openGraph: openGraphMeta({ title: CITIES_TITLE, description: CITIES_DESCRIPTION, url: `${SITE_URL}/radio-orase` }),
};

export default function CitiesPage() {
  const breadcrumbs = [
    { name: 'Acasă', url: SITE_URL },
    { name: 'Radio pe orașe', url: `${SITE_URL}/radio-orase` },
  ];
  const cities = getCityPages();
  // A station can have several frequencies in a city: count stations, not frequencies.
  const stationCount = (c: (typeof cities)[number]) => new Set(c.entries.map((e) => e.stationSlug)).size;
  const top = [...cities].sort((a, b) => stationCount(b) - stationCount(a)).slice(0, 12);
  // Every city, grouped by county (județ), counties in alphabetical order.
  const byCounty = new Map<string, typeof cities>();
  for (const c of cities) {
    const list = byCounty.get(c.county) ?? [];
    list.push(c);
    byCounty.set(c.county, list);
  }
  const counties = [...byCounty.entries()].sort(([a], [b]) => a.localeCompare(b, 'ro'));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(breadcrumbs)) }} />

      <div className="mx-auto max-w-7xl px-4 py-12">
        <nav className="text-muted-foreground mb-6 text-sm" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-foreground">Acasă</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">Radio pe orașe</span>
        </nav>

        <h1 className="text-foreground text-3xl font-bold sm:text-4xl">Radio pe orașe: posturi și frecvențe FM</h1>
        <p className="text-muted-foreground mt-3 max-w-3xl text-lg">
          Alege orașul și vezi ce posturi de radio se prind acolo pe FM, pe ce frecvență, și ascultă-le online cu un
          singur clic. Avem frecvențele din {cities.length} de orașe din România.
        </p>

        <h2 className="text-foreground mt-10 text-xl font-bold">Cele mai mari orașe</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {top.map((city) => (
            <Link
              key={city.slug}
              href={`/radio-orase/${city.slug}`}
              className="group border-border bg-card hover:border-primary hover:bg-primary/5 rounded-xl border p-5 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-lg">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-foreground group-hover:text-primary font-semibold">Radio {city.name}</h3>
                  <p className="text-muted-foreground text-xs">
                    {stationCount(city)} posturi{city.county !== city.name ? ` · județul ${city.county}` : ''}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <h2 className="text-foreground mt-12 text-xl font-bold">Toate orașele, pe județe</h2>
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {counties.map(([county, list]) => (
            <div key={county}>
              <h3 className="text-muted-foreground text-xs font-semibold uppercase tracking-wide">{county}</h3>
              <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm">
                {list
                  .sort((a, b) => a.name.localeCompare(b.name, 'ro'))
                  .map((c) => (
                    <li key={c.slug}>
                      <Link href={`/radio-orase/${c.slug}`} className="text-foreground hover:text-primary hover:underline">
                        Radio {c.name}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>

        <section className="text-muted-foreground mt-12 max-w-3xl space-y-3 text-sm leading-relaxed">
          <h2 className="text-foreground text-lg font-bold">De unde vin frecvențele</h2>
          <p>
            Frecvențele sunt adunate de pe paginile oficiale ale posturilor și din Wikipedia, cu sursa trecută pe
            pagina fiecărui post. Rețelele naționale (Kiss FM, Europa FM, Radio ZU, Magic FM, Pro FM și altele) au
            emițătoare în zeci de orașe, iar posturile publice (Radio România Actualități, Cultural, Antena Satelor)
            acoperă aproape toată țara.
          </p>
          <p>
            Pe internet nu există limite de acoperire: oricare dintre posturi se aude online, de oriunde, la fel de
            clar ca acasă.
          </p>
        </section>
      </div>
    </>
  );
}
