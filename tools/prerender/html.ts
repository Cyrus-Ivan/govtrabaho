export interface Head {
  title: string;
  description: string;
  lang: 'en' | 'fil';
  /** This page's full address. */
  url: string;
  /** The page's address in each language, when it has more than one. */
  alternates?: Record<'en' | 'fil', string>;
  image: string;
}

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Puts one replacement in, and fails the build when index.html no longer has the place for it. */
function put(html: string, place: RegExp, text: string): string {
  if (!place.test(html)) throw new Error(`index.html has no ${place}`);
  return html.replace(place, () => text);
}

/**
 * A page of the site from the built index.html. `body` is the page as text for search engines and
 * the first moments of a visit; the app replaces it. `path` tells `boot.js` which page it is.
 */
export function page(template: string, head: Head, content?: { path: string; body: string }) {
  const tags = [
    `<link rel="canonical" href="${head.url}" />`,
    ...(head.alternates
      ? [
          `<link rel="alternate" hreflang="en" href="${head.alternates.en}" />`,
          `<link rel="alternate" hreflang="fil" href="${head.alternates.fil}" />`,
          `<link rel="alternate" hreflang="x-default" href="${head.alternates.en}" />`,
        ]
      : []),
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="GovTrabaho" />`,
    `<meta property="og:title" content="${escape(head.title)}" />`,
    `<meta property="og:description" content="${escape(head.description)}" />`,
    `<meta property="og:url" content="${head.url}" />`,
    `<meta property="og:locale" content="${head.lang === 'fil' ? 'fil_PH' : 'en_PH'}" />`,
    `<meta property="og:image" content="${head.image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join('\n    ');

  let html = put(template, /<title>[^<]*<\/title>/, `<title>${escape(head.title)}</title>`);
  html = put(
    html,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escape(head.description)}" />\n    ${tags}`,
  );
  const data = content ? ` data-page="${content.path}"` : '';
  html = put(html, /<html lang="en">/, `<html lang="${head.lang}"${data}>`);
  if (content) html = put(html, /<div id="root"><\/div>/, `<div id="root">${content.body}</div>`);
  return html;
}

/** The empty app, for the editor's addresses. Those are private to a browser, so not for search. */
export const appShell = (template: string) =>
  put(template, /<\/title>/, `</title>\n    <meta name="robots" content="noindex" />`);

export function sitemap(entries: Array<{ url: string; alternates?: Head['alternates'] }>): string {
  const urls = entries.map(({ url, alternates }) =>
    [
      '  <url>',
      `    <loc>${url}</loc>`,
      ...Object.entries(alternates ?? {}).map(
        ([lang, href]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${href}" />`,
      ),
      '  </url>',
    ].join('\n'),
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
}
