import {
  SITE_NAME,
  BRAND_NAME,
  SITE_URL,
  SITE_DESCRIPTION,
  GENRES,
  ORG_LEGAL_NAME,
  ORG_LOGO_URL,
  ORG_SAME_AS,
  CONTACT_EMAIL,
} from './constants';
import type { Station, Genre, FAQItem, StationDetails } from '@/types';
import { bandLabel, cityCount, formatFrequency } from './station-details';
import { postCount } from './utils';

// Stable @id for the brand Organization entity, referenced across pages so
// search engines and AI crawlers resolve every mention to one entity.
export const ORG_ID = `${SITE_URL}/#organization`;

// Fallback social card for pages without an image of their own
export const DEFAULT_OG_IMAGE = { url: `${SITE_URL}/og-image.png`, width: 1200, height: 630 };
const WEBSITE_ID = `${SITE_URL}/#website`;

/**
 * SEO utilities — generates metadata, JSON-LD structured data,
 * and Open Graph tags for all page types.
 */

// Title patterns. The root layout's template appends ` | ${SITE_NAME}`, so
// these return the page part only (except homeTitle, used as an absolute title).
/**
 * The frequency people search with ("magic fm 90.8"): the curated one (Bucharest
 * first for national networks), else the older DB value.
 */
export function primaryFrequency(station: Station, details?: StationDetails | null): string | null {
  // Curated, sourced data wins over the older DB value (e.g. RRA is 105.3 in București).
  const freqs = details?.frequencies ?? [];
  const main = freqs.find((f) => f.city === 'București') ?? freqs[0];
  if (main) return formatFrequency(main.mhz);
  return station.frequency;
}

// Title budget before the " | RadioVibe" template suffix (60 - 12).
const TITLE_BUDGET = 48;

export function stationTitle(station: Station, details?: StationDetails | null): string {
  const freq = primaryFrequency(station, details);
  // National networks are not "from" their head-office city; local stations are.
  const local = details?.type === 'local' || details?.type === 'regional';
  const city = local && station.city ? ` ${station.city}` : '';
  const f = freq ? ` ${freq}` : '';
  const variants = [
    `${station.name}${f}${city} - Ascultă Live Online`,
    `${station.name}${f}${city} - Ascultă Live`,
    `${station.name}${f} - Ascultă Live`,
    `${station.name} - Ascultă Live Online`,
    `${station.name} Live`,
  ];
  return variants.find((v) => v.length <= TITLE_BUDGET) ?? variants[variants.length - 1];
}

// Kept short so that, with the template suffix, the longest genre name
// ("Dance / Electronica") still fits in 60 characters.
export function genreTitle(genre: Genre): string {
  return `Radio ${genre.nameRo} Online - Posturi Live`;
}

export function homeTitle(): string {
  return `Radio Online România - Ascultă Radio Live | ${SITE_NAME}`;
}

export function browseTitle(): string {
  return 'Toate Posturile Radio Online';
}

// Description patterns
function clip(text: string, max = 155): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

export function stationDescription(station: Station, details?: StationDetails | null): string {
  const genreNames = station.genres.map((g) => GENRES[g]?.nameRo || g).join(', ');
  const parts = [`Ascultă ${station.name} live online, gratuit și fără cont.`];
  if (details?.slogan) parts.push(`„${details.slogan}”.`);
  const nFreq = details?.frequencies.length ?? 0;
  const nCities = cityCount(details?.frequencies ?? []);
  if (nCities > 1) parts.push(`Frecvențe ${bandLabel(details!.frequencies)} în ${nCities} orașe,`);
  else if (nFreq >= 1) parts.push(`${formatFrequency(details!.frequencies[0].mhz)} în ${details!.frequencies[0].city},`);
  else if (genreNames) parts.push(`${genreNames},`);
  parts.push(details?.history.length ? 'istoric și ce melodie se aude acum.' : 'non-stop, 24/7.');
  return clip(parts.join(' '));
}

export function genreDescription(genre: Genre): string {
  return clip(
    `Ascultă cele mai bune posturi de radio ${genre.nameRo.toLowerCase()} online din România. ${genre.description}`,
  );
}

/** Resolve a site-relative path (e.g. `/logos/x.png`) to an absolute URL. */
export function absoluteUrl(url: string): string {
  return url.startsWith('/') ? `${SITE_URL}${url}` : url;
}

// Canonical URLs
export function stationCanonical(slug: string): string {
  return `${SITE_URL}/radio/${slug}-online`;
}

export function genreCanonical(slug: string): string {
  return `${SITE_URL}/radio-genuri/${slug}`;
}

/**
 * Build a self-referencing canonical for a paginated list page.
 * Page 1 (or no page) → the base URL; page N>1 → base?page=N.
 * Prevents deep pages from being canonicalised back to page 1, which would
 * leave their stations under-discovered.
 */
export function paginatedCanonical(baseUrl: string, page: number): string {
  return page > 1 ? `${baseUrl}?page=${page}` : baseUrl;
}

// JSON-LD Structured Data

/**
 * Organization JSON-LD describing the brand entity itself.
 * This is the single highest-value brand/Knowledge-Panel signal and the
 * `@id` other nodes (WebSite.publisher, station broadcaster) point back to.
 */
export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: BRAND_NAME,
    legalName: ORG_LEGAL_NAME,
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      url: ORG_LOGO_URL,
    },
    description: SITE_DESCRIPTION,
    email: CONTACT_EMAIL,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: CONTACT_EMAIL,
      url: `${SITE_URL}/contact`,
      availableLanguage: ['ro'],
    },
    ...(ORG_SAME_AS.length > 0 && { sameAs: ORG_SAME_AS }),
  };
}

/**
 * RadioStation JSON-LD for a station page.
 * RadioStation has no rich result in Search, but the entity + `ListenAction`
 * help Google and AI assistants understand the page is a live-audio entry
 * point ("where can I listen to X online?").
 */
export function stationJsonLd(station: Station, details?: StationDetails | null) {
  const id = `${stationCanonical(station.slug)}#station`;
  const sameAs = [station.homepage, ...Object.values(details?.social ?? {})].filter(
    (u): u is string => typeof u === 'string' && u.startsWith('http'),
  );
  const freqs = details?.frequencies ?? [];
  const parent = details?.network || details?.owner;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'RadioStation',
        '@id': id,
        name: station.name,
        url: stationCanonical(station.slug),
        description: details?.history[0] || station.description || `Ascultă ${station.name} live online`,
        ...(station.logoUrl && {
          logo: absoluteUrl(station.logoUrl),
          image: absoluteUrl(station.logoUrl),
        }),
        ...(sameAs.length > 0 && { sameAs }),
        ...(details?.slogan && { slogan: details.slogan }),
        ...(details?.foundedYear && { foundingDate: String(details.foundedYear) }),
        ...(parent && { parentOrganization: { '@type': 'Organization', name: parent } }),
        ...(details?.contact?.phone && { telephone: details.contact.phone }),
        ...(details?.contact?.email && { email: details.contact.email }),
        ...(station.city && {
          address: {
            '@type': 'PostalAddress',
            addressLocality: station.city,
            ...(station.region && { addressRegion: station.region }),
            addressCountry: station.country,
          },
        }),
        ...(freqs.length > 0 && {
          areaServed: [...new Set(freqs.map((f) => f.city))].map((name) => ({ '@type': 'City', name })),
        }),
        // The canonical page is the listen entry point; the raw stream URL stays private.
        potentialAction: {
          '@type': 'ListenAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: stationCanonical(station.slug),
            actionPlatform: [
              'https://schema.org/DesktopWebPlatform',
              'https://schema.org/MobileWebPlatform',
            ],
          },
          expectsAcceptanceOf: { '@type': 'Offer', price: '0', priceCurrency: 'RON' },
        },
      },
      // One broadcast service per FM/AM frequency (capped to keep the page light).
      ...freqs.slice(0, 30).map((f) => {
        const am = Number(f.mhz) < 30;
        return {
          '@type': 'RadioBroadcastService',
          name: `${station.name} ${formatFrequency(f.mhz)} ${f.city}`,
          broadcaster: { '@id': id },
          area: { '@type': 'City', name: f.city },
          broadcastFrequency: {
            '@type': 'BroadcastFrequencySpecification',
            broadcastFrequencyValue: am ? Math.round(Number(f.mhz) * 1000) : Number(f.mhz),
            broadcastSignalModulation: am ? 'AM' : 'FM',
          },
          inLanguage: station.language === 'ro' ? 'ro-RO' : station.language,
        };
      }),
    ],
  };
}

/**
 * WebSite JSON-LD for the home page.
 */
export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_NAME,
    alternateName: 'radiovibe.ro',
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    inLanguage: 'ro-RO',
    publisher: { '@id': ORG_ID },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/cauta?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

/**
 * BreadcrumbList JSON-LD.
 */
export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * ItemList JSON-LD for genre/browse pages with station listings.
 */
export function stationListJsonLd(stations: Station[], listName: string, listUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: listName,
    url: listUrl,
    numberOfItems: stations.length,
    itemListElement: stations.slice(0, 20).map((station, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: stationCanonical(station.slug),
      name: station.name,
    })),
  };
}

/**
 * Generate OpenGraph metadata object for Next.js metadata API.
 * A page-level `openGraph` replaces the layout's, so always emit an image:
 * the 1200x630 site card by default, or the given image (size unknown).
 */
export function openGraphMeta({
  title,
  description,
  url,
  image,
}: {
  title: string;
  description: string;
  url: string;
  image?: string;
}) {
  return {
    title,
    description,
    url,
    siteName: SITE_NAME,
    locale: 'ro_RO',
    type: 'website' as const,
    images: image
      ? [{ url: absoluteUrl(image), alt: title }]
      : [{ ...DEFAULT_OG_IMAGE, alt: title }],
  };
}

// FAQ JSON-LD and content generators

/**
 * FAQPage JSON-LD structured data.
 * @see https://developers.google.com/search/docs/appearance/structured-data/faqpage
 */
export function faqJsonLd(faqs: FAQItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

/**
 * Generate FAQ content for the homepage.
 */
export function generateHomeFAQs(stationCount: number): FAQItem[] {
  return [
    {
      question: `Ce este ${BRAND_NAME}?`,
      answer: `${BRAND_NAME} este o platformă gratuită de radio online din România, unde poți asculta ${stationCount} de posturi de radio românești live, direct din browser. Găsești muzică, știri, sport și divertisment non-stop, plus posturi din Moldova și din alte țări.`,
    },
    {
      question: 'Este gratuit să ascult radio online?',
      answer:
        'Da, toate posturile de radio sunt 100% gratuite. Nu trebuie să îți faci cont și nici să instalezi o aplicație. Apeși butonul de play și gata.',
    },
    {
      question: 'Pot asculta radio online pe telefon?',
      answer:
        'Da, site-ul funcționează pe orice dispozitiv cu browser: telefon, tabletă sau calculator. Nu ai nevoie de o aplicație separată.',
    },
    {
      question: 'Pot asculta radio online în mașină?',
      answer:
        'Da. Modul condus are butoane mari, pornește cu posturile tale favorite și răspunde la butoanele de pe volan prin Bluetooth: următorul și precedentul schimbă postul.',
    },
    {
      question: 'Ce genuri de radio sunt disponibile?',
      answer:
        'Avem posturi din toate genurile: pop, rock, manele, muzică populară, dance, jazz, muzică clasică, știri, sport și multe altele.',
    },
    {
      question: 'Cum caut un post de radio anume?',
      answer:
        'Folosește bara de căutare din partea de sus a paginii. Poți căuta după numele postului, după oraș sau după genul muzical, cu sau fără diacritice.',
    },
    {
      question: 'Cum aflu ce melodie se aude acum la radio?',
      answer:
        'Pe pagina fiecărui post, secțiunea „Acum se aude” arată melodia care rulează și ultimele piese difuzate, când postul transmite aceste informații. Playlistul complet din ultimele 24 de ore are pagina lui.',
    },
    {
      question: 'Pot salva posturile de radio favorite?',
      answer:
        'Da, apasă iconița în formă de inimă de pe orice post ca să îl adaugi la favorite. Lista de favorite se păstrează local, în browserul tău.',
    },
    {
      question: 'Site-ul adaugă reclame la streamurile radio?',
      answer:
        'Nu, nu adăugăm reclame proprii. Streamurile audio sunt cele originale ale fiecărui post de radio, exact cum le transmit ele.',
    },
  ];
}

/**
 * FAQ for a station page, built from the station's real data: each answer is
 * specific to the station (frequencies, owner, launch year, shows), so the
 * block is unique per page rather than a template repeated 60 times.
 */
export function generateStationFAQs(station: Station, details?: StationDetails | null): FAQItem[] {
  const faqs: FAQItem[] = [];
  const name = station.name;
  const freqs = details?.frequencies ?? [];

  faqs.push({
    question: `Cum pot asculta ${name} online?`,
    answer: `Apasă butonul de play de pe această pagină și ${name} pornește imediat, direct în browser, pe telefon sau pe calculator. Nu ai nevoie de aplicație, cont sau abonament.`,
  });

  if (cityCount(freqs) > 1) {
    const sample = freqs
      .slice(0, 6)
      .map((f) => `${f.city} ${formatFrequency(f.mhz)}`)
      .join(', ');
    faqs.push({
      question: `Pe ce frecvență se aude ${name}?`,
      answer: `${name} emite pe ${bandLabel(freqs)} în ${cityCount(freqs)} orașe, de exemplu ${sample}. Lista completă este în secțiunea „Frecvențe ${name}” de pe această pagină.`,
    });
  } else if (freqs.length >= 1 || station.frequency) {
    const f = freqs[0];
    const where = f ? ` în ${f.city}` : station.city ? ` în ${station.city}` : '';
    faqs.push({
      question: `Pe ce frecvență emite ${name}?`,
      answer: `${name} emite pe ${f ? formatFrequency(f.mhz) : station.frequency}${where}. De oriunde altundeva îl poți asculta online, pe această pagină.`,
    });
  } else if (details?.type === 'online') {
    faqs.push({
      question: `${name} are frecvență FM?`,
      answer: `Nu, ${name} este un post de radio online: se aude doar pe internet, nu pe FM. Îl poți asculta gratuit pe această pagină.`,
    });
  }

  if (details?.owner || details?.network) {
    faqs.push({
      question: `Cui aparține ${name}?`,
      answer: details.owner
        ? `${name} este operat de ${details.owner}${details.network ? `, companie din grupul ${details.network}` : ''}.`
        : `${name} face parte din grupul ${details.network}.`,
    });
  }

  if (details?.foundedYear) {
    faqs.push({
      question: `De când emite ${name}?`,
      answer: `${name} a intrat în emisie în ${details.foundedYear}. Istoria postului este descrisă pe scurt în secțiunea „Despre ${name}”.`,
    });
  }

  const morning = details?.shows.find((s) => s.time && /^0[5-7]:/.test(s.time));
  if (morning) {
    const hosts = morning.hosts.length ? ` cu ${morning.hosts.join(', ')}` : '';
    faqs.push({
      question: `Ce emisiune are ${name} dimineața?`,
      answer: `Matinalul ${name} este „${morning.name}”${hosts}${morning.days ? `, ${morning.days}` : ''}, între ${morning.time}.`,
    });
  }

  if (station.genres.length > 0) {
    const genreNames = station.genres.map((g) => GENRES[g]?.nameRo || g).join(', ');
    faqs.push({
      question: `Ce gen de muzică are ${name}?`,
      answer: `${name} difuzează în principal ${genreNames.toLowerCase()}. Posturi asemănătoare găsești mai jos, în secțiunea „Posturi similare”.`,
    });
  }

  faqs.push({
    question: `Ce melodie se aude acum la ${name}?`,
    answer: `Melodia care rulează acum și ultimele piese difuzate apar în secțiunea „Acum se aude” de pe această pagină, actualizată la câteva minute.`,
  });

  return faqs;
}

/**
 * Generate FAQ content for a genre page.
 */
export function generateGenreFAQs(genre: Genre): FAQItem[] {
  const genreLower = genre.nameRo.toLowerCase();
  return [
    {
      question: `Ce posturi de radio ${genreLower} sunt disponibile?`,
      answer: `Avem ${postCount(genre.stationCount)} de radio ${genreLower} online. ${genre.description} Alege oricare din listă și începe să asculți gratuit.`,
    },
    {
      question: `Cum ascult radio ${genreLower} online?`,
      answer: `Alege un post din lista de mai sus și apasă butonul de play. Streamul pornește imediat, direct în browser, fără să instalezi vreo aplicație.`,
    },
    {
      question: `Este gratuit să ascult radio ${genreLower}?`,
      answer: `Da, toate posturile de radio ${genreLower} sunt gratuite. Poți asculta non-stop, 24/7, fără cont și fără abonament.`,
    },
    {
      question: `Pot asculta radio ${genreLower} pe telefon?`,
      answer: `Da, toate posturile merg pe orice dispozitiv cu browser, inclusiv pe telefon și pe tabletă. Nu ai nevoie de o aplicație separată.`,
    },
    {
      question: `Care sunt cele mai populare posturi de radio ${genreLower}?`,
      answer: `Posturile sunt ordonate după popularitate: cele din partea de sus a listei sunt cele mai ascultate posturi de radio ${genreLower} din România.`,
    },
  ];
}
