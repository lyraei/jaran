import type { PortableTextBlock } from '@portabletext/types';
import type { Locale } from '../i18n/config';
import type { PageKey, PostKind } from '../i18n/routes';

export interface SiteSettings {
  name: string;
  legalName: string;
  phones: string[];
  email: string;
  address: { street: string; postalCode: string; city: string };
  nip?: string;
  licence?: string;
  openingHours?: string;
  areaServed?: string[];
}

export interface Faq {
  question: string;
  answer: string;
}

export interface Page {
  key: PageKey;
  language: Locale;
  title: string;
  seoTitle?: string;
  seoDescription?: string;
  lead?: string;
  body: PortableTextBlock[];
  faq?: Faq[];
}

export interface Post {
  id: string;
  /** Wspólny identyfikator wersji językowych tego samego wpisu. */
  group: string;
  kind: PostKind;
  language: Locale;
  title: string;
  slug: string;
  excerpt?: string;
  publishedAt: string;
  seoTitle?: string;
  seoDescription?: string;
  body: PortableTextBlock[];
}
