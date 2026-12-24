/* Mutlaq Studio Absolute Wizard — Cloudflare Worker backend.
   Serves the static site (Workers Static Assets) and a small JSON API on /api/* backed by D1.
   Email + password login (PBKDF2-SHA256), server-side sessions, role checks on every read and write.
   Roles: ceo | pm | accountant | designer. Designers never receive finance records. */

const COLLECTIONS = ['people', 'brands', 'projects', 'timeEntries', 'submissions', 'invoices', 'expenses', 'transactions', 'activity', 'extensionRequests', 'leaveRequests', 'tasks'];
const ROLES = ['ceo', 'pm', 'accountant', 'designer', 'freelancer'];
const EXTERNAL = r => r === 'designer' || r === 'freelancer';
const SESSION_DAYS = 30;
const DESIGNER_PROJECT_FIELDS = ['progress', 'deliverables', 'blockers'];
// Title catalogue: what a person can pick at sign-up, and the role each title maps to. Access is granted by role, never by the label alone.
const TEAMS = {
  'Leadership': { role: 'ceo', titles: ['CEO / Studio Director', 'Managing Partner'] },
  'Client services': { role: 'pm', titles: ['Project Manager', 'Account Manager', 'Producer'] },
  'Finance': { role: 'accountant', titles: ['Accountant', 'Finance Manager'] },
  'Creative': { role: 'designer', titles: ['Graphic Designer', 'Senior Designer', 'Art Director', 'Motion Designer', 'Copywriter', 'Illustrator'] },
  'Freelance': { role: 'freelancer', titles: ['Freelance Designer', 'Freelance Motion Designer', 'Freelance Copywriter', 'Freelance Illustrator', 'Freelance Photographer'] }
};
const roleForTitle = (team, title) => { const tm = TEAMS[team]; return tm && tm.titles.includes(title) ? tm.role : null; };
const DEFAULT_RATE = { ceo: 420, pm: 260, accountant: 210, designer: 190, freelancer: 220 };
const COLORS = ['#345CFF', '#E6009D', '#5F8A00', '#B45309', '#0E7490', '#7C3AED', '#BE123C'];

const FX_URL = 'https://open.er-api.com/v6/latest/USD'; // free, no key, updated daily
async function ensureFx(env, ctx) {
  const today = new Date().toISOString().slice(0, 10);
  const have = await env.DB.prepare('select date from fx_rates where date = ?').bind(today).first();
  if (have) return;
  const job = (async () => { try { const r = await fetch(FX_URL, { cf: { cacheTtl: 3600 } }); if (!r.ok) return; const j = await r.json(); if (j.result !== 'success' || !j.rates) return; await env.DB.prepare('insert or replace into fx_rates (date, base, rates, source, fetched_at) values (?,?,?,?,?)').bind(today, 'USD', JSON.stringify(j.rates), 'open.er-api.com', now()).run(); } catch (e) { console.log('fx fetch failed', e.message); } })();
  if (ctx && ctx.waitUntil) ctx.waitUntil(job); else await job;
}
async function fxPayload(env) {
  const rows = (await env.DB.prepare('select date, rates, source from fx_rates order by date desc limit 400').all()).results || [];
  const history = rows.map(r => ({ date: r.date, source: r.source, rates: JSON.parse(r.rates) })).reverse();
  return { latest: history[history.length - 1] || null, history };
}

export default {
  async scheduled(event, env, ctx) { await ensureFx(env, null); },
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      try { return withCors(request, env, await api(request, env, url, ctx)); }
      catch (e) { const status = e.status || 500; return withCors(request, env, json({ error: e.message || 'Server error' }, status)); }
    }
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response('Not found', { status: 404 });
  }
};

/* ---------- helpers ---------- */
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, headers) });
const fail = (message, status = 400) => { const e = new Error(message); e.status = status; return e; };
function withCors(request, env, res) {
  const origin = request.headers.get('Origin'); const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (origin && allowed.includes(origin)) { const h = new Headers(res.headers); h.set('access-control-allow-origin', origin); h.set('access-control-allow-credentials', 'true'); h.set('access-control-allow-headers', 'content-type, authorization'); h.set('access-control-allow-methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS'); h.set('vary', 'Origin'); return new Response(res.body, { status: res.status, headers: h }); }
  return res;
}
const now = () => new Date().toISOString();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const randomToken = () => { const a = new Uint8Array(32); crypto.getRandomValues(a); return [...a].map(b => b.toString(16).padStart(2, '0')).join(''); };
async function hashPassword(password, saltB64) {
  const salt = saltB64 ? unb64(saltB64) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100000 }, key, 256);
  return { hash: b64(bits), salt: b64(salt) };
}
function timingSafeEqual(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
function readToken(request) {
  const auth = request.headers.get('Authorization') || ''; if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  const cookie = request.headers.get('Cookie') || ''; const m = cookie.match(/(?:^|;\s*)mso_session=([a-f0-9]{64})/); return m ? m[1] : null;
}
const cookieFor = (token, request, remember = true) => `mso_session=${token}; HttpOnly; Path=/; SameSite=Lax${remember ? '; Max-Age=' + SESSION_DAYS * 86400 : ''}${new URL(request.url).protocol === 'https:' ? '; Secure' : ''}`;
const clearCookie = () => 'mso_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0';
async function readBody(request) { try { return await request.json(); } catch (e) { throw fail('Invalid JSON body'); } }

/* ---------- auth ---------- */
async function currentUser(request, env) {
  const token = readToken(request); if (!token) return null;
  const row = await env.DB.prepare('select u.id, u.email, u.display_name, u.role, u.person_id, u.requested_role, u.requested_title, u.requested_team, u.status, u.decline_reason, s.expires_at from sessions s join users u on u.id = s.user_id where s.token = ?').bind(token).first();
  if (!row) return null; if (row.expires_at < now()) { await env.DB.prepare('delete from sessions where token = ?').bind(token).run(); return null; }
  return { id: row.id, email: row.email, displayName: row.display_name, role: row.role, personId: row.person_id, requestedRole: row.requested_role, requestedTitle: row.requested_title, requestedTeam: row.requested_team, status: row.status, declineReason: row.decline_reason, token };
}
const publicUser = u => ({ id: u.id, email: u.email, displayName: u.displayName, role: u.role, personId: u.personId, requestedRole: u.requestedRole || null, requestedTitle: u.requestedTitle || null, requestedTeam: u.requestedTeam || null, status: u.status || (u.role ? 'active' : 'pending'), declineReason: u.declineReason || null });
async function createSession(env, userId) { const token = randomToken(); const exp = new Date(Date.now() + SESSION_DAYS * 86400000).toISOString(); await env.DB.prepare('insert into sessions (token, user_id, created_at, expires_at) values (?,?,?,?)').bind(token, userId, now(), exp).run(); return token; }

/* ---------- access rules ---------- */
function canRead(c, doc, u, onProject) {
  const r = u.role;
  switch (c) {
    case 'people': case 'brands': case 'activity': return true;
    case 'projects': return !EXTERNAL(r) || (doc.designerIds || []).includes(u.personId);
    case 'timeEntries': return !EXTERNAL(r) || doc.personId === u.personId;
    case 'submissions': case 'extensionRequests': return r === 'ceo' || r === 'pm' || (EXTERNAL(r) && onProject(doc.projectId));
    case 'invoices': case 'transactions': return r === 'ceo' || r === 'accountant';
    case 'expenses': return r === 'ceo' || r === 'accountant' || (r === 'pm' && !!doc.projectId);
    case 'leaveRequests': return r === 'ceo' || r === 'pm' || r === 'accountant' || doc.personId === u.personId;
    case 'tasks': return !EXTERNAL(r) || onProject(doc.projectId);
    default: return false;
  }
}
function canWrite(c, doc, u, onProject, existing) {
  const r = u.role;
  switch (c) {
    case 'people': case 'brands': return r === 'ceo' || r === 'pm';
    case 'projects': return r === 'ceo' || r === 'pm' || (EXTERNAL(r) && !!existing && (existing.designerIds || []).includes(u.personId));
    case 'timeEntries': return r === 'ceo' || r === 'pm' || (EXTERNAL(r) && doc.personId === u.personId && (!existing || existing.personId === u.personId));
    case 'submissions': case 'extensionRequests': return r === 'ceo' || r === 'pm' || (EXTERNAL(r) && onProject(doc.projectId));
    case 'activity': return true;
    case 'invoices': case 'transactions': return r === 'ceo' || r === 'accountant';
    case 'expenses': return r === 'ceo' || r === 'accountant' || r === 'pm';
    case 'tasks': return r === 'ceo' || r === 'pm' || (EXTERNAL(r) && onProject(doc.projectId));
    case 'leaveRequests': return r === 'ceo' || r === 'pm' || (doc.personId === u.personId && (!existing || existing.status === 'pending') && ['pending', 'cancelled'].includes(doc.status));
    default: return false;
  }
}
function canDelete(c, doc, u, onProject) { if (EXTERNAL(u.role) && c === 'projects') return false; return canWrite(c, doc, u, onProject, doc); }
async function projectChecker(env, u) {
  if (!EXTERNAL(u.role)) return () => true;
  const rows = await env.DB.prepare("select id from docs where collection = 'projects' and exists (select 1 from json_each(json_extract(data, '$.designerIds')) where value = ?)").bind(u.personId).all();
  const mine = new Set((rows.results || []).map(r => r.id)); return pid => mine.has(pid);
}
const parse = row => Object.assign({ id: row.id }, JSON.parse(row.data));
const rowFor = (c, doc) => [c, doc.id, JSON.stringify(doc), doc.projectId || null, doc.personId || null, doc.brandId || null, now()];
const UPSERT = 'insert into docs (collection, id, data, project_id, person_id, brand_id, updated_at) values (?,?,?,?,?,?,?) on conflict(collection, id) do update set data = excluded.data, project_id = excluded.project_id, person_id = excluded.person_id, brand_id = excluded.brand_id, updated_at = excluded.updated_at';

/* ---------- router ---------- */
async function api(request, env, url, ctx) {
  const path = url.pathname.replace(/^\/api/, '') || '/'; const method = request.method;
  if (method === 'OPTIONS') return new Response(null, { status: 204 });
  if (path === '/health') return json({ ok: true, service: 'mutlaq-studio-os', time: now() });
  if (path === '/auth/catalogue') return json({ teams: Object.fromEntries(Object.entries(TEAMS).map(([k, v]) => [k, v.titles])) });

  if (path === '/auth/signup' && method === 'POST') {
    const b = await readBody(request); const email = String(b.email || '').trim().toLowerCase(); const password = String(b.password || ''); const name = String(b.name || '').trim() || email.split('@')[0];
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw fail('Enter a valid email address.'); if (password.length < 8) throw fail('Password must be at least 8 characters.');
    const exists = await env.DB.prepare('select id from users where email = ?').bind(email).first(); if (exists) throw fail('An account with this email already exists. Sign in instead.', 409);
    const team = String(b.team || '').trim(), title = String(b.title || '').trim(); const requestedRole = roleForTitle(team, title);
    const count = (await env.DB.prepare('select count(*) as n from users').first()).n; const first = count === 0;
    if (!first && !requestedRole) throw fail('Choose your team and title so the director knows what access to grant.');
    const role = first ? 'ceo' : null; const status = first ? 'active' : 'pending';
    const { hash, salt } = await hashPassword(password); const id = randomToken().slice(0, 24);
    await env.DB.prepare('insert into users (id, email, pass_hash, salt, display_name, role, person_id, created_at, requested_role, requested_title, requested_team, status) values (?,?,?,?,?,?,?,?,?,?,?,?)').bind(id, email, hash, salt, name, role, null, now(), first ? 'ceo' : requestedRole, title || (first ? 'CEO / Studio Director' : null), team || (first ? 'Leadership' : null), status).run();
    let personId = null;
    if (first) { personId = 'p-' + randomToken().slice(0, 8); await env.DB.prepare(UPSERT).bind(...rowFor('people', { id: personId, name, nameAr: '', role: 'ceo', title: title || 'CEO / Studio Director', email, capacity: 20, costRate: DEFAULT_RATE.ceo, color: COLORS[0], skills: [], leave: [], team: team || 'Leadership' })).run(); await env.DB.prepare('update users set person_id = ? where id = ?').bind(personId, id).run(); }
    const token = await createSession(env, id);
    return json({ user: { id, email, displayName: name, role, personId, requestedRole: first ? 'ceo' : requestedRole, requestedTitle: title, requestedTeam: team, status }, token, firstUser: first }, 201, { 'set-cookie': cookieFor(token, request) });
  }
  if (path === '/auth/login' && method === 'POST') {
    const b = await readBody(request); const email = String(b.email || '').trim().toLowerCase(); const password = String(b.password || '');
    const u = await env.DB.prepare('select * from users where email = ?').bind(email).first();
    if (!u) { await hashPassword(password, undefined); throw fail('Email or password is incorrect.', 401); }
    const { hash } = await hashPassword(password, u.salt); if (!timingSafeEqual(hash, u.pass_hash)) throw fail('Email or password is incorrect.', 401);
    const token = await createSession(env, u.id);
    return json({ user: { id: u.id, email: u.email, displayName: u.display_name, role: u.role, personId: u.person_id }, token }, 200, { 'set-cookie': cookieFor(token, request, b.remember !== false) });
  }
  if (path === '/auth/logout' && method === 'POST') { const token = readToken(request); if (token) await env.DB.prepare('delete from sessions where token = ?').bind(token).run(); return json({ ok: true }, 200, { 'set-cookie': clearCookie() }); }

  const user = await currentUser(request, env);
  if (path === '/auth/me') {
    if (!user) return json({ user: null }, 401);
    if (user.role && !user.personId) { // accounts created before team records were automatic: create one now
      const people = (await env.DB.prepare("select id, data from docs where collection = 'people'").all()).results.map(parse);
      const match = people.find(p => (p.email || '').toLowerCase() === user.email.toLowerCase()); let pid = match ? match.id : null;
      if (!pid) { pid = 'p-' + randomToken().slice(0, 8); await env.DB.prepare(UPSERT).bind(...rowFor('people', { id: pid, name: user.displayName || user.email.split('@')[0], nameAr: '', role: user.role, title: user.requestedTitle || (user.role === 'ceo' ? 'CEO / Studio Director' : user.role), email: user.email, capacity: user.role === 'ceo' ? 20 : 40, costRate: DEFAULT_RATE[user.role], color: COLORS[people.length % COLORS.length], skills: [], leave: [], team: user.requestedTeam || null })).run(); }
      await env.DB.prepare('update users set person_id = ? where id = ?').bind(pid, user.id).run(); user.personId = pid;
    }
    return json({ user: publicUser(user) });
  }
  if (!user) throw fail('Sign in required.', 401);
  if (path === '/auth/password' && method === 'POST') { const b = await readBody(request); const u = await env.DB.prepare('select * from users where id = ?').bind(user.id).first(); const { hash } = await hashPassword(String(b.current || ''), u.salt); if (!timingSafeEqual(hash, u.pass_hash)) throw fail('Current password is incorrect.', 401); if (String(b.next || '').length < 8) throw fail('New password must be at least 8 characters.'); const n = await hashPassword(String(b.next)); await env.DB.prepare('update users set pass_hash = ?, salt = ? where id = ?').bind(n.hash, n.salt, user.id).run(); return json({ ok: true }); }

  // Members (director only)
  const memberRow = r => ({ id: r.id, email: r.email, displayName: r.display_name, role: r.role, personId: r.person_id, createdAt: r.created_at, requestedRole: r.requested_role, requestedTitle: r.requested_title, requestedTeam: r.requested_team, status: r.status || (r.role ? 'active' : 'pending'), approvedBy: r.approved_by, approvedAt: r.approved_at });
  const MEMBER_COLS = 'id, email, display_name, role, person_id, created_at, requested_role, requested_title, requested_team, status, approved_by, approved_at';
  if (path === '/members' && method === 'GET') { requireRole(user, ['ceo']); const rows = await env.DB.prepare(`select ${MEMBER_COLS} from users order by created_at`).all(); return json({ members: (rows.results || []).map(memberRow) }); }
  if (path === '/members/pending' && method === 'GET') {
    requireRole(user, ['ceo', 'pm']); const rows = await env.DB.prepare(`select ${MEMBER_COLS} from users where status = 'pending' order by created_at`).all();
    const people = (await env.DB.prepare("select id, data from docs where collection = 'people'").all()).results.map(parse);
    const list = (rows.results || []).map(memberRow).filter(m => user.role === 'ceo' || EXTERNAL(m.requestedRole)).map(m => { const match = people.find(p => (p.email || '').toLowerCase() === m.email.toLowerCase()); return Object.assign(m, { suggestedPersonId: match ? match.id : null, suggestedPersonName: match ? match.name : null }); });
    return json({ pending: list });
  }
  let am = path.match(/^\/members\/([A-Za-z0-9_-]+)\/(approve|decline)$/);
  if (am && method === 'POST') {
    const target = await env.DB.prepare(`select ${MEMBER_COLS} from users where id = ?`).bind(am[1]).first(); if (!target) throw fail('Member not found.', 404);
    const b = await readBody(request); const t = memberRow(target);
    if (am[2] === 'decline') { requireRole(user, ['ceo', 'pm']); if (user.role === 'pm' && !EXTERNAL(t.requestedRole)) throw fail('Only the director can decide on this request.', 403); await env.DB.prepare("update users set status = 'declined', role = null, decline_reason = ?, approved_by = ?, approved_at = ? where id = ?").bind(String(b.reason || ''), user.id, now(), t.id).run(); await logActivity(env, user, `Declined access request from ${t.displayName || t.email}`); return json({ ok: true }); }
    const role = ROLES.includes(b.role) ? b.role : t.requestedRole; if (!role) throw fail('Choose a role.');
    requireRole(user, ['ceo', 'pm']); if (user.role === 'pm' && !EXTERNAL(role)) throw fail('Only the director can grant this role.', 403);
    let personId = b.personId || null;
    if (!personId) { // link by email, else create the team record from the request
      const people = (await env.DB.prepare("select id, data from docs where collection = 'people'").all()).results.map(parse);
      const match = people.find(p => (p.email || '').toLowerCase() === t.email.toLowerCase());
      if (match) personId = match.id; else { personId = 'p-' + randomToken().slice(0, 8); const person = { id: personId, name: t.displayName || t.email.split('@')[0], nameAr: '', role, title: t.requestedTitle || role, email: t.email, capacity: role === 'ceo' ? 20 : 40, costRate: DEFAULT_RATE[role], color: COLORS[people.length % COLORS.length], skills: [], leave: [], team: t.requestedTeam || null }; await env.DB.prepare(UPSERT).bind(...rowFor('people', person)).run(); }
    }
    await env.DB.prepare("update users set role = ?, person_id = ?, status = 'active', approved_by = ?, approved_at = ?, decline_reason = null where id = ?").bind(role, personId, user.id, now(), t.id).run();
    await logActivity(env, user, `Approved ${t.displayName || t.email} as ${role}${t.requestedTitle ? ' (' + t.requestedTitle + ')' : ''}`);
    return json({ ok: true, role, personId });
  }
  let m = path.match(/^\/members\/([A-Za-z0-9_-]+)$/);
  if (m && method === 'PATCH') {
    requireRole(user, ['ceo']); const b = await readBody(request); const sets = [], vals = [];
    if ('role' in b) { const role = b.role === null || b.role === '' ? null : String(b.role); if (role && !ROLES.includes(role)) throw fail('Unknown role.'); if (m[1] === user.id && role !== 'ceo') throw fail('You cannot remove your own director role.'); sets.push('role = ?'); vals.push(role); sets.push('status = ?'); vals.push(role ? 'active' : 'pending'); if (role) { sets.push('approved_by = ?'); vals.push(user.id); sets.push('approved_at = ?'); vals.push(now()); } }
    if ('personId' in b) { sets.push('person_id = ?'); vals.push(b.personId ? String(b.personId) : null); }
    if (!sets.length) throw fail('Nothing to update.'); vals.push(m[1]);
    const r = await env.DB.prepare('update users set ' + sets.join(', ') + ' where id = ?').bind(...vals).run(); if (!r.meta.changes) throw fail('Member not found.', 404);
    return json({ ok: true });
  }
  if (m && method === 'DELETE') { requireRole(user, ['ceo']); if (m[1] === user.id) throw fail('You cannot delete your own account.'); await env.DB.batch([env.DB.prepare('delete from sessions where user_id = ?').bind(m[1]), env.DB.prepare('delete from users where id = ?').bind(m[1])]); return json({ ok: true }); }

  if (!user.role) throw fail(user.status === 'declined' ? 'Your access request was declined.' : 'Your account is waiting for approval by the studio director.', 403);
  const onProject = await projectChecker(env, user);

  if (path === '/fx' && method === 'GET') { await ensureFx(env, null); return json(await fxPayload(env)); }
  if (path === '/data' && method === 'GET') {
    await ensureFx(env, ctx); const out = { fx: await fxPayload(env) }; const s = await env.DB.prepare("select data from settings where id = 'studio'").first(); out.settings = s ? JSON.parse(s.data) : null;
    const rows = await env.DB.prepare('select collection, id, data from docs').all(); for (const c of COLLECTIONS) out[c] = [];
    for (const r of rows.results || []) { if (!COLLECTIONS.includes(r.collection)) continue; const doc = parse(r); if (canRead(r.collection, doc, user, onProject)) out[r.collection].push(doc); }
    if (EXTERNAL(user.role)) { // strip money and private fields the UI never shows these roles anyway
      out.people = out.people.map(p => { const { costRate, leave, ...rest } = p; return user.role === 'freelancer' ? { id: p.id, name: p.name, nameAr: p.nameAr, role: p.role, title: p.title, color: p.color } : rest; });
      const brandIds = new Set(out.projects.map(p => p.brandId));
      out.brands = out.brands.filter(b => user.role === 'designer' || brandIds.has(b.id)).map(b => { const { retainerValue, contacts, contractStart, contractEnd, renewalDate, notes, ...rest } = b; return user.role === 'freelancer' ? { id: b.id, name: b.name, nameAr: b.nameAr, brandColor: b.brandColor, markets: b.markets, guidelinesUrl: b.guidelinesUrl, driveUrl: b.driveUrl } : rest; });
      out.projects = out.projects.map(p => { const { budget, contractedRevenue, ...rest } = p; return rest; });
      if (out.settings) { const { bankAccounts, allowedSenders, costRates, ...rest } = out.settings; out.settings = rest; }
    }
    return json(out);
  }
  if (path === '/settings' && method === 'PUT') { requireRole(user, ['ceo', 'accountant']); const b = await readBody(request); await env.DB.prepare("insert into settings (id, data, updated_at) values ('studio', ?, ?) on conflict(id) do update set data = excluded.data, updated_at = excluded.updated_at").bind(JSON.stringify(b), now()).run(); return json({ ok: true }); }
  if (path === '/data/bulk' && method === 'POST') {
    requireRole(user, ['ceo']); const b = await readBody(request); const docs = Array.isArray(b.docs) ? b.docs : []; if (docs.length > 2000) throw fail('Too many documents in one call.');
    const stmts = []; if (b.settings) stmts.push(env.DB.prepare("insert into settings (id, data, updated_at) values ('studio', ?, ?) on conflict(id) do update set data = excluded.data, updated_at = excluded.updated_at").bind(JSON.stringify(b.settings), now()));
    for (const d of docs) { if (!COLLECTIONS.includes(d.collection) || !d.doc || !d.doc.id) continue; stmts.push(env.DB.prepare(UPSERT).bind(...rowFor(d.collection, d.doc))); }
    for (let i = 0; i < stmts.length; i += 100) await env.DB.batch(stmts.slice(i, i + 100));
    return json({ ok: true, written: stmts.length });
  }
  m = path.match(/^\/data\/([a-zA-Z]+)\/([A-Za-z0-9_.:-]+)$/);
  if (m) {
    const c = m[1], id = m[2]; if (!COLLECTIONS.includes(c)) throw fail('Unknown collection.', 404);
    const row = await env.DB.prepare('select id, data from docs where collection = ? and id = ?').bind(c, id).first(); const existing = row ? parse(row) : null;
    if (method === 'GET') { if (!existing || !canRead(c, existing, user, onProject)) throw fail('Not found.', 404); return json(existing); }
    if (method === 'PUT') {
      let doc = Object.assign({}, await readBody(request), { id }); if (!canWrite(c, doc, user, onProject, existing)) throw fail('Your role cannot change this record.', 403);
      if (c === 'projects' && EXTERNAL(user.role)) { const merged = Object.assign({}, existing); for (const k of DESIGNER_PROJECT_FIELDS) if (k in doc) merged[k] = doc[k]; doc = merged; }
      await env.DB.prepare(UPSERT).bind(...rowFor(c, doc)).run(); return json(doc);
    }
    if (method === 'DELETE') { if (!existing) return json({ ok: true }); if (!canDelete(c, existing, user, onProject)) throw fail('Your role cannot delete this record.', 403); await env.DB.prepare('delete from docs where collection = ? and id = ?').bind(c, id).run(); return json({ ok: true }); }
  }
  throw fail('No such endpoint.', 404);
}
async function logActivity(env, u, text) { const id = 'act-' + randomToken().slice(0, 10); const doc = { id, by: u.personId || u.email, text, at: now(), projectId: null }; await env.DB.prepare(UPSERT).bind(...rowFor('activity', doc)).run(); }
function requireRole(u, roles) { if (!roles.includes(u.role)) throw fail('Your role cannot do this.', 403); }
