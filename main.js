import { SITE } from './data.js';
import {
  escapeHtml, renderCareer, renderPublications, renderProjects, renderList,
} from './render.js';
import { startSpectrogram } from './spectro.js';

const $ = (id) => document.getElementById(id);
const p = SITE.profile;
const isSet = (v) => Boolean(v);

{
  const parts = p.name.split(' ');
  const last = parts.pop();
  $('name').innerHTML = `${escapeHtml(parts.join(' '))} <em>${escapeHtml(last)}</em>`;
}
$('title').textContent = p.title;
$('affiliation').textContent = p.affiliation;
$('tagline').textContent = p.tagline;
$('photo').src = p.photo;
$('year').textContent = new Date().getFullYear();

const IPA_WORDS = ['ˈtɛkst tə ˈspiːtʃ', 'ˈprɒzədi', 'ˈfəʊniːm', 'ˈvəʊkəʊdə', 'mɛl ˈspɛktrəɡræm', 'ɪkˈsprɛsɪv', 'ˈsɪnθəsɪs', 'ˈvɔɪs'];
const strip = IPA_WORDS.map((w) => `<span>/${w}/</span><i>✦</i>`).join('');
document.querySelector('.ticker-track').innerHTML = strip + strip;

$('bio').textContent = p.bio;

const ICONS = {
  email: '<path d="M3 6h18v12H3z"/><path d="m3 7 9 6 9-6"/>',
  linkedin: '<path d="M4 9h3v11H4zM5.5 4a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4zM10 9h3v1.6c.5-.9 1.7-1.8 3.4-1.8 3 0 3.6 2 3.6 4.6V20h-3v-5.7c0-1.4 0-3-1.9-3s-2.1 1.4-2.1 2.9V20h-3z"/>',
  scholar: '<path d="M12 3 1 9l11 6 9-4.9V17h2V9z"/><path d="M5 13.2V17c0 1.7 3.1 3 7 3s7-1.3 7-3v-3.8l-7 3.8z"/>',
  github: '<path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 2.9.8.1-.7.4-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7 3.6 3.6 0 0 1 .1-2.7s.8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .4 1 .2 2 .1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/>',
  cv: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h8"/>',
};
const LABELS = { email: 'Email', linkedin: 'LinkedIn', scholar: 'Scholar', github: 'GitHub', cv: 'CV' };

function linkButtons() {
  const all = { email: isSet(p.email) ? `mailto:${p.email}` : '', ...p.links };
  return Object.entries(all)
    .filter(([k, v]) => ICONS[k] && isSet(v))
    .map(
      ([k, v]) => `<a class="link-btn" href="${escapeHtml(v)}" ${k === 'email' ? '' : 'target="_blank" rel="noopener"'}>
        <svg class="ic-${k}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg><span>${LABELS[k]}</span></a>`,
    )
    .join('');
}
$('links').innerHTML = linkButtons();
$('footer-links').innerHTML = linkButtons();

const sections = [
  ['career', 'Career', renderCareer(SITE.career)],
  ['publications', 'Publications', renderPublications(SITE.publications)],
  ['projects', 'Projects', renderProjects(SITE.projects)],
  ['teaching', 'Teaching', renderList('teaching', 'Teaching', SITE.teaching)],
  ['talks', 'Talks', renderList('talks', 'Talks', SITE.talks)],
].filter(([, , html]) => html);

$('content').innerHTML = sections.map(([, , html]) => html).join('');
$('nav-links').innerHTML =
  sections.map(([id, title]) => `<li><a href="#${id}">${title}</a></li>`).join('') +
  '<li><a href="#contact">Contact</a></li>';

$('theme-toggle').addEventListener('click', () => {
  const root = document.documentElement;
  const dark = root.dataset.theme
    ? root.dataset.theme === 'dark'
    : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
});

const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))),
  { threshold: 0.12 },
);
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

startSpectrogram($('wave'));

addEventListener('pointermove', (e) => {
  document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
  document.documentElement.style.setProperty('--my', `${e.clientY}px`);
  const card = e.target.closest?.('.card, .tl-item, .pub');
  if (card) {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--cx', `${e.clientX - r.left}px`);
    card.style.setProperty('--cy', `${e.clientY - r.top}px`);
  }
}, { passive: true });
