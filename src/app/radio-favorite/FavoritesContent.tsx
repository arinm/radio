'use client';

import { useEffect, useState } from 'react';
import { useFavorites } from '@/hooks/useFavorites';
import { StationGrid } from '@/components/StationGrid';
import { StationGridSkeleton } from '@/components/Skeletons';
import type { Station } from '@/types';
import { Heart } from 'lucide-react';
import Link from 'next/link';

export function FavoritesContent() {
  const { favorites, mounted } = useFavorites();
  // Stations fetched for one list of favorites; a new list means a new fetch.
  const [fetched, setFetched] = useState<{ key: string; stations: Station[] } | null>(null);
  const key = favorites.join(',');

  useEffect(() => {
    if (!mounted || !key) return;
    let cancelled = false;
    fetch(`/api/stations?slugs=${key}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled) setFetched({ key, stations: data?.stations || [] });
      })
      .catch(() => {
        // Show an empty grid rather than a skeleton forever
        if (!cancelled) setFetched({ key, stations: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [key, mounted]);

  if (!mounted || (key && fetched?.key !== key)) {
    return <StationGridSkeleton count={4} />;
  }

  if (favorites.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Heart className="h-12 w-12 text-muted-foreground/50" />
        <p className="mt-4 text-lg text-muted-foreground">Nu ai posturi favorite încă.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Apasă pe iconița cu inimă de pe orice post de radio ca să-l adaugi la favorite.
        </p>
        <Link
          href="/cauta-radio-romania"
          className="mt-6 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Descoperă posturi de radio
        </Link>
      </div>
    );
  }

  return <StationGrid stations={fetched?.stations ?? []} />;
}
