import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL, CONTACT_EMAIL } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Politica de Confidențialitate',
  description: `Politica de confidențialitate a ${SITE_NAME}. Informații despre prelucrarea datelor personale conform GDPR și drepturile utilizatorilor.`,
  alternates: { canonical: `${SITE_URL}/politica-confidentialitate` },
  robots: { index: false, follow: true },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-foreground text-3xl font-bold">Politica de Confidențialitate</h1>
      <p className="text-muted-foreground mt-2 text-sm">Ultima actualizare: Februarie 2026</p>

      <div className="prose prose-neutral dark:prose-invert mt-8 max-w-none">
        <h2>1. Introducere</h2>
        <p>
          Bine ați venit pe {SITE_NAME} (denumit în continuare &ldquo;Site-ul&rdquo;,
          &ldquo;noi&rdquo; sau &ldquo;Platforma&rdquo;). Respectăm confidențialitatea dumneavoastră
          și ne angajam să protejam datele personale conform Regulamentului General privind
          Protecția Datelor (GDPR) — Regulamentul (UE) 2016/679, Legii nr. 190/2018 și altor
          reglementări aplicabile în România.
        </p>
        <p>
          Această politică descrie ce date colectăm, de ce le colectăm, cum le utilizăm și
          drepturile dumneavoastră în calitate de persoană vizată.
        </p>

        <h2>2. Operatorul de Date</h2>
        <p>
          Pentru orice întrebări legate de protecția datelor personale, ne puteți contacta la:{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>

        <h2>3. Ce Date Colectăm</h2>
        <h3>3.1 Date colectate automat (fără consimțământ — baza legală: interes legitim)</h3>
        <ul>
          <li>
            <strong>Date tehnice minime:</strong> adresa IP (trunchiat/anonimizat în măsura
            posibilului), tipul browserului, sistemul de operare — necesare pentru funcționarea
            tehnica a Site-ului.
          </li>
          <li>
            <strong>Cookie-uri esențiale:</strong> Cookie-ul de consimțământ, preferințe de temă
            (dark/light mode), starea playerului — strict necesare pentru funcționarea Site-ului.
          </li>
        </ul>

        <h3>3.2 Date colectate cu consimțământ explicit</h3>
        <ul>
          <li>
            <strong>Cookie-uri analitice:</strong> Google Analytics (cu anonimizare IP activată) —
            doar după ce ați acordat consimțământul prin bannerul de cookie-uri.
          </li>
          <li>
            <strong>Cookie-uri de marketing:</strong> În prezent nu utilizăm cookie-uri de
            marketing. Dacă situația se schimbă, veți fi notificat și vi se va solicita
            consimțământul.
          </li>
        </ul>

        <h3>3.3 Date stocate local (în browser)</h3>
        <ul>
          <li>
            <strong>Favorite:</strong> Lista posturilor de radio favorite — stocată în localStorage,
            nu pe serverele noastre.
          </li>
          <li>
            <strong>Recent ascultat:</strong> Istoricul posturilor ascultate recent — stocat în
            localStorage.
          </li>
          <li>
            <strong>Volum:</strong> Preferința de volum — stocată în localStorage.
          </li>
        </ul>
        <p>
          Aceste date nu părăsesc browserul dumneavoastră și nu sunt transmise către serverele
          noastre.
        </p>

        <h2>4. Scopul Prelucrării</h2>
        <table>
          <thead>
            <tr>
              <th>Scop</th>
              <th>Baza legală</th>
              <th>Date implicate</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Funcționarea tehnica a Site-ului</td>
              <td>Interes legitim (Art. 6(1)(f))</td>
              <td>Date tehnice minime</td>
            </tr>
            <tr>
              <td>Analiză traficului și îmbunătățirea serviciului</td>
              <td>Consimțământ (Art. 6(1)(a))</td>
              <td>Cookie-uri analitice</td>
            </tr>
            <tr>
              <td>Conformitate legală</td>
              <td>Obligație legală (Art. 6(1)(c))</td>
              <td>Loguri de securitate</td>
            </tr>
          </tbody>
        </table>

        <h2>5. Durata Păstrării Datelor</h2>
        <ul>
          <li>
            <strong>Loguri server:</strong> Maxim 30 de zile, apoi șterse automat.
          </li>
          <li>
            <strong>Cookie-uri analitice:</strong> Conform politicii Google Analytics (maxim 14 luni
            cu setările recomandate).
          </li>
          <li>
            <strong>Cookie-ul de consimțământ:</strong> 1 an de la acordarea/actualizarea
            consimțământului.
          </li>
          <li>
            <strong>Date din localStorage:</strong> Rămân până când le ștergeți manual din browser.
          </li>
        </ul>

        <h2>6. Partajarea Datelor</h2>
        <p>
          Nu vindem și nu închiriem datele dumneavoastră personale către terțe părți. Putem partaja
          date cu:
        </p>
        <ul>
          <li>
            <strong>Google Analytics</strong> (Google LLC) — doar dacă ați acordat consimțământul
            pentru cookie-uri analitice. Google acționează ca împuternicit al datelor.
          </li>
          <li>
            <strong>Furnizorul de hosting</strong> (Vercel Inc.) — pentru furnizarea serviciului
            tehnic.
          </li>
        </ul>
        <p>
          <strong>Transferuri internaționale:</strong> Google și furnizorul de hosting pot procesa
          date în afara UE/SEE. Aceste transferuri sunt acoperite de Clauze Contractuale Standard
          (SCC) sau alte mecanisme legale conforme cu GDPR.
        </p>

        <h2>7. Drepturile Dumneavoastră</h2>
        <p>Conform GDPR, aveți următoarele drepturi:</p>
        <ul>
          <li>
            <strong>Dreptul de acces</strong> — puteți solicita o copie a datelor personale pe care
            le deținem.
          </li>
          <li>
            <strong>Dreptul la rectificare</strong> — puteți cere corectarea datelor inexacte.
          </li>
          <li>
            <strong>Dreptul la ștergere (&ldquo;dreptul de a fi uitat&rdquo;)</strong> — puteți
            solicita ștergerea datelor.
          </li>
          <li>
            <strong>Dreptul la restricționarea prelucrării</strong> — puteți cere limitarea
            prelucrării datelor.
          </li>
          <li>
            <strong>Dreptul la portabilitatea datelor</strong> — puteți primi datele într-un format
            structurat.
          </li>
          <li>
            <strong>Dreptul de opoziție</strong> — vă puteți opune prelucrării bazate pe interes
            legitim.
          </li>
          <li>
            <strong>Dreptul de a retrage consimțământul</strong> — puteți modifica oricând
            preferințele de cookie-uri prin bannerul de cookie-uri sau din setările browserului.
          </li>
        </ul>
        <p>
          Pentru exercitarea drepturilor, contactați-ne la:{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
        <p>
          De asemenea, aveți dreptul de a depune o plângere la Autoritatea Națională de Supraveghere
          a Prelucrării Datelor cu Caracter Personal (ANSPDCP) —{' '}
          <a href="https://www.dataprotection.ro" target="_blank" rel="noopener noreferrer">
            www.dataprotection.ro
          </a>
        </p>

        <h2>8. Securitatea Datelor</h2>
        <p>
          Implementăm măsuri tehnice și organizatorice adecvate pentru protecția datelor, inclusiv:
          HTTPS, anteturi de securitate (CSP, HSTS), protectie împotriva SSRF și XSS, limitarea
          accesului la date, și revizuirea periodică a măsurilor de securitate.
        </p>

        <h2>9. Modificări ale Politicii</h2>
        <p>
          Această politică poate fi actualizată periodic. Vom afișa data ultimei actualizări în
          partea de sus a acestei pagini. Modificările semnificative vor fi anunțate prin
          intermediul Site-ului.
        </p>

        <h2>10. Contact</h2>
        <p>
          Pentru orice întrebări legate de confidențialitate sau pentru exercitarea drepturilor
          dumneavoastră, ne puteți contacta la:
        </p>
        <p>
          Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      </div>
    </div>
  );
}
