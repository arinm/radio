/**
 * Romanian cities with metadata for SEO hub pages.
 * Each city has a unique SEO-oriented description and local context.
 */

export interface CityInfo {
  slug: string;
  name: string;
  nameRo: string;
  region: string;
  population: number;
  description: string;
  localContext: string;
  dbMatchers: string[];
}

export const CITIES: CityInfo[] = [
  {
    slug: 'bucuresti',
    name: 'București',
    nameRo: 'București',
    region: 'Muntenia',
    population: 1_883_000,
    description:
      'Ascultă posturi de radio online din București — capitala României concentrează majoritatea posturilor naționale: Kiss FM, Europa FM, Pro FM, Radio ZU, Magic FM, Digi FM, Rock FM și multe altele.',
    localContext:
      'Bucureștiul este centrul media al României, cu peste 40 de posturi de radio care emit din capitala, de la marile rețele comerciale (Kiss FM, Europa FM, Pro FM) la posturile publice (Radio România Actualități, Radio România Cultural) și cele de nișă (Radio Guerrilla, Chill FM, Dance FM). Frecvențele FM din București acoperă intreg spectrul muzical și de știri, cu emisii de calitate profesională.',
    dbMatchers: ['Bucuresti', 'București'],
  },
  {
    slug: 'cluj-napoca',
    name: 'Cluj-Napoca',
    nameRo: 'Cluj-Napoca',
    region: 'Transilvania',
    population: 323_000,
    description:
      'Ascultă posturi de radio online din Cluj-Napoca — centrul media al Transilvaniei cu posturi locale (Radio Cluj, Napoca FM, EBS Radio) și acces la toate rețelele naționale.',
    localContext:
      'Cluj-Napoca este al doilea cel mai important centru media din România, cu posturi regionale puternice care transmit știri locale, muzică populară transilvăneană și programe culturale specifice Ardealului. Pe lângă posturile locale, toate rețelele naționale sunt disponibile online pentru ascultătorii din Cluj.',
    dbMatchers: ['Cluj-Napoca', 'Cluj'],
  },
  {
    slug: 'timisoara',
    name: 'Timișoara',
    nameRo: 'Timișoara',
    region: 'Banat',
    population: 250_000,
    description:
      'Ascultă posturi de radio online din Timișoara — capitala Banatului are Radio Timișoara (postul public regional) și acces la toate rețelele naționale.',
    localContext:
      'Timișoara este un important hub media al vestului României, cu Radio Timișoara care transmite știri locale, muzică populară bănățeană și emisiuni culturale specifice zonei. Toate posturile naționale comerciale sunt disponibile online pentru ascultătorii timișoreni.',
    dbMatchers: ['Timisoara', 'Timișoara'],
  },
  {
    slug: 'iasi',
    name: 'Iași',
    nameRo: 'Iași',
    region: 'Moldova',
    population: 271_000,
    description:
      'Ascultă posturi de radio online din Iași — capitala Moldovei oferă acces la toate posturile naționale de radio din România prin streaming live online.',
    localContext:
      'Iași, cel mai mare oraș din Moldova, are o tradiție culturală puternică și o comunitate activă de ascultători radio. Toate marile rețele naționale (Kiss FM, Europa FM, Pro FM, Radio ZU, Magic FM) sunt disponibile online pentru ieșenii care vor să asculte radioul preferat.',
    dbMatchers: ['Iasi', 'Iași'],
  },
  {
    slug: 'constanta',
    name: 'Constanța',
    nameRo: 'Constanța',
    region: 'Dobrogea',
    population: 263_000,
    description:
      'Ascultă posturi de radio online din Constanța — portul României la Marea Neagră oferă acces la toate posturile naționale de radio prin streaming online.',
    localContext:
      'Constanța, principalul oraș al Dobrogei și port la Marea Neagră, beneficiază de toate rețelele naționale de radio disponibile online. Ascultătorii constanteni pot urmari Kiss FM, Europa FM, Pro FM, Radio ZU și celelalte posturi românești direct din browser, fără întreruperi.',
    dbMatchers: ['Constanta', 'Constanța'],
  },
  {
    slug: 'brasov',
    name: 'Brașov',
    nameRo: 'Brașov',
    region: 'Transilvania',
    population: 237_000,
    description:
      'Ascultă posturi de radio online din Brașov — orașul transilvănean oferă acces la toate posturile naționale de radio prin streaming live online.',
    localContext:
      'Brașov, unul dintre cele mai importante orașe turistice și industriale ale României, are acces la toate posturile naționale de radio prin streaming online. Fie că ești în centrul istoric, pe Tampa sau în stațiunile din jur, poți asculta radioul preferat direct din browser.',
    dbMatchers: ['Brasov', 'Brașov'],
  },
  {
    slug: 'craiova',
    name: 'Craiova',
    nameRo: 'Craiova',
    region: 'Oltenia',
    population: 234_000,
    description:
      'Ascultă posturi de radio online din Craiova — capitala Olteniei oferă acces la toate posturile naționale de radio din România prin streaming online.',
    localContext:
      'Craiova, cel mai mare oraș din Oltenia, beneficiază de acces complet la rețelele naționale de radio. Posturile de manele, muzică populară oltenească și cele pop comerciale sunt disponibile non-stop pentru craiovenii care ascultă online.',
    dbMatchers: ['Craiova'],
  },
  {
    slug: 'galati',
    name: 'Galați',
    nameRo: 'Galați',
    region: 'Moldova',
    population: 217_000,
    description:
      'Ascultă posturi de radio online din Galați — port la Dunăre și important centru industrial, cu acces la toate posturile naționale de radio.',
    localContext:
      'Galați, port la Dunăre și important oraș industrial din Moldova, are acces la toate rețelele naționale prin streaming online. Ascultătorii gălățeni pot urmari posturile de radio preferate direct din browser, pe calculator sau telefon.',
    dbMatchers: ['Galati', 'Galați'],
  },
  {
    slug: 'ploiesti',
    name: 'Ploiești',
    nameRo: 'Ploiești',
    region: 'Muntenia',
    population: 210_000,
    description:
      'Ascultă posturi de radio online din Ploiești — capitala Prahovei oferă acces la toate posturile naționale de radio prin streaming online.',
    localContext:
      'Ploiești, centrul industrial al Prahovei, este aproape de București și beneficiază de toate posturile naționale de radio. Kiss FM, Europa FM, Pro FM, Radio ZU și celelalte rețele sunt disponibile online pentru ploieșteni.',
    dbMatchers: ['Ploiesti', 'Ploiești'],
  },
  {
    slug: 'oradea',
    name: 'Oradea',
    nameRo: 'Oradea',
    region: 'Crișana',
    population: 196_000,
    description:
      'Ascultă posturi de radio online din Oradea — centrul Crișanei oferă acces la toate posturile naționale de radio prin streaming live.',
    localContext:
      'Oradea, aproape de graniță cu Ungaria, este un oraș cu tradiție culturală bogată. Toate rețelele naționale de radio sunt disponibile online pentru oradeni, indiferent de gen — pop, rock, manele, dance sau știri.',
    dbMatchers: ['Oradea'],
  },
  {
    slug: 'sibiu',
    name: 'Sibiu',
    nameRo: 'Sibiu',
    region: 'Transilvania',
    population: 147_000,
    description:
      'Ascultă posturi de radio online din Sibiu — orașul transilvănean cu acces la toate posturile naționale de radio prin streaming live online.',
    localContext:
      'Sibiu, oraș turistic și cultural important din Transilvania, are acces complet la rețelele naționale de radio. Fie că ești în centrul istoric sau la munte, poți asculta radioul preferat online, gratuit.',
    dbMatchers: ['Sibiu'],
  },
];

export function getCityBySlug(slug: string): CityInfo | undefined {
  return CITIES.find((c) => c.slug === slug);
}
