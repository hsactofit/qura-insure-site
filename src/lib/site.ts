// Site identity and JSON-LD helpers. Safe to import from server and client code.

import { IRDAI_REGISTRATION } from "@/data/content";
import { KEY_OFFICERS, PROMOTER, authorPath, type Officer } from "@/data/team";

export const PRODUCTION_SITE_URL = "https://qurainsure.com";

/**
 * Absolute origin for metadataBase. A production build always resolves to the
 * live domain, so canonicals and og:* URLs can never point at localhost, even
 * if NEXT_PUBLIC_SITE_URL is missing or was set to a local address.
 */
export function resolveSiteUrl(env: Record<string, string | undefined> = process.env): string {
  const configured = env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  const isProduction = env.VERCEL_ENV ? env.VERCEL_ENV === "production" : env.NODE_ENV === "production";
  if (configured && !(isProduction && /\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:|\/|$)/i.test(configured))) {
    return configured;
  }
  return isProduction ? PRODUCTION_SITE_URL : "http://localhost:3000";
}

export const BRAND_NAME = "Qura Insure";
export const ORGANIZATION_ID = `${PRODUCTION_SITE_URL}/#organization`;
export const WEBSITE_ID = `${PRODUCTION_SITE_URL}/#website`;
export const LOGO_URL = `${PRODUCTION_SITE_URL}/logos/Colour%20Primary%20Logo.svg`;
export const OG_IMAGE_URL = `${PRODUCTION_SITE_URL}/og.png`;

export const absoluteUrl = (path: string) => `${PRODUCTION_SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

export const HOME_TITLE = "Qura Insure | IRDAI-Registered Insurance Advisor in India";
export const HOME_DESCRIPTION =
  "Qura Insure is an IRDAI-registered insurance advisory in India. Free, research-led advice on term life, health, motor and business insurance.";

/**
 * Real content-modified dates for static pages (YYYY-MM-DD), used for sitemap
 * lastmod and WebPage dateModified. Update the entry whenever a page's visible
 * content changes; do not use the build time.
 */
export const PAGE_LAST_MODIFIED: Record<string, string> = {
  "/": "2026-12-09",
  "/insurance": "2026-12-09",
  "/tools/coverage-check": "2026-11-24",
  "/privacy": "2026-11-24",
  "/terms": "2026-11-24",
  "/authors": "2026-12-09",
};

const personNode = (o: Officer) => ({
  "@type": "Person",
  "@id": `${absoluteUrl(authorPath(o.slug))}#person`,
  name: o.name,
  jobTitle: o.jobTitle,
  url: absoluteUrl(authorPath(o.slug)),
  hasCredential: {
    "@type": "EducationalOccupationalCredential",
    name: o.credential,
    credentialCategory: "certification",
    recognizedBy: { "@type": "Organization", name: "Insurance Regulatory and Development Authority of India", url: "https://irdai.gov.in" },
  },
  worksFor: { "@id": ORGANIZATION_ID },
  ...(o.sameAs.length ? { sameAs: o.sameAs } : {}),
});

export const officerPersonNode = personNode;
export const officerPersonRef = (o: Officer) => ({ "@id": `${absoluteUrl(authorPath(o.slug))}#person` });

/** Sitewide InsuranceAgency + WebSite graph, rendered once in the root layout. */
export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "InsuranceAgency",
        "@id": ORGANIZATION_ID,
        name: BRAND_NAME,
        url: `${PRODUCTION_SITE_URL}/`,
        logo: { "@type": "ImageObject", "@id": `${PRODUCTION_SITE_URL}/#logo`, url: LOGO_URL, contentUrl: LOGO_URL, caption: BRAND_NAME },
        image: OG_IMAGE_URL,
        description: HOME_DESCRIPTION,
        slogan: "Confidence, Curated.",
        identifier: {
          "@type": "PropertyValue",
          propertyID: "IRDAI Registration",
          value: IRDAI_REGISTRATION.registrationNumber,
        },
        areaServed: { "@type": "Country", name: "India" },
        address: { "@type": "PostalAddress", addressCountry: "IN" },
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          url: `${PRODUCTION_SITE_URL}/#contact`,
          areaServed: "IN",
        },
        founder: { "@type": "Person", name: PROMOTER.name, jobTitle: PROMOTER.role },
        employee: KEY_OFFICERS.map(personNode),
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: BRAND_NAME,
        url: `${PRODUCTION_SITE_URL}/`,
        inLanguage: "en-IN",
        publisher: { "@id": ORGANIZATION_ID },
      },
    ],
  };
}

export type Crumb = { name: string; path: string };

export const breadcrumbJsonLd = (crumbs: Crumb[], id?: string) => ({
  "@type": "BreadcrumbList",
  ...(id ? { "@id": id } : {}),
  itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: absoluteUrl(c.path) })),
});

/** JSON for a <script type="application/ld+json">, escaped so it cannot close the tag. */
export const serializeJsonLd = (data: unknown) =>
  JSON.stringify(data).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");

/**
 * Page-level `openGraph` objects replace the layout's (shallow merge), so
 * spread these into every page's openGraph to keep og:image and og:site_name.
 */
export const OG_DEFAULTS = {
  siteName: BRAND_NAME,
  locale: "en_IN",
  images: [{ url: "/og.png", width: 1680, height: 945, alt: "QURA INSURE — Confidence, Curated." }],
};
