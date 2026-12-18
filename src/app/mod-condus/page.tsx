import type { Metadata } from 'next';
import { getAllActiveStations } from '@/lib/stations';
import { breadcrumbJsonLd, faqJsonLd, openGraphMeta } from '@/lib/seo';
import { SITE_URL } from '@/lib/constants';
import { FAQSection } from '@/components/FAQSection';
import { DriveMode } from './DriveMode';

export const revalidate = 3600;

const TITLE = 'Mod Condus - Radio Online în Mașină, cu Butoane Mari';
const DESCRIPTION =
  'Ascultă radio online în mașină: butoane mari, ecranul rămâne aprins, iar butoanele de pe volan schimbă postul. Favoritele tale sunt primele. Gratuit, fără aplicație.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/mod-condus` },
  openGraph: openGraphMeta({ title: TITLE, description: DESCRIPTION, url: `${SITE_URL}/mod-condus` }),
};

const FAQS = [
  {
    question: 'Cum ascult radio online în mașină?',
    answer:
      'Deschide pagina Mod condus pe telefon, conectează telefonul la mașină prin Bluetooth sau cablu și apasă play. Butoanele „înainte” și „înapoi” de pe volan schimbă postul, ca la un radio obișnuit.',
  },
  {
    question: 'Ce posturi apar în Mod condus?',
    answer:
      'Întâi posturile tale favorite, în ordinea în care le-ai salvat, apoi cele mai ascultate posturi din România. Adaugă la favorite din pagina oricărui post, cu butonul în formă de inimă.',
  },
  {
    question: 'Câte date mobile consumă radioul online?',
    answer:
      'Un stream de radio obișnuit, la 128 kbps, consumă cam 55–60 MB pe oră. Streamurile AAC de 64–80 kbps consumă aproximativ 30–35 MB pe oră.',
  },
  {
    question: 'De ce rămâne ecranul aprins?',
    answer:
      'Ca să vezi postul și melodia dintr-o privire fără să deblochezi telefonul. Funcția folosește opțiunea „Wake Lock” a browserului și se oprește singură când închizi pagina.',
  },
];

export default async function DriveModePage() {
  const stations = (await getAllActiveStations('RO')).slice(0, 40);
  const breadcrumbs = [
    { name: 'Acasă', url: SITE_URL },
    { name: 'Mod condus', url: `${SITE_URL}/mod-condus` },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(breadcrumbs)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }} />
      <div className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-foreground mb-6 text-2xl font-bold sm:text-3xl">Mod condus: radio online în mașină</h1>
        <DriveMode stations={stations} />
        <div className="mt-12">
          <FAQSection faqs={FAQS} title="Întrebări despre Mod condus" />
        </div>
      </div>
    </>
  );
}
