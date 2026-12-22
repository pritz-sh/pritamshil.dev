import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('page declares its canonical address', () => {
  assert.match(html, /<link rel="canonical" href="https:\/\/pritamshil\.dev\/" \/>/);
});

test('page carries Person structured data for search engines', () => {
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(m, 'JSON-LD block missing');
  const data = JSON.parse(m[1]);
  assert.equal(data['@type'], 'Person');
  assert.equal(data.name, 'Pritam Shil');
  assert.equal(data.url, 'https://pritamshil.dev/');
  assert.ok(data.sameAs.includes('https://github.com/pritz-sh'));
});

test('page has link-preview tags', () => {
  assert.match(html, /property="og:title" content="Pritam Shil"/);
  assert.match(html, /property="og:url" content="https:\/\/pritamshil\.dev\/"/);
});

test('robots.txt allows crawling and points to the sitemap', () => {
  const robots = read('robots.txt');
  assert.match(robots, /Allow: \//);
  assert.match(robots, /Sitemap: https:\/\/pritamshil\.dev\/sitemap\.xml/);
});

test('sitemap lists the home page', () => {
  assert.match(read('sitemap.xml'), /<loc>https:\/\/pritamshil\.dev\/<\/loc>/);
});
