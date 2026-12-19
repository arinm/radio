/**
 * Curated station details (history, frequencies, shows, contact) from
 * src/data/station-details/*.json, plus the indexes built from them:
 * the per-city FM frequency index behind /radio-orase and the list of
 * non-Romanian stations used to scope listings by country.
 */
import { STATION_DETAILS } from '@/data/station-details';
import { slugify } from './utils';
import type { Station, StationDetails, StationFrequency } from '@/types';

export function getStationDetails(slug: string): StationDetails | null {
  return STATION_DETAILS[slug] ?? null;
}

/**
 * Apply the editorial overrides from a station's details (display name with
 * diacritics, corrected city, description, country) to a DB record.
 */
export function withDetails<T extends Omit<Station, 'country'> & { country?: string }>(
  station: T,
): T & { country: string } {
  const d = STATION_DETAILS[station.slug];
  if (!d) return { ...station, country: station.country ?? 'RO' };
  return {
    ...station,
    name: d.name ?? station.name,
    description: d.description ?? station.description,
    city: d.city ?? station.city,
    region: d.region ?? station.region,
    country: d.country ?? station.country ?? 'RO',
  };
}

/** Slugs of stations outside Romania, so Romanian listings can exclude them in the DB query. */
export const NON_RO_SLUGS: string[] = Object.values(STATION_DETAILS)
  .filter((d) => d.country && d.country !== 'RO')
  .map((d) => d.slug);

export function slugsForCountry(country: string): string[] {
  return Object.values(STATION_DETAILS)
    .filter((d) => (d.country ?? 'RO') === country)
    .map((d) => d.slug);
}

/** Medium-wave values are stored in MHz below 30 ("1.314" = 1314 kHz). */
export function isAM(mhz: string): boolean {
  const n = Number(mhz);
  return n > 0 && n < 30;
}

/** "90.8 FM", or "1314 kHz AM" for medium-wave values stored in MHz. */
export function formatFrequency(mhz: string): string {
  if (isAM(mhz)) return `${Math.round(Number(mhz) * 1000)} kHz AM`;
  return `${mhz} FM`;
}

/** Distinct cities in a frequency list (a city can carry several frequencies). */
export function cityCount(freqs: StationFrequency[]): number {
  return new Set(freqs.map((f) => f.city)).size;
}

/** "FM", "AM" or "FM și AM", for wording like "se aude pe FM și AM în 7 orașe". */
export function bandLabel(freqs: { mhz: string }[]): string {
  const am = freqs.some((f) => isAM(f.mhz));
  const fm = freqs.some((f) => !isAM(f.mhz));
  return am && fm ? 'FM și AM' : am ? 'AM' : 'FM';
}

/** The station's frequency in a given city (by city slug), if it has one there. */
export function frequencyIn(slug: string, citySlug: string): StationFrequency | null {
  const d = STATION_DETAILS[slug];
  return d?.frequencies.find((f) => slugify(f.city) === citySlug) ?? null;
}

// City frequency index

export interface CityFrequencyEntry {
  stationSlug: string;
  mhz: string;
}

export interface CityFrequencies {
  slug: string;
  name: string;
  county: string;
  entries: CityFrequencyEntry[];
}

let cityIndex: Map<string, CityFrequencies> | null = null;

/** Every city that appears in some station's frequency list, keyed by city slug. */
export function getCityFrequencyIndex(): Map<string, CityFrequencies> {
  if (cityIndex) return cityIndex;
  const index = new Map<string, CityFrequencies>();
  for (const d of Object.values(STATION_DETAILS)) {
    // City pages are for Romania; foreign frequencies would create foreign city pages.
    if ((d.country ?? 'RO') !== 'RO') continue;
    for (const f of d.frequencies) {
      const slug = slugify(f.city);
      if (!slug) continue;
      let city = index.get(slug);
      if (!city) {
        city = { slug, name: f.city, county: f.county, entries: [] };
        index.set(slug, city);
      }
      // Prefer the spelling with diacritics when sources disagree ("Constanta" vs "Constanța").
      if (/[ăâîșț]/i.test(f.city) && !/[ăâîșț]/i.test(city.name)) city.name = f.city;
      if (!city.entries.some((e) => e.stationSlug === d.slug && e.mhz === f.mhz)) {
        city.entries.push({ stationSlug: d.slug, mhz: f.mhz });
      }
    }
  }
  for (const city of index.values()) {
    // FM by MHz first, then AM: a city page's list and range start with FM.
    city.entries.sort((a, b) => Number(isAM(a.mhz)) - Number(isAM(b.mhz)) || Number(a.mhz) - Number(b.mhz));
  }
  cityIndex = index;
  return index;
}
