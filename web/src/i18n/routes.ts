import { locales, prefix, type Locale } from './config';

/**
 * Stałe strony serwisu. Slugi są w kodzie celowo: autor w CMS nie może przypadkiem
 * zmienić adresu podstrony, który ma pozycje w Google. Treść tych stron pochodzi z CMS
 * (dokument typu `page` z polem `key` równym kluczowi poniżej).
 *
 * Polskie slugi usług odpowiadają adresom obecnej domeny (SEO), reszta jest nowa.
 * Ukraińskie slugi: transliteracja łacińska (KMU 2010).
 */
export const pageKeys = [
  'home',
  'detektyw',
  'windykacja',
  'informacja-gospodarcza',
  'ochrona-biznesu',
  'cennik',
  'o-nas',
  'kontakt',
  'kontakt-dziekujemy',
  'kontakt-blad',
  'polityka-prywatnosci',
] as const;
export type PageKey = (typeof pageKeys)[number];

export const serviceKeys = ['detektyw', 'windykacja', 'informacja-gospodarcza', 'ochrona-biznesu'] as const satisfies readonly PageKey[];
export type ServiceKey = (typeof serviceKeys)[number];

/** Strony, które nie mają osobnej treści w CMS (generowane z UI). */
export const systemPageKeys = ['kontakt-dziekujemy', 'kontakt-blad'] as const satisfies readonly PageKey[];

export const pageSlugs: Record<PageKey, Record<Locale, string>> = {
  home: { pl: '', en: '', uk: '' },
  detektyw: { pl: 'detektyw', en: 'private-investigator', uk: 'detektyv' },
  windykacja: { pl: 'windykacja', en: 'debt-collection', uk: 'styahnennia-borhiv' },
  'informacja-gospodarcza': { pl: 'informacja-gospodarcza', en: 'business-intelligence', uk: 'dilova-informatsiia' },
  'ochrona-biznesu': { pl: 'ochrona-biznesu', en: 'business-protection', uk: 'zakhyst-biznesu' },
  cennik: { pl: 'cennik', en: 'pricing', uk: 'tsiny' },
  'o-nas': { pl: 'o-nas', en: 'about', uk: 'pro-nas' },
  kontakt: { pl: 'kontakt', en: 'contact', uk: 'kontakty' },
  'kontakt-dziekujemy': { pl: 'kontakt/dziekujemy', en: 'contact/thank-you', uk: 'kontakty/diakuiemo' },
  'kontakt-blad': { pl: 'kontakt/blad', en: 'contact/error', uk: 'kontakty/pomylka' },
  'polityka-prywatnosci': { pl: 'polityka-prywatnosci', en: 'privacy-policy', uk: 'polityka-konfidentsiinosti' },
};

/** Listy wpisów: blog (poradniki) i aktualności. */
export const postKinds = ['blog', 'news'] as const;
export type PostKind = (typeof postKinds)[number];

export const postListSlugs: Record<PostKind, Record<Locale, string>> = {
  blog: { pl: 'blog', en: 'blog', uk: 'blog' },
  news: { pl: 'aktualnosci', en: 'news', uk: 'novyny' },
};

function join(locale: Locale, slug: string): string {
  const path = `${prefix(locale)}/${slug}`.replace(/\/+$/, '');
  return path === '' ? '/' : path;
}

export function pageUrl(key: PageKey, locale: Locale): string {
  return join(locale, pageSlugs[key][locale]);
}

export function postListUrl(kind: PostKind, locale: Locale): string {
  return join(locale, postListSlugs[kind][locale]);
}

export function postUrl(kind: PostKind, locale: Locale, slug: string): string {
  return join(locale, `${postListSlugs[kind][locale]}/${slug}`);
}

/** Wszystkie wersje językowe strony stałej (do hreflang i przełącznika). */
export function pageAlternates(key: PageKey): Partial<Record<Locale, string>> {
  return Object.fromEntries(locales.map((l) => [l, pageUrl(key, l)]));
}
