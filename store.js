/* ==========================================================
   Health-Check Pro — data layer (localStorage "database")
   ========================================================== */
const KEY = 'hc2_db_v1', SESS = 'hc2_session', THEME_KEY = 'hc2_theme';
const pad = n => String(n).padStart(2, '0');
const dstr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayOffset = n => { const d = new Date(); d.setDate(d.getDate() + n); return dstr(d); };
const stamp = (n, h = 10, m = 0) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(h, m, 0, 0); return d.toISOString(); };
const hoursAgo = h => new Date(Date.now() - h * 3600e3).toISOString();

const SLOTS = ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM'];

function vit(b) {
  return Array.from({ length: 8 }, (_, i) => ({
    date: dayOffset(-49 + i * 7),
    sys: Math.round(b.sys + Math.sin(i * 1.4) * 5 + (i > 5 ? (b.drift || 0) : 0)),
    dia: Math.round(b.dia + Math.cos(i * 1.1) * 3),
    hr: Math.round(b.hr + Math.sin(i * 2.1) * 4),
    wt: +(b.wt + Math.cos(i * .9) * .7).toFixed(1),
    glu: Math.round(b.glu + Math.sin(i * 1.7) * (b.gv || 6))
  }));
}

function seedDB() {
  const patients = [
    { id: 'HC-2026-0001', fullName: 'John Doe', dob: '1988-05-14', gender: 'Male', mobile: '+1 555-0192', email: 'john.doe@example.com', address: '742 Evergreen Terrace, Springfield', bloodGroup: 'O+', emergencyContact: 'Jane Doe (+1 555-0193)', password: 'password123', joined: dayOffset(-120),
      medicalHistory: { pastDiseases: 'Hypertension (diagnosed 2022)', surgeries: 'Appendectomy (2015)', allergies: 'Penicillin', currentMeds: 'Lisinopril 10mg daily', familyHistory: 'Father: Type 2 Diabetes, Mother: Hypertension', chronic: 'Mild Hypertension' },
      lifestyle: { smoking: 'Non-smoker', alcohol: 'Occasional', sleep: '6-7 hours/night', activity: 'Moderate walking', diet: 'Balanced diet' }, vitals: vit({ sys: 134, dia: 86, hr: 76, wt: 82.4, glu: 96, drift: 4 }) },
    { id: 'HC-2026-0002', fullName: 'Sarah Smith', dob: '1995-10-22', gender: 'Female', mobile: '+1 555-0283', email: 'sarah.smith@example.com', address: '123 Maple Street, Boston', bloodGroup: 'A+', emergencyContact: 'Michael Smith (+1 555-0284)', password: 'password123', joined: dayOffset(-98),
      medicalHistory: { pastDiseases: 'Asthma', surgeries: 'None', allergies: 'Dust mites, Peanuts', currentMeds: 'Albuterol inhaler as needed', familyHistory: 'Mother: Asthma', chronic: 'Bronchial Asthma' },
      lifestyle: { smoking: 'Non-smoker', alcohol: 'None', sleep: '8 hours/night', activity: 'Yoga and swimming', diet: 'Vegetarian' }, vitals: vit({ sys: 112, dia: 72, hr: 70, wt: 58.2, glu: 88 }) },
    { id: 'HC-2026-0003', fullName: 'Robert Johnson', dob: '1975-03-30', gender: 'Male', mobile: '+1 555-0394', email: 'robert.j@example.com', address: '456 Oak Avenue, Chicago', bloodGroup: 'B+', emergencyContact: 'Emily Johnson (+1 555-0395)', password: 'password123', joined: dayOffset(-75),
      medicalHistory: { pastDiseases: 'Type 2 Diabetes', surgeries: 'Knee arthroscopy (2018)', allergies: 'Sulfa drugs', currentMeds: 'Metformin 500mg twice daily', familyHistory: 'Father: Diabetes and heart disease', chronic: 'Type 2 Diabetes' },
      lifestyle: { smoking: 'Former smoker (quit 2020)', alcohol: 'None', sleep: '6 hours/night', activity: 'Sedentary', diet: 'Low sugar diet' }, vitals: vit({ sys: 128, dia: 82, hr: 80, wt: 94.1, glu: 158, gv: 22, drift: 3 }) },
    { id: 'HC-2026-0004', fullName: 'Priya Patel', dob: '1992-07-09', gender: 'Female', mobile: '+1 555-0471', email: 'priya.patel@example.com', address: '88 Lakeview Drive, Seattle', bloodGroup: 'AB+', emergencyContact: 'Anil Patel (+1 555-0472)', password: 'password123', joined: dayOffset(-40),
      medicalHistory: { pastDiseases: 'Migraine without aura', surgeries: 'None', allergies: 'None known', currentMeds: 'None', familyHistory: 'Mother: Migraine', chronic: 'None' },
      lifestyle: { smoking: 'Non-smoker', alcohol: 'Occasional', sleep: '5-6 hours/night', activity: 'Light', diet: 'Mixed' }, vitals: vit({ sys: 108, dia: 68, hr: 72, wt: 61.5, glu: 90 }) },
    { id: 'HC-2026-0005', fullName: 'Daniel Kim', dob: '2001-01-27', gender: 'Male', mobile: '+1 555-0560', email: 'daniel.kim@example.com', address: '19 Harbor Street, San Diego', bloodGroup: 'A-', emergencyContact: 'Grace Kim (+1 555-0561)', password: 'password123', joined: dayOffset(-22),
      medicalHistory: { pastDiseases: 'Seasonal allergic rhinitis', surgeries: 'None', allergies: 'Pollen', currentMeds: 'Cetirizine 10mg as needed', familyHistory: 'None significant', chronic: 'None' },
      lifestyle: { smoking: 'Non-smoker', alcohol: 'Occasional', sleep: '7 hours/night', activity: 'Gym 3x/week', diet: 'High-protein' }, vitals: vit({ sys: 118, dia: 76, hr: 66, wt: 72.8, glu: 86 }) }
  ];
  const doctors = [
    { id: 'DOC-101', fullName: 'Dr. Alice Brown', regNumber: 'MED-88392', specialization: 'Cardiology & General Medicine', qualifications: 'MBBS, MD - Internal Medicine', experience: '12 Years', hospital: 'Springfield General Hospital', email: 'alice.brown@healthcheck.com', mobile: '+1 555-9011', password: 'password123', status: 'Verified', rating: 4.9, joined: dayOffset(-200) },
    { id: 'DOC-102', fullName: 'Dr. Robert Chen', regNumber: 'MED-77214', specialization: 'Pulmonology & Internal Medicine', qualifications: 'MBBS, MRCP (UK)', experience: '9 Years', hospital: 'City Medical Center', email: 'robert.chen@healthcheck.com', mobile: '+1 555-9022', password: 'password123', status: 'Verified', rating: 4.8, joined: dayOffset(-180) },
    { id: 'DOC-103', fullName: 'Dr. Samuel Okafor', regNumber: 'MED-65107', specialization: 'Endocrinology', qualifications: 'MBBS, DM - Endocrinology', experience: '14 Years', hospital: 'Lakeside Clinic', email: 'samuel.okafor@healthcheck.com', mobile: '+1 555-9033', password: 'password123', status: 'Verified', rating: 4.7, joined: dayOffset(-90) },
    { id: 'DOC-104', fullName: 'Dr. Meera Nair', regNumber: 'MED-90455', specialization: 'Dermatology', qualifications: 'MBBS, MD - Dermatology', experience: '7 Years', hospital: 'Riverside Health', email: 'meera.nair@healthcheck.com', mobile: '+1 555-9044', password: 'password123', status: 'Pending', rating: 0, joined: dayOffset(-1) }
  ];
  const mk = (id, pid, complaint, extra) => Object.assign({ reportId: id, patientId: pid, patientName: patients.find(p => p.id === pid).fullName, complaint }, extra);
  const reports = [
    mk('REP-2026-001', 'HC-2026-0001', 'Exertional chest tightness with mild shortness of breath', { details: 'Started 3 days ago, triggered by moderate activity such as climbing stairs. Lasts 15–20 minutes and eases with rest.', startDate: dayOffset(-3), duration: '3 days', location: 'Center of chest', severity: 6, nature: ['Pressure', 'Comes & goes'], symptoms: ['Shortness of breath', 'Fatigue'], factors: 'Worse with exertion, better with rest', past: 'Hypertension, no prior cardiac events', allergies: 'Penicillin', meds: 'Lisinopril 10mg', lifestyle: { sleep: '6-7 hours', stress: 'Moderate' },
      ai: { level: 'moderate', label: 'Moderate – priority review', score: 4, specialty: 'Cardiology', flags: ['Chest discomfort', 'Breathing difficulty'], suggestions: ['12-lead ECG', 'Review BP trend and medication adherence', 'Consider exercise stress test if ECG normal'], confidence: 87, summary: 'Patient with known hypertension reports 3 days of exertional chest pressure with mild dyspnea that resolves with rest. Pattern is suggestive of possible stable angina or hypertensive strain; no rest pain reported. Prompt cardiac evaluation recommended.' }, date: stamp(-5, 14, 30), status: 'reviewed' }),
    mk('REP-2026-002', 'HC-2026-0003', 'Excessive thirst, frequent urination and blurred vision', { details: 'Over the last week I am constantly thirsty, waking up 3-4 times at night to urinate and my vision gets blurry in the evening. Home glucose reading was 340 mg/dL this morning.', startDate: dayOffset(-7), duration: '1 week', location: 'Whole body', severity: 7, nature: ['Dull'], symptoms: ['Fatigue', 'Vision changes', 'Nausea'], factors: 'Worse after meals', past: 'Type 2 Diabetes', allergies: 'Sulfa drugs', meds: 'Metformin 500mg twice daily', lifestyle: { sleep: '5-6 hours', stress: 'High' },
      ai: { level: 'high', label: 'High – review today', score: 6, specialty: 'Endocrinology', flags: ['Possible glycemic issue', 'Vision changes'], suggestions: ['Repeat fasting & random glucose, HbA1c', 'Check ketones / urine analysis', 'Review metformin dose and diet'], confidence: 91, summary: 'Known type 2 diabetic with 1 week of polydipsia, polyuria and blurred vision; self-reported glucose 340 mg/dL suggests significant hyperglycemia. Needs same-day review to exclude ketosis and adjust therapy.' }, date: hoursAgo(3), status: 'pending' }),
    mk('REP-2026-003', 'HC-2026-0002', 'Night-time wheezing and dry cough', { details: 'Wheezing at night for the last 4 days, needing my inhaler twice every night. Cough worse when lying down.', startDate: dayOffset(-4), duration: '4 days', location: 'Chest', severity: 5, nature: ['Comes & goes'], symptoms: ['Cough', 'Shortness of breath'], factors: 'Worse at night and in dusty rooms', past: 'Asthma', allergies: 'Dust mites, Peanuts', meds: 'Albuterol inhaler as needed', lifestyle: { sleep: '5-6 hours', stress: 'Low' },
      ai: { level: 'moderate', label: 'Moderate – priority review', score: 3, specialty: 'Pulmonology', flags: ['Breathing difficulty'], suggestions: ['Peak flow measurement', 'Review asthma control & controller therapy', 'Trigger avoidance counseling'], confidence: 84, summary: 'Asthmatic patient with 4 days of nocturnal wheeze and cough, reliever use increased to nightly. Suggests suboptimal control; consider controller step-up.' }, date: hoursAgo(20), status: 'pending' }),
    mk('REP-2026-004', 'HC-2026-0004', 'Recurring throbbing headache with light sensitivity', { details: 'Third migraine this month. Throbbing on the right side, light sensitivity, lasts around 6 hours. Over-the-counter painkillers help only a little.', startDate: dayOffset(-2), duration: '2 days', location: 'Head', severity: 6, nature: ['Throbbing'], symptoms: ['Nausea', 'Vision changes'], factors: 'Worse with bright light and poor sleep', past: 'Migraine without aura', allergies: 'None known', meds: 'None', lifestyle: { sleep: '<5 hours', stress: 'High' },
      ai: { level: 'low', label: 'Low – routine consultation', score: 2, specialty: 'Neurology', flags: ['Neurological symptoms'], suggestions: ['Headache diary and trigger review', 'Discuss preventive therapy given frequency', 'Sleep hygiene counseling'], confidence: 79, summary: 'Known migraineur with increased frequency (3 episodes this month) and typical features. No neurological red flags reported. Routine review of prophylaxis is reasonable.' }, date: hoursAgo(31), status: 'pending' }),
    mk('REP-2026-005', 'HC-2026-0005', 'Sneezing, itchy eyes and runny nose', { details: 'Seasonal flare-up. Sneezing fits every morning, itchy watery eyes. Cetirizine only partly helps.', startDate: dayOffset(-10), duration: '10 days', location: 'Head', severity: 3, nature: ['Dull'], symptoms: ['Cough'], factors: 'Worse outdoors', past: 'Seasonal allergic rhinitis', allergies: 'Pollen', meds: 'Cetirizine 10mg as needed', lifestyle: { sleep: '7-8 hours', stress: 'Low' },
      ai: { level: 'low', label: 'Low – routine consultation', score: 1, specialty: 'General Medicine', flags: ['Infective symptoms'], suggestions: ['Consider nasal corticosteroid spray', 'Allergen avoidance guidance'], confidence: 88, summary: 'Young patient with recurrent seasonal rhinitis symptoms, partial response to antihistamine. No systemic features.' }, date: stamp(-10, 9, 15), status: 'reviewed' })
  ];
  const consults = [
    { consultationId: 'CON-2026-001', patientId: 'HC-2026-0001', patientName: 'John Doe', doctorId: 'DOC-101', doctorName: 'Dr. Alice Brown', reportId: 'REP-2026-001', date: stamp(-5, 16, 0), vitals: { sys: 134, dia: 86, hr: 78, temp: 36.8, spo2: 98 }, observations: 'Patient alert and oriented. Heart sounds normal, no murmurs. Chest clear.', notes: 'Exertional chest tightness likely secondary to hypertensive strain vs. stable angina. ECG ordered.', diagnosis: 'Atypical chest pain / Controlled hypertension', investigations: ['ECG', 'Lipid profile', 'Serum electrolytes'], treatmentPlan: 'Continue Lisinopril. Add aspirin 81mg daily. Avoid heavy exertion pending ECG.', followUp: '1 Week' },
    { consultationId: 'CON-2026-002', patientId: 'HC-2026-0005', patientName: 'Daniel Kim', doctorId: 'DOC-101', doctorName: 'Dr. Alice Brown', reportId: 'REP-2026-005', date: stamp(-9, 11, 0), vitals: { sys: 118, dia: 76, hr: 66, temp: 36.6, spo2: 99 }, observations: 'Mild nasal congestion, conjunctival injection. Lungs clear.', notes: 'Allergic rhinitis flare. No infective features.', diagnosis: 'Seasonal allergic rhinitis', investigations: [], treatmentPlan: 'Intranasal steroid daily, continue antihistamine.', followUp: 'As needed' }
  ];
  const rx = [
    { prescriptionId: 'RX-2026-001', patientId: 'HC-2026-0001', patientName: 'John Doe', doctorId: 'DOC-101', doctorName: 'Dr. Alice Brown', date: dayOffset(-5), diagnosis: 'Atypical chest pain / Hypertension', medicines: [
      { name: 'Lisinopril', generic: 'Lisinopril', dose: '10mg', route: 'Oral', freq: 'Once daily', duration: '30 days', instructions: 'Take in the morning with water' },
      { name: 'Aspirin (low dose)', generic: 'Acetylsalicylic acid', dose: '81mg', route: 'Oral', freq: 'Once daily', duration: '30 days', instructions: 'Take after meals' }], specialInstructions: 'Avoid high sodium intake. Return immediately if chest pain recurs or worsens.', followUpDate: dayOffset(2) },
    { prescriptionId: 'RX-2026-002', patientId: 'HC-2026-0005', patientName: 'Daniel Kim', doctorId: 'DOC-101', doctorName: 'Dr. Alice Brown', date: dayOffset(-9), diagnosis: 'Seasonal allergic rhinitis', medicines: [
      { name: 'Mometasone nasal spray', generic: 'Mometasone furoate', dose: '2 sprays', route: 'Nasal', freq: 'Once daily', duration: '14 days', instructions: 'Each nostril in the morning' }], specialInstructions: 'Avoid outdoor exposure at peak pollen hours.', followUpDate: '' }
  ];
  const appts = [
    { id: 'APT-001', patientId: 'HC-2026-0001', patientName: 'John Doe', doctorId: 'DOC-101', doctorName: 'Dr. Alice Brown', date: dayOffset(2), time: '10:00 AM', status: 'Confirmed', reason: 'Follow-up: ECG review' },
    { id: 'APT-002', patientId: 'HC-2026-0002', patientName: 'Sarah Smith', doctorId: 'DOC-102', doctorName: 'Dr. Robert Chen', date: dayOffset(0), time: '03:00 PM', status: 'Confirmed', reason: 'Asthma control review' },
    { id: 'APT-003', patientId: 'HC-2026-0003', patientName: 'Robert Johnson', doctorId: 'DOC-101', doctorName: 'Dr. Alice Brown', date: dayOffset(0), time: '11:30 AM', status: 'Pending', reason: 'High glucose readings' },
    { id: 'APT-004', patientId: 'HC-2026-0004', patientName: 'Priya Patel', doctorId: 'DOC-101', doctorName: 'Dr. Alice Brown', date: dayOffset(1), time: '02:30 PM', status: 'Pending', reason: 'Migraine frequency' },
    { id: 'APT-005', patientId: 'HC-2026-0003', patientName: 'Robert Johnson', doctorId: 'DOC-103', doctorName: 'Dr. Samuel Okafor', date: dayOffset(4), time: '09:30 AM', status: 'Confirmed', reason: 'Diabetes management' },
    { id: 'APT-006', patientId: 'HC-2026-0001', patientName: 'John Doe', doctorId: 'DOC-101', doctorName: 'Dr. Alice Brown', date: dayOffset(-5), time: '04:00 PM', status: 'Completed', reason: 'Chest tightness' }
  ];
  const notifs = [
    { id: 'N1', userId: 'HC-2026-0001', text: 'Dr. Alice Brown issued a new prescription (RX-2026-001).', type: 'rx', date: hoursAgo(120), read: false },
    { id: 'N2', userId: 'HC-2026-0001', text: 'Your appointment with Dr. Alice Brown is confirmed.', type: 'appt', date: hoursAgo(100), read: false },
    { id: 'N3', userId: 'DOC-101', text: 'High-urgency AI case submitted by Robert Johnson.', type: 'alert', date: hoursAgo(3), read: false },
    { id: 'N4', userId: 'DOC-101', text: 'New appointment request from Priya Patel.', type: 'appt', date: hoursAgo(10), read: false },
    { id: 'N5', userId: 'ADMIN', text: 'Dr. Meera Nair is awaiting verification.', type: 'alert', date: hoursAgo(20), read: false }
  ];
  // audit log: 14 days of activity so admin charts look alive
  const audit = []; let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const types = [['case', 'AI case report submitted'], ['consult', 'Consultation completed'], ['rx', 'Prescription issued'], ['signup', 'New patient registered'], ['login', 'User signed in']];
  for (let d = 13; d >= 0; d--) {
    const n = 4 + Math.floor(rnd() * 7);
    for (let i = 0; i < n; i++) { const t = types[Math.floor(rnd() * types.length)]; audit.push({ id: 'A' + audit.length, type: t[0], text: t[1], actor: 'system', date: stamp(-d, 8 + Math.floor(rnd() * 10), Math.floor(rnd() * 59)) }); }
  }
  audit.sort((a, b) => a.date.localeCompare(b.date));
  return { v: 1, patients, doctors, reports, consults, rx, appts, notifs, audit, medLog: {}, drafts: {}, settings: { aiLatency: true } };
}

let db = null;
function loadDB() {
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
  if (!db || db.v !== 1) { db = seedDB(); saveDB(); }
  return db;
}
function saveDB() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { console.warn('storage full', e); } }
function resetDB() { db = seedDB(); saveDB(); }

const session = {
  get() { try { return JSON.parse(localStorage.getItem(SESS)); } catch (e) { return null; } },
  set(u, role) { localStorage.setItem(SESS, JSON.stringify({ id: u.id, role })); },
  clear() { localStorage.removeItem(SESS); }
};
const ADMIN = { id: 'ADMIN', fullName: 'System Administrator', email: 'admin@healthcheck.com', password: 'admin123' };

function currentUser() {
  const s = session.get(); if (!s) return null;
  if (s.role === 'admin') return { ...ADMIN, role: 'admin' };
  const list = s.role === 'patient' ? db.patients : db.doctors;
  const u = list.find(x => x.id === s.id);
  return u ? { ...u, role: s.role } : null;
}
const uid = p => p + '-' + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 99);
function nextPatientId() { const n = Math.max(0, ...db.patients.map(p => +p.id.split('-')[2])) + 1; return `HC-2026-${String(n).padStart(4, '0')}`; }
function nextSeq(list, key, prefix) { const n = Math.max(0, ...list.map(x => +String(x[key]).split('-').pop())) + 1; return `${prefix}-${String(n).padStart(3, '0')}`; }
function logEvent(type, text, actor) { db.audit.push({ id: 'A' + Date.now() + Math.random().toString(36).slice(2, 5), type, text, actor: actor || 'system', date: new Date().toISOString() }); saveDB(); }
function notify(userId, text, type = 'info') { db.notifs.unshift({ id: 'N' + Date.now() + Math.random().toString(36).slice(2, 4), userId, text, type, date: new Date().toISOString(), read: false }); saveDB(); }
const getPatient = id => db.patients.find(p => p.id === id);
const getDoctor = id => db.doctors.find(d => d.id === id);
const ageOf = dob => { const b = new Date(dob), n = new Date(); let a = n.getFullYear() - b.getFullYear(); if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) a--; return a; };

/* ---------- AI triage engine (rule-based simulation) ---------- */
function analyzeCase(c, patient) {
  const text = [c.complaint, c.details, c.factors, (c.symptoms || []).join(' ')].join(' ').toLowerCase();
  const rules = [
    [/chest (pain|tight|pressure|discomfort)|angina|palpitation/, 'Chest discomfort', 3, 'Cardiology'],
    [/short(ness)? of breath|breathless|difficulty breathing|wheez|can't breathe/, 'Breathing difficulty', 2, 'Pulmonology'],
    [/faint|syncope|unconscious|passed out|blackout/, 'Loss of consciousness', 3, 'Emergency Medicine'],
    [/bleed|blood in|vomiting blood|black stool/, 'Bleeding reported', 3, 'General Medicine'],
    [/slurred|face droop|weakness on one side|numb(ness)?|paralys/, 'Neurological red flag', 3, 'Neurology'],
    [/thirst|urinat|blurr|glucose|sugar level|diabet/, 'Possible glycemic issue', 2, 'Endocrinology'],
    [/headache|migraine|dizz|vertigo/, 'Neurological symptoms', 1, 'Neurology'],
    [/fever|cough|sore throat|cold|flu|sneez|runny/, 'Infective / allergic symptoms', 1, 'General Medicine'],
    [/rash|itch|skin|eczema|acne/, 'Skin complaint', 1, 'Dermatology'],
    [/stomach|abdom|nausea|vomit|diarr|constipat|acid/, 'Gastrointestinal symptoms', 1, 'Gastroenterology'],
    [/back pain|joint|knee|shoulder|muscle|sprain/, 'Musculoskeletal pain', 1, 'Orthopedics'],
    [/anxiety|panic|depress|insomnia|stress/, 'Mental wellbeing concern', 1, 'Psychiatry']
  ];
  let score = 0, flags = [], specialty = 'General Medicine', top = 0;
  rules.forEach(([re, flag, w, spec]) => { if (re.test(text)) { score += w; flags.push(flag); if (w > top) { top = w; specialty = spec; } } });
  if (c.severity >= 8) { score += 2; flags.push('Severe intensity (' + c.severity + '/10)'); } else if (c.severity >= 6) score += 1;
  if ((c.symptoms || []).some(s => /shortness|dizz|sweat/i.test(s)) && /chest/.test(text)) { score += 1; flags.push('Chest pain with associated symptoms'); }
  if (/hypertension|diabet|asthma|heart/i.test(patient.medicalHistory.pastDiseases || '')) score += 1;
  const level = score >= 6 ? 'high' : score >= 3 ? 'moderate' : 'low';
  const label = { high: 'High – review today', moderate: 'Moderate – priority review', low: 'Low – routine consultation' }[level];
  const sugg = { Cardiology: ['12-lead ECG', 'Check BP and heart rate trend', 'Troponin / stress test if indicated'], Pulmonology: ['Peak flow / spirometry', 'Review inhaler technique and triggers'], Endocrinology: ['Glucose and HbA1c', 'Review diet and medication adherence'], Neurology: ['Neurological examination', 'Headache / symptom diary'], Dermatology: ['Skin examination', 'Consider patch testing'], 'General Medicine': ['Focused clinical examination', 'Symptomatic care and review'], Gastroenterology: ['Abdominal examination', 'Hydration and dietary review'], Orthopedics: ['Musculoskeletal examination', 'Consider imaging if persistent'], Psychiatry: ['Screening questionnaire (PHQ-9 / GAD-7)', 'Sleep and stress review'], 'Emergency Medicine': ['Immediate evaluation recommended'] }[specialty] || ['Clinical evaluation'];
  const conf = Math.min(96, 72 + flags.length * 5 + (c.details || '').length / 40 | 0);
  const summary = `${patient.fullName} (${ageOf(patient.dob)}${patient.gender[0]}) presents with ${c.complaint.toLowerCase()}, ongoing for ${c.duration || 'an unspecified period'}` +
    `${c.location && c.location !== 'None' ? ' localized to the ' + c.location.toLowerCase() : ''}, rated ${c.severity}/10${(c.nature || []).length ? ' and described as ' + c.nature.join(', ').toLowerCase() : ''}. ` +
    `${(c.symptoms || []).length ? 'Associated: ' + c.symptoms.join(', ').toLowerCase() + '. ' : ''}Background: ${patient.medicalHistory.pastDiseases}. ${level === 'high' ? 'Early review is advised.' : level === 'moderate' ? 'Priority clinical review recommended.' : 'Routine consultation suitable.'} This is decision support, not a diagnosis.`;
  return { level, label, score, specialty, flags: flags.length ? flags : ['No red flags detected'], suggestions: sugg, confidence: conf, summary };
}

/* ---------- drug reference ---------- */
const DRUGS = [
  { name: 'Lisinopril', generic: 'Lisinopril', cat: 'ACE inhibitor', dose: '10mg', freq: 'Once daily', forms: 'Tablet', warn: 'Monitor potassium & renal function. Avoid in pregnancy.', cls: '' },
  { name: 'Amlodipine', generic: 'Amlodipine besylate', cat: 'Calcium-channel blocker', dose: '5mg', freq: 'Once daily', forms: 'Tablet', warn: 'May cause ankle swelling.', cls: '' },
  { name: 'Atorvastatin', generic: 'Atorvastatin calcium', cat: 'Statin', dose: '20mg', freq: 'Once nightly', forms: 'Tablet', warn: 'Monitor liver enzymes; report muscle pain.', cls: '' },
  { name: 'Aspirin (low dose)', generic: 'Acetylsalicylic acid', cat: 'Antiplatelet', dose: '81mg', freq: 'Once daily', forms: 'Tablet', warn: 'Bleeding risk; take after meals.', cls: '' },
  { name: 'Metformin', generic: 'Metformin HCl', cat: 'Biguanide', dose: '500mg', freq: 'Twice daily', forms: 'Tablet', warn: 'Take with meals; hold before contrast imaging.', cls: '' },
  { name: 'Glimepiride', generic: 'Glimepiride', cat: 'Sulfonylurea', dose: '2mg', freq: 'Once daily', forms: 'Tablet', warn: 'Hypoglycemia risk. Contraindicated in sulfa allergy.', cls: 'sulfa' },
  { name: 'Amoxicillin', generic: 'Amoxicillin', cat: 'Penicillin antibiotic', dose: '500mg', freq: 'Three times daily', forms: 'Capsule', warn: 'Contraindicated in penicillin allergy.', cls: 'penicillin' },
  { name: 'Azithromycin', generic: 'Azithromycin', cat: 'Macrolide antibiotic', dose: '500mg', freq: 'Once daily', forms: 'Tablet', warn: 'QT prolongation risk.', cls: '' },
  { name: 'Co-trimoxazole', generic: 'Sulfamethoxazole + Trimethoprim', cat: 'Sulfonamide antibiotic', dose: '800/160mg', freq: 'Twice daily', forms: 'Tablet', warn: 'Contraindicated in sulfa allergy.', cls: 'sulfa' },
  { name: 'Paracetamol', generic: 'Acetaminophen', cat: 'Analgesic / antipyretic', dose: '500mg', freq: 'Every 6 hours as needed', forms: 'Tablet', warn: 'Max 4g/day; caution in liver disease.', cls: '' },
  { name: 'Ibuprofen', generic: 'Ibuprofen', cat: 'NSAID', dose: '400mg', freq: 'Three times daily', forms: 'Tablet', warn: 'Take with food; caution in hypertension, renal disease.', cls: 'nsaid' },
  { name: 'Sumatriptan', generic: 'Sumatriptan succinate', cat: 'Triptan (migraine)', dose: '50mg', freq: 'At onset, may repeat once', forms: 'Tablet', warn: 'Avoid in uncontrolled hypertension / CAD.', cls: '' },
  { name: 'Salbutamol inhaler', generic: 'Albuterol', cat: 'Bronchodilator', dose: '2 puffs', freq: 'As needed', forms: 'Inhaler', warn: 'May cause tremor and palpitations.', cls: '' },
  { name: 'Budesonide inhaler', generic: 'Budesonide', cat: 'Inhaled corticosteroid', dose: '200mcg', freq: 'Twice daily', forms: 'Inhaler', warn: 'Rinse mouth after use.', cls: '' },
  { name: 'Cetirizine', generic: 'Cetirizine HCl', cat: 'Antihistamine', dose: '10mg', freq: 'Once daily', forms: 'Tablet', warn: 'May cause drowsiness.', cls: '' },
  { name: 'Mometasone nasal spray', generic: 'Mometasone furoate', cat: 'Nasal corticosteroid', dose: '2 sprays', freq: 'Once daily', forms: 'Spray', warn: 'Use regularly for best effect.', cls: '' },
  { name: 'Pantoprazole', generic: 'Pantoprazole sodium', cat: 'Proton-pump inhibitor', dose: '40mg', freq: 'Once daily before breakfast', forms: 'Tablet', warn: 'Long-term use: monitor magnesium and B12.', cls: '' },
  { name: 'Insulin glargine', generic: 'Insulin glargine', cat: 'Long-acting insulin', dose: '10 units', freq: 'Once daily at bedtime', forms: 'Injection', warn: 'Monitor glucose; hypoglycemia risk.', cls: '' }
];
