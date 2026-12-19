import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/constants';
import { FavoritesContent } from './FavoritesContent';

export const metadata: Metadata = {
  title: 'Posturile Mele Favorite de Radio',
  description: 'Lista personală de posturi de radio favorite. Salvează și accesează rapid posturile preferate. Datele sunt stocate local în browser, 100% privat.',
  robots: { index: false, follow: true },
  alternates: { canonical: `${SITE_URL}/radio-favorite` },
};

export default function FavoritesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="text-3xl font-bold text-foreground sm:text-4xl">Posturile Mele Favorite de Radio</h1>
      <p className="mt-2 text-lg text-muted-foreground">
        Posturile de radio salvate în favorite. Datele sunt stocate local în browserul tău.
      </p>
      <div className="mt-8">
        <h2 className="sr-only">Posturile tale favorite</h2>
        <FavoritesContent />
      </div>
    </div>
  );
}
