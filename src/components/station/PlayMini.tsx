'use client';

import { Play, Pause, Loader2 } from 'lucide-react';
import { usePlayerContext } from '@/components/PlayerContext';
import type { Station } from '@/types';

/** Small round play/pause button for station rows in tables. */
export function PlayMini({ station }: { station: Station }) {
  const { station: current, isPlaying, isLoading, play, togglePlay } = usePlayerContext();
  const isCurrent = current?.slug === station.slug;
  const label = isCurrent && isPlaying ? `Oprește ${station.name}` : `Ascultă ${station.name}`;
  return (
    <button
      type="button"
      onClick={() => (isCurrent ? togglePlay() : play(station))}
      aria-label={label}
      title={label}
      className="bg-primary text-primary-foreground flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform hover:scale-105"
    >
      {isCurrent && isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : isCurrent && isPlaying ? (
        <Pause className="h-4 w-4" />
      ) : (
        <Play className="ml-0.5 h-4 w-4" />
      )}
    </button>
  );
}
