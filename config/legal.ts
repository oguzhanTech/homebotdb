export const legalConfig = {
  contactEmail: "eternalegendsinfo@gmail.com",
  /** Shown at the top of legal pages */
  lastUpdated: "June 6, 2026",
  /** ISO stamp for sitemap /lastmod (matches lastUpdated). */
  lastUpdatedAt: "2026-06-06T00:00:00.000Z",
  operatorName: "HomeBotRadar",
} as const;

export const legalLinks = [
  { href: "/about", label: "About" },
  { href: "/method", label: "Method" },
  { href: "/privacy", label: "Privacy" },
  { href: "/cookies", label: "Cookies" },
  { href: "/terms", label: "Terms" },
] as const;

export type LegalSection = {
  title: string;
  paragraphs: string[];
  list?: string[];
};
