/* ==========================================================
   Shared view fragments used by several portals
   ========================================================== */
const sortDesc = (arr, k) => [...arr].sort((a, b) => String(b[k]).localeCompare(String(a[k])));
const urgBar = l => `<div class="urg ${l}"><i></i><i></i><i></i></div>`;

function idCard(p, doc) {
  return `<div class="idcard ${doc ? 'doc' : ''}">
    <div class="row between" style="align-items:flex-start"><div><div class="k">Health-Check ID</div><div class="pid">${esc(p.id)}</div><div class="badge" style="background:rgba(255,255,255,.18);color:#fff;border:0;margin-top:6px">${icon('shield', 'sm')} Verified record</div></div>${qrArt(p.id)}</div>
    <div class="row between mt" style="gap:16px;align-items:flex-end"><div><div class="k">Name</div><div class="v">${esc(p.fullName)}</div></div><div><div class="k">Age / Sex</div><div class="v">${ageOf(p.dob)} · ${esc(p.gender[0])}</div></div><div><div class="k">Blood</div><div class="v">${esc(p.bloodGroup)}</div></div></div>
  </div>`;
}

function vitalsChart(p, h = 220) {
  const v = p.vitals || [];
  if (v.length < 2) return emptyState('activity', 'No vitals yet', 'Log a reading to see your trend.');
  return lineChart({ labels: v.map(x => fmtShort(x.date)), series: [{ name: 'Systolic', color: 'var(--accent)', data: v.map(x => x.sys) }, { name: 'Diastolic', color: '#e0703a', data: v.map(x => x.dia), area: false }], h, unit: ' mmHg' }) +
    `<div class="legend mt-s"><span><i style="background:var(--accent)"></i>Systolic</span><span><i style="background:#e0703a"></i>Diastolic</span></div>`;
}

function reportDetailHTML(r, doctorView) {
  const a = r.ai;
  return `
  <div class="row wrap" style="gap:8px;margin-bottom:14px"><span class="badge mono">${r.reportId}</span>${urgBadge(a.level)}${statusBadge(r.status)}<span class="muted small">${fmtDate(r.date)} · ${fmtTime(r.date)}</span></div>
  <h2 style="font-size:22px;margin-bottom:14px">${esc(r.complaint)}</h2>
  <div class="card tight" style="background:var(--accent-soft);border-color:transparent">
    <div class="row between"><div class="row" style="gap:8px"><span style="color:var(--accent-deep)">${icon('bot', 'lg')}</span><b>AI clinical summary</b></div><span class="small muted">Confidence ${a.confidence}%</span></div>
    <p class="mt-s" style="color:var(--ink-2)">${esc(a.summary)}</p>
    <div class="row between mt-s"><span class="small muted">Suggested specialty</span><b>${esc(a.specialty)}</b></div>
    <div class="mt-s">${urgBar(a.level)}<div class="xs muted mt-s">${esc(a.label)}</div></div>
  </div>
  ${a.flags.length ? `<h4 class="mt">Flags detected</h4><div class="chips mt-s">${a.flags.map(f => `<span class="tag ${a.level !== 'low' && f !== 'No red flags detected' ? 'red' : ''}">${esc(f)}</span>`).join('')}</div>` : ''}
  <h4 class="mt">Symptom details</h4>
  <dl class="kv mt-s">
    <dt>Onset</dt><dd>${fmtDate(r.startDate)} (${esc(r.duration || '—')})</dd>
    <dt>Location</dt><dd>${esc(r.location || '—')}</dd>
    <dt>Severity</dt><dd>${r.severity}/10</dd>
    <dt>Character</dt><dd>${esc((r.nature || []).join(', ') || '—')}</dd>
    <dt>Associated</dt><dd>${esc((r.symptoms || []).join(', ') || 'None reported')}</dd>
    <dt>Triggers / relief</dt><dd>${esc(r.factors || '—')}</dd>
    <dt>Patient notes</dt><dd>${esc(r.details || '—')}</dd>
  </dl>
  <h4 class="mt">History at time of report</h4>
  <dl class="kv mt-s"><dt>Past conditions</dt><dd>${esc(r.past || '—')}</dd><dt>Allergies</dt><dd>${esc(r.allergies || '—')}</dd><dt>Medications</dt><dd>${esc(r.meds || '—')}</dd><dt>Sleep / stress</dt><dd>${esc(r.lifestyle?.sleep || '—')} · ${esc(r.lifestyle?.stress || '—')} stress</dd></dl>
  ${doctorView ? `<h4 class="mt">Suggested considerations</h4><ul style="padding-left:20px;margin-top:8px;color:var(--ink-2)">${a.suggestions.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
  <p class="xs muted mt">AI output is decision support only and is not a diagnosis.</p>`;
}
function reportPrintHTML(r) {
  const p = getPatient(r.patientId) || { fullName: r.patientName, dob: '2000-01-01', gender: '-', bloodGroup: '-' };
  return `<div class="hd"><div><h1>Clinical Case Report</h1><div>${r.reportId} · ${fmtDate(r.date)}</div></div><div style="text-align:right"><b>Health-Check</b><br>${esc(p.fullName)}<br>${esc(r.patientId)}</div></div>
  <h2>Patient</h2><div class="kv"><b>Name</b><span>${esc(p.fullName)}</span><b>Age / Gender</b><span>${ageOf(p.dob)} / ${esc(p.gender)}</span><b>Blood group</b><span>${esc(p.bloodGroup)}</span></div>
  <h2>Chief complaint</h2><p><b>${esc(r.complaint)}</b></p><div class="kv"><b>Onset</b><span>${fmtDate(r.startDate)} (${esc(r.duration)})</span><b>Location</b><span>${esc(r.location)}</span><b>Severity</b><span>${r.severity}/10</span><b>Character</b><span>${esc((r.nature || []).join(', '))}</span><b>Associated</b><span>${esc((r.symptoms || []).join(', ') || 'None')}</span><b>Triggers / relief</b><span>${esc(r.factors)}</span></div>
  <h2>AI summary</h2><p>${esc(r.ai.summary)}</p><p><span class="badge">${esc(r.ai.label)}</span> &nbsp; Suggested specialty: <b>${esc(r.ai.specialty)}</b></p>
  <h2>Relevant history</h2><div class="kv"><b>Past conditions</b><span>${esc(r.past)}</span><b>Allergies</b><span>${esc(r.allergies)}</span><b>Medications</b><span>${esc(r.meds)}</span></div>`;
}

function rxPaper(rx) {
  const d = getDoctor(rx.doctorId) || { fullName: rx.doctorName, specialization: '', hospital: '', regNumber: '' }, p = getPatient(rx.patientId);
  return `<div class="rx-paper">
    <div class="row between" style="align-items:flex-start"><div><b style="font-size:16px">${esc(d.fullName)}</b><div class="xs" style="color:#5b706c">${esc(d.qualifications || d.specialization)}<br>${esc(d.hospital)} · Reg ${esc(d.regNumber)}</div></div><div class="xs" style="text-align:right;color:#5b706c"><b class="mono" style="color:#1b2a28">${esc(rx.prescriptionId || 'DRAFT')}</b><br>${fmtDate(rx.date)}</div></div>
    <hr style="border:0;border-top:1px solid #dfe7e4;margin:14px 0">
    <div class="row between wrap xs"><span><b>Patient:</b> ${esc(rx.patientName)} ${p ? `(${ageOf(p.dob)}${p.gender[0]})` : ''}</span><span class="mono">${esc(rx.patientId)}</span></div>
    <div class="xs" style="margin-top:4px"><b>Diagnosis:</b> ${esc(rx.diagnosis || '—')}</div>
    <div class="rxs">℞</div>
    ${rx.medicines.length ? `<table><thead><tr><th>Medicine</th><th>Dose</th><th>Frequency</th><th>Duration</th></tr></thead><tbody>${rx.medicines.map((m, i) => `<tr><td><b>${i + 1}. ${esc(m.name)}</b><div class="xs" style="color:#6a7c78">${esc(m.generic)} · ${esc(m.route)}${m.instructions ? ' · ' + esc(m.instructions) : ''}</div></td><td>${esc(m.dose)}</td><td>${esc(m.freq)}</td><td>${esc(m.duration)}</td></tr>`).join('')}</tbody></table>` : '<div class="xs" style="color:#8a9a96;padding:18px 0">Add medicines to see them here…</div>'}
    ${rx.specialInstructions ? `<div class="xs" style="margin-top:12px"><b>Advice:</b> ${esc(rx.specialInstructions)}</div>` : ''}
    ${rx.followUpDate ? `<div class="xs" style="margin-top:6px"><b>Follow-up:</b> ${fmtDate(rx.followUpDate)}</div>` : ''}
    <div class="sig"><div class="xs" style="color:#6a7c78">Digitally issued via Health-Check</div><div style="text-align:center"><span>${esc(d.fullName.replace('Dr. ', ''))}</span><div class="xs" style="border-top:1px solid #1b2a28;padding-top:3px;margin-top:2px">${esc(d.fullName)}</div></div></div>
  </div>`;
}
function rxPrintHTML(rx) {
  const d = getDoctor(rx.doctorId) || { fullName: rx.doctorName, specialization: '', hospital: '', regNumber: '' }, p = getPatient(rx.patientId);
  return `<div class="hd"><div><h1>${esc(d.fullName)}</h1><div>${esc(d.qualifications || d.specialization)}<br>${esc(d.hospital)} · Reg ${esc(d.regNumber)}</div></div><div style="text-align:right"><b>${esc(rx.prescriptionId)}</b><br>${fmtDate(rx.date)}</div></div>
  <div class="kv" style="margin-top:12px"><b>Patient</b><span>${esc(rx.patientName)} ${p ? `(${ageOf(p.dob)} / ${esc(p.gender)})` : ''}</span><b>Patient ID</b><span>${esc(rx.patientId)}</span><b>Diagnosis</b><span>${esc(rx.diagnosis)}</span></div>
  <div class="rx">℞</div>
  <table><thead><tr><th>Medicine</th><th>Dose</th><th>Route</th><th>Frequency</th><th>Duration</th></tr></thead><tbody>${rx.medicines.map((m, i) => `<tr><td><b>${i + 1}. ${esc(m.name)}</b><br><small>${esc(m.generic)}${m.instructions ? ' — ' + esc(m.instructions) : ''}</small></td><td>${esc(m.dose)}</td><td>${esc(m.route)}</td><td>${esc(m.freq)}</td><td>${esc(m.duration)}</td></tr>`).join('')}</tbody></table>
  ${rx.specialInstructions ? `<h2>Advice</h2><p>${esc(rx.specialInstructions)}</p>` : ''}${rx.followUpDate ? `<p><b>Follow-up:</b> ${fmtDate(rx.followUpDate)}</p>` : ''}
  <p style="margin-top:40px;text-align:right"><b>${esc(d.fullName)}</b><br><small>Digitally issued</small></p>`;
}

/* medications the patient should be taking today (from recent prescriptions) */
function activeMeds(pid) {
  const seen = new Set(), out = [];
  sortDesc(db.rx.filter(r => r.patientId === pid), 'date').forEach(r => r.medicines.forEach(m => {
    const days = +(String(m.duration).match(/(\d+)/) || [0, 30])[1], end = new Date(r.date + 'T00:00:00'); end.setDate(end.getDate() + days);
    if (end >= new Date(todayStr() + 'T00:00:00') && !seen.has(m.name)) { seen.add(m.name); out.push({ ...m, rx: r.prescriptionId }); }
  }));
  return out;
}
const medTaken = pid => ((db.medLog[pid] || {})[todayStr()]) || [];
ACT['med-toggle'] = el => {
  const u = currentUser(), n = el.dataset.name; db.medLog[u.id] = db.medLog[u.id] || {}; const day = db.medLog[u.id][todayStr()] = db.medLog[u.id][todayStr()] || [];
  const i = day.indexOf(n); i >= 0 ? day.splice(i, 1) : day.push(n); saveDB();
  const meds = activeMeds(u.id), taken = medTaken(u.id).filter(x => meds.some(m => m.name === x)).length;
  el.classList.toggle('done', i < 0); const bar = $('#med-bar'); if (bar) bar.style.width = (meds.length ? taken / meds.length * 100 : 0) + '%'; const c = $('#med-count'); if (c) c.textContent = `${taken}/${meds.length}`;
  if (i < 0 && taken === meds.length && meds.length) toast('All medications taken today — great job! 🎉');
};
ACT['report-print'] = el => { const r = db.reports.find(x => x.reportId === el.dataset.id); printHTML('Report ' + r.reportId, reportPrintHTML(r)); };
ACT['rx-print'] = el => { const r = db.rx.find(x => x.prescriptionId === el.dataset.id); printHTML('Prescription ' + r.prescriptionId, rxPrintHTML(r)); };
ACT['rx-view'] = el => { const r = db.rx.find(x => x.prescriptionId === el.dataset.id); openDrawer('Prescription', rxPaper(r), `<button class="btn btn-sm" data-act="rx-print" data-id="${r.prescriptionId}">${icon('printer', 'sm')} Print / PDF</button>`); };
