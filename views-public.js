/* ==========================================================
   Public views: landing, login, register
   ========================================================== */
const brandLink = (cls = '') => `<a class="brand ${cls}" href="#/"><span class="mark">${icon('heart', 'lg')}</span><span>Health-Check</span></a>`;
const themeBtn = () => `<button class="btn btn-ghost btn-icon" data-act="toggle-theme" aria-label="Toggle theme">${icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon', 'lg')}</button>`;

V.landing = () => {
  const stats = [[db.patients.length, 'Patients on file'], [db.reports.length, 'AI case reports'], [db.rx.length, 'E-prescriptions'], [db.doctors.filter(d => d.status === 'Verified').length, 'Verified doctors']];
  const chat = [
    ['bot', 'Hi John 👋 I’m Aria. What’s bringing you in today?'],
    ['me', 'Chest tightness when I climb stairs'],
    ['bot', 'Thanks. How severe is it, from 1 to 10?'],
    ['me', '6 — it eases when I rest']
  ];
  return {
    html: `
    <header class="land-nav">${brandLink()}
      <nav class="links" aria-label="Sections"><a href="#/" data-act="scroll" data-to="#features">Features</a><a href="#/" data-act="scroll" data-to="#how">How it works</a><a href="#/" data-act="scroll" data-to="#portals">Portals</a></nav>
      <div class="grow"></div>${themeBtn()}
      <a href="#/login/doctor" class="btn btn-ghost hide-s">Doctor sign in</a>
      <a href="#/login/patient" class="btn btn-primary">Patient sign in ${icon('arrow', 'sm')}</a>
    </header>
    <section class="hero">
      <div>
        <div class="kicker"><b>NEW</b> AI-assisted case taking, now with live triage</div>
        <h1>Walk into every consultation <em>already understood.</em></h1>
        <p class="lead">Health-Check turns a patient’s story into a structured clinical case before the visit — with a permanent Patient ID, unified records, and digital prescriptions your doctor can issue in seconds.</p>
        <div class="row wrap">
          <button class="btn btn-primary btn-lg" data-act="scroll" data-to="#portals">Try the live demo ${icon('arrow', 'sm')}</button>
          <a class="btn btn-lg" href="#/register/patient">Create patient account</a>
        </div>
        <div class="trust">${stats.map(([n, l]) => `<div><b data-count="${n}">0</b>${l}</div>`).join('')}</div>
      </div>
      <div class="device" aria-hidden="true">
        <div class="screen">
          <div class="bar"><div class="bot-av">${icon('bot', 'lg')}</div><div><b>Aria · AI intake</b><div class="xs muted">Typically replies instantly</div></div><span class="badge ok" style="margin-left:auto"><span class="dot"></span>Online</span></div>
          <div class="col" style="gap:10px;min-height:250px">
            ${chat.map(([r, t], i) => `<div class="msg ${r} demo-msg" style="animation-delay:${.6 + i * 1.1}s">${t}</div>`).join('')}
            <div class="msg bot demo-msg" style="animation-delay:5.2s"><div class="typing"><i></i><i></i><i></i></div></div>
          </div>
        </div>
        <div class="float b"><div class="xs muted">AI triage</div><div class="row" style="gap:8px;margin-top:4px"><span class="badge warn"><span class="dot"></span>Moderate</span><b>Cardiology</b></div></div>
        <div class="float a"><div class="row">${icon('idcard', 'lg')}<div><div class="xs muted">Permanent Patient ID</div><b class="mono">HC-2026-0001</b></div></div></div>
      </div>
    </section>

    <section class="sect" id="features">
      <div class="sect-h"><span class="eyebrow">Platform</span><h2>Everything the consultation needs, before it starts</h2><p>One connected record for patients, doctors and administrators — built for fast, informed care.</p></div>
      <div class="grid g3">
        ${[['bot', 'AI-assisted case taking', 'A conversational intake that captures symptoms, severity, history and lifestyle — then drafts a structured clinical summary.'],
        ['idcard', 'Permanent Patient ID', 'One immutable ID (HC-2026-XXXX) links every report, consultation and prescription across portals.'],
        ['activity', 'Live urgency triage', 'Rule-based red-flag detection ranks incoming cases so the most urgent patients surface first.'],
        ['steth', 'Doctor workspace', 'Search by ID, review history and vitals trends, record consultations and issue prescriptions in one flow.'],
        ['pill', 'Safe e-prescriptions', 'Drug reference with allergy conflict warnings, instant patient delivery and print-ready PDFs.'],
        ['shield', 'Role-based control', 'Separate patient, doctor and admin portals with doctor verification and a full audit log.']]
        .map(([i, t, d]) => `<div class="card feat hover"><div class="ic-box">${icon(i, 'lg')}</div><h3>${t}</h3><p>${d}</p></div>`).join('')}
      </div>
    </section>

    <section class="sect" id="how" style="padding-top:20px">
      <div class="sect-h"><span class="eyebrow">Workflow</span><h2>From first symptom to prescription</h2></div>
      <div class="steps">
        <div class="step"><h3>Register & get your ID</h3><p>Patients sign up once and receive a permanent Health-Check ID.</p></div>
        <div class="step"><h3>Talk to Aria</h3><p>A guided chat captures symptoms and history; AI flags urgency.</p></div>
        <div class="step"><h3>Doctor reviews</h3><p>The triage queue surfaces cases; the doctor opens the full record by ID.</p></div>
        <div class="step"><h3>Consult & prescribe</h3><p>Notes, diagnosis and a safe e-prescription reach the patient instantly.</p></div>
      </div>
    </section>

    <section class="sect" id="portals">
      <div class="sect-h"><span class="eyebrow">Live demo</span><h2>Choose a portal and explore</h2><p>Everything works offline in your browser. One click signs you in with sample data.</p></div>
      <div class="grid g3">
        <div class="card portal p hover"><div class="top-ico">${icon('user', 'xl')}</div><h3>Patient portal</h3><p class="muted">Chat with Aria, track vitals, book appointments and view prescriptions.</p>
          <ul><li>${icon('check')}AI case-taking chat</li><li>${icon('check')}Vitals & medication tracker</li><li>${icon('check')}Appointments & e-prescriptions</li></ul>
          <div class="row wrap mt-s"><button class="btn btn-primary" data-act="demo-login" data-role="patient">Enter as John Doe</button><a class="btn" href="#/login/patient">Sign in</a></div></div>
        <div class="card portal d hover"><div class="top-ico">${icon('steth', 'xl')}</div><h3>Doctor portal</h3><p class="muted">Triage incoming cases, search by Patient ID, consult and prescribe.</p>
          <ul><li>${icon('check')}Urgency-ranked triage queue</li><li>${icon('check')}Full patient record & trends</li><li>${icon('check')}Prescription builder with safety checks</li></ul>
          <div class="row wrap mt-s"><button class="btn btn-primary" data-act="demo-login" data-role="doctor" style="--accent:#4361ee;--accent-2:#6d85ff">Enter as Dr. Brown</button><a class="btn" href="#/login/doctor">Sign in</a></div></div>
        <div class="card portal a hover"><div class="top-ico">${icon('grid', 'xl')}</div><h3>Admin console</h3><p class="muted">Verify doctors, monitor activity and manage the demo dataset.</p>
          <ul><li>${icon('check')}Live platform analytics</li><li>${icon('check')}Doctor verification queue</li><li>${icon('check')}Audit log & data tools</li></ul>
          <div class="row wrap mt-s"><button class="btn btn-primary" data-act="demo-login" data-role="admin" style="--accent:#7c3aed;--accent-2:#a078f5">Enter as Admin</button><a class="btn" href="#/login/admin">Sign in</a></div></div>
      </div>
    </section>

    <section class="cta"><h2>Ready to see a case move from chat to prescription?</h2><div class="row wrap"><a class="btn btn-lg" href="#/register/patient" style="background:#fff;color:#0a5e63;border-color:#fff">Register as patient</a><a class="btn btn-lg" href="#/register/doctor" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.5)">Join as doctor</a></div></section>
    <footer class="foot"><div class="row between wrap"><div class="row">${brandLink()}</div><span>© 2026 Health-Check · Academic prototype</span></div>
      <div class="disc"><b>Medical disclaimer.</b> Health-Check is a prototype built for demonstration. AI-generated summaries and triage suggestions are for reference only and do not replace professional medical diagnosis.</div></footer>`,
    after() { $$('[data-count]').forEach(el => countUp(el, +el.dataset.count)); }
  };
};

/* ---------- login ---------- */
const AUTH_COPY = {
  patient: { h: 'Tell Aria how you feel.<br>Your doctor will already know.', t: 'Welcome back', s: 'Sign in with your email or Patient ID.', cred: ['john.doe@example.com', 'password123', 'John Doe · HC-2026-0001'], pts: ['AI intake in under 3 minutes', 'Every record under one permanent ID', 'E-prescriptions delivered instantly'] },
  doctor: { h: 'Every patient’s story, structured before they walk in.', t: 'Doctor sign in', s: 'Use your registered email or Doctor ID.', cred: ['alice.brown@healthcheck.com', 'password123', 'Dr. Alice Brown · DOC-101'], pts: ['Urgency-ranked triage queue', 'Full history & vitals in one view', 'Allergy-aware prescribing'] },
  admin: { h: 'Run the platform with full visibility.', t: 'Admin console', s: 'Restricted to platform administrators.', cred: ['admin@healthcheck.com', 'admin123', 'System Administrator'], pts: ['Verify doctor accounts', 'Live activity analytics', 'Audit trail & data tools'] }
};
function authTabs(role, base) { return `<div class="pill-tabs mb" role="tablist">${['patient', 'doctor', 'admin'].map(r => `<a href="#/${base}/${r}" class="${r === role ? 'on' : ''}" style="padding:8px 14px;border-radius:10px;font-weight:600;font-size:14px;color:${r === role ? 'var(--ink)' : 'var(--muted)'};${r === role ? 'background:var(--surface);box-shadow:var(--shadow-1)' : ''}">${r[0].toUpperCase() + r.slice(1)}</a>`).join('')}</div>`; }
function artPanel(role) {
  const c = AUTH_COPY[role];
  return `<div class="auth-art">${brandLink()}<div><h2>${c.h}</h2><div class="pts">${c.pts.map(p => `<div class="pt">${icon('checkc')}<span>${p}</span></div>`).join('')}</div></div><small style="opacity:.8">Prototype build · data stays in your browser</small></div>`;
}
['patient', 'doctor', 'admin'].forEach(role => {
  V['login/' + role] = () => {
    const c = AUTH_COPY[role];
    return `<div class="auth" data-auth="${role}">${artPanel(role)}
    <div class="auth-form"><div class="auth-card">
      ${brandLink('mobile-brand')}
      ${authTabs(role, 'login')}
      <h1>${c.t}</h1><p class="muted">${c.s}</p>
      <form class="col mt" data-submit="login" data-role="${role}" novalidate style="gap:16px">
        <div class="field"><label for="email">Email or ID</label><div class="input-wrap">${icon('user')}<input class="input" id="email" autocomplete="username" placeholder="${role === 'patient' ? 'you@example.com or HC-2026-0001' : role === 'doctor' ? 'doctor@healthcheck.com or DOC-101' : 'admin@healthcheck.com'}"></div></div>
        <div class="field"><label for="password">Password</label><div class="input-wrap">${icon('lock')}<input class="input" id="password" type="password" autocomplete="current-password" placeholder="••••••••"><button type="button" class="btn btn-ghost btn-icon btn-sm trail" data-act="toggle-pw" aria-label="Show password">${icon('eye')}</button></div></div>
        <div class="err hide" id="form-err" role="alert"></div>
        <button class="btn btn-primary btn-lg btn-block" type="submit" id="login-btn">Sign in</button>
      </form>
      <div class="demo-box mt">${icon('zap', 'lg')}<div class="grow"><b>Demo account</b><div class="muted"><code>${c.cred[0]}</code> · <code>${c.cred[1]}</code></div></div><button class="btn btn-sm" data-act="fill-cred" data-email="${c.cred[0]}" data-pw="${c.cred[1]}">Autofill</button></div>
      <p class="small muted mt" style="text-align:center">${role === 'patient' ? `New here? <a href="#/register/patient">Create an account</a>` : role === 'doctor' ? `Not registered? <a href="#/register/doctor">Apply for an account</a>` : 'Authorized personnel only.'} · <a href="#/">Back to home</a></p>
    </div></div></div>`;
  };
});
SUBMIT['login'] = form => {
  const role = form.dataset.role, id = $('#email').value.trim().toLowerCase(), pw = $('#password').value, err = $('#form-err'), btn = $('#login-btn');
  const fail = m => { err.textContent = m; err.classList.remove('hide'); form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake'); btn.disabled = false; btn.innerHTML = 'Sign in'; };
  if (!id || !pw) return fail('Please enter your email/ID and password.');
  btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Signing in…';
  setTimeout(() => {
    let u = null;
    if (role === 'admin') u = (id === ADMIN.email || id === 'admin') && pw === ADMIN.password ? ADMIN : null;
    else u = (role === 'patient' ? db.patients : db.doctors).find(x => (x.email.toLowerCase() === id || x.id.toLowerCase() === id) && x.password === pw);
    if (!u) return fail('Invalid credentials. Try the demo account below.');
    if (role === 'doctor' && u.status !== 'Verified') return fail(`Your account is ${u.status.toLowerCase()}. An admin must verify it before you can sign in.`);
    session.set(u, role); logEvent('login', `${u.fullName} signed in`, u.id); toast(`Welcome back, ${u.fullName.replace(/^Dr\.\s*/, '').split(' ')[0]}!`); go(`#/${role}/${HOME[role]}`);
  }, 650);
};

/* ---------- register ---------- */
function pwScore(p) { let s = 0; if (p.length >= 8) s++; if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++; if (/\d/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p)) s++; return s; }
INPUT['pw-strength'] = el => { const s = pwScore(el.value), cols = ['var(--line-2)', 'var(--danger)', 'var(--warn)', 'var(--info)', 'var(--ok)']; $$('#strength i').forEach((b, i) => b.style.background = i < s ? cols[s] : 'var(--line-2)'); $('#strength-t').textContent = el.value ? ['Too weak', 'Weak', 'Okay', 'Good', 'Strong'][s] : ''; };
V['register/patient'] = () => `<div class="auth" data-auth="patient">${artPanel('patient')}
  <div class="auth-form" style="align-items:start"><div class="auth-card" style="width:min(560px,100%)">
    ${brandLink('mobile-brand')}${authTabs('patient', 'register')}
    <h1>Create your account</h1><p class="muted">Get a permanent Patient ID and start your digital health record.</p>
    <form class="form-grid mt" data-submit="register-patient" novalidate>
      <div class="field full"><label for="r-name">Full name *</label><input class="input" id="r-name" placeholder="Jane Appleseed"></div>
      <div class="field"><label for="r-dob">Date of birth *</label><input class="input" id="r-dob" type="date" max="${todayStr()}"></div>
      <div class="field"><label for="r-gender">Gender *</label><select class="select" id="r-gender"><option>Female</option><option>Male</option><option>Other</option></select></div>
      <div class="field"><label for="r-mobile">Mobile *</label><input class="input" id="r-mobile" placeholder="+1 555-0100" inputmode="tel"></div>
      <div class="field"><label for="r-blood">Blood group</label><select class="select" id="r-blood">${['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(b => `<option>${b}</option>`).join('')}</select></div>
      <div class="field full"><label for="r-email">Email *</label><input class="input" id="r-email" type="email" placeholder="you@example.com" autocomplete="email"></div>
      <div class="field full"><label for="r-address">Address</label><input class="input" id="r-address" placeholder="Street, City"></div>
      <div class="field full"><label for="r-emerg">Emergency contact</label><input class="input" id="r-emerg" placeholder="Name (+1 555-0101)"></div>
      <div class="field full"><label for="r-pw">Password *</label><div class="input-wrap">${icon('lock')}<input class="input" id="r-pw" type="password" data-input="pw-strength" autocomplete="new-password" placeholder="At least 8 characters"><button type="button" class="btn btn-ghost btn-icon btn-sm trail" data-act="toggle-pw" aria-label="Show password">${icon('eye')}</button></div><div class="strength" id="strength"><i></i><i></i><i></i><i></i></div><div class="hint" id="strength-t"></div></div>
      <div class="err full hide" id="form-err" role="alert"></div>
      <button class="btn btn-primary btn-lg full" type="submit" id="login-btn">Create account & get my ID</button>
    </form>
    <p class="small muted mt" style="text-align:center">Already registered? <a href="#/login/patient">Sign in</a></p>
  </div></div></div>`;
SUBMIT['register-patient'] = form => {
  const v = id => $('#' + id).value.trim(), err = $('#form-err');
  const fail = (m, f) => { err.textContent = m; err.classList.remove('hide'); form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake'); f && $('#' + f).focus(); };
  if (!v('r-name')) return fail('Please enter your full name.', 'r-name');
  if (!v('r-dob')) return fail('Please enter your date of birth.', 'r-dob');
  if (!v('r-mobile')) return fail('Please enter a mobile number.', 'r-mobile');
  if (!/^\S+@\S+\.\S+$/.test(v('r-email'))) return fail('Please enter a valid email address.', 'r-email');
  if (db.patients.some(p => p.email.toLowerCase() === v('r-email').toLowerCase())) return fail('An account with this email already exists.', 'r-email');
  if (pwScore($('#r-pw').value) < 2) return fail('Choose a stronger password (8+ characters with letters and numbers).', 'r-pw');
  const p = { id: nextPatientId(), fullName: v('r-name'), dob: v('r-dob'), gender: v('r-gender'), mobile: v('r-mobile'), email: v('r-email'), address: v('r-address'), bloodGroup: v('r-blood'), emergencyContact: v('r-emerg'), password: $('#r-pw').value, joined: todayStr(),
    medicalHistory: { pastDiseases: 'None reported', surgeries: 'None', allergies: 'None known', currentMeds: 'None', familyHistory: 'None reported', chronic: 'None' }, lifestyle: { smoking: 'Non-smoker', alcohol: 'None', sleep: '7-8 hours/night', activity: 'Moderate', diet: 'Balanced' }, vitals: [] };
  db.patients.push(p); saveDB(); logEvent('signup', `New patient registered: ${p.fullName} (${p.id})`, p.id); notify('ADMIN', `New patient registered: ${p.fullName} (${p.id})`, 'info');
  openModal(`<div class="m-b" style="text-align:center;padding-top:32px">
    <div class="idcard" style="text-align:left"><div class="row between"><div><div class="k">Health-Check ID</div><div class="pid">${p.id}</div></div>${qrArt(p.id)}</div><div class="row between mt"><div><div class="k">Patient</div><div class="v">${esc(p.fullName)}</div></div><div><div class="k">Blood</div><div class="v">${p.bloodGroup}</div></div></div></div>
    <h2 class="mt">You’re all set, ${esc(p.fullName.split(' ')[0])}!</h2><p class="muted">Your permanent Patient ID is <b class="mono">${p.id}</b>. Keep it handy — doctors use it to open your record.</p>
    <button class="btn btn-primary btn-lg btn-block mt" data-act="finish-register" data-id="${p.id}">Go to my dashboard ${icon('arrow', 'sm')}</button></div>`);
};
ACT['finish-register'] = el => { const p = getPatient(el.dataset.id); session.set(p, 'patient'); closeModal(); go('#/patient/dashboard'); };

V['register/doctor'] = () => `<div class="auth" data-auth="doctor">${artPanel('doctor')}
  <div class="auth-form" style="align-items:start"><div class="auth-card" style="width:min(560px,100%)">
    ${brandLink('mobile-brand')}${authTabs('doctor', 'register')}
    <h1>Apply as a doctor</h1><p class="muted">Accounts are reviewed and verified by an administrator before first sign-in.</p>
    <form class="form-grid mt" data-submit="register-doctor" novalidate>
      <div class="field full"><label for="d-name">Full name *</label><input class="input" id="d-name" placeholder="Dr. Jane Appleseed"></div>
      <div class="field"><label for="d-spec">Specialization *</label><select class="select" id="d-spec">${['General Medicine', 'Cardiology', 'Pulmonology', 'Endocrinology', 'Neurology', 'Dermatology', 'Pediatrics', 'Orthopedics', 'Psychiatry'].map(s => `<option>${s}</option>`).join('')}</select></div>
      <div class="field"><label for="d-reg">Registration no. *</label><input class="input" id="d-reg" placeholder="MED-00000"></div>
      <div class="field"><label for="d-qual">Qualifications</label><input class="input" id="d-qual" placeholder="MBBS, MD"></div>
      <div class="field"><label for="d-exp">Experience</label><input class="input" id="d-exp" placeholder="8 Years"></div>
      <div class="field full"><label for="d-hosp">Hospital / clinic</label><input class="input" id="d-hosp" placeholder="City Medical Center"></div>
      <div class="field"><label for="d-email">Email *</label><input class="input" id="d-email" type="email" autocomplete="email"></div>
      <div class="field"><label for="d-pw">Password *</label><input class="input" id="d-pw" type="password" autocomplete="new-password" placeholder="8+ characters"></div>
      <div class="err full hide" id="form-err" role="alert"></div>
      <button class="btn btn-primary btn-lg full" type="submit">Submit for verification</button>
    </form>
    <p class="small muted mt" style="text-align:center">Already verified? <a href="#/login/doctor">Sign in</a></p>
  </div></div></div>`;
SUBMIT['register-doctor'] = form => {
  const v = id => $('#' + id).value.trim(), err = $('#form-err');
  const fail = m => { err.textContent = m; err.classList.remove('hide'); form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake'); };
  if (!v('d-name') || !v('d-reg')) return fail('Name and registration number are required.');
  if (!/^\S+@\S+\.\S+$/.test(v('d-email'))) return fail('Please enter a valid email address.');
  if (db.doctors.some(d => d.email.toLowerCase() === v('d-email').toLowerCase())) return fail('A doctor with this email already exists.');
  if ($('#d-pw').value.length < 8) return fail('Password must be at least 8 characters.');
  const d = { id: 'DOC-' + (101 + db.doctors.length), fullName: v('d-name').startsWith('Dr') ? v('d-name') : 'Dr. ' + v('d-name'), regNumber: v('d-reg'), specialization: v('d-spec'), qualifications: v('d-qual') || '—', experience: v('d-exp') || '—', hospital: v('d-hosp') || '—', email: v('d-email'), mobile: '', password: $('#d-pw').value, status: 'Pending', rating: 0, joined: todayStr() };
  db.doctors.push(d); saveDB(); notify('ADMIN', `${d.fullName} applied for doctor verification.`, 'alert'); logEvent('signup', `Doctor application: ${d.fullName}`, d.id);
  openModal(`<div class="m-b" style="text-align:center;padding-top:32px"><div class="avatar" style="--s:64px;background:var(--ok);margin:0 auto 14px">${icon('check', 'xl')}</div><h2>Application submitted</h2><p class="muted mt-s">An administrator will verify your registration number. Once approved you can sign in with <b>${esc(d.email)}</b>.</p><p class="small muted mt">Tip for the demo: sign in as Admin → Doctors → Approve.</p><a href="#/" class="btn btn-primary btn-block mt">Back to home</a></div>`);
};
