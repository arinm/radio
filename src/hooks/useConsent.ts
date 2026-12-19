'use client';

import { useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import { CONSENT_COOKIE_NAME, CONSENT_VERSION, CONSENT_COOKIE_MAX_AGE } from '@/lib/constants';
import type { ConsentState } from '@/types';

const DEFAULT_CONSENT: ConsentState = {
  necessary: true,
  analytics: false,
  marketing: false,
  timestamp: null,
  version: CONSENT_VERSION,
};

/** Fired after the consent cookie is written (AnalyticsWrapper and InstallBanner listen too). */
const CONSENT_EVENT = 'consent-updated';

export function subscribeConsent(onChange: () => void): () => void {
  window.addEventListener(CONSENT_EVENT, onChange);
  return () => window.removeEventListener(CONSENT_EVENT, onChange);
}

/** The raw consent cookie value, or null if there is none. A string, so it is a stable snapshot. */
export function readConsentCookie(): string | null {
  try {
    const cookie = document.cookie
      .split(';')
      .map((c) => c.trim())
      .find((c) => c.startsWith(`${CONSENT_COOKIE_NAME}=`));
    return cookie ? cookie.slice(CONSENT_COOKIE_NAME.length + 1) : null;
  } catch {
    return null;
  }
}

/** The stored consent if the cookie is valid and of the current version, else null. */
function parseConsent(raw: string | null | undefined): ConsentState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(raw));
    if (parsed.version !== CONSENT_VERSION) return null;
    return {
      necessary: true,
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      timestamp: parsed.timestamp || null,
      version: CONSENT_VERSION,
    };
  } catch {
    return null;
  }
}

export function useConsent() {
  // undefined on the server and in the hydration render: the banner waits for the browser.
  const raw = useSyncExternalStore(subscribeConsent, readConsentCookie, () => undefined);
  const mounted = raw !== undefined;
  const stored = useMemo(() => parseConsent(raw), [raw]);
  // The choice made on this page, in case the cookie could not be written.
  const [chosen, setChosen] = useState<ConsentState | null>(null);
  const [reopened, setReopened] = useState(false);

  const updateConsent = useCallback((newConsent: Partial<ConsentState>) => {
    const updated: ConsentState = {
      necessary: true,
      analytics: Boolean(newConsent.analytics),
      marketing: Boolean(newConsent.marketing),
      timestamp: new Date().toISOString(),
      version: CONSENT_VERSION,
    };

    setChosen(updated);
    setReopened(false);

    // Save to cookie
    const value = encodeURIComponent(JSON.stringify(updated));
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${CONSENT_COOKIE_NAME}=${value}; Path=/; Max-Age=${CONSENT_COOKIE_MAX_AGE}; SameSite=Lax${secure}`;

    // Dispatch event for other components (e.g., AnalyticsWrapper)
    window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: updated }));
  }, []);

  const acceptAll = useCallback(() => {
    updateConsent({ analytics: true, marketing: true });
  }, [updateConsent]);

  const acceptNecessaryOnly = useCallback(() => {
    updateConsent({ analytics: false, marketing: false });
  }, [updateConsent]);

  const revokeConsent = useCallback(() => {
    updateConsent({ analytics: false, marketing: false });
    setReopened(true);
  }, [updateConsent]);

  const decided = chosen ?? stored;

  return {
    consent: decided ?? DEFAULT_CONSENT,
    showBanner: mounted && (reopened || decided === null),
    acceptAll,
    acceptNecessaryOnly,
    updateConsent,
    revokeConsent,
    mounted,
  };
}
