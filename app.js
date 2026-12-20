(() => {
'use strict';

/* ================================================================
   Constants
================================================================ */
const KEY = 'caskagave.v1';
const FAM = {
  whiskey: { label: 'Whiskey', color: '#c98500' },
  agave:   { label: 'Agave',   color: '#199e70' },
  other:   { label: 'Other',   color: '#8b7fe6' },
};
const CATS = {
  'Bourbon':      { fam: 'whiskey', liquid: '#b5651d' },
  'Rye':          { fam: 'whiskey', liquid: '#a8551c' },
  'Scotch':       { fam: 'whiskey', liquid: '#cf8f2e' },
  'Irish':        { fam: 'whiskey', liquid: '#d9a441' },
  'Japanese':     { fam: 'whiskey', liquid: '#cf9440' },
  'World Whisky': { fam: 'whiskey', liquid: '#bd7b2c' },
  'Mezcal':       { fam: 'agave',   liquid: '#ece6c8' },
  'Tequila':      { fam: 'agave',   liquid: '#ecd9a0' },
  'Rum':          { fam: 'other',   liquid: '#8a4a22' },
  'Brandy':       { fam: 'other',   liquid: '#9c4a1f' },
  'Other':        { fam: 'other',   liquid: '#c9b27a' },
};
const famOf = b => (CATS[b.category] || CATS.Other).fam;
const colorOf = b => FAM[famOf(b)].color;

const SCORE = [['nose', 'Nose', .25], ['palate', 'Palate', .35], ['finish', 'Finish', .25], ['balance', 'Balance', .15]];
const AXES = [['sweet', 'Sweet'], ['fruit', 'Fruit'], ['floral', 'Floral'], ['spice', 'Spice'], ['oak', 'Oak'], ['smoke', 'Smoke'], ['earth', 'Earth'], ['body', 'Body']];
const FLAVORS = [
  { g: 'Sweet',  c: '#c98500', t: ['vanilla', 'caramel', 'honey', 'toffee', 'maple', 'chocolate', 'brown sugar'] },
  { g: 'Fruit',  c: '#d55181', t: ['apple', 'pear', 'citrus', 'cherry', 'dried fruit', 'tropical', 'banana', 'stone fruit'] },
  { g: 'Spice',  c: '#d95926', t: ['cinnamon', 'black pepper', 'clove', 'rye spice', 'ginger', 'mint'] },
  { g: 'Wood',   c: '#a97c50', t: ['oak', 'char', 'cedar', 'tobacco', 'leather', 'nutty'] },
  { g: 'Smoke',  c: '#8d939c', t: ['peat', 'campfire', 'ash', 'iodine', 'brine', 'mesquite'] },
  { g: 'Earth',  c: '#199e70', t: ['roasted agave', 'wet earth', 'mineral', 'grass', 'herbal', 'clay', 'green pepper'] },
  { g: 'Floral & grain', c: '#8b7fe6', t: ['floral', 'heather', 'malt', 'corn', 'fresh bread', 'lactic'] },
];
const TAG_GROUP = {};
FLAVORS.forEach(f => f.t.forEach(t => TAG_GROUP[t] = f));
const SERVES = ['Neat', 'Splash of water', 'On the rocks', 'In a copita', 'Cocktail'];

const ICON = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  cabinet: '<path d="M10 2h4v4l2 3v12a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9l2-3z"/><path d="M8 13h8"/>',
  stats: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
  compare: '<path d="M12 3v18M5 7h14M5 7l-3 7a3.5 3.5 0 0 0 6 0zM19 7l-3 7a3.5 3.5 0 0 0 6 0z"/>',
  guide: '<path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/>',
  settings: '<circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
};
const NAV = [['', 'Home', 'home'], ['cabinet', 'Cabinet', 'cabinet'], ['stats', 'Stats', 'stats'], ['compare', 'Compare', 'compare'], ['guide', 'Guide', 'guide'], ['settings', 'Settings', 'settings']];

/* ================================================================
   Helpers
================================================================ */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const fmtDate = iso => new Date(iso + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const f1 = n => Math.round(n * 10) / 10;
const money = n => n ? '$' + Number(n).toLocaleString() : '—';
const verdict = s => s >= 95 ? 'Legendary' : s >= 90 ? 'Outstanding' : s >= 85 ? 'Excellent' : s >= 80 ? 'Very good' : s >= 70 ? 'Solid' : s >= 60 ? 'Passable' : 'Drain pour';
const scoreColor = s => s == null ? '#5c4d3e' : s >= 90 ? '#f2c66d' : s >= 80 ? '#e0a243' : s >= 70 ? '#c8743a' : '#9a8a78';
const calcScore = sc => Math.round(SCORE.reduce((a, [k, , w]) => a + w * (+sc[k] || 0), 0) * 10);

/* ================================================================
   State + storage
================================================================ */
const blank = () => ({ v: 1, profile: { name: '' }, bottles: [], tastings: [], guests: [], flights: [], flight: null, badges: [], welcomed: false, settings: { textSize: 'normal' }, deleted: {}, photoU: {}, metaU: 0 });
let S = blank();
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(blank(), JSON.parse(raw)); } catch (e) { console.warn('Could not read saved data', e); }
const save = () => { stamp(); persist(); Sync.queue(); };
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('⚠️', 'Could not save', 'Storage is full or blocked in this browser.'); } };

const photos = {}; // bottleId -> dataURL, mirrored in IndexedDB
const idb = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => {
      const r = indexedDB.open('caskagave', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('photos');
      r.onsuccess = () => { this.db = r.result; res(this.db); };
      r.onerror = () => rej(r.error);
    });
  },
  async run(mode, fn) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const t = db.transaction('photos', mode); const out = fn(t.objectStore('photos'));
      t.oncomplete = () => res(out); t.onerror = () => rej(t.error);
    });
  },
  set(k, v) { return this.run('readwrite', s => s.put(v, k)).catch(() => {}); },
  del(k) { return this.run('readwrite', s => s.delete(k)).catch(() => {}); },
  clear() { return this.run('readwrite', s => s.clear()).catch(() => {}); },
  async loadAll() {
    try {
      const db = await this.open();
      await new Promise(res => {
        const c = db.transaction('photos').objectStore('photos').openCursor();
        c.onsuccess = () => { const cur = c.result; if (cur) { photos[cur.key] = cur.value; cur.continue(); } else res(); };
        c.onerror = () => res();
      });
    } catch (e) { /* photos unavailable; app still works */ }
  },
};

const ui = { tab: 'shelf', cat: 'All', q: '', sort: 'recent', pick: null, cmpA: '', cmpB: '' };
const bottle = id => S.bottles.find(b => b.id === id);
const tastingsOf = id => S.tastings.filter(t => t.bottleId === id).sort((a, b) => b.date.localeCompare(a.date));
function bstat(b) {
  const ts = tastingsOf(b.id);
  const profile = {}; const pt = ts.filter(t => t.profile); AXES.forEach(([k]) => profile[k] = pt.length ? avg(pt.map(t => +t.profile[k] || 0)) : 0);
  const tags = {}; ts.forEach(t => (t.tags || []).forEach(x => tags[x] = (tags[x] || 0) + 1));
  return { ts, avg: ts.length ? Math.round(avg(ts.map(t => t.overall))) : null, profile, tags };
}
const displayName = () => S.profile.name || '';

/* ================================================================
   Drawing: bottle, score ring, radar, flavour wheel
================================================================ */
let clipN = 0;
const SHAPES = {
  whiskey: { d: 'M42 8h16v8h-2v48c0 14 26 18 26 44v112q0 12-12 12h-40q-12 0-12-12v-112c0-26 26-30 26-44v-48h-2z', cap: [41, 2, 18, 12], label: [24, 138, 52, 58], top: 66 },
  agave:   { d: 'M40 8h20v10h-3v26c0 16 30 14 30 44v130q0 14-14 14h-46q-14 0-14-14v-130c0-30 30-28 30-44v-26h-3z', cap: [38, 1, 24, 14], label: [20, 122, 60, 62], top: 46 },
};
function bottleSVG(b, cls = '') {
  const fam = famOf(b) === 'agave' ? 'agave' : 'whiskey';
  const sh = SHAPES[fam], id = 'bc' + (++clipN);
  const liquid = (CATS[b.category] || CATS.Other).liquid;
  const level = b.status === 'wishlist' ? 100 : Math.max(0, Math.min(100, b.level ?? 100));
  const span = 232 - sh.top, off = (100 - level) / 100 * span;
  const [lx, ly, lw, lh] = sh.label, [cx, cy, cw, ch] = sh.cap;
  const initials = esc((b.name || '?').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase());
  return `<svg class="bottle-svg ${cls}" viewBox="0 0 100 240" role="img" aria-label="${esc(b.name)}, ${level}% full">
    <defs><clipPath id="${id}"><path d="${sh.d}"/></clipPath></defs>
    <path d="${sh.d}" fill="rgba(255,255,255,.07)"/>
    <g clip-path="url(#${id})">
      <rect class="liquid" data-span="${span}" x="0" y="${sh.top}" width="100" height="${span + 4}" fill="${liquid}" opacity="${b.status === 'wishlist' ? .35 : .92}" style="transform:translateY(${off}px)"/>
      <rect x="${fam === 'agave' ? 18 : 23}" y="20" width="7" height="212" fill="#fff" opacity=".13"/>
    </g>
    <path d="${sh.d}" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="1.5"/>
    <rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="2" fill="${fam === 'agave' ? '#7a4a2a' : '#2b1a10'}" stroke="rgba(255,255,255,.25)"/>
    <rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" rx="3" fill="#f3e9da"/>
    <rect x="${lx + 3}" y="${ly + 3}" width="${lw - 6}" height="${lh - 6}" rx="2" fill="none" stroke="${colorOf(b)}" stroke-width="1"/>
    <text x="50" y="${ly + lh / 2 + 2}" text-anchor="middle" dominant-baseline="middle" font-family="Fraunces,Georgia,serif" font-size="20" font-weight="600" fill="#2a1a05">${initials}</text>
  </svg>`;
}
function ring(score, size = 56) {
  const r = size / 2 - 4, c = 2 * Math.PI * r, pct = score == null ? 0 : Math.max(0, (score - 40) / 60);
  return `<span class="ring" title="${score == null ? 'Not rated yet' : score + ' — ' + verdict(score)}"><svg width="${size}" height="${size}" aria-hidden="true">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="rgba(20,16,12,.8)" stroke="rgba(255,255,255,.1)" stroke-width="4"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${scoreColor(score)}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${c * pct} ${c}"/>
  </svg><b style="font-size:${size * .36}px">${score ?? '–'}</b></span>`;
}
function radar(series, size = 300) {
  const cx = size / 2, cy = size / 2, R = size / 2 - 50, n = AXES.length;
  const pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [f1(cx + Math.cos(a) * R * v / 5), f1(cy + Math.sin(a) * R * v / 5)]; };
  let g = '';
  for (let r = 1; r <= 5; r++) g += `<polygon class="rg" points="${AXES.map((_, i) => pt(i, r).join(',')).join(' ')}"/>`;
  AXES.forEach(([, l], i) => {
    const [x, y] = pt(i, 5), [tx, ty] = pt(i, 6.15);
    g += `<line class="rg" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/><text class="rl" x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="middle">${l}</text>`;
  });
  series.forEach(s => {
    const pts = AXES.map(([k], i) => pt(i, +s.values[k] || 0));
    g += `<polygon points="${pts.map(p => p.join(',')).join(' ')}" fill="${s.color}" fill-opacity=".22" stroke="${s.color}" stroke-width="2" stroke-linejoin="round"/>`;
    pts.forEach((p, i) => g += `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${s.color}" stroke="#231b14" stroke-width="2" data-tip="${esc(s.label)}|${AXES[i][1]}: ${f1(+s.values[AXES[i][0]] || 0)} / 5"/>`);
  });
  return `<svg class="radar" viewBox="0 0 ${size} ${size}" role="img" aria-label="Flavour profile chart">${g}</svg>`;
}
function sector(cx, cy, r0, r1, a0, a1) {
  if (a1 - a0 >= 360) a1 = a0 + 359.99;
  const p = (r, a) => { const t = (a - 90) * Math.PI / 180; return [f1(cx + r * Math.cos(t)), f1(cy + r * Math.sin(t))]; };
  const lg = a1 - a0 > 180 ? 1 : 0, A = p(r1, a0), B = p(r1, a1), C = p(r0, a1), D = p(r0, a0);
  return `M${A}A${r1} ${r1} 0 ${lg} 1 ${B}L${C}A${r0} ${r0} 0 ${lg} 0 ${D}Z`;
}
function wheel(tags) {
  const total = Object.values(tags).reduce((a, b) => a + b, 0);
  if (!total) return '<p class="muted small" style="text-align:center;padding:30px 0">Flavour notes you pick during tastings will build a wheel here.</p>';
  const size = 380, c = size / 2; let a = 0, out = '';
  const used = [];
  FLAVORS.forEach(f => {
    const items = f.t.filter(t => tags[t]).map(t => [t, tags[t]]).sort((x, y) => y[1] - x[1]);
    const sum = items.reduce((s, i) => s + i[1], 0); if (!sum) return;
    used.push(f);
    const span = sum / total * 360;
    out += `<path d="${sector(c, c, 44, 76, a, a + span)}" fill="${f.c}" data-tip="${esc(f.g)}|${sum} note${sum > 1 ? 's' : ''} · ${Math.round(sum / total * 100)}%"/>`;
    items.forEach(([t, n]) => {
      const s = n / total * 360, mid = a + s / 2;
      out += `<path d="${sector(c, c, 78, 106, a, a + s)}" fill="${f.c}" fill-opacity=".6" data-tip="${esc(t)}|Noted ${n} time${n > 1 ? 's' : ''}"/>`;
      if (s >= 9) {
        const th = (mid - 90) * Math.PI / 180, x = f1(c + 113 * Math.cos(th)), y = f1(c + 113 * Math.sin(th)), right = mid < 180;
        out += `<text x="${x}" y="${y}" transform="rotate(${f1(right ? mid - 90 : mid + 90)} ${x} ${y})" text-anchor="${right ? 'start' : 'end'}" dominant-baseline="middle">${esc(t)}</text>`;
      }
      a += s;
    });
  });
  out += `<text class="c1" x="${c}" y="${c - 2}" text-anchor="middle" dominant-baseline="middle">${total}</text><text x="${c}" y="${c + 18}" text-anchor="middle">notes</text>`;
  return `<svg class="wheel" viewBox="0 0 ${size} ${size}" role="img" aria-label="Flavour wheel">${out}</svg>
    <div class="legend">${used.map(f => `<span><i style="--c:${f.c}"></i>${f.g}</span>`).join('')}</div>`;
}
const tagHTML = t => `<span class="tag"><i style="--c:${(TAG_GROUP[t] || { c: '#888' }).c}"></i>${esc(t)}</span>`;
const catHTML = b => `<span class="cat" style="--c:${colorOf(b)}">${esc(b.category)}</span>`;
const artHTML = b => photos[b.id] ? `<img src="${photos[b.id]}" alt="${esc(b.name)}">` : bottleSVG(b);

/* ================================================================
   Badges
================================================================ */
const BADGES = [
  ['first', '🥃', 'First Pour', 'Log your first tasting', s => s.tastings.length >= 1],
  ['ten', '📓', 'Ten Down', 'Log 10 tastings', s => s.tastings.length >= 10],
  ['fifty', '🏛️', 'The Regular', 'Log 50 tastings', s => s.tastings.length >= 50],
  ['shelf5', '🗄️', 'Shelf Builder', '5 bottles in the cabinet', s => owned(s).length >= 5],
  ['shelf25', '📚', 'The Librarian', '25 bottles in the cabinet', s => owned(s).length >= 25],
  ['agave1', '🌵', 'Agave Explorer', 'Taste your first mezcal or tequila', s => s.tastings.some(t => famById(s, t.bottleId) === 'agave')],
  ['agave5', '🔥', 'Maguey Master', 'Taste 5 different agave spirits', s => new Set(s.tastings.filter(t => famById(s, t.bottleId) === 'agave').map(t => t.bottleId)).size >= 5],
  ['peat', '💨', 'Smoke Chaser', '5 tastings with smoke at 4 or higher', s => s.tastings.filter(t => t.profile && +t.profile.smoke >= 4).length >= 5],
  ['world', '🌍', 'World Tour', 'Bottles from 5 countries', s => new Set(owned(s).map(b => (b.country || '').trim().toLowerCase()).filter(Boolean)).size >= 5],
  ['cats', '🎨', 'Wide Palate', 'Bottles in 5 categories', s => new Set(owned(s).map(b => b.category)).size >= 5],
  ['95', '👑', 'The 95 Club', 'Score a pour 95 or higher', s => s.tastings.some(t => t.overall >= 95)],
  ['tough', '🧐', 'Tough Crowd', 'Score a pour under 60', s => s.tastings.some(t => t.overall < 60)],
  ['killed', '🪦', 'Dead Soldier', 'Finish a bottle', s => s.bottles.some(b => b.status === 'finished')],
  ['bargain', '💰', 'Bargain Hunter', 'An 88+ bottle that cost $40 or less', s => owned(s).some(b => +b.price > 0 && +b.price <= 40 && (scoreById(s, b.id) ?? 0) >= 88)],
  ['strong', '💪', 'Cask Strength', 'Taste something at 55% ABV or more', s => s.tastings.some(t => +(s.bottles.find(b => b.id === t.bottleId) || {}).abv >= 55)],
  ['again', '🔁', 'Second Opinion', 'Taste the same bottle 3 times', s => Object.values(s.tastings.reduce((m, t) => (m[t.bottleId] = (m[t.bottleId] || 0) + 1, m), {})).some(n => n >= 3)],
];
const owned = s => s.bottles.filter(b => b.status !== 'wishlist');
const famById = (s, id) => { const b = s.bottles.find(x => x.id === id); return b ? famOf(b) : null; };
const scoreById = (s, id) => { const ts = s.tastings.filter(t => t.bottleId === id); return ts.length ? avg(ts.map(t => t.overall)) : null; };
function checkBadges(silent) {
  const fresh = BADGES.filter(([id, , , , test]) => !S.badges.includes(id) && test(S));
  if (!fresh.length) return;
  fresh.forEach(([id]) => S.badges.push(id)); save();
  if (silent) return;
  fresh.forEach(([, ico, name, desc], i) => setTimeout(() => toast(ico, 'Badge earned: ' + name, desc), 500 + i * 900));
  setTimeout(confetti, 500);
}

/* ================================================================
   Toasts, tooltips, confetti, snow
================================================================ */
function toast(ico, title, text = '', action) {
  const el = document.createElement('div'); el.className = 'toast';
  el.innerHTML = `<span class="ico">${ico}</span><div><b>${esc(title)}</b><span class="small muted">${esc(text)}</span></div>`;
  if (action) { const b = document.createElement('button'); b.className = 'btn sm'; b.textContent = action.label; b.onclick = () => { el.remove(); action.fn(); }; el.append(b); }
  $('#toasts').append(el); setTimeout(() => el.remove(), action ? 8000 : 4800);
}
const tip = document.createElement('div'); tip.id = 'tip'; document.body.append(tip);
document.addEventListener('pointermove', e => {
  const t = e.target.closest && e.target.closest('[data-tip]');
  if (!t) { tip.style.display = 'none'; return; }
  const [a, b] = t.dataset.tip.split('|');
  tip.innerHTML = `<b>${esc(a)}</b>${esc(b || '')}`; tip.style.display = 'block';
  const w = tip.offsetWidth;
  tip.style.left = Math.min(window.innerWidth - w - 8, Math.max(8, e.clientX + 14)) + 'px';
  tip.style.top = Math.max(8, e.clientY - tip.offsetHeight - 12) + 'px';
});
const fx = $('#fx'), ctx = fx.getContext('2d'); let parts = [], snowing = false, raf = 0;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
function sizeFx() { fx.width = innerWidth; fx.height = innerHeight; }
addEventListener('resize', sizeFx); sizeFx();
function loop() {
  ctx.clearRect(0, 0, fx.width, fx.height);
  if (snowing && parts.filter(p => p.snow).length < 110 && Math.random() < .5)
    parts.push({ snow: 1, x: Math.random() * fx.width, y: -8, vx: (Math.random() - .5) * .5, vy: .5 + Math.random() * 1.2, r: 1 + Math.random() * 2.6, life: 1 });
  parts = parts.filter(p => p.y < fx.height + 20 && p.life > 0);
  parts.forEach(p => {
    p.x += p.vx; p.y += p.vy;
    if (p.snow) { p.x += Math.sin(p.y / 40) * .3; ctx.fillStyle = 'rgba(255,244,225,.75)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    else { p.vy += .12; p.rot += p.vr; p.life -= .006; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore(); }
  });
  raf = (parts.length || snowing) ? requestAnimationFrame(loop) : 0;
}
function confetti() {
  if (still) return;
  const cols = ['#f2c66d', '#e0a243', '#c8743a', '#6fb48a', '#f3e9da'];
  for (let i = 0; i < 140; i++) parts.push({ x: fx.width / 2 + (Math.random() - .5) * 200, y: fx.height * .35, vx: (Math.random() - .5) * 14, vy: -Math.random() * 12 - 2, r: 4 + Math.random() * 5, rot: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[i % cols.length], life: 1 });
  if (!raf) loop();
}

/* ================================================================
   First-run welcome
================================================================ */
function showWelcome() {
  const w = $('#welcome'); w.hidden = false; w.classList.remove('bye');
  w.innerHTML = `<form class="welcome-card" id="welcomeForm">
    <svg class="seal" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M21 9h6v6l3 5v17a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2V20l3-5z" fill="currentColor"/></svg>
    <div class="eyebrow">Welcome to</div>
    <h1>Doc&#39;s Spirit Log</h1>
    <p>A private tasting ledger for whiskey, mezcal and everything else worth sipping.</p>
    <ul class="points"><li>Score every pour out of 100</li><li>Map the flavours you find</li><li>Watch your palate take shape</li></ul>
    <label class="f">What should we call you? <span class="dim">(optional)</span><input type="text" name="name" value="Doc" placeholder="Your name" autocomplete="off"></label>
    <div class="row" style="justify-content:center;margin-top:22px"><button class="btn primary" value="start">Start my cabinet</button><button class="btn" value="samples">Explore with sample bottles</button></div>
    ${Sync.on ? `<div style="margin-top:14px"><button type="button" class="btn sm ghost" data-act="sign-in">Already have a log? Sign in with Google</button></div>` : ''}
    <p class="small dim" style="margin-top:18px;font-family:var(--sans)">Everything you add is saved privately in this browser. No account needed.</p>
  </form>`;
  $('input', w).focus();
}
function finishWelcome(form, samples) {
  S.profile.name = new FormData(form).get('name').trim(); S.welcomed = true; save();
  const w = $('#welcome'); w.classList.add('bye'); setTimeout(() => { w.hidden = true; }, 600);
  if (samples) addSamples(); else render();
}

/* ================================================================
   Views
================================================================ */
function bcard(b) {
  const st = bstat(b);
  return `<a class="card bcard" href="#/bottle/${b.id}">
    ${b.favorite ? '<span class="fav" title="Favourite">★</span>' : ''}
    <span class="ring-wrap">${ring(st.avg)}</span>
    <div class="art">${artHTML(b)}</div>
    <div>${catHTML(b)}<h3>${esc(b.name)}</h3>
      <p class="muted small">${esc([b.producer, b.region || b.country].filter(Boolean).join(' · ')) || '&nbsp;'}</p></div>
  </a>`;
}
function emptyCabinet() {
  return `<div class="card empty"><h2>The shelf is bare</h2><p>Add the first bottle and start keeping score — or load a few well-known bottles to see how everything works.</p>
    <div class="row"><button class="btn primary" data-act="add-bottle">+ Add a bottle</button><button class="btn" data-act="samples">Stock it with samples</button></div></div>`;
}

function viewHome() {
  const name = displayName(), h = new Date().getHours();
  const greet = h < 5 ? 'Burning the midnight oil' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  const shelf = S.bottles.filter(b => b.status === 'shelf');
  const rated = S.bottles.map(b => [b, bstat(b).avg]).filter(x => x[1] != null).sort((a, b) => b[1] - a[1]);
  const overall = avg(S.tastings.map(t => t.overall));
  const famScores = {}; S.tastings.forEach(t => { const b = bottle(t.bottleId); if (b) (famScores[b.category] = famScores[b.category] || []).push(t.overall); });
  const favCat = Object.entries(famScores).map(([k, v]) => [k, avg(v)]).sort((a, b) => b[1] - a[1])[0];
  const recent = [...S.tastings].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const pick = ui.pick && bottle(ui.pick.id);
  return `
  <div class="hero"><div><div class="eyebrow">${new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
    <h1>${greet}${name ? `, <em>${esc(name)}</em>` : ''}.</h1><p class="muted" style="margin-top:6px">What are we pouring?</p></div>
    <div class="row"><button class="btn primary" data-act="log">Log a tasting</button><button class="btn" data-act="add-bottle">+ Add a bottle</button></div></div>
  ${!S.bottles.length ? `<section>${emptyCabinet()}</section>` : `
  <section class="grid g4">
    <div class="card tile"><div class="l">On the shelf</div><div class="n">${shelf.length}</div><div class="l">${S.bottles.filter(b => b.status === 'wishlist').length} on the wishlist</div></div>
    <div class="card tile"><div class="l">Tastings logged</div><div class="n">${S.tastings.length}</div><div class="l">${rated.length} bottle${rated.length === 1 ? '' : 's'} rated</div></div>
    <div class="card tile"><div class="l">Average score</div><div class="n">${overall == null ? '–' : f1(overall)}</div><div class="l">${overall == null ? 'No tastings yet' : verdict(overall)}</div></div>
    <div class="card tile"><div class="l">Favourite style</div><div class="n" style="font-size:1.7rem;padding:8px 0">${favCat ? esc(favCat[0]) : '–'}</div><div class="l">${favCat ? 'averages ' + f1(favCat[1]) : 'Rate a few to find out'}</div></div>
  </section>
  <section class="card pour"><div>
      <div class="eyebrow">Tonight's pour</div><h2 style="margin:6px 0 4px">Can't decide? Let the cabinet choose.</h2>
      <p class="muted small">Picks from open bottles on your shelf, leaning on how you've described them.</p>
      ${pick ? `<a class="pick" href="#/bottle/${pick.id}">${bottleSVG(pick)}<div>${catHTML(pick)}<h3>${esc(pick.name)}</h3><p class="muted small">${esc(ui.pick.why)}</p></div></a>` : ''}
    </div>
    <div class="chips" style="max-width:260px">${[['smoke', '💨 Smoky'], ['sweet', '🍯 Sweet'], ['spice', '🌶️ Spicy'], ['fruit', '🍑 Fruity'], ['new', '✨ Something new'], ['any', '🎲 Surprise me']].map(([m, l]) => `<button class="chip" data-act="mood" data-id="${m}">${l}</button>`).join('')}<button class="chip" data-go="#/flight">🎭 Blind flight</button></div>
  </section>
  ${rated.length ? `<section><div class="sec-head"><h2>Top shelf</h2><a class="muted small" href="#/cabinet">See the whole cabinet →</a></div>
    <div class="podium">${rated.slice(0, 3).map(([b, s], i) => `<a class="card" href="#/bottle/${b.id}"><span class="medal">${i + 1}</span><div style="min-width:0;flex:1">${catHTML(b)}<h3>${esc(b.name)}</h3></div>${ring(s, 52)}</a>`).join('')}</div></section>` : ''}
  ${recent.length ? `<section class="card"><div class="sec-head"><h2>Recent pours</h2></div><div class="recent">${recent.map(t => { const b = bottle(t.bottleId); return b ? `<a href="#/bottle/${b.id}">${ring(t.overall, 46)}<div style="min-width:0"><b>${esc(b.name)}</b><div class="muted small">${fmtDate(t.date)}${t.notes ? ' · ' + esc(t.notes.slice(0, 80)) + (t.notes.length > 80 ? '…' : '') : ''}</div></div><span class="muted small">${verdict(t.overall)}</span></a>` : ''; }).join('')}</div></section>` : ''}
  <section><div class="sec-head"><h2>Badges</h2><span class="muted small">${S.badges.length} of ${BADGES.length} earned</span></div>
    <div class="badges">${BADGES.map(([id, ico, n, d]) => `<div class="badge ${S.badges.includes(id) ? 'got' : 'locked'}"><div class="ico">${ico}</div><b>${n}</b><span>${d}</span></div>`).join('')}</div></section>`}`;
}

function gridHTML() {
  let list = S.bottles.filter(b => b.status === ui.tab);
  if (ui.cat !== 'All') list = list.filter(b => b.category === ui.cat);
  if (ui.q) { const q = ui.q.toLowerCase(); list = list.filter(b => [b.name, b.producer, b.region, b.country, b.style, b.agave, b.cask, b.category].join(' ').toLowerCase().includes(q)); }
  const sc = b => bstat(b).avg ?? -1;
  list.sort({ recent: (a, b) => b.addedAt - a.addedAt, score: (a, b) => sc(b) - sc(a), name: (a, b) => a.name.localeCompare(b.name), price: (a, b) => (+b.price || 0) - (+a.price || 0) }[ui.sort]);
  if (!list.length) return `<div class="card empty"><p>${ui.q || ui.cat !== 'All' ? 'Nothing matches that search.' : ui.tab === 'wishlist' ? 'No bottles on the wishlist yet. Add the ones you\'re hunting for.' : ui.tab === 'finished' ? 'No empties yet. Keep pouring.' : 'Nothing on the shelf yet.'}</p></div>`;
  return `<div class="bottles">${list.map(bcard).join('')}</div>`;
}
function viewCabinet() {
  if (!S.bottles.length) return `<h1>The cabinet</h1><section>${emptyCabinet()}</section>`;
  const n = s => S.bottles.filter(b => b.status === s).length;
  const cats = ['All', ...Object.keys(CATS).filter(c => S.bottles.some(b => b.category === c && b.status === ui.tab))];
  if (!cats.includes(ui.cat)) ui.cat = 'All';
  return `<div class="hero"><h1>The cabinet</h1><button class="btn primary" data-act="add-bottle">+ Add a bottle</button></div>
  <div class="toolbar">
    <div class="tabs">${[['shelf', 'On the shelf'], ['finished', 'Finished'], ['wishlist', 'Wishlist']].map(([k, l]) => `<button class="${ui.tab === k ? 'on' : ''}" data-act="tab" data-id="${k}">${l} · ${n(k)}</button>`).join('')}</div>
    <input type="search" id="q" placeholder="Search bottles…" value="${esc(ui.q)}" aria-label="Search bottles">
    <select data-change="sort" aria-label="Sort by">${[['recent', 'Newest first'], ['score', 'Highest score'], ['name', 'Name A–Z'], ['price', 'Price']].map(([k, l]) => `<option value="${k}" ${ui.sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
  </div>
  ${cats.length > 2 ? `<div class="chips" style="margin-bottom:18px">${cats.map(c => `<button class="chip ${ui.cat === c ? 'on' : ''}" data-act="cat" data-id="${c}">${c}</button>`).join('')}</div>` : ''}
  <div id="grid">${gridHTML()}</div>`;
}

function viewBottle(id) {
  const b = bottle(id); if (!b) return `<div class="card empty"><h2>That bottle isn't here</h2><a class="btn" href="#/cabinet">Back to the cabinet</a></div>`;
  const st = bstat(b), agave = famOf(b) === 'agave';
  const facts = [['Producer', b.producer], ['Style', b.style], ['Origin', [b.region, b.country].filter(Boolean).join(', ')],
    ['Age', b.age ? b.age + ' years' : ''], ['Strength', b.abv ? `${b.abv}% · ${Math.round(b.abv * 2)} proof` : ''], ['Price', b.price ? money(b.price) : ''], ['Per pour', b.price ? '$' + (b.price / POURS).toFixed(2) : ''],
    [agave ? 'Agave' : 'Cask', agave ? b.agave : b.cask], [agave ? 'Mezcalero' : '', agave ? b.maker : '']].filter(f => f[0] && f[1]);
  const again = st.ts.filter(t => t.again).length;
  return `<p><a class="muted small" href="#/cabinet">← The cabinet</a></p>
  <div class="detail" style="margin-top:14px">
    <div class="card stage">
      ${photos[b.id] ? `<img src="${photos[b.id]}" alt="${esc(b.name)}">` : ''}
      <div id="stageBottle">${bottleSVG(b)}</div>
      ${b.status === 'wishlist' ? `<p class="muted small" style="margin:12px 0">On the wishlist</p><button class="btn primary" data-act="got-it" data-id="${b.id}">Got it! Move to shelf</button>` : `
      <div class="level"><i id="levelBar" style="width:${b.level ?? 100}%"></i></div>
      <p class="muted small" id="levelText">${b.status === 'finished' ? 'Finished' : (b.level ?? 100) + '% left'}</p>
      ${b.status === 'shelf' ? `<div class="row" style="justify-content:center;margin-top:14px"><button class="btn primary" data-act="pour" data-id="${b.id}">🥃 Pour a dram</button></div>` : ''}`}
    </div>
    <div>
      <div class="card">
        <div class="row between" style="align-items:flex-start;flex-wrap:nowrap">
          <div style="min-width:0">${catHTML(b)}
            <h1 style="margin-top:6px">${esc(b.name)}</h1></div>
          <div style="text-align:center;flex:none">${ring(st.avg, 84)}<div class="small muted">${st.avg == null ? 'Unrated' : verdict(st.avg)}</div></div>
        </div>
        <div class="facts">${facts.map(([l, v]) => `<div><span>${l}</span>${esc(v)}</div>`).join('')}</div>
        ${b.notes ? `<p class="muted" style="margin-top:16px">${esc(b.notes)}</p>` : ''}
        <div class="row" style="margin-top:20px">
          <button class="btn primary" data-act="log" data-id="${b.id}">Log a tasting</button>
          <button class="btn" data-act="fav" data-id="${b.id}">${b.favorite ? '★ Favourite' : '☆ Favourite'}</button>
          <button class="btn" data-act="edit-bottle" data-id="${b.id}">Edit</button>
          <button class="btn ghost danger" data-act="del-bottle" data-id="${b.id}">Delete</button>
        </div>
      </div>
      ${st.ts.length ? `<section class="grid gauto">
        <div class="card"><h2>Flavour profile</h2><p class="muted small">Average across ${st.ts.length} tasting${st.ts.length > 1 ? 's' : ''}</p>${radar([{ values: st.profile, color: colorOf(b), label: b.name }])}</div>
        <div class="card"><h2>Flavour wheel</h2><p class="muted small">Every note you've picked out</p>${wheel(st.tags)}</div>
        ${st.ts.length > 1 ? trendCard(st.ts) : ''}
      </section>` : ''}
      ${b.status === 'wishlist' ? '' : guestSection(b, st)}
      <section class="card"><div class="sec-head"><h2>Tasting notes</h2><span class="muted small">${st.ts.length ? `${again} of ${st.ts.length} "would pour again"` : ''}</span></div>
        ${st.ts.length ? st.ts.map(t => `<div class="tasting">${ring(t.overall, 60)}<div style="min-width:0">
          <div class="row between"><b>${fmtDate(t.date)} <span class="muted small" style="font-weight:400">· ${esc(t.serve || 'Neat')}${t.withWho ? ' · with ' + esc(t.withWho) : ''}${t.occasion ? ' · ' + esc(t.occasion) : ''}</span></b>
            <span><button class="btn sm ghost" data-act="share" data-id="${t.id}">Share</button> <button class="btn sm ghost" data-act="edit-tasting" data-id="${t.id}">Edit</button> <button class="btn sm ghost danger" data-act="del-tasting" data-id="${t.id}">Delete</button></span></div>
          <div class="bars">${[...SCORE, ['value', 'Value']].map(([k, l]) => `<div>${l}<u><i style="width:${(+t.scores[k] || 0) * 10}%"></i></u><b>${t.scores[k] ?? '–'}</b></div>`).join('')}</div>
          <div>${(t.tags || []).map(tagHTML).join('')}</div>
          ${t.notes ? `<blockquote>${esc(t.notes)}</blockquote>` : ''}
          ${t.again ? '<p class="small" style="margin-top:8px;color:var(--gold)">✓ Would pour again</p>' : ''}
        </div></div>`).join('') : `<p class="muted">No tastings yet. Pour one and write down what you find.</p>`}
      </section>
    </div>
  </div>`;
}

function viewStats() {
  const ts = S.tastings.filter(t => bottle(t.bottleId));
  if (!ts.length) return `<h1>Stats</h1><section class="card empty"><h2>Nothing to chart yet</h2><p>Log a few tastings and this page fills in with your scores, your favourite styles and the shape of your palate.</p><div class="row"><button class="btn primary" data-act="log">Log a tasting</button></div></section>`;
  const bins = ['<60', '60', '65', '70', '75', '80', '85', '90', '95'], counts = bins.map(() => 0);
  ts.forEach(t => counts[t.overall < 60 ? 0 : Math.min(8, Math.floor((t.overall - 60) / 5) + 1)]++);
  const maxC = Math.max(...counts);
  const byCat = {}; ts.forEach(t => { const b = bottle(t.bottleId); (byCat[b.category] = byCat[b.category] || []).push(t.overall); });
  const catRows = Object.entries(byCat).map(([c, v]) => [c, avg(v), v.length]).sort((a, b) => b[1] - a[1]);
  const profiled = ts.filter(t => t.profile), loved = profiled.filter(t => t.overall >= 85), palSrc = loved.length >= 2 ? loved : profiled;
  const pal = {}; AXES.forEach(([k]) => pal[k] = avg(palSrc.map(t => +t.profile[k] || 0)));
  const tags = {}; ts.forEach(t => (t.tags || []).forEach(x => tags[x] = (tags[x] || 0) + 1));
  const pts = S.bottles.map(b => ({ b, s: bstat(b).avg })).filter(p => p.s != null && +p.b.price > 0);
  const months = []; const now = new Date();
  for (let i = 11; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1), k = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; months.push([d.toLocaleDateString(undefined, { month: 'short' }), ts.filter(t => t.date.startsWith(k)).length]); }
  const maxM = Math.max(1, ...months.map(m => m[1]));
  const value = pts.filter(p => p.s >= 75).sort((a, b) => b.s / Math.sqrt(b.b.price) - a.s / Math.sqrt(a.b.price)).slice(0, 4);
  let scatter = '';
  if (pts.length >= 2) {
    const W = 560, H = 260, L = 34, B = 26, maxP = Math.max(...pts.map(p => +p.b.price)) * 1.08, minS = Math.min(60, ...pts.map(p => p.s)) - 2;
    const x = p => L + (p / maxP) * (W - L - 12), y = s => 8 + (1 - (s - minS) / (100 - minS)) * (H - B - 8);
    const fams = [...new Set(pts.map(p => famOf(p.b)))];
    for (let s = Math.ceil(minS / 10) * 10; s <= 100; s += 10) scatter += `<line x1="${L}" x2="${W - 12}" y1="${y(s)}" y2="${y(s)}"/><text x="${L - 6}" y="${y(s)}" text-anchor="end" dominant-baseline="middle">${s}</text>`;
    [0, .25, .5, .75, 1].forEach(f => scatter += `<text x="${x(maxP / 1.08 * f)}" y="${H - 6}" text-anchor="middle">$${Math.round(maxP / 1.08 * f)}</text>`);
    pts.forEach(p => scatter += `<circle cx="${f1(x(+p.b.price))}" cy="${f1(y(p.s))}" r="7" fill="${colorOf(p.b)}" data-tip="${esc(p.b.name)}|${p.s} points · ${money(p.b.price)}" data-go="#/bottle/${p.b.id}"/>`);
    scatter = `<svg class="scatter" viewBox="0 0 ${W} ${H}" role="img" aria-label="Score against price">${scatter}</svg>
      <div class="legend">${fams.map(f => `<span><i style="--c:${FAM[f].color}"></i>${FAM[f].label}</span>`).join('')}</div>`;
  }
  return `<h1>Stats</h1><p class="muted" style="margin-top:6px">${ts.length} tastings across ${new Set(ts.map(t => t.bottleId)).size} bottles.</p>
  <section class="grid g2">
    <div class="card"><h2>How you score</h2><p class="muted small">Number of tastings in each score band</p>
      <div class="hist" style="margin-top:14px">${counts.map((c, i) => `<div data-tip="${i === 0 ? 'Under 60' : bins[i] + '–' + (i === 8 ? 100 : +bins[i] + 4)}|${c} tasting${c === 1 ? '' : 's'}"><b>${c || ''}</b><i style="height:${c / maxC * 82}%"></i></div>`).join('')}</div>
      <div class="axis">${bins.map(b => `<span>${b}</span>`).join('')}</div></div>
    <div class="card"><h2>The shape of your palate</h2><p class="muted small">${loved.length >= 2 ? 'Average profile of everything you scored 85 or higher' : 'Average profile of everything you\'ve tasted'}</p>${radar([{ values: pal, color: '#e0a243', label: 'Your palate' }])}</div>
  </section>
  <section class="grid g2">
    <div class="card"><h2>By style</h2><p class="muted small">Average score, and how many tastings</p>
      <div class="hbars" style="margin-top:16px">${catRows.map(([c, a, n]) => `<div data-tip="${esc(c)}|Average ${f1(a)} over ${n} tasting${n > 1 ? 's' : ''}"><span>${esc(c)}</span><u><i style="width:${Math.max(4, (a - 50) * 2)}%;--c:${FAM[(CATS[c] || CATS.Other).fam].color}"></i></u><span><b style="color:var(--text)">${f1(a)}</b> · ${n}</span></div>`).join('')}</div></div>
    <div class="card"><h2>Pours per month</h2><p class="muted small">The last twelve months</p>
      <div class="hist" style="margin-top:14px">${months.map(([m, c]) => `<div data-tip="${m}|${c} tasting${c === 1 ? '' : 's'}"><b>${c || ''}</b><i style="height:${c / maxM * 82}%"></i></div>`).join('')}</div>
      <div class="axis">${months.map(m => `<span>${m[0]}</span>`).join('')}</div></div>
  </section>
  <section class="grid g2">
    <div class="card"><h2>Flavours you find most</h2><p class="muted small">Across every tasting</p>${wheel(tags)}</div>
    <div class="card"><h2>Does price buy points?</h2><p class="muted small">Each dot is a bottle — score up the side, price along the bottom</p>
      ${scatter || '<p class="muted small" style="padding:30px 0">Add prices to at least two rated bottles to see this.</p>'}
      ${value.length ? `<h3 style="margin:18px 0 6px">Best value</h3>${value.map(p => `<a class="row between" style="padding:6px 0" href="#/bottle/${p.b.id}"><span>${esc(p.b.name)}</span><span class="muted small">${p.s} pts · ${money(p.b.price)}</span></a>`).join('')}` : ''}</div>
  </section>`;
}

function viewCompare() {
  const rated = S.bottles.filter(b => bstat(b).avg != null);
  if (rated.length < 2) return `<h1>Compare</h1>${cmpTabs('compare')}<section class="card empty"><h2>Two rated bottles needed</h2><p>Once you've logged tastings for at least two bottles, you can put them head to head here.</p></section>`;
  if (!rated.some(b => b.id === ui.cmpA)) ui.cmpA = rated[0].id;
  if (!rated.some(b => b.id === ui.cmpB) || ui.cmpB === ui.cmpA) ui.cmpB = rated.find(b => b.id !== ui.cmpA).id;
  const A = bottle(ui.cmpA), B = bottle(ui.cmpB), sa = bstat(A), sb = bstat(B), ca = '#e0a243', cb = '#3fb7c9';
  const sel = (k, cur) => `<select data-change="${k}" aria-label="Bottle">${rated.map(b => `<option value="${b.id}" ${b.id === cur ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select>`;
  const comp = (ts, k) => f1(avg(ts.map(t => +t.scores[k] || 0)));
  const rows = [['Overall', sa.avg, sb.avg], ...[...SCORE, ['value', 'Value']].map(([k, l]) => [l, comp(sa.ts, k), comp(sb.ts, k)]),
    ['Style', A.category, B.category], ['Strength', A.abv ? A.abv + '%' : '—', B.abv ? B.abv + '%' : '—'], ['Price', money(A.price), money(B.price)], ['Tastings', String(sa.ts.length), String(sb.ts.length)]];
  const win = (a, b) => typeof a === 'number' && typeof b === 'number' && a > b ? ' style="color:var(--gold);font-weight:600"' : '';
  const top = s => Object.entries(s.tags).sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => tagHTML(x[0])).join('') || '<span class="muted small">No notes yet</span>';
  return `<h1>Compare</h1>${cmpTabs('compare')}
  <section class="grid g2">
    <div class="card"><div class="grid g2" style="margin-bottom:10px"><label class="f"><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${ca};margin-right:6px"></i>First bottle</span>${sel('cmpA', A.id)}</label>
      <label class="f"><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${cb};margin-right:6px"></i>Second bottle</span>${sel('cmpB', B.id)}</label></div>
      ${radar([{ values: sa.profile, color: ca, label: A.name }, { values: sb.profile, color: cb, label: B.name }])}
      <div class="legend"><span><i style="--c:${ca}"></i>${esc(A.name)}</span><span><i style="--c:${cb}"></i>${esc(B.name)}</span></div></div>
    <div class="card"><table><thead><tr><th></th><th>${esc(A.name)}</th><th>${esc(B.name)}</th></tr></thead><tbody>
      ${rows.map(([l, a, b]) => `<tr><th>${l}</th><td${win(a, b)}>${esc(a ?? '—')}</td><td${win(b, a)}>${esc(b ?? '—')}</td></tr>`).join('')}
      <tr><th>Top notes</th><td>${top(sa)}</td><td>${top(sb)}</td></tr></tbody></table></div>
  </section>`;
}

function viewGuide() {
  const d = (t, body) => `<details><summary>${t}</summary>${body}</details>`;
  return `<h1>Field guide</h1><p class="muted" style="margin-top:6px">A short reference for the shelf. Nothing here is a rule — your palate is the only judge that matters.</p>
  <section class="grid g2 guide">
    <div class="card"><div class="eyebrow">How to taste</div><h2 style="margin:6px 0 10px">Four steps, no hurry</h2>
      ${d('1 · Look', '<p>Tilt the glass. Colour hints at cask and age in whiskey; in mezcal, look for the "pearls" — bubbles that linger after a shake suggest strength around 45–55%.</p>')}
      ${d('2 · Nose', '<p>Keep your mouth slightly open and approach slowly. First pass is alcohol; the second and third are where fruit, smoke and spice show up.</p>')}
      ${d('3 · Palate', '<p>Take a small first sip just to wake things up. On the second, let it coat your tongue and note the order flavours arrive in, and the weight — thin, oily, creamy.</p>')}
      ${d('4 · Finish', '<p>How long does it last, and what\'s left behind? A few drops of water can open a strong whiskey right up — try it before and after.</p>')}
      ${d('How the score works', '<p>Each tasting is scored out of 10 for <b>nose</b> (25%), <b>palate</b> (35%), <b>finish</b> (25%) and <b>balance</b> (15%), giving a mark out of 100. <b>Value</b> is tracked separately so a pricey bottle can still be great.</p><ul><li><b>95+</b> Legendary</li><li><b>90–94</b> Outstanding</li><li><b>85–89</b> Excellent</li><li><b>80–84</b> Very good</li><li><b>70–79</b> Solid</li><li><b>60–69</b> Passable</li><li><b>Under 60</b> Drain pour</li></ul>')}
    </div>
    <div class="card"><div class="eyebrow">Whiskey</div><h2 style="margin:6px 0 10px">The main families</h2>
      ${d('Bourbon', '<p>American, at least <b>51% corn</b>, aged in <b>new charred oak</b>. Expect vanilla, caramel and baking spice. "Bottled-in-bond" means 100 proof, one distillery, one season, at least four years old.</p>')}
      ${d('Rye', '<p>At least <b>51% rye</b> in the US. Drier and spicier than bourbon — pepper, mint, dill — and the backbone of a proper Manhattan.</p>')}
      ${d('Scotch', '<p>Made in Scotland and aged at least <b>three years</b> in oak. <b>Islay</b> is the home of peat smoke and sea spray; <b>Speyside</b> leans to orchard fruit and sherry; the <b>Highlands</b> cover everything in between.</p>')}
      ${d('Irish', '<p>Often triple-distilled and soft. <b>Single pot still</b> — malted and unmalted barley together — is the distinctly Irish style: creamy, spicy, full.</p>')}
      ${d('Japanese', '<p>Built on the Scotch model with a focus on precision and blending. Mizunara oak, when used, gives sandalwood and incense notes.</p>')}
    </div>
    <div class="card"><div class="eyebrow">Mezcal</div><h2 style="margin:6px 0 10px">Agave, fire and patience</h2>
      ${d('What makes it mezcal', '<p>Tequila can only be made from blue Weber agave. Mezcal can come from <b>dozens of agave species</b>, and the hearts are traditionally roasted in an <b>earthen pit</b> over wood and hot stones — which is where the smoke comes from.</p>')}
      ${d('Agaves worth knowing', '<ul><li><b>Espadín</b> — the workhorse; roughly 6–8 years to mature. Sweet roasted agave, gentle smoke.</li><li><b>Tobalá</b> — small, wild, slow. Floral, fruity, rich.</li><li><b>Tepeztate</b> — can take 25 years or more. Intensely green: jalapeño, herbs, minerals.</li><li><b>Madrecuishe</b> — tall and stalky. Dry, earthy, mineral.</li><li><b>Arroqueño</b> — huge plants; chocolate, baking spice, vegetal depth.</li></ul>')}
      ${d('Words on the label', '<p><b>Joven</b> is unaged (most good mezcal is). <b>Artesanal</b> means pit-roasted, crushed by tahona stone or hand, distilled in copper or clay. <b>Ancestral</b> is stricter still: clay pot stills, no machinery. An <b>ensamble</b> blends several agaves.</p>')}
      ${d('How to drink it', '<p>Sip, never shoot. A small first "kiss" to acclimatise, then proper sips from a wide <b>copita</b> or veladora glass. Orange slices and sal de gusano on the side are traditional.</p>')}
    </div>
    <div class="card"><div class="eyebrow">Vocabulary</div><h2 style="margin:6px 0 10px">Putting names to flavours</h2>
      <p class="muted small" style="margin-bottom:12px">The notes you can pick from when logging a tasting, by family.</p>
      ${FLAVORS.map(f => `<p style="margin-top:10px"><span class="cat" style="--c:${f.c}">${f.g}</span></p><div>${f.t.map(tagHTML).join('')}</div>`).join('')}
    </div>
  </section>`;
}

function viewSettings() {
  const hasSamples = S.bottles.some(b => b.sample);
  return `<h1>Settings</h1>
  <section class="grid g2">
    <div class="card"><h2>Your name</h2><p class="muted small" style="margin:4px 0 12px">Used for the greeting on the home page.</p>
      <form id="nameForm" class="row" style="flex-wrap:nowrap"><input type="text" name="name" value="${esc(S.profile.name)}" placeholder="Your name" aria-label="Your name"><button class="btn primary">Save</button></form></div>
    <div class="card"><h2>Back up your ledger</h2><p class="muted small" style="margin:4px 0 12px">Everything is stored in this browser on this device. Save a backup file now and then, and use it to move to a new phone or computer.</p>
      <div class="row"><button class="btn primary" data-act="export">Download backup</button><button class="btn" data-act="import">Restore from backup</button><button class="btn" data-act="csv">Tastings as spreadsheet</button></div>
      <input type="file" id="importFile" accept="application/json,.json" hidden></div>
    ${extraSettings()}
    <div class="card"><h2>Sample bottles</h2><p class="muted small" style="margin:4px 0 12px">A handful of well-known bottles with example tastings, to see how the charts fill in.</p>
      <div class="row">${hasSamples ? '<button class="btn" data-act="clear-samples">Remove the samples</button>' : '<button class="btn" data-act="samples">Add sample bottles</button>'}</div></div>
    <div class="card"><h2>Start over</h2><p class="muted small" style="margin:4px 0 12px">Erase every bottle, tasting and photo on this device. This can't be undone — download a backup first.</p>
      <div class="row"><button class="btn danger" data-act="reset">Erase everything</button></div></div>
  </section>`;
}

/* ================================================================
   Router
================================================================ */
function render() {
  const [route, arg] = location.hash.replace(/^#\/?/, '').split('/');
  const views = { '': viewHome, cabinet: viewCabinet, bottle: () => viewBottle(arg), stats: () => viewStats() + moneyHTML(), compare: viewCompare, flight: () => viewFlight(arg), guide: viewGuide, settings: viewSettings };
  applyText();
  clipN = 0;
  $('#app').innerHTML = (views[route] || viewHome)();
  const active = route === 'bottle' ? 'cabinet' : route === 'flight' ? 'compare' : (views[route] ? route : '');
  $('#nav').innerHTML = NAV.map(([r, l, i]) => `<a href="#/${r}" class="${r === active ? 'on' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[i]}</svg><span>${l}</span></a>`).join('');
  document.title = "Doc's Spirit Log";
}
addEventListener('hashchange', () => { render(); scrollTo(0, 0); });

/* ================================================================
   Forms
================================================================ */
const modal = $('#modal');
function openModal(html) { modal.innerHTML = html; if (!modal.open) modal.showModal(); modal.scrollTop = 0; }
let pendingPhoto; // undefined = untouched, null = removed, string = new
const field = (label, name, val, attrs = '', cls = '') => `<label class="f ${cls}">${label}<input name="${name}" value="${esc(val ?? '')}" ${attrs || 'type="text"'}></label>`;

function bottleForm(id, preset = {}) {
  const b = bottle(id) || Object.assign({ category: 'Bourbon', status: ui.tab === 'wishlist' ? 'wishlist' : 'shelf', level: 100 }, preset);
  pendingPhoto = undefined;
  const fam = famOf(b);
  openModal(`<form id="bottleForm" class="${fam === 'agave' ? 'fam-agave' : ''}" data-id="${id || ''}">
    <header><h2>${id ? 'Edit bottle' : 'Add a bottle'}</h2><button type="button" class="x" data-act="close" aria-label="Close">×</button></header>
    <div class="body">
      <div class="acwrap"><label class="f">Name *<input id="bName" name="name" value="${esc(b.name ?? '')}" type="text" required placeholder="Start typing, e.g. Lagavulin" autocomplete="off"></label><div class="ac" id="ac" hidden></div></div>
      <p class="small muted" id="acNote" hidden style="margin-top:-8px">Details filled in from the built-in catalogue. Check them against your label.</p>
      <div class="fg">${field('Distillery / producer', 'producer', b.producer)}
        <label class="f">Category<select name="category">${Object.keys(CATS).map(c => `<option ${c === b.category ? 'selected' : ''}>${c}</option>`).join('')}</select></label></div>
      <div class="fg fg3">${field('Style', 'style', b.style, 'type="text" placeholder="Single malt, joven…"')}${field('Country', 'country', b.country)}${field('Region', 'region', b.region, 'type="text" placeholder="Islay, Oaxaca…"')}</div>
      <div class="fg fg3">${field('Age (years)', 'age', b.age, 'type="number" min="0" max="100" step="1" inputmode="numeric"', 'only-whiskey')}
        ${field('Agave (maguey)', 'agave', b.agave, 'type="text" placeholder="Espadín, Tobalá…"', 'only-agave')}
        ${field('ABV %', 'abv', b.abv, 'type="number" min="0" max="96" step="0.1" inputmode="decimal"')}${field('Price ($)', 'price', b.price, 'type="number" min="0" step="1" inputmode="decimal"')}</div>
      ${field('Cask / finish', 'cask', b.cask, 'type="text" placeholder="Ex-bourbon, sherry, port…"', 'only-whiskey')}
      ${field('Mezcalero / maker', 'maker', b.maker, 'type="text"', 'only-agave')}
      <div class="fg"><label class="f">Where is it?<select name="status">${[['shelf', 'On the shelf'], ['wishlist', 'Wishlist — want to try'], ['finished', 'Finished']].map(([k, l]) => `<option value="${k}" ${b.status === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label class="f">How full? <span id="levelOut" style="color:var(--gold)">${b.level ?? 100}%</span><input type="range" name="level" min="0" max="100" step="5" value="${b.level ?? 100}"></label></div>
      <label class="f">Notes<textarea name="notes" rows="2" placeholder="Where you found it, the story behind it…">${esc(b.notes)}</textarea></label>
      <div class="row"><img class="photo-prev" id="photoPrev" src="${(id && photos[id]) || ''}" alt="" ${id && photos[id] ? '' : 'hidden'}>
        <label class="btn">📷 ${id && photos[id] ? 'Change photo' : 'Add a photo'}<input type="file" id="photoIn" accept="image/*" hidden></label>
        <button type="button" class="btn ghost" id="photoRm" data-act="rm-photo" ${id && photos[id] ? '' : 'hidden'}>Remove photo</button></div>
    </div>
    <footer><button type="button" class="btn ghost" data-act="close">Cancel</button><button class="btn primary">${id ? 'Save changes' : 'Add to cabinet'}</button></footer></form>`);
}
function saveBottle(form) {
  const fd = new FormData(form), id = form.dataset.id, num = k => fd.get(k) === '' || fd.get(k) == null ? '' : +fd.get(k);
  const data = { name: fd.get('name').trim(), producer: fd.get('producer').trim(), category: fd.get('category'), style: fd.get('style').trim(), country: fd.get('country').trim(), region: fd.get('region').trim(),
    age: num('age'), abv: num('abv'), price: num('price'), cask: fd.get('cask').trim(), agave: fd.get('agave').trim(), maker: fd.get('maker').trim(), status: fd.get('status'), level: +fd.get('level'), notes: fd.get('notes').trim() };
  if (!data.name) return;
  if (data.status === 'finished') data.level = 0;
  if (data.status === 'shelf' && data.level === 0) data.level = 5;
  let b = bottle(id);
  if (b) Object.assign(b, data); else { b = Object.assign({ id: uid(), addedAt: Date.now() }, data); S.bottles.push(b); }
  if (pendingPhoto === null) { delete photos[b.id]; idb.del(b.id); }
  else if (pendingPhoto) { photos[b.id] = pendingPhoto; idb.set(b.id, pendingPhoto); }
  if (pendingPhoto !== undefined) Sync.photo(b.id, pendingPhoto);
  save(); modal.close();
  if (!id) { ui.tab = b.status; location.hash = '#/bottle/' + b.id; toast('🍾', 'Added to the cabinet', b.name); }
  render(); checkBadges();
}
function readPhoto(file) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .82));
    };
    img.onerror = rej; img.src = url;
  });
}

function tastingForm(tid, bottleId) {
  const t = S.tastings.find(x => x.id === tid) || { bottleId, date: today(), serve: 'Neat', scores: { nose: 7, palate: 7, finish: 7, balance: 7, value: 7 }, profile: Object.fromEntries(AXES.map(([k]) => [k, 2])), tags: [], again: false };
  const list = S.bottles.filter(b => b.status !== 'wishlist' || b.id === t.bottleId);
  if (!list.length) { toast('🍾', 'Add a bottle first', 'Then you can log a tasting for it.'); return bottleForm(); }
  const b = bottle(t.bottleId);
  if (b && famOf(b) === 'agave' && !tid) t.serve = 'In a copita';
  const slider = (grp, k, l, v, max, step) => `<label class="slider">${l}<input type="range" name="${grp}.${k}" min="0" max="${max}" step="${step}" value="${v}"><output>${v}</output></label>`;
  openModal(`<form id="tastingForm" data-id="${tid || ''}">
    <header><h2>${tid ? 'Edit tasting' : 'Log a tasting'}</h2><button type="button" class="x" data-act="close" aria-label="Close">×</button></header>
    <div class="body">
      <div class="fg fg3"><label class="f">Bottle<select name="bottleId" required>${list.map(x => `<option value="${x.id}" ${x.id === t.bottleId ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
        ${field('Date', 'date', t.date, 'type="date" required')}
        <label class="f">How<select name="serve">${SERVES.map(s => `<option ${s === t.serve ? 'selected' : ''}>${s}</option>`).join('')}</select></label></div>
      <fieldset><legend>The score</legend><div class="live">
        <div style="text-align:center"><div class="big" id="liveScore">70</div><div class="muted" id="liveVerdict">Solid</div></div>
        <div class="grid" style="gap:4px">${SCORE.map(([k, l]) => slider('s', k, l, t.scores[k], 10, .5)).join('')}${slider('s', 'value', 'Value', t.scores.value ?? 7, 10, .5)}</div></div></fieldset>
      <fieldset><legend>Flavour profile</legend><div class="live">
        <div id="liveRadar"></div>
        <div class="grid" style="gap:2px">${AXES.map(([k, l]) => slider('p', k, l, (t.profile || {})[k] ?? 2, 5, .5)).join('')}</div></div></fieldset>
      <fieldset><legend>What did you find?</legend><div class="tg">${FLAVORS.map(f => `<b>${f.g}</b><div class="chips" style="gap:6px">${f.t.map(x => `<label class="pickchip" style="--c:${f.c}"><input type="checkbox" name="tags" value="${x}" ${t.tags.includes(x) ? 'checked' : ''}><span>${x}</span></label>`).join('')}</div>`).join('')}</div></fieldset>
      <label class="f">Tasting notes<textarea name="notes" rows="3" placeholder="In your own words…">${esc(t.notes)}</textarea></label>
      <div class="fg">${field('Shared with', 'withWho', t.withWho, 'type="text" placeholder="Who was there?"')}${field('Occasion', 'occasion', t.occasion, 'type="text" placeholder="Birthday, Tuesday night…"')}</div>
      <label class="row" style="cursor:pointer"><input type="checkbox" name="again" ${t.again ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--amber)"> I'd pour this again</label>
    </div>
    <footer><button type="button" class="btn ghost" data-act="close">Cancel</button><button class="btn primary">Save tasting</button></footer></form>`);
  liveTasting();
}
function readTasting(form) {
  const fd = new FormData(form), scores = {}, profile = {};
  [...SCORE, ['value']].forEach(([k]) => scores[k] = +fd.get('s.' + k));
  AXES.forEach(([k]) => profile[k] = +fd.get('p.' + k));
  return { bottleId: fd.get('bottleId'), date: fd.get('date') || today(), serve: fd.get('serve'), scores, profile, tags: fd.getAll('tags'), notes: fd.get('notes').trim(), withWho: fd.get('withWho').trim(), occasion: fd.get('occasion').trim(), again: fd.get('again') === 'on', overall: calcScore(scores) };
}
function liveTasting() {
  const form = $('#tastingForm'); if (!form) return;
  $$('.slider', form).forEach(l => $('output', l).textContent = $('input', l).value);
  const t = readTasting(form), b = bottle(t.bottleId);
  $('#liveScore').textContent = t.overall; $('#liveScore').style.color = scoreColor(t.overall); $('#liveVerdict').textContent = verdict(t.overall);
  $('#liveRadar').innerHTML = radar([{ values: t.profile, color: b ? colorOf(b) : '#e0a243', label: 'This pour' }], 240);
}
function saveTasting(form) {
  const id = form.dataset.id, data = readTasting(form), ex = S.tastings.find(t => t.id === id);
  if (ex) Object.assign(ex, data); else S.tastings.push(Object.assign({ id: uid() }, data));
  save(); modal.close();
  if (location.hash !== '#/bottle/' + data.bottleId) location.hash = '#/bottle/' + data.bottleId; else render();
  if (!ex) toast('🥃', `${data.overall} — ${verdict(data.overall)}`, bottle(data.bottleId).name);
  checkBadges();
}

/* ================================================================
   Actions
================================================================ */
function pickPour(mood) {
  const pool = S.bottles.filter(b => b.status === 'shelf' && (b.level ?? 100) > 0);
  if (!pool.length) { ui.pick = null; return toast('🫗', 'Nothing open on the shelf', 'Add a bottle first.'); }
  const label = { smoke: 'smokiest', sweet: 'sweetest', spice: 'spiciest', fruit: 'fruitiest' }[mood];
  let cands = pool.map(b => ({ b, st: bstat(b) })), choice, why;
  if (mood === 'new') {
    const fresh = cands.filter(c => !c.st.ts.length);
    if (fresh.length) { choice = fresh[Math.floor(Math.random() * fresh.length)]; why = "You haven't logged a tasting for this one yet. Tonight's the night."; }
    else { choice = cands.sort((a, b) => a.st.ts[0].date.localeCompare(b.st.ts[0].date))[0]; why = `Everything's been tasted — but it's been a while since this one (${fmtDate(choice.st.ts[0].date)}).`; }
  } else if (label) {
    const tasted = cands.filter(c => c.st.ts.length).sort((a, b) => b.st.profile[mood] - a.st.profile[mood]);
    const top = tasted.filter(c => c.st.profile[mood] >= Math.max(2.5, (tasted[0] || { st: { profile: {} } }).st.profile[mood] - 1)).slice(0, 3);
    if (top.length) { choice = top[Math.floor(Math.random() * top.length)]; why = `One of the ${label} things on your shelf — you rated it ${f1(choice.st.profile[mood])}/5 for ${AXES.find(a => a[0] === mood)[1].toLowerCase()}.`; }
    else { choice = cands[Math.floor(Math.random() * cands.length)]; why = `Nothing on the shelf has been rated as especially ${label.replace('iest', 'y').replace('est', '')} yet, so here's a wildcard.`; }
  } else {
    if (cands.length > 1 && ui.pick) cands = cands.filter(c => c.b.id !== ui.pick.id);
    choice = cands[Math.floor(Math.random() * cands.length)];
    why = choice.st.avg != null ? `Luck of the draw. You gave it ${choice.st.avg} last time.` : 'Luck of the draw — and a chance to write the first note.';
  }
  ui.pick = { id: choice.b.id, why }; render();
}
function pour(id) {
  const b = bottle(id); if (!b) return;
  const prev = { level: b.level ?? 100, status: b.status };
  const undo = { label: 'Undo', fn: () => { b.level = prev.level; b.status = prev.status; save(); render(); } };
  b.level = Math.max(0, (b.level ?? 100) - 6);
  const liq = $('#stageBottle .liquid'); if (liq) liq.style.transform = `translateY(${(100 - b.level) / 100 * +liq.dataset.span}px)`;
  $('#levelBar').style.width = b.level + '%';
  if (b.level === 0) { b.status = 'finished'; save(); toast('🪦', 'Bottle finished', `${b.name} — a moment of silence.`, undo); setTimeout(render, 1200); checkBadges(); return; }
  $('#levelText').textContent = b.level + '% left'; save();
  toast('🥃', 'Sláinte!', b.level <= 15 ? 'Running low — time to restock?' : 'One dram poured.', undo);
}
const SAMPLES = [
  { name: 'Lagavulin 16', producer: 'Lagavulin', category: 'Scotch', style: 'Islay single malt', country: 'Scotland', region: 'Islay', age: 16, abv: 43, price: 110, cask: 'Ex-bourbon & sherry', level: 60,
    t: [[9, 9, 9.5, 9, 7, { sweet: 2, fruit: 2, floral: 0, spice: 2, oak: 3, smoke: 5, earth: 3, body: 4 }, ['peat', 'campfire', 'brine', 'dried fruit', 'iodine'], 'Bonfire on a beach. Sweet sherry underneath all that smoke, and a finish that goes on for minutes.', 20]] },
  { name: 'Buffalo Trace', producer: 'Buffalo Trace', category: 'Bourbon', style: 'Kentucky straight bourbon', country: 'USA', region: 'Kentucky', abv: 45, price: 30, level: 35,
    t: [[8, 8.5, 7.5, 8.5, 9.5, { sweet: 4, fruit: 2.5, floral: 1, spice: 2.5, oak: 3, smoke: 0, earth: 0.5, body: 3 }, ['vanilla', 'caramel', 'brown sugar', 'cherry', 'oak'], 'Does everything right for the money. Vanilla and toffee up front, a little cherry, easy finish.', 45],
        [8.5, 9, 8, 9, 9.5, { sweet: 4, fruit: 3, floral: 1, spice: 2, oak: 3, smoke: 0, earth: 0, body: 3 }, ['vanilla', 'toffee', 'cherry', 'cinnamon'], 'Even better than I remembered.', 8]] },
  { name: 'Redbreast 12', producer: 'Midleton', category: 'Irish', style: 'Single pot still', country: 'Ireland', region: 'Co. Cork', age: 12, abv: 40, price: 70, cask: 'Bourbon & oloroso sherry', level: 80,
    t: [[9, 9, 8.5, 9.5, 8, { sweet: 3.5, fruit: 4, floral: 2, spice: 3, oak: 2.5, smoke: 0, earth: 0.5, body: 4 }, ['dried fruit', 'honey', 'ginger', 'nutty', 'stone fruit'], 'Fruitcake in a glass. Creamy, spicy, wonderfully balanced.', 30]] },
  { name: 'Rittenhouse Rye', producer: 'Heaven Hill', category: 'Rye', style: 'Bottled-in-bond straight rye', country: 'USA', region: 'Kentucky', abv: 50, price: 30, level: 50,
    t: [[7.5, 8, 8, 7.5, 9, { sweet: 2.5, fruit: 1.5, floral: 0.5, spice: 4.5, oak: 3, smoke: 0, earth: 1, body: 3.5 }, ['rye spice', 'black pepper', 'cinnamon', 'chocolate', 'oak'], 'Punchy and peppery. A bit hot neat but brilliant in a Manhattan.', 60]] },
  { name: 'Del Maguey Vida', producer: 'Del Maguey', category: 'Mezcal', style: 'Joven · Artesanal', country: 'Mexico', region: 'Oaxaca', agave: 'Espadín', abv: 42, price: 40, level: 70,
    t: [[8, 8, 8, 8, 8.5, { sweet: 2, fruit: 3, floral: 1.5, spice: 2.5, oak: 0, smoke: 3.5, earth: 4, body: 3 }, ['roasted agave', 'mesquite', 'citrus', 'tropical', 'mineral'], 'Smoky but bright — grilled pineapple, lime peel, a sandy mineral edge. Great introduction to mezcal.', 14]] },
  { name: 'Yamazaki 12', producer: 'Suntory', category: 'Japanese', style: 'Single malt', country: 'Japan', region: 'Osaka', age: 12, abv: 43, price: 160, status: 'wishlist', level: 100, t: [] },
];
function addSamples() {
  SAMPLES.forEach((s, i) => {
    const { t, ...b } = s, id = uid();
    S.bottles.push(Object.assign({ id, status: 'shelf', addedAt: Date.now() - i * 1000, sample: true }, b));
    t.forEach(([nose, palate, finish, balance, value, profile, tags, notes, ago]) => {
      const d = new Date(Date.now() - ago * 864e5), scores = { nose, palate, finish, balance, value };
      S.tastings.push({ id: uid(), bottleId: id, date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, serve: b.category === 'Mezcal' ? 'In a copita' : 'Neat', scores, profile, tags, notes, withWho: '', occasion: '', again: true, overall: calcScore(scores), sample: true });
    });
  });
  save(); checkBadges(true); render(); toast('🍾', 'Samples added', 'Remove them any time in Settings.');
}
function download(name, text, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function delBottle(id) {
  const b = bottle(id); if (!b || !confirm(`Delete "${b.name}" and all of its tasting notes? This can't be undone.`)) return;
  S.bottles = S.bottles.filter(x => x.id !== id); S.tastings = S.tastings.filter(t => t.bottleId !== id); S.guests = S.guests.filter(g => g.bottleId !== id);
  if (photos[id]) { delete photos[id]; idb.del(id); Sync.photo(id, null); }
  save(); location.hash = '#/cabinet';
}

const ACT = {
  'close': () => modal.close(),
  'add-bottle': () => bottleForm(),
  'edit-bottle': id => bottleForm(id),
  'del-bottle': delBottle,
  'log': id => tastingForm(null, id || (S.bottles.find(b => b.status === 'shelf') || {}).id),
  'edit-tasting': id => tastingForm(id),
  'del-tasting': id => { if (confirm('Delete this tasting note?')) { S.tastings = S.tastings.filter(t => t.id !== id); save(); render(); } },
  'pour': pour,
  'fav': id => { const b = bottle(id); b.favorite = !b.favorite; save(); render(); },
  'got-it': id => { const b = bottle(id); b.status = 'shelf'; b.level = 100; b.addedAt = Date.now(); save(); render(); confetti(); toast('🎉', 'The hunt is over', `${b.name} is on the shelf.`); checkBadges(); },
  'tab': id => { ui.tab = id; ui.cat = 'All'; render(); },
  'cat': id => { ui.cat = id; render(); },
  'mood': pickPour,
  'rm-photo': () => { pendingPhoto = null; $('#photoPrev').hidden = true; $('#photoRm').hidden = true; },
  'samples': addSamples,
  'clear-samples': () => { const ids = S.bottles.filter(b => b.sample).map(b => b.id); S.bottles = S.bottles.filter(b => !b.sample); S.tastings = S.tastings.filter(t => !ids.includes(t.bottleId)); S.guests = S.guests.filter(g => !ids.includes(g.bottleId)); S.badges = BADGES.filter(x => x[4](S)).map(x => x[0]); save(); render(); toast('🧹', 'Samples removed'); },
  'export': () => download(`docs-spirit-log-backup-${today()}.json`, JSON.stringify({ app: 'cask-agave', state: S, photos }), 'application/json'),
  'csv': () => {
    const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [['Date', 'Bottle', 'Category', 'Score', 'Nose', 'Palate', 'Finish', 'Balance', 'Value', 'Served', 'Flavours', 'Notes', 'With', 'Occasion', 'Pour again']];
    [...S.tastings].sort((a, b) => a.date.localeCompare(b.date)).forEach(t => { const b = bottle(t.bottleId) || {}; rows.push([t.date, b.name, b.category, t.overall, t.scores.nose, t.scores.palate, t.scores.finish, t.scores.balance, t.scores.value, t.serve, (t.tags || []).join('; '), t.notes, t.withWho, t.occasion, t.again ? 'Yes' : 'No']); });
    download(`docs-spirit-log-tastings-${today()}.csv`, rows.map(r => r.map(q).join(',')).join('\n'), 'text/csv');
  },
  'import': () => $('#importFile').click(),
  'reset': () => { if (confirm('Erase every bottle, tasting and photo on this device? This cannot be undone.')) { S = blank(); S.welcomed = true; Object.keys(photos).forEach(k => delete photos[k]); idb.clear(); save(); location.hash = '#/'; render(); } },
};
document.addEventListener('click', e => {
  const go = e.target.closest('[data-go]'); if (go) { location.hash = go.dataset.go; return; }
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = ACT[el.dataset.act]; if (fn) { e.preventDefault(); fn(el.dataset.id); }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'welcomeForm') finishWelcome(e.target, e.submitter && e.submitter.value === 'samples');
  else if (e.target.id === 'bottleForm') saveBottle(e.target);
  else if (e.target.id === 'tastingForm') saveTasting(e.target);
  else if (e.target.id === 'nameForm') { S.profile.name = new FormData(e.target).get('name').trim(); save(); render(); toast('✓', 'Saved'); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { ui.q = t.value; $('#grid').innerHTML = gridHTML(); }
  else if (t.closest('#tastingForm')) liveTasting();
  else if (t.name === 'level') $('#levelOut').textContent = t.value + '%';
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.change) { ui[t.dataset.change] = t.value; render(); }
  else if (t.name === 'category' && t.form.id === 'bottleForm') t.form.classList.toggle('fam-agave', CATS[t.value].fam === 'agave');
  else if (t.id === 'photoIn' && t.files[0]) {
    try { pendingPhoto = await readPhoto(t.files[0]); const p = $('#photoPrev'); p.src = pendingPhoto; p.hidden = false; $('#photoRm').hidden = false; }
    catch (err) { toast('⚠️', "Couldn't read that photo", 'Try a JPEG or PNG.'); }
  }
  else if (t.id === 'importFile' && t.files[0]) {
    try {
      const data = JSON.parse(await t.files[0].text());
      if (data.app !== 'cask-agave' || !data.state || !Array.isArray(data.state.bottles)) throw new Error('not a backup');
      if (!confirm(`Replace everything here with this backup (${data.state.bottles.length} bottles, ${data.state.tastings.length} tastings)?`)) return;
      S = Object.assign(blank(), data.state); save();
      Object.keys(photos).forEach(k => delete photos[k]); await idb.clear();
      for (const [k, v] of Object.entries(data.photos || {})) { photos[k] = v; await idb.set(k, v); Sync.photo(k, v); }
      save();
      render(); toast('✓', 'Backup restored');
    } catch (err) { toast('⚠️', "That file isn't a Spirit Log backup"); }
    t.value = '';
  }
});
modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });

/* ================================================================
   Boot
================================================================ */
/* ---------- change tracking: every record gets a "last changed" time on save ---------- */
const KINDS = ['bottles', 'tastings', 'guests', 'flights'];
const POURS = 17; // 1.5 oz pours in a 750 ml bottle
let shadow = {};
const strip = r => { const { u, ...rest } = r; return JSON.stringify(rest); };
const metaOf = () => JSON.stringify([S.profile, S.settings, S.welcomed, S.flight]);
function buildShadow() { shadow = { meta: metaOf() }; KINDS.forEach(k => { shadow[k] = {}; (S[k] || []).forEach(r => shadow[k][r.id] = strip(r)); }); }
function stamp() {
  const now = Date.now();
  KINDS.forEach(k => {
    const seen = new Set();
    S[k].forEach(r => { seen.add(r.id); const j = strip(r); if (shadow[k][r.id] !== j) { r.u = now; shadow[k][r.id] = j; } });
    Object.keys(shadow[k]).forEach(id => { if (!seen.has(id)) { S.deleted[id] = now; delete shadow[k][id]; } });
  });
  const m = metaOf(); if (m !== shadow.meta) { S.metaU = now; shadow.meta = m; }
}
// Combine two copies of the log: newest version of each record wins, deletions are remembered.
function mergeState(a, b) {
  const out = Object.assign(blank(), a);
  out.deleted = Object.assign({}, a.deleted);
  Object.entries(b.deleted || {}).forEach(([id, t]) => { if (!(out.deleted[id] >= t)) out.deleted[id] = t; });
  KINDS.forEach(k => {
    const m = new Map();
    [...(a[k] || []), ...(b[k] || [])].forEach(r => { const cur = m.get(r.id); if (!cur || (r.u || 0) > (cur.u || 0)) m.set(r.id, r); });
    out[k] = [...m.values()].filter(r => !(out.deleted[r.id] >= (r.u || 0))).sort((x, y) => x.id < y.id ? -1 : 1);
  });
  if ((b.metaU || 0) > (a.metaU || 0)) { out.profile = b.profile || out.profile; out.settings = b.settings || out.settings; out.welcomed = !!b.welcomed; out.flight = b.flight || null; out.metaU = b.metaU; }
  out.badges = [...new Set([...(a.badges || []), ...(b.badges || [])])].sort();
  out.photoU = Object.assign({}, a.photoU);
  Object.entries(b.photoU || {}).forEach(([id, t]) => { if (Math.abs(t) > Math.abs(out.photoU[id] || 0)) out.photoU[id] = t; });
  return out;
}
const canon = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, key) => (o[key] = x[key], o), {}) : x);
const norm = s => canon(mergeState(s, {}));
buildShadow();

/* ================================================================
   Google sign-in and sync (only active when firebase-config.js is filled in)
================================================================ */
const Sync = {
  on: false, ready: false, user: null, status: '', lastSync: 0, timer: 0, unsub: null, busy: false, sent: new Set(),
  marks: (() => { let m = {}; try { m = JSON.parse(localStorage.getItem(KEY + '.photos')) || {}; } catch (e) {} m.have = m.have || {}; m.up = m.up || {}; return m; })(),
  saveMarks() { try { localStorage.setItem(KEY + '.photos', JSON.stringify(this.marks)); } catch (e) {} },
  async init() {
    const cfg = window.FIREBASE_CONFIG;
    if (!cfg || !cfg.apiKey) return;
    this.on = true;
    try {
      const V = 'https://www.gstatic.com/firebasejs/10.14.1/';
      const [A, AU, FS] = await Promise.all(['app', 'auth', 'firestore'].map(m => import(`${V}firebase-${m}.js`)));
      const app = A.initializeApp(cfg);
      this.AU = AU; this.FS = FS; this.auth = AU.getAuth(app);
      this.db = FS.initializeFirestore(app, { localCache: FS.persistentLocalCache({ tabManager: FS.persistentMultipleTabManager() }) });
      AU.onAuthStateChanged(this.auth, u => this.onUser(u));
    } catch (e) { console.warn('Sync unavailable', e); this.status = 'Sync is unavailable right now.'; this.refresh(); }
  },
  refresh() { if (location.hash.startsWith('#/settings')) render(); },
  ref(...path) { return this.FS.doc(this.db, 'users', this.user.uid, ...path); },
  onUser(u) {
    if (this.unsub) { this.unsub(); this.unsub = null; }
    this.user = u; this.ready = false; this.status = '';
    if (u) {
      if (this.marks.uid !== u.uid) { this.marks.uid = u.uid; this.marks.up = {}; this.saveMarks(); }
      this.status = 'Syncing…';
      this.unsub = this.FS.onSnapshot(this.ref('state', 'main'), s => this.onRemote(s),
        e => { console.warn(e); this.status = "Couldn't reach the cloud. Changes are saved on this device."; this.refresh(); });
    }
    this.refresh();
  },
  onRemote(snap) {
    if (snap.metadata.hasPendingWrites) return;
    let remote = null;
    try { if (snap.exists()) remote = JSON.parse(snap.data().json); } catch (e) { console.warn(e); }
    if (remote) {
      const before = norm(S);
      S = mergeState(S, remote); buildShadow(); persist();
      if (norm(S) !== before) { if (S.welcomed) $('#welcome').hidden = true; render(); }
    }
    this.ready = true; this.lastSync = Date.now(); this.status = 'Up to date';
    if (!remote || norm(S) !== norm(remote)) this.push();
    this.syncPhotos(); this.refresh();
  },
  queue() { if (!this.user || !this.ready) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.push(), 1200); },
  push() {
    if (!this.user) return;
    clearTimeout(this.timer);
    const json = JSON.stringify(S);
    if (json.length > 950000) { this.status = 'Your log is too large to sync. Download a backup instead.'; return this.refresh(); }
    this.status = 'Syncing…';
    this.FS.setDoc(this.ref('state', 'main'), { json, updatedAt: Date.now() })
      .then(() => { this.lastSync = Date.now(); this.status = 'Up to date'; this.refresh(); })
      .catch(e => { console.warn(e); this.status = "Couldn't sync. Changes are saved on this device."; this.refresh(); });
  },
  // Record that a bottle's photo was set (data) or removed (null) on this device.
  photo(id, data) {
    const now = Date.now(); S.photoU[id] = data ? now : -now; this.marks.have[id] = now; this.saveMarks();
    if (this.user) this.syncPhotos();
  },
  async syncPhotos() {
    if (!this.user || this.busy) return;
    this.busy = true; let changed = false;
    const { have, up } = this.marks;
    try {
      for (const [id, t] of Object.entries(S.photoU)) {
        const at = Math.abs(t), key = id + ':' + at;
        if (t < 0) {
          if ((have[id] || 0) < at) { if (photos[id]) { delete photos[id]; idb.del(id); changed = true; } have[id] = at; }
          if ((up[id] || 0) < at && !this.sent.has(key)) { this.sent.add(key); this.FS.deleteDoc(this.ref('photos', id)).then(() => { up[id] = at; this.saveMarks(); }).catch(() => this.sent.delete(key)); }
        } else if ((have[id] || 0) < at) {
          const d = await this.FS.getDoc(this.ref('photos', id));
          if (d.exists() && (d.data().u || 0) >= at) { photos[id] = d.data().data; idb.set(id, photos[id]); have[id] = at; up[id] = at; changed = true; }
        } else if (photos[id] && (up[id] || 0) < at && !this.sent.has(key)) {
          this.sent.add(key);
          this.FS.setDoc(this.ref('photos', id), { data: photos[id], u: at }).then(() => { up[id] = at; this.saveMarks(); }).catch(() => this.sent.delete(key));
        }
      }
    } catch (e) { console.warn('Photo sync', e); }
    this.busy = false; this.saveMarks();
    if (changed) render();
  },
  signIn() {
    if (!this.auth) return toast('⚠️', 'Sync is still starting', 'Try again in a moment.');
    this.AU.signInWithPopup(this.auth, new this.AU.GoogleAuthProvider()).catch(e => {
      if (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request') return;
      console.warn(e);
      toast('⚠️', "Couldn't sign in", e.code === 'auth/unauthorized-domain' ? 'This web address is not approved in Firebase yet.' : e.code === 'auth/popup-blocked' ? 'Allow pop-ups for this site and try again.' : 'Please try again.');
    });
  },
  signOut() { if (this.auth) this.AU.signOut(this.auth); },
};
function syncCard() {
  if (!Sync.on) return '';
  const u = Sync.user, when = Sync.lastSync ? ' Last synced at ' + new Date(Sync.lastSync).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) + '.' : '';
  return `<div class="card"><h2>Sync across devices</h2>${u
    ? `<p class="muted small" style="margin:4px 0 12px">Signed in as <b style="color:var(--text)">${esc(u.displayName || u.email || 'you')}</b>. ${esc(Sync.status)}${Sync.status === 'Up to date' ? '.' + when : ''}</p><div class="row"><button class="btn" data-act="sign-out">Sign out</button></div>`
    : `<p class="muted small" style="margin:4px 0 12px">Sign in with Google and your bottles, tastings and photos follow you to any phone or computer. ${esc(Sync.status)}</p><div class="row"><button class="btn primary" data-act="sign-in">Sign in with Google</button></div>`}</div>`;
}
function applyText() { document.documentElement.style.fontSize = { large: '19.5px', xl: '22px' }[(S.settings || {}).textSize] || ''; }
function extraSettings() {
  const sz = (S.settings || {}).textSize || 'normal';
  return `${syncCard()}<div class="card"><h2>Text size</h2><p class="muted small" style="margin:4px 0 12px">Make everything on the site easier to read.</p>
    <div class="tabs">${[['normal', 'Standard'], ['large', 'Large'], ['xl', 'Extra large']].map(([k, l]) => `<button type="button" class="${sz === k ? 'on' : ''}" data-act="text" data-id="${k}">${l}</button>`).join('')}</div></div>`;
}

/* ================================================================
   Bottle catalogue autocomplete
================================================================ */
const CAT = window.CATALOG || [];
const fold = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’.*"]/g, '');
function acUpdate(q) {
  const box = $('#ac'); if (!box) return;
  const toks = fold(q).split(/[\s-]+/).filter(Boolean);
  if (q.trim().length < 2 || !toks.length) { box.hidden = true; return; }
  const hits = [];
  CAT.forEach((e, i) => {
    e.k = e.k || fold(e.n + ' ' + e.p).split(/[\s-]+/);
    if (toks.every(t => e.k.some(w => w.startsWith(t)))) hits.push([fold(e.n).startsWith(toks[0]) ? 0 : 1, i]);
  });
  hits.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  box.hidden = !hits.length;
  box.innerHTML = hits.slice(0, 7).map(([, i]) => { const e = CAT[i]; return `<button type="button" data-act="ac" data-id="${i}"><b>${esc(e.n)}</b><span>${esc([e.c, e.r || e.co, e.v ? e.v + '%' : ''].filter(Boolean).join(' · '))}</span></button>`; }).join('');
}
function acPick(i) {
  const e = CAT[i], f = $('#bottleForm'); if (!e || !f) return;
  const set = (k, v) => { f.elements[k].value = v ?? ''; };
  const ag = CATS[e.c].fam === 'agave';
  set('name', e.n); set('producer', e.p); set('category', e.c); set('style', e.s); set('country', e.co); set('region', e.r); set('age', e.a); set('abv', e.v);
  set('cask', ag ? '' : e.x); set('agave', ag ? e.x : '');
  f.classList.toggle('fam-agave', ag);
  $('#ac').hidden = true; $('#acNote').hidden = false;
}

/* ================================================================
   Score over time, guest scores, money
================================================================ */
function trendCard(ts) {
  const pts = [...ts].reverse(), n = pts.length, W = 520, H = 230, L = 36, R = 46, T = 16, B = 30;
  const lo = Math.max(0, Math.floor((Math.min(...pts.map(t => t.overall)) - 4) / 10) * 10), hi = 100;
  const x = i => L + i / (n - 1) * (W - L - R), y = s => T + (1 - (s - lo) / (hi - lo)) * (H - T - B);
  let g = '';
  for (let s = lo; s <= hi; s += 10) g += `<line x1="${L}" x2="${W - R}" y1="${f1(y(s))}" y2="${f1(y(s))}"/><text x="${L - 8}" y="${f1(y(s))}" text-anchor="end" dominant-baseline="middle">${s}</text>`;
  g += `<text x="${L}" y="${H - 6}">${fmtDate(pts[0].date)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${fmtDate(pts[n - 1].date)}</text>`;
  g += `<polyline points="${pts.map((t, i) => f1(x(i)) + ',' + f1(y(t.overall))).join(' ')}" fill="none" stroke="#e0a243" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  pts.forEach((t, i) => g += `<circle cx="${f1(x(i))}" cy="${f1(y(t.overall))}" r="5.5" fill="#e0a243" data-tip="${fmtDate(t.date)}|${t.overall} — ${verdict(t.overall)}"/>`);
  g += `<text class="end" x="${f1(x(n - 1) + 12)}" y="${f1(y(pts[n - 1].overall))}" dominant-baseline="middle">${pts[n - 1].overall}</text>`;
  const d = pts[n - 1].overall - pts[0].overall;
  return `<div class="card" style="grid-column:1/-1"><h2>Score over time</h2><p class="muted small">${d === 0 ? 'Right where it started' : `${d > 0 ? 'Up' : 'Down'} ${Math.abs(d)} point${Math.abs(d) === 1 ? '' : 's'} since the first pour`}</p>
    <svg class="scatter trend" viewBox="0 0 ${W} ${H}" role="img" aria-label="Score over time" style="margin-top:12px">${g}</svg></div>`;
}
function guestSection(b, st) {
  const gs = S.guests.filter(g => g.bottleId === b.id).sort((a, c) => c.score - a.score);
  const ga = gs.length ? avg(gs.map(g => g.score)) : null, w = s => Math.max(3, (s - 40) / 60 * 100);
  const diff = ga != null && st.avg != null ? Math.round(ga - st.avg) : null;
  return `<section class="card"><div class="sec-head"><h2>Guest scores</h2><button class="btn sm" data-act="add-guest" data-id="${b.id}">+ Add a guest score</button></div>
    ${gs.length ? `<div class="hbars">
      ${st.avg != null ? `<div><span><b>${esc(displayName() || 'You')}</b></span><u><i style="width:${w(st.avg)}%"></i></u><span><b style="color:var(--text)">${st.avg}</b></span></div>` : ''}
      ${gs.map(g => `<div><span>${esc(g.name)}</span><u><i style="width:${w(g.score)}%;--c:#3fb7c9"></i></u><span><b style="color:var(--text)">${g.score}</b> <button class="x sm" data-act="del-guest" data-id="${g.id}" aria-label="Remove ${esc(g.name)}'s score">×</button></span></div>${g.note ? `<p class="gnote">“${esc(g.note)}”</p>` : ''}`).join('')}</div>
      <p class="muted small" style="margin-top:14px">${diff == null ? `Guests average ${f1(ga)}.` : diff === 0 ? `Guests average ${f1(ga)} — the same as you.` : `Guests average ${f1(ga)} — ${Math.abs(diff)} point${Math.abs(diff) === 1 ? '' : 's'} ${diff > 0 ? 'higher' : 'lower'} than you.`}</p>`
    : `<p class="muted">Pouring for company? Add their scores and see who agrees with you.</p>`}
  </section>`;
}
function guestForm(bottleId) {
  const names = [...new Set(S.guests.map(g => g.name))];
  openModal(`<form id="guestForm" data-id="${bottleId}">
    <header><h2>Add a guest score</h2><button type="button" class="x" data-act="close" aria-label="Close">×</button></header>
    <div class="body">
      <label class="f">Who?<input name="name" type="text" required list="guestNames" autocomplete="off" placeholder="Their name"><datalist id="guestNames">${names.map(n => `<option value="${esc(n)}">`).join('')}</datalist></label>
      <label class="slider">Score<input type="range" name="score" min="40" max="100" step="1" value="80"><output>80</output></label>
      <label class="f">What did they say?<input name="note" type="text" placeholder="Optional"></label>
    </div>
    <footer><button type="button" class="btn ghost" data-act="close">Cancel</button><button class="btn primary">Save score</button></footer></form>`);
}
function moneyHTML() {
  const own = owned(S).filter(b => +b.price > 0); if (!own.length) return '';
  const spent = own.reduce((a, b) => a + +b.price, 0), mean = spent / own.length;
  const left = own.filter(b => b.status === 'shelf').reduce((a, b) => a + b.price * (b.level ?? 100) / 100, 0);
  const again = owned(S).map(b => ({ b, s: bstat(b).avg })).filter(x => x.s >= 85 && (x.b.status === 'finished' || (x.b.level ?? 100) <= 25)).sort((a, c) => c.s - a.s);
  const tile = (l, n, sub) => `<div class="card tile"><div class="l">${l}</div><div class="n">${n}</div><div class="l">${sub}</div></div>`;
  return `<section><div class="sec-head"><h2>The money</h2><span class="muted small">From the prices on ${own.length} bottle${own.length === 1 ? '' : 's'}</span></div>
    <div class="grid g4">${tile('Spent on bottles', money(Math.round(spent)), 'shelf and finished')}${tile('Still in the bottles', money(Math.round(left)), 'by how full each one is')}${tile('Average bottle', money(Math.round(mean)), 'what you usually pay')}${tile('Average pour', '$' + (mean / POURS).toFixed(2), `about ${POURS} pours a bottle`)}</div></section>
  <section class="card"><div class="sec-head"><h2>Buy again</h2><span class="muted small">Scored 85 or higher, and finished or nearly empty</span></div>
    ${again.length ? again.map(x => `<a class="row between" style="padding:8px 0" href="#/bottle/${x.b.id}"><span><b>${esc(x.b.name)}</b> <span class="muted small">· ${x.b.status === 'finished' ? 'finished' : (x.b.level ?? 100) + '% left'}</span></span><span class="muted small">${x.s} pts${x.b.price ? ' · ' + money(x.b.price) : ''}</span></a>`).join('') : '<p class="muted">Nothing to restock yet. Favourites show up here as they run low.</p>'}
  </section>`;
}

/* ================================================================
   Blind flights
================================================================ */
const LETTERS = 'ABCDE';
const cmpTabs = on => `<div class="toolbar"><div class="tabs">${[['compare', 'Head to head'], ['flight', 'Blind flight']].map(([r, l]) => `<button class="${on === r ? 'on' : ''}" data-go="#/${r}">${l}</button>`).join('')}</div></div>`;
function viewFlight(arg) {
  const head = `<h1>Compare</h1>${cmpTabs('flight')}`;
  const past = arg && S.flights.find(f => f.id === arg);
  if (past) return head + flightResults(past);
  const f = S.flight;
  if (!f) {
    const pool = S.bottles.filter(b => b.status === 'shelf' && (b.level ?? 100) > 0).sort((a, b) => a.name.localeCompare(b.name));
    const history = [...S.flights].sort((a, b) => b.date.localeCompare(a.date));
    return head + (pool.length < 2 ? `<section class="card empty"><h2>Two open bottles needed</h2><p>A blind flight needs at least two bottles on your shelf.</p></section>` : `<section class="grid g2">
      <form class="card" id="flightForm"><div class="eyebrow">New flight</div><h2 style="margin-top:6px">Pick two to five bottles</h2>
        <div class="chips" style="margin:16px 0 20px">${pool.map(b => `<label class="pickchip" style="--c:var(--amber)"><input type="checkbox" name="b" value="${b.id}"><span>${esc(b.name)}</span></label>`).join('')}</div>
        <button class="btn primary">Shuffle and start</button></form>
      <div class="card"><h2>How it works</h2><ol class="steps"><li>Pick the bottles for the flight.</li><li>Hand this screen to whoever is pouring. It tells them which glass gets which bottle.</li><li>Taste and score each glass without knowing what's in it.</li><li>Reveal the bottles and see how your blind scores compare to your usual ones.</li></ol></div>
    </section>`) + (history.length ? `<section class="card"><div class="sec-head"><h2>Past flights</h2></div><div class="recent">${history.map(fl => {
      const win = [...fl.glasses].sort((a, b) => b.overall - a.overall)[0], right = fl.glasses.filter(g => g.guess && g.guess === g.bottleId).length;
      return `<a href="#/flight/${fl.id}">${ring(win.overall, 46)}<div style="min-width:0"><b>${esc(win.name)} won</b><div class="muted small">${fmtDate(fl.date)} · ${fl.glasses.length} glasses · named ${right} of ${fl.glasses.length}</div></div><span class="muted small">View →</span></a>`;
    }).join('')}</div></section>` : '');
  }
  if (f.stage === 'key') return head + `<section class="card" style="max-width:640px"><div class="eyebrow">For the pourer only</div><h2 style="margin:6px 0 10px">Hand this to whoever is pouring</h2>
    ${ui.showKey ? `<table><tbody>${f.order.map((id, i) => `<tr><th>Glass ${LETTERS[i]}</th><td><b>${esc((bottle(id) || { name: 'Removed bottle' }).name)}</b></td></tr>`).join('')}</tbody></table>
      <div class="row" style="margin-top:18px"><button class="btn primary" data-act="flight-start">Hide the key and start tasting</button></div>`
    : `<p class="muted">The taster should look away now. The next screen shows which bottle goes in which glass.</p>
      <div class="row" style="margin-top:18px"><button class="btn primary" data-act="flight-key">Show the pouring key</button><button class="btn ghost" data-act="flight-cancel">Cancel flight</button></div>`}</section>`;
  const opts = f.order.map(bottle).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name));
  return head + `<form id="flightScore"><p class="muted" style="margin-bottom:16px">Score each glass as you go. Your scores are saved if you step away.</p>
    <div class="grid gauto">${f.glasses.map((g, i) => `<fieldset data-glass="${i}"><legend>Glass ${LETTERS[i]}</legend>
      <div class="row between"><span class="muted small">Score</span><b class="fscore" style="font-family:var(--serif);font-size:2rem;color:var(--gold)">${calcScore(g.scores)}</b></div>
      ${SCORE.map(([k, l]) => `<label class="slider">${l}<input type="range" name="${i}.${k}" min="0" max="10" step=".5" value="${g.scores[k]}"><output>${g.scores[k]}</output></label>`).join('')}
      <label class="f" style="margin-top:8px">Notes<input type="text" name="${i}.note" value="${esc(g.note)}" placeholder="Optional"></label>
      <label class="f" style="margin-top:8px">Your guess<select name="${i}.guess"><option value="">No idea</option>${opts.map(b => `<option value="${b.id}" ${g.guess === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></label>
    </fieldset>`).join('')}</div>
    <label class="row" style="margin:20px 0;cursor:pointer"><input type="checkbox" name="log" ${f.log === false ? '' : 'checked'} style="width:20px;height:20px;accent-color:var(--amber)"> Also add these scores to each bottle's tasting notes</label>
    <div class="row"><button class="btn primary">Reveal the bottles</button><button type="button" class="btn ghost" data-act="flight-cancel">Cancel flight</button></div></form>`;
}
function readFlight(form) {
  const f = S.flight; if (!f || !form) return;
  const fd = new FormData(form);
  f.glasses.forEach((g, i) => {
    SCORE.forEach(([k]) => g.scores[k] = +fd.get(`${i}.${k}`));
    g.note = (fd.get(`${i}.note`) || '').trim(); g.guess = fd.get(`${i}.guess`) || '';
    const el = form.querySelector(`[data-glass="${i}"] .fscore`); if (el) el.textContent = calcScore(g.scores);
  });
  f.log = fd.get('log') === 'on';
}
function revealFlight(form) {
  readFlight(form);
  const f = S.flight; if (!f) return;
  const rec = { id: f.id, date: f.date, glasses: f.order.map((bid, i) => {
    const b = bottle(bid), g = f.glasses[i], gb = g.guess && bottle(g.guess);
    return { letter: LETTERS[i], bottleId: bid, name: b ? b.name : 'Removed bottle', scores: { ...g.scores }, overall: calcScore(g.scores), note: g.note, guess: g.guess, guessName: gb ? gb.name : '', prior: b ? bstat(b).avg : null };
  }) };
  S.flights.push(rec);
  if (f.log) rec.glasses.forEach(g => { if (bottle(g.bottleId)) S.tastings.push({ id: uid(), bottleId: g.bottleId, date: f.date, serve: 'Neat', scores: { ...g.scores }, profile: null, tags: [], notes: g.note, withWho: '', occasion: 'Blind flight', again: false, blind: true, overall: g.overall }); });
  S.flight = null; save();
  location.hash = '#/flight/' + rec.id; confetti(); checkBadges();
}
function flightResults(fl) {
  const gs = [...fl.glasses].sort((a, c) => c.overall - a.overall), guessed = fl.glasses.filter(g => g.guess), right = guessed.filter(g => g.guess === g.bottleId).length;
  return `<section class="card"><div class="sec-head"><div><div class="eyebrow">Blind flight · ${fmtDate(fl.date)}</div><h2 style="margin-top:6px">${esc(gs[0].name)} takes it</h2></div><span class="muted small">${guessed.length ? `You named ${right} of ${fl.glasses.length}` : ''}</span></div>
    <div class="recent flight-res">${gs.map((g, i) => {
      const d = g.prior == null ? null : g.overall - g.prior;
      return `<a href="#/bottle/${g.bottleId}">${ring(g.overall, 56)}<div style="min-width:0"><b>${i + 1}. ${esc(g.name)}</b> <span class="muted small">· Glass ${g.letter}</span>
        <div class="muted small">${d == null ? 'First time scoring this one' : d === 0 ? `Dead on your usual ${g.prior}` : `${Math.abs(d)} point${Math.abs(d) === 1 ? '' : 's'} ${d > 0 ? 'higher' : 'lower'} than your usual ${g.prior}`}${g.note ? ' · “' + esc(g.note) + '”' : ''}</div>
        ${!g.guess ? '' : `<div class="small" style="margin-top:2px;color:${g.guess === g.bottleId ? 'var(--gold)' : 'var(--muted)'}">${g.guess === g.bottleId ? '✓ Named it' : '✗ Guessed ' + esc(g.guessName || 'another bottle')}</div>`}</div></a>`;
    }).join('')}</div>
    <div class="row" style="margin-top:18px"><button class="btn primary" data-go="#/flight">Run another flight</button><button class="btn ghost danger" data-act="flight-del" data-id="${fl.id}">Delete this flight</button></div></section>`;
}

/* ================================================================
   Shareable tasting card (drawn as an image)
================================================================ */
async function drawCard(tid) {
  const t = S.tastings.find(x => x.id === tid), b = t && bottle(t.bottleId); if (!b) return null;
  try { await Promise.all([document.fonts.load('600 76px Fraunces'), document.fonts.load('italic 400 38px Fraunces'), document.fonts.load('500 30px Inter')]); } catch (e) {}
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), serif = 'Fraunces, Georgia, serif', sans = 'Inter, system-ui, sans-serif';
  const wrap = (text, maxW, maxLines) => {
    const lines = []; let cur = '';
    String(text).split(/\s+/).forEach(w => { const test = cur ? cur + ' ' + w : w; if (cur && x.measureText(test).width > maxW) { lines.push(cur); cur = w; } else cur = test; });
    if (cur) lines.push(cur);
    if (lines.length > maxLines) { lines.length = maxLines; let last = lines[maxLines - 1]; while (last.length && x.measureText(last + '…').width > maxW) last = last.slice(0, -1); lines[maxLines - 1] = last.trimEnd() + '…'; }
    return lines;
  };
  const pill = (px, py, pw, ph) => { x.beginPath(); if (x.roundRect) x.roundRect(px, py, pw, ph, ph / 2); else x.rect(px, py, pw, ph); x.fill(); };
  // backdrop
  x.fillStyle = '#14100c'; x.fillRect(0, 0, W, H);
  const glow = x.createRadialGradient(880, 140, 0, 880, 140, 820); glow.addColorStop(0, 'rgba(224,162,67,.30)'); glow.addColorStop(1, 'rgba(224,162,67,0)');
  x.fillStyle = glow; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(242,198,109,.45)'; x.lineWidth = 2; x.strokeRect(30, 30, W - 60, H - 60);
  // heading
  x.fillStyle = '#e0a243'; x.font = `600 26px ${sans}`; x.fillText(b.category.toUpperCase().split('').join('\u200A'), 84, 132);
  x.fillStyle = '#f3e9da'; x.font = `600 76px ${serif}`;
  const nameLines = wrap(b.name, 610, 3); nameLines.forEach((l, i) => x.fillText(l, 84, 226 + i * 84));
  const subY = 226 + (nameLines.length - 1) * 84 + 58;
  x.fillStyle = '#b9a58d'; x.font = `400 30px ${sans}`;
  const sub = [b.producer, b.region || b.country, b.abv ? b.abv + '%' : ''].filter(Boolean).join('  ·  ');
  if (sub) x.fillText(wrap(sub, 610, 1)[0], 84, subY);
  // score
  const cx = 872, cy = 236, r = 118, col = scoreColor(t.overall);
  x.lineWidth = 14; x.strokeStyle = 'rgba(255,255,255,.1)'; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = col; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, Math.max(.02, (t.overall - 40) / 60))); x.stroke(); x.lineCap = 'butt';
  x.textAlign = 'center'; x.fillStyle = '#f3e9da'; x.font = `600 104px ${serif}`; x.fillText(t.overall, cx, cy + 36);
  x.fillStyle = col; x.font = `500 32px ${sans}`; x.fillText(verdict(t.overall), cx, cy + r + 60); x.textAlign = 'left';
  // bottle
  const fam = famOf(b) === 'agave' ? 'agave' : 'whiskey', sh = SHAPES[fam], sc = 2.25;
  x.save(); x.translate(92, 520); x.scale(sc, sc);
  const p = new Path2D(sh.d); x.fillStyle = 'rgba(255,255,255,.07)'; x.fill(p);
  x.save(); x.clip(p);
  const lvl = Math.max(0, Math.min(100, b.level ?? 100)), top = sh.top + (100 - lvl) / 100 * (232 - sh.top);
  x.globalAlpha = .92; x.fillStyle = (CATS[b.category] || CATS.Other).liquid; x.fillRect(0, top, 100, 240 - top); x.globalAlpha = 1; x.restore();
  x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1.5; x.stroke(p);
  const [qx, qy, qw, qh] = sh.cap; x.fillStyle = fam === 'agave' ? '#7a4a2a' : '#2b1a10'; x.fillRect(qx, qy, qw, qh);
  const [lx, ly, lw, lh] = sh.label; x.fillStyle = '#f3e9da'; x.fillRect(lx, ly, lw, lh);
  x.strokeStyle = colorOf(b); x.lineWidth = 1; x.strokeRect(lx + 3, ly + 3, lw - 6, lh - 6);
  x.fillStyle = '#2a1a05'; x.font = `600 20px ${serif}`; x.textAlign = 'center';
  x.fillText((b.name || '?').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase(), 50, ly + lh / 2 + 7); x.textAlign = 'left';
  x.restore();
  // component scores
  let ry = 560;
  [...SCORE, ['value', 'Value']].filter(([k]) => t.scores[k] != null).forEach(([k, l]) => {
    const v = +t.scores[k];
    x.fillStyle = '#b9a58d'; x.font = `500 30px ${sans}`; x.fillText(l, 384, ry + 10);
    x.fillStyle = 'rgba(255,255,255,.1)'; pill(540, ry - 8, 380, 16);
    if (v > 0) { x.fillStyle = '#e0a243'; pill(540, ry - 8, Math.max(16, 380 * v / 10), 16); }
    x.fillStyle = '#f3e9da'; x.font = `600 32px ${serif}`; x.textAlign = 'right'; x.fillText(v, 996, ry + 11); x.textAlign = 'left';
    ry += 62;
  });
  // flavour notes
  x.font = `500 26px ${sans}`; let tx = 384, ty = ry + 6, rows = 1;
  for (const tag of (t.tags || [])) {
    const w = x.measureText(tag).width + 40;
    if (tx + w > 996) { tx = 384; ty += 58; rows++; if (rows > 3) break; }
    x.fillStyle = 'rgba(255,255,255,.08)'; pill(tx, ty, w, 46);
    x.fillStyle = (TAG_GROUP[tag] || { c: '#888' }).c; x.beginPath(); x.arc(tx + 18, ty + 23, 5, 0, 7); x.fill();
    x.fillStyle = '#f3e9da'; x.fillText(tag, tx + 30, ty + 32);
    tx += w + 10;
  }
  // tasting note
  if (t.notes) {
    x.font = `italic 400 38px ${serif}`; const q = wrap(t.notes, 880, 3);
    x.fillStyle = '#e0a243'; x.fillRect(84, 1094, 4, q.length * 52);
    x.fillStyle = '#f3e9da'; q.forEach((l, i) => x.fillText(l, 108, 1128 + i * 52));
  }
  // footer
  x.fillStyle = '#8a7965'; x.font = `400 28px ${sans}`; x.fillText([fmtDate(t.date), t.serve].filter(Boolean).join('  ·  '), 84, 1284);
  x.fillStyle = '#e0a243'; x.font = `600 32px ${serif}`; x.textAlign = 'right'; x.fillText("Doc's Spirit Log", 996, 1284); x.textAlign = 'left';
  return { canvas: c, name: `${b.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${t.date}.png`, title: b.name };
}
async function shareCard(tid) {
  const card = await drawCard(tid); if (!card) return;
  card.canvas.toBlob(async blob => {
    if (!blob) return toast('⚠️', "Couldn't make the card");
    const file = new File([blob], card.name, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: card.title }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = card.name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('🖼️', 'Card saved', 'Look in your downloads.');
  }, 'image/png');
}

/* ---------- wiring for the features above ---------- */
BADGES.push(
  ['blind', '🎭', 'Blind Faith', 'Complete a blind flight', s => (s.flights || []).length >= 1],
  ['nailed', '🎯', 'Nailed It', 'Name every glass in a blind flight', s => (s.flights || []).some(f => f.glasses.every(g => g.guess === g.bottleId))],
  ['host', '🥂', 'Good Company', 'Collect 5 guest scores', s => (s.guests || []).length >= 5],
);
Object.assign(ACT, {
  'ac': acPick, 'share': shareCard, 'add-guest': guestForm,
  'del-guest': id => { S.guests = S.guests.filter(g => g.id !== id); save(); render(); },
  'text': id => { S.settings = Object.assign({}, S.settings, { textSize: id }); save(); render(); },
  'sign-in': () => Sync.signIn(), 'sign-out': () => Sync.signOut(),
  'flight-key': () => { ui.showKey = true; render(); },
  'flight-start': () => { ui.showKey = false; S.flight.stage = 'taste'; save(); render(); scrollTo(0, 0); },
  'flight-cancel': () => { if (confirm('Cancel this flight? Any scores so far will be lost.')) { S.flight = null; ui.showKey = false; save(); render(); } },
  'flight-del': id => { if (confirm('Delete this flight? Tastings it added to your log will stay.')) { S.flights = S.flights.filter(f => f.id !== id); save(); location.hash = '#/flight'; } },
});
document.addEventListener('submit', e => {
  const f = e.target; e.preventDefault();
  if (f.id === 'guestForm') {
    const fd = new FormData(f), name = fd.get('name').trim(); if (!name) return;
    S.guests.push({ id: uid(), bottleId: f.dataset.id, name, score: +fd.get('score'), note: fd.get('note').trim(), date: today() });
    save(); modal.close(); render(); checkBadges();
  } else if (f.id === 'flightForm') {
    const ids = new FormData(f).getAll('b');
    if (ids.length < 2 || ids.length > 5) return toast('🎭', 'Pick two to five bottles', `You picked ${ids.length}.`);
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    S.flight = { id: uid(), date: today(), stage: 'key', order: ids, log: true, glasses: ids.map(() => ({ scores: { nose: 7, palate: 7, finish: 7, balance: 7 }, note: '', guess: '' })) };
    ui.showKey = false; save(); render(); scrollTo(0, 0);
  } else if (f.id === 'flightScore') revealFlight(f);
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'bName') acUpdate(t.value);
  if (t.type === 'range' && !t.closest('#tastingForm')) { const o = t.parentElement.querySelector('output'); if (o) o.textContent = t.value; }
  if (t.closest('#flightScore')) readFlight(t.form);
});
document.addEventListener('change', e => { const t = e.target; if (t.closest && t.closest('#flightScore')) { readFlight(t.form); save(); } });
document.addEventListener('click', e => { const ac = $('#ac'); if (ac && !ac.hidden && !e.target.closest('.acwrap')) ac.hidden = true; });
window.SpiritLog = { mergeState, drawCard };

(async function boot() {
  Sync.init();
  render();
  if (!S.welcomed) showWelcome();
  await idb.loadAll();
  Object.keys(photos).forEach(id => { if (!S.photoU[id]) { S.photoU[id] = 1; Sync.marks.have[id] = 1; } });
  Sync.saveMarks();
  if (Object.keys(photos).length) render();
  checkBadges(true);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
})();
