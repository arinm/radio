/**
 * "Acum se aude" and playlists: read the current song from a stream's ICY
 * metadata, store it as a SongPlay, and query the history for station pages.
 *
 * Every DB read is wrapped so pages still render (with no playlist) if the
 * SongPlay table has not been created yet.
 */
import net from 'node:net';
import tls from 'node:tls';
import { prisma } from './db';
import type { StationDetails } from '@/types';

export interface SongItem {
  artist: string | null;
  title: string;
  playedAt: Date;
}

// Reading ICY metadata

/**
 * Connect to a stream asking for ICY metadata and return the first
 * StreamTitle, or null. Raw sockets because Shoutcast answers "ICY 200 OK",
 * which Node's HTTP parser rejects.
 */
export function fetchStreamTitle(url: string, timeoutMs = 6000, redirects = 3): Promise<string | null> {
  // timeoutMs covers the whole call, redirects included.
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve) => {
    let u: URL;
    try {
      u = new URL(url);
    } catch {
      return resolve(null);
    }
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return resolve(null);
    const https = u.protocol === 'https:';
    const port = Number(u.port) || (https ? 443 : 80);
    let done = false;
    let buf = Buffer.alloc(0);
    let headerEnd = -1;
    let metaint = 0;

    const finish = (value: string | null) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      socket.destroy();
      resolve(value);
    };
    const timer = setTimeout(() => finish(null), timeoutMs);

    const onConnect = () => {
      socket.write(
        `GET ${u.pathname}${u.search} HTTP/1.0\r\nHost: ${u.host}\r\nIcy-MetaData: 1\r\n` +
          'User-Agent: Mozilla/5.0 (RadioVibe now-playing)\r\nAccept: */*\r\nConnection: close\r\n\r\n',
      );
    };
    const socket = https
      ? tls.connect({ host: u.hostname, port, servername: u.hostname }, onConnect)
      : net.connect({ host: u.hostname, port }, onConnect);

    socket.on('error', () => finish(null));
    socket.on('end', () => finish(null));
    socket.on('data', (chunk: Buffer) => {
      buf = Buffer.concat([buf, chunk]);
      if (headerEnd < 0) {
        headerEnd = buf.indexOf('\r\n\r\n');
        if (headerEnd < 0) {
          if (buf.length > 16384) finish(null);
          return;
        }
        const head = buf.subarray(0, headerEnd).toString('latin1');
        const status = Number(head.split(' ')[1]);
        const location = /^location:\s*(\S+)/im.exec(head)?.[1];
        if (status >= 300 && status < 400 && location && redirects > 0) {
          const next = new URL(location, url).toString();
          done = true;
          clearTimeout(timer);
          socket.destroy();
          const left = deadline - Date.now();
          if (left <= 0) return resolve(null);
          fetchStreamTitle(next, left, redirects - 1).then(resolve);
          return;
        }
        // Chunked bodies would shift the metadata offsets: give up rather than misread.
        if (/^transfer-encoding:\s*chunked/im.test(head)) return finish(null);
        metaint = Number(/^icy-metaint:\s*(\d+)/im.exec(head)?.[1] ?? 0);
        if (!metaint) return finish(null);
        buf = buf.subarray(headerEnd + 4);
      }
      if (buf.length > metaint) {
        const len = buf[metaint] * 16;
        if (len === 0) return finish(null);
        if (buf.length < metaint + 1 + len) return;
        const meta = buf.subarray(metaint + 1, metaint + 1 + len).toString('utf8');
        const m = /StreamTitle='(.*?)';/s.exec(meta);
        finish(m ? m[1].trim() : null);
      }
    });
  });
}

// Parsing a StreamTitle into a song

// Whole-title markers of ads, jingles, news and station IDs (not songs). The
// lookahead replaces \b, which treats ă/ș/ț as non-letters and so missed "Reclamă".
const NOT_A_SONG =
  /^(publicitate|reclam[aă]|advertising|advert|commercial|jingle|promo|spot|știri|stiri|news|meteo|vremea|trafic|pauz[aă]|break|station id)(?![\p{L}\p{N}])/iu;

// Markers of things that are not songs anywhere in the title: a medley ("Colaj"),
// or a show recording's file name ("…(FINALA)).MP3").
const NOT_A_SONG_ANYWHERE = /^colaj(?![\p{L}\p{N}])|\.(mp3|wav|aac|m4a|flac)\b/iu;

// A web address used as branding: "FMRadioManele.Ro", "Classic Vinyl on walmradio.com".
const WEB_ADDRESS = /\b[\w-]+\.(ro|md|com|net|org|eu|fm)\b/i;

const compact = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z0-9]/g, '');

/** Noise some stations append to titles. */
function stripNoise(text: string): string {
  return text
    .replace(/\s+\|\s.*$/, '') // "Tiganca Balcanica | Manele Mentolate-ON-AIR-…"
    .replace(/-?ON-AIR-.*$/i, '') // "e dor de mama-ON-AIR-MYKY-RADIO XTREAM"
    .replace(/\s+by\s+\S+\.(ro|md|com|net|fm)$/i, '') // "Colindam Doamne Colind by RADIOPLAY.RO"
    .replace(/\s*[([]?\b(official|oficial)\s+(music\s+)?video\b.*$/i, '') // "… oficial video NOU 2021"
    .replace(/\s*[([](audio|video|videoclip|lyrics?|hd|hq|official audio)[)\]]/gi, '') // "(AUDIO)"
    .replace(/\s+(manele\s+)?(noi|nou[aă]?|new)\s+\d{4}$/i, '') // "… Manele Noi 2026"
    .replace(/\s*\[\d{4}\]$/, '') // "Mi Chico [2026]"
    .trim();
}

/**
 * How a station writes its StreamTitle (`icy` in its details JSON):
 * "Artist - Title" by default, "Title - Artist", or "Title by Artist" (WALM).
 * "skip" stations send no songs (talk, sermons) and are not read at all.
 */
export type IcyFormat = NonNullable<StationDetails['icy']>;

export function parseStreamTitle(
  raw: string,
  stationName: string,
  format?: IcyFormat,
): { artist: string | null; title: string } | null {
  if (format === 'skip') return null;
  const text = stripNoise(raw.replace(/\s+/g, ' ').trim());
  if (text.length < 3 || NOT_A_SONG_ANYWHERE.test(text)) return null;
  const station = compact(stationName);
  // Station branding inside the title: its name or a piece of it ("MagicFM - …", "Virgin Radio" on
  // Virgin Radio Italia, "Radio Romania - Actualitati", "WALM2"), a longer form ("KissFM Live!"), a web
  // address. Pieces must be long or carry a digit, so songs called "Radio" or "Magic" are kept.
  const isBranding = (p: string) => {
    const c = compact(p);
    return (
      c === station ||
      ((c.length >= 8 || (c.length >= 5 && /\d/.test(c))) && station.includes(c)) ||
      (station.length >= 4 && c.startsWith(station)) ||
      WEB_ADDRESS.test(p)
    );
  };
  let parts = text
    .split(' - ')
    .map((p) => p.trim())
    .filter((p) => p && !isBranding(p));
  // "Garbo - Quanti anni hai - 1983": a trailing year is not part of the title.
  if (parts.length >= 3 && /^(19|20)\d{2}$/.test(parts[parts.length - 1])) parts = parts.slice(0, -1);
  const rest = parts.join(' - ');
  if (!rest || NOT_A_SONG.test(rest)) return null;

  let artist: string;
  let title: string;
  if (format === 'title-by-artist') {
    const at = rest.lastIndexOf(' by ');
    if (at <= 0) return null;
    title = rest.slice(0, at);
    artist = rest.slice(at + 4);
  } else {
    // Without "artist - title" a song cannot be told apart from a slogan: skip it.
    if (parts.length < 2) return null;
    if (format === 'title-artist') {
      artist = parts[parts.length - 1];
      title = parts.slice(0, -1).join(' - ');
    } else {
      artist = parts[0];
      title = parts.slice(1).join(' - ');
    }
  }
  artist = artist.trim();
  title = title.trim();
  // Codes instead of songs: "nrjaudio_757877 - nrjaudio_757877", "1025 - 1025".
  if (!artist || !title || compact(artist) === compact(title)) return null;
  return { artist: artist.slice(0, 200), title: title.slice(0, 200) };
}

// Reading history (all safe if the table is missing)

const WINDOW_NOW_MS = 15 * 60 * 1000;

export async function getRecentSongs(slug: string, limit = 10): Promise<SongItem[]> {
  try {
    return await prisma.songPlay.findMany({
      where: { stationSlug: slug },
      orderBy: { playedAt: 'desc' },
      take: limit,
      select: { artist: true, title: true, playedAt: true },
    });
  } catch {
    return [];
  }
}

/** The song playing now: the latest one, if it was seen in the last 15 minutes. */
export async function getNowPlaying(slug: string): Promise<SongItem | null> {
  const [latest] = await getRecentSongs(slug, 1);
  if (!latest || Date.now() - latest.playedAt.getTime() > WINDOW_NOW_MS) return null;
  return latest;
}

export async function getSongsSince(slug: string, since: Date, limit = 300): Promise<SongItem[]> {
  try {
    return await prisma.songPlay.findMany({
      where: { stationSlug: slug, playedAt: { gte: since } },
      orderBy: { playedAt: 'desc' },
      take: limit,
      select: { artist: true, title: true, playedAt: true },
    });
  } catch {
    return [];
  }
}

export interface TopSong {
  artist: string | null;
  title: string;
  plays: number;
}

export async function getTopSongs(slug: string, days = 7, limit = 20): Promise<TopSong[]> {
  try {
    const rows = await prisma.songPlay.groupBy({
      by: ['artist', 'title'],
      where: { stationSlug: slug, playedAt: { gte: new Date(Date.now() - days * 86_400_000) } },
      _count: { title: true },
      orderBy: { _count: { title: 'desc' } },
      take: limit,
    });
    return (rows as { artist: string | null; title: string; _count: { title: number } }[]).map((r) => ({
      artist: r.artist,
      title: r.title,
      plays: r._count.title,
    }));
  } catch {
    return [];
  }
}

/** Format a play time in Romania's time zone, e.g. "14:05". */
export function playTime(date: Date): string {
  return new Intl.DateTimeFormat('ro-RO', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Bucharest',
  }).format(date);
}
