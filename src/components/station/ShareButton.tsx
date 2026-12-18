'use client';

import { useEffect, useRef, useState } from 'react';
import { Share2, Link2, Check } from 'lucide-react';

interface ShareButtonProps {
  url: string;
  title: string;
  className?: string;
}

/**
 * Native share sheet where the browser has one (phones), otherwise a small
 * menu: copy link, WhatsApp, Facebook. Replaces the old button that had no handler.
 */
export function ShareButton({ url, title, className }: ShareButtonProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const share = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (err) {
        // The user closed the share sheet: nothing to do.
        if ((err as Error).name === 'AbortError') return;
      }
    }
    setOpen((o) => !o);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copiază linkul:', url);
    }
  };

  const enc = encodeURIComponent;
  const item =
    'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-foreground hover:bg-muted';

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={share} className={className} aria-haspopup="menu" aria-expanded={open}>
        <Share2 className="h-4 w-4" />
        Distribuie
      </button>
      {open && (
        <div
          role="menu"
          className="absolute left-0 z-30 mt-2 w-52 rounded-xl border border-border bg-card p-1.5 shadow-xl"
        >
          <button type="button" role="menuitem" onClick={copy} className={item}>
            {copied ? <Check className="h-4 w-4 text-green-600" /> : <Link2 className="h-4 w-4" />}
            {copied ? 'Link copiat' : 'Copiază linkul'}
          </button>
          <a
            role="menuitem"
            className={item}
            href={`https://wa.me/?text=${enc(`${title} ${url}`)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
          <a
            role="menuitem"
            className={item}
            href={`https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Facebook
          </a>
        </div>
      )}
    </div>
  );
}
