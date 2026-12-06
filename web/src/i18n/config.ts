export const locales = ['pl', 'en', 'uk'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'pl';

/** short: etykieta w przełączniku (UA zamiast UK, żeby nie myliło się z Wielką Brytanią). Atrybut lang / hreflang / og:locale per język. */
export const localeMeta: Record<Locale, { lang: string; hreflang: string; og: string; label: string; short: string }> = {
  pl: { lang: 'pl', hreflang: 'pl', og: 'pl_PL', label: 'Polski', short: 'PL' },
  en: { lang: 'en', hreflang: 'en', og: 'en_GB', label: 'English', short: 'EN' },
  uk: { lang: 'uk', hreflang: 'uk', og: 'uk_UA', label: 'Українська', short: 'UA' },
};

/** Prefiks ścieżki: polski bez prefiksu, reszta pod /en, /uk. */
export function prefix(locale: Locale): string {
  return locale === defaultLocale ? '' : `/${locale}`;
}

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
