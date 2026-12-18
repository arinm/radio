import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { StationGrid } from '@/components/StationGrid';
import { GenreStories } from '@/components/GenreStories';
import { FavoritesRow } from '@/components/FavoritesRow';
import { StationTabs } from '@/components/StationTabs';
import { countryPath } from '@/components/country/CountryStations';
import {
  getAllActiveStations,
  getForeignActiveStations,
  getGenresWithCounts,
  getStationCount,
} from '@/lib/stations';
import { COUNTRIES } from '@/lib/countries';
import { postCount } from '@/lib/utils';
import type { Station } from '@/types';
import { FAQSection } from '@/components/FAQSection';
import {
  websiteJsonLd,
  organizationJsonLd,
  faqJsonLd,
  generateHomeFAQs,
  homeTitle,
} from '@/lib/seo';
import { BRAND_NAME, SITE_URL, SITE_DESCRIPTION } from '@/lib/constants';

// Revalidate every 5 minutes (CACHE_TTL.STATION_LIST = 300)
export const revalidate = 300;

export const metadata: Metadata = {
  // Absolute: homeTitle() already carries the brand, so skip the layout template.
  title: { absolute: homeTitle() },
  description: SITE_DESCRIPTION,
  alternates: { canonical: SITE_URL },
};

/** The "Străine" tab: foreign stations grouped by country, in the order of COUNTRIES (Moldova first). */
function ForeignByCountry({ stations }: { stations: Station[] }) {
  const groups = COUNTRIES.map((country) => ({
    country,
    stations: stations.filter((s) => s.country === country.code),
  })).filter((g) => g.stations.length > 0);
  // A country without a hub in COUNTRIES still counts in the tab, so it must still be listed.
  const others = stations.filter((s) => !COUNTRIES.some((c) => c.code === s.country));

  return (
    <div className="space-y-8">
      {groups.map(({ country, stations: list }) => (
        <div key={country.code}>
          <div className="mb-3 flex items-center justify-between gap-4">
            <h3 className="text-foreground text-lg font-semibold">
              {country.code === 'MD' ? 'Radio Moldova' : `Radio ${country.name}`}{' '}
              <span className="text-muted-foreground text-sm font-normal">({postCount(list.length)})</span>
            </h3>
            <Link
              href={countryPath(country)}
              className="text-primary flex shrink-0 items-center gap-1 text-sm font-medium hover:underline"
            >
              Pagina țării
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <StationGrid stations={list} />
        </div>
      ))}
      {others.length > 0 && (
        <div>
          <h3 className="text-foreground mb-3 text-lg font-semibold">
            Alte țări <span className="text-muted-foreground text-sm font-normal">({postCount(others.length)})</span>
          </h3>
          <StationGrid stations={others} />
        </div>
      )}
    </div>
  );
}

export default async function HomePage() {
  const [allStations, foreignStations, genres, stationCount] = await Promise.all([
    getAllActiveStations(),
    getForeignActiveStations(),
    getGenresWithCounts(),
    getStationCount(),
  ]);

  const homeFaqs = generateHomeFAQs(stationCount);

  return (
    <>
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd()) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(homeFaqs)) }}
      />

      {/* Title */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:pt-10">
        <h1 className="text-foreground text-2xl font-bold tracking-tight sm:text-4xl">
          Radio Online România - Ascultă Posturi de Radio Live Gratuit
        </h1>
        <p className="text-muted-foreground mt-2 text-base sm:text-lg">
          Peste {stationCount} posturi de radio românești live. Muzică, știri, sport și divertisment
          — 24/7, gratuit.
        </p>
      </section>

      {/* Genre Stories - Instagram-style horizontal scroll */}
      <section className="mx-auto max-w-7xl py-6">
        <GenreStories genres={genres} />
      </section>

      {/* Favorites Row - only shows if user has favorites */}
      <section className="py-4">
        {/* Favorites may be foreign stations too. */}
        <FavoritesRow allStations={[...allStations, ...foreignStations]} />
      </section>

      {/* All Stations: Romanian by default, foreign ones behind the "Străine" filter */}
      <section className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-foreground text-xl font-bold sm:text-2xl">Posturi de radio</h2>
          <Link
            href="/cauta-radio-romania"
            className="text-primary flex items-center gap-1 text-sm font-medium hover:underline"
          >
            Vezi toate
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <StationTabs
          counts={{ ro: allStations.length, foreign: foreignStations.length }}
          romanian={<StationGrid stations={allStations} />}
          foreign={<ForeignByCountry stations={foreignStations} />}
        />
      </section>

      {/* FAQ Section */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <FAQSection faqs={homeFaqs} title={`Întrebări frecvente despre ${BRAND_NAME}`} />
      </section>

      {/* Popular Genres - internal linking */}
      <section className="mx-auto max-w-7xl px-4 py-8">
        <h2 className="text-foreground mb-4 text-xl font-bold sm:text-2xl">
          Genuri populare de radio
        </h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {/* Same source as the sitemap and genre static params: only genres with stations */}
          {genres.map((genre) => (
            <Link
              key={genre.slug}
              href={`/radio-genuri/${genre.slug}`}
              className="border-border bg-card text-foreground hover:border-primary hover:bg-primary/5 rounded-lg border px-4 py-3 text-center text-sm font-medium transition-colors"
            >
              {genre.nameRo}
            </Link>
          ))}
        </div>
      </section>

      {/* SEO content block */}
      <section className="border-border bg-muted/30 border-t">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <h2 className="text-foreground text-xl font-bold">Ascultă radio online din România</h2>
          <div className="text-muted-foreground mt-4 max-w-3xl space-y-3 text-sm leading-relaxed">
            <p>
              {BRAND_NAME} este platforma ta de radio online unde poți asculta cele mai bune posturi
              de radio din România. Fie că preferi muzică pop, rock, manele, muzică populară, dance
              sau știri, găsești toate posturile tale favorite într-un singur loc. Avem
              peste {stationCount} posturi de radio românești disponibile pentru streaming live.
            </p>
            <p>
              Toate streamurile sunt gratuite și disponibile 24/7. Ascultă radio live de pe
              calculator, telefon sau tabletă. Nu este necesară instalarea niciunei aplicații — doar
              apasă butonul de play și bucură-te de muzică preferată.
            </p>

            <h3 className="text-foreground pt-2 text-base font-semibold">
              Radio online pentru orice gust
            </h3>
            <p>
              Descoperă posturi de radio din cele mai populare genuri muzicale din România: radio
              pop cu hiturile momentului, radio rock cu muzică clasică și alternativă, radio manele
              cu cele mai noi piese, radio muzică populară și folclor românesc, radio dance și
              electronică, radio jazz și blues, radio retro cu hituri din anii
              80 și 90, și posturi de știri cu informații în timp real.
            </p>

            <h3 className="text-foreground pt-2 text-base font-semibold">
              Radio live din cele mai mari orașe
            </h3>
            <p>
              Ascultă posturi de radio din București, Cluj-Napoca, Timișoara, Iași, Constanța,
              Brașov, Craiova, Galați, Sibiu și din toate regiunile României. Indiferent unde te
              afli, poți asculta radioul tău preferat online, gratuit și fără întreruperi.
            </p>

            <h3 className="text-foreground pt-2 text-base font-semibold">
              De ce să alegi {BRAND_NAME}?
            </h3>
            <p>
              Platforma noastră oferă streaming radio de înaltă calitate, fără reclame proprii și
              fără a fi nevoie de cont sau abonament. Interfața este simplă, rapidă și optimizată
              pentru orice dispozitiv. Poți salva posturile favorite, naviga pe genuri muzicale și
              descoperi posturi noi recomandate. Folosim tehnologie modernă pentru a asigura o
              experiență de ascultare fluidă și plăcută.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
