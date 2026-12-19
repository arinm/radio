'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { Play, Pause, SkipBack, SkipForward, Loader2, Radio, Maximize2, Sun } from 'lucide-react';
import { usePlayerContext } from '@/components/PlayerContext';
import { useFavorites } from '@/hooks/useFavorites';
import type { Station } from '@/types';

type WakeLockSentinelLike = { release: () => Promise<void> };

/**
 * Car mode: huge controls, favourites first, screen kept on, and the
 * steering-wheel / headset next & previous buttons switch stations.
 */
export function DriveMode({ stations }: { stations: Station[] }) {
  const { station: current, isPlaying, isLoading, play, togglePlay } = usePlayerContext();
  const { favorites, mounted } = useFavorites();
  // Now-playing text, tagged with its station so a station change hides the old song.
  const [nowPlaying, setNowPlaying] = useState<{ slug: string; song: string | null } | null>(null);
  const [wakeOn, setWakeOn] = useState(false);
  const wakeRef = useRef<WakeLockSentinelLike | null>(null);

  // Favourites first (in the user's order), then the most listened stations.
  const list = useMemo(() => {
    if (!mounted || favorites.length === 0) return stations;
    const bySlug = new Map(stations.map((s) => [s.slug, s]));
    const favs = favorites.map((f) => bySlug.get(f)).filter((s): s is Station => Boolean(s));
    return [...favs, ...stations.filter((s) => !favorites.includes(s.slug))];
  }, [stations, favorites, mounted]);

  const index = Math.max(0, list.findIndex((s) => s.slug === current?.slug));
  const shown = current && list.some((s) => s.slug === current.slug) ? current : list[0];

  const step = useCallback(
    (dir: 1 | -1) => {
      if (list.length === 0) return;
      const base = current && list.some((s) => s.slug === current.slug) ? index : dir === 1 ? -1 : 0;
      play(list[(base + dir + list.length) % list.length]);
    },
    [list, index, current, play],
  );

  // Steering-wheel / Bluetooth "next" and "previous" switch stations.
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.setActionHandler('nexttrack', () => step(1));
    navigator.mediaSession.setActionHandler('previoustrack', () => step(-1));
    return () => {
      navigator.mediaSession.setActionHandler('nexttrack', null);
      navigator.mediaSession.setActionHandler('previoustrack', null);
    };
  }, [step]);

  // Keep the screen on while this page is open and visible.
  useEffect(() => {
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<WakeLockSentinelLike> } };
    if (!nav.wakeLock) return;
    let cancelled = false;
    const acquire = async () => {
      if (document.visibilityState !== 'visible' || wakeRef.current) return;
      try {
        const lock = await nav.wakeLock!.request('screen');
        if (cancelled) return void lock.release();
        wakeRef.current = lock;
        setWakeOn(true);
      } catch {
        setWakeOn(false);
      }
    };
    const onVisible = () => {
      wakeRef.current = null;
      acquire();
    };
    acquire();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      wakeRef.current?.release().catch(() => {});
      wakeRef.current = null;
    };
  }, []);

  // What's playing on the current station.
  useEffect(() => {
    if (!current) return;
    const slug = current.slug;
    let stop = false;
    const load = async () => {
      try {
        const res = await fetch(`/api/now-playing?slug=${encodeURIComponent(slug)}`);
        if (!res.ok || stop) return;
        const data = await res.json();
        if (stop) return;
        setNowPlaying({
          slug,
          song: data.now ? `${data.now.artist ? `${data.now.artist} – ` : ''}${data.now.title}` : null,
        });
      } catch {}
    };
    load();
    const id = setInterval(load, 30_000);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, [current]);

  const isCurrent = shown && current?.slug === shown.slug;
  const song = current && nowPlaying?.slug === current.slug ? nowPlaying.song : null;
  const big = 'flex items-center justify-center rounded-full transition-transform active:scale-95';

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-between gap-8 rounded-3xl bg-neutral-950 p-6 text-white sm:p-10">
      <div className="flex w-full items-center justify-between text-sm text-neutral-400">
        <span className="flex items-center gap-2">
          <Sun className="h-4 w-4" />
          {wakeOn ? 'Ecranul rămâne aprins' : 'Ține ecranul aprins din setări'}
        </span>
        <button
          type="button"
          onClick={() => document.documentElement.requestFullscreen?.().catch(() => {})}
          className="flex items-center gap-2 rounded-full border border-neutral-700 px-3 py-1.5 hover:bg-neutral-800"
        >
          <Maximize2 className="h-4 w-4" />
          Ecran complet
        </button>
      </div>

      {shown && (
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="flex h-36 w-36 items-center justify-center overflow-hidden rounded-3xl bg-white sm:h-44 sm:w-44">
            {shown.logoUrl ? (
              <Image src={shown.logoUrl} alt="" width={160} height={160} className="h-32 w-32 object-contain sm:h-40 sm:w-40" />
            ) : (
              <Radio className="h-16 w-16 text-neutral-500" />
            )}
          </div>
          <div>
            <p className="text-3xl font-bold sm:text-5xl">{shown.name}</p>
            <p className="mt-2 min-h-[1.75rem] text-lg text-neutral-400 sm:text-xl">
              {isCurrent && song ? song : isCurrent && isPlaying ? 'Live' : `${index + 1} din ${list.length}`}
            </p>
          </div>
        </div>
      )}

      <div className="flex w-full max-w-xl items-center justify-between gap-4">
        <button type="button" onClick={() => step(-1)} aria-label="Postul anterior" className={`${big} h-24 w-24 bg-neutral-800 hover:bg-neutral-700`}>
          <SkipBack className="h-10 w-10" />
        </button>
        <button
          type="button"
          onClick={() => (isCurrent ? togglePlay() : shown && play(shown))}
          aria-label={isCurrent && isPlaying ? 'Pauză' : 'Pornește'}
          className={`${big} h-36 w-36 bg-white text-neutral-950 hover:bg-neutral-200`}
        >
          {isCurrent && isLoading ? (
            <Loader2 className="h-14 w-14 animate-spin" />
          ) : isCurrent && isPlaying ? (
            <Pause className="h-14 w-14" />
          ) : (
            <Play className="ml-2 h-14 w-14" />
          )}
        </button>
        <button type="button" onClick={() => step(1)} aria-label="Postul următor" className={`${big} h-24 w-24 bg-neutral-800 hover:bg-neutral-700`}>
          <SkipForward className="h-10 w-10" />
        </button>
      </div>

      <p className="text-center text-sm text-neutral-500">
        Butoanele „înainte / înapoi” de pe volan sau de pe căști schimbă postul.
        {mounted && favorites.length > 0 ? ' Favoritele tale sunt primele.' : ' Adaugă posturi la favorite ca să fie primele.'}
      </p>
    </div>
  );
}
