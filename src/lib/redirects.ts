// Plain module (no "server-only", no path aliases): imported by next.config.ts
// as well as by the sitemap and blog routes.

export const PRODUCTION_HOST = "qurainsure.com";

/**
 * Blog posts consolidated into another post. Each source slug gets a permanent
 * redirect and is left out of the sitemap and the blog index, even while the
 * CMS still publishes it.
 */
export const MERGED_BLOG_POSTS: Record<string, string> = {
  "health-insurance-portability-rules-30-60-days-2": "health-insurance-portability-rules-30-60-days",
};

export const isMergedBlogPost = (slug: string) => Object.hasOwn(MERGED_BLOG_POSTS, slug);
