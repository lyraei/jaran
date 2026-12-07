import { defineField, defineType } from 'sanity';
import { EditIcon } from '@sanity/icons/Edit';
import { bodyField, languageField, seoFields, translationStatusField } from './shared';

export const post = defineType({
  name: 'post',
  title: 'Wpis',
  type: 'document',
  icon: EditIcon,
  groups: [
    { name: 'content', title: 'Treść', default: true },
    { name: 'seo', title: 'Google (SEO)' },
  ],
  fields: [
    languageField,
    { ...translationStatusField, group: 'content' },
    defineField({
      name: 'kind',
      title: 'Rodzaj',
      type: 'string',
      group: 'content',
      options: {
        list: [
          { title: 'Blog (poradnik, artykuł)', value: 'blog' },
          { title: 'Aktualność (krótki komunikat)', value: 'news' },
        ],
        layout: 'radio',
      },
      initialValue: 'blog',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'title', title: 'Tytuł', type: 'string', group: 'content', validation: (r) => r.required().max(120) }),
    defineField({
      name: 'slug',
      title: 'Adres (część URL)',
      type: 'slug',
      group: 'content',
      description: 'Kliknij „Generate”. Po publikacji nie zmieniaj, bo link przestanie działać.',
      options: { source: 'title', maxLength: 80 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Data publikacji',
      type: 'date',
      group: 'content',
      initialValue: () => new Date().toISOString().slice(0, 10),
      validation: (r) => r.required(),
    }),
    defineField({ name: 'excerpt', title: 'Zajawka na liście', type: 'text', rows: 2, group: 'content', validation: (r) => r.max(220) }),
    { ...bodyField, group: 'content' },
    ...seoFields,
  ],
  orderings: [{ title: 'Najnowsze', name: 'publishedDesc', by: [{ field: 'publishedAt', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', kind: 'kind', language: 'language', date: 'publishedAt', status: 'translationStatus' },
    prepare: ({ title, kind, language, date, status }) => ({
      title,
      subtitle: `${(language ?? '?').toUpperCase()} · ${kind === 'news' ? 'Aktualność' : 'Blog'} · ${date ?? ''}${language && language !== 'pl' && status !== 'verified' ? ' · szkic AI' : ''}`,
    }),
  },
});
