import Link from 'next/link';
import { Radio } from 'lucide-react';
import { BRAND_NAME } from '@/lib/constants';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Radio className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-lg text-foreground"><span className="font-bold">Radio</span>Vibe</span>
            </Link>
            <p className="mt-3 text-sm text-muted-foreground">
              Ascultă cele mai bune posturi de radio din România, live și gratuit. Muzică, știri, sport și divertisment.
            </p>
          </div>

          {/* Browse */}
          <div>
            <p className="text-sm font-semibold text-foreground">Descoperă</p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link href="/cauta-radio-romania" className="text-sm text-muted-foreground hover:text-foreground">
                  Toate posturile
                </Link>
              </li>
              <li>
                <Link href="/radio-genuri" className="text-sm text-muted-foreground hover:text-foreground">
                  Genuri muzicale
                </Link>
              </li>
              <li>
                <Link href="/radio-orase" className="text-sm text-muted-foreground hover:text-foreground">
                  Radio pe orașe
                </Link>
              </li>
              <li>
                <Link href="/radio-moldova" className="text-sm text-muted-foreground hover:text-foreground">
                  Radio Moldova
                </Link>
              </li>
              <li>
                <Link href="/radio-international" className="text-sm text-muted-foreground hover:text-foreground">
                  Radio internațional
                </Link>
              </li>
              <li>
                <Link href="/mod-condus" className="text-sm text-muted-foreground hover:text-foreground">
                  Mod condus
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-sm text-muted-foreground hover:text-foreground">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/radio-favorite" className="text-sm text-muted-foreground hover:text-foreground">
                  Favorite
                </Link>
              </li>
              <li>
                <Link href="/instaleaza" className="text-sm text-muted-foreground hover:text-foreground">
                  Instalează aplicația
                </Link>
              </li>
            </ul>
          </div>

          {/* Popular Genres */}
          <div>
            <p className="text-sm font-semibold text-foreground">Genuri populare</p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link href="/radio-genuri/pop" className="text-sm text-muted-foreground hover:text-foreground">
                  Pop
                </Link>
              </li>
              <li>
                <Link href="/radio-genuri/rock" className="text-sm text-muted-foreground hover:text-foreground">
                  Rock
                </Link>
              </li>
              <li>
                <Link href="/radio-genuri/manele" className="text-sm text-muted-foreground hover:text-foreground">
                  Manele
                </Link>
              </li>
              <li>
                <Link href="/radio-genuri/stiri" className="text-sm text-muted-foreground hover:text-foreground">
                  Știri
                </Link>
              </li>
              <li>
                <Link href="/radio-genuri/dance" className="text-sm text-muted-foreground hover:text-foreground">
                  Dance
                </Link>
              </li>
            </ul>
          </div>

          {/* About + legal */}
          <div>
            <p className="text-sm font-semibold text-foreground">Informații</p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link href="/despre" className="text-sm text-muted-foreground hover:text-foreground">
                  Despre noi
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-sm text-muted-foreground hover:text-foreground">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/politica-confidentialitate" className="text-sm text-muted-foreground hover:text-foreground">
                  Politica de confidențialitate
                </Link>
              </li>
              <li>
                <Link href="/politica-cookies" className="text-sm text-muted-foreground hover:text-foreground">
                  Politica de cookie-uri
                </Link>
              </li>
              <li>
                <Link href="/termeni-conditii" className="text-sm text-muted-foreground hover:text-foreground">
                  Termeni și condiții
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="text-sm text-muted-foreground hover:text-foreground">
                  Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-10 border-t border-border pt-6">
          <p className="text-center text-xs text-muted-foreground">
            &copy; {currentYear} {BRAND_NAME}. Toate drepturile rezervate.
            Streamurile audio aparțin posturilor de radio respective.
          </p>
        </div>
      </div>
    </footer>
  );
}
