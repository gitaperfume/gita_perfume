// Domain types of guide articles. Shared by every implementation of GuideRepository.
export type GuideSection = {
  /** Heading of the section (H2). */
  h: string;
  p?: string[];
  list?: string[];
  /** Numbered steps instead of bullets. */
  ordered?: boolean;
  /** Simple table: first row is the header. */
  table?: string[][];
  /** Paragraphs shown after the list or table. */
  after?: string[];
};

export type GuideText = {
  /** Page heading (H1). */
  title: string;
  /** Title in Google results and browser tab (the site name is added after it). */
  seoTitle: string;
  /** Meta description and the summary on guide cards. ~150 characters. */
  description: string;
  intro: string;
  sections: GuideSection[];
  faq: { q: string; a: string }[];
  coverAlt: string;
  /** Optional caption under the cover photo. */
  coverCaption?: string;
};

export type Guide = {
  slug: string;
  published: string; // YYYY-MM-DD
  updated: string; // YYYY-MM-DD
  cover: string;
  /** CSS object-position for the cover crop. */
  coverPos?: string;
  /** Catalog pages shown as "products in this guide" links. */
  catalog: string[];
  id: GuideText;
  en: GuideText;
};
