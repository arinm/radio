import type { Metadata } from 'next';
import { StationGrid } from '@/components/StationGrid';
import { getStations, getStationCount } from '@/lib/stations';
import { browseTitle, breadcrumbJsonLd, openGraphMeta } from '@/lib/seo';
import { SITE_URL, FULL_LIST_SIZE } from '@/lib/constants';

export const revalidate = 300;

const browseDescription = (count: number) =>
  `Lista completă cu ${count} de posturi de radio online din România. Caută și ascultă live pop, rock, manele, dance, știri și sport, gratuit, pe orice dispozitiv.`;

// One static page with every station, like the genre pages: reading ?page made it
// render per request. An old ?page=N URL gets the full list, canonical without it.
export async function generateMetadata(): Promise<Metadata> {
  const title = browseTitle();
  const canonical = `${SITE_URL}/cauta-radio-romania`;
  const description = browseDescription(await getStationCount());

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: openGraphMeta({ title, description, url: canonical }),
  };
}

export default async function BrowsePage() {
  const result = await getStations({}, 1, FULL_LIST_SIZE);

  const breadcrumbs = [
    { name: 'Acasă', url: SITE_URL },
    { name: 'Toate posturile', url: `${SITE_URL}/cauta-radio-romania` },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(breadcrumbs)) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-12">
        <h1 className="text-foreground text-3xl font-bold sm:text-4xl">
          Posturile de Radio Online din România
        </h1>
        <p className="text-muted-foreground mt-2 text-lg">
          {result.total} posturi de radio online din România.
        </p>

        <div className="mt-8">
          <h2 className="sr-only">Lista posturilor de radio</h2>
          <StationGrid stations={result.stations} />
        </div>
      </div>
    </>
  );
}
