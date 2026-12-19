'use client';

import { useState, useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Download, X } from 'lucide-react';
import { readConsentCookie, subscribeConsent } from '@/hooks/useConsent';
import {
  DISMISSED_KEY,
  getInstallPrompt,
  isAppInstalled,
  promptInstall,
  subscribeInstallPrompt,
} from '@/lib/install-prompt';

const hasConsentCookie = () => readConsentCookie() !== null;

/** Not installed and never refused. Read in the browser only. */
function isEligible(): boolean {
  if (isAppInstalled()) return false;
  try {
    return localStorage.getItem(DISMISSED_KEY) === null;
  } catch {
    return false;
  }
}

const isMobileDevice = () =>
  /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

export function InstallBanner() {
  const pathname = usePathname();
  const [timerDone, setTimerDone] = useState(false);
  const [closed, setClosed] = useState(false);
  // The banner waits until the cookie choice is made (the cookie is read again on 'consent-updated').
  const hasConsent = useSyncExternalStore(subscribeConsent, hasConsentCookie, () => false);
  // Re-read when the install prompt arrives or the app gets installed.
  const eligible = useSyncExternalStore(subscribeInstallPrompt, isEligible, () => false);
  // Chrome's install prompt, caught in <head> before hydration (src/lib/install-prompt.ts).
  const deferredPrompt = useSyncExternalStore(subscribeInstallPrompt, getInstallPrompt, () => null);

  // iOS/Safari has no install prompt: on mobile, show the "Vezi cum" banner 2 s after the cookie choice.
  useEffect(() => {
    if (!hasConsent || !isMobileDevice()) return;
    const mobileTimeout = setTimeout(() => setTimerDone(true), 2000);
    return () => clearTimeout(mobileTimeout);
  }, [hasConsent]);

  /** Closed for good: we ask once. /instaleaza and the footer link remain. */
  const handleDismiss = () => {
    setClosed(true);
    try {
      localStorage.setItem(DISMISSED_KEY, Date.now().toString());
    } catch {
      // Storage blocked: closed for this page only
    }
  };

  // The native dialog takes over at once. If it is cancelled, that counts as "Nu";
  // if it is accepted, appinstalled marks the app as installed.
  const handleInstall = async () => {
    setClosed(true);
    if ((await promptInstall()) === 'dismissed') handleDismiss();
  };

  // /instaleaza is the instructions page itself (with its own install button).
  if (pathname === '/instaleaza') return null;
  // Mobile only: with Chrome's prompt right after the cookie choice, otherwise ("Vezi cum") after 2 s.
  if (!hasConsent || !eligible || closed) return null;
  if (!timerDone && !(deferredPrompt && isMobileDevice())) return null;

  return (
    <aside aria-label="Instalează RadioVibe" className="install-banner fixed right-4 bottom-4 left-4 z-50 md:hidden">
      <div className="relative rounded-xl border border-border bg-card p-4 shadow-lg">
        <button
          onClick={handleDismiss}
          className="absolute right-2 top-2 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label="Închide"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary">
            <Download className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="flex-1 pr-6">
            <p className="text-sm font-medium text-foreground">
              Instalează RadioVibe
            </p>
            <p className="text-xs text-muted-foreground">
              Acces rapid de pe ecranul principal
            </p>
          </div>
        </div>

        <div className="mt-3 flex gap-2">
          {deferredPrompt ? (
            <button
              onClick={handleInstall}
              className="flex-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Instalează
            </button>
          ) : (
            <Link
              href="/instaleaza"
              onClick={handleDismiss}
              className="flex-1 rounded-lg bg-primary px-4 py-2 text-center text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Vezi cum
            </Link>
          )}
          <button
            onClick={handleDismiss}
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            Nu
          </button>
        </div>
      </div>
    </aside>
  );
}
