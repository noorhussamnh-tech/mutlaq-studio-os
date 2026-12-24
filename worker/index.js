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

let BUILD = null;
async function buildStamp(env, request) { // the ?v= stamp written into index.html at deploy; lets the client notice a newer build
  if (BUILD) return BUILD; try { const r = await env.ASSETS.fetch(new URL('/index.html', request.url)); const m = (await r.text()).match(/\?v=(\d+)/); BUILD = m ? m[1] : 'dev'; } catch (e) { BUILD = 'dev'; } return BUILD;
}
/* ---------- notifications & email ---------- */
async function sendEmail(env, to, subject, html) {
  if (!env.RESEND_API_KEY || !to) return false;
  try { const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: 'Bearer ' + env.RESEND_API_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ from: env.EMAIL_FROM || 'Mutlaq Studio <info@mutlaqstudio.com>', to: [to], subject, html }) }); return r.ok; } catch (e) { console.log('email failed', e.message); return false; }
}
const EMAIL_KIND = { task: ['Task', '#4FD1D9'], leave: ['Leave', '#7CD992'], review: ['Creative review', '#FF5FA8'], project: ['Project', '#F5C15C'], access: ['Access', '#7CD992'], digest: ['Daily digest', '#4FD1D9'] };
// Email in the app's own design: dark teal header with the logo, Fraunces headline, a quiet card for the detail, one button. Tables and inline styles so Gmail, Outlook and Apple Mail agree.
const emailShell = (title, body, link, env, kind) => { const app = (env.APP_URL || 'https://mutlaq-studio-os.cis-live.workers.dev').replace(/\/$/, ''); const [label, colour] = EMAIL_KIND[kind] || ['Studio', '#4FD1D9']; const href = link ? app + '/' + link : app;
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Manrope:wght@500;600;700&display=swap" rel="stylesheet"></head>
<body style="margin:0;padding:0;background:#E9F2F2;font-family:Manrope,Inter,Arial,sans-serif;color:#0F2F34">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#E9F2F2"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%">
  <tr><td style="background:#041C21;background-image:linear-gradient(135deg,#041C21 0%,#0B4F5A 100%);border-radius:18px 18px 0 0;padding:22px 28px">
    <table role="presentation" cellspacing="0" cellpadding="0"><tr>
      <td style="vertical-align:middle;padding-right:14px"><img src="${app}/assets/mutlaq-logo-white.png" width="64" height="46" alt="Mutlaq" style="display:block;border:0"></td>
      <td style="vertical-align:middle;color:#F2FBFB;font-family:Manrope,Inter,Arial,sans-serif;font-weight:800;font-size:16px;line-height:1.15;letter-spacing:-.02em">Mutlaq Studio<br>Absolute Wizard<div style="font-weight:500;font-size:11px;color:#9FD6DB;margin-top:3px;letter-spacing:0">Creative Operations &amp; BI</div></td>
    </tr></table></td></tr>
  <tr><td style="background:#FFFFFF;padding:30px 28px 10px">
    <span style="display:inline-block;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#0B4F5A;background:${colour}33;border:1px solid ${colour};border-radius:999px;padding:4px 10px">${label}</span>
    <h1 style="margin:16px 0 10px;font-family:Fraunces,Georgia,'Times New Roman',serif;font-weight:700;font-size:26px;line-height:1.2;letter-spacing:-.01em;color:#0F2F34">${title}</h1>
    <div style="font-size:15px;line-height:1.55;color:#3E5B5F">${body || ''}</div>
  </td></tr>
  <tr><td style="background:#FFFFFF;padding:18px 28px 30px">
    <a href="${href}" style="display:inline-block;background:#0E7C87;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;padding:12px 20px;border-radius:12px">Open in Mutlaq Studio</a>
  </td></tr>
  <tr><td style="background:#F3F8F8;border-radius:0 0 18px 18px;padding:16px 28px;font-size:12px;line-height:1.5;color:#6E8A8E">
    Sent by Mutlaq Studio Absolute Wizard to the studio team. Choose instant, daily digest or none under Settings &rarr; Preferences.
  </td></tr>
</table></td></tr></table></body></html>`; };
const emailCard = (title, body) => `<div style="margin:0 0 10px;padding:12px 14px;border:1px solid #DCE8E9;border-radius:12px;background:#F7FBFB"><div style="font-family:Fraunces,Georgia,serif;font-weight:700;font-size:16px;color:#0F2F34;margin-bottom:3px">${title}</div><div style="font-size:14px;color:#3E5B5F">${body || ''}</div></div>`;
async function notify(env, ctx, personIds, type, title, body, link) {
  const ids = [...new Set((Array.isArray(personIds) ? personIds : [personIds]).filter(Boolean))]; if (!ids.length) return;
  const stmts = []; const rows = [];
  for (const pid of ids) { const id = 'n-' + randomToken().slice(0, 12); rows.push({ id, pid }); stmts.push(env.DB.prepare('insert into notifications (id, person_id, type, title, body, link, created_at) values (?,?,?,?,?,?,?)').bind(id, pid, type, title, body || '', link || '', now())); }
  await env.DB.batch(stmts);
  if (!env.RESEND_API_KEY) return;
  const job = (async () => { for (const r of rows) { const u = await env.DB.prepare("select email, notify_email from users where person_id = ? and status = 'active'").bind(r.pid).first(); if (!u || u.notify_email !== 'instant') continue; const ok = await sendEmail(env, u.email, title, emailShell(title, body, link, env, type)); if (ok) await env.DB.prepare('update notifications set emailed_at = ? where id = ?').bind(now(), r.id).run(); } })();
  if (ctx && ctx.waitUntil) ctx.waitUntil(job); else await job;
}
async function sendDigests(env) { // daily: one mail per person with everything not yet emailed
  if (!env.RESEND_API_KEY) return;
  const users = (await env.DB.prepare("select email, person_id from users where notify_email = 'daily' and status = 'active' and person_id is not null").all()).results || [];
  for (const u of users) { const items = (await env.DB.prepare('select id, title, body, link from notifications where person_id = ? and emailed_at is null and created_at > ? order by created_at').bind(u.person_id, new Date(Date.now() - 36 * 3600e3).toISOString()).all()).results || []; if (!items.length) continue;
    const html = emailShell(`Your studio digest · ${items.length} update${items.length > 1 ? 's' : ''}`, items.map(i => emailCard(i.title, i.body)).join(''), 'overview', env, 'digest');
    if (await sendEmail(env, u.email, `Studio digest: ${items.length} update${items.length > 1 ? 's' : ''}`, html)) await env.DB.batch(items.map(i => env.DB.prepare('update notifications set emailed_at = ? where id = ?').bind(now(), i.id))); }
}
const personName = async (env, pid) => { if (!pid) return '—'; const r = await env.DB.prepare("select data from docs where collection = 'people' and id = ?").bind(pid).first(); return r ? (JSON.parse(r.data).name || '—') : '—'; };
const projectLabel = async (env, pid) => { const r = await env.DB.prepare("select data from docs where collection = 'projects' and id = ?").bind(pid).first(); if (!r) return { code: '', name: '', pmId: null, designerIds: [] }; const p = JSON.parse(r.data); return { code: p.code || '', name: p.name || '', pmId: p.pmId, designerIds: p.designerIds || [] }; };
async function managers(env) { const rows = (await env.DB.prepare("select data from docs where collection = 'people'").all()).results || []; return rows.map(r => JSON.parse(r.data)).filter(p => p.role === 'ceo' || p.role === 'pm').map(p => p.id); }
// Events worth telling someone about, derived from what changed. Runs after a successful write.
async function emitEvents(env, ctx, c, doc, existing, user) {
  const me = user.personId; const who = await personName(env, me);
  if (c === 'tasks') { const p = await projectLabel(env, doc.projectId); const label = `${p.code} · ${doc.title}`;
    if (doc.assigneeId && doc.assigneeId !== me && (!existing || existing.assigneeId !== doc.assigneeId)) await notify(env, ctx, doc.assigneeId, 'task', doc.type === 'Amend' ? `Amend assigned to you: ${label}` : `New task assigned to you: ${label}`, `${who} assigned you a ${doc.discipline} task${doc.due ? ', due ' + doc.due : ''}${doc.type === 'Amend' ? ' (round ' + (doc.round || 1) + ', ' + (doc.amendSource === 'client' ? 'client request' : 'internal fix') + ')' : ''}.`, '#pipeline/' + doc.projectId);
    if (existing && existing.status !== 'done' && doc.status === 'done' && p.pmId && p.pmId !== me) await notify(env, ctx, p.pmId, 'task', `Task completed: ${label}`, `${who} marked it done.`, '#pipeline/' + doc.projectId); }
  if (c === 'leaveRequests') { if (!existing && doc.status === 'pending') await notify(env, ctx, (await managers(env)).filter(x => x !== me), 'leave', `Leave request from ${who}`, `${doc.type}, ${doc.from}${doc.to !== doc.from ? ' to ' + doc.to : ''}. Approve or decline under Leave.`, '#leave');
    if (existing && existing.status === 'pending' && ['approved', 'declined'].includes(doc.status) && doc.personId !== me) await notify(env, ctx, doc.personId, 'leave', `Leave ${doc.status}: ${doc.type} ${doc.from}${doc.to !== doc.from ? ' to ' + doc.to : ''}`, doc.status === 'approved' ? `Approved by ${who}. Your capacity is updated.` : `Declined by ${who}${doc.note ? ': ' + doc.note : ''}.`, '#leave'); }
  if (c === 'submissions') { const p = await projectLabel(env, doc.projectId); const label = `${doc.title} v${doc.version}`;
    if (!existing && p.pmId && p.pmId !== me) await notify(env, ctx, p.pmId, 'review', `New design to review: ${label}`, `${who} submitted it on ${p.code}.`, '#review');
    if (existing && existing.status !== doc.status && doc.personId && doc.personId !== me && ['approved', 'revisions', 'rejected', 'client_review'].includes(doc.status)) await notify(env, ctx, doc.personId, 'review', `${label}: ${({ approved: 'approved', revisions: 'changes requested', rejected: 'rejected', client_review: 'sent to the client' })[doc.status]}`, `By ${who} on ${p.code}.`, '#review'); }
  if (c === 'projects') { const added = (doc.designerIds || []).filter(x => !(existing?.designerIds || []).includes(x) && x !== me); if (added.length) await notify(env, ctx, added, 'project', `You were added to ${doc.code} · ${doc.name}`, `${who} added you to the team${doc.clientDeadline ? '; client deadline ' + doc.clientDeadline : ''}.`, '#pipeline/' + doc.id);
    if (existing && (existing.clientDeadline !== doc.clientDeadline || existing.internalDeadline !== doc.internalDeadline)) await notify(env, ctx, (doc.designerIds || []).filter(x => x !== me), 'project', `Deadline changed on ${doc.code}`, `Internal ${doc.internalDeadline}, client ${doc.clientDeadline} (was ${existing.internalDeadline} / ${existing.clientDeadline}).`, '#pipeline/' + doc.id); }
  if (c === 'extensionRequests') { const p = await projectLabel(env, doc.projectId); if (!existing && p.pmId && p.pmId !== me) await notify(env, ctx, p.pmId, 'project', `Extension requested on ${p.code}`, `${who} asks to move the internal deadline to ${doc.requestedDeadline}: ${doc.reason || ''}`, '#pipeline/' + doc.projectId); if (existing && existing.status === 'pending' && doc.status !== 'pending' && doc.by && doc.by !== me) await notify(env, ctx, doc.by, 'project', `Extension ${doc.status} on ${p.code}`, `Decided by ${who}.`, '#pipeline/' + doc.projectId); }
}

export default {
  async scheduled(event, env, ctx) { await ensureFx(env, null); if (event && event.cron === '0 6 * * *') await sendDigests(env); },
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
  const row = await env.DB.prepare('select u.id, u.email, u.display_name, u.role, u.person_id, u.requested_role, u.requested_title, u.requested_team, u.status, u.decline_reason, u.notify_email, s.expires_at from sessions s join users u on u.id = s.user_id where s.token = ?').bind(token).first();
  if (!row) return null; if (row.expires_at < now()) { await env.DB.prepare('delete from sessions where token = ?').bind(token).run(); return null; }
  return { id: row.id, email: row.email, displayName: row.display_name, role: row.role, personId: row.person_id, requestedRole: row.requested_role, requestedTitle: row.requested_title, requestedTeam: row.requested_team, status: row.status, declineReason: row.decline_reason, notifyEmail: row.notify_email || 'instant', token };
}
const publicUser = u => ({ id: u.id, email: u.email, displayName: u.displayName, role: u.role, personId: u.personId, requestedRole: u.requestedRole || null, requestedTitle: u.requestedTitle || null, requestedTeam: u.requestedTeam || null, status: u.status || (u.role ? 'active' : 'pending'), declineReason: u.declineReason || null, notifyEmail: u.notifyEmail || 'instant' });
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
  if (path === '/health') return json({ ok: true, service: 'mutlaq-studio-os', time: now(), email: !!env.RESEND_API_KEY, build: await buildStamp(env, request) });
  if (path === '/auth/catalogue') return json({ teams: Object.fromEntries(Object.entries(TEAMS).map(([k, v]) => [k, v.titles])) });

  if (path === '/auth/signup' && method === 'POST') {
    const b = await readBody(request); const email = String(b.email || '').trim().toLowerCase(); const password = String(b.password || ''); const name = String(b.name || '').trim() || email.split('@')[0];
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw fail('Enter a valid email address.'); if (password.length < 8) throw fail('Password must be at least 8 characters.');
    const exists = await env.DB.prepare('select id from users where email = ?').bind(email).first(); if (exists) throw fail('An account with this email already exists. Sign in instead.', 409);
    const TEAM_FOR = { pm: 'Client services', accountant: 'Finance', designer: 'Creative', freelancer: 'Freelance' }; const pickedRole = ['pm', 'accountant', 'designer', 'freelancer'].includes(b.role) ? b.role : null;
    const title = String(b.title || '').trim(); const team = pickedRole ? TEAM_FOR[pickedRole] : String(b.team || '').trim(); const requestedRole = pickedRole || roleForTitle(team, title);
    const count = (await env.DB.prepare('select count(*) as n from users').first()).n; const first = count === 0;
    if (!first && !requestedRole) throw fail('Choose your role so the director knows what access to grant.');
    const role = first ? 'ceo' : null; const status = first ? 'active' : 'pending';
    const { hash, salt } = await hashPassword(password); const id = randomToken().slice(0, 24);
    await env.DB.prepare('insert into users (id, email, pass_hash, salt, display_name, role, person_id, created_at, requested_role, requested_title, requested_team, status) values (?,?,?,?,?,?,?,?,?,?,?,?)').bind(id, email, hash, salt, name, role, null, now(), first ? 'ceo' : requestedRole, title || (first ? 'CEO / Studio Director' : null), team || (first ? 'Leadership' : null), status).run();
    let personId = null;
    if (first) { personId = 'p-' + randomToken().slice(0, 8); await env.DB.prepare(UPSERT).bind(...rowFor('people', { id: personId, name, nameAr: '', role: 'ceo', title: title || 'CEO / Studio Director', email, capacity: 20, costRate: DEFAULT_RATE.ceo, color: COLORS[0], skills: [], leave: [], team: team || 'Leadership' })).run(); await env.DB.prepare('update users set person_id = ? where id = ?').bind(personId, id).run(); }
    const token = await createSession(env, id);
    return json({ user: { id, email, displayName: name, role, personId, requestedRole: first ? 'ceo' : requestedRole, requestedTitle: title, requestedTeam: team, status }, token, firstUser: first }, 201, { 'set-cookie': cookieFor(token, request) });
  }
  if (path === '/auth/forgot' && method === 'POST') {
    const b = await readBody(request); const email = String(b.email || '').trim().toLowerCase(); const via = env.RESEND_API_KEY ? 'email' : 'director';
    const u = await env.DB.prepare("select id, display_name, email from users where email = ? and status = 'active'").bind(email).first();
    if (u) { const token = randomToken(); await env.DB.prepare('insert into password_resets (token, user_id, created_at, expires_at) values (?,?,?,?)').bind(token, u.id, now(), new Date(Date.now() + 2 * 3600e3).toISOString()).run();
      const link = (env.APP_URL || new URL(request.url).origin).replace(/\/$/, '') + '/#reset=' + token;
      if (via === 'email') await sendEmail(env, u.email, 'Reset your Mutlaq Studio password', emailShell('Reset your password', 'Someone asked to reset the password for this account. The link works for two hours and once. If it was not you, ignore this message.', null, env, 'access').replace('Open in Mutlaq Studio</a>', 'Choose a new password</a>').replace(`href="${(env.APP_URL || new URL(request.url).origin).replace(/\/$/, '')}"`, `href="${link}"`));
      else { const ceos = (await env.DB.prepare("select data from docs where collection = 'people'").all()).results.map(r => JSON.parse(r.data)).filter(p => p.role === 'ceo').map(p => p.id); try { await notify(env, ctx, ceos, 'access', `${u.display_name || u.email} forgot their password`, 'Set a temporary password for them under Settings → Team & roles → Login accounts, then tell them in person.', '#settings-team'); } catch (e) {} } }
    return json({ ok: true, via });
  }
  if (path === '/auth/reset' && method === 'POST') {
    const b = await readBody(request); const password = String(b.password || ''); if (password.length < 8) throw fail('Password must be at least 8 characters.');
    const r = await env.DB.prepare('select * from password_resets where token = ?').bind(String(b.token || '')).first(); if (!r || r.used_at || r.expires_at < now()) throw fail('This reset link is invalid or has expired. Ask for a new one.', 400);
    const { hash, salt } = await hashPassword(password); await env.DB.batch([env.DB.prepare('update users set pass_hash = ?, salt = ? where id = ?').bind(hash, salt, r.user_id), env.DB.prepare('update password_resets set used_at = ? where token = ?').bind(now(), r.token), env.DB.prepare('delete from sessions where user_id = ?').bind(r.user_id)]);
    return json({ ok: true });
  }
  if (path === '/auth/login' && method === 'POST') {
    const b = await readBody(request); const email = String(b.email || '').trim().toLowerCase(); const password = String(b.password || '');
    // Throttle: 10 failures per email or per address in 15 minutes, then a 15-minute wait. Successful sign-in clears the counters.
    const ip = request.headers.get('cf-connecting-ip') || 'unknown'; const keys = ['e:' + email, 'ip:' + ip]; const WINDOW = 15 * 60e3, LIMIT = 10;
    for (const k of keys) { const r = await env.DB.prepare('select count, window_start from login_attempts where key = ?').bind(k).first(); if (r && Date.now() - Date.parse(r.window_start) < WINDOW && r.count >= LIMIT) throw fail('Too many sign-in attempts. Wait 15 minutes, or use “Forgot password?”.', 429); }
    const bump = async () => { for (const k of keys) { const r = await env.DB.prepare('select count, window_start from login_attempts where key = ?').bind(k).first(); if (!r || Date.now() - Date.parse(r.window_start) >= WINDOW) await env.DB.prepare('insert or replace into login_attempts (key, count, window_start) values (?,?,?)').bind(k, 1, now()).run(); else await env.DB.prepare('update login_attempts set count = count + 1 where key = ?').bind(k).run(); } };
    const clear = async () => { await env.DB.batch(keys.map(k => env.DB.prepare('delete from login_attempts where key = ?').bind(k))); };
    const u = await env.DB.prepare('select * from users where email = ?').bind(email).first();
    if (!u) { await hashPassword(password, undefined); await bump(); throw fail('Email or password is incorrect.', 401); }
    const { hash } = await hashPassword(password, u.salt); if (!timingSafeEqual(hash, u.pass_hash)) { await bump(); throw fail('Email or password is incorrect.', 401); }
    await clear();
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
  let pm = path.match(/^\/members\/([A-Za-z0-9_-]+)\/password$/);
  if (pm && method === 'POST') { requireRole(user, ['ceo']); const b = await readBody(request); const password = String(b.password || ''); if (password.length < 8) throw fail('Temporary password must be at least 8 characters.'); const target = await env.DB.prepare('select id, email, display_name from users where id = ?').bind(pm[1]).first(); if (!target) throw fail('Member not found.', 404); const { hash, salt } = await hashPassword(password); await env.DB.batch([env.DB.prepare('update users set pass_hash = ?, salt = ? where id = ?').bind(hash, salt, target.id), env.DB.prepare('delete from sessions where user_id = ?').bind(target.id)]); await logActivity(env, user, `Set a temporary password for ${target.display_name || target.email}`); return json({ ok: true }); }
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
    try { await notify(env, ctx, personId, 'access', 'Your access is approved', `You can now sign in as ${role}. Welcome to the studio.`, '#workspace'); } catch (e) {}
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

  if (path === '/integrations/status' && method === 'GET') {
    const fx = await env.DB.prepare('select date, source, fetched_at from fx_rates order by date desc limit 1').first();
    const counts = {}; for (const c of ['projects', 'brands', 'invoices', 'transactions', 'tasks']) counts[c] = (await env.DB.prepare('select count(*) as n from docs where collection = ?').bind(c).first()).n;
    const users = (await env.DB.prepare("select count(*) as n from users where status = 'active'").first()).n;
    return json({ db: { ok: true, engine: 'Cloudflare D1', users, counts }, email: { configured: !!env.RESEND_API_KEY, from: env.EMAIL_FROM || null }, google: { configured: !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET), connected: false }, fx: fx ? { date: fx.date, source: fx.source, fetchedAt: fx.fetched_at } : null, build: await buildStamp(env, request) });
  }
  let tm = path.match(/^\/integrations\/test\/([a-z]+)$/);
  if (tm && method === 'POST') {
    const t0 = Date.now(); const id = tm[1];
    if (id === 'db') { const r = await env.DB.prepare('select count(*) as n from docs').first(); return json({ ok: true, detail: `Database answered in ${Date.now() - t0} ms · ${r.n} records · you are signed in as ${user.role}` }); }
    if (id === 'fx') { BUILD = BUILD; const today = new Date().toISOString().slice(0, 10); try { const r = await fetch(FX_URL); if (!r.ok) throw new Error('feed answered ' + r.status); const j = await r.json(); if (j.result !== 'success' || !j.rates) throw new Error('feed returned no rates'); await env.DB.prepare('insert or replace into fx_rates (date, base, rates, source, fetched_at) values (?,?,?,?,?)').bind(today, 'USD', JSON.stringify(j.rates), 'open.er-api.com', now()).run(); return json({ ok: true, detail: `Live rates fetched in ${Date.now() - t0} ms · 1 USD = ${j.rates.SAR} SAR · ${j.rates.AED} AED · ${j.rates.EGP} EGP` }); } catch (e) { return json({ ok: false, detail: 'Could not reach the rate feed: ' + e.message }); } }
    if (id === 'email') { if (!env.RESEND_API_KEY) return json({ ok: false, detail: 'No RESEND_API_KEY secret on the Worker. Add it in the Cloudflare dashboard under Settings → Variables and secrets, then test again.' }); try { const r = await fetch('https://api.resend.com/domains', { headers: { authorization: 'Bearer ' + env.RESEND_API_KEY } }); if (r.status === 401) return json({ ok: false, detail: 'Resend rejected the key (401). Create a new key and replace the secret.' }); const j = await r.json(); const doms = (j.data || []).map(d => `${d.name} (${d.status})`); const from = (env.EMAIL_FROM || '').match(/@([^>\s]+)/)?.[1]; const verified = (j.data || []).some(d => d.status === 'verified' && from && from.endsWith(d.name)); return json({ ok: verified, detail: verified ? `Key valid · sender ${env.EMAIL_FROM} on a verified domain · ${doms.join(', ')}` : `Key valid but the sender domain is not verified yet (${doms.join(', ') || 'no domains'}). Verify the studio domain in Resend or change EMAIL_FROM.` }); } catch (e) { return json({ ok: false, detail: 'Could not reach Resend: ' + e.message }); } }
    if (id === 'google') { const ok = !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET); return json({ ok: false, detail: ok ? 'OAuth client is set; the mailbox connection itself (phase two) is not built yet.' : 'Not configured. Phase two: the owner creates a Google OAuth client for the studio Workspace and saves GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET on the Worker; then Connect appears here.' }); }
    throw fail('Unknown integration.', 404);
  }
  if (path === '/notifications' && method === 'GET') { if (!user.personId) return json({ items: [], unread: 0 }); const rows = (await env.DB.prepare('select id, type, title, body, link, created_at, read_at from notifications where person_id = ? order by created_at desc limit 60').bind(user.personId).all()).results || []; return json({ items: rows.map(r => ({ id: r.id, type: r.type, title: r.title, body: r.body, link: r.link, createdAt: r.created_at, readAt: r.read_at })), unread: rows.filter(r => !r.read_at).length }); }
  if (path === '/notifications/read' && method === 'POST') { const b = await readBody(request); if (b.all) await env.DB.prepare('update notifications set read_at = ? where person_id = ? and read_at is null').bind(now(), user.personId).run(); else if (Array.isArray(b.ids) && b.ids.length) await env.DB.batch(b.ids.slice(0, 100).map(id => env.DB.prepare('update notifications set read_at = ? where id = ? and person_id = ?').bind(now(), id, user.personId))); return json({ ok: true }); }
  if (path === '/auth/prefs' && method === 'POST') { const b = await readBody(request); if (!['instant', 'daily', 'off'].includes(b.notifyEmail)) throw fail('Choose instant, daily or off.'); await env.DB.prepare('update users set notify_email = ? where id = ?').bind(b.notifyEmail, user.id).run(); return json({ ok: true }); }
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
      await env.DB.prepare(UPSERT).bind(...rowFor(c, doc)).run(); try { await emitEvents(env, ctx, c, doc, existing, user); } catch (e) { console.log('notify failed', e.message); } return json(doc);
    }
    if (method === 'DELETE') { if (!existing) return json({ ok: true }); if (!canDelete(c, existing, user, onProject)) throw fail('Your role cannot delete this record.', 403); await env.DB.prepare('delete from docs where collection = ? and id = ?').bind(c, id).run(); return json({ ok: true }); }
  }
  throw fail('No such endpoint.', 404);
}
async function logActivity(env, u, text) { const id = 'act-' + randomToken().slice(0, 10); const doc = { id, by: u.personId || u.email, text, at: now(), projectId: null }; await env.DB.prepare(UPSERT).bind(...rowFor('activity', doc)).run(); }
function requireRole(u, roles) { if (!roles.includes(u.role)) throw fail('Your role cannot do this.', 403); }
