import type { Metadata } from 'next';
import { CountryStations, countryTitle } from '@/components/country/CountryStations';
import { getCountryByCode } from '@/lib/countries';
import { openGraphMeta, paginatedCanonical } from '@/lib/seo';
import { SITE_URL } from '@/lib/constants';

export const revalidate = 3600;

const moldova = getCountryByCode('MD')!;
const DESCRIPTION =
  'Ascultă online posturile de radio din Republica Moldova: Chișinău și restul țării, în limba română, live și gratuit, fără aplicație și fără cont.';

interface Props {
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = Math.max(1, parseInt((await searchParams).page || '1', 10) || 1);
  const title = page > 1 ? `${countryTitle(moldova)} - Pagina ${page}` : countryTitle(moldova);
  const url = paginatedCanonical(`${SITE_URL}/radio-moldova`, page);
  return { title, description: DESCRIPTION, alternates: { canonical: url }, openGraph: openGraphMeta({ title, description: DESCRIPTION, url }) };
}

export default async function MoldovaPage({ searchParams }: Props) {
  const page = Math.max(1, parseInt((await searchParams).page || '1', 10) || 1);
  return <CountryStations country={moldova} page={page} />;
}
