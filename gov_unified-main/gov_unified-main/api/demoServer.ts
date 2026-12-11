/**
 * Demo mode (VITE_DEMO=1 only): answers the app's API calls inside the browser so the whole app can be
 * previewed without a server. Never included in the real build.
 */
const K = 'UNIFIED_DEMO_DB_V1-v2';
const now = () => new Date().toISOString();
const ago = (m: number) => new Date(Date.now() - m * 60000).toISOString();

type DB = { users: any[]; issues: any[]; sos: any[]; contacts: any[]; nid: number };
const seed = (): DB => ({
  nid: 100,
  users: [{ id: 1, full_name: 'Control Room Officer', mobile_number: '9999988888', aadhar_number: '000000000000', email: 'official@tn.gov.in', password: 'demo1234', role: 'ADMIN', state: 'Tamil Nadu', district: 'Chennai' },
    { id: 2, full_name: 'Thiru. Public Works Minister', mobile_number: 'gov-2', aadhar_number: 'G2', email: 'minister@tn.gov.in', password: 'demo1234', role: 'MINISTER', designation: 'Minister, Public Works', department: 'public-works', govLevel: 'STATE', state: 'Tamil Nadu', district: 'Chennai' },
    { id: 3, full_name: 'Thiru. Mylapore MLA', mobile_number: 'gov-3', aadhar_number: 'G3', email: 'mla@tn.gov.in', password: 'demo1234', role: 'MLA', designation: 'MLA, Mylapore', constituency: 'Mylapore', govLevel: 'TALUK', state: 'Tamil Nadu', district: 'Chennai' },
    { id: 4, full_name: 'Adyar VAO', mobile_number: 'gov-4', aadhar_number: 'G4', email: 'vao@tn.gov.in', password: 'demo1234', role: 'OFFICER', designation: 'Village Administrative Officer', department: 'public-works', govLevel: 'VILLAGE', village: 'Adyar', state: 'Tamil Nadu', district: 'Chennai' },
    { id: 6, full_name: 'Demo Citizen', mobile_number: '9876543210', aadhar_number: '123412341234', email: '9876543210@unified.user', password: 'demo1234', role: 'USER', state: 'Tamil Nadu', district: 'Chennai' },
    { id: 5, full_name: 'District Water Officer', mobile_number: 'gov-5', aadhar_number: 'G5', email: 'water@tn.gov.in', password: 'demo1234', role: 'OFFICER', designation: 'District Water Officer', department: 'water', govLevel: 'DISTRICT', state: 'Tamil Nadu', district: 'Chennai' },
  ],
  contacts: [{ id: 1, name: 'Amma', phone: '9876500001', relation: 'Mother' }],
  sos: [],
  issues: [
    { id: 1, title: 'Pothole on Anna Salai', category: 'Roads', department: 'public-works', district: 'Chennai', village: 'Adyar', constituency: 'Mylapore', description: 'Large pothole near the signal.', location: 'Anna Salai, Chennai', latitude: 13.0604, longitude: 80.2496, status: 'IN_PROGRESS', priority: 'HIGH', createdAt: ago(300), user: { full_name: 'Demo Citizen', mobile_number: '9876543210' }, updates: [{ createdAt: ago(300), message: 'Complaint received. It is now with the minister, MLA and officers responsible for it.', by: 'System' }, { createdAt: ago(120), message: 'Assigned to Roads dept', by: 'Control Room' }], userId: 6 },
    { id: 2, title: 'Streetlight not working', category: 'Streetlight', department: 'electricity', district: 'Chennai', village: 'Adyar', constituency: 'Mylapore', description: 'Dark lane for 3 days.', location: 'Adyar, Chennai', latitude: 13.0067, longitude: 80.2574, status: 'SUBMITTED', priority: 'MEDIUM', createdAt: ago(90), user: { full_name: 'Meena S', mobile_number: '9000000012' }, updates: [{ createdAt: ago(90), message: 'Complaint submitted', by: 'Citizen' }], userId: 0 },
    { id: 3, title: 'Water leak', category: 'Water', department: 'water', district: 'Chennai', village: 'T Nagar', constituency: 'Thiyagarayanagar', description: 'Pipe burst on the main road.', location: 'T Nagar, Chennai', latitude: 13.0418, longitude: 80.2341, status: 'RESOLVED', priority: 'HIGH', createdAt: ago(2000), user: { full_name: 'Ravi K', mobile_number: '9000000013' }, updates: [{ createdAt: ago(2000), message: 'Complaint submitted', by: 'Citizen' }, { createdAt: ago(1500), message: 'Pipe repaired', by: 'TWAD Board' }], userId: 0 },
  ],
});
const load = (): DB => { try { const d = JSON.parse(localStorage.getItem(K) || ''); if (d?.users) return d; } catch { /* first run */ } return seed(); };
const save = (d: DB) => { try { localStorage.setItem(K, JSON.stringify(d)); } catch { /* ignore */ } };
const json = (data: any, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
const pub = (u: any) => { const { password, ...r } = u; const a = String(r.aadhar_number || ''); return { ...r, aadhar_number: a.length > 4 ? 'X'.repeat(a.length - 4) + a.slice(-4) : a }; };
const GOV = ['ADMIN', 'MINISTER', 'MLA', 'OFFICER'];
const eq = (a?: string, b?: string) => !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();
/** Same desk rules as the real backend (utils/routing.ts): minister = department, MLA = constituency, officer = department + area. */
const onDesk = (u: any, i: any): boolean => {
  if (u.role === 'ADMIN') return true;
  if (u.role === 'MINISTER') return !!u.department && i.department === u.department;
  if (u.role === 'MLA') return eq(u.constituency, i.constituency) || (!i.constituency && eq(u.district, i.district));
  if (u.role === 'OFFICER') {
    if (!u.department || i.department !== u.department) return false;
    if (u.govLevel === 'STATE') return true;
    if (u.govLevel === 'VILLAGE') return eq(u.village, i.village);
    if (u.govLevel === 'TALUK') return eq(u.taluk, i.taluk);
    return eq(u.district, i.district);
  }
  return false;
};
const deptOf = (text: string) => /public.?works|pothole|road/i.test(text) ? 'public-works' : /sanit|garbage|waste|drain/i.test(text) ? 'sanitation' : /light|electric/i.test(text) ? 'electricity' : /water|leak|pipe/i.test(text) ? 'water' : /bus|transport/i.test(text) ? 'transport' : 'general';
const tokenFor = (u: any) => `demo.${u.id}`;

export function installDemoServer() {
  const real = window.fetch.bind(window);
  window.fetch = async (input: any, init: any = {}) => {
    const url = typeof input === 'string' ? input : input.url;
    const m = url.match(/\/api(\/[^?]*)(\?.*)?$/);
    if (!m || !/demo\.local/.test(url)) return real(input, init);
    const path = m[1]; const method = (init.method || 'GET').toUpperCase();
    const db = load();
    const auth = (init.headers?.Authorization || '').replace('Bearer demo.', '');
    const me = db.users.find(u => String(u.id) === auth);
    const isForm = init.body instanceof FormData;
    const body: any = isForm ? Object.fromEntries((init.body as FormData).entries()) : init.body ? JSON.parse(init.body) : {};
    await new Promise(r => setTimeout(r, 120));

    if (path === '/users/login' && method === 'POST') {
      const u = db.users.find(x => (x.mobile_number === body.identifier || x.email === body.identifier) && x.password === body.password);
      return u ? json({ message: 'Logged in', token: tokenFor(u), user: pub(u) }) : json({ message: 'Invalid credentials' }, 400);
    }
    if (path === '/users' && method === 'POST') {
      if (db.users.some(x => x.mobile_number === body.mobile_number)) return json({ message: 'Mobile number already registered' }, 409);
      const u = { id: db.nid++, ...body, role: 'USER' }; db.users.push(u); save(db); return json({ user: pub(u) }, 201);
    }
    if (!me) return json({ message: 'Unauthorized' }, 401);
    const admin = GOV.includes(me.role);
    if (path === '/users/officials') {
      if (me.role !== 'ADMIN') return json({ message: 'Admin only' }, 403);
      if (method === 'GET') return json({ data: db.users.filter(u => ['MINISTER', 'MLA', 'OFFICER'].includes(u.role)).map(pub) });
      if (method === 'POST') {
        if (!['MINISTER', 'MLA', 'OFFICER'].includes(body.role)) return json({ error: 'role must be MINISTER, MLA or OFFICER' }, 400);
        if (!body.full_name || !body.email || !body.password) return json({ error: 'name, email and password are required' }, 400);
        if (String(body.password).length < 8) return json({ error: 'Password must be at least 8 characters' }, 400);
        if (db.users.some(u => u.email === String(body.email).toLowerCase())) return json({ error: 'That email already has an account' }, 409);
        const u = { id: db.nid++, ...body, email: String(body.email).toLowerCase(), mobile_number: `gov-${db.nid}`, aadhar_number: `G${db.nid}`, state: 'Tamil Nadu', govLevel: body.role === 'MINISTER' ? 'STATE' : body.role === 'MLA' ? 'TALUK' : body.govLevel };
        db.users.push(u); save(db); return json(pub(u), 201);
      }
    }
    if (path === '/users/me') return json({ user: pub(me) });
    if (path === '/users/profile' && method === 'PATCH') { Object.assign(me, body); save(db); return json({ user: pub(me) }); }

    if (path === '/issues' && method === 'GET') return admin ? json({ data: db.issues.filter(i => onDesk(me, i)) }) : json({ message: 'Government account required.' }, 403);
    if (path === '/issues/board') return json({ data: db.issues.filter(i => i.status !== 'REJECTED').map(i => ({ id: i.id, title: i.title, category: i.category, description: i.description, location: i.location, status: i.status, photo: i.photo, latitude: i.latitude, longitude: i.longitude, district: null, createdAt: i.createdAt, upvotes: (i.upvoters || []).length, upvoted: (i.upvoters || []).includes(me.id), mine: i.userId === me.id })) });
    let um = path.match(/^\/issues\/(\d+)\/upvote$/);
    if (um && method === 'POST') {
      const i = db.issues.find(x => x.id === +um![1]); if (!i) return json({ message: 'Not found' }, 404);
      i.upvoters = i.upvoters || []; const k = i.upvoters.indexOf(me.id);
      if (k >= 0) i.upvoters.splice(k, 1); else i.upvoters.push(me.id);
      save(db); return json({ upvoted: k < 0, upvotes: i.upvoters.length });
    }
    if (path === '/issues/mine') return json({ data: db.issues.filter(i => i.userId === me.id) });
    if (path === '/issues' && method === 'POST') {
      const i = { id: db.nid++, title: body.title, category: body.category, description: body.description, location: body.location, latitude: parseFloat(body.latitude) || 13.0827, longitude: parseFloat(body.longitude) || 80.2707, status: 'SUBMITTED', priority: body.priority || 'MEDIUM', createdAt: now(), userId: me.id, department: deptOf(`${body.category} ${body.title}`), district: me.district || 'Chennai', village: body.village || null, constituency: body.constituency || null, user: { full_name: me.full_name, mobile_number: me.mobile_number }, updates: [{ createdAt: now(), message: 'Complaint received. It is now with the minister, MLA and officers responsible for it.', by: 'System' }] };
      db.issues.unshift(i); save(db); return json(i, 201);
    }
    const rm = path.match(/^\/issues\/(\d+)\/remark$/);
    if (rm && method === 'POST') {
      const i = db.issues.find(x => x.id === +rm[1]); if (!i) return json({ message: 'Not found' }, 404);
      if (!admin || !onDesk(me, i)) return json({ error: 'This complaint is not on your desk' }, 403);
      i.updates.push({ createdAt: now(), message: String(body.message || '').slice(0, 1000), by: me.designation ? `${me.full_name} (${me.designation})` : me.full_name }); save(db); return json(i);
    }
    let mm = path.match(/^\/issues\/(\d+)\/status$/);
    if (mm && method === 'PATCH') {
      if (!admin) return json({ message: 'Government account required.' }, 403);
      if (me.role === 'MINISTER') return json({ error: 'Ministers can track and add remarks, but only the MLA or the responsible officer can change a complaint.' }, 403);
      const i = db.issues.find(x => x.id === +mm![1]); if (!i) return json({ message: 'Not found' }, 404);
      if (!onDesk(me, i)) return json({ error: 'This complaint is not on your desk' }, 403);
      if (body.status) i.status = body.status;
      if (body.priority) i.priority = body.priority;
      i.updates.push({ createdAt: now(), message: body.message || `Status changed to ${body.status}`, by: me.designation ? `${me.full_name} (${me.designation})` : me.full_name, status: body.status }); save(db); return json(i);
    }

    if (path === '/sos/start' && method === 'POST') {
      let a = db.sos.find(s => s.userId === me.id && s.status !== 'COMPLETED');
      const loc = { latitude: +body.latitude, longitude: +body.longitude, timestamp: now() };
      if (a) { a.locations.unshift(loc); save(db); return json(a, 200); }
      a = { id: db.nid++, userId: me.id, status: 'ACTIVE', createdAt: now(), user: { full_name: me.full_name, mobile_number: me.mobile_number }, locations: [loc] };
      db.sos.push(a); save(db); return json(a, 201);
    }
    if (path === '/sos/update-location' && method === 'PATCH') {
      const a = db.sos.find(s => s.userId === me.id && s.status !== 'COMPLETED'); if (!a) return json({ message: 'Ended' }, 409);
      a.locations.unshift({ latitude: +body.latitude, longitude: +body.longitude, timestamp: now() }); save(db); return json(a);
    }
    if (path === '/sos/complete' && method === 'POST') { const a = db.sos.find(s => s.id === +body.sosAlertId); if (a) a.status = 'COMPLETED'; save(db); return json({ ok: true }); }
    if (path === '/sos/upload-video') return json({ ok: true });
    if (path === '/sos/active') return admin ? json(db.sos.filter(s => s.status !== 'COMPLETED')) : json({ message: 'Forbidden' }, 403);
    mm = path.match(/^\/sos\/(\d+)\/acknowledge$/);
    if (mm) { const a = db.sos.find(s => s.id === +mm![1]); if (a) a.status = 'ACKNOWLEDGED'; save(db); return json(a); }

    if (path === '/emergency-contacts' && method === 'GET') return json(db.contacts);
    if (path === '/emergency-contacts' && method === 'POST') { const c = { id: db.nid++, ...body }; db.contacts.push(c); save(db); return json(c, 201); }
    mm = path.match(/^\/emergency-contacts\/(\d+)$/);
    if (mm && method === 'DELETE') { db.contacts = db.contacts.filter(c => c.id !== +mm![1]); save(db); return json({ ok: true }); }
    if (path === '/service-requests/my') return json({ data: [] });
    if (path === '/events' || path === '/volunteers/drives') return json({ data: [] });
    return json({ data: [], message: 'ok' });
  };
}
