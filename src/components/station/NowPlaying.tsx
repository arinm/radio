'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Music2, ListMusic } from 'lucide-react';

export interface SongJson {
  artist: string | null;
  title: string;
  playedAt: string;
}

interface NowPlayingProps {
  slug: string;
  urlSlug: string;
  stationName: string;
  initialNow: SongJson | null;
  initialRecent: SongJson[];
}

const time = (iso: string) =>
  new Intl.DateTimeFormat('ro-RO', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Bucharest' }).format(
    new Date(iso),
  );

/**
 * "Acum se aude" box: the server renders the last songs (indexable), then
 * the client refreshes every 45 s while the tab is visible.
 */
export function NowPlaying({ slug, urlSlug, stationName, initialNow, initialRecent }: NowPlayingProps) {
  const [now, setNow] = useState(initialNow);
  const [recent, setRecent] = useState(initialRecent);
  const hasData = initialRecent.length > 0;

  useEffect(() => {
    if (!hasData) return;
    let stopped = false;
    const load = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const res = await fetch(`/api/now-playing?slug=${encodeURIComponent(slug)}`);
        if (!res.ok || stopped) return;
        const data = (await res.json()) as { now: SongJson | null; recent: SongJson[] };
        setNow(data.now);
        if (data.recent.length) setRecent(data.recent);
      } catch {
        // Network hiccup: keep showing what we have.
      }
    };
    const id = setInterval(load, 45_000);
    return () => {
      stopped = true;
      clearInterval(id);
    };
  }, [slug, hasData]);

  if (!hasData) return null;
  const past = recent.filter((s) => !now || s.playedAt !== now.playedAt).slice(0, 8);

  return (
    <section aria-labelledby="acum-se-aude" className="border-border bg-card rounded-2xl border p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="acum-se-aude" className="text-foreground flex items-center gap-2 text-xl font-bold">
          <span className="relative flex h-2.5 w-2.5">
            {now && <span className="bg-primary absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" />}
            <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${now ? 'bg-primary' : 'bg-muted-foreground'}`} />
          </span>
          Acum se aude la {stationName}
        </h2>
        <Link
          href={`/radio/${urlSlug}/playlist`}
          className="text-primary inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
        >
          <ListMusic className="h-4 w-4" />
          Playlist {stationName} azi
        </Link>
      </div>

      <p className="mt-4 flex items-start gap-3" aria-live="polite">
        <Music2 className="text-primary mt-1 h-5 w-5 shrink-0" />
        {now ? (
          <span>
            <span className="text-foreground text-lg font-semibold">{now.title}</span>
            {now.artist && <span className="text-muted-foreground block">{now.artist}</span>}
          </span>
        ) : (
          <span className="text-muted-foreground">
            Acum e o pauză, o emisiune sau publicitate. Ultimele melodii sunt mai jos.
          </span>
        )}
      </p>

      {past.length > 0 && (
        <>
          <h3 className="text-muted-foreground mt-5 text-xs font-semibold uppercase tracking-wide">Mai devreme</h3>
          <ol className="divide-border mt-2 divide-y text-sm">
            {past.map((s) => (
              <li key={s.playedAt} className="flex gap-3 py-2">
                <time dateTime={s.playedAt} className="text-muted-foreground w-12 shrink-0 tabular-nums">
                  {time(s.playedAt)}
                </time>
                <span className="text-foreground">
                  {s.artist ? `${s.artist} – ` : ''}
                  {s.title}
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
