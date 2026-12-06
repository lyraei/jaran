import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { documentInternationalization } from '@sanity/document-internationalization';
import { plPLLocale } from '@sanity/locale-pl-pl';
import { CogIcon } from '@sanity/icons/Cog';
import { schemaTypes } from './schemas';
import { LANGUAGES } from './schemas/shared';

const projectId = process.env.SANITY_STUDIO_PROJECT_ID ?? 'REPLACE_ME';
const dataset = process.env.SANITY_STUDIO_DATASET ?? 'production';

export default defineConfig({
  name: 'jaran',
  title: 'JARAN: treści strony',
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Treści')
          .items([
            // Dane firmy jako pojedynczy dokument (singleton).
            S.listItem().title('Dane firmy').icon(CogIcon).child(S.document().schemaType('siteSettings').documentId('siteSettings')),
            S.divider(),
            S.documentTypeListItem('page').title('Strony'),
            S.documentTypeListItem('post').title('Blog i aktualności'),
          ]),
    }),
    documentInternationalization({
      supportedLanguages: LANGUAGES,
      schemaTypes: ['page', 'post'],
      // Nowe tłumaczenie zawsze startuje jako szkic, niewidoczny na stronie.
      // Tu podepniemy automatyczny szkic AI (silnik do wyboru: Sanity AI Assist / DeepL / LLM).
      callback: async ({ newDocument, client }) => {
        await client.patch(newDocument._id).set({ translationStatus: 'aiDraft' }).commit();
      },
    }),
    plPLLocale(),
    // Narzędzie do zapytań GROQ: tylko w trybie dev, autorzy go nie widzą.
    ...(process.env.NODE_ENV === 'development' ? [visionTool()] : []),
  ],
  schema: {
    types: schemaTypes,
    // Singleton: bez tworzenia kolejnych „Danych firmy”.
    templates: (templates) => templates.filter(({ schemaType }) => schemaType !== 'siteSettings'),
  },
  document: {
    actions: (actions, { schemaType }) =>
      schemaType === 'siteSettings' ? actions.filter(({ action }) => action && ['publish', 'discardChanges', 'restore'].includes(action)) : actions,
  },
});
