import sanitizeHtml from "sanitize-html";
import { marked } from "marked";

const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    ...sanitizeHtml.defaults.allowedTags,
    "img", "figure", "figcaption", "picture", "source", "del", "ins", "sup", "sub",
    "details", "summary", "iframe",
  ],
  allowedAttributes: {
    a: ["href", "name", "target", "rel", "title"],
    img: ["src", "srcset", "sizes", "alt", "title", "width", "height", "loading"],
    source: ["srcset", "type", "media", "sizes"],
    iframe: ["src", "title", "width", "height", "allow", "allowfullscreen", "loading"],
    th: ["colspan", "rowspan", "align", "scope"],
    td: ["colspan", "rowspan", "align"],
    code: ["class"],
    pre: ["class"],
    span: ["class"],
    ol: ["start", "type", "reversed"],
    "*": ["id"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["http", "https"], source: ["http", "https"], iframe: ["https"] },
  allowedIframeHostnames: ["www.youtube.com", "www.youtube-nocookie.com", "player.vimeo.com"],
  allowProtocolRelative: false,
  transformTags: {
    a: (tagName, attribs) =>
      attribs.target === "_blank"
        ? { tagName, attribs: { ...attribs, rel: "noopener noreferrer" } }
        : { tagName, attribs },
    img: (tagName, attribs) => ({ tagName, attribs: { loading: "lazy", ...attribs } }),
  },
};

/** Sanitize the supplied HTML body, falling back to rendered Markdown. Scripts and handlers are removed. */
export function renderArticleHtml(html: string | null, markdown: string | null): string {
  const source = html !== null && html.trim() !== ""
    ? html
    : markdown !== null
      ? (marked.parse(markdown, { async: false, gfm: true }) as string)
      : "";
  return atAGlanceListsToTables(sanitizeHtml(source, SANITIZE_OPTIONS));
}

const AT_A_GLANCE =
  /(?:<p>\s*<(strong|b)>\s*At a glance:?\s*<\/\1>\s*<\/p>|(<h([2-4])\b[^>]*>\s*At a glance:?\s*<\/h\3>))\s*<ul>((?:(?!<\/?ul\b)[\s\S])*?)<\/ul>/gi;
const GLANCE_ITEM = /^<li>\s*<(?:strong|b)>([\s\S]*?)<\/(?:strong|b)>\s*:?\s*([\s\S]*?)\s*<\/li>$/i;

/**
 * Render an "At a glance" list of "<strong>Item:</strong> rule" bullets as a
 * two-column table with a caption. Runs on already-sanitized HTML and only
 * rearranges its fragments; lists that don't fit the pattern are left as is.
 */
export function atAGlanceListsToTables(html: string): string {
  return html.replace(AT_A_GLANCE, (whole, _tag, heading: string | undefined, _level, listBody: string) => {
    const items = listBody.match(/<li>[\s\S]*?<\/li>/gi) ?? [];
    if (items.length < 2 || items.join("").replace(/\s/g, "") !== listBody.replace(/\s/g, "")) return whole;
    const rows: string[] = [];
    for (const item of items) {
      const m = GLANCE_ITEM.exec(item.trim());
      if (!m) return whole;
      const label = m[1].replace(/\s*:\s*$/, "").trim();
      if (!label || !m[2]) return whole;
      rows.push(`<tr><th scope="row">${label}</th><td>${m[2]}</td></tr>`);
    }
    return `${heading ?? ""}<table class="rm-glance"><caption>At a glance</caption><thead><tr><th scope="col">Item</th><th scope="col">Rule</th></tr></thead><tbody>${rows.join("")}</tbody></table>`;
  });
}
