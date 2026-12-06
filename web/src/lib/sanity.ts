import { createClient, type SanityClient } from '@sanity/client';

const projectId = import.meta.env.SANITY_PROJECT_ID as string | undefined;
const dataset = (import.meta.env.SANITY_DATASET as string | undefined) ?? 'production';

/** null = brak konfiguracji Sanity, build idzie z danych przykładowych. */
export const sanity: SanityClient | null = projectId
  ? createClient({
      projectId,
      dataset,
      apiVersion: '2026-12-01',
      // Build statyczny: zawsze świeże dane, bez CDN (spójność po webhooku).
      useCdn: false,
      perspective: 'published',
    })
  : null;
