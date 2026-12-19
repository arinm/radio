import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CountryStations, countryTitle } from '@/components/country/CountryStations';
import { COUNTRIES, getCountryBySlug } from '@/lib/countries';
import { openGraphMeta } from '@/lib/seo';
import { SITE_URL } from '@/lib/constants';

export const revalidate = 3600;
export const dynamicParams = false;

interface Props {
  params: Promise<{ country: string }>;
}

export function generateStaticParams() {
  return COUNTRIES.filter((c) => c.code !== 'MD').map((c) => ({ country: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const country = getCountryBySlug((await params).country);
  if (!country || country.code === 'MD') return {};
  const title = countryTitle(country);
  const description = `Ascultă online posturi de radio ${country.adjective}, live și gratuit, din România sau de oriunde: ${country.intro.slice(0, 90).replace(/\s+\S*$/, '')}…`;
  const url = `${SITE_URL}/radio-international/${country.slug}`;
  return { title, description, alternates: { canonical: url }, openGraph: openGraphMeta({ title, description, url }) };
}

export default async function CountryPage({ params }: Props) {
  const country = getCountryBySlug((await params).country);
  if (!country || country.code === 'MD') notFound();
  return <CountryStations country={country} />;
}
