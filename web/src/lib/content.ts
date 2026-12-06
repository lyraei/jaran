import type { Locale } from '../i18n/config';
import type { PageKey, PostKind } from '../i18n/routes';
import * as fixtures from '../fixtures';
import { sanity } from './sanity';
import type { Page, Post, SiteSettings } from './types';

/**
 * Warstwa danych. Na stronę trafia wersja polska oraz tłumaczenia ze statusem
 * „verified”. Szkice AI (status „aiDraft”) nigdy nie są publikowane.
 */
const PUBLISHABLE = `(language == "pl" || translationStatus == "verified")`;

const PAGES_Q = `*[_type == "page" && ${PUBLISHABLE}]{
  key, language, title, seoTitle, seoDescription, lead, body, faq[]{question, answer}
}`;

const POSTS_Q = `*[_type == "post" && defined(slug.current) && ${PUBLISHABLE}]{
  "id": _id,
  "group": coalesce(*[_type == "translation.metadata" && references(^._id)][0]._id, _id),
  kind, language, title, "slug": slug.current, excerpt, publishedAt, seoTitle, seoDescription, body
} | order(publishedAt desc)`;

const SETTINGS_Q = `*[_type == "siteSettings"][0]{
  name, legalName, phones, email, address, nip, licence, openingHours, areaServed
}`;

let cache: Promise<{ pages: Page[]; posts: Post[]; settings: SiteSettings }> | undefined;

function load() {
  cache ??= (async () => {
    if (!sanity) {
      return { pages: fixtures.pages, posts: fixtures.posts, settings: fixtures.settings };
    }
    const [pages, posts, settings] = await Promise.all([
      sanity.fetch<Page[]>(PAGES_Q),
      sanity.fetch<Post[]>(POSTS_Q),
      sanity.fetch<SiteSettings | null>(SETTINGS_Q),
    ]);
    return { pages, posts, settings: settings ?? fixtures.settings };
  })();
  return cache;
}

export async function getSettings(): Promise<SiteSettings> {
  return (await load()).settings;
}

export async function getPages(): Promise<Page[]> {
  return (await load()).pages;
}

export async function getPage(key: PageKey, language: Locale): Promise<Page | undefined> {
  return (await getPages()).find((p) => p.key === key && p.language === language);
}

export async function getPosts(kind?: PostKind, language?: Locale): Promise<Post[]> {
  const all = (await load()).posts;
  return all
    .filter((p) => (!kind || p.kind === kind) && (!language || p.language === language))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
