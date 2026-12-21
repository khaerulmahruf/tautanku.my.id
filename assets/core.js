/* tautanku · lapisan data (Firebase atau mode demo) */
const CFG = window.TK_CONFIG || {};
const FB_VER = '10.12.2';
export const RESERVED = ['alat','twibbon','og','t','admin','masuk','daftar','login','logout','dashboard','assets','api','app','www','mail','help','bantuan','tentang','ketentuan','privasi','syarat','kontak','404','index','tautanku','binauf','bin-auf','root','support','official','settings','pengaturan','u','p','link','links'];
export const NAME_RE = /^[a-z0-9][a-z0-9._-]{2,29}$/;

export function rid() { const a = 'abcdefghijkmnpqrstuvwxyz23456789'; let s = ''; const r = crypto.getRandomValues(new Uint8Array(8)); r.forEach(x => s += a[x % a.length]); return s; }

export function validUsername(n) {
  n = String(n || '').toLowerCase();
  if (!NAME_RE.test(n)) return 'Gunakan 3–30 karakter: huruf kecil, angka, titik, garis bawah, atau strip. Awali dengan huruf/angka.';
  if (RESERVED.includes(n)) return 'Nama ini dipakai sistem. Pilih nama lain.';
  return '';
}

export function blankProfile(uid, username, name) {
  return {
    uid, username, disabled: false, disabledReason: '',
    title: name || username, bio: '',
    avatar: { type: 'initial', icon: 'pin', text: (name || username).slice(0, 2).toUpperCase(), bg: '#1B2440', fg: '#FF8A2B', url: '' },
    theme: 'auto', accent: '#FF8A2B', style: { font: 'grotesk', bg: 'grain', radius: 'round' },
    terminal: true,
    socials: { instagram: '', tiktok: '', youtube: '', whatsapp: '', email: '', website: '' },
    cta: { label: '', url: '' },
    disclosure: 'Sebagian tautan di bagian Rekomendasi adalah tautan afiliasi. Saya bisa mendapat komisi kecil tanpa biaya tambahan untuk Anda.',
    links: [], events: [],
    createdAt: Date.now(), updatedAt: Date.now()
  };
}

/* hash kata sandi admin: SHA-256 dari "tautanku-admin:" + kata sandi (hex) */
export async function adminHash(pw) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('tautanku-admin:' + String(pw)));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
export const ADMIN_SESSION_HOURS = 12;
export const REPORT_REASONS = [['penipuan', 'Penipuan / phishing'], ['judi', 'Judi online'], ['pornografi', 'Pornografi / konten seksual'], ['kebencian', 'Ujaran kebencian / kekerasan'], ['hak-cipta', 'Pelanggaran hak cipta / merek'], ['spam', 'Spam / tautan berbahaya'], ['lainnya', 'Lainnya']];
export function clickKey(label) { return 'k_' + String(label || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40); }
export function dayKey(d) { d = d || new Date(); return 'd' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); }

/* ---------------- adaptor DEMO (localStorage) ---------------- */
function demoAdapter() {
  const KEY = 'tk_demo_db', SKEY = 'tk_demo_session';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { auth: {}, users: {}, profiles: {}, admins: {} }; } catch (e) { return { auth: {}, users: {}, profiles: {}, admins: {} }; } };
  const save = db => localStorage.setItem(KEY, JSON.stringify(db));
  let listeners = [];
  const sessionUser = () => { const db = load(); const uid = localStorage.getItem(SKEY); const a = uid && db.auth[uid]; return a ? { uid, email: a.email, name: a.name, provider: a.provider, verified: true } : null; };
  const emit = () => { const u = sessionUser(); listeners.forEach(f => f(u)); };
  const uidOf = s => 'demo_' + btoa(unescape(encodeURIComponent(s))).replace(/[^a-z0-9]/gi, '').slice(0, 20);
  const delay = v => new Promise(r => setTimeout(() => r(v), 180));
  const err = (code, msg) => Object.assign(new Error(msg), { code });
  function loginAs(uid, rec) {
    const db = load(); db.auth[uid] = db.auth[uid] || rec;
    if (!Object.keys(db.admins).length) db.admins[uid] = true; // akun pertama = admin (khusus demo)
    save(db); localStorage.setItem(SKEY, uid); emit();
  }
  return {
    mode: 'demo',
    onAuth(cb) { listeners.push(cb); setTimeout(() => cb(sessionUser()), 0); return () => { listeners = listeners.filter(f => f !== cb); }; },
    currentUser: sessionUser,
    async signInGoogle() {
      const email = 'pengguna.google@contoh.com';
      loginAs(uidOf(email), { email, name: 'Pengguna Google (demo)', provider: 'google', pw: null });
      return delay(sessionUser());
    },
    async signUpEmail(email, pw, name) {
      email = String(email).trim().toLowerCase(); const db = load(); const uid = uidOf(email);
      if (db.auth[uid]) throw err('auth/email-already-in-use', 'Email ini sudah terdaftar. Silakan masuk.');
      if (String(pw).length < 6) throw err('auth/weak-password', 'Kata sandi minimal 6 karakter.');
      loginAs(uid, { email, name: name || email.split('@')[0], provider: 'password', pw: String(pw) });
      return delay(sessionUser());
    },
    async signInEmail(email, pw) {
      email = String(email).trim().toLowerCase(); const db = load(); const uid = uidOf(email); const a = db.auth[uid];
      if (!a || a.pw !== String(pw)) throw err('auth/invalid-credential', 'Email atau kata sandi salah.');
      localStorage.setItem(SKEY, uid); emit(); return delay(sessionUser());
    },
    async resetPassword() { return delay(true); },
    async signOut() { localStorage.removeItem(SKEY); emit(); },
    async getAccount(uid) { return delay(load().users[uid] || null); },
    async isFree(name) { return delay(!load().profiles[name]); },
    async claim(uid, name, display) {
      const db = load();
      if (db.site && db.site.signupOpen === false) throw err('closed', 'Pendaftaran halaman baru sedang ditutup sementara.');
      if (db.users[uid]) throw err('exists', 'Akun ini sudah punya username.');
      if (db.profiles[name]) throw err('taken', 'Username sudah dipakai.');
      db.users[uid] = { username: name, email: (db.auth[uid] || {}).email || '', createdAt: Date.now() };
      db.profiles[name] = blankProfile(uid, name, display);
      save(db); return delay(db.profiles[name]);
    },
    async getProfile(name, viewerUid) {
      const p = load().profiles[name]; if (!p) return delay(null);
      const db = load();
      if (p.disabled && p.uid !== viewerUid && !db.admins[viewerUid]) return delay(null);
      return delay(p);
    },
    async saveProfile(name, data) {
      const db = load(); const cur = db.profiles[name]; const u = sessionUser();
      if (!cur || !u || (cur.uid !== u.uid && !db.admins[u.uid])) throw err('permission-denied', 'Tidak punya izin.');
      const next = Object.assign({}, data, { uid: cur.uid, username: name, disabled: cur.disabled, disabledReason: cur.disabledReason, updatedAt: Date.now() });
      db.profiles[name] = next; save(db); return delay(next);
    },
    async deleteMine(uid, name) { const db = load(); if (db.twibbons) Object.keys(db.twibbons).forEach(k => { if (db.twibbons[k].uid === uid) delete db.twibbons[k]; }); delete db.profiles[name]; delete db.users[uid]; delete db.auth[uid]; delete db.admins[uid]; save(db); localStorage.removeItem(SKEY); emit(); return delay(true); },
    async isAdmin(uid) { return delay(!!load().admins[uid]); },
    async adminList() { const db = load(); const su = sessionUser(); if (!su || !(db.adminSessions && db.adminSessions[su.uid] > Date.now())) throw err('permission-denied', 'Panel admin terkunci.'); return delay(Object.values(db.profiles).map(p => Object.assign({ email: (db.users[p.uid] || {}).email || '' }, p))); },
    async adminSetDisabled(name, on, reason) { const db = load(); { const su = sessionUser(); if (!su || !(db.adminSessions && db.adminSessions[su.uid] > Date.now())) throw err('permission-denied', 'Panel admin terkunci.'); } const p = db.profiles[name]; if (!p) return; p.disabled = !!on; p.disabledReason = on ? (reason || '') : ''; p.updatedAt = Date.now(); save(db); return delay(p); },
    async adminDelete(name) { const db = load(); { const su = sessionUser(); if (!su || !(db.adminSessions && db.adminSessions[su.uid] > Date.now())) throw err('permission-denied', 'Panel admin terkunci.'); } const p = db.profiles[name]; if (!p) return; delete db.profiles[name]; delete db.users[p.uid]; if (db.twibbons) Object.keys(db.twibbons).forEach(k => { if (db.twibbons[k].uid === p.uid) delete db.twibbons[k]; }); save(db); return delay(true); },
    async getSite() { return delay(Object.assign({ signupOpen: true, announce: '', announceOn: false }, load().site || {})); },
    async listTwibbons(username) { return delay(Object.values(load().twibbons || {}).filter(t => t.username === username).sort((a, b) => b.createdAt - a.createdAt)); },
    async getTwibbon(id) { return delay((load().twibbons || {})[id] || null); },
    async listPopularTwibbons(n) { return delay(Object.values(load().twibbons || {}).filter(t => !t.hidden && t.showcase !== false).sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (b.uses || 0) - (a.uses || 0)).slice(0, n || 6)); },
    async createTwibbon(uid, username, d) { const db = load(); db.twibbons = db.twibbons || {}; const id = rid(); db.twibbons[id] = Object.assign({ id, uid, username, title: '', caption: '', frame: '', w: 1080, h: 1080, hidden: false, uses: 0, createdAt: Date.now() }, d, { id, uid, username, uses: 0 }); save(db); return delay(id); },
    async updateTwibbon(id, d) { const db = load(); const t = (db.twibbons || {})[id]; if (!t) throw err('nf', 'Twibbon tidak ditemukan.'); Object.assign(t, d, { id: t.id, uid: t.uid, username: t.username, uses: t.uses, updatedAt: Date.now() }); save(db); return delay(t); },
    async deleteTwibbon(id) { const db = load(); if (db.twibbons) delete db.twibbons[id]; save(db); return delay(true); },
    async useTwibbon(id) { const db = load(); const t = (db.twibbons || {})[id]; if (t) { t.uses = (t.uses || 0) + 1; save(db); } return true; },
    async adminListTwibbons() { const db = load(); const su = sessionUser(); if (!su || !(db.adminSessions && db.adminSessions[su.uid] > Date.now())) throw err('permission-denied', 'Panel admin terkunci.'); return delay(Object.values(db.twibbons || {})); },
    async trackView(name, uid) { const db = load(); db.stats = db.stats || {}; const st = db.stats[name] = db.stats[name] || { uid, views: 0, days: {}, clicks: {} }; st.views++; const k = dayKey(); st.days[k] = (st.days[k] || 0) + 1; save(db); return true; },
    async trackClick(name, uid, key) { const db = load(); db.stats = db.stats || {}; const st = db.stats[name] = db.stats[name] || { uid, views: 0, days: {}, clicks: {} }; st.clicks[key] = (st.clicks[key] || 0) + 1; save(db); return true; },
    async getStats(name) { return delay((load().stats || {})[name] || null); },
    async adminListStats() { const db = load(); const su = sessionUser(); if (!su || !(db.adminSessions && db.adminSessions[su.uid] > Date.now())) throw err('permission-denied', 'Panel admin terkunci.'); return delay(Object.entries(db.stats || {}).map(([k, v]) => Object.assign({ name: k }, v))); },
    async report(d) { const db = load(); db.reports = db.reports || {}; const id = rid(); db.reports[id] = Object.assign({ id, status: 'baru', createdAt: Date.now() }, d); save(db); return delay(true); },
    async adminListReports() { const db = load(); const su = sessionUser(); if (!su || !(db.adminSessions && db.adminSessions[su.uid] > Date.now())) throw err('permission-denied', 'Panel admin terkunci.'); return delay(Object.values(db.reports || {})); },
    async adminSetReport(id, status) { const db = load(); if (db.reports && db.reports[id]) db.reports[id].status = status; save(db); return delay(true); },
    async adminDeleteReport(id) { const db = load(); if (db.reports) delete db.reports[id]; save(db); return delay(true); },
    async adminListAdmins() { const db = load(); return delay(Object.keys(db.admins).map(uid => Object.assign({ uid, email: (db.auth[uid] || {}).email || '', username: (db.users[uid] || {}).username || '' }, typeof db.admins[uid] === 'object' ? db.admins[uid] : {}))); },
    async adminAddAdmin(uid, label) { const db = load(); const su = sessionUser(); if (!su || !(db.adminSessions && db.adminSessions[su.uid] > Date.now())) throw err('permission-denied', 'Panel admin terkunci.'); db.admins[uid] = { role: 'admin', label: label || '', addedBy: su.uid, addedAt: Date.now() }; save(db); return delay(true); },
    async adminRemoveAdmin(uid) { const db = load(); const su = sessionUser(); if (su && su.uid === uid) throw err('self', 'Tidak bisa mencabut akses admin milik sendiri.'); delete db.admins[uid]; save(db); return delay(true); },
    async adminHasPassword() { return delay(!!load().adminSecret); },
    async adminSetupPassword(pw) { const db = load(); if (db.adminSecret) throw err('exists', 'Kata sandi admin sudah dibuat.'); db.adminSecret = await adminHash(pw); save(db); return true; },
    async adminUnlock(uid, pw) { const db = load(); if (!db.admins[uid]) throw err('permission-denied', 'Akun ini bukan admin.'); if (!db.adminSecret || db.adminSecret !== await adminHash(pw)) throw err('bad', 'Kata sandi admin salah.'); db.adminSessions = db.adminSessions || {}; db.adminSessions[uid] = Date.now() + ADMIN_SESSION_HOURS * 36e5; save(db); return true; },
    async adminUnlocked(uid) { const db = load(); return delay(!!(db.admins[uid] && db.adminSessions && db.adminSessions[uid] > Date.now())); },
    async adminLock(uid) { const db = load(); if (db.adminSessions) delete db.adminSessions[uid]; save(db); return true; },
    async saveSite(d) { const db = load(); { const su = sessionUser(); if (!su || !(db.adminSessions && db.adminSessions[su.uid] > Date.now())) throw err('permission-denied', 'Panel admin terkunci.'); } db.site = Object.assign({}, d, { updatedAt: Date.now() }); save(db); return delay(db.site); }
  };
}

/* ---------------- adaptor FIREBASE ---------------- */
async function firebaseAdapter(conf) {
  const base = `https://www.gstatic.com/firebasejs/${FB_VER}/`;
  const [{ initializeApp }, A, F] = await Promise.all([
    import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')
  ]);
  const app = initializeApp(conf);
  const auth = A.getAuth(app); A.useDeviceLanguage(auth);
  const db = F.getFirestore(app);
  const map = u => u ? { uid: u.uid, email: u.email, name: u.displayName || (u.email || '').split('@')[0], provider: (u.providerData[0] || {}).providerId === 'google.com' ? 'google' : 'password', verified: u.emailVerified } : null;
  const friendly = e => {
    const m = {
      'auth/email-already-in-use': 'Email ini sudah terdaftar. Silakan masuk.',
      'auth/invalid-credential': 'Email atau kata sandi salah.', 'auth/wrong-password': 'Email atau kata sandi salah.', 'auth/user-not-found': 'Email atau kata sandi salah.',
      'auth/weak-password': 'Kata sandi minimal 6 karakter.', 'auth/invalid-email': 'Format email tidak valid.',
      'auth/popup-closed-by-user': 'Jendela login ditutup sebelum selesai.', 'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.',
      'auth/unauthorized-domain': 'Domain ini belum diizinkan di Firebase (Authentication → Settings → Authorized domains).',
      'permission-denied': e.message && !/insufficient|Missing or/i.test(e.message) ? e.message : 'Tidak punya izin (panel admin mungkin terkunci). Muat ulang halaman.'
    };
    e.message = m[e.code] || e.message; return e;
  };
  const wrap = fn => async (...a) => { try { return await fn(...a); } catch (e) { throw friendly(e); } };
  const pref = name => F.doc(db, 'profiles', name), uref = uid => F.doc(db, 'users', uid);
  return {
    mode: 'firebase',
    onAuth(cb) { return A.onAuthStateChanged(auth, u => cb(map(u))); },
    currentUser: () => map(auth.currentUser),
    signInGoogle: wrap(async () => map((await A.signInWithPopup(auth, new A.GoogleAuthProvider())).user)),
    signUpEmail: wrap(async (email, pw, name) => {
      const c = await A.createUserWithEmailAndPassword(auth, email, pw);
      if (name) await A.updateProfile(c.user, { displayName: name });
      try { await A.sendEmailVerification(c.user); } catch (e) {}
      return map(c.user);
    }),
    signInEmail: wrap(async (email, pw) => map((await A.signInWithEmailAndPassword(auth, email, pw)).user)),
    resetPassword: wrap(async email => { await A.sendPasswordResetEmail(auth, email); return true; }),
    signOut: () => A.signOut(auth),
    getAccount: wrap(async uid => { const s = await F.getDoc(uref(uid)); return s.exists() ? s.data() : null; }),
    isFree: async name => { try { const s = await F.getDoc(pref(name)); return !s.exists(); } catch (e) { return false; } },
    claim: wrap(async (uid, name, display) => {
      const p = blankProfile(uid, name, display);
      const b = F.writeBatch(db);
      b.set(uref(uid), { username: name, email: (auth.currentUser || {}).email || '', createdAt: Date.now() });
      b.set(pref(name), p);
      try { await b.commit(); } catch (e) { if (e.code === 'permission-denied') { const st = await F.getDoc(F.doc(db, 'config', 'site')).catch(() => null); if (st && st.exists() && st.data().signupOpen === false) e.message = 'Pendaftaran halaman baru sedang ditutup sementara.'; else e.message = 'Username tidak bisa dipakai. Coba nama lain.'; } throw e; }
      return p;
    }),
    getProfile: async name => { try { const s = await F.getDoc(pref(name)); return s.exists() ? s.data() : null; } catch (e) { return null; } },
    saveProfile: wrap(async (name, data) => {
      const cur = (await F.getDoc(pref(name))).data();
      const next = Object.assign({}, data, { uid: cur.uid, username: name, disabled: cur.disabled, disabledReason: cur.disabledReason || '', updatedAt: Date.now() });
      await F.setDoc(pref(name), next); return next;
    }),
    deleteMine: wrap(async (uid, name) => {
      const b = F.writeBatch(db); b.delete(pref(name)); b.delete(uref(uid));
      try { const tq = await F.getDocs(F.query(F.collection(db, 'twibbons'), F.where('uid', '==', uid))); tq.forEach(d => b.delete(d.ref)); } catch (e) {}
      await b.commit();
      try { await A.deleteUser(auth.currentUser); } catch (e) { await A.signOut(auth); }
      return true;
    }),
    isAdmin: async uid => { try { return (await F.getDoc(F.doc(db, 'admins', uid))).exists(); } catch (e) { return false; } },
    adminList: wrap(async () => {
      const [ps, us] = await Promise.all([F.getDocs(F.collection(db, 'profiles')), F.getDocs(F.collection(db, 'users'))]);
      const em = {}; us.forEach(d => { em[d.id] = d.data().email || ''; });
      const out = []; ps.forEach(d => out.push(Object.assign({ email: em[d.data().uid] || '' }, d.data()))); return out;
    }),
    adminSetDisabled: wrap(async (name, on, reason) => { await F.updateDoc(pref(name), { disabled: !!on, disabledReason: on ? (reason || '') : '', updatedAt: Date.now() }); }),
    adminDelete: wrap(async name => {
      const s = await F.getDoc(pref(name)); if (!s.exists()) return;
      const b = F.writeBatch(db); b.delete(pref(name)); b.delete(uref(s.data().uid));
      try { const tq = await F.getDocs(F.query(F.collection(db, 'twibbons'), F.where('uid', '==', s.data().uid))); tq.forEach(d => b.delete(d.ref)); } catch (e) {}
      await b.commit(); return true;
    }),
    listTwibbons: async username => { try { const q = await F.getDocs(F.query(F.collection(db, 'twibbons'), F.where('username', '==', username))); const o = []; q.forEach(d => o.push(d.data())); return o.sort((a, b) => b.createdAt - a.createdAt); } catch (e) { return []; } },
    listPopularTwibbons: async n => { const o = [], seen = new Set(), add = t => { if (!t.hidden && t.showcase !== false && !seen.has(t.id)) { seen.add(t.id); o.push(t); } };
      try { const f = await F.getDocs(F.query(F.collection(db, 'twibbons'), F.where('featured', '==', true), F.limit(3))); f.forEach(d => add(d.data())); } catch (e) {}
      try { const q = await F.getDocs(F.query(F.collection(db, 'twibbons'), F.orderBy('uses', 'desc'), F.limit((n || 6) + 4))); q.forEach(d => add(d.data())); } catch (e) {}
      return o.slice(0, n || 6); },
    getTwibbon: async id => { try { const s = await F.getDoc(F.doc(db, 'twibbons', id)); return s.exists() ? s.data() : null; } catch (e) { return null; } },
    createTwibbon: wrap(async (uid, username, d) => { const id = rid(); await F.setDoc(F.doc(db, 'twibbons', id), Object.assign({ title: '', caption: '', frame: '', w: 1080, h: 1080, hidden: false }, d, { id, uid, username, uses: 0, createdAt: Date.now() })); return id; }),
    updateTwibbon: wrap(async (id, d) => { const r = F.doc(db, 'twibbons', id); const cur = (await F.getDoc(r)).data(); await F.setDoc(r, Object.assign({}, cur, d, { id: cur.id, uid: cur.uid, username: cur.username, uses: cur.uses, createdAt: cur.createdAt, updatedAt: Date.now() })); return true; }),
    deleteTwibbon: wrap(async id => { await F.deleteDoc(F.doc(db, 'twibbons', id)); return true; }),
    useTwibbon: async id => { try { await F.updateDoc(F.doc(db, 'twibbons', id), { uses: F.increment(1) }); } catch (e) {} return true; },
    adminListTwibbons: wrap(async () => { const q = await F.getDocs(F.collection(db, 'twibbons')); const o = []; q.forEach(d => o.push(d.data())); return o; }),
    trackView: async (name, uid) => { try { await F.setDoc(F.doc(db, 'stats', name), { uid, views: F.increment(1), days: { [dayKey()]: F.increment(1) } }, { merge: true }); } catch (e) {} return true; },
    trackClick: async (name, uid, key) => { try { await F.setDoc(F.doc(db, 'stats', name), { uid, clicks: { [key]: F.increment(1) } }, { merge: true }); } catch (e) {} return true; },
    getStats: async name => { try { const s = await F.getDoc(F.doc(db, 'stats', name)); return s.exists() ? s.data() : null; } catch (e) { return null; } },
    adminListStats: wrap(async () => { const q = await F.getDocs(F.collection(db, 'stats')); const o = []; q.forEach(d => o.push(Object.assign({ name: d.id }, d.data()))); return o; }),
    report: wrap(async d => { await F.addDoc(F.collection(db, 'reports'), { type: d.type, target: d.target, reason: d.reason, note: d.note || '', contact: d.contact || '', status: 'baru', createdAt: F.serverTimestamp() }); return true; }),
    adminListReports: wrap(async () => { const q = await F.getDocs(F.collection(db, 'reports')); const o = []; q.forEach(d => { const x = d.data(); o.push(Object.assign({}, x, { id: d.id, createdAt: x.createdAt && x.createdAt.toMillis ? x.createdAt.toMillis() : x.createdAt })); }); return o; }),
    adminSetReport: wrap(async (id, status) => { await F.updateDoc(F.doc(db, 'reports', id), { status }); return true; }),
    adminDeleteReport: wrap(async id => { await F.deleteDoc(F.doc(db, 'reports', id)); return true; }),
    adminListAdmins: wrap(async () => { const [a, u] = await Promise.all([F.getDocs(F.collection(db, 'admins')), F.getDocs(F.collection(db, 'users'))]); const um = {}; u.forEach(d => { um[d.id] = d.data(); }); const o = []; a.forEach(d => o.push(Object.assign({ uid: d.id, email: (um[d.id] || {}).email || '', username: (um[d.id] || {}).username || '' }, d.data()))); return o; }),
    adminAddAdmin: wrap(async (uid, label) => { await F.setDoc(F.doc(db, 'admins', uid), { role: 'admin', label: label || '', addedBy: (auth.currentUser || {}).uid || '', addedAt: Date.now() }); return true; }),
    adminRemoveAdmin: wrap(async uid => { if ((auth.currentUser || {}).uid === uid) throw Object.assign(new Error('Tidak bisa mencabut akses admin milik sendiri.'), { code: 'self' }); await F.deleteDoc(F.doc(db, 'admins', uid)); return true; }),
    adminHasPassword: async () => true,
    adminSetupPassword: async () => { throw Object.assign(new Error('Di mode online, kata sandi admin diatur lewat Firebase Console (lihat PANDUAN.md).'), { code: 'manual' }); },
    adminUnlock: wrap(async (uid, pw) => {
      const hash = await adminHash(pw);
      try { await F.setDoc(F.doc(db, 'adminSessions', uid), { hash, exp: F.Timestamp.fromMillis(Date.now() + (ADMIN_SESSION_HOURS - 1) * 36e5) }); }
      catch (e) { if (e.code === 'permission-denied') { e.message = 'Kata sandi admin salah (atau akun ini bukan admin).'; } throw e; }
      try { sessionStorage.setItem('tk_admin_until', String(Date.now() + ADMIN_SESSION_HOURS * 36e5 - 60000)); } catch (e) {}
      return true;
    }),
    adminUnlocked: async uid => {
      try { await F.getDocs(F.query(F.collection(db, 'profiles'), F.limit(1))); return true; } catch (e) { return false; }
    },
    adminLock: async uid => { try { await F.deleteDoc(F.doc(db, 'adminSessions', uid)); } catch (e) {} try { sessionStorage.removeItem('tk_admin_until'); } catch (e) {} return true; },
    getSite: async () => { try { const s = await F.getDoc(F.doc(db, 'config', 'site')); return Object.assign({ signupOpen: true, announce: '', announceOn: false }, s.exists() ? s.data() : {}); } catch (e) { return { signupOpen: true, announce: '', announceOn: false }; } },
    saveSite: wrap(async d => { await F.setDoc(F.doc(db, 'config', 'site'), Object.assign({}, d, { updatedAt: Date.now() })); return d; })
  };
}

let _tk;
export async function getTK() {
  if (_tk) return _tk;
  const conf = CFG.FIREBASE || {};
  if (conf.apiKey && conf.projectId) {
    try { _tk = await firebaseAdapter(conf); }
    catch (e) { console.error('Firebase gagal dimuat', e); _tk = demoAdapter(); _tk.loadError = true; }
  } else _tk = demoAdapter();
  return _tk;
}

/* ---------------- util umum ---------------- */
export function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
export function safeUrl(u) {
  u = String(u || '').trim(); if (!u || /^https?:\/\/?$/i.test(u)) return '';
  if (/^(https?:\/\/|mailto:|tel:)/i.test(u)) return u;
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(u)) return 'https://' + u;
  return '';
}
export function toast(msg, kind) {
  let t = document.getElementById('tk-toast');
  if (!t) { t = document.createElement('div'); t.id = 'tk-toast'; t.className = 'tk-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.dataset.k = kind || ''; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), kind === 'bad' ? 5000 : 2600);
}
export function demoBanner(tk) {
  if (tk.mode !== 'demo') return;
  const b = document.createElement('div'); b.className = 'tk-demo';
  b.innerHTML = '<b>MODE DEMO</b> · data hanya tersimpan di browser ini' + (tk.loadError ? ' (Firebase gagal dimuat)' : '');
  document.body.appendChild(b);
}
