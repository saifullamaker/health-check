/* ==========================================================
   Health-Check Pro — UI toolkit (icons, charts, overlays)
   ========================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));

const ICONS = {
  home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  sun: '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  printer: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  right: '<polyline points="9 18 15 12 9 6"/>', left: '<polyline points="15 18 9 12 15 6"/>',
  alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
  send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>',
  bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4"/><circle cx="12" cy="3" r="1"/><circle cx="9" cy="13" r="1"/><circle cx="15" cy="13" r="1"/><path d="M9 17h6"/>',
  zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  droplet: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
  thermo: '<path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  arrow: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
  clipboard: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>',
  trend: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
  pill: '<path d="M10.5 20.5a5 5 0 0 1-7-7l9-9a5 5 0 0 1 7 7z"/><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"/>',
  steth: '<path d="M6 3v6a4 4 0 0 0 8 0V3"/><path d="M10 13v2a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/>',
  idcard: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M5.5 16c.6-1.5 2-2 3.5-2s2.9.5 3.5 2"/><line x1="15" y1="10" x2="19" y2="10"/><line x1="15" y1="14" x2="19" y2="14"/>',
  more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  checkc: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
  refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
  building: '<rect x="4" y="3" width="16" height="18" rx="1"/><line x1="12" y1="8" x2="12" y2="14"/><line x1="9" y1="11" x2="15" y2="11"/><path d="M9 21v-3h6v3"/>',
  grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  db: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
  list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  scale: '<path d="M12 3v18M5 7h14M5 7l-3 8a4 4 0 0 0 6 0zM19 7l-3 8a4 4 0 0 0 6 0z"/>'
};
const icon = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;

/* ---------- formatting ---------- */
const fmtDate = d => d ? new Date(d.length === 10 ? d + 'T00:00:00' : d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
const fmtShort = d => new Date(d.length === 10 ? d + 'T00:00:00' : d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const fmtTime = d => new Date(d).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
function ago(d) {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 0) { const f = -s / 86400; return f < 1 ? 'today' : `in ${Math.round(f)}d`; }
  if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + 'm ago'; if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  if (s < 86400 * 30) return Math.floor(s / 86400) + 'd ago'; return fmtDate(d);
}
const todayStr = () => dstr(new Date());
const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
const AV = ['#0e9384', '#4361ee', '#e0703a', '#c2417c', '#7c3aed', '#2b8ad6', '#b8860b', '#2f9e44'];
const initials = n => n.replace(/^Dr\.\s*/, '').split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
const avatar = (name, s = 38, sq = false) => `<div class="avatar ${sq ? 'sq' : ''}" style="--s:${s}px;background:${AV[hash(name) % AV.length]}">${esc(initials(name))}</div>`;
const urgBadge = l => `<span class="badge ${{ high: 'danger', moderate: 'warn', low: 'ok' }[l]}"><span class="dot"></span>${{ high: 'High', moderate: 'Moderate', low: 'Low' }[l]}</span>`;
const statusBadge = s => `<span class="badge ${{ pending: 'warn', reviewed: 'ok', Pending: 'warn', Confirmed: 'info', Completed: 'ok', Cancelled: 'danger', Verified: 'ok', Suspended: 'danger' }[s] || ''}">${esc(s[0].toUpperCase() + s.slice(1))}</span>`;
const emptyState = (ic, t, s) => `<div class="empty">${icon(ic)}<b>${esc(t)}</b>${esc(s || '')}</div>`;

/* ---------- charts (pure SVG) ---------- */
function lineChart({ labels, series, h = 220, min, max, unit = '' }) {
  const W = 640, pl = 36, pr = 12, pt = 14, pb = 26, iw = W - pl - pr, ih = h - pt - pb;
  const all = series.flatMap(s => s.data);
  let lo = min ?? Math.floor((Math.min(...all) - 4) / 5) * 5, hi = max ?? Math.ceil((Math.max(...all) + 4) / 5) * 5; if (hi === lo) hi = lo + 1;
  const x = i => pl + (labels.length === 1 ? iw / 2 : i * iw / (labels.length - 1)), y = v => pt + ih - (v - lo) / (hi - lo) * ih;
  let g = '';
  for (let i = 0; i <= 4; i++) { const v = lo + (hi - lo) * i / 4, yy = y(v); g += `<line class="grid-l" x1="${pl}" x2="${W - pr}" y1="${yy}" y2="${yy}"/><text x="${pl - 8}" y="${yy + 4}" text-anchor="end">${Math.round(v)}</text>`; }
  const step = Math.ceil(labels.length / 8);
  labels.forEach((l, i) => { if (i % step === 0 || i === labels.length - 1) g += `<text x="${x(i)}" y="${h - 6}" text-anchor="middle">${esc(l)}</text>`; });
  const defs = series.map((s, k) => `<linearGradient id="lg${k}${hash(labels[0] + s.name)}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity=".22"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient>`).join('');
  const paths = series.map((s, k) => {
    const pts = s.data.map((v, i) => [x(i), y(v)]);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const area = s.area === false ? '' : `<path d="${d} L${pts[pts.length - 1][0]} ${pt + ih} L${pts[0][0]} ${pt + ih} Z" fill="url(#lg${k}${hash(labels[0] + s.name)})"/>`;
    return area + `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>` +
      pts.map((p, i) => `<circle class="dotp" cx="${p[0]}" cy="${p[1]}" r="3.6" fill="var(--surface)" stroke="${s.color}" stroke-width="2"><title>${esc(s.name)} · ${esc(labels[i])}: ${s.data[i]}${unit}</title></circle>`).join('');
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${h}" role="img"><defs>${defs}</defs>${g}${paths}</svg>`;
}
function barChart({ labels, data, color = 'var(--accent)', h = 200, series }) {
  const W = 640, pl = 30, pr = 8, pt = 10, pb = 26, iw = W - pl - pr, ih = h - pt - pb;
  const sets = series || [{ name: '', data, color }];
  const hi = Math.max(1, ...sets.flatMap(s => s.data)), niceHi = Math.ceil(hi / 4) * 4 || 4;
  const gw = iw / labels.length, bw = Math.min(34, gw * .62 / sets.length);
  let g = '';
  for (let i = 0; i <= 4; i++) { const v = niceHi * i / 4, yy = pt + ih - ih * i / 4; g += `<line class="grid-l" x1="${pl}" x2="${W - pr}" y1="${yy}" y2="${yy}"/><text x="${pl - 6}" y="${yy + 4}" text-anchor="end">${Math.round(v)}</text>`; }
  labels.forEach((l, i) => {
    const cx = pl + gw * i + gw / 2;
    g += `<text x="${cx}" y="${h - 6}" text-anchor="middle">${esc(l)}</text>`;
    sets.forEach((s, k) => { const bh = s.data[i] / niceHi * ih, bx = cx - (sets.length * bw) / 2 + k * bw; g += `<rect class="bar" x="${bx + 1}" y="${pt + ih - bh}" width="${bw - 2}" height="${Math.max(bh, 0)}" rx="5" fill="${s.color}"><title>${esc(s.name)} ${esc(l)}: ${s.data[i]}</title></rect>`; });
  });
  return `<svg class="chart" viewBox="0 0 ${W} ${h}" role="img">${g}</svg>`;
}
function donut(parts, center = '', sub = '') {
  const tot = parts.reduce((a, p) => a + p.value, 0) || 1, R = 52, C = 2 * Math.PI * R; let off = 0;
  const arcs = parts.map(p => { const len = p.value / tot * C, el = `<circle r="${R}" cx="70" cy="70" fill="none" stroke="${p.color}" stroke-width="18" stroke-dasharray="${Math.max(len - 3, 0)} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)" stroke-linecap="round"><title>${esc(p.label)}: ${p.value}</title></circle>`; off += len; return el; }).join('');
  return `<svg viewBox="0 0 140 140" width="150" height="150" role="img"><circle r="${R}" cx="70" cy="70" fill="none" stroke="var(--line)" stroke-width="18"/>${arcs}<text x="70" y="70" text-anchor="middle" style="font:700 26px var(--font);fill:var(--ink)">${esc(center)}</text><text x="70" y="88" text-anchor="middle" style="font:500 11px var(--font);fill:var(--muted)">${esc(sub)}</text></svg>`;
}
function spark(data, color = 'var(--accent)') {
  const W = 120, H = 44, lo = Math.min(...data), hi = Math.max(...data), r = hi - lo || 1;
  const pts = data.map((v, i) => [i * W / (data.length - 1), H - 6 - (v - lo) / r * (H - 12)]);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const id = 'sp' + hash(d);
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".25"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${W} ${H} L0 ${H} Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}
function qrArt(seedStr) {
  const N = 21; let s = hash(seedStr) || 1; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; let out = '';
  const finder = (x, y) => (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let on;
    if (finder(x, y)) { const lx = x % 14 > 6 ? x - 14 : x, ly = y > 13 ? y - 14 : y; on = lx === 0 || lx === 6 || ly === 0 || ly === 6 || (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4); } else on = rnd() > .52;
    if (on) out += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`;
  }
  return `<svg class="qr" viewBox="0 0 ${N} ${N}" fill="#0a3d40" shape-rendering="crispEdges">${out}</svg>`;
}
function countUp(el, to, ms = 900) {
  const from = 0, t0 = performance.now(), dec = String(to).includes('.') ? 1 : 0;
  const tick = t => { const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = (from + (to - from) * e).toFixed(dec); if (p < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
}

/* ---------- overlays ---------- */
function toast(msg, type = 'ok') {
  let box = $('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
  const t = document.createElement('div'); t.className = 'toast ' + type; t.setAttribute('role', 'status');
  t.innerHTML = icon(type === 'err' ? 'alert' : type === 'info' ? 'info' : 'checkc', 'lg') + `<span>${esc(msg)}</span>`; box.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 260); }, 3200);
}
function openModal(html, opts = {}) {
  closeModal(); const bg = document.createElement('div'); bg.className = 'modal-bg'; bg.id = 'modal-root';
  bg.innerHTML = `<div class="modal ${opts.wide ? 'wide' : ''}" role="dialog" aria-modal="true">${html}</div>`;
  bg.addEventListener('mousedown', e => { if (e.target === bg) closeModal(); }); document.body.appendChild(bg);
  const f = bg.querySelector('[autofocus],input,textarea,select'); if (f) setTimeout(() => f.focus(), 30);
}
function closeModal() { $('#modal-root')?.remove(); }
function openDrawer(title, html, actions = '') {
  closeDrawer(); const bg = document.createElement('div'); bg.className = 'drawer-bg'; bg.id = 'drawer-root';
  bg.innerHTML = `<aside class="drawer" role="dialog" aria-modal="true"><div class="d-h"><h3>${title}</h3><div class="row">${actions}<button class="btn btn-ghost btn-icon" data-act="close-drawer" aria-label="Close">${icon('x')}</button></div></div><div class="d-b">${html}</div></aside>`;
  bg.addEventListener('mousedown', e => { if (e.target === bg) closeDrawer(); }); document.body.appendChild(bg);
}
function closeDrawer() { $('#drawer-root')?.remove(); }
function confirmBox(title, text, okLabel, cb, danger = true) {
  openModal(`<div class="m-h"><h3>${esc(title)}</h3></div><div class="m-b muted">${text}</div><div class="m-f"><button class="btn" data-act="close-modal">Cancel</button><button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="confirm-ok">${esc(okLabel)}</button></div>`);
  $('#confirm-ok').onclick = () => { closeModal(); cb(); };
}
function printHTML(title, body) {
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
  const d = f.contentDocument; d.open();
  d.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>
  body{font-family:Segoe UI,Arial,sans-serif;color:#17302d;padding:34px;max-width:780px;margin:auto;line-height:1.5;font-size:13.5px}
  h1{font-size:22px;margin:0}h2{font-size:14px;text-transform:uppercase;letter-spacing:.08em;color:#0e7c71;margin:22px 0 8px;border-bottom:1px solid #d6e4e1;padding-bottom:4px}
  .hd{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #0e9384;padding-bottom:12px;margin-bottom:6px}
  table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #e4ecea;padding:7px 6px;text-align:left;vertical-align:top}th{font-size:11px;text-transform:uppercase;color:#5b706c}
  .kv{display:grid;grid-template-columns:150px 1fr;gap:4px 12px}.kv b{color:#5b706c;font-weight:600}.badge{display:inline-block;padding:2px 10px;border-radius:99px;background:#e6f6f3;font-weight:700;font-size:12px}
  .foot{margin-top:30px;font-size:11px;color:#7a8d89;border-top:1px dashed #cfdcd9;padding-top:10px}.rx{font-size:46px;font-style:italic;color:#0e9384;font-family:Georgia,serif;line-height:1}
  </style></head><body>${body}<div class="foot">Generated by Health-Check Pro (academic prototype). AI summaries are decision-support only and not a medical diagnosis.</div></body></html>`); d.close();
  setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 2000); }, 250);
}
function downloadFile(name, text, type = 'application/json') {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 500);
}
