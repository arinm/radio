'use client';

import { useEffect } from 'react';

export function ServiceWorkerRegister() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      // A new script URL per deploy makes the browser install the new worker (see public/sw.js).
      const version = encodeURIComponent(process.env.NEXT_PUBLIC_SW_VERSION ?? 'v2');
      navigator.serviceWorker.register(`/sw.js?v=${version}`).catch(() => {
        // SW registration failed silently
      });
    }
  }, []);

  return null;
}
