/**
 * Dane przykładowe używane, gdy SANITY_PROJECT_ID nie jest ustawione.
 * Treści to placeholdery do podmiany w CMS. Dane firmy do weryfikacji przez biuro.
 */
import type { PortableTextBlock } from '@portabletext/types';
import type { Page, Post, SiteSettings } from '../lib/types';

let k = 0;
const p = (text: string): PortableTextBlock => ({
  _type: 'block',
  _key: `b${k++}`,
  style: 'normal',
  markDefs: [],
  children: [{ _type: 'span', _key: `s${k++}`, text, marks: [] }],
});
const h2 = (text: string): PortableTextBlock => ({ ...p(text), style: 'h2' });

export const settings: SiteSettings = {
  name: 'JARAN',
  legalName: 'JARAN Biuro Detektywistyczne',
  phones: ['+48 22 622 14 08', '+48 669 981 964'],
  email: 'biuro@jaran.com.pl',
  address: { street: 'ul. Poznańska 24 lok. 21', postalCode: '00-685', city: 'Warszawa' },
  nip: '526-139-57-09',
  licence: '[numer licencji / wpisu do uzupełnienia]',
  openingHours: 'Mo-Fr 09:00-18:00',
  areaServed: ['Warszawa', 'Polska'],
};

export const pages: Page[] = [
  {
    key: 'home', language: 'pl',
    title: 'Biuro detektywistyczne w Warszawie',
    seoTitle: 'Detektyw Warszawa | JARAN Biuro Detektywistyczne',
    seoDescription: 'Licencjonowane biuro detektywistyczne w Warszawie. Sprawy rodzinne, gospodarcze i ochrona firm. Dyskretnie i zgodnie z prawem.',
    lead: 'Dyskretnie ustalamy fakty, które pomagają podjąć decyzję lub wygrać sprawę. Zgodnie z prawem, z raportem, który obroni się w sądzie.',
    body: [h2('Dlaczego my'), p('[Placeholder] Trzy krótkie argumenty: licencja, doświadczenie, poufność.')],
  },
  {
    key: 'home', language: 'en',
    title: 'Private investigation agency in Warsaw',
    seoTitle: 'Private Investigator Warsaw | JARAN',
    seoDescription: 'Licensed private investigation agency in Warsaw. Family and corporate cases, business protection. Discreet and lawful.',
    lead: 'We discreetly establish the facts you need to make a decision or win your case. Lawfully, with a report that holds up in court.',
    body: [h2('Why us'), p('[Placeholder] Three short points: licence, experience, confidentiality.')],
  },
  {
    key: 'home', language: 'uk',
    title: 'Детективне бюро у Варшаві',
    seoTitle: 'Детектив Варшава | JARAN',
    seoDescription: 'Ліцензоване детективне бюро у Варшаві. Сімейні та корпоративні справи, захист бізнесу. Конфіденційно й законно.',
    lead: 'Ми конфіденційно встановлюємо факти, які допомагають ухвалити рішення або виграти справу. Законно, зі звітом, придатним для суду.',
    body: [h2('Чому ми'), p('[Placeholder] Три короткі аргументи: ліцензія, досвід, конфіденційність.')],
  },
  ...(['detektyw', 'windykacja', 'informacja-gospodarcza', 'ochrona-biznesu'] as const).map((key): Page => ({
    key, language: 'pl',
    title: { detektyw: 'Usługi detektywistyczne', windykacja: 'Windykacja', 'informacja-gospodarcza': 'Informacja gospodarcza', 'ochrona-biznesu': 'Ochrona biznesu' }[key],
    lead: '[Placeholder] Jedno zdanie: dla kogo jest ta usługa i jaki problem rozwiązuje.',
    body: [h2('Jak pracujemy'), p('[Placeholder] Przebieg: konsultacja, umowa, działania, raport.'), h2('Czego nie robimy'), p('[Placeholder] Granice prawne usługi.')],
    faq: [{ question: '[Placeholder] Czy klient dowie się o działaniach?', answer: '[Placeholder] Odpowiedź.' }],
  })),
  {
    key: 'detektyw', language: 'en',
    title: 'Private investigation services',
    lead: '[Placeholder] One sentence: who this service is for and what it solves.',
    body: [h2('How we work'), p('[Placeholder] Consultation, contract, investigation, report.')],
  },
  { key: 'cennik', language: 'pl', title: 'Cennik', lead: '[Placeholder] Wycena zależy od sprawy; pierwsza konsultacja jest bezpłatna.', body: [p('[Placeholder] Widełki albo zasady wyceny.')] },
  { key: 'o-nas', language: 'pl', title: 'O biurze', lead: '[Placeholder] Kim jesteśmy.', body: [p('[Placeholder] Doświadczenie, licencja, ubezpieczenie OC.')] },
  { key: 'kontakt', language: 'pl', title: 'Kontakt', lead: 'Zadzwoń albo napisz. Pierwsza konsultacja jest bezpłatna i poufna.', body: [] },
  { key: 'kontakt', language: 'en', title: 'Contact', lead: 'Call or write to us. The first consultation is free and confidential.', body: [] },
  { key: 'kontakt', language: 'uk', title: 'Контакти', lead: 'Зателефонуйте або напишіть. Перша консультація безкоштовна і конфіденційна.', body: [] },
  { key: 'polityka-prywatnosci', language: 'pl', title: 'Polityka prywatności', body: [p('[Placeholder] Treść do przygotowania z prawnikiem biura.')] },
];

export const posts: Post[] = [
  {
    id: 'post-1-pl', group: 'post-1', kind: 'blog', language: 'pl',
    title: 'Kiedy warto zatrudnić detektywa?', slug: 'kiedy-warto-zatrudnic-detektywa',
    excerpt: '[Placeholder] Krótka zajawka wpisu.', publishedAt: '2026-12-01',
    body: [p('[Placeholder] Treść wpisu.')],
  },
  {
    id: 'post-1-en', group: 'post-1', kind: 'blog', language: 'en',
    title: 'When should you hire a private investigator?', slug: 'when-to-hire-a-private-investigator',
    excerpt: '[Placeholder] Short teaser.', publishedAt: '2026-12-01',
    body: [p('[Placeholder] Post body.')],
  },
  {
    id: 'news-1-pl', group: 'news-1', kind: 'news', language: 'pl',
    title: 'Godziny pracy w okresie świątecznym', slug: 'godziny-pracy-swieta-2026',
    excerpt: '[Placeholder] Komunikat.', publishedAt: '2026-12-05',
    body: [p('[Placeholder] Treść komunikatu.')],
  },
];
