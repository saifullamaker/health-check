/* ==========================================================
   Health-Check Pro — app core (router, shell, global actions)
   ========================================================== */
const V = {};       // view registry:  V['patient/dashboard'] = (user, params) => html | {html, after}
const ACT = {};     // click actions:  data-act="name"
const SUBMIT = {};  // form handlers:  data-submit="name"
const INPUT = {};   // input handlers: data-input="name"

const NAV = {
  patient: [['dashboard', 'Dashboard', 'home'], ['case', 'AI Case Taking', 'bot', 'new'], ['appointments', 'Appointments', 'calendar'], ['reports', 'My Reports', 'file'], ['prescriptions', 'Prescriptions', 'pill'], ['profile', 'Profile & History', 'user']],
  doctor: [['dashboard', 'Dashboard', 'home'], ['queue', 'Triage Queue', 'activity', 'queue'], ['search', 'Patient Search', 'search'], ['appointments', 'Appointments', 'calendar', 'appts'], ['prescriptions', 'Issued Prescriptions', 'pill']],
  admin: [['overview', 'Overview', 'grid'], ['patients', 'Patients', 'users'], ['doctors', 'Doctors', 'steth', 'pending'], ['audit', 'Audit Log', 'list'], ['settings', 'Settings', 'sliders']]
};
const ROLE_LABEL = { patient: 'Patient Portal', doctor: 'Doctor Portal', admin: 'Admin Console' };
const HOME = { patient: 'dashboard', doctor: 'dashboard', admin: 'overview' };

const go = h => { if (location.hash === h) route(); else location.hash = h; };
const root = () => $('#app');

function setTheme(t) { document.documentElement.dataset.theme = t; try { localStorage.setItem(THEME_KEY, t); } catch (e) { } }
function initTheme() {
  let t = null; try { t = localStorage.getItem(THEME_KEY); } catch (e) { }
  setTheme(t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
}

/* ---------- router ---------- */
function route() {
  closeModal(); closeDrawer(); closeMenus();
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const [a, b, ...rest] = parts, user = currentUser();
  document.documentElement.dataset.role = '';
  if (!a) return renderPublic(V.landing());
  if (a === 'login' || a === 'register') {
    const key = a + '/' + (b || 'patient'); if (!V[key]) return go('#/');
    document.documentElement.dataset.role = '';
    return renderPublic(V[key]());
  }
  if (!NAV[a]) return go('#/');
  if (!user || user.role !== a) { if (user) { session.clear(); } toast('Please sign in to continue', 'info'); return go('#/login/' + a); }
  document.documentElement.dataset.role = a;
  const page = b || HOME[a], key = a + '/' + page;
  if (!V[key]) return go(`#/${a}/${HOME[a]}`);
  renderApp(user, a, page, rest, V[key](user, rest));
}
function renderPublic(out) {
  const r = typeof out === 'string' ? { html: out } : out;
  root().innerHTML = r.html; window.scrollTo(0, 0); r.after && r.after();
}
function badgeCount(user, k) {
  if (k === 'queue') return db.reports.filter(x => x.status === 'pending').length || '';
  if (k === 'appts') return db.appts.filter(x => x.doctorId === user.id && x.status === 'Pending').length || '';
  if (k === 'pending') return db.doctors.filter(x => x.status === 'Pending').length || '';
  return k;
}
function renderApp(user, role, page, params, out) {
  const r = typeof out === 'string' ? { html: out } : out;
  let shell = $('.app', root());
  if (!shell || shell.dataset.role !== role || shell.dataset.uid !== user.id) {
    root().innerHTML = `<div class="app" data-role="${role}" data-uid="${user.id}">
      <aside class="side" id="side"></aside>
      <div class="main">
        <header class="top" id="top"></header>
        <main class="view" id="view" tabindex="-1"></main>
      </div></div><div class="scrim" id="scrim" data-act="close-menu"></div>`;
  }
  const nowKey = role === 'doctor' && ['record', 'consult', 'rx'].includes(page) ? 'search' : page;
  $('#side').innerHTML = `
    <a class="brand" href="#/${role}/${HOME[role]}"><span class="mark">${icon('heart', 'lg')}</span><span>Health-Check<small>${ROLE_LABEL[role]}</small></span></a>
    <nav class="nav" aria-label="Main">
      <div class="nav-label">Menu</div>
      ${NAV[role].map(([k, l, ic, b]) => { const c = b ? badgeCount(user, b) : ''; return `<a href="#/${role}/${k}" class="${k === nowKey ? 'on' : ''}" ${k === nowKey ? 'aria-current="page"' : ''}>${icon(ic)}<span>${l}</span>${c ? `<span class="pill ${c === 'new' ? 'new' : ''}">${c}</span>` : ''}</a>`; }).join('')}
    </nav>
    <div class="side-foot">
      <div class="me">${avatar(user.fullName, 38)}<div class="who"><b>${esc(user.fullName)}</b><span>${role === 'patient' ? user.id : role === 'doctor' ? user.specialization.split('&')[0] : 'Super admin'}</span></div></div>
      <button class="btn btn-ghost btn-block mt-s" data-act="logout" style="justify-content:flex-start">${icon('logout')} Sign out</button>
    </div>`;
  const unread = db.notifs.filter(n => n.userId === user.id && !n.read).length;
  $('#top').innerHTML = `
    <button class="btn btn-ghost btn-icon burger" data-act="open-menu" aria-label="Open menu">${icon('menu', 'lg')}</button>
    <button class="cmdk" data-act="cmdk">${icon('search')}<span>Search pages${role !== 'patient' ? ', patients' : ''}…</span><kbd>Ctrl K</kbd></button>
    <div class="grow"></div>
    <button class="btn btn-ghost btn-icon" data-act="toggle-theme" aria-label="Toggle theme">${icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon', 'lg')}</button>
    <div class="dd"><button class="btn btn-ghost btn-icon" data-act="notif" aria-label="Notifications" style="position:relative">${icon('bell', 'lg')}${unread ? `<span class="bell-dot">${unread}</span>` : ''}</button><div id="notif-menu"></div></div>`;
  const v = $('#view'); v.style.animation = 'none'; void v.offsetWidth; v.style.animation = ''; v.innerHTML = r.html;
  window.scrollTo(0, 0); closeMenu(); r.after && r.after();
}
function rerender() { route(); }

/* ---------- menus, notifications, palette ---------- */
function closeMenu() { $('#side')?.classList.remove('open'); $('#scrim')?.classList.remove('on'); }
function closeMenus() { const m = $('#notif-menu'); if (m) m.innerHTML = ''; }
const NOTIF_ICON = { rx: 'pill', appt: 'calendar', alert: 'alert', case: 'bot', info: 'info', consult: 'steth' };
ACT['notif'] = el => {
  const m = $('#notif-menu'), u = currentUser(); if (m.innerHTML) return closeMenus();
  const list = db.notifs.filter(n => n.userId === u.id).slice(0, 8);
  m.innerHTML = `<div class="dd-menu"><div class="hd"><span>Notifications</span><button class="btn btn-ghost btn-sm" data-act="notif-read">Mark all read</button></div>
    ${list.length ? list.map(n => `<div class="notif ${n.read ? '' : 'unread'}"><div class="ico">${icon(NOTIF_ICON[n.type] || 'bell')}</div><div><div>${esc(n.text)}</div><div class="xs muted">${ago(n.date)}</div></div></div>`).join('') : emptyState('bell', 'All caught up', 'No notifications yet.')}</div>`;
};
ACT['notif-read'] = () => { const u = currentUser(); db.notifs.forEach(n => { if (n.userId === u.id) n.read = true; }); saveDB(); closeMenus(); $('.bell-dot')?.remove(); toast('Notifications marked as read', 'info'); };
ACT['toggle-theme'] = el => { const d = document.documentElement.dataset.theme !== 'dark'; setTheme(d ? 'dark' : 'light'); el.innerHTML = icon(d ? 'sun' : 'moon', 'lg'); };
ACT['logout'] = () => { const u = currentUser(); session.clear(); toast('Signed out. See you soon!', 'info'); go('#/'); };
ACT['open-menu'] = () => { $('#side').classList.add('open'); $('#scrim').classList.add('on'); };
ACT['close-menu'] = closeMenu;
ACT['close-modal'] = closeModal;
ACT['close-drawer'] = closeDrawer;
ACT['toggle-pw'] = el => { const i = el.parentElement.querySelector('input'); const s = i.type === 'password'; i.type = s ? 'text' : 'password'; el.innerHTML = icon(s ? 'eyeoff' : 'eye'); };
ACT['demo-login'] = el => { loginAs(el.dataset.role); };
ACT['fill-cred'] = el => { $('#email').value = el.dataset.email; $('#password').value = el.dataset.pw; $('#email').focus(); toast('Demo credentials filled', 'info'); };
ACT['scroll'] = (el, e) => { e && e.preventDefault(); $(el.dataset.to)?.scrollIntoView({ behavior: 'smooth' }); };
ACT['goto'] = el => go(el.dataset.href);

function loginAs(role) {
  const u = role === 'patient' ? db.patients[0] : role === 'doctor' ? db.doctors[0] : ADMIN;
  session.set(u, role); logEvent('login', `${u.fullName} signed in`, u.id); toast(`Welcome, ${u.fullName.replace(/^Dr\.\s*/, '')}!`); go(`#/${role}/${HOME[role]}`);
}

let cmdSel = 0;
ACT['cmdk'] = () => {
  const u = currentUser(); if (!u) return;
  const items = NAV[u.role].map(([k, l, ic]) => ({ l, ic, s: 'Go to page', h: `#/${u.role}/${k}` }));
  if (u.role === 'doctor') db.patients.forEach(p => items.push({ l: p.fullName, ic: 'user', s: p.id, h: `#/doctor/record/${p.id}` }));
  if (u.role === 'admin') db.patients.forEach(p => items.push({ l: p.fullName, ic: 'user', s: p.id, h: `#/admin/patients` }));
  window.__cmd = items; cmdSel = 0;
  closeModal(); const bg = document.createElement('div'); bg.className = 'modal-bg'; bg.id = 'modal-root';
  bg.innerHTML = `<div class="cmd"><input id="cmd-in" placeholder="Type to search…" autocomplete="off" aria-label="Command search"><div class="res" id="cmd-res"></div></div>`;
  bg.addEventListener('mousedown', e => { if (e.target === bg) closeModal(); }); document.body.appendChild(bg);
  const draw = () => {
    const q = $('#cmd-in').value.toLowerCase(), list = items.filter(i => (i.l + ' ' + i.s).toLowerCase().includes(q)).slice(0, 9); window.__cmdList = list; cmdSel = Math.min(cmdSel, Math.max(0, list.length - 1));
    $('#cmd-res').innerHTML = list.length ? list.map((i, n) => `<div class="it ${n === cmdSel ? 'sel' : ''}" data-act="cmd-go" data-i="${n}">${icon(i.ic)}<span>${esc(i.l)}</span><small>${esc(i.s)}</small></div>`).join('') : emptyState('search', 'No matches', '');
  };
  $('#cmd-in').addEventListener('input', () => { cmdSel = 0; draw(); });
  $('#cmd-in').addEventListener('keydown', e => {
    const n = (window.__cmdList || []).length;
    if (e.key === 'ArrowDown') { cmdSel = (cmdSel + 1) % n; draw(); e.preventDefault(); } else if (e.key === 'ArrowUp') { cmdSel = (cmdSel - 1 + n) % n; draw(); e.preventDefault(); }
    else if (e.key === 'Enter' && n) { const h = window.__cmdList[cmdSel].h; closeModal(); go(h); }
  });
  draw(); $('#cmd-in').focus();
};
ACT['cmd-go'] = el => { const h = window.__cmdList[+el.dataset.i].h; closeModal(); go(h); };

/* ---------- global delegation ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]');
  if (!e.target.closest('.dd')) closeMenus();
  if (t && ACT[t.dataset.act]) { if (t.tagName === 'A' && !t.getAttribute('href')) e.preventDefault(); ACT[t.dataset.act](t, e); }
});
document.addEventListener('submit', e => { const f = e.target.closest('[data-submit]'); if (f && SUBMIT[f.dataset.submit]) { e.preventDefault(); SUBMIT[f.dataset.submit](f, e); } });
document.addEventListener('input', e => { const t = e.target.closest('[data-input]'); if (t && INPUT[t.dataset.input]) INPUT[t.dataset.input](t, e); });
document.addEventListener('change', e => { const t = e.target.closest('[data-change]'); if (t && INPUT[t.dataset.change]) INPUT[t.dataset.change](t, e); });
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && currentUser()) { e.preventDefault(); ACT['cmdk'](); }
  if (e.key === 'Escape') { closeModal(); closeDrawer(); closeMenus(); closeMenu(); }
});
window.addEventListener('hashchange', route);
window.addEventListener('storage', e => { if (e.key === KEY) { loadDB(); } });

/* ---------- boot ---------- */
function boot() { loadDB(); initTheme(); route(); }
