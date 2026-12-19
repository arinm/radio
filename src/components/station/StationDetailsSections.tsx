import Link from 'next/link';
import { Calendar, Building2, Quote, MapPin, Mic2, Phone, Mail, Home, Globe } from 'lucide-react';
import { bandLabel, cityCount, formatFrequency, getCityFrequencyIndex } from '@/lib/station-details';
import { cityPageSlugs } from '@/lib/city-pages';
import { slugify } from '@/lib/utils';
import type { Station, StationDetails } from '@/types';

const TYPE_LABEL: Record<StationDetails['type'], string> = {
  national: 'Post național',
  regional: 'Post regional',
  local: 'Post local',
  online: 'Radio online (doar pe internet)',
};

const SOCIAL_LABEL: Record<string, string> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  x: 'X',
};

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="text-foreground scroll-mt-24 text-2xl font-bold">
      {children}
    </h2>
  );
}

/**
 * The editorial body of a station page: history, key facts, FM frequencies
 * (linked to the city pages), current shows and public contact details.
 */
export function StationDetailsSections({
  station,
  details,
}: {
  station: Station;
  details: StationDetails;
}) {
  const name = station.name;
  const linkedCities = cityPageSlugs();
  const facts: { icon: React.ReactNode; label: string; value: React.ReactNode }[] = [];
  if (details.slogan)
    facts.push({ icon: <Quote className="h-4 w-4" />, label: 'Slogan', value: `„${details.slogan}”` });
  if (details.foundedYear)
    facts.push({ icon: <Calendar className="h-4 w-4" />, label: 'În emisie din', value: details.foundedYear });
  if (details.owner)
    facts.push({ icon: <Building2 className="h-4 w-4" />, label: 'Operator', value: details.owner });
  if (details.network && details.network !== details.owner)
    facts.push({ icon: <Building2 className="h-4 w-4" />, label: 'Grup', value: details.network });
  facts.push({ icon: <MapPin className="h-4 w-4" />, label: 'Tip', value: TYPE_LABEL[details.type] });
  const nCities = cityCount(details.frequencies);
  if (nCities > 0)
    facts.push({
      icon: <MapPin className="h-4 w-4" />,
      label: 'Frecvențe',
      value: `${nCities} ${nCities === 1 ? 'oraș' : 'orașe'}`,
    });

  const freqs = [...details.frequencies].sort((a, b) => a.city.localeCompare(b.city, 'ro'));
  const social = Object.entries(details.social ?? {}).filter(([, url]) => url?.startsWith('http'));
  const contact = details.contact;
  const hasContact = contact && (contact.phone || contact.email || contact.address);
  const cityIndex = getCityFrequencyIndex();

  return (
    <div className="space-y-14">
      {/* About + facts */}
      {(details.history.length > 0 || facts.length > 0) && (
        <section aria-labelledby="despre" className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <SectionTitle id="despre">Despre {name}</SectionTitle>
            <div className="text-muted-foreground mt-4 space-y-4 text-base leading-relaxed">
              {details.history.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {details.sources.length > 0 && (
              <p className="text-muted-foreground mt-5 text-xs">
                Surse:{' '}
                {details.sources.slice(0, 5).map((src, i) => {
                  let host = src;
                  try {
                    host = new URL(src).hostname.replace(/^www\./, '');
                  } catch {}
                  return (
                    <span key={src}>
                      {i > 0 && ', '}
                      <a href={src} target="_blank" rel="noopener noreferrer nofollow" className="underline hover:text-foreground">
                        {host}
                      </a>
                    </span>
                  );
                })}
                . Verificat la{' '}
                {new Date(details.checkedAt).toLocaleDateString('ro-RO', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
                .
              </p>
            )}
          </div>
          <aside className="border-border bg-card h-fit rounded-2xl border p-5">
            <h3 className="text-foreground mb-3 font-semibold">Pe scurt</h3>
            <dl className="space-y-3 text-sm">
              {facts.map((f) => (
                <div key={f.label} className="relative pl-7">
                  <dt className="text-muted-foreground text-xs">
                    <span aria-hidden="true" className="text-primary absolute top-0.5 left-0">
                      {f.icon}
                    </span>
                    {f.label}
                  </dt>
                  <dd className="text-foreground font-medium">{f.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </section>
      )}

      {/* Frequencies */}
      {freqs.length > 0 && (
        <section aria-labelledby="frecvente">
          <SectionTitle id="frecvente">Frecvențe {name}</SectionTitle>
          <p className="text-muted-foreground mt-2 text-sm">
            {freqs.length === 1
              ? `${name} emite pe ${formatFrequency(freqs[0].mhz)} în ${freqs[0].city}.`
              : nCities === 1
                ? `${name} emite pe ${freqs.map((f) => formatFrequency(f.mhz)).join(' și ')} în ${freqs[0].city}.`
                : `${name} se aude pe ${bandLabel(freqs)} în ${nCities} orașe. Dacă nu prinzi postul la radio, îl asculți online pe această pagină.`}
          </p>
          <ul className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {freqs.map((f) => {
              const citySlug = slugify(f.city);
              const linked = linkedCities.has(citySlug);
              const label = cityIndex.get(citySlug)?.name ?? f.city;
              const inner = (
                <>
                  <span className="text-foreground truncate">{label}</span>
                  <span className="text-primary font-semibold tabular-nums">{formatFrequency(f.mhz)}</span>
                </>
              );
              const cls =
                'border-border bg-card flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm';
              return (
                <li key={`${f.city}-${f.mhz}`}>
                  {linked ? (
                    <Link
                      href={`/radio-orase/${citySlug}`}
                      className={`${cls} hover:border-primary transition-colors`}
                      title={`Radio ${label}: toate posturile și frecvențele`}
                    >
                      {inner}
                    </Link>
                  ) : (
                    <div className={cls}>{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Shows */}
      {details.shows.length > 0 && (
        <section aria-labelledby="emisiuni">
          <SectionTitle id="emisiuni">Emisiuni {name}</SectionTitle>
          <div className="border-border mt-5 overflow-x-auto rounded-2xl border">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50 text-muted-foreground text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 font-medium">Emisiune</th>
                  <th className="px-4 py-3 font-medium">Prezentatori</th>
                  <th className="px-4 py-3 font-medium">Când</th>
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                {details.shows.map((s) => (
                  <tr key={`${s.name}-${s.days}-${s.time}`}>
                    <td className="text-foreground px-4 py-3 font-medium">
                      <span className="inline-flex items-center gap-2">
                        <Mic2 className="text-primary h-4 w-4 shrink-0" />
                        {s.name}
                      </span>
                    </td>
                    <td className="text-muted-foreground px-4 py-3">{s.hosts.join(', ') || '—'}</td>
                    <td className="text-muted-foreground whitespace-nowrap px-4 py-3">
                      {[s.days, s.time].filter(Boolean).join(', ') || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Contact + social */}
      {(hasContact || social.length > 0) && (
        <section aria-labelledby="contact">
          <SectionTitle id="contact">Contact {name}</SectionTitle>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {hasContact && (
              <ul className="border-border bg-card space-y-3 rounded-2xl border p-5 text-sm">
                {contact?.phone && (
                  <li className="flex items-center gap-3">
                    <Phone className="text-primary h-4 w-4" />
                    <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`} className="text-foreground hover:underline">
                      {contact.phone}
                    </a>
                  </li>
                )}
                {contact?.email && (
                  <li className="flex items-center gap-3">
                    <Mail className="text-primary h-4 w-4" />
                    <a href={`mailto:${contact.email}`} className="text-foreground hover:underline">
                      {contact.email}
                    </a>
                  </li>
                )}
                {contact?.address && (
                  <li className="flex items-start gap-3">
                    <Home className="text-primary mt-0.5 h-4 w-4" />
                    <span className="text-foreground">{contact.address}</span>
                  </li>
                )}
              </ul>
            )}
            {social.length > 0 && (
              <ul className="border-border bg-card flex flex-wrap content-start gap-2 rounded-2xl border p-5">
                {social.map(([key, url]) => (
                  <li key={key}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border-border text-foreground hover:border-primary inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      {SOCIAL_LABEL[key] ?? key}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="text-muted-foreground mt-3 text-xs">
            Datele de contact sunt ale postului {name}, preluate de pe site-ul oficial. RadioVibe nu este afiliat
            postului.
          </p>
        </section>
      )}
    </div>
  );
}
