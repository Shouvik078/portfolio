// Theme
const root = document.documentElement;
root.dataset.theme = localStorage.theme || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
document.getElementById('theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.theme = root.dataset.theme;
};
document.getElementById('yr').textContent = new Date().getFullYear();

// Typed phrases
const phrases = ['PySpark & Spark SQL', 'AWS Glue & Redshift', 'GCP Dataproc & BigQuery', 'CDC & data quality', 'CI/CD & monitoring'];
const el = document.getElementById('typed');
let pi = 0, ci = 0, del = false;
(function tick() {
  const p = phrases[pi];
  el.textContent = p.slice(0, ci);
  if (!del && ci === p.length) { del = true; return setTimeout(tick, 1400); }
  if (del && ci === 0) { del = false; pi = (pi + 1) % phrases.length; }
  ci += del ? -1 : 1;
  setTimeout(tick, del ? 35 : 70);
})();

// Scroll reveal + counters
const count = n => {
  const to = +n.dataset.to, dec = +(n.dataset.dec || 0), suf = n.dataset.suffix || '';
  const t0 = performance.now();
  const step = t => {
    const k = Math.min((t - t0) / 1200, 1);
    n.textContent = (to * (1 - Math.pow(1 - k, 3))).toFixed(dec) + suf;
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  e.target.querySelectorAll('[data-to]').forEach(count);
  io.unobserve(e.target);
}), { threshold: .15 });
document.querySelectorAll('.reveal').forEach(s => io.observe(s));

// Active nav link
const links = [...document.querySelectorAll('.nav nav a')];
const so = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
}), { rootMargin: '-40% 0px -55% 0px' });
document.querySelectorAll('section[id]').forEach(s => so.observe(s));

// Skills with category filter
const skills = {
  Languages: ['Python', 'SQL', 'PySpark', 'UNIX / Shell'],
  'Big Data': ['Apache Spark', 'Spark SQL', 'Catalyst Optimizer', 'ETL / ELT', 'Performance Tuning'],
  Architecture: ['Medallion', 'Data Lakehouse', 'Data Warehouse', 'Dimensional Modeling', 'Star Schema', 'CDC', 'Data Migration'],
  AWS: ['AWS Glue', 'S3', 'Redshift', 'Lambda', 'Step Functions', 'EC2'],
  GCP: ['Cloud Storage', 'BigQuery', 'Dataproc'],
  'Data & BI': ['MySQL', 'SQL Server', 'Pandas', 'NumPy', 'Power BI', 'Looker Studio'],
  Practices: ['Git / GitHub', 'CI/CD', 'Data Quality', 'Monitoring', 'JIRA', 'Agile']
};
const fb = document.getElementById('skill-filters'), chips = document.getElementById('skill-chips');
const show = cat => {
  fb.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.textContent === cat));
  const list = cat === 'All' ? Object.values(skills).flat() : skills[cat];
  chips.innerHTML = list.map(s => `<span>${s}</span>`).join('');
};
['All', ...Object.keys(skills)].forEach(c => {
  const b = document.createElement('button'); b.textContent = c; b.onclick = () => show(c); fb.append(b);
});
show('All');

// Live GitHub repos
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
fetch('https://api.github.com/users/Shouvik078/repos?per_page=100&sort=pushed')
  .then(r => { if (!r.ok) throw 0; return r.json(); })
  .then(rs => {
    const keep = rs.filter(r => !r.fork && r.name !== 'Shouvik078' && !/^(D1|program|Project|Python-Code|Jupyter-Notebook|DataSet)$/.test(r.name))
      .sort((a, b) => (b.stargazers_count - a.stargazers_count) || (new Date(b.pushed_at) - new Date(a.pushed_at)))
      .slice(0, 9);
    document.getElementById('repos').innerHTML = keep.map(r => `
      <a class="card" href="${esc(r.html_url)}" target="_blank" rel="noopener">
        <h3>${esc(r.name.replace(/[-_]/g, ' '))}</h3>
        <p>${esc(r.description || 'Data analysis project.')}</p>
        <div class="tags">${r.language ? `<span>${esc(r.language)}</span>` : ''}<span>★ ${r.stargazers_count}</span><span>updated ${new Date(r.pushed_at).toLocaleDateString()}</span></div>
      </a>`).join('') || '<p class="muted">No public projects yet.</p>';
  })
  .catch(() => {
    document.getElementById('repos').innerHTML = '<p class="muted">Couldn\'t load GitHub right now — <a href="https://github.com/Shouvik078?tab=repositories" style="color:var(--acc)">see all repositories</a>.</p>';
  });
