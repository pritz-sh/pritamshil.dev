import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SITE } from '../data.js';
import {
  escapeHtml, renderCareer, renderPublications,
  renderProjects, renderList,
} from '../render.js';

test('escapeHtml escapes markup', () => {
  assert.equal(escapeHtml('<a&b>'), '&lt;a&amp;b&gt;');
});

test('empty sections render nothing', () => {
  assert.equal(renderCareer({ education: [], experience: [] }), '');
  assert.equal(renderCareer(undefined), '');
  assert.equal(renderPublications([]), '');
  assert.equal(renderProjects([]), '');
  assert.equal(renderList('talks', 'Talks', []), '');
});

test('publications grouped by year, newest first', () => {
  const html = renderPublications([
    { year: 2024, title: 'Old', authors: 'A', venue: 'V' },
    { year: 2025, title: 'New', authors: 'A', venue: 'V' },
  ]);
  assert.ok(html.indexOf('2025') < html.indexOf('2024'));
});

test('publication without links has no broken links', () => {
  const html = renderPublications([{ year: 2025, title: 'T', authors: 'A', venue: 'V' }]);
  assert.ok(!html.includes('undefined'));
  assert.ok(!html.includes('>PDF<'));
});

test('project text is escaped', () => {
  assert.ok(renderProjects([{ title: '<x>', desc: 'd' }]).includes('&lt;x&gt;'));
});

test('site data never names a lab or supervisor', () => {
  assert.doesNotMatch(JSON.stringify(SITE), /supervisor|advisor|\blab\b/i);
});

test('career shows education and experience columns, current stage marked now', () => {
  const html = renderCareer({
    education: [
      { stage: 'PhD', degree: 'PhD, CSE', place: 'NIT Durgapur', when: '2024 – present', current: true },
      { stage: 'School', degree: 'Higher Secondary', place: 'Some School', when: '2016' },
    ],
    experience: [{ role: 'Intern', org: 'Acme', when: '2023', desc: 'Built <things>' }],
  });
  assert.match(html, /id="career"/);
  assert.match(html, /Education/);
  assert.match(html, /Experience/);
  assert.match(html, /class="tl-item now"[\s\S]*PhD, CSE/);
  assert.equal((html.match(/tl-item now/g) ?? []).length, 1);
  assert.ok(html.includes('Built &lt;things&gt;'));
  assert.equal((html.match(/tl-stage/g) ?? []).length, 2);
});

test('career hides an empty column', () => {
  const html = renderCareer({ education: [{ stage: 'School', degree: 'D', place: 'P', when: 'W' }], experience: [] });
  assert.match(html, /Education/);
  assert.doesNotMatch(html, /Experience/);
});
