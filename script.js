const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Theme
const root = document.documentElement;
root.dataset.theme = localStorage.theme || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
$('#theme').onclick = () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; localStorage.theme = root.dataset.theme; };
$('#yr').textContent = new Date().getFullYear();

// Typed phrases
const phrases = [
  'Building Medallion lakehouses (Bronze → Silver → Gold)',
  'PySpark & Spark SQL performance tuning',
  'ETL/ELT pipelines on AWS Glue & GCP Dataproc',
  'Change Data Capture & incremental loads',
  'Star-schema data modeling & marts',
  'Data quality, validation & reconciliation',
  'SQL analytics, window functions & EDA',
  'Power BI dashboards & KPI reporting'
];
let pi = 0, ci = 0, del = false;
(function tick() {
  if (!$('#typed')) return;
  const p = phrases[pi];
  $('#typed').textContent = p.slice(0, ci);
  if (!del && ci === p.length) { del = true; return setTimeout(tick, 1400); }
  if (del && ci === 0) { del = false; pi = (pi + 1) % phrases.length; }
  ci += del ? -1 : 1;
  setTimeout(tick, del ? 35 : 70);
})();

// Reveal + counters
const count = n => {
  const to = +n.dataset.to, dec = +(n.dataset.dec || 0), suf = n.dataset.suffix || '', t0 = performance.now();
  const step = t => { const k = Math.min((t - t0) / 1200, 1); n.textContent = (to * (1 - Math.pow(1 - k, 3))).toFixed(dec) + suf; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
};
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  e.target.querySelectorAll('[data-to]').forEach(count);
  io.unobserve(e.target);
}), { threshold: .1 });
document.querySelectorAll('.reveal').forEach(s => io.observe(s));
const links = [...document.querySelectorAll('.nav nav a')];
const so = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
}), { rootMargin: '-40% 0px -55% 0px' });
document.querySelectorAll('section[id]').forEach(s => so.observe(s));

// Pipeline explorer
const stages = [
  ['Sources', 'PMS systems, APIs, files, legacy AWS stores', 'Fragmented, inconsistent systems are the starting point. I profile them first, then land everything untouched.'],
  ['Bronze', 'Raw ingestion · AWS Glue / S3', 'Append-only raw copy for replay and audit. 1M+ records a day land here.'],
  ['Silver', 'Clean, validate, CDC · PySpark', 'Schema validation, enrichment and Change Data Capture track inserts, updates and cancellations.'],
  ['Gold', 'Star-schema marts · Redshift / BigQuery', 'Facts and dimensions for occupancy, revenue and budget across 140+ properties.'],
  ['Quality & CI/CD', 'Data-quality checks · monitoring · Git', 'Threshold-based fill-rate checks and CI/CD keep production at 99.9% reliability.'],
  ['Insights', 'Power BI · Looker Studio · SQL', 'Executive dashboards and ad-hoc analysis on trusted, modelled data.']
];
const flow = $('#flow');
stages.forEach((s, i) => {
  const b = document.createElement('button');
  b.className = 'stage'; b.innerHTML = `<i>${i + 1}</i>${esc(s[0])}`;
  b.onclick = () => {
    flow.querySelectorAll('.stage').forEach(x => x.classList.remove('on')); b.classList.add('on');
    $('#flow-detail').innerHTML = `<h3>${esc(s[0])}</h3><p class="meta">${esc(s[1])}</p><p>${esc(s[2])}</p>`;
  };
  flow.append(b);
});
flow.firstChild.click();

// Skills
const skills = {
  'Data Engineering': ['PySpark', 'Apache Spark', 'Spark SQL', 'ETL / ELT', 'Medallion', 'CDC', 'Data Lakehouse', 'Data Warehouse', 'Dimensional Modeling', 'Performance Tuning', 'Data Migration', 'Data Quality'],
  Cloud: ['AWS Glue', 'S3', 'Redshift', 'Lambda', 'Step Functions', 'EC2', 'GCP Dataproc', 'BigQuery', 'Cloud Storage'],
  'SQL & Databases': ['Window Functions', 'Joins', 'Subqueries', 'CTEs', 'MySQL', 'PostgreSQL', 'SQL Server'],
  'Analysis & BI': ['Power BI', 'Power Query', 'DAX', 'M Language', 'Looker Studio', 'Superset', 'Excel', 'Google Sheets', 'EDA'],
  Python: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn'],
  Practices: ['Git / GitHub', 'CI/CD', 'Unix', 'JIRA', 'Agile', 'Presentation', 'Problem-solving']
};
const sf = $('#skill-filters'), chips = $('#skill-chips');
const showSkills = cat => {
  sf.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.textContent === cat));
  chips.innerHTML = (cat === 'All' ? Object.values(skills).flat() : skills[cat]).map(s => `<span>${esc(s)}</span>`).join('');
};
['All', ...Object.keys(skills)].forEach(c => { const b = document.createElement('button'); b.textContent = c; b.onclick = () => showSkills(c); sf.append(b); });
showSkills('All');

// Projects (data/projects.json)
let projects = [], cat = 'All', q = '';
const grid = $('#proj-grid');
const render = () => {
  const list = projects.filter(p => (cat === 'All' || p.category === cat) &&
    (!q || JSON.stringify([p.title, p.summary, p.tags, p.category]).toLowerCase().includes(q)));
  $('#count').textContent = `${list.length} shown`;
  grid.innerHTML = list.map(p => `
    <article class="card click" tabindex="0" data-id="${esc(p.id)}">
      ${p.images ? `<img class="thumb" loading="lazy" src="${esc(p.images[0])}" alt="${esc(p.title)} preview">` : ''}
      <span class="kind">${esc(p.category)}</span>
      <h3>${esc(p.title)}</h3><p class="meta">${esc(p.org)}</p>
      <p>${esc(p.summary)}</p>
      ${p.metrics ? `<div class="mini">${p.metrics.map(m => `<span><b>${esc(m[0])}</b> ${esc(m[1])}</span>`).join('')}</div>` : ''}
      <div class="tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
    </article>`).join('') || '<p class="muted">No match.</p>';
};
const open = p => {
  const imgs = p.images || [];
  $('#m-body').innerHTML = `
    <span class="kind">${esc(p.category)}</span><h2 id="m-title">${esc(p.title)}</h2><p class="meta">${esc(p.org)}</p>
    <p>${esc(p.summary)}</p>
    <ul>${(p.details || []).map(d => `<li>${esc(d)}</li>`).join('')}</ul>
    ${p.embed ? `<div class="embed"><iframe title="${esc(p.title)} live report" src="${esc(p.embed)}" allowfullscreen loading="lazy"></iframe></div>` : ''}
    ${imgs.length ? `<div class="gal">${imgs.map((s, i) => `<figure><img loading="lazy" src="${esc(s)}" alt="${esc((p.captions || [])[i] || p.title)}"><figcaption>${esc((p.captions || [])[i] || '')}</figcaption></figure>`).join('')}</div>` : ''}
    <div class="tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
    <div class="cta">
      ${p.repo ? `<a class="btn small" href="${esc(p.repo)}" target="_blank" rel="noopener">View code</a>` : ''}
      ${p.pbix ? `<a class="btn small ghost" href="${esc(p.pbix)}" target="_blank" rel="noopener">Download .pbix</a>` : ''}
    </div>`;
  $('#modal').hidden = false; document.body.style.overflow = 'hidden';
};
const close = () => { $('#modal').hidden = true; document.body.style.overflow = ''; $('#m-body').innerHTML = ''; };
$('#m-close').onclick = close;
$('#modal').onclick = e => { if (e.target.id === 'modal') close(); };
addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
grid.addEventListener('click', e => { const c = e.target.closest('.card'); if (c) open(projects.find(p => p.id === c.dataset.id)); });
grid.addEventListener('keydown', e => { if (e.key === 'Enter') e.target.click?.(); });
$('#search').oninput = e => { q = e.target.value.trim().toLowerCase(); render(); };

fetch('data/projects.json').then(r => r.json()).then(d => {
  projects = d;
  const pf = $('#proj-filters');
  ['All', ...new Set(d.map(p => p.category))].forEach(c => {
    const b = document.createElement('button'); b.textContent = c; b.className = c === 'All' ? 'on' : '';
    b.onclick = () => { cat = c; pf.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); render(); };
    pf.append(b);
  });
  render();
}).catch(() => { grid.innerHTML = '<p class="muted">Couldn\'t load projects. <a href="https://github.com/Shouvik078?tab=repositories" style="color:var(--acc)">See GitHub</a>.</p>'; });

// Scroll progress + guided tour (like a slide counter)
const order = ['home', 'impact', 'experience', 'education', 'pipeline', 'projects', 'skills', 'contact'].filter(id => document.getElementById(id));
let cur = 0;
const tourEl = $('#tour');
const upd = () => {
  const h = document.documentElement;
  $('#progress').style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
  const mid = innerHeight * .4;
  order.forEach((id, i) => { if (document.getElementById(id).getBoundingClientRect().top <= mid) cur = i; });
  tourEl.textContent = String(cur + 1).padStart(2, '0') + ' / ' + String(order.length).padStart(2, '0');
  $('#next').lastChild.textContent = cur === order.length - 1 ? ' Top ↑' : ' Next ↓';
};
addEventListener('scroll', upd, { passive: true }); upd();
$('#next').onclick = () => document.getElementById(order[cur === order.length - 1 ? 0 : cur + 1]).scrollIntoView({ behavior: 'smooth' });
