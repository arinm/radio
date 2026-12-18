/**
 * Which /radio-orase/[city] pages exist: the hand-written city hubs in
 * cities.ts plus every city where at least MIN_STATIONS of our stations have
 * an FM frequency (from the curated station details). Fewer than that would
 * be a thin page, so those cities stay without one.
 */
import { CITIES, type CityInfo } from './cities';
import { getCityFrequencyIndex, type CityFrequencyEntry } from './station-details';
import { slugify } from './utils';

export const MIN_STATIONS = 3;

export interface CityPage {
  slug: string;
  name: string;
  county: string;
  /** Hand-written intro for the big cities, when there is one. */
  info: CityInfo | null;
  /** FM frequencies of our stations in this city, sorted by MHz. */
  entries: CityFrequencyEntry[];
}

let pages: Map<string, CityPage> | null = null;

function build(): Map<string, CityPage> {
  const index = getCityFrequencyIndex();
  const out = new Map<string, CityPage>();
  for (const info of CITIES) {
    const freq = index.get(info.slug);
    out.set(info.slug, {
      slug: info.slug,
      name: freq?.name ?? info.nameRo,
      county: freq?.county ?? info.region,
      info,
      entries: freq?.entries ?? [],
    });
  }
  for (const city of index.values()) {
    if (out.has(city.slug)) continue;
    const stations = new Set(city.entries.map((e) => e.stationSlug));
    if (stations.size < MIN_STATIONS) continue;
    out.set(city.slug, { slug: city.slug, name: city.name, county: city.county, info: null, entries: city.entries });
  }
  // Sources spell counties both ways ("Constanta" / "Constanța"): use one name, the one with diacritics.
  const countyName = new Map<string, string>();
  for (const page of out.values()) {
    const key = slugify(page.county);
    const known = countyName.get(key);
    if (!known || (/[ăâîșț]/i.test(page.county) && !/[ăâîșț]/i.test(known))) countyName.set(key, page.county);
  }
  for (const page of out.values()) page.county = countyName.get(slugify(page.county)) ?? page.county;
  return out;
}

export function getCityPages(): CityPage[] {
  pages ??= build();
  return [...pages.values()];
}

export function getCityPage(slug: string): CityPage | null {
  pages ??= build();
  return pages.get(slug) ?? null;
}

export function cityPageSlugs(): Set<string> {
  pages ??= build();
  return new Set(pages.keys());
}

/** Other city pages in the same county, for internal links. */
export function citiesInCounty(page: CityPage): CityPage[] {
  return getCityPages()
    .filter((c) => slugify(c.county) === slugify(page.county) && c.slug !== page.slug)
    .sort((a, b) => b.entries.length - a.entries.length);
}
