import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/rankmesh/store.server", () => ({ contentStore: { ensureFreshSnapshot: vi.fn() } }));

import { atAGlanceListsToTables, renderArticleHtml } from "../rankmesh/html";
import { articleDocumentTitle, articleJsonLd, articleMetadata, extractSourceCitations } from "../rankmesh/blog.server";
import type { Article } from "../rankmesh/content-store";
import { resolveSiteUrl, siteJsonLd } from "../site";

describe("resolveSiteUrl", () => {
  it("never resolves to localhost in production", () => {
    expect(resolveSiteUrl({ NODE_ENV: "production" })).toBe("https://qurainsure.com");
    expect(resolveSiteUrl({ NODE_ENV: "production", NEXT_PUBLIC_SITE_URL: "http://localhost:3000" })).toBe("https://qurainsure.com");
    expect(resolveSiteUrl({ VERCEL_ENV: "production", NODE_ENV: "production" })).toBe("https://qurainsure.com");
  });
  it("honours an explicit site URL and falls back to localhost in development", () => {
    expect(resolveSiteUrl({ NODE_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://qurainsure.com/" })).toBe("https://qurainsure.com");
    expect(resolveSiteUrl({ NODE_ENV: "development" })).toBe("http://localhost:3000");
  });
});

describe("siteJsonLd", () => {
  it("describes the InsuranceAgency with its IRDAI registration and the WebSite", () => {
    const graph = siteJsonLd()["@graph"] as Record<string, unknown>[];
    expect(graph[0]).toMatchObject({
      "@type": "InsuranceAgency",
      "@id": "https://qurainsure.com/#organization",
      name: "Qura Insure",
      identifier: { propertyID: "IRDAI Registration", value: "CA1139" },
    });
    expect(graph[1]).toMatchObject({ "@type": "WebSite", publisher: { "@id": "https://qurainsure.com/#organization" } });
    expect(JSON.stringify(graph)).not.toContain("Qurainsure");
  });
});

describe("atAGlanceListsToTables", () => {
  const list = `<p><strong>At a glance</strong></p>
<ul>
<li><strong>Application window:</strong> 60 to 30 days before renewal</li>
<li><strong>Porting charges:</strong> none</li>
</ul>`;

  it("converts an At a glance list into a captioned two-column table", () => {
    const out = atAGlanceListsToTables(list);
    expect(out).toContain("<caption>At a glance</caption>");
    expect(out).toContain('<th scope="col">Item</th><th scope="col">Rule</th>');
    expect(out).toContain('<tr><th scope="row">Application window</th><td>60 to 30 days before renewal</td></tr>');
    expect(out).not.toContain("<ul>");
  });

  it("is applied by renderArticleHtml and keeps a real heading", () => {
    const out = renderArticleHtml(`<h3>At a glance</h3><ul><li><b>Cost:</b> none</li><li><b>Window:</b> 30 days</li></ul>`, null);
    expect(out).toContain("<h3>At a glance</h3><table");
  });

  it("leaves lists that don't match the Item: Rule pattern untouched", () => {
    const html = `<p><strong>At a glance</strong></p><ul><li>Plain bullet</li><li><strong>Cost:</strong> none</li></ul>`;
    expect(atAGlanceListsToTables(html)).toBe(html);
  });
});

const article = (over: Partial<Article> = {}): Article => ({
  id: "1",
  slug: "portability",
  title: "Health Insurance Portability Rules",
  excerpt: "How porting works",
  html: `<p>Body</p><h2>Sources</h2><ul><li><a href="https://irdai.gov.in/x?a=1&amp;b=2">IRDAI Master Circular</a></li></ul>`,
  featuredImageUrl: null,
  featuredImageAlt: null,
  authorName: "Qurainsure",
  categories: [],
  tags: [],
  keywords: [],
  metaTitle: null,
  metaDescription: null,
  canonicalUrl: null,
  openGraph: null,
  structuredData: {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: "Health Insurance Portability Rules",
    author: { "@type": "Organization", name: "Qurainsure" },
    publisher: { "@type": "Organization", name: "Qurainsure" },
  },
  publishedAt: "2026-11-01T00:00:00Z",
  modifiedAt: null,
  ...over,
});

describe("blog SEO", () => {
  it("drops the brand suffix when the title would exceed 60 characters", () => {
    expect(articleDocumentTitle("Short title")).toBe("Short title | Qura Insure");
    const long = "Health Insurance Portability Rules: Why 45 Days Is Wrong";
    expect(articleDocumentTitle(long)).toBe(long);
    expect(articleDocumentTitle(long).length).toBeLessThanOrEqual(60);
  });

  it("does not emit the brand account as meta author", () => {
    expect(articleMetadata(article()).authors).toBeUndefined();
  });

  it("extracts Sources links as citations", () => {
    expect(extractSourceCitations(article().html)).toEqual([
      { "@type": "CreativeWork", name: "IRDAI Master Circular", url: "https://irdai.gov.in/x?a=1&b=2" },
    ]);
  });

  it("builds a BlogPosting graph with the brand publisher, reviewer and breadcrumb", () => {
    const json = articleJsonLd(article());
    expect(json).not.toContain("Qurainsure");
    const graph = JSON.parse(json)["@graph"] as Record<string, unknown>[];
    const post = graph.find(n => n["@type"] === "BlogPosting")!;
    expect(post.publisher).toMatchObject({ "@id": "https://qurainsure.com/#organization", name: "Qura Insure", logo: { "@type": "ImageObject" } });
    expect(post.citation).toHaveLength(1);
    expect(graph.find(n => n["@type"] === "BreadcrumbList")).toBeTruthy();
    expect(graph.find(n => n["@type"] === "WebPage")).toMatchObject({ reviewedBy: { "@id": "https://qurainsure.com/authors/harsh-shah#person" } });
  });

  it("credits a named officer as a Person author", () => {
    const graph = JSON.parse(articleJsonLd(article({ authorName: "Harsh Shah" })))["@graph"] as Record<string, unknown>[];
    expect(graph.find(n => n["@type"] === "BlogPosting")!.author).toEqual({ "@id": "https://qurainsure.com/authors/harsh-shah#person" });
  });
});
