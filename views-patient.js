/* ==========================================================
   Patient portal
   ========================================================== */
const vTile = (label, ic, val, unit, data, prevVal, lowerBetter) => {
  let d = '';
  if (prevVal != null && prevVal !== undefined) { const diff = +(val - prevVal).toFixed(1), good = lowerBetter ? diff < 0 : diff > 0; d = `<span class="delta ${diff === 0 ? 'flat' : (lowerBetter ? (good ? 'up' : 'down') : 'flat')}">${diff > 0 ? '▲' : diff < 0 ? '▼' : '•'} ${Math.abs(diff)} vs last</span>`; }
  return `<div class="card stat tight"><div class="lbl"><span class="ico">${icon(ic)}</span>${label}</div><div class="val">${val ?? '—'}<small>${val != null ? unit : ''}</small></div>${d || '<span class="delta flat">Latest reading</span>'}${data && data.length > 1 ? spark(data) : ''}</div>`;
};

V['patient/dashboard'] = u => {
  const p = getPatient(u.id), vit = p.vitals || [], last = vit[vit.length - 1], prev = vit[vit.length - 2];
  const reports = sortDesc(db.reports.filter(r => r.patientId === p.id), 'date'), rxs = sortDesc(db.rx.filter(r => r.patientId === p.id), 'date');
  const consults = db.consults.filter(c => c.patientId === p.id);
  const next = db.appts.filter(a => a.patientId === p.id && ['Pending', 'Confirmed'].includes(a.status) && a.date >= todayStr()).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
  const meds = activeMeds(p.id), taken = medTaken(p.id).filter(x => meds.some(m => m.name === x)).length;
  const events = [
    ...reports.map(r => ({ d: r.date, t: 'AI case report submitted', s: r.complaint })), ...consults.map(c => ({ d: c.date, t: 'Consultation with ' + c.doctorName, s: c.diagnosis })),
    ...rxs.map(r => ({ d: r.date + 'T12:00:00', t: 'Prescription issued', s: r.medicines.map(m => m.name).join(', ') }))
  ].sort((a, b) => b.d.localeCompare(a.d)).slice(0, 5);
  return `
  <div class="page-h"><div><span class="eyebrow">${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span><h1>${greeting()}, ${esc(p.fullName.split(' ')[0])}</h1><p>${reports.some(r => r.status === 'pending') ? 'Your latest case is waiting for a doctor’s review.' : 'Here’s your health at a glance.'}</p></div>
    <div class="row wrap"><button class="btn" data-act="add-vitals">${icon('plus', 'sm')} Log vitals</button><a class="btn btn-primary" href="#/patient/case">${icon('bot', 'sm')} Start AI case taking</a></div></div>
  <div class="grid g-side">
    <div class="col" style="gap:18px;min-width:0">
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(138px,1fr))">
        ${vTile('Blood pressure', 'activity', last ? last.sys + '/' + last.dia : null, 'mmHg', vit.map(v => v.sys), null)}
        ${vTile('Heart rate', 'heart', last?.hr, 'bpm', vit.map(v => v.hr), prev?.hr, true)}
        ${vTile('Weight', 'scale', last?.wt, 'kg', vit.map(v => v.wt), prev?.wt, true)}
        ${vTile('Glucose', 'droplet', last?.glu, 'mg/dL', vit.map(v => v.glu), prev?.glu, true)}
      </div>
      <div class="card"><div class="card-h"><div><h3>Blood pressure trend</h3><div class="sub">Last ${vit.length} readings</div></div><button class="btn btn-sm" data-act="add-vitals">${icon('plus', 'sm')} Add reading</button></div>${vitalsChart(p)}</div>
      <div class="grid g2">
        <div class="card"><div class="card-h"><h3>Recent AI reports</h3><a class="btn btn-ghost btn-sm" href="#/patient/reports">View all</a></div>
          ${reports.length ? `<div class="list">${reports.slice(0, 3).map(r => `<div class="li click" data-act="report-view" data-id="${r.reportId}"><div class="ico">${icon('file')}</div><div class="grow"><div class="t">${esc(r.complaint.length > 38 ? r.complaint.slice(0, 38) + '…' : r.complaint)}</div><div class="s">${ago(r.date)} · ${r.reportId}</div></div>${urgBadge(r.ai.level)}</div>`).join('')}</div>` : emptyState('bot', 'No reports yet', 'Start an AI case to create one.')}</div>
        <div class="card"><div class="card-h"><h3>Prescriptions</h3><a class="btn btn-ghost btn-sm" href="#/patient/prescriptions">View all</a></div>
          ${rxs.length ? `<div class="list">${rxs.slice(0, 3).map(r => `<div class="li click" data-act="rx-view" data-id="${r.prescriptionId}"><div class="ico">${icon('pill')}</div><div class="grow"><div class="t">${esc(r.diagnosis)}</div><div class="s">${esc(r.doctorName)} · ${fmtDate(r.date)}</div></div>${icon('right', 'sm')}</div>`).join('')}</div>` : emptyState('pill', 'No prescriptions', 'They will appear here after a consultation.')}</div>
      </div>
    </div>
    <div class="col" style="gap:18px;min-width:0">
      ${idCard(p)}
      <div class="card"><div class="card-h"><h3>Next appointment</h3><a class="btn btn-ghost btn-sm" href="#/patient/appointments">Manage</a></div>
        ${next ? `<div class="row">${avatar(next.doctorName, 46)}<div class="grow"><b>${esc(next.doctorName)}</b><div class="small muted">${esc(next.reason)}</div></div>${statusBadge(next.status)}</div><div class="row mt" style="gap:18px"><span class="row small">${icon('calendar', 'sm')} ${fmtDate(next.date)}</span><span class="row small">${icon('clock', 'sm')} ${next.time}</span></div>` : `${emptyState('calendar', 'Nothing scheduled', '')}<a class="btn btn-block" href="#/patient/appointments">Book appointment</a>`}</div>
      <div class="card"><div class="card-h"><div><h3>Today’s medications</h3><div class="sub">Tap to mark as taken</div></div><b id="med-count">${taken}/${meds.length}</b></div>
        ${meds.length ? `<div class="meter mb"><i id="med-bar" style="width:${taken / meds.length * 100}%"></i></div>${meds.map(m => `<div class="med ${medTaken(p.id).includes(m.name) ? 'done' : ''}" data-act="med-toggle" data-name="${esc(m.name)}"><div class="box">${icon('check', 'sm')}</div><div class="grow"><div class="t bold">${esc(m.name)} <span class="muted">${esc(m.dose)}</span></div><div class="xs muted">${esc(m.freq)}${m.instructions ? ' · ' + esc(m.instructions) : ''}</div></div></div>`).join('')}` : emptyState('pill', 'No active medications', '')}</div>
      <div class="card"><div class="card-h"><h3>Recent activity</h3></div>${events.length ? `<div class="timeline">${events.map(e => `<div class="tl"><div class="t">${esc(e.t)}</div><div class="s">${esc(e.s)} · ${ago(e.d)}</div></div>`).join('')}</div>` : emptyState('clock', 'No activity yet', '')}</div>
    </div>
  </div>`;
};
ACT['add-vitals'] = () => openModal(`<div class="m-h"><h3>Log today’s vitals</h3><button class="btn btn-ghost btn-icon" data-act="close-modal" aria-label="Close">${icon('x')}</button></div>
  <form data-submit="vitals"><div class="m-b form-grid">
    <div class="field"><label>Systolic (mmHg)</label><input class="input" name="sys" type="number" min="60" max="260" required autofocus></div>
    <div class="field"><label>Diastolic (mmHg)</label><input class="input" name="dia" type="number" min="30" max="160" required></div>
    <div class="field"><label>Heart rate (bpm)</label><input class="input" name="hr" type="number" min="30" max="220" required></div>
    <div class="field"><label>Weight (kg)</label><input class="input" name="wt" type="number" step="0.1" min="2" max="300" required></div>
    <div class="field full"><label>Glucose (mg/dL)</label><input class="input" name="glu" type="number" min="30" max="700" required></div></div>
  <div class="m-f"><button type="button" class="btn" data-act="close-modal">Cancel</button><button class="btn btn-primary" type="submit">Save reading</button></div></form>`);
SUBMIT['vitals'] = f => {
  const u = currentUser(), p = getPatient(u.id), g = n => +f.elements[n].value;
  const row = { date: todayStr(), sys: g('sys'), dia: g('dia'), hr: g('hr'), wt: g('wt'), glu: g('glu') };
  p.vitals = (p.vitals || []).filter(v => v.date !== row.date).concat(row); saveDB(); closeModal(); toast('Vitals saved'); rerender();
  if (row.sys >= 160 || row.glu >= 300) setTimeout(() => toast('That reading is high — consider contacting your doctor.', 'err'), 400);
};

/* ---------- AI case taking ---------- */
const CASE = { token: 0, d: {}, resolve: null, multi: [] };
const CF = [['complaint', 'Main problem'], ['onset', 'Started'], ['area', 'Location'], ['sev', 'Severity'], ['nature', 'Character'], ['assoc', 'Associated'], ['factors', 'Triggers'], ['hist', 'History'], ['life', 'Lifestyle']];
V['patient/case'] = u => ({
  html: `
  <div class="page-h"><div><span class="eyebrow">AI intake</span><h1>Talk to Aria</h1><p>Answer a few questions and your doctor receives a structured clinical summary.</p></div></div>
  <div class="case-layout">
    <div class="card chat">
      <div class="chat-h"><div class="bot-av">${icon('bot', 'lg')}</div><div class="grow"><b>Aria</b><div class="xs muted">AI intake assistant · prototype</div></div><button class="btn btn-ghost btn-sm" data-act="case-restart">${icon('refresh', 'sm')} Restart</button></div>
      <div class="chat-log" id="chat-log" aria-live="polite"></div>
      <div class="chat-in" id="chat-in"></div>
    </div>
    <div class="col sticky" style="gap:18px">
      <div class="card casefile"><h4>Live case file</h4><div class="meter mb"><i id="cf-bar" style="width:0"></i></div>
        ${CF.map(([k, l]) => `<div class="cf pending" id="cf-${k}"><div class="dot">${icon('check', 'sm')}</div><div><div class="k">${l}</div><div class="v">Waiting…</div></div></div>`).join('')}</div>
      <div class="alert info">${icon('shield', 'lg')}<div><b>Private & prototype-only</b><span>Answers stay in your browser. Not a substitute for emergency care — call your local emergency number if you feel unsafe.</span></div></div>
    </div>
  </div>`,
  after() { runCase(u.id); }
});
ACT['case-restart'] = () => { toast('Starting over', 'info'); rerender(); };
const cfSet = (k, text) => { const el = $('#cf-' + k); if (!el) return; el.classList.remove('pending'); el.classList.add('done'); $('.v', el).textContent = text; const done = $$('.cf.done').length; $('#cf-bar').style.width = done / CF.length * 100 + '%'; };
const chatAlive = tok => CASE.token === tok && $('#chat-log');
function addMsg(who, html) { const log = $('#chat-log'); if (!log) return null; const m = document.createElement('div'); m.className = 'msg ' + who; m.innerHTML = html; log.appendChild(m); log.scrollTop = log.scrollHeight; return m; }
async function botSay(html, tok, wide) {
  if (!chatAlive(tok)) throw 'stop';
  const t = addMsg('bot', '<div class="typing"><i></i><i></i><i></i></div>'); $('#chat-in').innerHTML = '';
  await sleep(db.settings.aiLatency ? Math.min(1100, 380 + html.length * 7) : 80);
  if (!chatAlive(tok)) throw 'stop';
  t.innerHTML = html; if (wide) t.style.maxWidth = '100%'; $('#chat-log').scrollTop = 1e6; return t;
}
function ask(html, tok) { if (!chatAlive(tok)) throw 'stop'; $('#chat-in').innerHTML = html; const i = $('#chat-in input[type=text]'); i && i.focus({ preventScroll: true }); return new Promise(r => { CASE.resolve = r; }); }
function answer(display, value) { addMsg('me', esc(display)); $('#chat-in').innerHTML = ''; const r = CASE.resolve; CASE.resolve = null; r && r(value); }
const chipRow = (arr, act = 'case-chip') => `<div class="chips">${arr.map(c => `<button class="chip" data-act="${act}" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;
const textAsk = (ph, chips) => `<form class="col" data-submit="case-text" style="gap:12px">${chips ? chipRow(chips) : ''}<div class="send"><input class="input" type="text" id="case-text" placeholder="${esc(ph)}" autocomplete="off"><button class="btn btn-primary" type="submit" aria-label="Send">${icon('send')}</button></div></form>`;
const multiAsk = arr => `<div class="col" style="gap:12px"><div class="chips">${arr.map(c => `<button class="chip" data-act="case-toggle" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div><div class="row end"><button class="btn btn-primary" data-act="case-done">Continue ${icon('arrow', 'sm')}</button></div></div>`;
ACT['case-chip'] = el => answer(el.dataset.v, el.dataset.v);
SUBMIT['case-text'] = () => { const v = $('#case-text').value.trim(); if (v) answer(v, v); };
ACT['case-toggle'] = el => { const v = el.dataset.v, none = v === 'None' || v === 'No specific symptoms'; const chips = $$('#chat-in .chip'); if (none) chips.forEach(c => c !== el && c.classList.remove('on')); else chips.filter(c => /^(None|No specific)/.test(c.dataset.v)).forEach(c => c.classList.remove('on')); el.classList.toggle('on'); };
ACT['case-done'] = () => { const sel = $$('#chat-in .chip.on').map(c => c.dataset.v); answer(sel.length ? sel.join(', ') : 'None', sel.filter(s => !/^(None|No specific)/.test(s))); };
const SEV = ['🙂', '🙂', '🙂', '😐', '😐', '😣', '😣', '😖', '😖', '😫'];
INPUT['case-sev'] = el => { $('#sev-e').textContent = SEV[el.value - 1]; $('#sev-n').textContent = `${el.value} / 10 — ${el.value <= 3 ? 'mild' : el.value <= 6 ? 'moderate' : el.value <= 8 ? 'severe' : 'very severe'}`; };
ACT['case-sev-ok'] = () => { const v = +$('#sev').value; answer(`${v} / 10`, v); };
ACT['case-submit'] = () => answer('Submit to my doctor', 'submit');
ACT['case-again'] = () => answer('Start over', 'again');

async function runCase(pid) {
  const tok = ++CASE.token, p = getPatient(pid), first = p.fullName.split(' ')[0]; CASE.d = {}; const d = CASE.d;
  try {
    await botSay(`Hi ${esc(first)} 👋 I’m <b>Aria</b>, your AI intake assistant. I’ll ask a few quick questions so your doctor has the full picture before your visit. It takes about 3 minutes.`, tok);
    await ask(chipRow(['Let’s begin']), tok);
    await botSay('What’s the main health problem bringing you in today? Describe it in your own words.', tok);
    d.complaint = await ask(textAsk('e.g. Chest tightness when climbing stairs', ['Chest tightness', 'Headache', 'Fever and cough', 'Stomach pain', 'Breathing trouble', 'Skin rash']), tok);
    d.complaint = d.complaint[0].toUpperCase() + d.complaint.slice(1); cfSet('complaint', d.complaint);
    await botSay(`Thanks — “${esc(d.complaint)}”. <b>When did it start?</b>`, tok);
    d.duration = await ask(chipRow(['Today', '1–3 days', 'About a week', 'A few weeks', 'Months']), tok);
    d.startDate = dayOffset({ 'Today': 0, '1–3 days': -2, 'About a week': -7, 'A few weeks': -21, 'Months': -90 }[d.duration]); cfSet('onset', d.duration);
    await botSay('Where do you feel it most?', tok);
    d.location = await ask(chipRow(['Head', 'Chest', 'Abdomen', 'Back', 'Arms or legs', 'Whole body', 'No specific area']), tok); cfSet('area', d.location);
    await botSay('How intense is it <b>right now</b>? Slide to rate from 1 (barely noticeable) to 10 (worst imaginable).', tok);
    d.severity = await ask(`<div class="col" style="gap:6px"><div class="sev-emoji" id="sev-e">😐</div><div class="sev-num" id="sev-n">5 / 10 — moderate</div><div class="sev-track"></div><input type="range" id="sev" min="1" max="10" value="5" data-input="case-sev" aria-label="Severity"><div class="row end mt-s"><button class="btn btn-primary" data-act="case-sev-ok">Confirm ${icon('arrow', 'sm')}</button></div></div>`, tok);
    cfSet('sev', d.severity + ' / 10');
    if (d.severity >= 8) await botSay('That sounds really uncomfortable. 💛 If this feels like an emergency, please call your local emergency number now. I’ll keep going so your doctor is prepared.', tok);
    await botSay('How would you describe it? <span class="muted">Select all that apply.</span>', tok);
    d.nature = await ask(multiAsk(['Sharp', 'Dull ache', 'Pressure', 'Burning', 'Throbbing', 'Comes & goes', 'Constant']), tok); cfSet('nature', d.nature.join(', ') || 'Not specified');
    await botSay('Are you experiencing any of these along with it?', tok);
    d.symptoms = await ask(multiAsk(['Fever', 'Nausea', 'Shortness of breath', 'Dizziness', 'Fatigue', 'Cough', 'Sweating', 'Vision changes', 'None']), tok); cfSet('assoc', d.symptoms.join(', ') || 'None');
    await botSay('What makes it <b>better or worse</b>?', tok);
    d.factors = await ask(textAsk('e.g. Worse with exertion, better with rest', ['Not sure']), tok); cfSet('factors', d.factors);
    const h = p.medicalHistory;
    await botSay(`I have this on file for you:<div class="small mt-s" style="color:var(--ink-2)">• <b>Conditions:</b> ${esc(h.pastDiseases)}<br>• <b>Allergies:</b> ${esc(h.allergies)}<br>• <b>Medicines:</b> ${esc(h.currentMeds)}</div><div class="mt-s">Is that still accurate?</div>`, tok);
    const ok = await ask(chipRow(['Yes, all correct', 'Something has changed']), tok);
    d.histNote = '';
    if (ok === 'Something has changed') { await botSay('No problem — tell me what’s new (conditions, allergies or medicines).', tok); d.histNote = await ask(textAsk('e.g. Started a new blood-pressure tablet last week'), tok); }
    cfSet('hist', d.histNote ? 'Updated' : 'Confirmed');
    await botSay('Last one — how have your <b>sleep and stress</b> been lately?', tok);
    d.life = await ask(chipRow(['Sleeping well, low stress', 'Poor sleep', 'High stress', 'Poor sleep and high stress']), tok); cfSet('life', d.life);
    // analysis
    const m = await botSay(`<div class="analysis"><b>Analyzing your answers…</b>${['Structuring symptoms', 'Checking for red flags', 'Matching a specialty', 'Drafting clinical summary'].map((s, i) => `<div class="stepline" id="an${i}"><span class="spin" style="width:13px;height:13px"></span>${s}</div>`).join('')}</div>`, tok);
    for (let i = 0; i < 4; i++) { await sleep(db.settings.aiLatency ? 650 : 50); if (!chatAlive(tok)) throw 'stop'; const el = $('#an' + i); if (el) { el.classList.add('done'); el.firstElementChild.outerHTML = icon('checkc', 'sm'); } }
    const rep = buildCaseReport(p, d); CASE.rep = rep; const a = rep.ai;
    await botSay(`<div class="summary-card"><div class="sh"><div class="row"><span style="color:var(--accent-deep)">${icon('clipboard', 'lg')}</span><b>Clinical summary</b></div>${urgBadge(a.level)}</div><div class="sb">
      <p>${esc(a.summary)}</p>
      <div>${urgBar(a.level)}<div class="xs muted mt-s">${esc(a.label)} · AI confidence ${a.confidence}%</div></div>
      <dl class="kv"><dt>Suggested specialty</dt><dd>${esc(a.specialty)}</dd><dt>Flags</dt><dd>${a.flags.map(f => `<span class="tag ${a.level !== 'low' ? 'red' : ''}">${esc(f)}</span>`).join(' ')}</dd></dl></div></div>${a.level === 'high' ? `<div class="alert danger mt-s">${icon('alert', 'lg')}<div><b>Please don’t wait</b><span>Your answers suggest this may need prompt attention. If symptoms are severe or worsening, seek emergency care.</span></div></div>` : ''}`, tok, true);
    await botSay('Would you like me to send this to your doctors?', tok);
    const act = await ask(`<div class="row wrap"><button class="btn btn-primary" data-act="case-submit">${icon('send', 'sm')} Submit to my doctor</button><button class="btn" data-act="case-again">Start over</button></div>`, tok);
    if (act === 'again') return rerender();
    submitCase(p, rep);
  } catch (e) { if (e !== 'stop') throw e; }
}
function buildCaseReport(p, d) {
  const draft = { complaint: d.complaint, details: d.complaint + (d.histNote ? '. Update: ' + d.histNote : ''), duration: d.duration, location: d.location === 'No specific area' ? 'Not specific' : d.location, severity: d.severity, nature: d.nature, symptoms: d.symptoms, factors: d.factors };
  const lifeMap = { 'Sleeping well, low stress': ['7-8 hours', 'Low'], 'Poor sleep': ['<5 hours', 'Moderate'], 'High stress': ['6-7 hours', 'High'], 'Poor sleep and high stress': ['<5 hours', 'High'] }[d.life] || ['—', '—'];
  return { reportId: nextSeq(db.reports, 'reportId', 'REP-2026'), patientId: p.id, patientName: p.fullName, ...draft, startDate: d.startDate, past: p.medicalHistory.pastDiseases, allergies: p.medicalHistory.allergies, meds: p.medicalHistory.currentMeds + (d.histNote ? ' (update: ' + d.histNote + ')' : ''), lifestyle: { sleep: lifeMap[0], stress: lifeMap[1] }, ai: analyzeCase(draft, p), date: new Date().toISOString(), status: 'pending' };
}
function submitCase(p, rep) {
  db.reports.push(rep); saveDB();
  db.doctors.filter(x => x.status === 'Verified').forEach(x => notify(x.id, `${rep.ai.level === 'high' ? 'High-urgency' : 'New'} AI case submitted by ${p.fullName}.`, rep.ai.level === 'high' ? 'alert' : 'case'));
  notify(p.id, `Your AI case report ${rep.reportId} was sent to doctors.`, 'case'); logEvent('case', `AI case ${rep.reportId} submitted by ${p.fullName} (${rep.ai.level})`, p.id);
  window.__openReport = rep.reportId; toast('Case submitted — a doctor will review it soon'); go('#/patient/reports');
}

/* ---------- reports ---------- */
let repFilter = 'all';
V['patient/reports'] = u => {
  const all = sortDesc(db.reports.filter(r => r.patientId === u.id), 'date'), list = all.filter(r => repFilter === 'all' || r.status === repFilter);
  return {
    html: `<div class="page-h"><div><span class="eyebrow">Records</span><h1>My reports</h1><p>AI-generated case reports and their review status.</p></div><a class="btn btn-primary" href="#/patient/case">${icon('plus', 'sm')} New case</a></div>
    <div class="row between wrap mb"><div class="pill-tabs">${[['all', 'All'], ['pending', 'Awaiting review'], ['reviewed', 'Reviewed']].map(([k, l]) => `<button class="${repFilter === k ? 'on' : ''}" data-act="rep-filter" data-v="${k}">${l}<span class="n">${k === 'all' ? all.length : all.filter(r => r.status === k).length}</span></button>`).join('')}</div></div>
    <div class="card flush">${list.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Report</th><th>Chief complaint</th><th>Urgency</th><th>Status</th><th>Date</th><th></th></tr></thead><tbody>${list.map(r => `<tr class="click" data-act="report-view" data-id="${r.reportId}"><td class="mono">${r.reportId}</td><td style="max-width:340px"><b>${esc(r.complaint)}</b><div class="xs muted">${esc(r.ai.specialty)}</div></td><td>${urgBadge(r.ai.level)}</td><td>${statusBadge(r.status)}</td><td class="nowrap muted">${fmtDate(r.date)}</td><td class="right"><span class="btn btn-sm">View</span></td></tr>`).join('')}</tbody></table></div>` : emptyState('file', 'No reports here', 'Complete an AI case to generate your first report.')}</div>`,
    after() { if (window.__openReport) { const id = window.__openReport; window.__openReport = null; setTimeout(() => ACT['report-view']({ dataset: { id } }), 120); } }
  };
};
ACT['rep-filter'] = el => { repFilter = el.dataset.v; rerender(); };
ACT['report-view'] = el => { const r = db.reports.find(x => x.reportId === el.dataset.id); if (!r) return; const doc = currentUser().role === 'doctor'; openDrawer('Case report', reportDetailHTML(r, doc), `<button class="btn btn-sm" data-act="report-print" data-id="${r.reportId}">${icon('printer', 'sm')} Print / PDF</button>`); };

/* ---------- prescriptions ---------- */
V['patient/prescriptions'] = u => {
  const list = sortDesc(db.rx.filter(r => r.patientId === u.id), 'date');
  return `<div class="page-h"><div><span class="eyebrow">Pharmacy-ready</span><h1>My prescriptions</h1><p>Digitally issued by your doctors. Print or save as PDF anytime.</p></div></div>
  ${list.length ? `<div class="grid g2">${list.map(r => `<div class="col" style="gap:12px">${rxPaper(r)}<div class="row end no-print"><button class="btn" data-act="rx-print" data-id="${r.prescriptionId}">${icon('printer', 'sm')} Print / PDF</button></div></div>`).join('')}</div>` : `<div class="card">${emptyState('pill', 'No prescriptions yet', 'After a consultation your doctor can issue one here.')}</div>`}`;
};

/* ---------- appointments ---------- */
const APPT = { doc: null, date: null, time: null, reason: '' };
const slotPast = (date, time) => { if (date !== todayStr()) return false; const [t, ap] = time.split(' '); let [h, m] = t.split(':').map(Number); if (ap === 'PM' && h < 12) h += 12; const n = new Date(); return h * 60 + m <= n.getHours() * 60 + n.getMinutes(); };
V['patient/appointments'] = u => {
  const docs = db.doctors.filter(d => d.status === 'Verified'), days = Array.from({ length: 8 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return { s: dstr(d), w: d.toLocaleDateString('en-US', { weekday: 'short' }), n: d.getDate() }; });
  if (!APPT.date) APPT.date = days[0].s;
  const taken = t => APPT.doc && db.appts.some(a => a.doctorId === APPT.doc && a.date === APPT.date && a.time === t && a.status !== 'Cancelled');
  const mine = db.appts.filter(a => a.patientId === u.id), up = mine.filter(a => ['Pending', 'Confirmed'].includes(a.status) && a.date >= todayStr()).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)), past = sortDesc(mine.filter(a => !up.includes(a)), 'date');
  const row = a => `<div class="li"><div class="ico">${icon('calendar')}</div><div class="grow"><div class="t">${esc(a.doctorName)}</div><div class="s">${fmtDate(a.date)} · ${a.time} · ${esc(a.reason)}</div></div>${statusBadge(a.status)}${['Pending', 'Confirmed'].includes(a.status) && a.date >= todayStr() ? `<button class="btn btn-ghost btn-sm" data-act="appt-cancel" data-id="${a.id}" aria-label="Cancel">${icon('x', 'sm')}</button>` : ''}</div>`;
  return `<div class="page-h"><div><span class="eyebrow">Scheduling</span><h1>Appointments</h1><p>Pick a doctor, a day and a time that works for you.</p></div></div>
  <div class="grid g-main">
    <div class="card"><div class="card-h"><h3>Book a visit</h3></div>
      <div class="lbl mb">1 · Choose a doctor</div><div class="grid g2" style="gap:12px">${docs.map(d => `<button class="doc-pick ${APPT.doc === d.id ? 'on' : ''}" data-act="appt-doc" data-id="${d.id}">${avatar(d.fullName, 46)}<div class="grow"><b>${esc(d.fullName)}</b><div class="xs muted">${esc(d.specialization)}</div><div class="xs" style="color:var(--warn)">★ ${d.rating} · ${esc(d.experience)}</div></div></button>`).join('')}</div>
      <div class="lbl mt mb">2 · Pick a day</div><div class="daypick">${days.map(d => `<button class="day ${APPT.date === d.s ? 'on' : ''}" data-act="appt-date" data-v="${d.s}"><small>${d.w}</small><b>${d.n}</b></button>`).join('')}</div>
      <div class="lbl mt mb">3 · Select a time ${APPT.doc ? '' : '<span class="muted" style="font-weight:400">(choose a doctor first)</span>'}</div><div class="slots">${SLOTS.map(t => `<button class="slot ${APPT.time === t ? 'on' : ''}" data-act="appt-time" data-v="${t}" ${!APPT.doc || taken(t) || slotPast(APPT.date, t) ? 'disabled' : ''}>${t}</button>`).join('')}</div>
      <div class="field mt"><label for="appt-reason">Reason for visit</label><textarea class="textarea" id="appt-reason" data-input="appt-reason" placeholder="Briefly describe why you’d like to see the doctor">${esc(APPT.reason)}</textarea></div>
      <button class="btn btn-primary btn-lg mt" data-act="appt-book">${icon('calendar', 'sm')} Confirm booking</button></div>
    <div class="col" style="gap:18px"><div class="card"><div class="card-h"><h3>Upcoming</h3></div>${up.length ? `<div class="list">${up.map(row).join('')}</div>` : emptyState('calendar', 'No upcoming visits', '')}</div>
      ${past.length ? `<div class="card"><div class="card-h"><h3>Past & cancelled</h3></div><div class="list">${past.slice(0, 5).map(row).join('')}</div></div>` : ''}</div>
  </div>`;
};
INPUT['appt-reason'] = el => { APPT.reason = el.value; };
ACT['appt-doc'] = el => { APPT.doc = el.dataset.id; APPT.time = null; rerender(); };
ACT['appt-date'] = el => { APPT.date = el.dataset.v; APPT.time = null; rerender(); };
ACT['appt-time'] = el => { APPT.time = el.dataset.v; rerender(); };
ACT['appt-book'] = () => {
  const u = currentUser(); if (!APPT.doc) return toast('Please choose a doctor', 'err'); if (!APPT.time) return toast('Please select a time slot', 'err'); if (!APPT.reason.trim()) return toast('Please add a reason for the visit', 'err');
  const d = getDoctor(APPT.doc), a = { id: nextSeq(db.appts, 'id', 'APT'), patientId: u.id, patientName: u.fullName, doctorId: d.id, doctorName: d.fullName, date: APPT.date, time: APPT.time, status: 'Pending', reason: APPT.reason.trim() };
  db.appts.push(a); saveDB(); notify(d.id, `New appointment request from ${u.fullName} for ${fmtShort(a.date)} at ${a.time}.`, 'appt'); logEvent('appt', `Appointment ${a.id} requested by ${u.fullName}`, u.id);
  APPT.doc = APPT.time = null; APPT.reason = ''; toast(`Requested with ${d.fullName} · ${fmtShort(a.date)} ${a.time}`); rerender();
};
ACT['appt-cancel'] = el => confirmBox('Cancel appointment?', 'The doctor will be notified and the slot released.', 'Cancel appointment', () => {
  const a = db.appts.find(x => x.id === el.dataset.id); a.status = 'Cancelled'; saveDB(); notify(a.doctorId, `${a.patientName} cancelled their ${fmtShort(a.date)} ${a.time} appointment.`, 'appt'); toast('Appointment cancelled', 'info'); rerender();
});

/* ---------- profile ---------- */
V['patient/profile'] = u => {
  const p = getPatient(u.id), h = p.medicalHistory, l = p.lifestyle;
  const f = (id, label, val, full, ro) => `<div class="field ${full ? 'full' : ''}"><label for="${id}">${label}</label>${full && String(val).length > 60 ? `<textarea class="textarea" id="${id}" ${ro ? 'readonly' : ''}>${esc(val)}</textarea>` : `<input class="input" id="${id}" value="${esc(val)}" ${ro ? 'readonly' : ''}>`}</div>`;
  return `<div class="page-h"><div><span class="eyebrow">Your record</span><h1>Profile & history</h1><p>Keep this up to date — doctors see it with every case.</p></div><button class="btn" data-act="export-me">${icon('download', 'sm')} Download my data</button></div>
  <div class="grid g-side"><form class="col" style="gap:18px" data-submit="save-profile">
    <div class="card"><div class="card-h"><h3>Personal details</h3></div><div class="form-grid">${f('f-name', 'Full name', p.fullName, 0, 1)}${f('f-dob', 'Date of birth', p.dob, 0, 1)}${f('f-mobile', 'Mobile', p.mobile)}${f('f-email', 'Email', p.email, 0, 1)}${f('f-address', 'Address', p.address, 1)}${f('f-emerg', 'Emergency contact', p.emergencyContact, 1)}</div></div>
    <div class="card"><div class="card-h"><h3>Medical history</h3></div><div class="form-grid">${f('h-past', 'Past conditions', h.pastDiseases, 1)}${f('h-chronic', 'Chronic conditions', h.chronic)}${f('h-surg', 'Surgeries', h.surgeries)}${f('h-allergy', 'Allergies (comma separated)', h.allergies)}${f('h-meds', 'Current medications', h.currentMeds)}${f('h-fam', 'Family history', h.familyHistory, 1)}</div></div>
    <div class="card"><div class="card-h"><h3>Lifestyle</h3></div><div class="form-grid">${f('l-smoke', 'Smoking', l.smoking)}${f('l-alc', 'Alcohol', l.alcohol)}${f('l-sleep', 'Sleep', l.sleep)}${f('l-act', 'Activity', l.activity)}${f('l-diet', 'Diet', l.diet, 1)}</div></div>
    <div class="row end"><button class="btn btn-primary btn-lg" type="submit">Save changes</button></div></form>
    <div class="col sticky" style="gap:18px">${idCard(p)}<div class="card"><h3 class="mb">Allergies on file</h3><div class="chips">${h.allergies.split(',').map(a => `<span class="tag ${/none/i.test(a) ? '' : 'red'}">${esc(a.trim())}</span>`).join('')}</div><p class="xs muted mt">Doctors are warned about allergy conflicts when prescribing.</p></div></div></div>`;
};
SUBMIT['save-profile'] = () => {
  const p = getPatient(currentUser().id), v = id => $('#' + id).value.trim();
  p.mobile = v('f-mobile'); p.address = v('f-address'); p.emergencyContact = v('f-emerg');
  Object.assign(p.medicalHistory, { pastDiseases: v('h-past'), chronic: v('h-chronic'), surgeries: v('h-surg'), allergies: v('h-allergy') || 'None known', currentMeds: v('h-meds'), familyHistory: v('h-fam') });
  Object.assign(p.lifestyle, { smoking: v('l-smoke'), alcohol: v('l-alc'), sleep: v('l-sleep'), activity: v('l-act'), diet: v('l-diet') });
  saveDB(); toast('Profile updated'); rerender();
};
ACT['export-me'] = () => { const p = getPatient(currentUser().id); downloadFile(`${p.id}-health-data.json`, JSON.stringify({ patient: { ...p, password: undefined }, reports: db.reports.filter(r => r.patientId === p.id), consultations: db.consults.filter(c => c.patientId === p.id), prescriptions: db.rx.filter(r => r.patientId === p.id) }, null, 2)); toast('Download started', 'info'); };
