'use client';

import { useState, useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { Download, X } from 'lucide-react';
import { readConsentCookie, subscribeConsent } from '@/hooks/useConsent';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISSED_KEY = 'radiovibe_install_dismissed';
const DISMISS_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days

const hasConsentCookie = () => readConsentCookie() !== null;
const subscribeNothing = () => () => {};

/** Not installed and not dismissed in the last 7 days. Read in the browser only. */
function isEligible(): boolean {
  try {
    if (window.matchMedia('(display-mode: standalone)').matches) return false;
    const dismissed = parseInt(localStorage.getItem(DISMISSED_KEY) || '', 10);
    return !(dismissed && Date.now() - dismissed < DISMISS_DURATION);
  } catch {
    return false;
  }
}

const isMobileDevice = () =>
  /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

export function InstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalling, setIsInstalling] = useState(false);
  const [timerDone, setTimerDone] = useState(false);
  const [closed, setClosed] = useState(false);
  // The banner waits until the cookie choice is made (the cookie is read again on 'consent-updated').
  const hasConsent = useSyncExternalStore(subscribeConsent, hasConsentCookie, () => false);
  const eligible = useSyncExternalStore(subscribeNothing, isEligible, () => false);

  // Chrome fires beforeinstallprompt once, early: catch it from the first render, even
  // before the cookie choice, and keep it for the "Instalează" button.
  useEffect(() => {
    if (!isEligible()) return; // leave the browser's own install UI alone
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  // iOS/Safari has no install prompt: on mobile, show the "Vezi cum" banner 2 s after the cookie choice.
  useEffect(() => {
    if (!hasConsent || !isMobileDevice()) return;
    const mobileTimeout = setTimeout(() => setTimerDone(true), 2000);
    return () => clearTimeout(mobileTimeout);
  }, [hasConsent]);

  const handleInstall = async () => {
    if (deferredPrompt) {
      setIsInstalling(true);
      try {
        await deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
          setClosed(true);
        }
      } catch {
        // User cancelled or error
      }
      setIsInstalling(false);
      setDeferredPrompt(null);
    }
  };

  const handleDismiss = () => {
    setClosed(true);
    try {
      localStorage.setItem(DISMISSED_KEY, Date.now().toString());
    } catch {
      // Storage blocked: closed for this page only
    }
  };

  if (!hasConsent || !eligible || closed || !(deferredPrompt || timerDone)) return null;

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
              disabled={isInstalling}
              className="flex-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
            >
              {isInstalling ? 'Se instalează...' : 'Instalează'}
            </button>
          ) : (
            <Link
              href="/instaleaza"
              className="flex-1 rounded-lg bg-primary px-4 py-2 text-center text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Vezi cum
            </Link>
          )}
          <button
            onClick={handleDismiss}
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            Nu acum
          </button>
        </div>
      </div>
    </aside>
  );
}
