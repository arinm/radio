'use client';

import { useMemo, useState } from 'react';
import { useStoredString } from '@/hooks/useBrowserState';
import { Star, Check } from 'lucide-react';

const ISSUES: { key: string; label: string }[] = [
  { key: 'nu-porneste', label: 'Nu pornește' },
  { key: 'se-opreste', label: 'Se oprește sau se întrerupe' },
  { key: 'sunet-slab', label: 'Sunet slab' },
  { key: 'prea-multe-reclame', label: 'Prea multe reclame' },
  { key: 'alt-post', label: 'Se aude alt post' },
];

interface Summary {
  average: number;
  count: number;
}

interface SavedFeedback {
  rated: number | null;
  reported: string[];
}

/** What this visitor already sent today, from localStorage (nothing on another day). */
function parseToday(raw: string | null | undefined): SavedFeedback {
  try {
    const saved = JSON.parse(raw || '{}');
    if (saved.day === new Date().toDateString()) {
      return { rated: saved.rated ?? null, reported: saved.reported ?? [] };
    }
  } catch {}
  return { rated: null, reported: [] };
}

interface StationFeedbackProps {
  slug: string;
  stationName: string;
  initialSummary: Summary | null;
  minShown: number;
}

/** Rate the station (1–5) and report what went wrong. One vote per day per visitor. */
export function StationFeedback({ slug, stationName, initialSummary, minShown }: StationFeedbackProps) {
  const [summary, setSummary] = useState(initialSummary);
  const [hover, setHover] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const storeKey = `rv-feedback:${slug}`;
  const savedRaw = useStoredString(storeKey);
  const saved = useMemo(() => parseToday(savedRaw), [savedRaw]);
  // Sent on this page; wins over what was saved (and still works if localStorage is blocked).
  const [ratedNow, setRatedNow] = useState<number | null>(null);
  const [reportedNow, setReportedNow] = useState<string[] | null>(null);
  const rated = ratedNow ?? saved.rated;
  const reported = reportedNow ?? saved.reported;

  const save = (next: { rated?: number | null; reported?: string[] }) => {
    try {
      localStorage.setItem(
        storeKey,
        JSON.stringify({ day: new Date().toDateString(), rated, reported, ...next }),
      );
    } catch {}
  };

  const send = async (body: { rating?: number; issue?: string }) => {
    setError(null);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, ...body }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Eroare');
      if (data.summary) setSummary(data.summary);
      return true;
    } catch (e) {
      setError((e as Error).message || 'Nu am putut trimite. Încearcă din nou.');
      return false;
    }
  };

  const rate = async (n: number) => {
    if (rated) return;
    if (await send({ rating: n })) {
      setRatedNow(n);
      save({ rated: n });
    }
  };

  const report = async (key: string) => {
    if (reported.includes(key)) return;
    if (await send({ issue: key })) {
      const next = [...reported, key];
      setReportedNow(next);
      save({ reported: next });
    }
  };

  const shown = rated ?? hover;

  return (
    <section aria-labelledby="parerea-ta" className="border-border bg-card rounded-2xl border p-5 sm:p-6">
      <h2 id="parerea-ta" className="text-foreground text-xl font-bold">
        Cum se aude {stationName}?
      </h2>
      {summary && summary.count >= minShown && (
        <p className="text-muted-foreground mt-1 text-sm">
          Nota ascultătorilor: <strong className="text-foreground">{summary.average.toLocaleString('ro-RO')}</strong> din
          5 ({summary.count} {summary.count === 1 ? 'vot' : 'voturi'})
        </p>
      )}

      <div className="mt-4 flex items-center gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            disabled={rated !== null}
            onClick={() => rate(n)}
            onMouseEnter={() => !rated && setHover(n)}
            aria-label={`${n} din 5`}
            className="p-1 disabled:cursor-default"
          >
            <Star
              className={`h-7 w-7 transition-colors ${n <= shown ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`}
            />
          </button>
        ))}
        {rated && <span className="text-muted-foreground ml-2 text-sm">Mulțumim pentru notă!</span>}
      </div>

      <h3 className="text-foreground mt-6 text-sm font-semibold">Ce n-a mers?</h3>
      <div className="mt-2 flex flex-wrap gap-2">
        {ISSUES.map((i) => {
          const done = reported.includes(i.key);
          return (
            <button
              key={i.key}
              type="button"
              onClick={() => report(i.key)}
              disabled={done}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${
                done ? 'border-primary text-primary' : 'border-border text-foreground hover:border-primary'
              }`}
            >
              {done && <Check className="h-3.5 w-3.5" />}
              {i.label}
            </button>
          );
        })}
      </div>
      {reported.length > 0 && (
        <p className="text-muted-foreground mt-2 text-xs">Am primit semnalarea. Verificăm streamul cât mai repede.</p>
      )}
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </section>
  );
}
