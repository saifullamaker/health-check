/* ==========================================================
   Doctor portal
   ========================================================== */
const URG_RANK = { high: 0, moderate: 1, low: 2 };
const triage = () => db.reports.filter(r => r.status === 'pending').sort((a, b) => URG_RANK[a.ai.level] - URG_RANK[b.ai.level] || b.date.localeCompare(a.date));
const caseRow = r => `<div class="li click" data-act="report-view" data-id="${r.reportId}">${avatar(r.patientName, 42)}<div class="grow"><div class="t">${esc(r.complaint.length > 52 ? r.complaint.slice(0, 52) + '…' : r.complaint)}</div><div class="s">${esc(r.patientName)} · <span class="mono">${r.patientId}</span> · ${ago(r.date)} · ${esc(r.ai.specialty)}</div></div>${urgBadge(r.ai.level)}<a class="btn btn-sm" href="#/doctor/record/${r.patientId}" data-act="stop">Open record</a></div>`;
ACT['stop'] = (el, e) => e.stopPropagation();

function weekBars() {
  const labels = [], data = [];
  for (let i = 6; i >= 0; i--) { const d = dayOffset(-i); labels.push(new Date(d + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' })); data.push(db.audit.filter(a => a.type === 'consult' && a.date.slice(0, 10) === d).length + db.consults.filter(c => c.date.slice(0, 10) === d).length); }
  return barChart({ labels, data, h: 190 });
}
V['doctor/dashboard'] = u => {
  const q = triage(), today = db.appts.filter(a => a.doctorId === u.id && a.date === todayStr() && a.status !== 'Cancelled').sort((a, b) => a.time.localeCompare(b.time));
  const lv = l => db.reports.filter(r => r.ai.level === l).length, my = db.consults.filter(c => c.doctorId === u.id).length, myRx = db.rx.filter(r => r.doctorId === u.id).length;
  return {
    html: `<div class="page-h"><div><span class="eyebrow">${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span><h1>${greeting()}, ${esc(u.fullName.replace('Dr. ', 'Dr. ').split(' ').slice(0, 2).join(' '))}</h1><p>${q.length} case${q.length === 1 ? '' : 's'} awaiting review${q.filter(r => r.ai.level === 'high').length ? ` — <b style="color:var(--danger)">${q.filter(r => r.ai.level === 'high').length} high urgency</b>` : ''} · ${today.length} appointment${today.length === 1 ? '' : 's'} today.</p></div>
      <form class="row" data-submit="quick-id" style="gap:8px"><div class="input-wrap" style="width:260px">${icon('search')}<input class="input" id="quick-id" placeholder="Patient ID or name…" list="pids" autocomplete="off"></div><datalist id="pids">${db.patients.map(p => `<option value="${p.id}">${esc(p.fullName)}</option>`).join('')}</datalist><button class="btn btn-primary">Open</button></form></div>
    <div class="grid g4 mb">
      <div class="card stat tight"><div class="lbl"><span class="ico">${icon('activity')}</span>Pending cases</div><div class="val" data-count="${q.length}">0</div><span class="delta flat">${lv('high')} high · ${lv('moderate')} moderate</span></div>
      <div class="card stat tight"><div class="lbl"><span class="ico">${icon('calendar')}</span>Today’s visits</div><div class="val" data-count="${today.length}">0</div><span class="delta flat">${db.appts.filter(a => a.doctorId === u.id && a.status === 'Pending').length} awaiting confirmation</span></div>
      <div class="card stat tight"><div class="lbl"><span class="ico">${icon('steth')}</span>Consultations</div><div class="val" data-count="${my}">0</div><span class="delta up">▲ lifetime total</span></div>
      <div class="card stat tight"><div class="lbl"><span class="ico">${icon('pill')}</span>Prescriptions</div><div class="val" data-count="${myRx}">0</div><span class="delta up">▲ issued by you</span></div>
    </div>
    <div class="grid g-main">
      <div class="col" style="gap:18px;min-width:0">
        <div class="card"><div class="card-h"><div><h3>Triage queue</h3><div class="sub">Most urgent first</div></div><a class="btn btn-ghost btn-sm" href="#/doctor/queue">See all</a></div>${q.length ? `<div class="list">${q.slice(0, 5).map(caseRow).join('')}</div>` : emptyState('checkc', 'Queue is clear', 'No cases awaiting review.')}</div>
        <div class="card"><div class="card-h"><div><h3>Consultations this week</h3><div class="sub">Completed per day</div></div></div>${weekBars()}</div>
      </div>
      <div class="col" style="gap:18px;min-width:0">
        <div class="card"><div class="card-h"><h3>Today’s schedule</h3><a class="btn btn-ghost btn-sm" href="#/doctor/appointments">All</a></div>
          ${today.length ? `<div class="timeline">${today.map(a => `<div class="tl"><div class="t">${a.time} · ${esc(a.patientName)}</div><div class="s">${esc(a.reason)} ${statusBadge(a.status)}</div><a class="btn btn-sm mt-s" href="#/doctor/consult/${a.patientId}">Start consultation</a></div>`).join('')}</div>` : emptyState('calendar', 'Nothing today', 'Enjoy the quiet.')}</div>
        <div class="card"><div class="card-h"><h3>Case urgency mix</h3></div><div class="donut-wrap">${donut([{ label: 'High', value: lv('high'), color: 'var(--danger)' }, { label: 'Moderate', value: lv('moderate'), color: '#f0a52a' }, { label: 'Low', value: lv('low'), color: 'var(--ok)' }], db.reports.length, 'reports')}<div class="legend col" style="gap:8px"><span><i style="background:var(--danger)"></i>High · ${lv('high')}</span><span><i style="background:#f0a52a"></i>Moderate · ${lv('moderate')}</span><span><i style="background:var(--ok)"></i>Low · ${lv('low')}</span></div></div></div>
      </div></div>`,
    after() { $$('[data-count]').forEach(el => countUp(el, +el.dataset.count, 700)); }
  };
};
function findPatient(q) { q = q.trim().toLowerCase(); return db.patients.find(p => p.id.toLowerCase() === q) || db.patients.find(p => p.fullName.toLowerCase().includes(q)); }
SUBMIT['quick-id'] = () => { const p = findPatient($('#quick-id').value); if (!p) return toast('No patient found for that ID or name', 'err'); go('#/doctor/record/' + p.id); };

V['doctor/queue'] = () => { const q = triage(), done = sortDesc(db.reports.filter(r => r.status === 'reviewed'), 'date');
  return `<div class="page-h"><div><span class="eyebrow">Triage</span><h1>Case queue</h1><p>AI-ranked by urgency. Open a case to review and consult.</p></div></div>
  <div class="card mb"><div class="card-h"><h3>Awaiting review <span class="badge accent">${q.length}</span></h3></div>${q.length ? `<div class="list">${q.map(caseRow).join('')}</div>` : emptyState('checkc', 'Queue is clear', '')}</div>
  <div class="card"><div class="card-h"><h3>Reviewed</h3></div>${done.length ? `<div class="list">${done.map(caseRow).join('')}</div>` : emptyState('file', 'None yet', '')}</div>`; };

V['doctor/search'] = () => ({
  html: `<div class="page-h"><div><span class="eyebrow">Records</span><h1>Patient search</h1><p>Find any patient by permanent ID, name or condition.</p></div></div>
  <div class="card"><div class="input-wrap">${icon('search')}<input class="input" id="ps" data-input="psearch" placeholder="Try HC-2026-0001, “Sarah” or “diabetes”…" autocomplete="off" style="font-size:16px;padding:14px 14px 14px 42px"></div><div id="ps-res" class="mt"></div></div>`,
  after() { INPUT['psearch']($('#ps')); $('#ps').focus(); }
});
INPUT['psearch'] = el => {
  const q = el.value.trim().toLowerCase(), list = db.patients.filter(p => !q || (p.id + ' ' + p.fullName + ' ' + p.medicalHistory.pastDiseases + ' ' + p.email).toLowerCase().includes(q));
  $('#ps-res').innerHTML = list.length ? `<div class="lbl mb">${q ? list.length + ' match' + (list.length > 1 ? 'es' : '') : 'All patients'}</div><div class="list">${list.map(p => `<a class="li click" href="#/doctor/record/${p.id}" style="color:inherit">${avatar(p.fullName, 44)}<div class="grow"><div class="t">${esc(p.fullName)} <span class="mono muted">${p.id}</span></div><div class="s">${ageOf(p.dob)} · ${esc(p.gender)} · ${esc(p.bloodGroup)} · ${esc(p.medicalHistory.chronic)}</div></div>${/none/i.test(p.medicalHistory.allergies) ? '' : `<span class="tag red">Allergy: ${esc(p.medicalHistory.allergies.split(',')[0])}</span>`}${icon('right', 'sm')}</a>`).join('')}</div>` : emptyState('search', 'No patient found', 'Check the ID format HC-2026-0001.');
};

/* ---------- patient record ---------- */
let REC_TAB = 'overview';
V['doctor/record'] = (u, [pid]) => {
  const p = getPatient(pid); if (!p) { return `<div class="card">${emptyState('search', 'Patient not found', '')}<a class="btn" href="#/doctor/search">Back to search</a></div>`; }
  const reports = sortDesc(db.reports.filter(r => r.patientId === pid), 'date'), cons = sortDesc(db.consults.filter(c => c.patientId === pid), 'date'), rxs = sortDesc(db.rx.filter(r => r.patientId === pid), 'date'), h = p.medicalHistory, l = p.lifestyle, last = (p.vitals || []).slice(-1)[0];
  const tabs = [['overview', 'Overview'], ['cases', 'AI reports', reports.length], ['consults', 'Consultations', cons.length], ['rx', 'Prescriptions', rxs.length]];
  let body = '';
  if (REC_TAB === 'overview') body = `<div class="grid g2">
    <div class="card"><div class="card-h"><h3>Medical history</h3></div><dl class="kv"><dt>Conditions</dt><dd>${esc(h.pastDiseases)}</dd><dt>Chronic</dt><dd>${esc(h.chronic)}</dd><dt>Surgeries</dt><dd>${esc(h.surgeries)}</dd><dt>Medications</dt><dd>${esc(h.currentMeds)}</dd><dt>Family</dt><dd>${esc(h.familyHistory)}</dd></dl></div>
    <div class="card"><div class="card-h"><h3>Lifestyle & contact</h3></div><dl class="kv"><dt>Smoking</dt><dd>${esc(l.smoking)}</dd><dt>Alcohol</dt><dd>${esc(l.alcohol)}</dd><dt>Sleep</dt><dd>${esc(l.sleep)}</dd><dt>Activity</dt><dd>${esc(l.activity)}</dd><dt>Mobile</dt><dd>${esc(p.mobile)}</dd><dt>Emergency</dt><dd>${esc(p.emergencyContact)}</dd></dl></div></div>
    <div class="card mt"><div class="card-h"><div><h3>Vitals trend</h3><div class="sub">Patient-logged readings</div></div></div>${vitalsChart(p)}</div>`;
  else if (REC_TAB === 'cases') body = reports.length ? `<div class="card"><div class="list">${reports.map(caseRow).join('')}</div></div>` : `<div class="card">${emptyState('bot', 'No AI reports', '')}</div>`;
  else if (REC_TAB === 'consults') body = cons.length ? cons.map(c => `<details class="acc" open><summary>${icon('steth')}<span class="grow">${esc(c.diagnosis)}</span><span class="muted small">${fmtDate(c.date)} · ${esc(c.doctorName)}</span></summary><div class="ab"><div class="kpi-strip mb">${c.vitals ? [['BP', c.vitals.sys + '/' + c.vitals.dia], ['HR', c.vitals.hr], ['Temp', c.vitals.temp + '°C'], ['SpO₂', c.vitals.spo2 + '%']].map(([k, v]) => `<div class="kpi"><small>${k}</small><b>${v}</b></div>`).join('') : ''}</div><dl class="kv"><dt>Observations</dt><dd>${esc(c.observations)}</dd><dt>Notes</dt><dd>${esc(c.notes)}</dd><dt>Investigations</dt><dd>${esc((c.investigations || []).join(', ') || '—')}</dd><dt>Plan</dt><dd>${esc(c.treatmentPlan)}</dd><dt>Follow-up</dt><dd>${esc(c.followUp)}</dd></dl></div></details>`).join('') : `<div class="card">${emptyState('steth', 'No consultations yet', '')}</div>`;
  else body = rxs.length ? `<div class="grid g2">${rxs.map(r => `<div class="col" style="gap:10px">${rxPaper(r)}<div class="row end"><button class="btn btn-sm" data-act="rx-print" data-id="${r.prescriptionId}">${icon('printer', 'sm')} Print</button></div></div>`).join('')}</div>` : `<div class="card">${emptyState('pill', 'No prescriptions', '')}</div>`;
  return `<div class="row mb"><a class="btn btn-ghost btn-sm" href="#/doctor/search">${icon('left', 'sm')} Search</a></div>
  <div class="card mb"><div class="row wrap between"><div class="row" style="gap:16px">${avatar(p.fullName, 64)}<div><h2 style="font-family:var(--display);font-weight:600;font-size:28px">${esc(p.fullName)}</h2><div class="muted"><span class="mono">${p.id}</span> · ${ageOf(p.dob)} yrs · ${esc(p.gender)} · Blood ${esc(p.bloodGroup)}</div></div></div>
    <div class="row wrap"><a class="btn" href="#/doctor/rx/${p.id}">${icon('pill', 'sm')} Prescribe</a><a class="btn btn-primary" href="#/doctor/consult/${p.id}">${icon('steth', 'sm')} Start consultation</a></div></div>
    ${/none/i.test(h.allergies) ? '' : `<div class="alert danger mt">${icon('alert', 'lg')}<div><b>Allergy alert</b><span>${esc(h.allergies)}</span></div></div>`}
    ${last ? `<div class="kpi-strip mt">${[['BP', last.sys + '/' + last.dia + ' mmHg'], ['Heart rate', last.hr + ' bpm'], ['Weight', last.wt + ' kg'], ['Glucose', last.glu + ' mg/dL'], ['Logged', fmtShort(last.date)]].map(([k, v]) => `<div class="kpi"><small>${k}</small><b style="font-size:17px">${v}</b></div>`).join('')}</div>` : ''}</div>
  <div class="pill-tabs mb">${tabs.map(([k, l, n]) => `<button class="${REC_TAB === k ? 'on' : ''}" data-act="rec-tab" data-v="${k}">${l}${n != null ? `<span class="n">${n}</span>` : ''}</button>`).join('')}</div>${body}`;
};
ACT['rec-tab'] = el => { REC_TAB = el.dataset.v; rerender(); };

/* ---------- consultation ---------- */
const CONS = { pid: null, t0: 0, timer: null };
const INV = ['ECG', 'Chest X-ray', 'CBC', 'Lipid profile', 'HbA1c', 'Blood glucose', 'Serum electrolytes', 'Urinalysis', 'Echocardiogram', 'CT / MRI'];
V['doctor/consult'] = (u, [pid]) => {
  const p = getPatient(pid); if (!p) return `<div class="card">${emptyState('search', 'Patient not found', '')}</div>`;
  if (CONS.pid !== pid) { CONS.pid = pid; CONS.t0 = Date.now(); }
  const dr = db.drafts['c' + pid] || {}, rep = triage().find(r => r.patientId === pid) || sortDesc(db.reports.filter(r => r.patientId === pid), 'date')[0], v = dr.vitals || {};
  const inv = dr.inv || [];
  return {
    html: `<div class="page-h"><div><span class="eyebrow">Consultation workspace</span><h1>${esc(p.fullName)}</h1><p class="mono">${p.id} · ${ageOf(p.dob)}${p.gender[0]} · ${esc(p.bloodGroup)}</p></div><div class="row"><span class="timer" id="timer">00:00</span><span class="xs muted" id="draft-st">Draft autosaves</span></div></div>
    <div class="grid g-side" style="grid-template-columns:minmax(0,1fr) 380px">
      <form class="col" style="gap:18px" data-submit="consult" id="cform">
        <div class="card"><div class="card-h"><h3>Vitals</h3></div><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:12px">
          ${[['sys', 'Systolic', 'mmHg'], ['dia', 'Diastolic', 'mmHg'], ['hr', 'Heart rate', 'bpm'], ['temp', 'Temp', '°C'], ['spo2', 'SpO₂', '%']].map(([k, l, un]) => `<div class="field"><label>${l} <span class="muted">${un}</span></label><input class="input" id="v-${k}" data-input="draft" type="number" step="any" value="${v[k] ?? ''}"></div>`).join('')}</div></div>
        <div class="card"><div class="card-h"><h3>Clinical findings</h3></div><div class="col" style="gap:14px">
          <div class="field"><label for="c-obs">Examination / observations</label><textarea class="textarea" id="c-obs" data-input="draft">${esc(dr.obs || '')}</textarea></div>
          <div class="field"><label for="c-notes">Clinical notes</label><textarea class="textarea" id="c-notes" data-input="draft">${esc(dr.notes || '')}</textarea></div>
          <div class="field"><label for="c-dx">Diagnosis *</label><input class="input" id="c-dx" data-input="draft" value="${esc(dr.dx || '')}" placeholder="Working diagnosis" list="dxs"><datalist id="dxs">${['Hypertension', 'Stable angina', 'Type 2 Diabetes — uncontrolled', 'Asthma — partially controlled', 'Migraine', 'Allergic rhinitis', 'Viral upper respiratory infection'].map(d => `<option>${d}</option>`).join('')}</datalist></div></div></div>
        <div class="card"><div class="card-h"><h3>Investigations & plan</h3></div><div class="chips mb" id="inv">${INV.map(i => `<button type="button" class="chip ${inv.includes(i) ? 'on' : ''}" data-act="inv-toggle" data-v="${i}">${i}</button>`).join('')}</div>
          <div class="form-grid"><div class="field full"><label for="c-plan">Treatment plan</label><textarea class="textarea" id="c-plan" data-input="draft">${esc(dr.plan || '')}</textarea></div><div class="field"><label for="c-fu">Follow-up</label><select class="select" id="c-fu" data-input="draft">${['1 Week', '2 Weeks', '1 Month', '3 Months', 'As needed'].map(o => `<option ${dr.fu === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div></div></div>
        <div class="row end"><a class="btn" href="#/doctor/record/${p.id}">Cancel</a><button class="btn btn-primary btn-lg" type="submit">Complete & continue to prescription ${icon('arrow', 'sm')}</button></div>
      </form>
      <div class="col sticky" style="gap:18px;align-self:start">
        ${/none/i.test(p.medicalHistory.allergies) ? '' : `<div class="alert danger">${icon('alert', 'lg')}<div><b>Allergies</b><span>${esc(p.medicalHistory.allergies)}</span></div></div>`}
        ${rep ? `<div class="card"><div class="card-h"><h3>AI case report</h3>${urgBadge(rep.ai.level)}</div><b>${esc(rep.complaint)}</b><p class="small mt-s" style="color:var(--ink-2)">${esc(rep.ai.summary)}</p><div class="mt">${urgBar(rep.ai.level)}</div><div class="row wrap mt"><button class="btn btn-sm" data-act="ai-insert" data-id="${rep.reportId}">${icon('zap', 'sm')} Insert AI suggestions</button><button class="btn btn-ghost btn-sm" data-act="report-view" data-id="${rep.reportId}">Full report</button></div></div>` : ''}
        <div class="card"><div class="card-h"><h3>Background</h3></div><dl class="kv" style="grid-template-columns:100px 1fr"><dt>Conditions</dt><dd>${esc(p.medicalHistory.pastDiseases)}</dd><dt>Meds</dt><dd>${esc(p.medicalHistory.currentMeds)}</dd></dl></div>
        <div class="card"><div class="card-h"><h3>BP trend</h3></div>${vitalsChart(p, 170)}</div>
      </div></div>`,
    after() { clearInterval(CONS.timer); const tick = () => { const el = $('#timer'); if (!el) return clearInterval(CONS.timer); const s = Math.floor((Date.now() - CONS.t0) / 1000); el.textContent = pad(Math.floor(s / 60)) + ':' + pad(s % 60); }; tick(); CONS.timer = setInterval(tick, 1000); }
  };
};
function collectDraft() {
  const g = id => $('#' + id)?.value ?? '';
  return { vitals: { sys: g('v-sys'), dia: g('v-dia'), hr: g('v-hr'), temp: g('v-temp'), spo2: g('v-spo2') }, obs: g('c-obs'), notes: g('c-notes'), dx: g('c-dx'), plan: g('c-plan'), fu: g('c-fu'), inv: $$('#inv .chip.on').map(c => c.dataset.v) };
}
let draftT;
INPUT['draft'] = () => { clearTimeout(draftT); $('#draft-st') && ($('#draft-st').textContent = 'Saving…'); draftT = setTimeout(() => { if (!CONS.pid || !$('#cform')) return; db.drafts['c' + CONS.pid] = collectDraft(); saveDB(); $('#draft-st') && ($('#draft-st').textContent = 'Draft saved ✓'); }, 500); };
ACT['inv-toggle'] = el => { el.classList.toggle('on'); INPUT['draft'](); };
ACT['ai-insert'] = el => {
  const r = db.reports.find(x => x.reportId === el.dataset.id); const n = $('#c-notes'); n.value = (n.value ? n.value + '\n' : '') + 'AI-suggested considerations: ' + r.ai.suggestions.join('; ') + '.';
  if (!$('#c-dx').value) $('#c-dx').value = r.ai.flags[0] === 'No red flags detected' ? '' : r.ai.flags[0]; INPUT['draft'](); toast('AI suggestions added to notes', 'info');
};
SUBMIT['consult'] = () => {
  const u = currentUser(), pid = CONS.pid, p = getPatient(pid), d = collectDraft();
  if (!d.dx.trim()) { $('#c-dx').focus(); return toast('Please enter a diagnosis', 'err'); }
  const rep = triage().find(r => r.patientId === pid);
  const c = { consultationId: nextSeq(db.consults, 'consultationId', 'CON-2026'), patientId: pid, patientName: p.fullName, doctorId: u.id, doctorName: u.fullName, reportId: rep?.reportId || null, date: new Date().toISOString(), vitals: { sys: +d.vitals.sys || 0, dia: +d.vitals.dia || 0, hr: +d.vitals.hr || 0, temp: +d.vitals.temp || 0, spo2: +d.vitals.spo2 || 0 }, observations: d.obs, notes: d.notes, diagnosis: d.dx, investigations: d.inv, treatmentPlan: d.plan, followUp: d.fu };
  db.consults.push(c); db.reports.filter(r => r.patientId === pid && r.status === 'pending').forEach(r => r.status = 'reviewed');
  if (c.vitals.sys && c.vitals.dia && c.vitals.hr) { p.vitals = (p.vitals || []).filter(v => v.date !== todayStr()); const last = p.vitals.slice(-1)[0] || {}; p.vitals.push({ date: todayStr(), sys: c.vitals.sys, dia: c.vitals.dia, hr: c.vitals.hr, wt: last.wt || 70, glu: last.glu || 95 }); }
  db.appts.filter(a => a.patientId === pid && a.doctorId === u.id && a.date === todayStr() && a.status !== 'Completed').forEach(a => a.status = 'Completed');
  delete db.drafts['c' + pid]; clearInterval(CONS.timer); saveDB(); notify(pid, `${u.fullName} completed your consultation: ${c.diagnosis}.`, 'consult'); logEvent('consult', `Consultation ${c.consultationId} completed for ${p.fullName}`, u.id);
  CONS.pid = null; toast('Consultation saved'); go('#/doctor/rx/' + pid);
};

/* ---------- prescription builder ---------- */
const RX = { pid: null, meds: [], dx: '', advice: '', follow: '' };
const CLS_RE = { penicillin: /penicillin|amoxicillin|ampicillin/i, sulfa: /sulfa|sulpha|sulfon/i, nsaid: /nsaid|ibuprofen|aspirin/i };
const conflict = (drug, p) => { const al = p.medicalHistory.allergies; if (/^none/i.test(al)) return ''; if (drug.cls && CLS_RE[drug.cls]?.test(al)) return `${drug.name} is in the ${drug.cls} class — patient is allergic (${al}).`; if (al.toLowerCase().split(',').some(a => a.trim() && drug.name.toLowerCase().includes(a.trim()))) return `Patient has a listed allergy to ${al}.`; return ''; };
V['doctor/rx'] = (u, [pid]) => {
  const p = getPatient(pid); if (!p) return `<div class="card">${emptyState('search', 'Patient not found', '')}</div>`;
  if (RX.pid !== pid) { const c = sortDesc(db.consults.filter(x => x.patientId === pid), 'date')[0]; Object.assign(RX, { pid, meds: [], dx: c && c.date.slice(0, 10) === todayStr() ? c.diagnosis : '', advice: '', follow: '' }); }
  return {
    html: `<div class="page-h"><div><span class="eyebrow">Prescription builder</span><h1>Prescribe for ${esc(p.fullName)}</h1><p class="mono">${p.id} · Allergies: ${esc(p.medicalHistory.allergies)}</p></div></div>
    <div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,480px)">
      <div class="col" style="gap:18px;min-width:0">
        <div class="card"><div class="card-h"><h3>Medicine reference</h3></div><div class="input-wrap">${icon('search')}<input class="input" id="drug-q" data-input="drug" placeholder="Search by name, class or generic…" autocomplete="off"></div><div class="mt" id="drug-res" style="max-height:300px;overflow:auto"></div></div>
        <div class="card"><div class="card-h"><h3>Prescription</h3></div>
          <div class="form-grid mb"><div class="field full"><label for="rx-dx">Diagnosis *</label><input class="input" id="rx-dx" data-input="rxmeta" value="${esc(RX.dx)}"></div></div>
          <div id="rx-meds"></div>
          <div class="form-grid mt"><div class="field full"><label for="rx-adv">Special instructions</label><textarea class="textarea" id="rx-adv" data-input="rxmeta">${esc(RX.advice)}</textarea></div><div class="field"><label for="rx-fu">Follow-up date</label><input class="input" type="date" id="rx-fu" data-input="rxmeta" value="${RX.follow}" min="${todayStr()}"></div></div>
          <div class="row end mt"><a class="btn" href="#/doctor/record/${p.id}">Cancel</a><button class="btn btn-primary btn-lg" data-act="rx-issue">${icon('send', 'sm')} Issue prescription</button></div></div>
      </div>
      <div class="sticky" style="align-self:start"><div class="lbl mb">Live preview</div><div id="rx-preview"></div></div></div>`,
    after() { INPUT['drug']($('#drug-q')); rxRefresh(); }
  };
};
function rxDraft() { const u = currentUser(), p = getPatient(RX.pid); return { prescriptionId: 'DRAFT', patientId: p.id, patientName: p.fullName, doctorId: u.id, doctorName: u.fullName, date: todayStr(), diagnosis: RX.dx, medicines: RX.meds, specialInstructions: RX.advice, followUpDate: RX.follow }; }
function rxRefresh() {
  const p = getPatient(RX.pid), box = $('#rx-meds'); if (!box) return;
  box.innerHTML = RX.meds.length ? RX.meds.map((m, i) => { const w = conflict(DRUGS.find(d => d.name === m.name) || {}, p); return `<div class="med-row"><div><b>${esc(m.name)}</b><div class="xs muted">${esc(m.generic)}</div></div>
    <input class="input" data-input="medf" data-i="${i}" data-k="dose" value="${esc(m.dose)}" aria-label="Dose"><input class="input" data-input="medf" data-i="${i}" data-k="freq" value="${esc(m.freq)}" aria-label="Frequency"><input class="input" data-input="medf" data-i="${i}" data-k="duration" value="${esc(m.duration)}" aria-label="Duration"><button class="btn btn-danger btn-icon btn-sm" data-act="med-del" data-i="${i}" aria-label="Remove">${icon('trash', 'sm')}</button>
    <input class="input full" data-input="medf" data-i="${i}" data-k="instructions" value="${esc(m.instructions)}" placeholder="Instructions (e.g. after meals)" aria-label="Instructions">${w ? `<div class="alert danger full">${icon('alert')}<div><b>Allergy conflict</b><span>${esc(w)}</span></div></div>` : ''}</div>`; }).join('') : emptyState('pill', 'No medicines added', 'Search the reference above and click a drug to add it.');
  $('#rx-preview').innerHTML = rxPaper(rxDraft());
}
INPUT['drug'] = el => {
  const q = el.value.trim().toLowerCase(), list = DRUGS.filter(d => !q || (d.name + d.generic + d.cat).toLowerCase().includes(q)), p = getPatient(RX.pid);
  $('#drug-res').innerHTML = list.length ? list.map(d => { const w = conflict(d, p); return `<div class="drug" data-act="drug-add" data-n="${esc(d.name)}"><div class="grow"><b>${esc(d.name)}</b> <span class="muted small">${esc(d.generic)}</span><div class="xs muted">${esc(d.cat)} · ${esc(d.dose)} · ${esc(d.freq)}</div><div class="xs" style="color:var(--warn)">${esc(d.warn)}</div></div>${w ? `<span class="badge danger">${icon('alert', 'sm')} Allergy</span>` : ''}<span class="btn btn-sm btn-soft">${icon('plus', 'sm')} Add</span></div>`; }).join('') : emptyState('search', 'No match', '');
};
INPUT['rxmeta'] = () => { RX.dx = $('#rx-dx').value; RX.advice = $('#rx-adv').value; RX.follow = $('#rx-fu').value; $('#rx-preview').innerHTML = rxPaper(rxDraft()); };
INPUT['medf'] = el => { RX.meds[+el.dataset.i][el.dataset.k] = el.value; $('#rx-preview').innerHTML = rxPaper(rxDraft()); };
ACT['med-del'] = el => { RX.meds.splice(+el.dataset.i, 1); rxRefresh(); };
ACT['drug-add'] = el => {
  const d = DRUGS.find(x => x.name === el.dataset.n), p = getPatient(RX.pid);
  const add = () => { if (RX.meds.some(m => m.name === d.name)) return toast(d.name + ' is already on the prescription', 'info'); RX.meds.push({ name: d.name, generic: d.generic, dose: d.dose, route: d.forms === 'Inhaler' ? 'Inhaled' : d.forms === 'Spray' ? 'Nasal' : d.forms === 'Injection' ? 'Subcutaneous' : 'Oral', freq: d.freq, duration: '7 days', instructions: '' }); rxRefresh(); toast(d.name + ' added'); };
  const w = conflict(d, p); w ? confirmBox('Allergy conflict', `<b>${esc(w)}</b><br>Add it anyway only if clinically justified.`, 'Add anyway', add) : add();
};
ACT['rx-issue'] = () => {
  RX.dx = $('#rx-dx').value.trim(); if (!RX.dx) { $('#rx-dx').focus(); return toast('Please enter a diagnosis', 'err'); } if (!RX.meds.length) return toast('Add at least one medicine', 'err');
  const u = currentUser(), p = getPatient(RX.pid), rx = { ...rxDraft(), prescriptionId: nextSeq(db.rx, 'prescriptionId', 'RX-2026') };
  db.rx.push(rx); saveDB(); notify(p.id, `${u.fullName} issued a new prescription (${rx.prescriptionId}).`, 'rx'); logEvent('rx', `Prescription ${rx.prescriptionId} issued to ${p.fullName}`, u.id); RX.pid = null;
  openModal(`<div class="m-b" style="text-align:center;padding-top:30px"><div class="avatar" style="--s:64px;background:var(--ok);margin:0 auto 14px">${icon('check', 'xl')}</div><h2>Prescription issued</h2><p class="muted mt-s"><b class="mono">${rx.prescriptionId}</b> was delivered to ${esc(p.fullName)}’s portal.</p><div class="row wrap center mt"><button class="btn" data-act="rx-print" data-id="${rx.prescriptionId}">${icon('printer', 'sm')} Print / PDF</button><a class="btn btn-primary" href="#/doctor/dashboard">Back to dashboard</a></div></div>`);
};

/* ---------- appointments & issued ---------- */
V['doctor/appointments'] = u => {
  const mine = db.appts.filter(a => a.doctorId === u.id).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)), groups = {};
  mine.filter(a => a.date >= todayStr() && a.status !== 'Cancelled' && a.status !== 'Completed').forEach(a => (groups[a.date] = groups[a.date] || []).push(a));
  const hist = sortDesc(mine.filter(a => a.status === 'Completed' || a.status === 'Cancelled'), 'date');
  const row = a => `<div class="li">${avatar(a.patientName, 42)}<div class="grow"><div class="t">${a.time} · ${esc(a.patientName)}</div><div class="s">${esc(a.reason)}</div></div>${statusBadge(a.status)}
    ${a.status === 'Pending' ? `<button class="btn btn-sm btn-primary" data-act="appt-status" data-id="${a.id}" data-v="Confirmed">Confirm</button>` : ''}${['Pending', 'Confirmed'].includes(a.status) ? `<a class="btn btn-sm" href="#/doctor/consult/${a.patientId}">Consult</a><button class="btn btn-ghost btn-sm" data-act="appt-status" data-id="${a.id}" data-v="Cancelled" aria-label="Decline">${icon('x', 'sm')}</button>` : ''}</div>`;
  return `<div class="page-h"><div><span class="eyebrow">Schedule</span><h1>Appointments</h1><p>Confirm requests and start consultations.</p></div></div>
  ${Object.keys(groups).length ? Object.entries(groups).map(([d, l]) => `<div class="card mb"><div class="card-h"><h3>${d === todayStr() ? 'Today' : fmtDate(d)}</h3><span class="badge">${l.length}</span></div><div class="list">${l.map(row).join('')}</div></div>`).join('') : `<div class="card mb">${emptyState('calendar', 'No upcoming appointments', '')}</div>`}
  ${hist.length ? `<div class="card"><div class="card-h"><h3>History</h3></div><div class="list">${hist.slice(0, 6).map(row).join('')}</div></div>` : ''}`;
};
ACT['appt-status'] = el => { const a = db.appts.find(x => x.id === el.dataset.id); a.status = el.dataset.v; saveDB(); notify(a.patientId, `Your appointment on ${fmtShort(a.date)} at ${a.time} was ${a.status.toLowerCase()} by ${a.doctorName}.`, 'appt'); toast('Appointment ' + a.status.toLowerCase(), a.status === 'Cancelled' ? 'info' : 'ok'); rerender(); };
V['doctor/prescriptions'] = u => { const l = sortDesc(db.rx.filter(r => r.doctorId === u.id), 'date');
  return `<div class="page-h"><div><span class="eyebrow">History</span><h1>Issued prescriptions</h1></div></div><div class="card flush">${l.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Rx</th><th>Patient</th><th>Diagnosis</th><th>Medicines</th><th>Date</th><th></th></tr></thead><tbody>${l.map(r => `<tr class="click" data-act="rx-view" data-id="${r.prescriptionId}"><td class="mono">${r.prescriptionId}</td><td><b>${esc(r.patientName)}</b><div class="xs muted mono">${r.patientId}</div></td><td>${esc(r.diagnosis)}</td><td>${r.medicines.length}</td><td class="muted nowrap">${fmtDate(r.date)}</td><td class="right"><span class="btn btn-sm">View</span></td></tr>`).join('')}</tbody></table></div>` : emptyState('pill', 'Nothing issued yet', '')}</div>`; };
