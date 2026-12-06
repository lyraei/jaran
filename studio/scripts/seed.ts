/**
 * Jednorazowe wypełnienie pustego datasetu danymi przykładowymi z web/src/fixtures,
 * żeby biuro edytowało gotowy szkielet zamiast zaczynać od zera.
 *
 * Uruchomienie (z katalogu studio/, po `npx sanity login`):
 *   npx sanity exec scripts/seed.ts --with-user-token
 *
 * Bezpieczne do powtórzenia: tworzy tylko dokumenty, których jeszcze nie ma
 * (createIfNotExists), niczego nie nadpisuje i nie usuwa.
 * Wersje EN/UK dostają status „Szkic AI”, więc nie pojawią się na stronie,
 * dopóki ktoś ich nie sprawdzi i nie oznaczy „Zweryfikowane przez człowieka”.
 */
import { getCliClient } from 'sanity/cli';
import { pages, posts, settings } from '../../web/src/fixtures/index';

type Lang = 'pl' | 'en' | 'uk';

const client = getCliClient({ apiVersion: '2026-12-01' });

const statusFor = (language: Lang): { translationStatus?: 'aiDraft' } =>
  language === 'pl' ? {} : { translationStatus: 'aiDraft' };

function metadata(id: string, schemaType: 'page' | 'post', members: { language: Lang; id: string }[]) {
  return {
    _id: id,
    _type: 'translation.metadata',
    schemaTypes: [schemaType],
    translations: members.map((m) => ({
      _key: m.language,
      _type: 'internationalizedArrayReferenceValue',
      language: m.language,
      value: { _type: 'reference', _ref: m.id },
    })),
  };
}

async function main() {
  const { dataset, projectId } = client.config();
  console.log(`Seed: projekt ${projectId}, dataset ${dataset}`);

  const tx = client.transaction();

  tx.createIfNotExists({ _id: 'siteSettings', _type: 'siteSettings', ...settings });

  const pageGroups = new Map<string, { language: Lang; id: string }[]>();
  for (const page of pages) {
    const id = `page-${page.key}-${page.language}`;
    tx.createIfNotExists({ _id: id, _type: 'page', ...page, ...statusFor(page.language) });
    pageGroups.set(page.key, [...(pageGroups.get(page.key) ?? []), { language: page.language, id }]);
  }
  for (const [key, members] of pageGroups) {
    if (members.length > 1) tx.createIfNotExists(metadata(`translation-page-${key}`, 'page', members));
  }

  const postGroups = new Map<string, { language: Lang; id: string }[]>();
  for (const { id: _ignored, group, slug, ...post } of posts) {
    const id = `post-${group}-${post.language}`;
    tx.createIfNotExists({
      _id: id,
      _type: 'post',
      ...post,
      slug: { _type: 'slug', current: slug },
      ...statusFor(post.language),
    });
    postGroups.set(group, [...(postGroups.get(group) ?? []), { language: post.language, id }]);
  }
  for (const [group, members] of postGroups) {
    if (members.length > 1) tx.createIfNotExists(metadata(`translation-post-${group}`, 'post', members));
  }

  const res = await tx.commit();
  console.log(`Gotowe: ${res.results.length} operacji (istniejące dokumenty pominięte).`);
}

main().catch((err) => {
  console.error('Seed nie powiódł się:', err.message);
  process.exit(1);
});
