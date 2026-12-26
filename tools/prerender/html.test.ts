import { describe, expect, it } from 'vitest';
import { appShell, page, sitemap } from './html';

const template = `<html lang="en"><head><title>App</title>
<meta
  name="description"
  content="Old"
/></head><body><div id="root"></div></body></html>`;
const head = {
  title: 'Tulong & "iba pa"',
  description: 'Mga sagot',
  lang: 'fil' as const,
  url: 'https://example.test/fil/help',
  alternates: { en: 'https://example.test/help', fil: 'https://example.test/fil/help' },
  image: 'https://example.test/share.png',
};

describe('page', () => {
  it('has the page’s own text, language and addresses', () => {
    const html = page(template, head, { path: '/fil/help', body: '<h1>$& Tulong</h1>' });
    expect(html).toContain('<html lang="fil" data-page="/fil/help">');
    expect(html).toContain('<div id="root"><h1>$& Tulong</h1></div>');
    expect(html).toContain('<title>Tulong &amp; &quot;iba pa&quot;</title>');
    expect(html).toContain('<link rel="canonical" href="https://example.test/fil/help" />');
    expect(html).toContain('hreflang="en" href="https://example.test/help"');
    expect(html).not.toContain('Old');
  });

  it('stops the build when index.html changed shape', () => {
    expect(() => page('<html></html>', head)).toThrow('index.html has no');
  });
});

it('keeps the empty app page out of search results', () => {
  expect(appShell(template)).toContain('<meta name="robots" content="noindex" />');
});

it('lists every address with its other language', () => {
  const xml = sitemap([{ url: head.url, alternates: head.alternates }]);
  expect(xml).toContain('<loc>https://example.test/fil/help</loc>');
  expect(xml).toContain('hreflang="en" href="https://example.test/help"');
});
