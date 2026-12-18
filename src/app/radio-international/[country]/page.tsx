import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CountryStations, countryTitle } from '@/components/country/CountryStations';
import { COUNTRIES, getCountryBySlug } from '@/lib/countries';
import { openGraphMeta, paginatedCanonical } from '@/lib/seo';
import { SITE_URL } from '@/lib/constants';

export const revalidate = 3600;
export const dynamicParams = false;

interface Props {
  params: Promise<{ country: string }>;
  searchParams: Promise<{ page?: string }>;
}

export function generateStaticParams() {
  return COUNTRIES.filter((c) => c.code !== 'MD').map((c) => ({ country: c.slug }));
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const country = getCountryBySlug((await params).country);
  if (!country || country.code === 'MD') return {};
  const page = Math.max(1, parseInt((await searchParams).page || '1', 10) || 1);
  const title = page > 1 ? `${countryTitle(country)} - Pagina ${page}` : countryTitle(country);
  const description = `Ascultă online posturi de radio ${country.adjective}, live și gratuit, din România sau de oriunde: ${country.intro.slice(0, 90).replace(/\s+\S*$/, '')}…`;
  const url = paginatedCanonical(`${SITE_URL}/radio-international/${country.slug}`, page);
  return { title, description, alternates: { canonical: url }, openGraph: openGraphMeta({ title, description, url }) };
}

export default async function CountryPage({ params, searchParams }: Props) {
  const country = getCountryBySlug((await params).country);
  if (!country || country.code === 'MD') notFound();
  const page = Math.max(1, parseInt((await searchParams).page || '1', 10) || 1);
  return <CountryStations country={country} page={page} />;
}
