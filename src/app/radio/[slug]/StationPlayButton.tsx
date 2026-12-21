'use client';

import Image from 'next/image';
import { Play, Pause, Loader2, Radio, Heart } from 'lucide-react';
import { usePlayerContext } from '@/components/PlayerContext';
import { useFavorites } from '@/hooks/useFavorites';
import { cn } from '@/lib/utils';
import type { Station } from '@/types';

interface StationPlayButtonProps {
  station: Station;
}

/** Play / pause state of this station, shared by the play card and the mobile pill. */
function useStationPlayback(station: Station) {
  const { station: currentStation, isPlaying, isLoading, error, play, togglePlay } = usePlayerContext();
  const isCurrentStation = currentStation?.slug === station.slug;
  // Once the retries have run out, the failed stream stays attached and togglePlay cannot revive it:
  // start over, like the mini-player's retry button.
  const failed = isCurrentStation && !!error && !isLoading && !isPlaying;
  return {
    isThisPlaying: isCurrentStation && isPlaying,
    isThisLoading: isCurrentStation && isLoading,
    handlePlay: () => (isCurrentStation && !failed ? togglePlay() : play(station)),
  };
}

function PlayLabel({ playing, loading }: { playing: boolean; loading: boolean }) {
  if (loading) {
    return (
      <>
        <Loader2 className="h-5 w-5 animate-spin" />
        Se încarcă...
      </>
    );
  }
  if (playing) {
    return (
      <>
        <Pause className="h-5 w-5" />
        Pauză
      </>
    );
  }
  return (
    <>
      <Play className="h-5 w-5" />
      Ascultă live
    </>
  );
}

/** Phones only: a small play button under the title, since the play card sits below the first screen. */
export function StationListenPill({ station }: StationPlayButtonProps) {
  const { isThisPlaying, isThisLoading, handlePlay } = useStationPlayback(station);
  return (
    <div className="mt-4 flex justify-center sm:hidden">
      <button
        type="button"
        onClick={handlePlay}
        aria-busy={isThisLoading}
        className={cn(
          'flex items-center gap-2 rounded-full px-6 py-2.5 text-base font-semibold transition-colors',
          isThisPlaying
            ? 'bg-primary/10 text-primary'
            : 'bg-primary text-primary-foreground shadow-lg shadow-primary/30',
        )}
      >
        <PlayLabel playing={isThisPlaying} loading={isThisLoading} />
        {/* Screen readers: tells it apart from the play card's button further down. */}
        <span className="sr-only"> {station.name}</span>
      </button>
    </div>
  );
}

export function StationPlayButton({ station }: StationPlayButtonProps) {
  const { isThisPlaying, isThisLoading, handlePlay } = useStationPlayback(station);
  const { isFavorite, toggleFavorite, mounted } = useFavorites();

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card p-8 text-center sm:min-w-[240px]">
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 overflow-hidden">
        {station.logoUrl ? (
          <Image
            src={station.logoUrl}
            alt={`${station.name} logo`}
            width={80}
            height={80}
            className="h-16 w-16 object-contain"
          />
        ) : (
          <Radio className="h-10 w-10 text-primary" />
        )}
      </div>

      <button
        onClick={handlePlay}
        aria-busy={isThisLoading}
        className={cn(
          'flex w-full items-center justify-center gap-2 rounded-xl px-8 py-4 text-lg font-semibold transition-all',
          isThisPlaying
            ? 'bg-primary/10 text-primary hover:bg-primary/20'
            : 'bg-primary text-primary-foreground hover:bg-primary/90',
        )}
      >
        <PlayLabel playing={isThisPlaying} loading={isThisLoading} />
      </button>

      {mounted && (
        <button
          onClick={() => toggleFavorite(station.slug)}
          className={cn(
            'flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors',
            isFavorite(station.slug)
              ? 'text-red-500'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          <Heart className={cn('h-4 w-4', isFavorite(station.slug) && 'fill-current')} />
          {isFavorite(station.slug) ? 'În favorite' : 'Adaugă la favorite'}
        </button>
      )}
    </div>
  );
}
