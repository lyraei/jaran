import { defineField, defineType } from 'sanity';
import { CogIcon } from '@sanity/icons/Cog';

/** Jeden dokument z danymi firmy (stopka, kontakt, dane strukturalne dla Google). */
export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Dane firmy',
  type: 'document',
  icon: CogIcon,
  fields: [
    defineField({ name: 'name', title: 'Nazwa krótka (logo)', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'legalName', title: 'Pełna nazwa', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'phones', title: 'Telefony', type: 'array', of: [{ type: 'string' }], description: 'Pierwszy numer trafia do przycisku „Zadzwoń”.' }),
    defineField({ name: 'email', title: 'E-mail', type: 'string', validation: (r) => r.required().email() }),
    defineField({
      name: 'address',
      title: 'Adres',
      type: 'object',
      fields: [
        { name: 'street', title: 'Ulica i numer', type: 'string' },
        { name: 'postalCode', title: 'Kod pocztowy', type: 'string' },
        { name: 'city', title: 'Miasto', type: 'string' },
      ],
    }),
    defineField({ name: 'nip', title: 'NIP', type: 'string' }),
    defineField({ name: 'licence', title: 'Licencja / wpis do rejestru', type: 'string' }),
    defineField({ name: 'openingHours', title: 'Godziny (format schema.org, np. Mo-Fr 09:00-18:00)', type: 'string' }),
    defineField({ name: 'areaServed', title: 'Obszar działania', type: 'array', of: [{ type: 'string' }] }),
  ],
  preview: { prepare: () => ({ title: 'Dane firmy' }) },
});
