/**
 * Wypełnienie datasetu danymi przykładowymi z web/src/fixtures, żeby biuro edytowało
 * gotowy szkielet zamiast zaczynać od zera. Strony i wpisy, których brakuje w fixtures
 * w wersji EN/UK, dostają placeholder (tytuł + „[Placeholder]”), żeby każda podstrona
 * istniała we wszystkich językach.
 *
 * Uruchomienie (z katalogu studio/, po `npx sanity login` i `npm install` w web/):
 *   npx sanity exec scripts/seed.ts --with-user-token
 *
 * Bezpieczne do powtórzenia: tworzy tylko dokumenty, których jeszcze nie ma,
 * niczego nie nadpisuje i nie usuwa. Pomija też wersje językowe utworzone ręcznie
 * w Studio (strona o tym samym kluczu i języku już istnieje).
 * Wersje EN/UK dostają status „Szkic AI”, więc nie pojawią się na stronie,
 * dopóki ktoś ich nie sprawdzi i nie oznaczy „Zweryfikowane przez człowieka”.
 */
import { getCliClient } from 'sanity/cli';
import { pages, posts, settings } from '../../web/src/fixtures/index';
import { PAGE_KEYS } from '../schemas/page';

type Lang = 'pl' | 'en' | 'uk';
type Member = { language: Lang; id: string };

const client = getCliClient({ apiVersion: '2026-12-01' });

const statusFor = (language: Lang): { translationStatus?: 'aiDraft' } =>
  language === 'pl' ? {} : { translationStatus: 'aiDraft' };

let k = 0;
const block = (text: string, style: 'normal' | 'h2' = 'normal') => ({
  _type: 'block',
  _key: `seed${k++}`,
  style,
  markDefs: [],
  children: [{ _type: 'span', _key: `seed${k++}`, text, marks: [] }],
});

/** Tytuły placeholderów dla stron, których fixtures nie mają w EN/UK. */
const PAGE_TITLES: Record<'en' | 'uk', Record<string, string>> = {
  en: {
    home: 'Private investigation agency in Warsaw',
    detektyw: 'Private investigation services',
    windykacja: 'Debt collection',
    'informacja-gospodarcza': 'Business intelligence',
    'ochrona-biznesu': 'Business protection',
    cennik: 'Pricing',
    'o-nas': 'About us',
    kontakt: 'Contact',
    'polityka-prywatnosci': 'Privacy policy',
  },
  uk: {
    home: 'Детективне бюро у Варшаві',
    detektyw: 'Детективні послуги',
    windykacja: 'Стягнення боргів',
    'informacja-gospodarcza': 'Бізнес-розвідка',
    'ochrona-biznesu': 'Захист бізнесу',
    cennik: 'Ціни',
    'o-nas': 'Про бюро',
    kontakt: 'Контакти',
    'polityka-prywatnosci': 'Політика конфіденційності',
  },
};

const PLACEHOLDER_BODY: Record<'en' | 'uk', string> = {
  en: '[Placeholder] Translation of the Polish page to be written and checked.',
  uk: '[Placeholder] Переклад польської сторінки: написати й перевірити.',
};

/** Placeholdery wpisów: tytuł i slug (UK: transliteracja KMU 2010). */
const POST_PLACEHOLDERS: Record<string, Partial<Record<Lang, { title: string; slug: string }>>> = {
  'post-1': {
    uk: { title: 'Коли варто найняти детектива?', slug: 'koly-varto-naimaty-detektyva' },
  },
  'news-1': {
    en: { title: 'Holiday opening hours', slug: 'holiday-opening-hours-2026' },
    uk: { title: 'Графік роботи у святковий період', slug: 'hrafik-roboty-u-sviatkovyi-period-2026' },
  },
};

function metadataItem(m: Member) {
  return {
    _key: m.language,
    _type: 'internationalizedArrayReferenceValue',
    language: m.language,
    value: { _type: 'reference', _ref: m.id },
  };
}

async function main() {
  const { dataset, projectId } = client.config();
  console.log(`Seed: projekt ${projectId}, dataset ${dataset}`);

  // Co już jest: strony po (key, language) i metadane tłumaczeń.
  const existingPages = await client.fetch<{ _id: string; key: string; language: Lang }[]>(
    `*[_type == "page" && !(_id in path("drafts.**"))]{_id, key, language}`,
  );
  const hasPage = new Set(existingPages.map((p) => `${p.key}|${p.language}`));
  const pageIds = new Set(existingPages.map((p) => p._id));
  const existingMeta = await client.fetch<{ _id: string; langs: Lang[] | null }[]>(
    `*[_type == "translation.metadata" && _id match "translation-*"]{_id, "langs": translations[].language}`,
  );
  const metaLangs = new Map(existingMeta.map((m) => [m._id, new Set(m.langs ?? [])]));

  const tx = client.transaction();
  let created = 0;

  tx.createIfNotExists({ _id: 'siteSettings', _type: 'siteSettings', ...settings });

  // --- Strony ---
  const pageGroups = new Map<string, Member[]>();
  const addPage = <T extends { key: string; language: Lang }>(doc: T) => {
    const id = `page-${doc.key}-${doc.language}`;
    const slot = `${doc.key}|${doc.language}`;
    // Ta wersja językowa istnieje pod innym _id (utworzona ręcznie w Studio): nie dublujemy.
    if (hasPage.has(slot) && !pageIds.has(id)) return;
    if (!hasPage.has(slot)) created++;
    tx.createIfNotExists({ _id: id, _type: 'page', ...doc, ...statusFor(doc.language) });
    hasPage.add(`${doc.key}|${doc.language}`);
    pageGroups.set(doc.key, [...(pageGroups.get(doc.key) ?? []), { language: doc.language, id }]);
  };
  const fixtureKeys = new Set(pages.map((p) => `${p.key}|${p.language}`));
  for (const page of pages) addPage(page);
  for (const { value: key } of PAGE_KEYS) {
    for (const language of ['en', 'uk'] as const) {
      if (fixtureKeys.has(`${key}|${language}`)) continue;
      addPage({
        key,
        language,
        title: PAGE_TITLES[language][key] ?? `[Placeholder] ${key}`,
        body: [block(PLACEHOLDER_BODY[language])],
      });
    }
  }

  // --- Wpisy ---
  const postGroups = new Map<string, Member[]>();
  const addPost = <T extends { language: Lang; slug: string }>(group: string, doc: T) => {
    const id = `post-${group}-${doc.language}`;
    const { slug, ...rest } = doc;
    tx.createIfNotExists({ _id: id, _type: 'post', ...rest, slug: { _type: 'slug', current: slug }, ...statusFor(doc.language) });
    postGroups.set(group, [...(postGroups.get(group) ?? []), { language: doc.language, id }]);
  };
  for (const { id: _ignored, group, ...post } of posts) addPost(group, post);
  for (const [group, langs] of Object.entries(POST_PLACEHOLDERS)) {
    const source = posts.find((p) => p.group === group && p.language === 'pl');
    if (!source) continue;
    for (const [language, ph] of Object.entries(langs) as [Lang, { title: string; slug: string }][]) {
      if (posts.some((p) => p.group === group && p.language === language)) continue;
      addPost(group, {
        kind: source.kind,
        language,
        title: ph.title,
        slug: ph.slug,
        publishedAt: source.publishedAt,
        body: [block(PLACEHOLDER_BODY[language as 'en' | 'uk'])],
      });
    }
  }

  // --- Metadane tłumaczeń: tworzymy brakujące, do istniejących dopisujemy brakujące języki ---
  const syncMeta = (id: string, schemaType: 'page' | 'post', members: Member[]) => {
    if (members.length < 2) return;
    const have = metaLangs.get(id);
    if (!have) {
      tx.createIfNotExists({
        _id: id,
        _type: 'translation.metadata',
        schemaTypes: [schemaType],
        translations: members.map(metadataItem),
      });
      return;
    }
    const missing = members.filter((m) => !have.has(m.language));
    if (missing.length) tx.patch(id, (p) => p.setIfMissing({ translations: [] }).append('translations', missing.map(metadataItem)));
  };
  for (const [key, members] of pageGroups) syncMeta(`translation-page-${key}`, 'page', members);
  for (const [group, members] of postGroups) syncMeta(`translation-post-${group}`, 'post', members);

  const res = await tx.commit();
  console.log(`Gotowe: ${res.results.length} operacji, ok. ${created} nowych stron (istniejące dokumenty pominięte).`);
}

main().catch((err) => {
  console.error('Seed nie powiódł się:', err.message);
  process.exit(1);
});
