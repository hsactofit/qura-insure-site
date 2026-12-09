import { INSURANCE_MENU } from "@/data/content";
import { isContentUnavailable } from "@/lib/rankmesh/content-store";
import { BLOG_INDEX_PATH, SITE_URL, articlePath } from "@/lib/rankmesh/config.server";
import { contentStore } from "@/lib/rankmesh/store.server";
import { KEY_OFFICERS, authorPath } from "@/data/team";
import { isMergedBlogPost } from "@/lib/redirects";
import { PAGE_LAST_MODIFIED } from "@/lib/site";

export const dynamic = "force-dynamic";

const escapeXml = (value: string) =>
  value.replace(/[<>&'"]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);

const isoDate = (value: string | null) => (value ? new Date(value).toISOString() : null);

export async function GET() {
  let snapshot;
  try {
    snapshot = await contentStore.ensureFreshSnapshot();
  } catch (error) {
    if (!isContentUnavailable(error)) throw error;
    return new Response("Sitemap temporarily unavailable", {
      status: 503,
      headers: { "Retry-After": String(error.retryAfterSeconds), "Cache-Control": "no-store" },
    });
  }

  // Static pages use maintained content-modified dates (PAGE_LAST_MODIFIED), never the build time.
  const articles = snapshot.articles.filter(article => !isMergedBlogPost(article.slug));
  const staticPage = (path: string, lastmodKey = path) => ({ loc: `${SITE_URL}${path}`, lastmod: PAGE_LAST_MODIFIED[lastmodKey] ?? null });
  const entries: { loc: string; lastmod: string | null }[] = [
    staticPage("/"),
    staticPage("/insurance"),
    ...INSURANCE_MENU.map(item => staticPage(`/insurance/${item.slug}`, "/insurance")),
    staticPage("/tools/coverage-check"),
    staticPage("/privacy"),
    staticPage("/terms"),
    ...KEY_OFFICERS.map(o => staticPage(authorPath(o.slug), "/authors")),
    { loc: `${SITE_URL}${BLOG_INDEX_PATH}`, lastmod: isoDate(articles[0]?.modifiedAt ?? articles[0]?.publishedAt ?? null) },
    ...articles.map(article => ({
      loc: `${SITE_URL}${articlePath(article.slug)}`,
      lastmod: isoDate(article.modifiedAt ?? article.publishedAt),
    })),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map(e => `  <url><loc>${escapeXml(e.loc)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`;
  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "no-store, max-age=0" },
  });
}
