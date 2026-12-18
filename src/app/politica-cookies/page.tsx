import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL, CONTACT_EMAIL } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Politica de Cookie-uri',
  description: `Politica de cookie-uri a ${SITE_NAME}. Informații despre tipurile de cookie-uri utilizate și cum le puteți gestiona.`,
  alternates: { canonical: `${SITE_URL}/politica-cookies` },
  robots: { index: false, follow: true },
};

export default function CookiePolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-foreground text-3xl font-bold">Politica de Cookie-uri</h1>
      <p className="text-muted-foreground mt-2 text-sm">Ultima actualizare: Februarie 2026</p>

      <div className="prose prose-neutral dark:prose-invert mt-8 max-w-none">
        <h2>1. Ce sunt Cookie-urile?</h2>
        <p>
          Cookie-urile sunt fișiere text de mici dimensiuni care sunt stocate pe dispozitivul
          dumneavoastră (calculator, telefon, tabletă) atunci când vizitați un site web. Acestea
          permit site-ului să vă recunoască și să rețină informații despre vizita dumneavoastră.
        </p>

        <h2>2. Ce Cookie-uri Folosim</h2>

        <h3>2.1 Cookie-uri Strict Necesare (Esențiale)</h3>
        <p>
          Aceste cookie-uri sunt indispensabile pentru funcționarea Site-ului și nu pot fi
          dezactivate. Ele nu stochează informații personale identificabile.
        </p>
        <table>
          <thead>
            <tr>
              <th>Cookie</th>
              <th>Scop</th>
              <th>Durata</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>radio_consent</code>
              </td>
              <td>Stochează preferințele dumneavoastră de consimțământ pentru cookie-uri</td>
              <td>1 an</td>
            </tr>
            <tr>
              <td>
                <code>theme</code>
              </td>
              <td>Stochează preferința de temă (luminoasă/întunecată)</td>
              <td>1 an</td>
            </tr>
          </tbody>
        </table>

        <h3>2.2 Cookie-uri Analitice (Opționale)</h3>
        <p>
          Aceste cookie-uri ne ajută să înțelegem cum interacționează vizitatorii cu Site-ul,
          furnizând informații despre paginile vizitate, sursa de trafic și alte statistici.
          <strong>
            {' '}
            Aceste cookie-uri se activează DOAR după ce ați acordat consimțământul explicit.
          </strong>
        </p>
        <table>
          <thead>
            <tr>
              <th>Cookie</th>
              <th>Furnizor</th>
              <th>Scop</th>
              <th>Durata</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>_ga</code>
              </td>
              <td>Google Analytics</td>
              <td>Distingerea utilizatorilor unici</td>
              <td>2 ani</td>
            </tr>
            <tr>
              <td>
                <code>_ga_*</code>
              </td>
              <td>Google Analytics</td>
              <td>Păstrarea stării sesiunii</td>
              <td>2 ani</td>
            </tr>
          </tbody>
        </table>

        <h3>2.3 Cookie-uri de Marketing (Opționale)</h3>
        <p>
          În prezent, <strong>nu folosim cookie-uri de marketing</strong>. Dacă situația se schimbă
          în viitor, această secțiune va fi actualizată și vi se va solicita consimțământul
          explicit.
        </p>

        <h3>2.4 Stocare Locala (localStorage)</h3>
        <p>
          Folosim localStorage (care nu este un cookie) pentru a stoca preferințe locale ale
          playerului. Aceste date nu sunt transmise către serverele noastre:
        </p>
        <table>
          <thead>
            <tr>
              <th>Cheie</th>
              <th>Scop</th>
              <th>Durata</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>radio_favorites</code>
              </td>
              <td>Lista posturilor de radio favorite</td>
              <td>Până la ștergere manuală</td>
            </tr>
            <tr>
              <td>
                <code>radio_recently_played</code>
              </td>
              <td>Istoricul posturilor ascultate recent</td>
              <td>Până la ștergere manuală</td>
            </tr>
            <tr>
              <td>
                <code>radio_player_state</code>
              </td>
              <td>Preferința de volum</td>
              <td>Până la ștergere manuală</td>
            </tr>
          </tbody>
        </table>

        <h2>3. Cum Vă Puteți Gestiona Preferințele</h2>
        <h3>3.1 Prin bannerul nostru de cookie-uri</h3>
        <p>La prima vizită, veți vedea un banner de cookie-uri care vă permite să:</p>
        <ul>
          <li>Acceptați toate cookie-urile</li>
          <li>Acceptați doar cookie-urile esențiale</li>
          <li>Personalizați preferințele (alegeți individual fiecare categorie)</li>
        </ul>
        <p>
          Puteți modifica oricând preferințele din secțiunea de setări a bannerului de cookie-uri.
        </p>

        <h3>3.2 Prin setările browserului</h3>
        <p>
          Puteți configura browserul să blocheze sau să șteargă cookie-urile. Consultați
          documentația browserului dumneavoastră:
        </p>
        <ul>
          <li>Chrome: Setări &gt; Confidențialitate și securitate &gt; Cookie-uri</li>
          <li>Firefox: Setări &gt; Confidențialitate și securitate</li>
          <li>Safari: Preferințe &gt; Confidențialitate</li>
          <li>Edge: Setări &gt; Cookie-uri și permisiuni site</li>
        </ul>

        <h3>3.3 Ștergerea datelor din localStorage</h3>
        <p>Pentru a șterge datele stocate local (favorite, recent ascultat):</p>
        <ul>
          <li>
            Chrome: DevTools (F12) &gt; Application &gt; Local Storage &gt; Ștergeți cheile
            relevante
          </li>
          <li>Sau ștergeți toate datele site-ului din setările browserului</li>
        </ul>

        <h2>4. Impactul Dezactivarii Cookie-urilor</h2>
        <p>
          Dezactivarea cookie-urilor esențiale poate afecta funcționarea corectă a Site-ului,
          inclusiv preferințele de temă și starea consimțământului. Cookie-urile analitice și de
          marketing sunt complet opționale și dezactivarea lor nu afectează experiența de utilizare.
        </p>

        <h2>5. Actualizări</h2>
        <p>
          Această politică poate fi actualizată periodic. Verificați această pagină pentru cele mai
          recente informații.
        </p>

        <h2>6. Contact</h2>
        <p>
          Pentru întrebări despre cookie-uri, contactați-ne la:{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      </div>
    </div>
  );
}
