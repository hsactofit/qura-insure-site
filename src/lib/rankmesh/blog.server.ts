import "server-only";
import type { Metadata } from "next";
import { isValidSlug, type Article } from "./content-store";
import { BLOG_INDEX_PATH, SITE_NAME, SITE_URL, articlePath } from "./config.server";
import { authorPath, defaultReviewer, findOfficerByName } from "@/data/team";
import {
  LOGO_URL, OG_DEFAULTS, ORGANIZATION_ID, WEBSITE_ID, absoluteUrl, breadcrumbJsonLd, officerPersonNode, officerPersonRef, serializeJsonLd,
} from "@/lib/site";
import { contentStore } from "./store.server";

export const getBlogSnapshot = () => contentStore.ensureFreshSnapshot();

/** Look up a route param in the fresh snapshot; null means a confirmed 404. */
export async function findArticle(slugParam: string): Promise<Article | null> {
  let slug = slugParam;
  if (slug.includes("%")) {
    try {
      slug = decodeURIComponent(slug);
    } catch {
      return null;
    }
  }
  if (!isValidSlug(slug)) return null;
  const snapshot = await getBlogSnapshot();
  return snapshot.bySlug.get(slug) ?? null;
}

export const articleUrl = (article: Article) => `${SITE_URL}${articlePath(article.slug)}`;

export function formatDate(value: string | null): string | null {
  if (!value) return null;
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(value));
}

const ogString = (og: Record<string, unknown> | null, key: string) =>
  typeof og?.[key] === "string" && og[key] !== "" ? (og[key] as string) : undefined;

const MAX_TITLE_LENGTH = 60;
const TITLE_SUFFIX = ` | ${SITE_NAME}`;

/** "<title> | Qura Insure" when that fits in 60 characters, otherwise the bare title. */
export function articleDocumentTitle(title: string): string {
  return title.length + TITLE_SUFFIX.length <= MAX_TITLE_LENGTH ? `${title}${TITLE_SUFFIX}` : title;
}

/**
 * Byline for an article. A CMS author that matches a known officer is shown as
 * the author; otherwise (e.g. the brand account "Qurainsure") there is no
 * author line and the default IRDAI-certified reviewer is credited instead.
 */
export function articleByline(article: Article) {
  const author = findOfficerByName(article.authorName) ?? null;
  const reviewer = author ?? defaultReviewer();
  const reviewedAt = article.modifiedAt ?? article.publishedAt;
  return { author, reviewer, reviewedAt };
}

export function articleMetadata(article: Article): Metadata {
  const og = article.openGraph;
  const title = normalizeBrand(article.metaTitle ?? article.title);
  const description = normalizeBrand(article.metaDescription ?? article.excerpt ?? undefined);
  const canonical = article.canonicalUrl ?? articleUrl(article);
  const image = ogString(og, "image") ?? ogString(og, "image_url") ?? article.featuredImageUrl ?? undefined;
  const { author } = articleByline(article);
  return {
    title: { absolute: articleDocumentTitle(title) },
    description,
    keywords: article.keywords.length ? article.keywords : undefined,
    alternates: { canonical },
    authors: author ? [{ name: author.name, url: absoluteUrl(authorPath(author.slug)) }] : undefined,
    openGraph: {
      type: "article",
      url: canonical,
      siteName: SITE_NAME,
      locale: OG_DEFAULTS.locale,
      title: normalizeBrand(ogString(og, "title")) ?? title,
      description: normalizeBrand(ogString(og, "description")) ?? description,
      images: image ? [{ url: image, alt: article.featuredImageAlt ?? undefined }] : OG_DEFAULTS.images,
      publishedTime: article.publishedAt ?? undefined,
      modifiedTime: article.modifiedAt ?? undefined,
      authors: author ? [absoluteUrl(authorPath(author.slug))] : undefined,
      tags: article.tags.length ? article.tags : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: normalizeBrand(ogString(og, "title")) ?? title,
      description: normalizeBrand(ogString(og, "description")) ?? description,
      images: image ? [image] : ["/og.png"],
    },
  };
}

/** The CMS spells the brand "Qurainsure"; the brand name is "Qura Insure". */
export function normalizeBrand<T extends string | undefined | null>(value: T): T {
  return (typeof value === "string" ? value.replace(/\bQurainsure\b/g, SITE_NAME) : value) as T;
}

const deepNormalizeBrand = (value: unknown): unknown => {
  if (typeof value === "string") return normalizeBrand(value);
  if (Array.isArray(value)) return value.map(deepNormalizeBrand);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, deepNormalizeBrand(v)]));
  }
  return value;
};

const ARTICLE_TYPES = new Set(["BlogPosting", "Article", "NewsArticle"]);
const isArticleNode = (node: Record<string, unknown>) =>
  [node["@type"]].flat().some((t) => typeof t === "string" && ARTICLE_TYPES.has(t));

/** BlogPosting + BreadcrumbList JSON-LD, escaped for safe embedding in a <script> tag. */
export function articleJsonLd(article: Article): string {
  const url = article.canonicalUrl ?? articleUrl(article);
  const { author, reviewer } = articleByline(article);
  const citations = extractSourceCitations(article.html);

  // Fields we own: brand, publisher, author, page and citations always come from here.
  const managed = {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: normalizeBrand(article.title),
    mainEntityOfPage: { "@id": url },
    author: author ? officerPersonRef(author) : { "@id": ORGANIZATION_ID },
    publisher: {
      "@type": "InsuranceAgency",
      "@id": ORGANIZATION_ID,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      logo: { "@type": "ImageObject", url: LOGO_URL },
    },
    ...(citations.length ? { citation: citations } : {}),
  };
  const fallback = {
    description: normalizeBrand(article.metaDescription ?? article.excerpt ?? undefined),
    image: article.featuredImageUrl ?? undefined,
    datePublished: article.publishedAt ?? undefined,
    dateModified: article.modifiedAt ?? article.publishedAt ?? undefined,
    keywords: article.keywords.length ? article.keywords.join(", ") : undefined,
    inLanguage: "en-IN",
  };

  // Keep useful upstream (RankMesh) nodes, but replace its article node's
  // author/publisher and drop upstream Organization/Person nodes for the brand.
  const upstream = deepNormalizeBrand(article.structuredData ?? {}) as Record<string, unknown>;
  const upstreamNodes = (Array.isArray(upstream["@graph"]) ? upstream["@graph"] : [upstream])
    .filter((n): n is Record<string, unknown> => !!n && typeof n === "object" && Object.keys(n).length > 0)
    .map(n => Object.fromEntries(Object.entries(n).filter(([k]) => k !== "@context")));
  const upstreamArticle = upstreamNodes.find(isArticleNode);
  const otherNodes = upstreamNodes.filter(
    (n) => !isArticleNode(n) && !["Organization", "InsuranceAgency", "BreadcrumbList", "WebSite"].includes(String(n["@type"])),
  );

  const graph = [
    { ...fallback, ...(upstreamArticle ?? {}), ...managed },
    {
      "@type": "WebPage",
      "@id": url,
      url,
      name: normalizeBrand(article.title),
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": `${url}#breadcrumb` },
      reviewedBy: officerPersonRef(reviewer),
      ...(article.modifiedAt ?? article.publishedAt ? { lastReviewed: article.modifiedAt ?? article.publishedAt } : {}),
    },
    breadcrumbJsonLd(
      [
        { name: "Home", path: "/" },
        { name: "Blog", path: BLOG_INDEX_PATH },
        { name: normalizeBrand(article.title), path: articlePath(article.slug) },
      ],
      `${url}#breadcrumb`,
    ),
    officerPersonNode(reviewer),
    ...otherNodes,
  ];
  return serializeJsonLd({ "@context": "https://schema.org", "@graph": graph });
}

const SOURCES_HEADING = /<h([2-4])\b[^>]*>\s*(?:<[^>]+>\s*)*(?:sources|references|citations)\b[\s\S]*?<\/h\1>/i;

/** Links listed under a "Sources"/"References" heading in the article body, as schema.org citations. */
export function extractSourceCitations(html: string): { "@type": "CreativeWork"; name: string; url: string }[] {
  const match = SOURCES_HEADING.exec(html);
  if (!match) return [];
  const rest = html.slice(match.index + match[0].length);
  const next = rest.search(/<h[1-4]\b/i);
  const section = next === -1 ? rest : rest.slice(0, next);
  const seen = new Set<string>();
  const out: { "@type": "CreativeWork"; name: string; url: string }[] = [];
  for (const m of section.matchAll(/<a\b[^>]*href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = m[1].replace(/&amp;/g, "&");
    if (seen.has(href)) continue;
    seen.add(href);
    const name = m[2].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim() || href;
    out.push({ "@type": "CreativeWork", name, url: href });
  }
  return out;
}
