import { defineField } from 'sanity';

export const LANGUAGES = [
  { id: 'pl', title: 'Polski' },
  { id: 'en', title: 'English' },
  { id: 'uk', title: 'Українська' },
];

/** Pole języka: ustawiane przez plugin tłumaczeń, tylko do odczytu. */
export const languageField = defineField({
  name: 'language',
  title: 'Język',
  type: 'string',
  readOnly: true,
  hidden: true,
});

/**
 * Status tłumaczenia (tylko EN/UK). Na stronę trafiają wyłącznie wersje „Zweryfikowane”.
 * Nowe tłumaczenie startuje jako „Szkic AI” (ustawia to callback w sanity.config.ts).
 */
export const translationStatusField = defineField({
  name: 'translationStatus',
  title: 'Status tłumaczenia',
  type: 'string',
  description: 'Strona pokaże tę wersję językową dopiero po oznaczeniu „Zweryfikowane przez człowieka”.',
  options: {
    list: [
      { title: 'Szkic AI (niewidoczny na stronie)', value: 'aiDraft' },
      { title: 'Zweryfikowane przez człowieka', value: 'verified' },
    ],
    layout: 'radio',
  },
  initialValue: 'aiDraft',
  hidden: ({ document }) => !document?.language || document.language === 'pl',
});

export const seoFields = [
  defineField({ name: 'seoTitle', title: 'Tytuł w Google', type: 'string', group: 'seo', validation: (r) => r.max(65).warning('Google utnie dłuższy tytuł') }),
  defineField({ name: 'seoDescription', title: 'Opis w Google', type: 'text', rows: 3, group: 'seo', validation: (r) => r.max(160).warning('Google utnie dłuższy opis') }),
];

/** Uproszczony edytor treści: akapity, nagłówki, listy, pogrubienie, linki. */
export const bodyField = defineField({
  name: 'body',
  title: 'Treść',
  type: 'array',
  of: [
    {
      type: 'block',
      styles: [
        { title: 'Akapit', value: 'normal' },
        { title: 'Nagłówek', value: 'h2' },
        { title: 'Podtytuł', value: 'h3' },
      ],
      marks: {
        decorators: [
          { title: 'Pogrubienie', value: 'strong' },
          { title: 'Kursywa', value: 'em' },
        ],
        annotations: [
          {
            name: 'link',
            type: 'object',
            title: 'Link',
            fields: [{ name: 'href', type: 'url', title: 'Adres', validation: (r) => r.uri({ scheme: ['http', 'https', 'mailto', 'tel'], allowRelative: true }) }],
          },
        ],
      },
    },
  ],
});
