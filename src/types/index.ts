export interface Station {
  id: string;
  name: string;
  slug: string;
  streamUrl: string;
  streamUrlBackup: string | null;
  homepage: string | null;
  description: string | null;
  genres: string[];
  city: string | null;
  region: string | null;
  language: string;
  logoUrl: string | null;
  brandColor: string | null;
  bitrate: number | null;
  codec: string | null;
  frequency: string | null;
  isActive: boolean;
  isFeatured: boolean;
  listenScore: number;
  lastCheckedAt: Date | null;
  status: StationStatus;
  socialLinks: SocialLinks | null;
  /** ISO country code; RO unless the station's details say otherwise. */
  country: string;
  createdAt: Date;
  updatedAt: Date;
}

export type StationStatus = 'online' | 'offline' | 'unknown' | 'error';

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  twitter?: string;
  youtube?: string;
  tiktok?: string;
}

export interface Genre {
  slug: string;
  name: string;
  nameRo: string;
  description: string;
  stationCount: number;
}

export interface SearchResult {
  stations: Station[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PlayerState {
  station: Station | null;
  isPlaying: boolean;
  isLoading: boolean;
  isBuffering: boolean;
  volume: number;
  isMuted: boolean;
  error: string | null;
}

export type ConsentCategory = 'necessary' | 'analytics' | 'marketing';

export interface ConsentState {
  necessary: boolean; // always true
  analytics: boolean;
  marketing: boolean;
  timestamp: string | null;
  version: string;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface StationFilters {
  genre?: string;
  /** ISO country code. Lists default to Romania (RO) when this is not set. */
  country?: string;
  city?: string;
  region?: string;
  search?: string;
  isActive?: boolean;
  isFeatured?: boolean;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface SEOMetadata {
  title: string;
  description: string;
  canonical: string;
  ogImage?: string;
}

export type StationType = 'national' | 'regional' | 'local' | 'online';

export interface StationFrequency {
  city: string;
  county: string;
  /** FM in MHz ("90.8"); values below 30 are AM in MHz ("1.314" = 1314 kHz). */
  mhz: string;
}

export interface StationShow {
  name: string;
  hosts: string[];
  /** null when the station's site does not say. */
  days: string | null;
  time: string | null;
}

/**
 * Curated, sourced facts about a station, kept in git as
 * src/data/station-details/<slug>.json (no DB migration needed).
 * The optional name/description/city/region/country override the DB row at
 * read time, so the DB is never rewritten for editorial fixes.
 */
export interface StationDetails {
  slug: string;
  type: StationType;
  slogan: string | null;
  foundedYear: number | null;
  owner: string | null;
  network: string | null;
  history: string[];
  frequencies: StationFrequency[];
  shows: StationShow[];
  contact: { phone?: string | null; email?: string | null; address?: string | null } | null;
  social: Partial<Record<'facebook' | 'instagram' | 'youtube' | 'tiktok' | 'x', string>> | null;
  sources: string[];
  checkedAt: string;
  // Overrides of the DB fields; null or missing means "keep the DB value".
  name?: string | null;
  description?: string | null;
  city?: string | null;
  region?: string | null;
  country?: string | null;
  /**
   * How the stream writes its ICY StreamTitle, for "Acum se aude": missing means
   * "Artist - Title"; "title-artist", "title-by-artist" ("Song by Artist"), or
   * "skip" for streams that send no songs (talk, sermons).
   */
  icy?: 'title-artist' | 'title-by-artist' | 'skip';
  /** Only for stations not in the DB yet: what prisma/add-stations.ts inserts. */
  seed?: {
    streamUrl: string;
    homepage: string | null;
    genres: string[];
    language: string;
    logoUrl: string | null;
    frequency: string | null;
    popularity: 'high' | 'medium' | 'low';
  };
}
