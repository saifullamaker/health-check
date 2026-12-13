/* ==========================================================
   Admin console
   ========================================================== */
const AUD_ICON = { case: 'bot', consult: 'steth', rx: 'pill', signup: 'user', login: 'lock', appt: 'calendar', admin: 'shield' };
function activitySeries(days = 14) {
  const labels = [], cases = [], consults = [], logins = [];
  for (let i = days - 1; i >= 0; i--) { const d = dayOffset(-i); labels.push(fmtShort(d)); const on = t => db.audit.filter(a => a.type === t && a.date.slice(0, 10) === d).length; cases.push(on('case')); consults.push(on('consult') + on('rx')); logins.push(on('login') + on('signup')); }
  return { labels, cases, consults, logins };
}
V['admin/overview'] = () => {
  const s = activitySeries(), pend = db.doctors.filter(d => d.status === 'Pending'), kb = Math.round((localStorage.getItem(KEY) || '').length / 1024);
  const lv = l => db.reports.filter(r => r.ai.level === l).length;
  const sum = a => a.reduce((x, y) => x + y, 0);
  return {
    html: `<div class="page-h"><div><span class="eyebrow">Platform</span><h1>Overview</h1><p>Live metrics across the patient and doctor portals.</p></div><div class="row"><button class="btn" data-act="export-db">${icon('download', 'sm')} Export data</button></div></div>
    <div class="grid g4 mb">
      ${[['users', 'Patients', db.patients.length, `+${db.patients.filter(p => p.joined >= dayOffset(-30)).length} this month`], ['steth', 'Verified doctors', db.doctors.filter(d => d.status === 'Verified').length, `${pend.length} pending`], ['bot', 'AI case reports', db.reports.length, `${db.reports.filter(r => r.status === 'pending').length} awaiting review`], ['pill', 'Prescriptions', db.rx.length, `${db.consults.length} consultations`]]
        .map(([i, l, n, d]) => `<div class="card stat tight"><div class="lbl"><span class="ico">${icon(i)}</span>${l}</div><div class="val" data-count="${n}">0</div><span class="delta flat">${d}</span></div>`).join('')}</div>
    <div class="grid g-main">
      <div class="col" style="gap:18px;min-width:0">
        <div class="card"><div class="card-h"><div><h3>Platform activity</h3><div class="sub">Last 14 days · ${sum(s.cases)} cases, ${sum(s.consults)} consults/Rx, ${sum(s.logins)} sign-ins</div></div></div>
          ${lineChart({ labels: s.labels, h: 230, min: 0, series: [{ name: 'AI cases', color: 'var(--accent)', data: s.cases }, { name: 'Consults & Rx', color: '#e0703a', data: s.consults, area: false }, { name: 'Sign-ins & signups', color: '#2b8ad6', data: s.logins, area: false }] })}
          <div class="legend mt-s"><span><i style="background:var(--accent)"></i>AI cases</span><span><i style="background:#e0703a"></i>Consults & Rx</span><span><i style="background:#2b8ad6"></i>Sign-ins & signups</span></div></div>
        <div class="card"><div class="card-h"><h3>Recent activity</h3><a class="btn btn-ghost btn-sm" href="#/admin/audit">Full log</a></div><div class="list">${db.audit.slice(-6).reverse().map(a => `<div class="li"><div class="ico">${icon(AUD_ICON[a.type] || 'info')}</div><div class="grow"><div class="t">${esc(a.text)}</div><div class="s">${esc(a.actor)} · ${ago(a.date)}</div></div></div>`).join('')}</div></div>
      </div>
      <div class="col" style="gap:18px;min-width:0">
        <div class="card"><div class="card-h"><h3>Doctor verification</h3><span class="badge ${pend.length ? 'warn' : 'ok'}">${pend.length} pending</span></div>
          ${pend.length ? pend.map(d => `<div class="li">${avatar(d.fullName, 42)}<div class="grow"><div class="t">${esc(d.fullName)}</div><div class="s">${esc(d.specialization)} · ${esc(d.regNumber)}</div></div><button class="btn btn-sm btn-primary" data-act="doc-status" data-id="${d.id}" data-v="Verified">Approve</button><button class="btn btn-sm btn-ghost" data-act="doc-status" data-id="${d.id}" data-v="Rejected" aria-label="Reject">${icon('x', 'sm')}</button></div>`).join('') : emptyState('checkc', 'All verified', 'No pending applications.')}</div>
        <div class="card"><div class="card-h"><h3>Case urgency</h3></div><div class="donut-wrap">${donut([{ label: 'High', value: lv('high'), color: 'var(--danger)' }, { label: 'Moderate', value: lv('moderate'), color: '#f0a52a' }, { label: 'Low', value: lv('low'), color: 'var(--ok)' }], db.reports.length, 'cases')}<div class="legend col" style="gap:8px"><span><i style="background:var(--danger)"></i>High · ${lv('high')}</span><span><i style="background:#f0a52a"></i>Moderate · ${lv('moderate')}</span><span><i style="background:var(--ok)"></i>Low · ${lv('low')}</span></div></div></div>
        <div class="card"><div class="card-h"><h3>System health</h3><span class="badge ok"><span class="dot"></span>Operational</span></div>
          ${[['Uptime', '99.98%', 99.98], ['Local storage used', kb + ' KB', Math.min(100, kb / 5120 * 100)], ['AI triage engine', 'Rule-based v1', 100]].map(([k, v, p]) => `<div class="mb"><div class="row between small"><span class="muted">${k}</span><b>${v}</b></div><div class="meter mt-s"><i style="width:${p}%"></i></div></div>`).join('')}</div>
      </div></div>`,
    after() { $$('[data-count]').forEach(el => countUp(el, +el.dataset.count, 700)); }
  };
};
ACT['doc-status'] = el => {
  const d = getDoctor(el.dataset.id), v = el.dataset.v; if (v === 'Rejected') { db.doctors = db.doctors.filter(x => x.id !== d.id); toast(d.fullName + ' application rejected', 'info'); } else { d.status = v; notify(d.id, 'Your account has been ' + v.toLowerCase() + '.', 'info'); toast(`${d.fullName} is now ${v}`); }
  logEvent('admin', `${d.fullName} → ${v}`, 'ADMIN'); saveDB(); rerender();
};

let PQ = '', PSORT = 'id';
V['admin/patients'] = () => {
  let l = db.patients.filter(p => !PQ || (p.id + p.fullName + p.email).toLowerCase().includes(PQ.toLowerCase())); l = [...l].sort((a, b) => String(a[PSORT]).localeCompare(String(b[PSORT])));
  return { html: `<div class="page-h"><div><span class="eyebrow">Directory</span><h1>Patients</h1><p>${db.patients.length} registered permanent IDs.</p></div></div>
  <div class="card flush"><div style="padding:16px"><div class="input-wrap" style="max-width:360px">${icon('search')}<input class="input" id="pq" data-input="pq" value="${esc(PQ)}" placeholder="Filter by name, ID or email"></div></div>
  <div class="tbl-wrap"><table class="tbl"><thead><tr><th class="sortable" data-act="psort" data-k="id">Patient ID ${PSORT === 'id' ? '↓' : ''}</th><th class="sortable" data-act="psort" data-k="fullName">Name ${PSORT === 'fullName' ? '↓' : ''}</th><th>Email</th><th>Blood</th><th>Joined</th><th>Reports</th><th></th></tr></thead><tbody>
  ${l.map(p => `<tr><td class="mono"><b>${p.id}</b></td><td><div class="row">${avatar(p.fullName, 34)}<b>${esc(p.fullName)}</b></div></td><td class="muted">${esc(p.email)}</td><td><span class="badge accent">${esc(p.bloodGroup)}</span></td><td class="muted nowrap">${fmtDate(p.joined)}</td><td>${db.reports.filter(r => r.patientId === p.id).length}</td><td class="right nowrap"><button class="btn btn-sm" data-act="pat-view" data-id="${p.id}">View</button> <button class="btn btn-sm btn-danger" data-act="pat-del" data-id="${p.id}" aria-label="Delete ${esc(p.fullName)}">${icon('trash', 'sm')}</button></td></tr>`).join('') || `<tr><td colspan="7">${emptyState('search', 'No matches', '')}</td></tr>`}</tbody></table></div></div>`,
    after() { const i = $('#pq'); if (i && PQ) { i.focus(); i.setSelectionRange(PQ.length, PQ.length); } } };
};
INPUT['pq'] = el => { PQ = el.value; rerender(); };
ACT['psort'] = el => { PSORT = el.dataset.k; rerender(); };
ACT['pat-view'] = el => { const p = getPatient(el.dataset.id); openDrawer(esc(p.fullName), `${idCard(p)}<dl class="kv mt"><dt>Email</dt><dd>${esc(p.email)}</dd><dt>Mobile</dt><dd>${esc(p.mobile)}</dd><dt>Address</dt><dd>${esc(p.address)}</dd><dt>Conditions</dt><dd>${esc(p.medicalHistory.pastDiseases)}</dd><dt>Allergies</dt><dd>${esc(p.medicalHistory.allergies)}</dd><dt>Reports</dt><dd>${db.reports.filter(r => r.patientId === p.id).length}</dd><dt>Prescriptions</dt><dd>${db.rx.filter(r => r.patientId === p.id).length}</dd></dl>`); };
ACT['pat-del'] = el => { const p = getPatient(el.dataset.id); confirmBox('Delete patient?', `This permanently removes <b>${esc(p.fullName)}</b> (${p.id}) and all linked records.`, 'Delete', () => { const id = p.id; db.patients = db.patients.filter(x => x.id !== id); ['reports', 'consults', 'rx', 'appts'].forEach(k => db[k] = db[k].filter(x => x.patientId !== id)); logEvent('admin', `Deleted patient ${id}`, 'ADMIN'); saveDB(); toast('Patient deleted', 'info'); rerender(); }); };

V['admin/doctors'] = () => `<div class="page-h"><div><span class="eyebrow">Directory</span><h1>Doctors</h1><p>Verify, suspend or add clinicians.</p></div><button class="btn btn-primary" data-act="doc-add">${icon('plus', 'sm')} Add doctor</button></div>
  <div class="grid g2">${db.doctors.map(d => `<div class="card"><div class="row" style="align-items:flex-start;gap:14px">${avatar(d.fullName, 54)}<div class="grow"><div class="row between"><h3>${esc(d.fullName)}</h3>${statusBadge(d.status)}</div><div class="small muted">${esc(d.specialization)}</div><div class="xs muted mt-s">${esc(d.hospital)} · ${esc(d.experience)} · <span class="mono">${esc(d.regNumber)}</span></div>
    <div class="row wrap mt">${d.status === 'Pending' ? `<button class="btn btn-sm btn-primary" data-act="doc-status" data-id="${d.id}" data-v="Verified">Approve</button><button class="btn btn-sm btn-danger" data-act="doc-status" data-id="${d.id}" data-v="Rejected">Reject</button>` : d.status === 'Verified' ? `<button class="btn btn-sm" data-act="doc-status" data-id="${d.id}" data-v="Suspended">Suspend</button>` : `<button class="btn btn-sm btn-primary" data-act="doc-status" data-id="${d.id}" data-v="Verified">Reinstate</button>`}<span class="xs muted">${db.consults.filter(c => c.doctorId === d.id).length} consultations</span></div></div></div></div>`).join('')}</div>`;
ACT['doc-add'] = () => openModal(`<div class="m-h"><h3>Add doctor</h3><button class="btn btn-ghost btn-icon" data-act="close-modal" aria-label="Close">${icon('x')}</button></div><form data-submit="doc-add"><div class="m-b form-grid"><div class="field full"><label>Full name</label><input class="input" name="n" required autofocus placeholder="Dr. Jane Appleseed"></div><div class="field"><label>Specialization</label><input class="input" name="s" required></div><div class="field"><label>Registration no.</label><input class="input" name="r" required></div><div class="field full"><label>Email</label><input class="input" type="email" name="e" required></div></div><div class="m-f"><button type="button" class="btn" data-act="close-modal">Cancel</button><button class="btn btn-primary">Create verified account</button></div></form>`);
SUBMIT['doc-add'] = f => { const g = n => f.elements[n].value.trim(); if (db.doctors.some(d => d.email.toLowerCase() === g('e').toLowerCase())) return toast('Email already in use', 'err'); const name = g('n'); db.doctors.push({ id: 'DOC-' + (101 + db.doctors.length), fullName: /^dr/i.test(name) ? name : 'Dr. ' + name, regNumber: g('r'), specialization: g('s'), qualifications: '—', experience: '—', hospital: 'Health-Check Network', email: g('e'), mobile: '', password: 'password123', status: 'Verified', rating: 4.5, joined: todayStr() }); saveDB(); logEvent('admin', `Added doctor ${name}`, 'ADMIN'); closeModal(); toast('Doctor added (password: password123)'); rerender(); };

let AF = 'all';
V['admin/audit'] = () => { const l = db.audit.filter(a => AF === 'all' || a.type === AF).slice().reverse().slice(0, 80);
  return `<div class="page-h"><div><span class="eyebrow">Compliance</span><h1>Audit log</h1><p>Every important action across the platform.</p></div></div>
  <div class="pill-tabs mb">${['all', 'case', 'consult', 'rx', 'signup', 'login', 'admin'].map(k => `<button class="${AF === k ? 'on' : ''}" data-act="aud-f" data-v="${k}">${k === 'all' ? 'All' : k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div>
  <div class="card"><div class="list">${l.map(a => `<div class="li"><div class="ico">${icon(AUD_ICON[a.type] || 'info')}</div><div class="grow"><div class="t">${esc(a.text)}</div><div class="s">${esc(a.actor)} · ${fmtDate(a.date)} ${fmtTime(a.date)}</div></div><span class="badge">${a.type}</span></div>`).join('') || emptyState('list', 'No events', '')}</div></div>`; };
ACT['aud-f'] = el => { AF = el.dataset.v; rerender(); };

V['admin/settings'] = () => `<div class="page-h"><div><span class="eyebrow">Demo tools</span><h1>Settings</h1><p>Control the exhibition dataset and prototype behaviour.</p></div></div>
  <div class="grid g2"><div class="card"><div class="card-h"><h3>Prototype behaviour</h3></div>
    <div class="li"><div class="grow"><div class="t">Simulate AI typing latency</div><div class="s">Adds realistic delays to Aria’s replies</div></div><label class="switch"><input type="checkbox" data-change="set-lat" ${db.settings.aiLatency ? 'checked' : ''}><i></i></label></div></div>
  <div class="card"><div class="card-h"><h3>Data</h3></div><div class="col">
    <button class="btn" data-act="export-db">${icon('download', 'sm')} Export database (JSON)</button>
    <label class="btn" style="cursor:pointer">${icon('upload', 'sm')} Import database<input type="file" accept="application/json" data-change="import-db" class="sr"></label>
    <button class="btn btn-danger" data-act="reset-db">${icon('refresh', 'sm')} Reset demo data</button></div></div></div>`;
INPUT['set-lat'] = el => { db.settings.aiLatency = el.checked; saveDB(); toast('Setting saved', 'info'); };
INPUT['import-db'] = el => { const f = el.files[0]; if (!f) return; f.text().then(t => { try { const d = JSON.parse(t); if (d.v !== 1 || !d.patients) throw 0; db = d; saveDB(); toast('Database imported'); rerender(); } catch (e) { toast('Invalid database file', 'err'); } }); };
ACT['export-db'] = () => { downloadFile('health-check-db.json', JSON.stringify(db, null, 2)); toast('Export started', 'info'); };
ACT['reset-db'] = () => confirmBox('Reset all demo data?', 'This restores the original sample patients, doctors, reports and prescriptions.', 'Reset data', () => { resetDB(); toast('Demo data restored'); rerender(); });
