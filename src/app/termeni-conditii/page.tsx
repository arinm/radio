import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL, CONTACT_EMAIL } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Termeni și Condiții',
  description: `Termenii și condițiile de utilizare a ${SITE_NAME}. Drepturi, obligații și limitarea răspunderii pentru utilizatorii platformei.`,
  alternates: { canonical: `${SITE_URL}/termeni-conditii` },
  robots: { index: false, follow: true },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-foreground text-3xl font-bold">Termeni și Condiții</h1>
      <p className="text-muted-foreground mt-2 text-sm">Ultima actualizare: Februarie 2026</p>

      <div className="prose prose-neutral dark:prose-invert mt-8 max-w-none">
        <h2>1. Acceptarea Termenilor</h2>
        <p>
          Prin accesarea și utilizarea site-ului {SITE_NAME} ({SITE_URL}), denumit în continuare
          &ldquo;Site-ul&rdquo; sau &ldquo;Platforma&rdquo;, acceptați să fiti obligat de acești
          Termeni și Condiții. Dacă nu sunteți de acord cu acești termeni, vă rugăm să nu utilizați
          Site-ul.
        </p>

        <h2>2. Descrierea Serviciului</h2>
        <p>
          {SITE_NAME} este o platforma de directorizare și redare a posturilor de radio online din
          România. Oferim:
        </p>
        <ul>
          <li>Acces la streamuri audio ale posturilor de radio din România</li>
          <li>Informații despre posturi de radio (nume, gen, frecvență, oraș)</li>
          <li>Funcționalități de căutare, favorite și redare audio</li>
        </ul>
        <p>
          <strong>Important:</strong> Nu deținem, nu operăm și nu controlăm streamurile audio ale
          posturilor de radio. Acestea sunt furnizate de posturile de radio respective și suntem
          doar un agregator/director.
        </p>

        <h2>3. Utilizarea Serviciului</h2>
        <h3>3.1 Utilizare permisă</h3>
        <p>Puteți utiliza Site-ul pentru:</p>
        <ul>
          <li>Ascultarea streamurilor de radio disponibile</li>
          <li>Navigarea și căutarea posturilor de radio</li>
          <li>Salvarea preferintelor (favorite) în browserul dumneavoastră</li>
        </ul>

        <h3>3.2 Utilizare interzisă</h3>
        <p>Este interzisă:</p>
        <ul>
          <li>Înregistrarea sau redistribuirea streamurilor audio fără autorizare</li>
          <li>
            Utilizarea de instrumente automate (boți, scrapere) pentru extragerea masivă de date
          </li>
          <li>Încercarea de a compromite securitatea sau disponibilitatea Site-ului</li>
          <li>Utilizarea Site-ului în scopuri ilegale</li>
          <li>Supraîncărcarea intenționată a serverelor (DoS/DDoS)</li>
        </ul>

        <h2>4. Proprietatea Intelectuală</h2>
        <p>
          Designul, codul sursă, textele și structura Site-ului sunt proprietatea noastră sau sunt
          utilizate cu licență. Logo-urile și denumirile posturilor de radio aparțin deținătorilor
          lor respectivi.
        </p>
        <p>
          Conținutul audio difuzat de posturile de radio este proprietatea respectivelor posturi de
          radio și a deținătorilor de drepturi de autor ai muzicii difuzate.
        </p>

        <h2>5. Disponibilitatea Serviciului</h2>
        <p>
          Ne străduim să mențin Site-ul disponibil 24/7, dar nu garantăm disponibilitatea
          neîntreruptă. Streamurile audio pot fi indisponibile din motive care nu țin de noi,
          inclusiv:
        </p>
        <ul>
          <li>Probleme tehnice ale posturilor de radio</li>
          <li>Întreruperi ale furnizorilor de internet</li>
          <li>Mentenanță planificată sau de urgență</li>
          <li>Restricții de geo-blocare impuse de posturile de radio</li>
        </ul>

        <h2>6. Limitarea Răspunderii</h2>
        <p>
          Site-ul este furnizat &ldquo;așa cum este&rdquo; (as is) și &ldquo;după
          disponibilitate&rdquo; (as available). Nu oferim garanții explicite sau implicite privind:
        </p>
        <ul>
          <li>Disponibilitatea continuă a streamurilor audio</li>
          <li>Calitatea sau acuratețea informațiilor despre posturi</li>
          <li>Compatibilitatea cu toate dispozitivele sau browserele</li>
        </ul>
        <p>
          În măsura maximă permisă de legislația românească, nu suntem răspunzători pentru daune
          directe, indirecte, accidentale sau consecvente rezultate din utilizarea sau
          imposibilitatea utilizarii Site-ului.
        </p>

        <h2>7. Link-uri Externe</h2>
        <p>
          Site-ul poate conține link-uri către site-urile oficiale ale posturilor de radio sau alte
          resurse externe. Nu suntem responsabili pentru conținutul, politicile de confidențialitate
          sau practicile acestor site-uri.
        </p>

        <h2>8. Modificarea Termenilor</h2>
        <p>
          Ne rezervăm dreptul de a modifica acești termeni în orice moment. Modificările vor fi
          publicate pe această pagină cu data actualizării. Continuarea utilizarii Site-ului după
          publicarea modificărilor constituie acceptarea noilor termeni.
        </p>

        <h2>9. Legislația Aplicabilă</h2>
        <p>
          Acești termeni sunt guvernați de legislația din România. Orice litigiu va fi soluționat de
          instanțele competente din România.
        </p>

        <h2>10. Contact</h2>
        <p>
          Pentru întrebări legate de acești termeni, contactați-ne la:{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      </div>
    </div>
  );
}
