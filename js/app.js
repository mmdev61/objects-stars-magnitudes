(function () {
'use strict';
/* =====================================================================
   The Universe – Objects, Stars & Magnitude  (web edition)
   ===================================================================== */
const DATA = window.UNIVERSE;
const COLORS = ['#ff6bd6', '#8a7bff', '#3dd9a4', '#ffb84d', '#ff7a59', '#ffd34d', '#ff5c8a', '#5cc8ff', '#a78bff', '#36e0ff', '#4de3a2', '#ff9f43'];
const DESC = [
  'From the Planck length to atomic nuclei – the smallest things physics can describe.',
  'The building blocks of matter, measured in picometres.',
  'Molecules, viruses and living cells – the machinery of life.',
  'From an ant to the tallest trees – living things, large and small.',
  'Towers, mountains and trenches – landmarks of Earth and other worlds.',
  'Moons, planets and stars compared by diameter – from tiny moons to supergiants.',
  'Glowing clouds and remnants where stars are born and where they die.',
  'Islands of billions of stars, from dwarfs to the largest known spirals.',
  'Groups, superclusters, voids and walls – the great structures of the cosmic web.',
  'The observable universe, the Hubble sphere – and what may lie beyond.',
  'How far away are the Moon, the planets, the stars and the galaxies?',
  'Fact cards for the planets, moons and stars.'
];
const C_LIGHT = 299792458;
const LY = 9.4607304725808e15;
const HUMAN = 1.7, EARTH = 1.2742e7, SUN = 1.3927e9;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const view = $('#view');

/* ---------- index ---------- */
const ALL = [];
DATA.forEach(cat => cat.items.forEach((it, idx) => { it.cat = cat.id; it.idx = idx; it.cc = COLORS[cat.id]; it.lg = it.m ? Math.log10(it.m) : null; ALL.push(it); }));
const SIZED = ALL.filter(i => i.m && i.cat < 10);
const byKey = (cat, key) => DATA[cat] && DATA[cat].items.find(i => i.k === key);
const findName = (cat, name) => DATA[cat].items.find(i => i.n === name);
const LG_MIN = Math.floor(Math.min(...SIZED.map(i => i.lg)));   // -35
const LG_MAX = Math.ceil(Math.max(...SIZED.map(i => i.lg)));    //  27
const thumb = it => `img/thumb/${it.i}.webp`;
const full = it => `img/full/${it.i}.webp`;
const itemHash = it => `#/explore/${it.cat}/${encodeURIComponent(it.k)}`;

/* ---------- storage (safe) ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('universe.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('universe.' + k, JSON.stringify(v)); } catch (e) { } }
};
let favs = new Set(store.get('fav', []));
const favId = it => it.cat + ':' + it.k;
function toggleFav(it) { const id = favId(it); favs.has(id) ? favs.delete(id) : favs.add(id); store.set('fav', [...favs]); return favs.has(id); }

/* ---------- number formatting ---------- */
const SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const sup = n => String(n).split('').map(c => SUP[c] || c).join('');
function sci(x, d) {
  if (!x) return '0';
  const [a, b] = x.toExponential(d == null ? 3 : d).split('e');
  return `${a.replace(/\.?0+$/, '')} × 10${sup(parseInt(b, 10))}`;
}
function fmtRatio(r) {
  if (!isFinite(r)) return '—';
  if (r >= 1e9 || r < 1e-4) return sci(r, 2);
  if (r >= 1000) return Math.round(r).toLocaleString('en-US');
  if (r >= 100) return r.toFixed(0);
  if (r >= 10) return r.toFixed(1);
  if (r >= 1) return r.toFixed(2);
  return r.toPrecision(2);
}
function fmtDur(s) {
  if (!isFinite(s)) return '—';
  const Y = 31557600;
  if (s < 1e-3) return sci(s, 2) + ' s';
  if (s < 1) return (s * 1000).toFixed(s < .01 ? 2 : 1) + ' milliseconds';
  if (s < 60) return s.toFixed(s < 10 ? 2 : 1) + ' seconds';
  if (s < 3600) return (s / 60).toFixed(1) + ' minutes';
  if (s < 86400) return (s / 3600).toFixed(1) + ' hours';
  if (s < Y) return (s / 86400).toFixed(1) + ' days';
  const y = s / Y;
  if (y < 1000) return y.toFixed(y < 10 ? 2 : 1) + ' years';
  if (y < 1e6) return (y / 1e3).toFixed(1) + ' thousand years';
  if (y < 1e9) return (y / 1e6).toFixed(1) + ' million years';
  if (y < 1e12) return (y / 1e9).toFixed(1) + ' billion years';
  return sci(y, 2) + ' years';
}
function fmtLen(m) {   // friendly length
  const L = [[LY, 'light-years'], [1.495978707e11, 'AU'], [1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm'], [1e-12, 'pm'], [1e-15, 'fm']];
  for (const [f, n] of L) if (m >= f * .999) return (m / f >= 1e6 ? sci(m / f, 2) : +(m / f).toPrecision(4)).toLocaleString('en-US') + ' ' + n;
  return sci(m, 3) + ' m';
}
const SCALES = [[-35, 'Planck scale'], [-24, 'Sub-nuclear'], [-15, 'Nuclear'], [-10.3, 'Atomic'], [-7.5, 'Molecular & viral'], [-4.5, 'Cellular'], [-2, 'Tiny creatures'], [-0.3, 'Human scale'], [2.3, 'Landmarks & mountains'], [6.5, 'Planetary'], [8.6, 'Stellar'], [11.5, 'Giant stars & Solar System'], [14.5, 'Interstellar'], [16.7, 'Nebulae'], [19.5, 'Galactic'], [22.5, 'Intergalactic'], [24.7, 'Cosmic web'], [26.4, 'Observable Universe']];
const scaleName = lg => { let n = SCALES[0][1]; for (const [v, s] of SCALES) if (lg >= v) n = s; return n; };

/* ---------- toast ---------- */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200); }
function copy(text, msg) {
  const done = () => toast(msg || 'Copied!');
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
  else fallbackCopy(text, done);
}
function fallbackCopy(text, cb) { const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) { } ta.remove(); cb(); }

/* =====================================================================
   Starfield background
   ===================================================================== */
(function stars() {
  const cv = $('#stars'), cx = cv.getContext('2d');
  let W, H, S = [], shoot = null, mx = 0, my = 0;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
    const n = Math.round(innerWidth * innerHeight / 5500);
    S = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.3 + .3) * dpr, z: Math.random() * .9 + .1, p: Math.random() * 6.28, sp: Math.random() * 1.5 + .4, c: ['#ffffff', '#cfe0ff', '#ffe6c8', '#ffc8f0', '#c8f7ff'][Math.floor(Math.random() * 5)] }));
  }
  addEventListener('resize', resize); resize();
  addEventListener('pointermove', e => { mx = (e.clientX / innerWidth - .5); my = (e.clientY / innerHeight - .5); }, { passive: true });
  let t0 = 0;
  function frame(t) {
    cx.clearRect(0, 0, W, H);
    for (const s of S) {
      const a = .45 + .55 * Math.sin(t / 1000 * s.sp + s.p);
      cx.globalAlpha = a * (.4 + s.z * .6); cx.fillStyle = s.c;
      const x = (s.x + mx * 30 * s.z * (W / 1000) + W) % W, y = (s.y + my * 30 * s.z * (W / 1000) + (reduce ? 0 : t * .004 * s.z) + H) % H;
      cx.beginPath(); cx.arc(x, y, s.r, 0, 6.283); cx.fill();
    }
    if (!reduce) {
      if (!shoot && Math.random() < .004) shoot = { x: Math.random() * W, y: Math.random() * H * .4, vx: 14 + Math.random() * 10, vy: 6 + Math.random() * 5, l: 0 };
      if (shoot) {
        const g = cx.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * 8, shoot.y - shoot.vy * 8);
        g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        cx.globalAlpha = 1; cx.strokeStyle = g; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(shoot.x, shoot.y); cx.lineTo(shoot.x - shoot.vx * 8, shoot.y - shoot.vy * 8); cx.stroke();
        shoot.x += shoot.vx; shoot.y += shoot.vy; if (++shoot.l > 70) shoot = null;
      }
      requestAnimationFrame(frame);
    }
  }
  reduce ? frame(0) : requestAnimationFrame(frame);
})();

/* =====================================================================
   Router
   ===================================================================== */
let cleanup = null;
const state = { cat: 'all', q: '', sort: 'app', mode: 'grid', fav: false };
let currentList = [];

function parseHash() {
  const h = location.hash.replace(/^#\/?/, '');
  const [path, query] = h.split('?');
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  const q = {}; (query || '').split('&').forEach(p => { if (p) { const [k, v] = p.split('='); q[k] = decodeURIComponent(v || ''); } });
  return { name: parts[0] || 'home', a: parts[1], b: parts[2], q };
}
function route() {
  if (cleanup) { try { cleanup(); } catch (e) { } cleanup = null; }
  const r = parseHash();
  closeModal(true);
  $$('#links a').forEach(a => a.classList.toggle('on', a.dataset.r === r.name));
  $('#links').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false');
  const pages = { home, explore, journey, compare, convert, video, quiz, about };
  (pages[r.name] || home)(r);
  if (!(r.name === 'explore' && r.b)) { window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' }); }
  document.title = 'The Universe – Objects, Stars & Magnitude';
}
addEventListener('hashchange', route);

/* =====================================================================
   HOME
   ===================================================================== */
function range(cat) {
  const s = DATA[cat].items.filter(i => i.m).sort((a, b) => a.m - b.m);
  return s.length ? `${s[0].s} → ${s[s.length - 1].s}` : '';
}
function home() {
  const total = ALL.filter(i => i.cat < 12).length;
  const lo = SIZED.reduce((a, b) => a.m < b.m ? a : b), hi = SIZED.reduce((a, b) => a.m > b.m ? a : b);
  const orders = Math.round(hi.lg - lo.lg);
  // marquee picks: spread through categories 0..9
  const pick = [];
  DATA.slice(0, 10).forEach(c => { const n = c.items.length, step = Math.max(1, Math.floor(n / 3)); for (let i = 1; i < n && pick.length < 40; i += step) if (pick.filter(p => p.cat === c.id).length < 3) pick.push(c.items[i]); });
  const mq = pick.concat(pick).map(it => `<a href="${itemHash(it)}" tabindex="-1"><img loading="lazy" src="${thumb(it)}" alt="${esc(it.n)}"><span>${esc(it.n)}</span></a>`).join('');
  view.innerHTML = `
  <section class="hero wrap">
    <span class="eyebrow">Size of everything · interactive</span>
    <h1>From the <span class="grad">Planck length</span> to the whole <span class="grad">Universe</span></h1>
    <p class="lead">Compare ${SIZED.length} objects side by side – particles, atoms, cells, creatures, landmarks, moons, stars, nebulae, galaxies and the largest structures in the cosmos.</p>
    <div class="cta"><a class="btn primary" href="#/explore/all">🔭 Start exploring</a><a class="btn ghost" href="#/journey">🚀 Scale journey</a><a class="btn ghost" href="#/convert">📏 Unit converter</a></div>
    <div class="stats">
      <div class="stat"><b data-count="${total}">0</b><span>objects &amp; fact cards</span></div>
      <div class="stat"><b data-count="${orders}">0</b><span>orders of magnitude</span></div>
      <div class="stat"><b data-count="12">0</b><span>collections</span></div>
      <div class="stat"><b data-count="22">0</b><span>units in the converter</span></div>
    </div>
  </section>
  <div class="marquee" aria-hidden="true"><div class="marquee-in">${mq}</div></div>
  <section class="wrap section">
    <div class="sec-title"><h2>Pick a <span class="grad">collection</span></h2><p>Each collection lists objects in order of size, with comparison pictures just like the app.</p></div>
    <div class="cats">${DATA.map(c => `
      <a class="cat" href="#/explore/${c.id}" style="--cc:${COLORS[c.id]}">
        <img src="img/icons/${c.id}.png" alt="" loading="lazy">
        <h3>${esc(c.name)}</h3>
        <div class="meta">${c.items.length} ${c.id === 11 ? 'fact cards' : 'items'} · ${esc(DESC[c.id].split(' – ')[0].replace(/\.$/, ''))}</div>
        <div class="range">${esc(range(c.id))}</div>
      </a>`).join('')}</div>
  </section>
  <section class="wrap section">
    <div class="extreme">
      <div class="e"><span>Smallest</span><b>${esc(lo.n)}</b><span>${esc(lo.s)}</span></div>
      <div class="mid"><span class="grad">${orders}</span><small>orders of magnitude apart</small></div>
      <div class="e"><span>Largest</span><b>${esc(hi.n)}</b><span>${esc(hi.s)}</span></div>
    </div>
  </section>
  <section class="wrap section">
    <div class="sec-title"><h2>More ways to <span class="grad">discover</span></h2><p>New in the web edition – plus the converter and cosmic video from the app.</p></div>
    <div class="tiles">
      <a class="tile" href="#/journey" style="--a:#ff7ad9;--b:#8a7bff"><div class="ico">🚀</div><h3>Scale Journey</h3><p>Slide or auto-play through 62 powers of ten and see every object at that scale on one cosmic map.</p></a>
      <a class="tile" href="#/compare" style="--a:#36e0ff;--b:#3dd9a4"><div class="ico">⚖️</div><h3>Compare Anything</h3><p>Pick any two objects: how many times bigger, how many fit across, how long light needs to cross.</p></a>
      <a class="tile" href="#/convert" style="--a:#ffb84d;--b:#ff7a59"><div class="ico">📏</div><h3>Unit Converter</h3><p>From Planck lengths to parsecs – the app's converter, now live as you type.</p></a>
      <a class="tile" href="#/video" style="--a:#8a7bff;--b:#5cc8ff"><div class="ico">🎬</div><h3>Cosmic Video</h3><p>Watch the cosmic journey video from the app right in your browser.</p></a>
      <a class="tile" href="#/quiz" style="--a:#ffd34d;--b:#ff5c8a"><div class="ico">🎯</div><h3>Bigger or Smaller?</h3><p>A fast streak game that tests your feeling for the scale of the universe.</p></a>
      <a class="tile" href="#/explore/all" style="--a:#4de3a2;--b:#36e0ff"><div class="ico">❤️</div><h3>Favorites &amp; Search</h3><p>Search everything with “/”, save favourites, zoom, pan and rotate every picture.</p></a>
    </div>
  </section>`;
  // count-up
  $$('[data-count]').forEach(el => {
    const to = +el.dataset.count, t0 = performance.now();
    (function step(t) { const p = clamp((t - t0) / 1100, 0, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(t0);
  });
}

/* =====================================================================
   EXPLORE
   ===================================================================== */
function filtered() {
  let list = state.cat === 'all' ? ALL.slice() : DATA[state.cat].items.slice();
  if (state.fav) list = list.filter(i => favs.has(favId(i)));
  const q = state.q.trim().toLowerCase();
  if (q) list = list.filter(i => (i.n + ' ' + i.s).toLowerCase().includes(q));
  if (state.sort === 'asc') list.sort((a, b) => (a.m ?? Infinity) - (b.m ?? Infinity));
  if (state.sort === 'desc') list.sort((a, b) => (b.m ?? -1) - (a.m ?? -1));
  if (state.sort === 'az') list.sort((a, b) => a.n.localeCompare(b.n));
  return list;
}
function cardHTML(it) {
  return `<div class="card" role="button" tabindex="0" data-cat="${it.cat}" data-key="${esc(it.k)}" style="--cc:${it.cc}" aria-label="${esc(it.n)} ${esc(it.s)}">
    <div class="pic"><img loading="lazy" decoding="async" src="${thumb(it)}" alt="${esc(it.n)} size comparison"></div>
    <div class="info"><div class="no">${esc(it.no)} · ${esc(DATA[it.cat].name.toUpperCase())}</div><h4>${esc(it.n)}</h4><div class="sz">${esc(it.s || (it.cat === 10 ? 'Distance from Earth' : it.cat === 11 ? 'Fact card' : 'Size unconfirmed'))}</div></div>
    <button class="fav ${favs.has(favId(it)) ? 'on' : ''}" aria-label="Favorite" title="Favorite">${favs.has(favId(it)) ? '♥' : '♡'}</button></div>`;
}
function explore(r) {
  const catArg = r.a;
  if (catArg !== undefined) state.cat = catArg === 'all' ? 'all' : (DATA[+catArg] ? +catArg : 'all');
  const cc = state.cat === 'all' ? '#8a7bff' : COLORS[state.cat];
  view.innerHTML = `
  <div class="wrap">
    <div class="toolbar">
      <div class="chips" id="chips">
        <span class="chip ${state.cat === 'all' && !state.fav ? 'on' : ''}" data-cat="all">✨ All (${ALL.length})</span>
        ${DATA.map(c => `<span class="chip ${state.cat === c.id && !state.fav ? 'on' : ''}" data-cat="${c.id}" style="--cc:${COLORS[c.id]}"><img src="img/icons/${c.id}.png" alt="">${esc(c.name)} <small>${c.items.length}</small></span>`).join('')}
        <span class="chip ${state.fav ? 'on' : ''}" id="favChip" style="--cc:#ff3d7f">♥ Favorites (<span id="favN">${favs.size}</span>)</span>
      </div>
      <div class="row">
        <input class="input" id="q" type="search" placeholder="Filter this list…" value="${esc(state.q)}" style="flex:1;min-width:160px" aria-label="Filter">
        <select class="select" id="sort" aria-label="Sort"><option value="app">Order: as in app</option><option value="asc">Smallest first</option><option value="desc">Largest first</option><option value="az">A → Z</option></select>
        <button class="btn ghost small" id="modeBtn" title="Toggle view">${state.mode === 'grid' ? '☰ List' : '▦ Grid'}</button>
        <span class="muted" id="count"></span>
      </div>
    </div>
    ${state.cat !== 'all' ? `<div class="cathead" style="--cc:${cc}"><img src="img/icons/${state.cat}.png" alt=""><div><h2>${esc(DATA[state.cat].name)}</h2><p>${esc(DESC[state.cat])}</p><p class="muted" style="font-size:13.5px">${esc(range(state.cat))}</p></div></div>` : ''}
    <div class="grid ${state.mode === 'list' ? 'list' : ''}" id="grid"></div>
    <div style="height:30px"></div>
  </div>`;
  $('#sort').value = state.sort;
  const grid = $('#grid');
  function draw() {
    currentList = filtered();
    $('#count').textContent = currentList.length + ' shown';
    grid.innerHTML = currentList.length ? currentList.map(cardHTML).join('') : `<div class="empty" style="grid-column:1/-1">${state.fav ? 'No favourites yet – tap the ♡ on any card.' : 'No matches. Try another search.'}</div>`;
  }
  draw();
  $('#chips').addEventListener('click', e => {
    const c = e.target.closest('.chip'); if (!c) return;
    if (c.id === 'favChip') { state.fav = !state.fav; explore({ a: String(state.cat), q: {} }); return; }
    state.fav = false; location.hash = '#/explore/' + c.dataset.cat;
  });
  $('#q').addEventListener('input', e => { state.q = e.target.value; draw(); });
  $('#sort').addEventListener('change', e => { state.sort = e.target.value; draw(); });
  $('#modeBtn').addEventListener('click', e => { state.mode = state.mode === 'grid' ? 'list' : 'grid'; grid.classList.toggle('list', state.mode === 'list'); e.target.textContent = state.mode === 'grid' ? '☰ List' : '▦ Grid'; });
  grid.addEventListener('click', e => {
    const card = e.target.closest('.card'); if (!card) return;
    const it = byKey(+card.dataset.cat, card.dataset.key);
    if (e.target.closest('.fav')) { const on = toggleFav(it); const b = e.target.closest('.fav'); b.classList.toggle('on', on); b.textContent = on ? '♥' : '♡'; $('#favN').textContent = favs.size; if (state.fav && !on) draw(); return; }
    location.hash = itemHash(it);
  });
  grid.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('card')) { e.preventDefault(); e.target.click(); } });
  if (r.b) openItem(byKey(+r.a, r.b));
}

/* =====================================================================
   ITEM MODAL (zoom / pan / rotate viewer)
   ===================================================================== */
let modalItem = null;
function rulerSVG(lg, color) {
  const w = 1000, h = 78, x = v => 20 + (v - LG_MIN) / (LG_MAX - LG_MIN) * (w - 40);
  const marks = [[-35, 'Planck'], [-15, 'nucleus'], [-10, 'atom'], [-6, 'cell'], [0, 'human'], [7, 'Earth'], [9, 'Sun'], [16, 'light-year'], [21, 'galaxy'], [26, 'universe']];
  let s = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Position on a logarithmic scale"><defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#ff7ad9"/><stop offset=".5" stop-color="#8a7bff"/><stop offset="1" stop-color="#36e0ff"/></linearGradient></defs>
  <rect x="20" y="30" width="${w - 40}" height="8" rx="4" fill="url(#rg)" opacity=".55"/>`;
  for (let v = -35; v <= 27; v += 5) s += `<line x1="${x(v)}" x2="${x(v)}" y1="26" y2="42" stroke="#ffffff55"/>`;
  marks.forEach(([v, n], i) => { s += `<text x="${x(v)}" y="${i % 2 ? 66 : 58}" fill="#a3abd6" font-size="15" text-anchor="middle">${n}</text>`; });
  s += `<line x1="${x(lg)}" x2="${x(lg)}" y1="6" y2="42" stroke="${color}" stroke-width="3"/><circle cx="${x(lg)}" cy="34" r="12" fill="${color}" stroke="#fff" stroke-width="3"/>`;
  return s + '</svg>';
}
function openItem(it) {
  if (!it) return;
  modalItem = it;
  const list = (currentList.length && currentList.includes(it)) ? currentList : DATA[it.cat].items;
  const pos = list.indexOf(it);
  const prev = list[(pos - 1 + list.length) % list.length], next = list[(pos + 1) % list.length];
  const sorted = DATA[it.cat].items.filter(i => i.m).sort((a, b) => a.m - b.m);
  const si = sorted.indexOf(it), smaller = si > 0 ? sorted[si - 1] : null, larger = si >= 0 && si < sorted.length - 1 ? sorted[si + 1] : null;
  let facts = '';
  if (it.m) {
    const walk = it.m / (5000 / 3600), jet = it.m / (900000 / 3600), voy = it.m / 16900, light = it.m / C_LIGHT;
    facts = `<div class="bigsize">${esc(it.s)}</div><div class="sci">${sci(it.m)} metres · ${fmtLen(it.m)}</div>
    <div class="ruler">${rulerSVG(it.lg, it.cc)}</div><div class="muted" style="font-size:13px;text-align:center">Position on a logarithmic scale of 62 powers of ten · <b style="color:${it.cc}">${scaleName(it.lg)}</b></div>
    <div class="facts">
      <div class="fact"><span>Compared with a human (1.7 m)</span><b>${fmtRatio(it.m / HUMAN)}×</b></div>
      <div class="fact"><span>Compared with Earth's diameter</span><b>${fmtRatio(it.m / EARTH)}×</b></div>
      <div class="fact"><span>Compared with the Sun's diameter</span><b>${fmtRatio(it.m / SUN)}×</b></div>
      <div class="fact"><span>Light needs to cross it</span><b>${fmtDur(light)}</b></div>
      <div class="fact"><span>Walking across (5 km/h)</span><b>${fmtDur(walk)}</b></div>
      <div class="fact"><span>Jet airliner (900 km/h)</span><b>${fmtDur(jet)}</b></div>
      <div class="fact"><span>At Voyager 1's speed (17 km/s)</span><b>${fmtDur(voy)}</b></div>
    </div>`;
  } else {
    facts = `<div class="bigsize">${esc(it.s || (it.cat === 10 ? 'Distance from Earth' : it.cat === 11 ? 'Fact card' : 'Unconfirmed'))}</div>
    <p class="muted">${it.cat === 10 ? 'Pinch, scroll or use the buttons to zoom in to the picture and see how far away this object is from Earth.' : it.cat === 11 ? 'Zoom in to read the properties of this world or star.' : 'No size is known for this idea – it is a thought experiment!'}</p>`;
  }
  const card = $('#modalCard');
  card.style.setProperty('--cc', it.cc);
  card.innerHTML = `
  <button class="m-close" data-close aria-label="Close">✕</button>
  <div class="m-grid">
    <div class="viewer" id="viewer"><span class="v-hint">Scroll / pinch to zoom · drag to pan · double-click to reset</span>
      <img id="vimg" src="${full(it)}" alt="${esc(it.n)} size comparison" draggable="false">
      <button class="nav-arrow l" data-go="prev" aria-label="Previous">‹</button><button class="nav-arrow r" data-go="next" aria-label="Next">›</button>
      <div class="v-tools"><button data-z="out" aria-label="Zoom out">−</button><button data-z="in" aria-label="Zoom in">+</button><button data-z="rot" aria-label="Rotate">⟳</button><button data-z="reset" aria-label="Reset">⟲</button><button data-z="fs" aria-label="Full screen">⛶</button></div>
    </div>
    <div class="m-info">
      <span class="badge" style="--cc:${it.cc}">${esc(DATA[it.cat].name)}</span> <span class="muted" style="font-size:13px">#${esc(it.no)} · ${pos + 1} of ${list.length}</span>
      <h2>${esc(it.n)}</h2>
      ${it.k.startsWith('x-') ? '<div class="muted" style="font-size:12.5px;margin:-2px 0 8px">🎨 Picture: illustration (added in v1.20)</div>' : ''}
      ${facts}
      <div class="m-actions">
        <button class="btn primary small" id="mFav">${favs.has(favId(it)) ? '♥ Saved' : '♡ Save'}</button>
        <button class="btn ghost small" id="mShare">🔗 Copy link</button>
        <a class="btn ghost small" href="${full(it)}" download="${esc(it.n)}.webp">⬇ Picture</a>
        ${it.m ? `<a class="btn ghost small" href="#/compare?a=${encodeURIComponent(it.cat + ':' + it.k)}">⚖ Compare</a>` : ''}
      </div>
      ${smaller || larger ? `<div class="m-nb">${smaller ? `<button data-open="${smaller.cat}:${esc(smaller.k)}"><small>◀ Next smaller</small>${esc(smaller.n)}</button>` : '<span></span>'}${larger ? `<button data-open="${larger.cat}:${esc(larger.k)}"><small>Next larger ▶</small>${esc(larger.n)}</button>` : '<span></span>'}</div>` : ''}
    </div>
  </div>`;
  $('#modal').hidden = false; document.body.style.overflow = 'hidden';
  document.title = it.n + ' – The Universe';
  card._prev = prev; card._next = next;
  setupViewer();
  $('#mFav').onclick = e => { const on = toggleFav(it); e.target.textContent = on ? '♥ Saved' : '♡ Save'; const fc = $('#favN'); if (fc) fc.textContent = favs.size; $$('.card').forEach(c => { if (c.dataset.key === it.k && +c.dataset.cat === it.cat) { const b = $('.fav', c); b.classList.toggle('on', on); b.textContent = on ? '♥' : '♡'; } }); };
  $('#mShare').onclick = () => copy(location.origin + location.pathname + itemHash(it), 'Link copied!');
  $$('[data-open]', card).forEach(b => b.onclick = () => { const [c, k] = b.dataset.open.split(/:(.*)/); location.hash = itemHash(byKey(+c, k)); });
}
function setupViewer() {
  const v = $('#viewer'), img = $('#vimg'); const T = { s: 1, x: 0, y: 0, r: 0 };
  const apply = () => { img.style.transform = `translate(-50%,-50%) translate(${T.x}px,${T.y}px) rotate(${T.r}deg) scale(${T.s})`; };
  const zoom = (f, cx, cy) => { const ns = clamp(T.s * f, .5, 8); const k = ns / T.s; if (cx != null) { const b = v.getBoundingClientRect(); const ox = cx - (b.left + b.width / 2), oy = cy - (b.top + b.height / 2); T.x = ox - (ox - T.x) * k; T.y = oy - (oy - T.y) * k; } T.s = ns; apply(); };
  const reset = () => { T.s = 1; T.x = T.y = T.r = 0; apply(); };
  v.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); }, { passive: false });
  const ptrs = new Map(); let d0 = 0, s0 = 1, a0 = 0, r0 = 0;
  v.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; v.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); v.classList.add('drag'); if (ptrs.size === 2) { const [p, q] = [...ptrs.values()]; d0 = Math.hypot(p.x - q.x, p.y - q.y); s0 = T.s; a0 = Math.atan2(q.y - p.y, q.x - p.x); r0 = T.r; } });
  v.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId)) return; const p = ptrs.get(e.pointerId);
    if (ptrs.size === 1) { T.x += e.clientX - p.x; T.y += e.clientY - p.y; }
    p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; T.s = clamp(s0 * Math.hypot(a.x - b.x, a.y - b.y) / (d0 || 1), .5, 8); T.r = r0 + (Math.atan2(b.y - a.y, b.x - a.x) - a0) * 180 / Math.PI; }
    apply();
  });
  const up = e => { ptrs.delete(e.pointerId); if (!ptrs.size) v.classList.remove('drag'); };
  v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up);
  v.addEventListener('dblclick', e => { if (!e.target.closest('button')) reset(); });
  v.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.z === 'in') zoom(1.3); if (b.dataset.z === 'out') zoom(1 / 1.3); if (b.dataset.z === 'rot') { T.r += 90; apply(); } if (b.dataset.z === 'reset') reset();
    if (b.dataset.z === 'fs') { const el = v; (document.fullscreenElement ? document.exitFullscreen() : (el.requestFullscreen && el.requestFullscreen())); }
    if (b.dataset.go) navModal(b.dataset.go);
  });
  $('#modalCard')._viewer = { zoom, reset, rot: () => { T.r += 90; apply(); } };
  apply();
}
function navModal(dir) { const c = $('#modalCard'); const it = dir === 'prev' ? c._prev : c._next; if (it) location.hash = itemHash(it); }
function closeModal(silent) {
  const m = $('#modal'); if (m.hidden) return;
  m.hidden = true; document.body.style.overflow = ''; modalItem = null;
  if (!silent) { const r = parseHash(); if (r.name === 'explore') location.hash = '#/explore/' + r.a; }
}
$('#modal').addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); });
addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA|SELECT/.test((e.target.tagName || ''));
  if (!$('#modal').hidden) {
    if (e.key === 'Escape') closeModal(); else if (e.key === 'ArrowLeft') navModal('prev'); else if (e.key === 'ArrowRight') navModal('next');
    else { const vw = $('#modalCard')._viewer; if (vw && !typing) { if (e.key === '+' || e.key === '=') vw.zoom(1.3); if (e.key === '-') vw.zoom(1 / 1.3); if (e.key === '0') vw.reset(); if (e.key === 'r') vw.rot(); } }
    return;
  }
  if (e.key === '/' && !typing) { e.preventDefault(); $('#gsearch').focus(); }
});

/* =====================================================================
   Global search
   ===================================================================== */
(function gsearch() {
  const inp = $('#gsearch'), box = $('#gsResults'); let sel = -1, res = [];
  const render = () => {
    if (!res.length) { box.hidden = true; return; }
    box.innerHTML = res.map((it, i) => `<a class="gs-item ${i === sel ? 'sel' : ''}" href="${itemHash(it)}"><img src="${thumb(it)}" alt=""><div><b>${esc(it.n)}</b><small>${esc(DATA[it.cat].name)}${it.s ? ' · ' + esc(it.s) : ''}</small></div></a>`).join('');
    box.hidden = false;
  };
  inp.addEventListener('input', () => {
    const q = inp.value.trim().toLowerCase(); sel = -1;
    if (q.length < 1) { res = []; return render(); }
    const sc = it => { const n = it.n.toLowerCase(); return n === q ? 0 : n.startsWith(q) ? 1 : n.split(/[\s-]/).some(w => w.startsWith(q)) ? 2 : n.includes(q) ? 3 : (it.s || '').toLowerCase().includes(q) ? 4 : 9; };
    res = ALL.map(i => [sc(i), i]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).slice(0, 8).map(x => x[1]); render();
  });
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(res.length - 1, sel + 1); render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); render(); }
    else if (e.key === 'Enter' && res.length) { location.hash = itemHash(res[Math.max(0, sel)]); inp.value = ''; res = []; render(); inp.blur(); }
    else if (e.key === 'Escape') { inp.value = ''; res = []; render(); inp.blur(); }
  });
  box.addEventListener('click', () => { inp.value = ''; res = []; box.hidden = true; });
  document.addEventListener('click', e => { if (!e.target.closest('.gsearch')) box.hidden = true; });
})();
$('#burger').addEventListener('click', () => { const o = $('#links').classList.toggle('open'); $('#burger').setAttribute('aria-expanded', o); });

/* =====================================================================
   SCALE JOURNEY
   ===================================================================== */
function journey() {
  let lg = store.get('jlg', 0), playing = false, raf = 0, last = 0, speed = 1;
  const lanes = DATA.slice(0, 10);
  view.innerHTML = `<div class="wrap section">
    <div class="sec-title"><h2>🚀 Scale <span class="grad">Journey</span></h2><p>Drag the slider – or press play – to travel through 62 powers of ten. Every dot on the map is an object; the glowing window shows what lives at your current scale.</p></div>
    <div class="panel" style="text-align:center">
      <div class="muted" style="letter-spacing:.14em;text-transform:uppercase;font-size:13px">Window size</div>
      <div class="bignum grad" id="jnum"></div>
      <div class="scalename" id="jname"></div>
      <div class="muted" id="jlen" style="margin-bottom:16px"></div>
      <input type="range" id="jr" min="${LG_MIN}" max="${LG_MAX}" step="0.01" value="${lg}" aria-label="Scale">
      <div class="row" style="justify-content:center;margin-top:16px">
        <button class="btn primary small" id="jplay">▶ Play zoom-out</button>
        <button class="btn ghost small" id="jrev">⏮ To the smallest</button>
        <button class="btn ghost small" id="jhuman">🧍 Human scale</button>
        <button class="btn ghost small" id="jmax">🌌 To the largest</button>
        <select class="select" id="jspeed" aria-label="Speed"><option value=".5">Slow</option><option value="1" selected>Normal</option><option value="2">Fast</option><option value="4">Very fast</option></select>
      </div>
    </div>
    <div class="panel"><div class="sec-title" style="margin-bottom:8px"><h3 style="margin:0">At this scale</h3><span class="muted" id="jnear"></span></div><div class="hscroll" id="jcards"></div></div>
    <div class="panel" style="position:relative"><h3>Cosmic size map</h3><p class="muted" style="margin-top:0">Every object, placed by size. Hover or tap a dot – click to open it.</p>
      <canvas class="map" id="jmap"></canvas><div class="maptip" id="jtip" hidden></div>
      <div class="legend">${lanes.map(c => `<span style="--cc:${COLORS[c.id]}"><i></i>${c.name}</span>`).join('')}</div></div>
  </div>`;
  const rng = $('#jr'), cv = $('#jmap'), tip = $('#jtip');
  const dots = [];
  function layout() {
    const dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr; const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    dots.length = 0; return { x, w, h };
  }
  function drawMap() {
    const { x, w, h } = layout(); const L = 92, R = 16, T = 12, B = 30, lh = (h - T - B) / lanes.length;
    const px = v => L + (v - LG_MIN) / (LG_MAX - LG_MIN) * (w - L - R);
    x.clearRect(0, 0, w, h); x.font = '12px "Space Grotesk",system-ui,sans-serif'; x.textBaseline = 'middle';
    // window band
    const ww = 1.2; const bx = px(lg - ww), bw = px(lg + ww) - bx;
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.20)'); g.addColorStop(1, 'rgba(255,255,255,.06)');
    x.fillStyle = g; x.fillRect(bx, T, bw, h - T - B); x.strokeStyle = 'rgba(255,255,255,.55)'; x.strokeRect(bx, T, bw, h - T - B);
    for (let v = LG_MIN; v <= LG_MAX; v += 5) { x.strokeStyle = 'rgba(255,255,255,.08)'; x.beginPath(); x.moveTo(px(v), T); x.lineTo(px(v), h - B); x.stroke(); x.fillStyle = '#a3abd6'; x.textAlign = 'center'; x.fillText('10' + sup(v), px(v), h - 12); }
    lanes.forEach((c, li) => {
      const y = T + lh * li + lh / 2; x.strokeStyle = 'rgba(255,255,255,.06)'; x.beginPath(); x.moveTo(L, y); x.lineTo(w - R, y); x.stroke();
      x.fillStyle = COLORS[c.id]; x.textAlign = 'right'; x.fillText(c.name, L - 10, y);
      c.items.forEach((it, i) => {
        if (!it.m) return; const cx = px(it.lg), cy = y + ((i % 3) - 1) * Math.min(6, lh / 4), inw = Math.abs(it.lg - lg) <= ww;
        x.globalAlpha = inw ? 1 : .55; x.fillStyle = COLORS[c.id]; x.beginPath(); x.arc(cx, cy, inw ? 6 : 4, 0, 6.283); x.fill();
        if (inw) { x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.stroke(); x.lineWidth = 1; } x.globalAlpha = 1; dots.push({ cx, cy, it });
      });
    });
  }
  function nearby() {
    const near = SIZED.map(i => [Math.abs(i.lg - lg), i]).sort((a, b) => a[0] - b[0]).slice(0, 12).map(a => a[1]);
    $('#jcards').innerHTML = near.map(cardHTML).join('');
    const within = SIZED.filter(i => Math.abs(i.lg - lg) <= 1.2).length;
    $('#jnear').textContent = within + ' objects within ±1.2 powers of ten';
  }
  function update(redrawCards) {
    $('#jnum').innerHTML = '10<sup style="font-size:.5em">' + (Math.round(lg * 10) / 10) + '</sup> m';
    $('#jname').textContent = scaleName(lg);
    $('#jlen').textContent = '≈ ' + fmtLen(Math.pow(10, lg));
    rng.value = lg; drawMap(); if (redrawCards) nearby(); store.set('jlg', lg);
  }
  let lastCards = -99;
  rng.addEventListener('input', () => { lg = +rng.value; update(Math.abs(lg - lastCards) > .15 && ((lastCards = lg), true)); });
  const tick = t => { if (!playing) return; const dt = (t - last) / 1000; last = t; lg += dt * speed * 0.9; if (lg >= LG_MAX) { lg = LG_MAX; stop(); } update(Math.abs(lg - lastCards) > .25 && ((lastCards = lg), true)); raf = requestAnimationFrame(tick); };
  function stop() { playing = false; cancelAnimationFrame(raf); $('#jplay').textContent = '▶ Play zoom-out'; }
  $('#jplay').onclick = () => { if (playing) return stop(); if (lg >= LG_MAX - .05) lg = LG_MIN; playing = true; last = performance.now(); $('#jplay').textContent = '⏸ Pause'; raf = requestAnimationFrame(tick); };
  $('#jrev').onclick = () => { stop(); lg = LG_MIN; lastCards = lg; update(true); };
  $('#jhuman').onclick = () => { stop(); lg = 0.2; lastCards = lg; update(true); };
  $('#jmax').onclick = () => { stop(); lg = LG_MAX; lastCards = lg; update(true); };
  $('#jspeed').onchange = e => speed = +e.target.value;
  $('#jcards').addEventListener('click', e => { const card = e.target.closest('.card'); if (card) location.hash = itemHash(byKey(+card.dataset.cat, card.dataset.key)); });
  function hit(e) { const b = cv.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top; let best = null, bd = 14; for (const d of dots) { const dd = Math.hypot(d.cx - mx, d.cy - my); if (dd < bd) { bd = dd; best = d; } } return { best, mx, my }; }
  cv.addEventListener('mousemove', e => { const { best, mx, my } = hit(e); if (best) { tip.hidden = false; tip.innerHTML = `<b style="color:${best.it.cc}">${esc(best.it.n)}</b><br>${esc(best.it.s)}`; const pw = cv.parentElement.getBoundingClientRect(), cb = cv.getBoundingClientRect(); tip.style.left = Math.min(mx + cb.left - pw.left + 12, pw.width - 190) + 'px'; tip.style.top = (my + cb.top - pw.top - 52) + 'px'; cv.style.cursor = 'pointer'; } else { tip.hidden = true; cv.style.cursor = 'crosshair'; } });
  cv.addEventListener('mouseleave', () => tip.hidden = true);
  cv.addEventListener('click', e => { const { best } = hit(e); if (best) location.hash = itemHash(best.it); else { const b = cv.getBoundingClientRect(), L = 92, R = 16; const v = LG_MIN + (e.clientX - b.left - L) / (b.width - L - R) * (LG_MAX - LG_MIN); if (v >= LG_MIN && v <= LG_MAX) { stop(); lg = v; lastCards = v; update(true); } } });
  const ro = new ResizeObserver(() => drawMap()); ro.observe(cv);
  cleanup = () => { stop(); ro.disconnect(); };
  lastCards = lg; update(true);
}

/* =====================================================================
   COMPARE
   ===================================================================== */
function compare(r) {
  const opts = DATA.slice(0, 10).map(c => `<optgroup label="${esc(c.name)}">${c.items.filter(i => i.m).map(i => `<option value="${i.cat}:${esc(i.k)}">${esc(i.n)} — ${esc(i.s)}</option>`).join('')}</optgroup>`).join('');
  view.innerHTML = `<div class="wrap section">
    <div class="sec-title"><h2>⚖️ Compare <span class="grad">anything</span></h2><p>Choose any two objects from the whole collection and see how they measure up.</p></div>
    <div class="panel cmp">
      <div class="sel"><label class="muted">Object A</label><select class="select" id="ca">${opts}</select></div>
      <div class="swapwrap"><button class="swap" id="cswap" aria-label="Swap">⇄</button></div>
      <div class="sel"><label class="muted">Object B</label><select class="select" id="cb">${opts}</select></div>
    </div>
    <div class="row" style="margin-bottom:14px"><button class="btn ghost small" id="crand">🎲 Random pair</button><button class="btn ghost small" id="ccopy">🔗 Copy link</button></div>
    <div id="cout"></div></div>`;
  const A = $('#ca'), B = $('#cb');
  const def = (cat, name) => { const i = findName(cat, name); return i ? i.cat + ':' + i.k : null; };
  const get = v => { const [c, k] = v.split(/:(.*)/); return byKey(+c, k); };
  const q = r.q || {};
  A.value = q.a || def(5, 'Earth') || A.options[0].value; B.value = q.b || def(5, 'Sun') || A.options[1].value;
  if (!A.value) A.selectedIndex = 0; if (!B.value) B.selectedIndex = 5;
  function go() {
    const a = get(A.value), b = get(B.value); if (!a || !b) return;
    const big = a.m >= b.m ? a : b, small = a.m >= b.m ? b : a, ratio = big.m / small.m;
    const stage = Math.min(300, Math.max(180, (view.clientWidth - 100) / 2.6));
    const sd = ratio <= 40 ? stage / ratio : 0, tiny = ratio > 40;
    const orb = (it, d, note) => `<div style="text-align:center"><div class="orb" style="width:${d}px;height:${d}px;--oc:${it.cc};font-size:${clamp(d / 6, 10, 15)}px">${d > 60 ? esc(it.n) : ''}</div><div style="margin-top:8px;font-weight:600;color:${it.cc}">${esc(it.n)}</div><div class="muted" style="font-size:13px">${esc(it.s)}</div>${note || ''}</div>`;
    const lgw = it => ((it.lg - LG_MIN) / (LG_MAX - LG_MIN) * 100).toFixed(1);
    const same = a === b;
    $('#cout').innerHTML = `
    <div class="stage">${orb(big, stage)}${orb(small, tiny ? 16 : sd, tiny ? '<div class="muted" style="font-size:11.5px">not to scale</div>' : '')}</div>
    <div class="result">${same ? 'Same object!' : `<span style="color:${big.cc}">${esc(big.n)}</span> is <span class="grad">${fmtRatio(ratio)}×</span> larger than <span style="color:${small.cc}">${esc(small.n)}</span>`}</div>
    <p class="muted" style="text-align:center;margin-top:0">${same ? '' : `${fmtRatio(ratio)} ${esc(small.n)}${ratio >= 1.5 ? 's' : ''} placed side by side would span ${esc(big.n)}. If both were spheres, about <b style="color:#fff">${fmtRatio(Math.pow(ratio, 3))}</b> would fit inside by volume.`}</p>
    <div class="panel"><h3>Where they sit on the scale of the universe</h3><div class="bars">
      ${[a, b].map(it => `<div class="bar" style="--oc:${it.cc}"><i style="width:${lgw(it)}%"></i><span>${esc(it.n)} · ${sci(it.m, 2)} m</span></div>`).join('')}
      <div class="muted" style="display:flex;justify-content:space-between;font-size:12px"><span>Planck length 10⁻³⁵ m</span><span>10⁰ m</span><span>Observable universe 10²⁷ m</span></div></div></div>
    <div class="facts" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">
      ${[a, b].map(it => `<div class="fact" style="display:block"><b style="color:${it.cc}">${esc(it.n)}</b><br><span>Light crosses it in </span><b>${fmtDur(it.m / C_LIGHT)}</b><br><span>Walking (5 km/h): </span><b>${fmtDur(it.m / 1.3889)}</b><br><span>Jet (900 km/h): </span><b>${fmtDur(it.m / 250)}</b></div>`).join('')}
    </div>
    <div class="row"><button class="btn ghost small" data-o="${a.cat}:${esc(a.k)}">Open “${esc(a.n)}”</button><button class="btn ghost small" data-o="${b.cat}:${esc(b.k)}">Open “${esc(b.n)}”</button></div>`;
    $$('[data-o]', $('#cout')).forEach(bt => bt.onclick = () => { const [c, k] = bt.dataset.o.split(/:(.*)/); location.hash = itemHash(byKey(+c, k)); });
  }
  A.onchange = B.onchange = go;
  $('#cswap').onclick = () => { const t = A.value; A.value = B.value; B.value = t; go(); };
  $('#crand').onclick = () => { const i = SIZED[Math.floor(Math.random() * SIZED.length)], j = SIZED[Math.floor(Math.random() * SIZED.length)]; A.value = i.cat + ':' + i.k; B.value = j.cat + ':' + j.k; go(); };
  $('#ccopy').onclick = () => copy(location.origin + location.pathname + `#/compare?a=${encodeURIComponent(A.value)}&b=${encodeURIComponent(B.value)}`, 'Comparison link copied!');
  const onr = () => go(); addEventListener('resize', onr); cleanup = () => removeEventListener('resize', onr);
  go();
}

/* =====================================================================
   CONVERTER  (same 18 units as the app + 4 extras)
   ===================================================================== */
const UNITS = [
  { id: 'plancklength', n: 'Planck length', s: 'ℓP', m: 1.616255e-35 }, { id: 'yoctometre', n: 'Yoctometre', s: 'ym', m: 1e-24 },
  { id: 'zeptometre', n: 'Zeptometre', s: 'zm', m: 1e-21 }, { id: 'attometre', n: 'Attometre', s: 'am', m: 1e-18 },
  { id: 'femtometre', n: 'Femtometre', s: 'fm', m: 1e-15 }, { id: 'picometre', n: 'Picometre', s: 'pm', m: 1e-12 },
  { id: 'nanometre', n: 'Nanometre', s: 'nm', m: 1e-9 }, { id: 'micrometre', n: 'Micrometre', s: 'µm', m: 1e-6 },
  { id: 'millimeter', n: 'Millimetre', s: 'mm', m: 1e-3 }, { id: 'centimeter', n: 'Centimetre', s: 'cm', m: 1e-2 },
  { id: 'inch', n: 'Inch', s: 'in', m: 0.0254 }, { id: 'foot', n: 'Foot', s: 'ft', m: 0.3048 },
  { id: 'meter', n: 'Metre', s: 'm', m: 1 }, { id: 'kilometer', n: 'Kilometre', s: 'km', m: 1e3 },
  { id: 'mile', n: 'Mile', s: 'mi', m: 1609.344 }, { id: 'earth', n: 'Earth diameter', s: 'D⊕', m: 1.2742e7, extra: 1 },
  { id: 'sun', n: 'Sun diameter', s: 'D☉', m: 1.3927e9, extra: 1 }, { id: 'astronomical', n: 'Astronomical unit', s: 'AU', m: 1.495978707e11 },
  { id: 'lightyear', n: 'Light-year', s: 'ly', m: LY }, { id: 'parsecs', n: 'Parsec', s: 'pc', m: 3.0856775814913673e16 },
  { id: 'kiloparsec', n: 'Kiloparsec', s: 'kpc', m: 3.0856775814913673e19, extra: 1 }, { id: 'megaparsec', n: 'Megaparsec', s: 'Mpc', m: 3.0856775814913673e22, extra: 1 }
];
const U = Object.fromEntries(UNITS.map(u => [u.id, u]));
function appFmt(x) {      // same rules as the iOS app
  if (!isFinite(x)) return '—';
  const ax = Math.abs(x);
  if (ax > 1e6 || (ax < 1e-6 && ax !== 0)) { const [a, b] = x.toExponential(3).split('e'); return a.replace(/\.?0+$/, '') + 'e' + (parseInt(b) >= 0 ? '+' : '') + parseInt(b); }
  if (ax >= 1) return x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (ax >= 0.001) return x.toFixed(3);
  return x.toFixed(6);
}
const parseNum = s => { const t = String(s).trim().replace(/,/g, '').replace(/×\s*10\^?/i, 'e'); const v = Number(t); return t === '' || isNaN(v) ? null : v; };
function convert() {
  view.innerHTML = `<div class="wrap section">
    <div class="sec-title"><h2>📏 Unit <span class="grad">Converter</span></h2><p>From the Planck length to megaparsecs. Results update as you type – scientific notation like <span class="kbd">1.5e-9</span> works too.</p></div>
    <div class="conv">
      <div class="conv-card">
        <label for="cin">Input</label><input class="input bigin" id="cin" inputmode="decimal" value="1" autocomplete="off" spellcheck="false">
        <div class="convrow"><div><label for="cfrom">From</label><select class="select" id="cfrom" style="width:100%">${UNITS.map(u => `<option value="${u.id}">${u.n} (${u.s})</option>`).join('')}</select></div>
          <button class="swap" id="cswp" aria-label="Swap units">⇄</button>
          <div><label for="cto">To</label><select class="select" id="cto" style="width:100%">${UNITS.map(u => `<option value="${u.id}">${u.n} (${u.s})</option>`).join('')}</select></div></div>
        <div class="convout"><div class="muted" style="font-size:12.5px;text-transform:uppercase;letter-spacing:.1em">Result</div><div class="big" id="cres">—</div><div class="full" id="cfull"></div></div>
        <div class="row" style="margin-top:14px"><button class="btn primary small" id="ccp">📋 Copy result</button><button class="btn ghost small" id="csh">🔗 Share link</button><button class="btn ghost small" id="crs">↺ Reset</button></div>
        <div class="muted" style="margin-top:16px;font-size:13px">Quick examples</div>
        <div class="presets" id="cpre"></div>
      </div>
      <div class="conv-card" style="background:rgba(255,255,255,.05)"><h3 style="margin-bottom:10px">Same length in every unit</h3><div class="u-scroll"><table class="units" id="ctab"></table></div></div>
    </div></div>`;
  const q = parseHash().q, inp = $('#cin'), F = $('#cfrom'), T = $('#cto'); let last = '';
  F.value = U[q.from] ? q.from : 'lightyear'; T.value = U[q.to] ? q.to : 'kilometer'; if (q.v) inp.value = q.v;
  const presets = [['1 light-year → km', 1, 'lightyear', 'kilometer'], ['1 parsec → light-years', 1, 'parsecs', 'lightyear'], ['1 AU → km', 1, 'astronomical', 'kilometer'], ['1 mile → km', 1, 'mile', 'kilometer'], ['1 inch → mm', 1, 'inch', 'millimeter'], ['Earth → km', 1, 'earth', 'kilometer'], ['1 nm → pm', 1, 'nanometre', 'picometre'], ['Planck → metres', 1, 'plancklength', 'meter']];
  $('#cpre').innerHTML = presets.map((p, i) => `<span class="chip" data-p="${i}">${p[0]}</span>`).join('');
  function run() {
    const v = parseNum(inp.value), f = U[F.value], t = U[T.value];
    if (v == null) { $('#cres').textContent = 'Enter a number'; $('#cfull').textContent = ''; $('#ctab').innerHTML = ''; last = ''; return; }
    const out = v * f.m / t.m;
    last = `${appFmt(v)} ${f.n.toLowerCase()} = ${appFmt(out)} ${t.n.toLowerCase()}`;
    $('#cres').textContent = `${appFmt(v)} ${f.s} = ${appFmt(out)} ${t.s}`;
    $('#cfull').textContent = 'Full precision: ' + out.toPrecision(12).replace(/\.?0+(e|$)/, '$1');
    $('#ctab').innerHTML = UNITS.map(u => { const x = v * f.m / u.m; return `<tr><td>${u.n}${u.extra ? ' <small class="muted">(web)</small>' : ''}</td><td>${sciOrPlain(x)} <span class="muted">${u.s}</span></td></tr>`; }).join('');
  }
  const sciOrPlain = x => (Math.abs(x) >= 1e6 || (Math.abs(x) < 1e-4 && x !== 0)) ? sci(x, 4) : (+x.toPrecision(8)).toLocaleString('en-US', { maximumFractionDigits: 10 });
  inp.addEventListener('input', run); F.onchange = T.onchange = run;
  $('#cswp').onclick = () => { const t = F.value; F.value = T.value; T.value = t; run(); };
  $('#crs').onclick = () => { inp.value = '1'; F.value = 'lightyear'; T.value = 'kilometer'; run(); inp.focus(); };
  $('#ccp').onclick = () => last && copy(last, 'Result copied!');
  $('#csh').onclick = () => copy(location.origin + location.pathname + `#/convert?v=${encodeURIComponent(inp.value)}&from=${F.value}&to=${T.value}`, 'Link copied!');
  $('#cpre').onclick = e => { const c = e.target.closest('.chip'); if (!c) return; const p = presets[+c.dataset.p]; inp.value = p[1]; F.value = p[2]; T.value = p[3]; run(); };
  run();
}

/* =====================================================================
   COSMIC VIDEO
   ===================================================================== */
function video() {
  const REMOTE = 'www.thaisunnah.net/munlin/spaces/360.mp4';
  view.innerHTML = `<div class="wrap section">
    <div class="sec-title"><h2>🎬 Cosmic <span class="grad">Video</span></h2><p>The cosmic journey video from the app – a trip across space and scale.</p></div>
    <div class="video-wrap"><video id="vid" controls playsinline preload="metadata" poster="img/poster.webp">
      <source src="video/360.mp4" type="video/mp4"><source src="https://${REMOTE}" type="video/mp4"><source src="http://${REMOTE}" type="video/mp4">
      Your browser does not support HTML5 video.</video>
      <div class="vfail" id="vfail" hidden><h3>The video could not be loaded here</h3><p class="muted">Check your internet connection, or open it directly:</p>
        <a class="btn primary" target="_blank" rel="noopener" href="https://${REMOTE}">Open the video in a new tab</a>
        <p class="muted" style="font-size:13px;margin-top:14px">Tip for site owners: put the file at <span class="kbd">video/360.mp4</span> in this website folder to host it yourself.</p></div></div>
    <div class="row" style="margin-top:16px"><span class="muted">Speed</span>${[.5, 1, 1.5, 2].map(s => `<span class="chip ${s === 1 ? 'on' : ''}" data-s="${s}">${s}×</span>`).join('')}<button class="btn ghost small" id="vloop">🔁 Loop: off</button><button class="btn ghost small" id="vfs">⛶ Full screen</button></div>
    <div class="panel prose" style="margin-top:20px"><h3>While you watch</h3><p>Try the <a href="#/journey" style="color:var(--accent2)">Scale Journey</a> afterwards to explore the same sizes on an interactive map, or <a href="#/explore/9" style="color:var(--accent2)">visit the Universe collection</a>.</p></div></div>`;
  const v = $('#vid');
  const srcs = $$('source', v), last = srcs[srcs.length - 1];
  last.addEventListener('error', () => { $('#vfail').hidden = false; v.controls = true; });
  v.addEventListener('error', () => { $('#vfail').hidden = false; });
  $$('.chip[data-s]').forEach(c => c.onclick = () => { v.playbackRate = +c.dataset.s; $$('.chip[data-s]').forEach(x => x.classList.toggle('on', x === c)); });
  $('#vloop').onclick = e => { v.loop = !v.loop; e.target.textContent = '🔁 Loop: ' + (v.loop ? 'on' : 'off'); };
  $('#vfs').onclick = () => v.requestFullscreen && v.requestFullscreen();
  cleanup = () => { v.pause(); };
}

/* =====================================================================
   QUIZ
   ===================================================================== */
function quiz() {
  let streak = 0, best = store.get('best', 0), score = 0, rounds = 0, locked = false, over = false, A, B;
  view.innerHTML = `<div class="wrap section">
    <div class="sec-title"><h2>🎯 Bigger or <span class="grad">smaller?</span></h2><p>Tap the larger object. Keep your streak alive – the pairs get closer in size the longer you last. Keys: <span class="kbd">1</span> / <span class="kbd">2</span> or <span class="kbd">←</span> / <span class="kbd">→</span>.</p></div>
    <div class="score"><div><b id="qs">0</b><span>Streak</span></div><div><b id="qb">${best}</b><span>Best</span></div><div><b id="qp">0</b><span>Correct</span></div></div>
    <div class="qgrid" id="qg"></div><div id="qmsg" style="text-align:center;margin-top:20px;min-height:60px"></div></div>`;
  const pool = SIZED.filter(i => i.cat < 10);
  function next() {
    const maxd = Math.max(1.2, 14 - streak * .9), mind = Math.max(.25, .9 - streak * .04);
    for (let t = 0; t < 400; t++) {
      A = pool[Math.floor(Math.random() * pool.length)]; B = pool[Math.floor(Math.random() * pool.length)];
      const d = Math.abs(A.lg - B.lg); if (A !== B && d >= mind && d <= maxd) break;
    }
    locked = false; $('#qmsg').innerHTML = '';
    $('#qg').innerHTML = [A, B].map((it, i) => `<button class="qcard" data-i="${i}" style="--cc:${it.cc}"><img src="img/icons/${it.cat}.png" alt=""><span class="badge" style="--cc:${it.cc}">${esc(DATA[it.cat].name)}</span><h3>${esc(it.n)}</h3><div class="rev">?</div></button>`).join('').replace('</button><button', '</button><div class="vs">VS</div><button');
  }
  function pick(i) {
    if (locked || over) return; locked = true; rounds++;
    const chosen = [A, B][i], other = [A, B][1 - i], ok = chosen.m >= other.m;
    $$('.qcard').forEach((c, k) => { const it = [A, B][k]; $('.rev', c).textContent = it.s; c.classList.add((it.m >= [A, B][1 - k].m) ? 'good' : 'bad'); });
    if (ok) { streak++; score++; $('#qs').textContent = streak; $('#qp').textContent = score; if (streak > best) { best = streak; store.set('best', best); $('#qb').textContent = best; } setTimeout(() => { if (!over) next(); }, 1500); $('#qmsg').innerHTML = `<b style="color:#4de3a2;font-size:20px">✔ Correct! ${esc(chosen.n)} is ${fmtRatio(chosen.m / other.m)}× larger.</b>`; }
    else { over = true; $('#qmsg').innerHTML = `<b style="color:#ff7a90;font-size:20px">✘ ${esc(other.n)} is ${fmtRatio(other.m / chosen.m)}× larger than ${esc(chosen.n)}.</b><br><div style="margin-top:14px"><button class="btn primary" id="qre">Play again</button> <button class="btn ghost" id="qsh">Share score</button></div><p class="muted">Final streak: ${streak} · Best: ${best}</p>`; $('#qre').onclick = () => { streak = 0; over = false; $('#qs').textContent = 0; next(); }; $('#qsh').onclick = () => copy(`I reached a streak of ${streak} on “Bigger or smaller?” – The Universe: ` + location.href.split('#')[0], 'Score copied!'); }
  }
  $('#qg').addEventListener('click', e => { const c = e.target.closest('.qcard'); if (c) pick(+c.dataset.i); });
  const key = e => { if (e.key === '1' || e.key === 'ArrowLeft') pick(0); if (e.key === '2' || e.key === 'ArrowRight') pick(1); };
  addEventListener('keydown', key); cleanup = () => { over = true; removeEventListener('keydown', key); };
  next();
}

/* =====================================================================
   ABOUT
   ===================================================================== */
function about() {
  const tot = ALL.length;
  view.innerHTML = `<div class="wrap section"><div class="prose">
    <div class="sec-title"><h2>About <span class="grad">The Universe</span></h2></div>
    <p>This web edition brings the iOS app <b>“The Universe – Objects, Stars &amp; Magnitude”</b> to the browser. It lets you compare the size of ${tot} objects and fact cards – from the Planck length (10<sup>-35</sup> m) to the observable universe (10<sup>27</sup> m) – with comparison pictures, a unit converter and the cosmic video.</p>
    <div class="kv">
      <div><b>Collections</b>12</div><div><b>Objects &amp; cards</b>${tot}</div><div><b>Converter units</b>${UNITS.length}</div><div><b>Range</b>62 orders of magnitude</div>
    </div>
    <h3>What is new in the web edition</h3>
    <ul><li><b>Scale Journey</b> – a slider and cosmic size map across 62 powers of ten.</li><li><b>Compare Anything</b> – ratios, volumes, light-crossing and travel times for any two objects.</li><li><b>Object viewer</b> – zoom, pan and rotate pictures, facts, log-scale ruler, next smaller / larger.</li><li><b>Live converter</b> – with all units shown at once, share links and extra astronomical units.</li><li><b>Search, favourites and quiz</b> – press <span class="kbd">/</span> to search everything.</li></ul>
    <h3>Good to know</h3>
    <ul><li>Sizes are diameters, lengths or heights as listed in the app; many astronomical sizes are estimates and change with new research.</li><li>Pictures for the objects added in app version 1.20 are illustrations drawn in the same style, not photographs – they are tagged “Illustration”.</li><li>Favourites and quiz scores are saved only in your browser.</li></ul>
    <h3>Developer</h3>
    <p>Mnet Telecom, Bangkok, Thailand · <a style="color:var(--accent2)" href="mailto:mnet2550@gmail.com">mnet2550@gmail.com</a> · <a style="color:var(--accent2)" target="_blank" rel="noopener" href="http://www.thaisunnah.net/munlin/spaces/">thaisunnah.net/munlin/spaces</a></p>
    <p><a class="btn primary" target="_blank" rel="noopener" href="https://apps.apple.com/us/app/magnitude-units-objects-stars/id1401988615"> Get the iOS app</a></p>
    <h3>Keyboard shortcuts</h3>
    <p><span class="kbd">/</span> search · <span class="kbd">←</span> <span class="kbd">→</span> previous / next picture · <span class="kbd">+</span> <span class="kbd">−</span> zoom · <span class="kbd">0</span> reset · <span class="kbd">R</span> rotate · <span class="kbd">Esc</span> close</p>
  </div></div>`;
}

route();
})();
