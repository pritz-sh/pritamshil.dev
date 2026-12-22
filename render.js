export function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const IPA = {
  career: '/kəˈrɪə/',
  publications: '/ˌpʌblɪˈkeɪʃənz/',
  projects: '/ˈprɒdʒekts/',
  teaching: '/ˈtiːtʃɪŋ/',
  talks: '/tɔːks/',
};

function section(id, title, inner) {
  return `<section id="${id}" class="section reveal">
  <header class="section-head"><h2>${escapeHtml(title)}</h2><span class="ipa">${IPA[id] ?? ''}</span></header>
  ${inner}
</section>`;
}

const link = (href, label) =>
  href ? `<a class="chip-link" href="${escapeHtml(href)}" target="_blank" rel="noopener">${label}</a>` : '';

function timeline(heading, items, line) {
  if (!items?.length) return '';
  const rows = items
    .map(
      (it) => {
        const tag = it.current ? 'Now' : it.stage;
        return `<li class="tl-item${it.current ? ' now' : ''}">
      <p class="tl-meta">${tag ? `<span class="tl-stage">${escapeHtml(tag)}</span>` : '<span></span>'}<time>${escapeHtml(it.when)}</time></p>
      ${line(it)}
    </li>`;
      },
    )
    .join('');
  return `<div class="tl-col"><h3 class="tl-head">${escapeHtml(heading)}</h3><ol class="tl">${rows}</ol></div>`;
}

export function renderCareer(career) {
  const edu = timeline('Education', career?.education, (e) =>
    `<p class="tl-title">${escapeHtml(e.degree)}</p><p class="tl-place">${escapeHtml(e.place)}</p>${
      e.note ? `<p class="tl-desc">${escapeHtml(e.note)}</p>` : ''}`);
  const exp = timeline('Experience', career?.experience, (x) =>
    `<p class="tl-title">${escapeHtml(x.role)}</p><p class="tl-place">${escapeHtml(x.org)}</p>${
      x.desc ? `<p class="tl-desc">${escapeHtml(x.desc)}</p>` : ''}`);
  if (!edu && !exp) return '';
  return section('career', 'Career', `<div class="career">${edu}${exp}</div>`);
}

export function renderPublications(pubs) {
  if (!pubs?.length) return '';
  const byYear = new Map();
  [...pubs]
    .sort((a, b) => b.year - a.year)
    .forEach((p) => byYear.set(p.year, [...(byYear.get(p.year) ?? []), p]));
  const groups = [...byYear]
    .map(
      ([year, list]) => `<div class="pub-year"><h3>${escapeHtml(year)}</h3><ol class="pubs">${list
        .map(
          (p) => `<li class="pub">
      <p class="pub-title">${escapeHtml(p.title)}</p>
      <p class="pub-authors">${escapeHtml(p.authors).replace(
        /Pritam Shil/g,
        '<strong>Pritam Shil</strong>',
      )}</p>
      <p class="pub-venue">${escapeHtml(p.venue)}</p>
      <p class="pub-links">${link(p.pdf, 'PDF')}${link(p.code, 'Code')}${link(p.bibtex, 'BibTeX')}</p>
    </li>`,
        )
        .join('')}</ol></div>`,
    )
    .join('');
  return section('publications', 'Publications', groups);
}

export function renderProjects(items) {
  if (!items?.length) return '';
  const cards = items
    .map(
      (p) => `<article class="card">
    <h3>${escapeHtml(p.title)}</h3>
    <p>${escapeHtml(p.desc)}</p>
    ${link(p.link, 'View →')}
  </article>`,
    )
    .join('');
  return section('projects', 'Projects', `<div class="cards">${cards}</div>`);
}

export function renderList(id, title, items) {
  if (!items?.length) return '';
  const rows = items
    .map((n) => `<li><time>${escapeHtml(n.when)}</time><span>${escapeHtml(n.what)}</span></li>`)
    .join('');
  return section(id, title, `<ul class="news">${rows}</ul>`);
}
