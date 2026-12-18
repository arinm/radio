'use client';

import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Tab = 'all' | 'ro' | 'foreign';

interface StationTabsProps {
  romanian: ReactNode;
  foreign: ReactNode;
  counts: { ro: number; foreign: number };
}

/**
 * "Toate / Românești / Străine" filter for the home page list. Both lists are
 * rendered on the server and stay in the HTML (crawlers see every link); the
 * filter only hides one of them.
 */
export function StationTabs({ romanian, foreign, counts }: StationTabsProps) {
  const [tab, setTab] = useState<Tab>('ro');
  if (counts.foreign === 0) return <>{romanian}</>;

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'all', label: 'Toate', count: counts.ro + counts.foreign },
    { key: 'ro', label: 'Românești', count: counts.ro },
    { key: 'foreign', label: 'Străine', count: counts.foreign },
  ];

  return (
    <>
      <div role="group" aria-label="Ce posturi arăt" className="bg-muted mb-5 inline-flex rounded-lg p-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            aria-pressed={tab === t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
              tab === t.key
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {t.label} <span className="text-muted-foreground tabular-nums">{t.count}</span>
          </button>
        ))}
      </div>
      <div hidden={tab === 'foreign'}>{romanian}</div>
      <div hidden={tab === 'ro'} className={tab === 'all' ? 'mt-10' : undefined}>
        {foreign}
      </div>
    </>
  );
}
