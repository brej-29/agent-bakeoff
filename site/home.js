// The specimen: each model's name is set from its own results.
// Letter weight follows the share of hidden checks passed; letter width follows the list-price cost of a run, on a log scale.
import {load, cut, pct, usd, mins, priceText} from './data.js';

const $ = id => document.getElementById(id);
const still = () => window.still ? window.still() : matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const briefs = {A: 'Script explorer', B: 'Festival timeline', C: 'Transit and climate explorer'};
const groupName = {high: 'High price group', mid: 'Mid price group', low: 'Low price group', 'add-on': 'Add-on'};
const groupOrder = ['high', 'mid', 'low', 'add-on'];
const clamp = x => Math.max(0, Math.min(1, x));
const weight = s => Math.round(200 + clamp((s - 0.7) / 0.3) * 700);
const stretch = c => Math.round(62 + clamp(Math.log(c / 0.01) / Math.log(500)) * 63);

const sorts = {
  l3_func: {fn: (a, b) => b.l3_func - a.l3_func, note: 'Most hidden checks passed first.'},
  cost_equiv_usd: {fn: (a, b) => a.cost_equiv_usd - b.cost_equiv_usd, note: 'Cheapest run first, at list price.'},
  wall_seconds: {fn: (a, b) => a.wall_seconds - b.wall_seconds, note: 'Quickest build first.'},
  group: {fn: (a, b) => groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group), note: 'By price group: high, mid and low, then the add-ons.'}
};

const stack = $('stack'), legend = document.querySelector('.legend');
let models = [], shots = null, sortKey = 'l3_func';

function row(m) {
  const li = document.createElement('li');
  li.className = 'row ' + m.arm;
  li.dataset.model = m.model;
  li.style.setProperty('--wg', weight(m.l3_func));
  li.style.setProperty('--wd', stretch(m.cost_equiv_usd) + '%');
  li.innerHTML = `<button type="button" class="spick" aria-haspopup="dialog"><span class="nmc"><span class="nm">${esc(m.name)}</span></span> <span class="rd"><span data-k="l3_func"><b>${pct(m.l3_func)}</b> checks<span class="sr">,</span></span> <span data-k="cost_equiv_usd"><b>${usd(m.cost_equiv_usd)}</b> a run<span class="sr">,</span></span> <span data-k="wall_seconds"><b>${mins(m.wall_seconds)}</b></span> <span data-k="group">${groupName[m.group]}</span></span></button>`;
  li.querySelector(".spick").addEventListener('click', () => open(m));
  return li;
}

function order(animate) {
  const before = new Map([...stack.children].map(li => [li, li.getBoundingClientRect().top]));
  const list = [...models].sort((a, b) => sorts[sortKey].fn(a, b) || a.name.localeCompare(b.name));
  const rows = new Map([...stack.children].map(li => [li.dataset.model, li]));
  stack.append(...list.map(m => rows.get(m.model)));
  [...stack.children].forEach((li, i) => { li.style.setProperty("--k", i); });
  stack.dataset.sort = sortKey;
  $('stacknote').textContent = sorts[sortKey].note + ' This order describes these builds on three apps; it is not a ranking test.';
  if (!animate || still()) return;
  for (const li of stack.children) {
    const dy = before.get(li) - li.getBoundingClientRect().top;
    if (dy) li.animate([{transform: `translateY(${dy}px)`}, {transform: 'none'}], {duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)'});
  }
}

for (const b of document.querySelectorAll('[data-sort]')) b.addEventListener('click', () => {
  for (const o of document.querySelectorAll('[data-sort]')) o.setAttribute('aria-pressed', String(o === b));
  sortKey = b.dataset.sort;
  order(true);
});

// Desktop pointer only: a small proof sheet of the model's three apps follows the pointer.
const peek = $('peek');
let peekFor = null, raf = 0, px = 0, py = 0;
async function index() {
  if (!shots) shots = fetch('wall/index.json').then(r => { if (!r.ok) throw Error('wall'); return r.json(); })
    // Two add-on models share one arm, so their entries are keyed by model.
    .then(list => new Map(list.map(e => [[e.model || e.group, e.arm, e.prompt, e.block].join('/'), e.id])));
  return shots;
}
const shotFor = (map, m, run) => run && run.valid !== false ? map.get([m.model, m.arm, run.prompt, run.block].join('/')) || map.get([m.group, m.arm, run.prompt, run.block].join('/')) : null;
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  stack.addEventListener('pointermove', async e => {
    px = e.clientX; py = e.clientY;
    const li = e.target.closest('.row');
    if (!li) return;
    if (peekFor !== li.dataset.model) {
      peekFor = li.dataset.model;
      const m = models.find(x => x.model === peekFor);
      try {
        const map = await index();
        if (peekFor !== m.model) return;
        peek.innerHTML = 'ABC'.split('').map(p => {
          const run = m.attempts.filter(r => r.prompt === p && r.valid !== false)[0];
          const id = shotFor(map, m, run);
          return id ? `<img src="wall/${id}.webp" alt="" width="320" height="200">` : '';
        }).join('');
        // Models without published screenshots show no proof sheet.
        peek.className = peek.innerHTML ? 'peek on ' + m.arm : 'peek';
      } catch { peek.className = 'peek'; }
    }
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; peek.style.translate = `${px + 28}px ${py - 70}px`; });
  });
  stack.addEventListener('pointerleave', () => { peekFor = null; peek.className = 'peek'; });
}

// The sheet: one model, its numbers and its nine builds.
const sheet = $('sheet');
let big = null;
async function open(m) {
  $('sheet-tool').textContent = m.tool + ' · ' + groupName[m.group];
  const name = $('sheet-name');
  name.textContent = m.name;
  name.className = m.arm;
  name.style.setProperty('--wg', weight(m.l3_func));
  name.style.setProperty('--wd', stretch(m.cost_equiv_usd) + '%');
  const stat = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
  $('sheet-stats').innerHTML = stat('Hidden checks passed', pct(m.l3_func) + (m.l3_zero != null ? ` <small>on graded builds; ${pct(m.l3_zero)} if its ungraded build scored zero</small>` : '')) + stat('Cost per run', usd(m.cost_equiv_usd))
    + stat('Build time', mins(m.wall_seconds)) + stat('Serious accessibility issues per run', cut(m.axe_serious, 2))
    + stat('List price per 1M tokens, in / out', priceText(m)) + stat('Valid builds', m.valid + ' of ' + m.tried);
  $('sheet-note').hidden = !m.note;
  $('sheet-note').textContent = m.note ? m.note + '.' : '';
  $('sheet-links').innerHTML = `<a href="results.html#table">Compare all thirteen in the numbers</a>` + (m.group === 'mid' ? `<a href="judge.html">Try its live builds in the blind test</a>` : '');
  const thumbs = $('sheet-thumbs');
  thumbs.replaceChildren();
  if (!big) { big = document.createElement('img'); big.alt = ''; big.width = 640; big.height = 400; $('sheet-big').prepend(big); }
  big.hidden = true;
  $('sheet-cap').textContent = 'Loading its builds.';
  if (!sheet.open) sheet.showModal();
  let map;
  try { map = await index(); } catch { $('sheet-cap').textContent = 'The build pictures could not load. The numbers above still stand.'; return; }
  const show = (btn, run, id) => {
    for (const o of thumbs.querySelectorAll('button')) o.setAttribute('aria-pressed', String(o === btn));
    big.src = 'wall/' + id + '-l.webp';
    big.hidden = false;
    $('sheet-cap').textContent = briefs[run.prompt] + ', attempt ' + run.block + (m.summary ? '. This app passed ' + pct(m.byPrompt[run.prompt].l3_func) + ' of hidden checks, averaged over three attempts' : (run.l3_func == null ? ': valid but not graded, ' : ': passed ' + pct(run.l3_func) + ' of hidden checks, ') + usd(run.cost_equiv_usd) + ' at list price, ' + mins(run.wall_seconds)) + '. Screenshot of the build as it was left.';
  };
  let first = null;
  for (const p of 'ABC') {
    const label = document.createElement('span');
    label.className = 'tlabel';
    label.textContent = briefs[p];
    thumbs.append(label);
    for (const b of [1, 2, 3]) {
      const run = m.attempts.find(r => r.prompt === p && r.block === b);
      const id = shotFor(map, m, run);
      const btn = document.createElement('button');
      btn.type = 'button';
      if (id) {
        btn.innerHTML = `<img src="wall/${id}.webp" alt="" width="320" height="200" loading="lazy">`;
        btn.setAttribute('aria-label', briefs[p] + ', attempt ' + b + (m.summary ? '' : ', ' + pct(run.l3_func) + ' of checks'));
        btn.setAttribute('aria-pressed', 'false');
        btn.addEventListener('click', () => show(btn, run, id));
        first ??= () => show(btn, run, id);
      } else if (run && run.valid !== false) {
        // A valid build with no published screenshot.
        btn.disabled = true;
        btn.className = 'gone';
        btn.textContent = 'No picture';
        btn.setAttribute('aria-label', briefs[p] + ', attempt ' + b + ', no screenshot published');
      } else {
        btn.disabled = true;
        btn.className = 'gone';
        btn.textContent = 'Excluded';
        btn.setAttribute('aria-label', briefs[p] + ', attempt ' + b + ', excluded before grading');
      }
      thumbs.append(btn);
    }
  }
  if (first) first();
  else $('sheet-cap').textContent = 'No screenshots of these builds are published. The numbers above come from the per-build rows.';
}
$('sheet-close').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });

try {
  ({models} = await load());
  stack.append(...models.map(row));
  order(false);
  // The names start light and narrow, then settle into their results, one after another.
  if (!still()) {
    stack.classList.add('prep');
    await document.fonts.ready;
    // The legend samples set themselves with the names. Their boxes keep their final width so nothing beside them moves.
    for (const aa of legend.querySelectorAll('.aa')) aa.style.width = aa.offsetWidth / parseFloat(getComputedStyle(aa).fontSize) + 'em';
    legend.classList.add('prep');
    void stack.offsetWidth;
    stack.classList.remove('prep');
    legend.classList.remove('prep');
    stack.classList.add('setting');
    legend.classList.add('setting');
    setTimeout(() => { stack.classList.remove('setting'); legend.classList.remove('setting'); }, 2200);
  }
  setMinis();
} catch {
  $('stacknote').innerHTML = 'The list could not load. Reload the page, or see <a href="results.html">every figure on the numbers page</a>.';
}

// Seen once each, when scrolled to: the names in each finding settle into their results, and the brief glyphs come apart into their code points.
function seen(els, go, threshold) {
  if (still() || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); go(e.target); } }, {threshold});
  els.forEach(el => io.observe(el));
}

function setMinis() {
  const minis = [...document.querySelectorAll('.mini')];
  for (const mini of minis) [...mini.children].forEach((span, k) => {
    const m = models.find(x => x.model === span.dataset.m);
    if (!m) return;
    span.className = m.arm;
    span.style.setProperty('--wg', weight(m.l3_func));
    span.style.setProperty('--wd', stretch(m.cost_equiv_usd) + '%');
    span.style.setProperty('--k', k);
  });
  if (still()) return;
  for (const mini of minis) mini.classList.add('prep');
  seen(minis, mini => {
    mini.classList.remove('prep');
    mini.classList.add('setting');
    setTimeout(() => mini.classList.remove('setting'), 1800);
  }, 0.6);
}

const ease = 'cubic-bezier(.16,1,.3,1)';
function split(glyph) {
  if (glyph.getAnimations({subtree: true}).length) return;
  const whole = glyph.querySelector('.whole'), parts = glyph.querySelector('.parts');
  if (!parts) {
    whole.animate([{transform: 'none', easing: ease}, {transform: 'scaleX(-1)', offset: .4}, {transform: 'scaleX(-1)', offset: .6, easing: ease}, {transform: 'none'}], 1600);
    return;
  }
  const mid = whole.offsetWidth / 2;
  whole.animate([{opacity: 1}, {opacity: 0, offset: .08}, {opacity: 0, offset: .86}, {opacity: 1}], {duration: 2600});
  parts.animate([{opacity: 0}, {opacity: 1, offset: .08}, {opacity: 1, offset: .86}, {opacity: 0}], {duration: 2600});
  for (const i of parts.children) {
    const back = `translateX(${mid - i.offsetLeft - i.offsetWidth / 2}px)`;
    i.animate([{transform: back, easing: ease}, {transform: 'none', offset: .3}, {transform: 'none', offset: .72, easing: 'cubic-bezier(.7,0,.84,0)'}, {transform: back}], 2600);
  }
}
const glyphs = [...document.querySelectorAll('.brieflist .glyph')];
seen(glyphs, g => setTimeout(() => split(g), glyphs.indexOf(g) * 220), 0.8);
if (matchMedia('(hover: hover) and (pointer: fine)').matches)
  for (const g of glyphs) g.closest('article').addEventListener('pointerenter', () => { if (!still()) split(g); });
