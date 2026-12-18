import type { Metadata } from 'next';
import Link from 'next/link';
import { Globe2 } from 'lucide-react';
import { COUNTRIES } from '@/lib/countries';
import { slugsForCountry } from '@/lib/station-details';
import { countryPath } from '@/components/country/CountryStations';
import { breadcrumbJsonLd, openGraphMeta } from '@/lib/seo';
import { SITE_URL } from '@/lib/constants';
import { postCount } from '@/lib/utils';

export const revalidate = 86400;

const TITLE = 'Radio Internațional Online - Posturi din Italia, Spania, Anglia';
const DESCRIPTION =
  'Posturi de radio din străinătate, ascultate live și gratuit: Italia, Spania, Germania, Marea Britanie, Franța, Ungaria, Moldova și altele, pe o singură pagină.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/radio-international` },
  openGraph: openGraphMeta({ title: TITLE, description: DESCRIPTION, url: `${SITE_URL}/radio-international` }),
};

export default function InternationalPage() {
  const breadcrumbs = [
    { name: 'Acasă', url: SITE_URL },
    { name: 'Radio internațional', url: `${SITE_URL}/radio-international` },
  ];
  const countries = COUNTRIES.map((c) => ({ ...c, count: slugsForCountry(c.code).length })).filter((c) => c.count > 0);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(breadcrumbs)) }} />
      <div className="mx-auto max-w-7xl px-4 py-12">
        <nav className="text-muted-foreground mb-6 text-sm" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-foreground">Acasă</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">Radio internațional</span>
        </nav>
        <h1 className="text-foreground text-3xl font-bold sm:text-4xl">Radio internațional: posturi din alte țări</h1>
        <p className="text-muted-foreground mt-3 max-w-3xl text-lg">
          Pentru românii din străinătate și pentru cei care vor să asculte radio din alte țări: posturile mari din
          Italia, Spania, Germania, Marea Britanie, Franța, Ungaria și Republica Moldova, live și gratuit.
        </p>
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {countries.map((c) => (
            <Link
              key={c.code}
              href={countryPath(c)}
              className="group border-border bg-card hover:border-primary hover:bg-primary/5 rounded-xl border p-5 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-lg">
                  <Globe2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-foreground group-hover:text-primary font-semibold">
                    {c.code === 'MD' ? 'Radio Moldova' : `Radio ${c.name}`}
                  </h2>
                  <p className="text-muted-foreground text-xs">{postCount(c.count)}</p>
                </div>
              </div>
              <p className="text-muted-foreground mt-3 line-clamp-2 text-sm">{c.intro}</p>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
