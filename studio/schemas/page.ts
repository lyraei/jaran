import { defineField, defineType } from 'sanity';
import { DocumentTextIcon } from '@sanity/icons/DocumentText';
import { bodyField, languageField, seoFields, translationStatusField } from './shared';

/** Musi odpowiadać kluczom w web/src/i18n/routes.ts (adresy stron są w kodzie). */
export const PAGE_KEYS = [
  { title: 'Strona główna', value: 'home' },
  { title: 'Usługi detektywistyczne', value: 'detektyw' },
  { title: 'Windykacja', value: 'windykacja' },
  { title: 'Informacja gospodarcza', value: 'informacja-gospodarcza' },
  { title: 'Ochrona biznesu', value: 'ochrona-biznesu' },
  { title: 'Cennik', value: 'cennik' },
  { title: 'O nas', value: 'o-nas' },
  { title: 'Kontakt', value: 'kontakt' },
  { title: 'Polityka prywatności', value: 'polityka-prywatnosci' },
];

export const page = defineType({
  name: 'page',
  title: 'Strona',
  type: 'document',
  icon: DocumentTextIcon,
  groups: [
    { name: 'content', title: 'Treść', default: true },
    { name: 'seo', title: 'Google (SEO)' },
  ],
  fields: [
    languageField,
    { ...translationStatusField, group: 'content' },
    defineField({
      name: 'key',
      title: 'Która strona',
      type: 'string',
      group: 'content',
      options: { list: PAGE_KEYS },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'title', title: 'Tytuł (H1)', type: 'string', group: 'content', validation: (r) => r.required() }),
    defineField({ name: 'lead', title: 'Wstęp', type: 'text', rows: 3, group: 'content' }),
    { ...bodyField, group: 'content' },
    defineField({
      name: 'faq',
      title: 'Najczęstsze pytania',
      type: 'array',
      group: 'content',
      of: [
        {
          type: 'object',
          name: 'faqItem',
          fields: [
            { name: 'question', title: 'Pytanie', type: 'string', validation: (r) => r.required() },
            { name: 'answer', title: 'Odpowiedź', type: 'text', rows: 3, validation: (r) => r.required() },
          ],
          preview: { select: { title: 'question' } },
        },
      ],
    }),
    ...seoFields,
  ],
  preview: {
    select: { title: 'title', key: 'key', language: 'language', status: 'translationStatus' },
    prepare: ({ title, key, language, status }) => ({
      title,
      subtitle: `${(language ?? '?').toUpperCase()} · ${PAGE_KEYS.find((k) => k.value === key)?.title ?? key}${language && language !== 'pl' && status !== 'verified' ? ' · szkic AI' : ''}`,
    }),
  },
});
