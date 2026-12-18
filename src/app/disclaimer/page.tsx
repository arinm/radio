import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL, CONTACT_EMAIL } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Disclaimer - Declinare Răspundere',
  description: `Disclaimer pentru ${SITE_NAME}. Declinarea răspunderii privind conținutul audio, disponibilitatea streamurilor și drepturile de autor.`,
  alternates: { canonical: `${SITE_URL}/disclaimer` },
  robots: { index: false, follow: true },
};

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-foreground text-3xl font-bold">Disclaimer</h1>
      <p className="text-muted-foreground mt-2 text-sm">Ultima actualizare: Februarie 2026</p>

      <div className="prose prose-neutral dark:prose-invert mt-8 max-w-none">
        <h2>1. Informații Generale</h2>
        <p>
          Informațiile prezentate pe {SITE_NAME} ({SITE_URL}) au caracter informativ și sunt
          furnizate &ldquo;așa cum sunt&rdquo;, fără niciun fel de garanție, explicită sau
          implicită.
        </p>

        <h2>2. Conținutul Audio</h2>
        <p>
          <strong>
            {SITE_NAME} nu detine, nu operează și nu controlează niciun post de radio sau stream
            audio.
          </strong>{' '}
          Suntem un serviciu de directorizare care facilitează accesul la streamuri publice ale
          posturilor de radio din România.
        </p>
        <p>Prin urmare:</p>
        <ul>
          <li>Nu suntem responsabili pentru conținutul difuzat de posturile de radio</li>
          <li>Nu suntem responsabili pentru disponibilitatea sau calitatea streamurilor</li>
          <li>Nu suntem responsabili pentru drepturile de autor ale muzicii difuzate</li>
          <li>
            Drepturile asupra conținutului audio aparțin în exclusivitate posturilor de radio și
            deținătorilor de drepturi de autor
          </li>
        </ul>

        <h2>3. Acuratețea Informațiilor</h2>
        <p>
          Depunem eforturi rezonabile pentru a menține informațiile despre posturi de radio
          (frecvență, gen, oraș etc.) corecte și actualizate, dar nu garantăm acuratețea completă a
          acestora. Informațiile pot deveni depășite sau pot conține erori.
        </p>

        <h2>4. Disponibilitatea Serviciului</h2>
        <p>
          Nu garantăm că Site-ul va fi disponibil în permanență sau că va funcționa fără întreruperi
          sau erori. Ne rezervăm dreptul de a modifica, suspenda sau întrerupe serviciul în orice
          moment, fără notificare prealabilă.
        </p>

        <h2>5. Link-uri către Terțe Părți</h2>
        <p>
          Site-ul poate conține link-uri către site-urile oficiale ale posturilor de radio sau alte
          resurse externe. Nu avem control asupra acestor site-uri și nu ne asumăm responsabilitatea
          pentru conținutul lor, politicile de confidențialitate sau practicile lor.
        </p>

        <h2>6. Utilizarea pe Propria Răspundere</h2>
        <p>
          Utilizarea Site-ului se face pe propria răspundere. În măsura maximă permisă de legislația
          aplicabilă, declinăm orice răspundere pentru:
        </p>
        <ul>
          <li>
            Pierderi sau daune rezultate din utilizarea sau imposibilitatea utilizarii Site-ului
          </li>
          <li>Conținut ofensator sau inadecvat difuzat de posturile de radio</li>
          <li>Probleme tehnice cauzate de furnizorii de streaming</li>
          <li>Incompatibilități cu anumite dispozitive sau browsere</li>
        </ul>

        <h2>7. Drepturi de Autor și Proprietate Intelectuală</h2>
        <p>
          Dacă sunteți deținător de drepturi de proprietate intelectuală și considerați că
          materialele prezentate pe Site-ul nostru vă încalcă drepturile, vă rugăm să ne contactați
          la <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> pentru a soluționa situația.
        </p>

        <h2>8. Modificări</h2>
        <p>
          Ne rezervăm dreptul de a modifica acest disclaimer în orice moment. Modificările intră în
          vigoare la momentul publicării pe această pagină.
        </p>

        <h2>9. Contact</h2>
        <p>
          Pentru orice întrebări sau preocupări, contactați-ne la:{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      </div>
    </div>
  );
}
