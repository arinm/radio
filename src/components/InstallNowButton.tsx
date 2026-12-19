'use client';

import { useState, useSyncExternalStore } from 'react';
import { Download } from 'lucide-react';
import { getInstallPrompt, promptInstall, subscribeInstallPrompt } from '@/lib/install-prompt';

/**
 * One tap install where the browser offers it (Chrome/Edge on Android and desktop). Renders
 * nothing elsewhere (Safari, Firefox, already installed): the step-by-step guide stays below.
 */
export function InstallNowButton() {
  const prompt = useSyncExternalStore(subscribeInstallPrompt, getInstallPrompt, () => null);
  const [outcome, setOutcome] = useState<'accepted' | 'dismissed' | 'error' | null>(null);

  // The event is used up once prompted, so after the dialog a short line replaces the button.
  if (outcome) {
    return (
      <p role="status" className="mt-6 text-base font-medium text-foreground">
        {outcome === 'accepted'
          ? 'Gata! RadioVibe e instalat.'
          : 'Poți instala oricând din meniul browserului, cu pașii de mai jos.'}
      </p>
    );
  }
  if (!prompt) return null;

  const handleClick = async () => {
    const result = await promptInstall();
    if (result !== 'unavailable') setOutcome(result);
  };

  return (
    <div className="mt-6">
      <button
        onClick={handleClick}
        className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
      >
        <Download className="h-5 w-5" />
        Instalează acum
      </button>
      <p className="mt-2 text-sm text-muted-foreground">
        Se deschide fereastra de instalare a browserului. Pașii de mai jos nu mai sunt necesari.
      </p>
    </div>
  );
}
