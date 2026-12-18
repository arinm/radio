/**
 * Countries outside Romania that have station hubs: Moldova at /radio-moldova,
 * the rest at /radio-international/[slug].
 */
export interface CountryInfo {
  code: string;
  slug: string;
  name: string;
  /** Adjective for titles: "Posturi italiene". */
  adjective: string;
  intro: string;
}

export const COUNTRIES: CountryInfo[] = [
  {
    code: 'MD',
    slug: 'moldova',
    name: 'Republica Moldova',
    adjective: 'din Moldova',
    intro:
      'Posturile de radio din Republica Moldova emit în mare parte în limba română, de la Chișinău și din celelalte orașe de peste Prut. Aici le găsești pe cele care se pot asculta online, live și gratuit.',
  },
  {
    code: 'IT',
    slug: 'italia',
    name: 'Italia',
    adjective: 'italiene',
    intro:
      'Italia are cea mai mare comunitate românească din afara țării. Pe această pagină găsești marile posturi italiene, de la rețelele naționale de hituri la radiourile de muzică italiană și sport.',
  },
  {
    code: 'ES',
    slug: 'spania',
    name: 'Spania',
    adjective: 'spaniole',
    intro:
      'Posturi de radio din Spania, pentru românii care trăiesc acolo și pentru cei care vor să exerseze limba: rețele de hituri, știri, sport și radio regional.',
  },
  {
    code: 'DE',
    slug: 'germania',
    name: 'Germania',
    adjective: 'germane',
    intro: 'Posturi de radio din Germania: radiourile publice regionale, știri și rețele de muzică, live și gratuit.',
  },
  {
    code: 'GB',
    slug: 'marea-britanie',
    name: 'Marea Britanie',
    adjective: 'britanice',
    intro: 'Posturi de radio din Marea Britanie: hituri, rock, muzică clasică, sport și știri internaționale.',
  },
  {
    code: 'FR',
    slug: 'franta',
    name: 'Franța',
    adjective: 'franțuzești',
    intro: 'Posturi de radio din Franța: rețele de hituri, muzică franceză, știri și sport.',
  },
  {
    code: 'HU',
    slug: 'ungaria',
    name: 'Ungaria',
    adjective: 'maghiare',
    intro:
      'Posturi de radio din Ungaria, ascultate și de comunitatea maghiară din Transilvania: radioul public, rețele comerciale și radiouri tematice.',
  },
  { code: 'AT', slug: 'austria', name: 'Austria', adjective: 'austriece', intro: 'Posturi de radio din Austria, live și gratuit.' },
  { code: 'BE', slug: 'belgia', name: 'Belgia', adjective: 'belgiene', intro: 'Posturi de radio din Belgia, live și gratuit.' },
  { code: 'NL', slug: 'olanda', name: 'Olanda', adjective: 'olandeze', intro: 'Posturi de radio din Olanda, live și gratuit.' },
  { code: 'CH', slug: 'elvetia', name: 'Elveția', adjective: 'elvețiene', intro: 'Posturi de radio din Elveția, live și gratuit.' },
  { code: 'IE', slug: 'irlanda', name: 'Irlanda', adjective: 'irlandeze', intro: 'Posturi de radio din Irlanda, live și gratuit.' },
  { code: 'US', slug: 'sua', name: 'SUA', adjective: 'americane', intro: 'Posturi de radio din Statele Unite, live și gratuit.' },
];

export function getCountryBySlug(slug: string): CountryInfo | undefined {
  return COUNTRIES.find((c) => c.slug === slug);
}

export function getCountryByCode(code: string): CountryInfo | undefined {
  return COUNTRIES.find((c) => c.code === code);
}
