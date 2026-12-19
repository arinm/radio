export const SITE_NAME = 'RadioVibe';
export const BRAND_NAME = SITE_NAME;
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://radiovibe.ro';
export const SITE_DESCRIPTION =
  'Ascultă radio online gratuit: posturile din România live, cu frecvențe FM pe orașe și ce melodie se aude acum. Pop, rock, manele, știri, fără cont.';

export const DEFAULT_LOCALE = 'ro';
export const DEFAULT_LANGUAGE = 'ro-RO';

// Brand entity (used for Organization JSON-LD / brand SEO + Knowledge Panel)
export const ORG_LEGAL_NAME = SITE_NAME;
export const CONTACT_EMAIL = 'contact@arinitsolutions.com';
export const ORG_LOGO_URL = `${SITE_URL}/icons/icon-512x512.png`;
// Public social/brand profiles for schema.org `sameAs`. Add real URLs as they
// go live (Facebook, Instagram, YouTube, Wikidata, etc.). Empty = omitted.
export const ORG_SAME_AS: string[] = [];

// Date the directory content was last meaningfully revised. Used as a stable
// `lastmod` for static/config-driven pages so we never stamp "today" on every
// crawl — Google discounts lastmod that always equals the request date.
export const CONTENT_LAST_UPDATED = '2026-06-01T00:00:00.000Z';

// Pagination
export const DEFAULT_PAGE_SIZE = 24;
export const MAX_PAGE_SIZE = 100;
// Genre and country pages list every station on one static page: reading ?page
// made them render per request (no cache), so each click waited on the database.
export const FULL_LIST_SIZE = 1000;

// Player
export const DEFAULT_VOLUME = 0.8;
export const VOLUME_STEP = 0.1;

// Search
export const SEARCH_DEBOUNCE_MS = 300;
export const SEARCH_MIN_CHARS = 2;
export const SEARCH_MAX_RESULTS = 10;

// Cache TTLs (seconds)
export const CACHE_TTL = {
  STATION_LIST: 300, // 5 minutes
  STATION_PAGE: 3600, // 1 hour
  GENRE_LIST: 3600, // 1 hour
  SEARCH: 60, // 1 minute
  SITEMAP: 86400, // 24 hours
} as const;

// Rate limiting
export const RATE_LIMIT = {
  SEARCH: { max: 30, windowMs: 60_000 },
  API: { max: 60, windowMs: 60_000 },
} as const;

// Genres with Romanian translations
export const GENRES: Record<string, { name: string; nameRo: string; description: string }> = {
  pop: {
    name: 'Pop',
    nameRo: 'Pop',
    description: 'Posturi de radio cu muzică pop românească și internațională',
  },
  rock: {
    name: 'Rock',
    nameRo: 'Rock',
    description: 'Radio rock: rock clasic, alternativ, indie și metal',
  },
  manele: {
    name: 'Manele',
    nameRo: 'Manele',
    description: 'Cele mai ascultate posturi de radio cu manele',
  },
  'muzica-populara': {
    name: 'Folk',
    nameRo: 'Muzică Populară',
    description: 'Radio cu muzică populară românească și folclor',
  },
  dance: {
    name: 'Dance',
    nameRo: 'Dance / Electronică',
    description: 'Muzică dance, house, techno și electronică',
  },
  'hip-hop': {
    name: 'Hip Hop',
    nameRo: 'Hip Hop / Rap',
    description: 'Radio hip hop și rap românesc și internațional',
  },
  jazz: {
    name: 'Jazz',
    nameRo: 'Jazz & Blues',
    description: 'Muzică jazz, blues și soul',
  },
  clasica: {
    name: 'Classical',
    nameRo: 'Muzică Clasică',
    description: 'Muzică clasică și operă',
  },
  stiri: {
    name: 'News',
    nameRo: 'Știri',
    description: 'Posturi de radio cu știri și informații',
  },
  sport: {
    name: 'Sport',
    nameRo: 'Sport',
    description: 'Radio sport: comentarii live și dezbateri sportive',
  },
  religios: {
    name: 'Religious',
    nameRo: 'Religios',
    description: 'Posturi de radio cu muzică și emisiuni religioase',
  },
  relaxare: {
    name: 'Chill',
    nameRo: 'Relaxare',
    description: 'Muzică de relaxare, ambient și lounge',
  },
  retro: {
    name: 'Oldies',
    nameRo: 'Retro / Oldies',
    description: 'Muzică retro, oldies și hituri din anii 70, 80 și 90',
  },
  'pentru-copii': {
    name: 'Kids',
    nameRo: 'Pentru Copii',
    description: 'Radio pentru copii: muzică și povești',
  },
  craciun: {
    name: 'Christmas',
    nameRo: 'Crăciun și Colinde',
    description: 'Colinde românești și muzică de Crăciun, non-stop',
  },
};

// Romanian regions
export const REGIONS = [
  'Bucuresti',
  'Transilvania',
  'Moldova',
  'Muntenia',
  'Oltenia',
  'Banat',
  'Crisana',
  'Maramures',
  'Dobrogea',
] as const;

// Consent
export const CONSENT_VERSION = '1.0';
export const CONSENT_COOKIE_NAME = 'radio_consent';
export const CONSENT_COOKIE_MAX_AGE = 365 * 24 * 60 * 60; // 1 year in seconds
