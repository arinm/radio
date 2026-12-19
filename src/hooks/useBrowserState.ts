'use client';

import { useSyncExternalStore } from 'react';

// Browser-only state read with useSyncExternalStore instead of setState in a
// mount effect: the server and the hydration render get the server value, then
// React re-renders once with the browser value; on client navigation the browser
// value is there from the first render.

const subscribeNothing = () => () => {};

/** false on the server and in the hydration render, true afterwards. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
}

const storageSubscribers = new Map<string, (onChange: () => void) => () => void>();

/** One stable subscribe function per key, so React doesn't resubscribe on every render. */
function subscribeStorage(key: string) {
  let subscribe = storageSubscribers.get(key);
  if (!subscribe) {
    subscribe = (onChange) => {
      const onStorage = (e: StorageEvent) => {
        if (e.key === key) onChange();
      };
      window.addEventListener('storage', onStorage);
      return () => window.removeEventListener('storage', onStorage);
    };
    storageSubscribers.set(key, subscribe);
  }
  return subscribe;
}

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * A localStorage entry: undefined on the server and in the hydration render,
 * then the stored string (null if missing). Follows changes made in other tabs.
 */
export function useStoredString(key: string): string | null | undefined {
  return useSyncExternalStore(
    subscribeStorage(key),
    () => readStorage(key),
    () => undefined,
  );
}
