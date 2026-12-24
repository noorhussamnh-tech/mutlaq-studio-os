/* Mutlaq Studio Absolute Wizard — application shell: boot, auth, session, routing, palette, quick create, modals. */
(function () {
  'use strict';
  const MSO = window.MSO; const { h, t, fmt, esc, store, engine: E, icon } = MSO;
  const CFG = window.MSO_CONFIG || {};
  MSO.views = {};
  MSO.ui = {};
  const NAV = [
    { id: 'overview', icon: 'overview' }, { id: 'pipeline', icon: 'pipeline' }, { id: 'workspace', icon: 'workspace' }, { id: 'review', icon: 'review' }, { id: 'leave', icon: 'leave' },
    { id: 'brands', icon: 'brands' }, { id: 'resources', icon: 'resources' }, { id: 'calendar', icon: 'calendar' }, { id: 'finance', icon: 'finance' },
    { id: 'integrations', icon: 'integrations' }, { id: 'settings', icon: 'settings' }
  ];
  const ROLE_HOME = { ceo: 'overview', pm: 'pipeline', accountant: 'finance', designer: 'workspace', freelancer: 'workspace' };

  /* ---------- theme ---------- */
  let theme = 'light'; try { theme = localStorage.getItem('mso.theme') || 'light'; } catch (e) {}
  let typeface = 'heritage'; try { typeface = localStorage.getItem('mso.type') || 'heritage'; } catch (e) {}
  MSO.typeface = () => typeface; MSO.setTypeface = (v) => { typeface = v; try { localStorage.setItem('mso.type', v); } catch (e) {} document.documentElement.setAttribute('data-type', v); };
  document.documentElement.setAttribute('data-type', typeface);
  MSO.setTheme = (v) => { theme = v; try { localStorage.setItem('mso.theme', v); } catch (e) {} if (v === 'system') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', v); const lg = document.getElementById('brand-logo'); if (lg) lg.src = MSO.logoSrc(); };
  MSO.logoSrc = () => MSO.isDark() ? 'assets/mutlaq-logo-white.png' : 'assets/mutlaq-logo-dark.png';
  MSO.theme = () => theme;
  MSO.isDark = () => theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);

  /* ---------- toasts / modals / drawers ---------- */
  MSO.toast = (msg, kind = '') => { const el = h('div', { class: 'toast ' + kind, text: msg }); document.getElementById('toasts').append(el); setTimeout(() => { el.style.opacity = 0; el.style.transition = 'opacity .3s'; setTimeout(() => el.remove(), 300); }, 3200); };
  let openLayers = [];
  function layer(el) { document.body.append(el); openLayers.push(el); const esc_ = (e) => { if (e.key === 'Escape') { close(); } }; const close = () => { el.remove(); openLayers = openLayers.filter(x => x !== el); document.removeEventListener('keydown', esc_); el.dispatchEvent(new Event('closed')); }; document.addEventListener('keydown', esc_); return close; }
  MSO.modal = function ({ title, body, footer, wide, narrow, onClose }) {
    const scrim = h('div', { class: 'scrim' }); const box = h('div', { class: 'modal' + (wide ? ' wide' : '') + (narrow ? ' narrow' : ''), role: 'dialog', 'aria-modal': 'true' });
    const closeBtn = h('button', { class: 'iconbtn', 'aria-label': t('close'), html: icon('x') });
    box.append(h('div', { class: 'mhead' }, h('h2', { text: title }), closeBtn));
    const mb = h('div', { class: 'mbody' }); box.append(mb); if (typeof body === 'function') body(mb); else mb.append(body);
    if (footer) { const mf = h('div', { class: 'mfoot' }); mf.append(...(Array.isArray(footer) ? footer : [footer])); box.append(mf); }
    scrim.append(box); const close = layer(scrim); scrim.addEventListener('closed', () => onClose && onClose());
    closeBtn.onclick = close; scrim.addEventListener('mousedown', e => { if (e.target === scrim) close(); });
    setTimeout(() => { const f = box.querySelector('input,select,textarea,button.primary'); f && f.focus(); }, 30);
    return { close, el: box, body: mb };
  };
  MSO.drawer = function ({ title, subtitle, body, actions }) {
    const scrim = h('div', { class: 'scrim', style: { placeItems: 'stretch', padding: 0, background: 'rgba(0,28,32,.3)' } });
    const d = h('div', { class: 'drawer', role: 'dialog' }); const closeBtn = h('button', { class: 'iconbtn', 'aria-label': t('close'), html: icon('x') });
    const head = h('div', { class: 'dhead' }, h('div', { class: 'grow' }, typeof title === 'string' ? h('h2', { text: title }) : title, subtitle ? (typeof subtitle === 'string' ? h('div', { class: 'muted small mt-sm', text: subtitle }) : subtitle) : null), h('div', { class: 'row' }, ...(actions || []), closeBtn));
    const db = h('div', { class: 'dbody' }); d.append(head, db); if (typeof body === 'function') body(db); else db.append(body);
    scrim.append(d); const close = layer(scrim); closeBtn.onclick = close; scrim.addEventListener('mousedown', e => { if (e.target === scrim) close(); });
    return { close, el: d, body: db, rerender: (fn) => { db.innerHTML = ''; fn(db); } };
  };
  MSO.confirm = (msg, { ok = 'OK', danger = false } = {}) => new Promise(res => { const m = MSO.modal({ title: msg, narrow: true, body: h('div'), footer: [h('button', { class: 'btn', text: t('cancel'), onclick: () => { m.close(); res(false); } }), h('button', { class: 'btn primary' + (danger ? ' danger' : ''), text: ok, onclick: () => { m.close(); res(true); } })], onClose: () => res(false) }); });
  MSO.prompt = (title, fields, values = {}, { ok, wide } = {}) => new Promise(res => { const f = MSO.form(fields, values); let done = false; const m = MSO.modal({ title, wide, body: f.el, footer: [h('button', { class: 'btn', text: t('cancel'), onclick: () => m.close() }), h('button', { class: 'btn primary', text: ok || t('save'), onclick: () => { if (!f.el.reportValidity || f.el.reportValidity()) { done = true; const v = f.values(); m.close(); res(v); } } })], onClose: () => { if (!done) res(null); } }); });

  /* ---------- forms ---------- */
  // fields: [{k, label, type:'text'|'number'|'date'|'select'|'textarea'|'multiselect'|'checkbox', options:[{v,l}], required, step, full, placeholder, help}]
  MSO.form = function (fields, values = {}) {
    const el = h('form', { class: 'form', onsubmit: e => e.preventDefault() }); const inputs = {};
    for (const f of fields) {
      let input;
      const v = values[f.k];
      if (f.type === 'select') { input = h('select', { class: 'input', id: 'f_' + f.k }, ...(f.options || []).map(o => h('option', { value: o.v, selected: String(o.v) === String(v ?? '') }, o.l)));
        if (f.onAdd) { input.append(h('option', { value: '__new__', text: f.addLabel || '+ New…' })); let prev = input.value; input.addEventListener('change', async () => { if (input.value !== '__new__') { prev = input.value; if (f.onChange) f.onChange(input.value, el); return; } input.value = prev; const o = await f.onAdd(); if (!o) return; input.insertBefore(h('option', { value: o.v, text: o.l, selected: true }), input.lastElementChild); input.value = o.v; prev = o.v; if (f.onChange) f.onChange(o.v, el); }); }
        else if (f.onChange) input.addEventListener('change', () => f.onChange(input.value, el)); }
      else if (f.type === 'multiselect') { input = h('div', { class: 'chips', id: 'f_' + f.k }); if (!(f.options || []).length) input.append(h('span', { class: 'tiny muted', text: 'Nobody to choose yet.' })); const sel = new Set(v || []); for (const o of f.options || []) { const c = h('button', { type: 'button', class: 'chip' + (sel.has(o.v) ? ' on' : ''), text: o.l, onclick: () => { c.classList.toggle('on'); } }); c.dataset.v = o.v; input.append(c); } if (f.onAdd) { const addc = h('button', { type: 'button', class: 'chip ghost', text: f.addLabel || '+ Add', onclick: async () => { const o = await f.onAdd(); if (!o) return; const c = h('button', { type: 'button', class: 'chip on', text: o.l, onclick: () => c.classList.toggle('on') }); c.dataset.v = o.v; input.insertBefore(c, addc); input.querySelector('.tiny.muted')?.remove(); } }); input.append(addc); } input.values = () => [...input.querySelectorAll('.chip.on')].map(c => c.dataset.v); }
      else if (f.type === 'textarea') input = h('textarea', { class: 'input', id: 'f_' + f.k, placeholder: f.placeholder || '', text: v ?? '', rows: f.rows || 3 });
      else if (f.type === 'file') { input = h('input', { class: 'input', id: 'f_' + f.k, type: 'file', accept: f.accept || '' }); input._val = ''; input.addEventListener('change', () => { const file = input.files && input.files[0]; if (!file) { input._val = ''; return; } if (file.size > 1.5e6 && !f.asText) { MSO.toast('Preview must be under 1.5 MB', 'bad'); input.value = ''; return; } const r = new FileReader(); r.onload = () => { input._val = r.result; }; if (f.asText) r.readAsText(file); else r.readAsDataURL(file); }); }
      else if (f.type === 'color') input = h('input', { class: 'input color', id: 'f_' + f.k, type: 'color', value: v || '#345CFF' });
      else if (f.type === 'checkbox') { input = h('button', { type: 'button', class: 'switch' + (v ? ' on' : ''), id: 'f_' + f.k, role: 'switch', 'aria-checked': String(!!v), onclick: () => { input.classList.toggle('on'); input.setAttribute('aria-checked', input.classList.contains('on')); } }); }
      else input = h('input', { class: 'input', id: 'f_' + f.k, type: f.type || 'text', value: v ?? '', placeholder: f.placeholder || '', step: f.step, min: f.min, required: f.required });
      inputs[f.k] = { f, input };
      el.append(h('div', { class: 'field' + (f.full ? ' full' : '') }, h('label', { for: 'f_' + f.k, text: f.label + (f.required ? ' *' : '') }), input, f.help ? h('div', { class: 'tiny muted', text: f.help }) : null));
    }
    return { el, inputs, values() { const out = {}; for (const [k, { f, input }] of Object.entries(inputs)) { if (f.type === 'multiselect') out[k] = input.values(); else if (f.type === 'checkbox') out[k] = input.classList.contains('on'); else if (f.type === 'number') out[k] = input.value === '' ? null : Number(input.value); else if (f.type === 'file') out[k] = input._val || ''; else out[k] = input.value; } return out; } };
  };

  /* ---------- shared UI pieces ---------- */
  const U = MSO.ui;
  U.avatar = (p, size = '') => { const person = typeof p === 'string' ? E.person(p) : p; return h('span', { class: 'avatar ' + size, style: { background: person?.color || 'var(--ink)' }, title: person?.name || '', text: fmt.initials(person?.name || '?') }); };
  U.avatars = (ids) => h('span', { class: 'avstack' }, ...(ids || []).slice(0, 4).map(id => U.avatar(id, 'sm')));
  U.brandChip = (b) => { const brand = typeof b === 'string' ? E.brand(b) : b; return h('span', { class: 'brandchip' }, h('i', { style: { background: brand?.brandColor || 'var(--ink-faint)' } }), MSO.isRTL() && brand?.nameAr ? brand.nameAr : (brand?.name || '—')); };
  U.riskPill = (risk) => h('span', { class: 'pill ' + ({ critical: 'bad', high: 'pink', medium: 'warn', low: 'good' }[risk.level]), title: risk.reasons.join('. ') }, h('i'), t(risk.level));
  const STAGE_CLS = { 'New Request': '', 'Brief Received': '', 'Scope Confirmed': 'info', 'Assigned': 'info', 'In Progress': 'accent', 'Internal Review': 'warn', 'Client Review': 'pink', 'Revisions': 'warn', 'Approved': 'good', 'Delivered': 'good', 'Closed': 'ink' };
  U.stagePill = (stage) => h('span', { class: 'pill ' + (STAGE_CLS[stage] || ''), text: stage });
  const INV_CLS = { Draft: '', Issued: 'info', 'Partially Paid': 'warn', Paid: 'good', Overdue: 'bad', Cancelled: '' };
  U.invPill = (inv) => { const s = E.effectiveStatus(inv); return h('span', { class: 'pill ' + (INV_CLS[s] || ''), text: s }); };
  U.progress = (v, cls = '') => h('div', { class: 'prog ' + cls, title: v + '%' }, h('span', { style: { width: Math.min(100, v || 0) + '%' } }));
  U.money = (v, cur, opts) => h('span', { class: 'num', text: fmt.money(v, cur, opts) });
  U.hidden = () => h('span', { class: 'faint', title: 'Hidden for your role', html: icon('lock', 'sm') });
  U.tile = ({ k, v, n, cls = '', spark, delta, onclick }) => { const el = h('div', { class: 'tile ' + cls, onclick }, h('div', { class: 'k', text: k }), h('div', { class: 'v', html: v + (delta != null ? `<span class="delta ${delta >= 0 ? 'up' : 'down'}">${delta >= 0 ? '▲' : '▼'} ${esc(fmt.num(Math.abs(delta), 1))}%</span>` : '') }), n ? h('div', { class: 'n', text: n }) : null); if (spark) el.insertAdjacentHTML('beforeend', MSO.charts.spark(spark)); if (onclick) el.style.cursor = 'pointer'; return el; };
  U.card = (title, body, extra) => { const c = h('div', { class: 'card' }); if (title) c.append(h('div', { class: 'cardhead' }, h('h3', { text: title }), extra || null)); if (typeof body === 'string') c.insertAdjacentHTML('beforeend', body); else if (body) c.append(body); return c; };
  U.table = (cols, rows, { onRow, foot, empty } = {}) => {
    const wrap = h('div', { class: 'tablewrap' }); if (!rows.length) { wrap.append(h('div', { class: 'empty', text: empty || t('empty') })); return wrap; }
    const table = h('table'); table.append(h('thead', {}, h('tr', {}, ...cols.map(c => h('th', { class: c.r ? 'r' : '', text: c.l })))));
    const tb = h('tbody'); for (const r of rows) { const tr = h('tr', { class: onRow ? 'click' : '' }); for (const c of cols) { const cell = c.v(r); tr.append(h('td', { class: (c.r ? 'r ' : '') + (c.nowrap ? 'nowrap ' : '') + (c.cls || '') }, cell == null ? '—' : cell)); } if (onRow) tr.onclick = (e) => { if (e.target.closest('button,a,input,select,[contenteditable]')) return; onRow(r); }; tb.append(tr); }
    table.append(tb); if (foot) table.append(h('tfoot', {}, h('tr', {}, ...cols.map(c => h('td', { class: c.r ? 'r' : '' }, foot[c.k] ?? ''))))); wrap.append(table); return wrap;
  };
  U.inlineEdit = (value, onSave, { type = 'text', fmtFn } = {}) => { const el = h('span', { class: 'inline-edit', contenteditable: 'true', spellcheck: 'false', text: fmtFn ? fmtFn(value) : (value ?? '') }); el.addEventListener('focus', () => { el.textContent = value ?? ''; }); el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } if (e.key === 'Escape') { el.textContent = fmtFn ? fmtFn(value) : value; el.blur(); } }); el.addEventListener('blur', () => { const raw = el.textContent.trim(); const v = type === 'number' ? Number(raw.replace(/[^\d.-]/g, '')) : raw; if (String(v) !== String(value) && !(type === 'number' && isNaN(v))) { value = v; onSave(v); } el.textContent = fmtFn ? fmtFn(value) : value; }); return el; };
  U.empty = (msg) => h('div', { class: 'empty', text: msg || t('empty') });
  U.linkBtn = (href, label, ic) => href ? h('a', { class: 'btn sm', href, target: '_blank', rel: 'noopener', html: icon(ic || 'link', 'sm') + ' ' + esc(label) }) : null;
  U.sectionTabs = (tabs, active, onPick) => h('div', { class: 'tabs', role: 'tablist' }, ...tabs.map(tb => h('button', { role: 'tab', 'aria-selected': String(tb.id === active), text: tb.l, onclick: () => onPick(tb.id) })));
  U.chips = (items, active, onPick, { multi = false } = {}) => h('div', { class: 'chips' }, ...items.map(it => h('button', { class: 'chip' + ((multi ? active.has(it.v) : active === it.v) ? ' on' : ''), text: it.l, onclick: () => onPick(it.v) })));
  U.demoBadge = () => store.state.mode === 'demo' ? h('span', { class: 'pill lime', title: 'Illustrative sample data. Connect your studio to replace it.', text: t('demo') }) : null;
  U.personName = (id) => { const p = E.person(id); return p ? (MSO.isRTL() && p.nameAr ? p.nameAr : p.name) : (id === 'client' ? 'Client' : '—'); };
  U.pct = (v, dp = 0) => h('span', { class: 'num', text: fmt.pct(v, dp) });

  /* ---------- session / permissions ---------- */
  MSO.session = () => store.state.session;
  MSO.role = () => store.state.session?.viewAs || store.state.session?.role;
  MSO.trueRole = () => store.state.session?.role;
  MSO.viewAs = (role) => { const s = Object.assign({}, store.state.session); if (role && role !== s.role) s.viewAs = role; else delete s.viewAs; setSession(s); location.hash = ''; MSO.rerender(); };
  MSO.me = () => E.person(store.state.session?.personId);
  function setSession(s) { store.state.session = s; try { if (s) sessionStorage.setItem('mso.session', JSON.stringify(s)); else sessionStorage.removeItem('mso.session'); } catch (e) {} }

  /* ---------- Gmail adapter ---------- */
  MSO.gmail = {
    kind: 'none', _mcp: null, _token: null,
    async init() {
      if (window.claude?.use) { try { const mcp = await window.claude.use('mcp'); if (mcp) { this._mcp = mcp; this.kind = 'connector'; } } catch (e) {} }
      if (MSO.sb) { const { data } = await MSO.sb.auth.getSession(); if (data?.session?.provider_token) { this._token = data.session.provider_token; this.kind = 'google'; } }
      return this.kind;
    },
    available() { return this.kind !== 'none'; },
    async search(query, max = 15) {
      if (this.kind === 'connector') { const r = await this._mcp.callTool('Gmail', 'search_threads', { query, pageSize: max, view: 'THREAD_VIEW_SUMMARY' }); const p = r.payload || {}; return (p.threads || []).map(th => { const m = (th.messages || [])[0] || {}; return { id: th.id, subject: m.subject || th.subject || '(no subject)', from: m.sender || '', date: m.date || '', snippet: m.snippet || th.snippet || '', url: th.viewUrl || m.viewUrl || '' }; }); }
      if (this.kind === 'google') { const r = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/threads?maxResults=' + max + '&q=' + encodeURIComponent(query), { headers: { Authorization: 'Bearer ' + this._token } }); if (!r.ok) throw new Error('Gmail ' + r.status); const j = await r.json(); const out = []; for (const th of (j.threads || []).slice(0, max)) { const d = await (await fetch('https://gmail.googleapis.com/gmail/v1/users/me/threads/' + th.id + '?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date', { headers: { Authorization: 'Bearer ' + this._token } })).json(); const m = (d.messages || [])[0] || {}; const hdr = n => ((m.payload?.headers || []).find(x => x.name === n) || {}).value || ''; out.push({ id: th.id, subject: hdr('Subject'), from: hdr('From'), date: hdr('Date'), snippet: m.snippet || '', url: 'https://mail.google.com/mail/u/0/#inbox/' + th.id }); } return out; }
      throw new Error('Gmail is not connected');
    },
    async thread(id) {
      if (this.kind === 'connector') { const r = await this._mcp.callTool('Gmail', 'get_thread', { threadId: id, messageFormat: 'PLAIN_TEXT' }); return (r.payload?.messages || []).map(m => ({ id: m.id, subject: m.subject, from: m.sender, date: m.date, body: m.plaintextBody || m.snippet || '' })); }
      if (this.kind === 'google') { const d = await (await fetch('https://gmail.googleapis.com/gmail/v1/users/me/threads/' + id + '?format=full', { headers: { Authorization: 'Bearer ' + this._token } })).json(); const dec = s => { try { return decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))); } catch (e) { return ''; } }; return (d.messages || []).map(m => { const hdr = n => ((m.payload?.headers || []).find(x => x.name === n) || {}).value || ''; let body = ''; const walk = p => { if (!p) return; if (p.mimeType === 'text/plain' && p.body?.data) body += dec(p.body.data); (p.parts || []).forEach(walk); }; walk(m.payload); return { id: m.id, subject: hdr('Subject'), from: hdr('From'), date: hdr('Date'), body: body || m.snippet || '' }; }); }
      throw new Error('Gmail is not connected');
    },
    async draft({ to, subject, body }) {
      if (this.kind === 'connector') { const r = await this._mcp.callTool('Gmail', 'create_draft', { to: [to], subject, body }); return r.payload || {}; }
      if (this.kind === 'google') { const raw = btoa(unescape(encodeURIComponent(`To: ${to}\r\nSubject: ${subject}\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n${body}`))).replace(/\+/g, '-').replace(/\//g, '_'); const r = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/drafts', { method: 'POST', headers: { Authorization: 'Bearer ' + this._token, 'Content-Type': 'application/json' }, body: JSON.stringify({ message: { raw } }) }); if (!r.ok) throw new Error('Gmail ' + r.status); return r.json(); }
      throw new Error('Gmail is not connected');
    }
  };
  // Parse a bank notification (email or SMS text) into a transaction candidate. Conservative: returns null when unsure.
  MSO.parseBankText = function (text, meta = {}) {
    const s = (text || '').replace(/\s+/g, ' ');
    const m = s.match(/(credit(?:ed)?|debit(?:ed)?|purchase|transfer(?:red)?|received|paid|withdraw(?:al|n)?|deposit(?:ed)?)[^0-9]{0,40}?(SAR|AED|EGP|USD|KWD)\s?([\d,]+(?:\.\d{1,2})?)/i) || s.match(/(SAR|AED|EGP|USD|KWD)\s?([\d,]+(?:\.\d{1,2})?)[^a-z]{0,40}?(credit(?:ed)?|debit(?:ed)?|purchase|received|paid)/i);
    if (!m) return null;
    const words = m[1].match(/^[A-Z]{3}$/) ? { cur: m[1], amt: m[2], kind: m[3] } : { cur: m[2], amt: m[3], kind: m[1] };
    const amount = parseFloat(words.amt.replace(/,/g, '')); if (!amount) return null;
    const type = /credit|received|deposit/i.test(words.kind) ? 'credit' : 'debit';
    const acct = (s.match(/(?:acct|account|a\/c|card)\s*[:#]?\s*\*{0,4}\s*x*(\d{4})/i) || [])[1];
    const ref = (s.match(/\b(?:ref(?:erence)?|txn|trf)\s*[:#]?\s*([A-Z0-9-]{5,})/i) || [])[1] || '';
    const cp = (s.match(/(?:from|to|at|by)\s+([A-Z][A-Z0-9 &.-]{3,40}?)(?=\s+(?:ref|on|acct|account|card|\.|$))/i) || [])[1] || '';
    const date = (s.match(/\b(20\d{2}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/20\d{2})\b/) || [])[1];
    return { date: date ? (date.includes('/') ? date.split('/').reverse().join('-') : date) : (meta.date || MSO.today()), amount, currency: words.cur.toUpperCase(), type, maskedAccount: acct ? '•••• ' + acct : '', ref, counterparty: cp.trim(), raw: s.slice(0, 240), source: meta.source || 'gmail', verified: false };
  };

  /* ---------- boot ---------- */
  MSO.boot = async function () {
    const root = document.getElementById('root'); root.innerHTML = '<div class="empty" style="padding-top:30vh">Loading Mutlaq Studio Absolute Wizard…</div>';
    MSO.setLang(MSO.lang());
    // 1. claude.ai hosted page with shared database?
    if (window.claude?.use) {
      try { const db = await Promise.race([window.claude.use('db'), new Promise(r => setTimeout(() => r(null), 8000))]); if (db) { MSO.artifactDb = db; const adapter = MSO.ArtifactAdapter(db); const data = await adapter.loadAll(); if (data.projects && data.projects.length) { await store.init({ mode: 'artifact', loadAll: async () => data, save: adapter.save, remove: adapter.remove, saveSettings: adapter.saveSettings }); } } } catch (e) { console.warn('artifact db unavailable', e); }
    }
    // 2. Cloudflare Worker API on this host (or API_URL)?
    if (!store.state.ready && ['auto', 'cloudflare'].includes(CFG.BACKEND || 'auto') && !(CFG.BACKEND === 'auto' && CFG.SUPABASE_URL) && (location.protocol !== 'file:' || CFG.API_URL)) {
      try { const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 3000); const r = await fetch((CFG.API_URL || '') + '/api/health', { signal: ctl.signal, credentials: 'include' }); clearTimeout(tm); if (r.ok) { const hj = await r.json(); if (hj.ok) { const mine = (document.querySelector('script[src*="app.js?v="]')?.src.match(/v=(\d+)/) || [])[1]; if (hj.build && hj.build !== 'dev' && mine && hj.build !== mine && sessionStorage.getItem('mso.reloaded') !== hj.build) { sessionStorage.setItem('mso.reloaded', hj.build); location.reload(); return; } MSO._emailReady = !!hj.email; MSO.auth = cloudflareAuth(); await bootCloudflare(); return; } } } catch (e) { if (CFG.BACKEND === 'cloudflare') { renderAuth('The studio API is not reachable right now.'); return; } }
    }
    // 2b. Supabase site?
    if (!store.state.ready && CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY) {
      try { await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.1/dist/umd/supabase.min.js'); MSO.sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY); } catch (e) { console.warn('supabase load failed', e); }
    }
    if (MSO.sb) { MSO.auth = supabaseAuth(); await bootSupabase(); return; }
    // 3. Demo workspace
    if (!store.state.ready) await store.init(MSO.DemoAdapter());
    MSO.refreshLiveFx();
    await MSO.gmail.init();
    let s = null; try { s = JSON.parse(sessionStorage.getItem('mso.session') || 'null'); } catch (e) {}
    if (s && E.person(s.personId)) { setSession(s); renderShell(); } else renderAuth();
  };
  // Pull today's USD rates in the browser when there is no Worker to do it (demo on a static host, Supabase). Silently keeps the stored rates if blocked.
  MSO.refreshLiveFx = async function () {
    try { const r = await fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' }); if (!r.ok) return; const j = await r.json(); if (j.result !== 'success') return; const today = new Date().toISOString().slice(0, 10); const entry = { date: today, source: 'open.er-api.com', rates: j.rates }; const fx = store.state.fx || { history: [] }; const hist = (fx.history || []).filter(x => x.date !== today).concat([entry]).sort((a, b) => a.date.localeCompare(b.date)); store.state.fx = { latest: entry, history: hist }; store.emit({ type: 'fx' }); if (store.state.session) MSO.rerender(); } catch (e) { /* offline or blocked: keep stored rates */ }
  };
  function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('load ' + src)); document.head.append(s); }); }

  /* ---------- auth backends ---------- */
  MSO.api = async function (method, path, body) {
    const r = await fetch((CFG.API_URL || '') + '/api' + path, { method, credentials: 'include', headers: Object.assign({ 'content-type': 'application/json' }, MSO._apiToken ? { authorization: 'Bearer ' + MSO._apiToken } : {}), body: body == null ? undefined : JSON.stringify(body) });
    let data = null; try { data = await r.json(); } catch (e) {}
    if (r.status === 401 && path === '/auth/me') return null;
    if (!r.ok) { const e = new Error((data && data.error) || ('Request failed (' + r.status + ')')); e.status = r.status; throw e; }
    return data;
  };
  function cloudflareAuth() {
    return { kind: 'cloudflare', boot: bootCloudflare, catalogue: null,
      async loadCatalogue() { try { const c = await MSO.api('GET', '/auth/catalogue'); this.catalogue = c.teams || {}; } catch (e) { this.catalogue = {}; } },
      async signIn(email, password, remember = true) { try { const d = await MSO.api('POST', '/auth/login', { email, password, remember }); if (d.token && CFG.API_URL) { MSO._apiToken = d.token; try { (remember ? localStorage : sessionStorage).setItem('mso.token', d.token); } catch (e) {} } return {}; } catch (e) { return { error: e.message }; } },
      async signUp(email, password, name, req = {}) { try { const d = await MSO.api('POST', '/auth/signup', { email, password, name, role: req.role || '', team: req.team || '', title: req.title || '' }); if (d.token && CFG.API_URL) { MSO._apiToken = d.token; try { localStorage.setItem('mso.token', d.token); } catch (e) {} } return { created: true, signedIn: true, firstUser: d.firstUser }; } catch (e) { return { error: e.message }; } },
      async signOut() { try { await MSO.api('POST', '/auth/logout'); } catch (e) {} MSO._apiToken = null; try { localStorage.removeItem('mso.token'); } catch (e) {} } };
  }
  function supabaseAuth() {
    return { kind: 'supabase', boot: bootSupabase, google: !!CFG.GOOGLE_GMAIL_SCOPES,
      async signIn(email, password) { const { error } = await MSO.sb.auth.signInWithPassword({ email, password }); return error ? { error: error.message } : {}; },
      async signUp(email, password) { const { error } = await MSO.sb.auth.signUp({ email, password }); return error ? { error: error.message } : { created: true, signedIn: false }; },
      async signOut() { await MSO.sb.auth.signOut(); },
      googleSignIn() { return MSO.sb.auth.signInWithOAuth({ provider: 'google', options: { scopes: CFG.GOOGLE_GMAIL_SCOPES, queryParams: { access_type: 'offline', prompt: 'consent' }, redirectTo: location.origin + location.pathname } }); } };
  }
  async function bootCloudflare() {
    try { MSO._apiToken = CFG.API_URL ? (localStorage.getItem('mso.token') || sessionStorage.getItem('mso.token')) : null; } catch (e) {}
    let me; try { me = await MSO.api('GET', '/auth/me'); } catch (e) { renderAuth('The studio API is not reachable: ' + e.message); return; }
    if (!me || !me.user) { if (!MSO.auth.catalogue) await MSO.auth.loadCatalogue(); renderAuth(); return; }
    const u = me.user; if (!u.role) { renderPending(u); return; }
    await store.init(MSO.CloudflareAdapter(MSO.api));
    if (!store.state.settings) { const d = JSON.parse(JSON.stringify(window.DEMO_DATA.settings)); Object.assign(d, { bankAccounts: [], holidays: [], allowedSenders: [] }); d.studio = Object.assign(d.studio, { name: 'Your studio', nameAr: '', legalName: '', address: '', taxId: '', email: u.email, phone: '' }); store.state.settings = d; if (u.role === 'ceo') { try { await store.adapter.saveSettings(d); } catch (e) {} } }
    // Studios created before the clean defaults inherited sample bank accounts and holidays; drop them once if no bank data was ever recorded.
    { const st = store.state.settings; const demoIds = ['acc-rjh', 'acc-enbd', 'acc-cib']; if (st && (st.bankAccounts || []).some(a => demoIds.includes(a.id)) && !store.list('transactions').length && u.role === 'ceo') { st.bankAccounts = st.bankAccounts.filter(a => !demoIds.includes(a.id)); st.allowedSenders = (st.allowedSenders || []).filter(x => !/alrajhi|emiratesnbd|cibeg|^CIB$/i.test(x)); st.holidays = (st.holidays || []).filter(hd => !['2027-02-22', '2027-03-20'].includes(hd.date)); try { await store.adapter.saveSettings(st); } catch (e) {} } }
    setSession({ personId: u.personId, role: u.role, email: u.email, name: u.displayName || u.email, userId: u.id, source: 'cloudflare', notifyEmail: u.notifyEmail || 'instant' });
    await MSO.gmail.init();
    renderShell();
  }

  async function bootSupabase() {
    const sb = MSO.sb;
    const { data: { session } } = await sb.auth.getSession();
    if (!session) { renderAuth(); sb.auth.onAuthStateChange((ev, s) => { if (s && !store.state.session) bootSupabase(); }); return; }
    // Member row: role + person link
    const { data: member, error } = await sb.rpc('mso_my_membership');
    if (error) { renderAuth('Could not load your membership: ' + error.message); return; }
    if (!member || !member.role) { renderPending(session.user.email); return; }
    await store.init(MSO.SupabaseAdapter(sb)); MSO.refreshLiveFx();
    if (!store.state.settings) { store.state.settings = JSON.parse(JSON.stringify(window.DEMO_DATA.settings)); store.state.settings.studio.name = 'Your studio'; }
    setSession({ personId: member.person_id, role: member.role, email: session.user.email, name: member.display_name || session.user.email, source: 'supabase' });
    await MSO.gmail.init();
    renderShell();
  }

  function renderPending(u) {
    const email = typeof u === 'string' ? u : u.email; const declined = u && u.status === 'declined';
    const root = document.getElementById('root'); root.innerHTML = '';
    const box = h('div', { class: 'box' }, h('h2', { text: declined ? 'Access not granted' : 'Waiting for approval' }));
    if (declined) box.append(h('p', { class: 'muted' }, `Your request was declined${u.declineReason ? ': ' + u.declineReason : ''}. Speak to the studio director if you think this is a mistake.`));
    else { box.append(h('p', { class: 'muted' }, `You are signed in as ${email}. The studio director has been notified and will approve your access shortly. This page refreshes on its own.`)); if (u && u.requestedTitle) box.append(h('div', { class: 'callout' }, h('b', { text: 'Your request · ' }), `${u.requestedTitle}${u.requestedTeam ? ' · ' + u.requestedTeam : ''}`)); }
    box.append(h('div', { class: 'row' }, h('button', { class: 'btn', text: t('sign_out'), onclick: async () => { await MSO.auth.signOut(); location.reload(); } }), declined ? null : h('button', { class: 'btn ghost', text: 'Check again', onclick: () => MSO.auth.boot() })));
    root.append(h('div', { class: 'auth' }, authArt(), h('div', { class: 'panel' }, box)));
    if (!declined && MSO.auth?.kind === 'cloudflare') { clearTimeout(renderPending._t); renderPending._t = setTimeout(async () => { try { const me = await MSO.api('GET', '/auth/me'); if (me?.user?.role) { MSO.toast('Access granted. Welcome!', 'good'); MSO.auth.boot(); } else renderPending(me?.user || u); } catch (e) { renderPending(u); } }, 20000); }
  }
  function authArt() {
    return h('div', { class: 'art' }, h('div', {}, h('div', { class: 'row', style: { gap: '12px' } }, h('img', { src: 'assets/mutlaq-logo-white.png', alt: 'Mutlaq', style: { height: '44px', width: 'auto' } }), h('div', {}, h('div', { style: { fontWeight: '800', fontSize: '17px', letterSpacing: '-.03em' }, text: 'Mutlaq Studio' }), h('div', { class: 'poweredby wordmark', text: 'Absolute Wizard' }), h('div', { class: 'poweredby', text: 'Creative Operations & BI' })))),
      h('div', {}, h('h1', { text: 'Design. Impress. Measure impact.' }), h('p', { text: 'One source of truth for creative production, client servicing, resourcing, invoicing and cash flow. Built for a studio, not a corporation.' }), h('div', { class: 'mantra' }, h('span', { text: 'DESIGN' }), h('span', { text: 'IMPRESS' }), h('span', { text: 'MEASURE IMPACT' }))),
      h('div', { class: 'tiny', style: { color: 'rgba(255,255,255,.5)' }, text: 'Creative Operations & Business Intelligence Platform' }));
  }
  function renderAuth(err) {
    const root = document.getElementById('root'); root.innerHTML = '';
    const box = h('div', { class: 'box' });
    const rm = location.hash.match(/^#reset=([A-Za-z0-9_-]+)/);
    if (rm && MSO.auth && MSO.auth.kind === 'cloudflare') {
      const f = MSO.form([{ k: 'p1', label: 'New password (8+ characters)', type: 'password', required: true, full: true }, { k: 'p2', label: 'Repeat it', type: 'password', required: true, full: true }]); f.el.querySelectorAll('input').forEach(i => i.setAttribute('autocomplete', 'new-password'));
      const msg = h('div', { class: 'small', style: { color: 'var(--bad)' } });
      const ok = h('button', { class: 'btn primary', style: { height: '40px' }, text: 'Set new password', onclick: async () => { const v = f.values(); if (v.p1.length < 8) return (msg.textContent = 'Use at least 8 characters.'); if (v.p1 !== v.p2) return (msg.textContent = 'The two passwords differ.'); ok.disabled = true; try { await MSO.api('POST', '/auth/reset', { token: rm[1], password: v.p1 }); location.hash = ''; renderAuth(); const m = document.querySelector('.box .small'); if (m) { m.style.color = 'var(--good)'; m.textContent = 'Password changed. Sign in with it now.'; } } catch (e) { msg.textContent = e.message; ok.disabled = false; } } });
      box.append(h('div', {}, h('h2', { text: 'Choose a new password' }), h('p', { class: 'muted small', text: 'This link works once and for two hours.' })), f.el, msg, ok, h('button', { class: 'btn ghost small', text: 'Back to sign in', onclick: () => { location.hash = ''; renderAuth(); } }));
      root.append(h('div', { class: 'auth' }, MSO.authArt ? MSO.authArt() : null, box)); return;
    }
    if (MSO.auth) {
      const f = MSO.form([{ k: 'email', label: t('email'), type: 'email', required: true, full: true, placeholder: 'you@studio.com' }, { k: 'password', label: t('password'), type: 'password', required: true, full: true }, { k: 'remember', label: 'Remember me on this device for 30 days', type: 'checkbox', full: true }], { remember: true });
      // New-account fields, revealed by "Create an account"
      const cat = MSO.auth.catalogue || {}; const teams = Object.keys(cat); const ROLE_PICK = [['pm', 'Project Manager', 'Runs projects: pipeline, review, resourcing'], ['designer', 'Designer / Creative', 'My workspace, briefs, tasks, submissions'], ['freelancer', 'Freelancer', 'Only the projects assigned to you'], ['accountant', 'Accountant', 'Invoices, receivables, cash']];
      const teamSel = h('select', { class: 'input', id: 'f_team' }, h('option', { value: '', text: 'Choose the role you need…' }), ...ROLE_PICK.map(([v, l, d]) => h('option', { value: v, text: l + ' · ' + d })));
      const titleSel = h('input', { class: 'input', id: 'f_title', list: 'title-suggest', placeholder: 'Your title, e.g. Senior Designer', autocomplete: 'organization-title' }); const dl = h('datalist', { id: 'title-suggest' }, ...Object.values(cat).flat().map(x => h('option', { value: x })));
      teamSel.onchange = () => { const team = { pm: 'Client services', accountant: 'Finance', designer: 'Creative', freelancer: 'Freelance' }[teamSel.value]; dl.innerHTML = ''; (cat[team] || Object.values(cat).flat()).forEach(x => dl.append(h('option', { value: x }))); };
      const nameIn = h('input', { class: 'input', id: 'f_name', placeholder: 'e.g. Sara Al-Dossary' });
      const extra = h('div', { class: 'form', style: { display: 'none' } }, h('div', { class: 'field full' }, h('label', { for: 'f_name', text: 'Your name *' }), nameIn), h('div', { class: 'field full' }, h('label', { for: 'f_team', text: 'Role you are asking for *' }), teamSel), h('div', { class: 'field full' }, h('label', { for: 'f_title', text: 'Your title' }), titleSel, dl), h('p', { class: 'tiny muted full', text: 'The director approves the request and can change the role before granting access. The first account on a new studio becomes Director automatically.' }));
      let creating = false;
      const msg = h('div', { class: 'small', style: { color: 'var(--bad)' }, text: err || '' });
      const go = h('button', { class: 'btn primary', text: t('sign_in'), style: { height: '40px' } });
      const signup = h('button', { class: 'btn ghost', text: 'Create an account' });
      go.onclick = async () => { if (creating) return; const v = f.values(); if (!v.email || !v.password) return; go.textContent = t('signing_in'); go.disabled = true; const { error } = await MSO.auth.signIn(v.email, v.password, v.remember !== false); if (error) { msg.style.color = 'var(--bad)'; msg.textContent = error; go.textContent = t('sign_in'); go.disabled = false; } else MSO.auth.boot(); };
      signup.onclick = async () => {
        if (!creating) { creating = true; extra.style.display = ''; signup.textContent = 'Create my account'; signup.className = 'btn primary'; go.className = 'btn ghost'; go.textContent = 'I already have an account'; box.querySelector('h2').textContent = 'Join the studio'; nameIn.focus(); return; }
        const v = f.values(); if (!v.email || !v.password) { msg.style.color = 'var(--bad)'; msg.textContent = 'Enter an email and a password (8+ characters) first.'; return; }
        if (!nameIn.value.trim()) { msg.style.color = 'var(--bad)'; msg.textContent = 'Please enter your name.'; return; }
        if (!teamSel.value && !MSO.auth.firstStudio) { msg.style.color = 'var(--bad)'; msg.textContent = 'Choose the role you are asking for.'; return; }
        signup.disabled = true; const r = await MSO.auth.signUp(v.email, v.password, nameIn.value.trim(), { role: teamSel.value, title: titleSel.value.trim() }); signup.disabled = false;
        if (r.error) { msg.style.color = 'var(--bad)'; msg.textContent = r.error; } else if (r.signedIn) { msg.style.color = 'var(--good)'; msg.textContent = r.firstUser ? 'Welcome, Director. Setting up your studio…' : 'Request sent.'; MSO.auth.boot(); } else { msg.style.color = 'var(--good)'; msg.textContent = 'Account created. If email confirmation is on, check your inbox; otherwise sign in now.'; } };
      go.addEventListener('click', () => { if (creating) { creating = false; extra.style.display = 'none'; signup.textContent = 'Create an account'; signup.className = 'btn ghost'; go.className = 'btn primary'; go.textContent = t('sign_in'); box.querySelector('h2').textContent = 'Welcome back'; } }, true);
      // Let the browser's password manager do its job: a real form, proper autocomplete hints, last email remembered.
      const emailIn = f.el.querySelector('#f_email'), pwIn = f.el.querySelector('#f_password'); emailIn.setAttribute('autocomplete', 'username'); emailIn.name = 'email'; pwIn.setAttribute('autocomplete', 'current-password'); pwIn.name = 'password'; f.el.setAttribute('method', 'post'); f.el.setAttribute('action', '#');
      try { const last = localStorage.getItem('mso.lastEmail'); if (last && !emailIn.value) { emailIn.value = last; setTimeout(() => pwIn.focus(), 50); } } catch (e) {}
      f.el.onsubmit = e => { e.preventDefault(); (creating ? signup : go).click(); }; const submitHidden = h('button', { type: 'submit', style: { display: 'none' } }); f.el.append(submitHidden);
      const origGo = go.onclick; go.onclick = async () => { const v = f.values(); try { if (v.remember !== false && v.email) localStorage.setItem('mso.lastEmail', v.email.trim()); } catch (e) {} return origGo(); };
      const forgot = h('button', { type: 'button', class: 'btn ghost small', text: 'Forgot password?', onclick: async () => { const v = await MSO.prompt('Reset your password', [{ k: 'email', label: 'Your studio email', type: 'email', required: true, full: true }], { email: emailIn.value }, { ok: 'Send' }); if (!v) return; try { const r = await MSO.api('POST', '/auth/forgot', { email: v.email.trim() }); msg.style.color = 'var(--good)'; msg.textContent = r.via === 'email' ? 'If that email has an account, a reset link is on its way. It works for two hours.' : 'The director has been notified and will set a temporary password for you.'; } catch (e) { msg.style.color = 'var(--bad)'; msg.textContent = e.message; } } });
      box.append(h('div', {}, h('h2', { text: 'Welcome back' }), h('p', { class: 'muted small', text: 'Sign in with your studio email and password.' })), f.el, extra, msg, go, h('div', { class: 'row between' }, signup, MSO.auth.kind === 'cloudflare' ? forgot : null));
      if (MSO.auth.google) box.append(h('button', { class: 'btn', html: icon('mail') + ' Continue with Google (adds Gmail access)', onclick: () => MSO.auth.googleSignIn() }));
      if (CFG.ALLOW_DEMO) box.append(h('div', { class: 'divider' }), h('button', { class: 'btn ghost small', text: 'Explore the demo workspace instead', onclick: async () => { MSO.sb = null; MSO.auth = null; await store.init(MSO.DemoAdapter()); renderAuth(); } }));
    } else {
      const roles = [['ceo', 'Raghda', 'Studio command center, finance and BI'], ['pm', 'Sara Al-Dossary', 'Pipeline, review, resourcing'], ['accountant', 'Omar Fathy', 'Invoices, receivables, cash flow'], ['designer', 'Layla Haddad', 'My workspace, briefs, submissions'], ['freelancer', 'Rami Saleh', 'Assigned projects only, no studio data']];
      box.append(h('div', {}, h('h2', { text: 'Demo workspace' }), h('p', { class: 'muted small', text: t('enter_demo') + ':' })),
        h('div', { class: 'roles' }, ...roles.map(([role, name, sub]) => { const p = store.list('people').find(x => x.name === name); return h('button', { onclick: () => { setSession({ personId: p.id, role, name: p.name, email: p.email, source: 'demo' }); renderShell(); } }, U.avatar(p), h('div', {}, h('div', { class: 'rt', text: name + ' · ' + t('role_' + role) }), h('div', { class: 'rs', text: sub }))); })),
        h('p', { class: 'tiny muted', text: 'Illustrative data. The deployed site signs people in with email and password and keeps real studio records in its own database.' }));
      if (store.state.mode === 'artifact') box.append(h('p', { class: 'tiny muted', text: 'This hosted preview shares one workspace among everyone who can open it.' }));
    }
    root.append(h('div', { class: 'auth' }, authArt(), h('div', { class: 'panel' }, box)));
  }
  MSO.signOut = async () => { setSession(null); if (MSO.auth) await MSO.auth.signOut(); location.hash = ''; location.reload(); };

  /* ---------- shell ---------- */
  let collapsed = false; try { collapsed = localStorage.getItem('mso.rail') === '1'; } catch (e) {}
  let current = { view: null, params: null };
  MSO.go = (view, params) => { current.params = params || null; if (location.hash.slice(1) === view) render(); else location.hash = view; };
  MSO.params = () => current.params;
  function renderShell() {
    const root = document.getElementById('root'); root.innerHTML = '';
    const role = MSO.role(); const me = MSO.me();
    const app = h('div', { class: 'app' + (collapsed ? ' collapsed' : '') }); app.id = 'app';
    const nav = h('nav', { class: 'nav' });
    const brand = h('div', { class: 'brand' }, h('img', { class: 'mark logo', id: 'brand-logo', src: MSO.logoSrc(), alt: 'Mutlaq' }), h('div', { class: 'grow' }, h('div', { class: 'name', text: MSO.isRTL() ? 'مطلق ستوديو' : 'Mutlaq Studio' }), h('div', { class: 'sub wordmark', text: MSO.isRTL() ? 'أبسولوت ويزارد' : 'Absolute Wizard' }), h('div', { class: 'sub tagline', text: t('tagline') })));
    const rail = h('aside', { class: 'rail' }, brand, nav, h('div', { class: 'rail-foot' },
      h('button', { class: 'nav-collapse iconbtn', title: 'Collapse', html: icon('menu'), onclick: () => { collapsed = !collapsed; app.classList.toggle('collapsed', collapsed); try { localStorage.setItem('mso.rail', collapsed ? '1' : '0'); } catch (e) {} } }),
      h('div', { class: 'user', onclick: () => userMenu() }, U.avatar(me), h('div', { class: 'txt grow truncate' }, h('div', { class: 'semi small truncate', text: me?.name || store.state.session.name }), h('div', { class: 'tiny muted truncate', text: t('role_' + role) })))));
    const crumbs = h('div', { class: 'crumbs' });
    const search = h('div', { class: 'searchbox', onclick: () => openPalette(), role: 'button', tabindex: '0', html: icon('search') + `<span class="ph">${esc(t('search'))}</span><kbd>⌘K</kbd>` });
    const timerSlot = h('div', { id: 'timer-slot' });
    const quick = h('button', { class: 'btn primary sm', html: icon('plus', 'sm') + ' ' + esc(t('quick')), onclick: () => quickCreate() });
    const themeBtn = h('button', { class: 'themetoggle', title: 'Switch between light and dark', 'aria-label': 'Theme', html: icon(MSO.isDark() ? 'sun' : 'moon') + '<span>' + (MSO.isDark() ? esc(t('light')) : esc(t('dark'))) + '</span>', onclick: () => { MSO.setTheme(MSO.isDark() ? 'light' : 'dark'); themeBtn.innerHTML = icon(MSO.isDark() ? 'sun' : 'moon') + '<span>' + (MSO.isDark() ? esc(t('light')) : esc(t('dark'))) + '</span>'; render(); } });
    const langBtn = h('button', { class: 'btn ghost sm', text: t('lang'), onclick: () => { MSO.setLang(MSO.isRTL() ? 'en' : 'ar'); renderShell(); } });
    const menuBtn = h('button', { class: 'iconbtn mobilemenu', html: icon('menu'), onclick: () => { app.classList.add('rail-open'); const sc = h('div', { class: 'scrim rail', onclick: () => { app.classList.remove('rail-open'); sc.remove(); } }); app.append(sc); } });
    const bell = MSO.notifBell(); setTimeout(() => MSO.notif.start(), 300); const top = h('header', { class: 'topbar' }, menuBtn, crumbs, search, timerSlot, quick, bell, langBtn, themeBtn);
    const main = h('main', { class: 'main' }); main.id = 'main';
    app.append(rail, top, main); root.append(app);
    MSO.shell = { app, nav, crumbs, main, timerSlot };
    buildNav();
    window.onhashchange = render; render(); MSO.renderTimer();
    store.subscribe((ev) => { if (ev.type !== 'init') { buildNav(); if (ev.type !== 'upsert' || ev.collection !== 'activity') scheduleRender(); } });
  }
  let rt = null; function scheduleRender() { clearTimeout(rt); rt = setTimeout(() => render(true), 60); }
  function buildNav() {
    const { nav } = MSO.shell; nav.innerHTML = ''; const role = MSO.role(); const route = currentRoute();
    const alerts = MSO.can('overview') ? E.alerts().filter(a => ['critical', 'high'].includes(a.sev)).length : 0;
    const pending = role === 'pm' || role === 'ceo' ? store.list('submissions').filter(s => s.status === 'internal_review').length : MSO.isExternal(role) ? store.list('submissions').filter(s => s.personId === MSO.session().personId && s.status === 'revisions').length : 0;
    const groups = [['Studio', ['overview', 'pipeline', 'workspace', 'review', 'leave']], ['Accounts', ['brands', 'resources', 'calendar']], ['Business', ['finance']], ['System', ['integrations', 'settings']]];
    for (const [label, ids] of groups) { const items = ids.filter(id => MSO.can(id, role)); if (!items.length) continue; nav.append(h('div', { class: 'navsec', text: label })); for (const id of items) { const n = NAV.find(x => x.id === id); const a = h('a', { href: '#' + id, class: route === id ? 'active' : '', html: icon(n.icon) + `<span>${esc(t('nav_' + id))}</span>` }); if (id === 'overview' && alerts) a.append(h('span', { class: 'badge', text: alerts })); if (id === 'review' && pending) a.append(h('span', { class: 'badge', text: pending })); if (id === 'leave' && ['ceo', 'pm'].includes(role)) { const lp = store.list('leaveRequests').filter(x => x.status === 'pending').length; if (lp) a.append(h('span', { class: 'badge', text: lp })); } a.onclick = () => { MSO.shell.app.classList.remove('rail-open'); document.querySelector('.scrim.rail')?.remove(); }; nav.append(a); } }
  }
  function currentRoute() { const hsh = location.hash.slice(1); const [v] = hsh.split('-'); const full = hsh; if (MSO.views[full]) return full; if (MSO.views[v]) return v; return ROLE_HOME[MSO.role()] || 'overview'; }
  function render(soft) {
    if (!MSO.shell) return; const route = currentRoute(); const role = MSO.role();
    if (!MSO.can(route, role)) { location.hash = ROLE_HOME[role]; return; }
    const view = MSO.views[route]; const sub = location.hash.slice(1).startsWith(route + '-') ? location.hash.slice(route.length + 2) : null;
    if (current.view !== route) { current.params = current.params || null; MSO.shell.main.scrollTop = 0; }
    current.view = route;
    MSO.shell.crumbs.innerHTML = `<span>${esc(t('nav_' + route))}</span>${sub ? `<span class="faint">/ ${esc(sub)}</span>` : ''}`;
    document.title = t('nav_' + route) + ' · Mutlaq Studio Absolute Wizard';
    const main = MSO.shell.main; const scroll = main.scrollTop; main.innerHTML = '';
    const page = h('div', { class: 'page' }); main.append(page);
    if (store.state.session?.viewAs) page.append(h('div', { class: 'preview-banner' }, h('span', {}, h('b', { text: 'Previewing as ' + t('role_' + store.state.session.viewAs) + '. ' }), 'Menu, pages and hidden fields are exactly what that role sees. Your own access on the server is unchanged.'), h('span', { class: 'row gap-sm' }, h('select', { class: 'input', style: { height: '30px', width: 'auto' }, onchange: e => MSO.viewAs(e.target.value) }, ...['pm', 'accountant', 'designer', 'freelancer'].map(r => h('option', { value: r, text: t('role_' + r), selected: r === store.state.session.viewAs }))), h('button', { class: 'btn sm primary', text: 'Exit preview', onclick: () => MSO.viewAs(null) }))));
    try { view.render(page, { sub, params: current.params, soft }); } catch (e) { console.error(e); page.append(h('div', { class: 'callout bad' }, 'This view hit an error: ' + e.message)); }
    if (soft) main.scrollTop = scroll;
    buildNav(); const p = current.params; current.params = null; if (p && p.open && !soft) { if (p.open.project) MSO.openProject(p.open.project); if (p.open.invoice) MSO.openInvoice && MSO.openInvoice(p.open.invoice); if (p.open.brand) MSO.openBrand && MSO.openBrand(p.open.brand); }
  }
  MSO.rerender = () => render(true);
  MSO.pageHead = (title, lede, actions) => h('div', { class: 'pagehead' }, h('div', {}, h('div', { class: 'row gap-sm' }, h('h1', { text: title }), U.demoBadge()), lede ? h('p', { class: 'lede', text: lede }) : null), h('div', { class: 'row wrap' }, ...(actions || []).filter(Boolean)));

  function userMenu() {
    const me = MSO.me();
    const m = MSO.modal({ title: me?.name || store.state.session.name, narrow: true, body: (b) => {
      if (MSO.trueRole() === 'ceo') b.append(h('div', { class: 'field full', style: { marginBottom: '10px' } }, h('label', { text: 'See the studio as another role' }), h('div', { class: 'row gap-sm wrap' }, ...['pm', 'accountant', 'designer', 'freelancer'].map(r => h('button', { class: 'chip' + (store.state.session.viewAs === r ? ' on' : ''), text: t('role_' + r), onclick: () => { m.close(); MSO.viewAs(r); } })), store.state.session.viewAs ? h('button', { class: 'chip', text: '← Back to Director', onclick: () => { m.close(); MSO.viewAs(null); } }) : null), h('div', { class: 'tiny muted', text: 'A layout preview: what each role gets in the menu, on each page and in each form.' })));
      b.append(h('div', { class: 'kv' }, h('dt', { text: 'Role' }), h('dd', { text: t('role_' + MSO.trueRole()) + (store.state.session.viewAs ? ' · previewing as ' + t('role_' + store.state.session.viewAs) : '') }), h('dt', { text: 'Email' }), h('dd', { text: store.state.session.email || me?.email || '—' }), h('dt', { text: 'Workspace' }), h('dd', { text: store.state.mode === 'demo' ? 'Demo (local edits saved in this browser)' : store.state.mode === 'artifact' ? 'Shared hosted preview' : 'Studio database' })));
      b.append(h('div', { class: 'divider mt' }), h('div', { class: 'field mt' }, h('label', { text: 'Theme' }), U.sectionTabs([{ id: 'light', l: t('light') }, { id: 'dark', l: t('dark') }, { id: 'system', l: t('system') }], MSO.theme(), (v) => { MSO.setTheme(v); renderShell(); })));
      if (store.state.mode === 'demo') b.append(h('button', { class: 'btn mt', text: 'Reset demo data', onclick: async () => { if (await MSO.confirm('Reset the demo workspace to its original state?')) { store.adapter.reset(); location.reload(); } } }));
    }, footer: [h('button', { class: 'btn', text: t('sign_out'), onclick: MSO.signOut })] });
  }

  /* ---------- global search (command palette) ---------- */
  function openPalette() {
    const role = MSO.role();
    const items = [];
    for (const n of NAV) if (MSO.can(n.id, role)) items.push({ k: 'Module', l: t('nav_' + n.id), go: () => MSO.go(n.id), ic: n.icon });
    for (const p of store.list('projects')) if (!MSO.isExternal(role) || p.designerIds.includes(MSO.session().personId)) items.push({ k: 'Project', l: p.code + ' · ' + p.name, s: E.brand(p.brandId)?.name, go: () => MSO.openProject(p.id) });
    for (const b of store.list('brands')) items.push({ k: 'Brand', l: b.name, s: b.client, go: () => MSO.go('brands', { open: { brand: b.id } }) });
    if (MSO.canSeeMoney(role)) for (const i of store.list('invoices')) items.push({ k: 'Invoice', l: i.number + ' · ' + (E.brand(i.brandId)?.name || ''), s: fmt.money(i.total, i.currency) + ' · ' + E.effectiveStatus(i), go: () => MSO.go('finance-invoices', { open: { invoice: i.id } }) });
    for (const p of store.list('people')) items.push({ k: 'Person', l: p.name, s: p.title, go: () => MSO.go('resources') });
    for (const a of quickActions()) items.push({ k: 'Action', l: a.l, go: a.run, ic: 'plus' });
    const input = h('input', { placeholder: t('search'), 'aria-label': 'Search' }); const res = h('div', { class: 'res' });
    const box = h('div', { class: 'box' }, input, res); const pal = h('div', { class: 'palette' }, box); let sel = 0, list = [];
    const close = layer(pal); pal.addEventListener('mousedown', e => { if (e.target === pal) close(); });
    const draw = () => { const q = input.value.trim().toLowerCase(); list = (q ? items.filter(it => (it.l + ' ' + (it.s || '') + ' ' + it.k).toLowerCase().includes(q)) : items.filter(it => it.k === 'Module' || it.k === 'Action')).slice(0, 14); sel = Math.min(sel, Math.max(0, list.length - 1)); res.innerHTML = ''; list.forEach((it, i) => res.append(h('div', { class: 'r' + (i === sel ? ' sel' : ''), onclick: () => { close(); it.go(); }, onmousemove: () => { sel = i; [...res.children].forEach((c, j) => c.classList.toggle('sel', j === i)); } }, h('span', { html: icon(it.ic || 'search', 'sm'), class: 'faint' }), h('span', { class: 'truncate' }, it.l, it.s ? h('span', { class: 'muted', text: ' · ' + it.s }) : null), h('span', { class: 'k', text: it.k })))); if (!list.length) res.append(h('div', { class: 'empty', text: 'No matches' })); };
    input.oninput = () => { sel = 0; draw(); }; input.onkeydown = e => { if (e.key === 'ArrowDown') { sel = Math.min(list.length - 1, sel + 1); draw(); e.preventDefault(); } if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); } if (e.key === 'Enter' && list[sel]) { close(); list[sel].go(); } };
    draw(); input.focus();
  }
  document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (store.state.session) openPalette(); } if (e.key === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey && store.state.session && !e.target.closest('input,textarea,select,[contenteditable]') && !openLayers.length) { quickCreate(); } });

  /* ---------- quick create ---------- */
  function quickActions() {
    const role = MSO.role(); const a = [];
    if (['ceo', 'pm'].includes(role)) a.push({ l: 'New project', run: () => MSO.newProject() }, { l: 'New brand / client', run: () => MSO.newBrand && MSO.newBrand() });
    a.push({ l: 'Request leave', run: () => MSO.requestLeave() });
    if (role !== 'accountant') { const p0 = store.list('projects').find(p => E.isOpen(p) && (!MSO.isExternal(role) || p.designerIds.includes(MSO.session().personId))); if (p0) a.push({ l: 'New task', run: async () => { const v = await MSO.prompt('Which project?', [{ k: 'projectId', label: 'Project', type: 'select', full: true, options: store.list('projects').filter(p => E.isOpen(p) && (!MSO.isExternal(role) || p.designerIds.includes(MSO.session().personId))).map(p => ({ v: p.id, l: p.code + ' · ' + p.name })) }], { projectId: p0.id }, { ok: 'Next' }); if (v) MSO.newTask(v.projectId); } }); }
    if (role !== 'accountant') a.push({ l: 'Log time', run: () => MSO.logTime() }, { l: 'Submit design for review', run: () => MSO.newSubmission && MSO.newSubmission() });
    if (['ceo', 'accountant'].includes(role)) a.push({ l: 'New invoice', run: () => MSO.newInvoice && MSO.newInvoice() }, { l: 'Record expense', run: () => MSO.newExpense && MSO.newExpense() }, { l: 'Add bank transaction', run: () => MSO.newTransaction && MSO.newTransaction() });
    else if (role === 'pm') a.push({ l: 'Record expense', run: () => MSO.newExpense && MSO.newExpense() });
    return a;
  }
  function quickCreate() { const acts = quickActions(); const m = MSO.modal({ title: t('quick'), narrow: true, body: h('div', { class: 'auth' }, h('div', { class: 'roles', style: { gridColumn: '1/-1' } }, ...acts.map(a => h('button', { onclick: () => { m.close(); a.run(); }, html: icon('plus') + `<span class="rt">${esc(a.l)}</span>` })))) }); m.el.querySelector('.auth').style.display = 'block'; m.el.querySelector('.auth').style.height = 'auto'; }

  MSO.newProject = async function (preset = {}) {
    const brands = store.list('brands'); const people = store.list('people'); const stages = store.state.settings.stages;
    const v = await MSO.prompt('New project', [
      { k: 'name', label: 'Project name', required: true, full: true }, { k: 'brandId', label: 'Brand', type: 'select', options: brands.map(b => ({ v: b.id, l: b.name })), help: brands.length ? null : 'No brands yet. Choose “+ New brand” to add one; brands added under Brands & Markets appear here automatically.', onAdd: ['ceo', 'pm'].includes(MSO.role()) ? async () => { const b = await MSO.newBrand(null, { quiet: true }); return b ? { v: b.id, l: b.name } : null; } : null, addLabel: '+ New brand…', onChange: (val, form) => { const b = E.brand(val); const m = form.querySelector('#f_market'); const r = b && ((b.markets || [])[0] || b.region); if (r && m && [...m.options].some(o => o.value === r)) m.value = r; } }, { k: 'market', label: 'Market', type: 'select', options: ['KSA', 'UAE', 'EG', 'KW', 'QA', 'BH', 'OM'].map(m => ({ v: m, l: m })) },
      { k: 'type', label: 'Project type', type: 'select', options: E.taxonomy().projectTypes.map(x => ({ v: x, l: x })) }, { k: 'priority', label: 'Priority', type: 'select', options: ['Low', 'Normal', 'High', 'Critical'].map(x => ({ v: x, l: x })) },
      { k: 'pmId', label: 'Project manager', type: 'select', options: people.filter(p => ['pm', 'ceo'].includes(p.role)).map(p => ({ v: p.id, l: p.name })) }, { k: 'designerIds', label: 'Creative team', type: 'multiselect', options: people.filter(p => p.role !== 'accountant').map(p => ({ v: p.id, l: p.name.split(' ')[0] + (p.role === 'freelancer' ? ' (freelance)' : '') })), full: true, onAdd: ['ceo', 'pm'].includes(MSO.role()) ? async () => { const np = await MSO.editPerson(null); return np ? { v: np.id, l: np.name.split(' ')[0] } : null; } : null, addLabel: '+ Add person', help: people.filter(p => p.role !== 'accountant').length > 1 ? 'Click names to put them on the project. Everyone selected is told the moment it is created.' : 'Nobody on the team yet. Use “+ Add person” to add someone now; people who sign up themselves appear here once you approve them on the Overview.' },
      { k: 'startDate', label: 'Start', type: 'date' }, { k: 'internalDeadline', label: t('deadline_internal'), type: 'date' }, { k: 'clientDeadline', label: t('deadline_client'), type: 'date', required: true },
      { k: 'estimatedHours', label: 'Estimated hours', type: 'number' }, { k: 'budget', label: 'Production budget (' + E.base() + ')', type: 'number' }, { k: 'contractedRevenue', label: 'Contracted revenue (brand currency)', type: 'number' },
      { k: 'recurring', label: 'Recurring monthly deliverable', type: 'checkbox' }, { k: 'driveUrl', label: 'Google Drive folder', placeholder: 'https://drive.google.com/…', full: true }, { k: 'brief', label: t('brief'), type: 'textarea', full: true }, { k: 'tasksText', label: 'Tasks (one per line; add the discipline after a dot, e.g. "Logo routes · Design")', type: 'textarea', full: true, placeholder: 'Moodboard · Creative Research\nLogo routes · Design\nLaunch reel · Motion' }
    ], Object.assign({ startDate: MSO.today(), internalDeadline: MSO.addDays(MSO.today(), 10), clientDeadline: MSO.addDays(MSO.today(), 14), pmId: MSO.role() === 'pm' ? MSO.session().personId : people.find(p => p.role === 'pm')?.id, market: 'KSA', priority: 'Normal' }, preset), { ok: t('create'), wide: true });
    if (!v) return;
    const n = store.list('projects').length + 1; const code = 'MCS-' + String(n).padStart(3, '0');
    const lines = (v.tasksText || '').split('\n').map(x => x.trim()).filter(Boolean); delete v.tasksText;
    const p = Object.assign(v, { id: 'pr-' + code.toLowerCase() + '-' + Math.random().toString(36).slice(2, 5), code, stage: stages[0], progress: 0, createdAt: MSO.today(), deliverables: [], dependencies: [], blockers: [], tags: [] });
    await store.upsert('projects', p);
    const disciplines = E.taxonomy().disciplines; const team = p.designerIds || []; const per = lines.length ? Math.round((p.estimatedHours || 0) / lines.length) : 0;
    for (const [i, line] of lines.entries()) { const parts = line.split(/\s*[·|]\s*|\s[-–]\s/).map(x => x.trim()).filter(Boolean); const d = parts.length > 1 && disciplines.find(x => x.toLowerCase() === parts[parts.length - 1].toLowerCase()); await store.upsert('tasks', { projectId: p.id, title: d ? parts.slice(0, -1).join(' · ') : line, discipline: d || 'Design', type: 'New', status: 'todo', assigneeId: team[i % Math.max(1, team.length)] || null, estimatedHours: per, due: p.internalDeadline, createdAt: new Date().toISOString() }); }
    store.log('Created project ' + code + (lines.length ? ' with ' + lines.length + ' tasks' : ''), p.id); MSO.toast('Project ' + code + ' created', 'good'); MSO.openProject(p.id);
  };
  MSO.logTime = async function (preset = {}) {
    const me = MSO.session().personId; const mine = store.list('projects').filter(p => E.isOpen(p) && (MSO.role() !== 'designer' || p.designerIds.includes(me) || p.pmId === me));
    const pid0 = preset.projectId || mine[0]?.id; const taskOpts = pid => [{ v: '', l: 'Whole project (no task)' }].concat(E.tasksFor(pid).filter(tk => tk.status !== 'done' || tk.id === preset.taskId).map(tk => ({ v: tk.id, l: `${tk.title} · ${tk.discipline}${tk.type === 'Amend' ? ' · amend' : ''}` })));
    const v = await MSO.prompt(t('log_time'), [{ k: 'projectId', label: 'Project', type: 'select', options: mine.map(p => ({ v: p.id, l: p.code + ' · ' + p.name })), full: true }, { k: 'taskId', label: 'Task', type: 'select', options: taskOpts(pid0), full: true, help: 'Pick the task so hours land on the right discipline. Change the project first if the list looks wrong.' }, { k: 'discipline', label: 'Discipline (if no task)', type: 'select', options: E.taxonomy().disciplines.map(d => ({ v: d, l: d })) }, { k: 'date', label: 'Date', type: 'date', required: true }, { k: 'hours', label: 'Hours', type: 'number', step: '0.25', min: '0.25', required: true }, { k: 'billable', label: 'Billable', type: 'checkbox' }, { k: 'note', label: 'What did you work on?', full: true }], Object.assign({ date: MSO.today(), billable: true, hours: 1, projectId: pid0, discipline: 'Design' }, preset));
    if (!v || !v.projectId) return; if (v.taskId) { const tk = store.get('tasks', v.taskId); if (tk) { v.discipline = tk.discipline; if (tk.projectId !== v.projectId) v.projectId = tk.projectId; } } if (E.taxonomy().nonBillable.includes(v.discipline) && preset.billable == null) v.billable = false; if (!v.taskId) delete v.taskId;
    await store.upsert('timeEntries', Object.assign(v, { personId: preset.personId || me })); MSO.toast(fmt.hours(v.hours) + ' logged' + (v.taskId ? ' on ' + store.get('tasks', v.taskId).title : ''), 'good');
  };

  /* ---------- timer ---------- */
  let timer = null; try { timer = JSON.parse(localStorage.getItem('mso.timer') || 'null'); } catch (e) {}
  MSO.timer = () => timer;
  MSO.startTimer = (projectId) => { timer = { projectId, start: Date.now() }; try { localStorage.setItem('mso.timer', JSON.stringify(timer)); } catch (e) {} MSO.renderTimer(); };
  MSO.stopTimer = async () => { if (!timer) return; const hrs = Math.max(0.25, Math.round((Date.now() - timer.start) / 36e5 * 4) / 4); const pid = timer.projectId; timer = null; try { localStorage.removeItem('mso.timer'); } catch (e) {} MSO.renderTimer(); await MSO.logTime({ projectId: pid, hours: hrs }); };
  let tick = null;
  MSO.renderTimer = () => { const slot = MSO.shell?.timerSlot; if (!slot) return; clearInterval(tick); slot.innerHTML = ''; if (!timer) return; const p = E.project(timer.projectId); const el = h('button', { class: 'btn sm pink', title: 'Stop timer and log time', onclick: MSO.stopTimer }); const upd = () => { const s = Math.floor((Date.now() - timer.start) / 1000); el.innerHTML = icon('pause', 'sm') + ` <span class="num">${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}</span> <span class="truncate" style="max-width:140px">${esc(p?.code || '')}</span>`; }; upd(); tick = setInterval(upd, 1000); slot.append(el); };

  /* ---------- Export helper (CSV to clipboard; downloads are not allowed in hosted previews) ---------- */
  // Notifications: per-person feed. On Cloudflare the Worker generates them from what changes; in demo mode a sample set is shown.
  MSO.notif = {
    items: [], unread: 0, _timer: null,
    async load() { if (MSO.auth?.kind === 'cloudflare') { try { const r = await MSO.api('GET', '/notifications'); this.items = r.items || []; this.unread = r.unread || 0; } catch (e) {} } else { const me = MSO.session()?.personId; this.items = ((window.DEMO_DATA && window.DEMO_DATA.notifications) || []).filter(n => n.personId === me && !this._demoRead?.[n.id]).map(n => Object.assign({}, n, { readAt: this._demoReadAt?.[n.id] || null })); this.unread = this.items.filter(n => !n.readAt).length; } document.querySelectorAll('.bell .cnt').forEach(el => { el.textContent = this.unread > 9 ? '9+' : String(this.unread); el.style.display = this.unread ? '' : 'none'; }); },
    async markRead(ids, all) { if (MSO.auth?.kind === 'cloudflare') { try { await MSO.api('POST', '/notifications/read', all ? { all: true } : { ids }); } catch (e) {} } else { this._demoReadAt = this._demoReadAt || {}; (all ? this.items.map(n => n.id) : ids).forEach(id => this._demoReadAt[id] = new Date().toISOString()); } await this.load(); },
    start() { clearInterval(this._timer); this.load(); this._timer = setInterval(() => this.load(), 60000); }
  };
  MSO.notifBell = function () {
    const btn = h('button', { class: 'iconbtn bell', title: 'Notifications', 'aria-label': 'Notifications', html: icon('bell') + '<span class="cnt" style="display:none"></span>' });
    btn.onclick = () => {
      const m = MSO.modal({ title: 'Notifications', narrow: true, body: async (b) => { await MSO.notif.load(); b.innerHTML = ''; const items = MSO.notif.items; if (!items.length) { b.append(U.empty('Nothing yet. You will be told here when a task is assigned to you, a design is reviewed, or leave is decided.')); return; }
        b.append(h('div', { class: 'row between' }, h('span', { class: 'muted small', text: MSO.notif.unread + ' unread' }), h('button', { class: 'btn xs ghost', text: 'Mark all read', onclick: async () => { await MSO.notif.markRead([], true); m.close(); btn.click(); } })));
        const list = h('div', { class: 'stack gap-sm mt-sm' }); items.forEach(n => list.append(h('div', { class: 'notif' + (n.readAt ? '' : ' unread'), onclick: async () => { await MSO.notif.markRead([n.id]); m.close(); const l = n.link || ''; if (l.startsWith('#pipeline/')) MSO.openProject(l.split('/')[1]); else if (l) MSO.go(l.slice(1).replace('/', '-')); } }, h('span', { class: 'dot', style: { background: ({ task: 'var(--accent)', leave: 'var(--good)', review: 'var(--pink)', project: 'var(--warn)', access: 'var(--good)' })[n.type] || 'var(--ink-faint)' } }), h('div', {}, h('div', { class: 'semi', text: n.title }), n.body ? h('div', { class: 'small muted', text: n.body }) : null, h('div', { class: 'tiny faint', text: fmt.dateTime(n.createdAt) }))))); b.append(list); } });
    };
    return btn;
  };
  // People: add or edit a team member (Settings → Team & roles, or straight from the New project dialog).
  MSO.editPerson = async function (p) { const S = store.state.settings; const roles = ['ceo', 'pm', 'accountant', 'designer', 'freelancer']; const v = await MSO.prompt(p ? 'Edit ' + p.name : 'Add team member', [{ k: 'name', label: 'Full name', required: true }, { k: 'nameAr', label: 'Arabic name' }, { k: 'email', label: 'Email', type: 'email', required: true }, { k: 'title', label: 'Title' }, { k: 'role', label: 'Role', type: 'select', options: roles.map(r => ({ v: r, l: t('role_' + r) })) }, { k: 'capacity', label: 'Weekly capacity (h)', type: 'number' }, { k: 'costRate', label: 'Hourly cost rate (' + S.studio.currency + ')', type: 'number', help: 'Used for project cost and margin. For freelancers, their agreed hourly rate. Never shown to designers or freelancers.' }, { k: 'color', label: 'Avatar colour', type: 'color' }, { k: 'skills', label: 'Skills (comma separated)', full: true }], Object.assign({ role: 'designer', capacity: 40, costRate: S.costRates?.designer || 190, color: '#345CFF' }, p || {}, { skills: (p?.skills || []).join(', ') })); if (!v) return; await store.upsert('people', Object.assign({ id: p?.id }, v, { capacity: +v.capacity, costRate: +v.costRate, skills: v.skills.split(',').map(s => s.trim()).filter(Boolean) })); MSO.toast('Saved', 'good'); return store.list('people').find(x => x.email === v.email) || null; };
  // Tasks: the unit of work under a project. Discipline = craft, type = New or Amend (with round and who asked).
  MSO.newTask = async function (projectId, existing) {
    const p = E.project(projectId); if (!p) return; const tx = E.taxonomy(); const team = p.designerIds.map(id => E.person(id)).filter(Boolean);
    const v = await MSO.prompt(existing ? 'Edit task' : 'New task · ' + p.code, [
      { k: 'title', label: 'Task', required: true, full: true, placeholder: 'e.g. Logo lock-up, 3 routes' }, { k: 'discipline', label: 'Discipline', type: 'select', options: tx.disciplines.map(d => ({ v: d, l: d })) }, { k: 'type', label: 'Type', type: 'select', options: tx.taskTypes.map(d => ({ v: d, l: d })) },
      { k: 'round', label: 'Amend round (if amend)', type: 'number' }, { k: 'amendSource', label: 'Amend requested by', type: 'select', options: [{ v: 'client', l: 'Client' }, { v: 'internal', l: 'Internal' }] },
      { k: 'assigneeId', label: 'Assignee', type: 'select', options: [{ v: '', l: 'Unassigned' }].concat((team.length ? team : store.list('people').filter(x => MSO.isCreative(x.role))).map(x => ({ v: x.id, l: x.name }))) }, { k: 'estimatedHours', label: 'Estimated hours', type: 'number' }, { k: 'due', label: 'Due', type: 'date' }, { k: 'status', label: 'Status', type: 'select', options: E.TASK_STATUS.map(x => ({ v: x, l: x })) }
    ], Object.assign({ discipline: 'Design', type: 'New', round: 1, amendSource: 'client', status: 'todo', due: p.internalDeadline, assigneeId: p.designerIds[0] || '' }, existing || {}));
    if (!v) return; const doc = Object.assign({ id: existing?.id, projectId, createdAt: existing?.createdAt || new Date().toISOString(), createdBy: MSO.session().personId }, v, { estimatedHours: +v.estimatedHours || 0, round: v.type === 'Amend' ? (+v.round || 1) : null, amendSource: v.type === 'Amend' ? v.amendSource : null, assigneeId: v.assigneeId || null });
    if (doc.status === 'done' && !doc.doneAt) doc.doneAt = MSO.today();
    await store.upsert('tasks', doc); store.log(`${existing ? 'Updated' : 'Added'} task “${v.title}” (${v.discipline}${v.type === 'Amend' ? ', amend' : ''})`, projectId); MSO.toast('Task saved', 'good');
  };
  MSO.setTaskStatus = async (tk, status) => { await store.upsert('tasks', { id: tk.id, status, doneAt: status === 'done' ? MSO.today() : null }); if (status === 'done') store.log(`Completed “${tk.title}”`, tk.projectId); };
  // Leave: anyone requests their own; Director and PMs approve. Approval writes the person's leave so capacity follows at once.
  MSO.requestLeave = async function (preset = {}) {
    const me = MSO.me(); if (!me) return MSO.toast('Your login is not linked to a team record yet.', 'bad');
    const v = await MSO.prompt('Request leave', [{ k: 'type', label: 'Type', type: 'select', options: E.LEAVE_TYPES.map(x => ({ v: x, l: x })) }, { k: 'from', label: 'First day', type: 'date', required: true }, { k: 'to', label: 'Last day', type: 'date', required: true }, { k: 'reason', label: 'Note for your manager (optional)', type: 'textarea', full: true }], Object.assign({ type: 'Annual leave', from: MSO.addDays(MSO.today(), 7), to: MSO.addDays(MSO.today(), 7) }, preset), { ok: 'Send request' });
    if (!v) return; if (v.to < v.from) return MSO.toast('Last day is before the first day.', 'bad');
    const req = await store.upsert('leaveRequests', { personId: me.id, type: v.type, from: v.from, to: v.to, reason: v.reason || '', status: 'pending', createdAt: new Date().toISOString() });
    store.log(`Requested ${v.type.toLowerCase()} ${fmt.date(v.from)}${v.to !== v.from ? ' → ' + fmt.date(v.to) : ''}`); MSO.toast('Request sent to your manager', 'good'); MSO.rerender(); return req;
  };
  MSO.leaveRequestsCard = function () {
    if (!['ceo', 'pm'].includes(MSO.role())) return null;
    const list = store.list('leaveRequests').filter(x => x.status === 'pending').sort((a, b) => a.from.localeCompare(b.from)); if (!list.length) return null;
    const card = h('div', { class: 'card pending-card' }, h('div', { class: 'cardhead' }, h('h3', {}, h('span', { class: 'pill pink', text: String(list.length) }), ' ', list.length === 1 ? 'leave request waiting' : 'leave requests waiting'), h('span', { class: 'muted small', text: 'Approving updates that person\'s capacity immediately.' })));
    list.forEach(r => { const p = E.person(r.personId); const ov = E.leaveOverlap(r); const days = E.leaveDays(r.from, r.to);
      card.append(h('div', { class: 'row wrap', style: { padding: '10px 0', borderTop: '1px solid var(--rule)' } }, U.avatar(p || { name: '?' }), h('div', { class: 'grow' }, h('div', { class: 'semi', text: `${p?.name || '—'} · ${r.type}` }), h('div', { class: 'small', text: `${fmt.dateLong(r.from)}${r.to !== r.from ? ' → ' + fmt.dateLong(r.to) : ''} · ${days} working day${days === 1 ? '' : 's'}` }), r.reason ? h('div', { class: 'tiny muted', text: '“' + r.reason + '”' }) : null, ov.others.length || ov.deadlines.length ? h('div', { class: 'tiny', style: { color: 'var(--warn)' } }, ov.others.length ? `Also off then: ${ov.others.join(', ')}. ` : '', ov.deadlines.length ? `Client deadlines in that window: ${ov.deadlines.map(x => x.code).join(', ')}.` : '') : h('div', { class: 'tiny', style: { color: 'var(--good)' } }, 'Nobody else is off; no client deadline in that window.')),
        h('div', { class: 'row gap-sm' }, h('button', { class: 'btn sm primary', html: icon('check', 'sm') + ' Approve', onclick: async () => { await E.approveLeave(r, MSO.session().personId); MSO.toast('Leave approved', 'good'); MSO.rerender(); } }), h('button', { class: 'btn sm ghost danger', text: 'Decline', onclick: async () => { const v = await MSO.prompt('Decline leave request', [{ k: 'note', label: 'Reason (shown to them)', full: true }], {}, { ok: 'Decline' }); if (!v) return; await E.declineLeave(r, MSO.session().personId, v.note); MSO.toast('Declined'); MSO.rerender(); } })))); });
    return card;
  };
  // Pending access requests: one-click approve / decline. Director sees all; PMs see designer requests.
  MSO.pendingRequestsCard = function (opts = {}) {
    if (MSO.auth?.kind !== 'cloudflare' || !['ceo', 'pm'].includes(MSO.role())) return null;
    const card = h('div', { class: 'card pending-card', style: { display: 'none' } });
    const roleLabel = r => r ? t('role_' + r) : '—';
    const load = async () => {
      let list = []; try { list = (await MSO.api('GET', '/members/pending')).pending || []; } catch (e) { return; }
      card.innerHTML = ''; if (!list.length) { card.style.display = 'none'; if (opts.onCount) opts.onCount(0); return; } card.style.display = ''; if (opts.onCount) opts.onCount(list.length);
      card.append(h('div', { class: 'cardhead' }, h('h3', {}, h('span', { class: 'pill pink', text: String(list.length) }), ' ', list.length === 1 ? 'person waiting for access' : 'people waiting for access'), h('span', { class: 'muted small', text: 'Approve grants the role their title maps to and creates their team record.' })));
      list.forEach(m => {
        const roleSel = h('select', { class: 'input', style: { height: '30px', width: 'auto' } }, ...['designer', 'freelancer', 'pm', 'accountant', 'ceo'].filter(r => MSO.role() === 'ceo' || MSO.isCreative(r)).map(r => h('option', { value: r, text: roleLabel(r), selected: r === m.requestedRole })));
        const people = store.list('people'); const personSel = h('select', { class: 'input', style: { height: '30px', width: 'auto' } }, h('option', { value: '', text: m.suggestedPersonName ? 'Link to ' + m.suggestedPersonName : 'Create team record' }), ...people.map(p => h('option', { value: p.id, text: 'Link to ' + p.name, selected: p.id === m.suggestedPersonId })));
        const row = h('div', { class: 'row wrap', style: { padding: '10px 0', borderTop: '1px solid var(--rule)' } },
          U.avatar({ name: m.displayName || m.email, color: 'var(--accent)' }), h('div', { class: 'grow' }, h('div', { class: 'semi', text: m.displayName || m.email }), h('div', { class: 'tiny muted', text: `${m.email} · asked ${fmt.rel(m.createdAt.slice(0, 10))}` }), h('div', { class: 'small', text: `${m.requestedTitle || 'No title'}${m.requestedTeam ? ' · ' + m.requestedTeam : ''}` })),
          h('div', { class: 'row wrap gap-sm' }, roleSel, personSel, h('button', { class: 'btn sm primary', html: icon('check', 'sm') + ' Approve', onclick: async () => { try { await MSO.api('POST', '/members/' + m.id + '/approve', { role: roleSel.value, personId: personSel.value || null }); MSO.toast((m.displayName || m.email) + ' approved as ' + roleLabel(roleSel.value), 'good'); await store.init(store.adapter); MSO.rerender(); } catch (e) { MSO.toast(e.message, 'bad'); } } }), h('button', { class: 'btn sm ghost danger', text: 'Decline', onclick: async () => { const v = await MSO.prompt('Decline ' + (m.displayName || m.email) + '?', [{ k: 'reason', label: 'Reason (shown to them)', full: true, placeholder: 'e.g. Please use your studio email' }], {}, { ok: 'Decline' }); if (!v) return; try { await MSO.api('POST', '/members/' + m.id + '/decline', { reason: v.reason || '' }); MSO.toast('Declined'); load(); } catch (e) { MSO.toast(e.message, 'bad'); } } })));
        card.append(row);
      });
    };
    load(); card.reload = load; return card;
  };
  // Supabase member management (CEO): list login accounts, assign role + linked person.
  MSO.membersPanel = function () {
    const wrap = h('div', { class: 'stack gap-sm' }); const sb = MSO.sb;
    if (MSO.auth?.kind === 'cloudflare') { (async () => { try { const { members } = await MSO.api('GET', '/members'); const roles = ['', 'ceo', 'pm', 'accountant', 'designer', 'freelancer']; const people = store.list('people'); const me = store.state.session.userId;
      wrap.append(U.table([{ l: 'Login', v: m => h('div', {}, h('div', { class: 'semi', text: m.displayName || m.email }), h('div', { class: 'tiny muted', text: m.email + (m.requestedTitle ? ' · ' + m.requestedTitle : '') })) }, { l: 'Status', v: m => h('span', { class: 'pill ' + (m.status === 'active' ? 'good' : m.status === 'declined' ? 'bad' : 'warn'), text: m.status }) }, { l: 'Role', v: m => h('select', { class: 'input', style: { height: '30px', width: 'auto' }, disabled: m.id === me, onchange: async e => { try { await MSO.api('PATCH', '/members/' + m.id, { role: e.target.value || null }); MSO.toast('Role updated', 'good'); } catch (err) { MSO.toast(err.message, 'bad'); } } }, ...roles.map(r => h('option', { value: r, text: r ? t('role_' + r) : 'No access (pending)', selected: (m.role || '') === r }))) }, { l: 'Team member', v: m => h('select', { class: 'input', style: { height: '30px', width: 'auto' }, onchange: async e => { try { await MSO.api('PATCH', '/members/' + m.id, { personId: e.target.value || null }); MSO.toast('Linked', 'good'); } catch (err) { MSO.toast(err.message, 'bad'); } } }, h('option', { value: '', text: 'Not linked' }), ...people.map(p => h('option', { value: p.id, text: p.name, selected: m.personId === p.id }))) }, { l: 'Since', v: m => fmt.date((m.createdAt || '').slice(0, 10)) }, { l: '', v: m => m.id === me ? h('span', { class: 'pill', text: 'You' }) : h('span', { class: 'row gap-sm' }, m.status === 'active' ? h('button', { class: 'btn xs ghost', text: 'Temp password', title: 'Set a temporary password and tell them in person; their other sessions are signed out', onclick: async () => { const v = await MSO.prompt('Temporary password for ' + (m.displayName || m.email), [{ k: 'p', label: 'Temporary password (8+ characters)', required: true, full: true, help: 'Ask them to change it under Settings → Preferences after signing in.' }], { p: 'Studio-' + Math.random().toString(36).slice(2, 8) + '!' }, { ok: 'Set' }); if (!v) return; try { await MSO.api('POST', '/members/' + m.id + '/password', { password: v.p }); MSO.toast('Temporary password set', 'good'); } catch (e) { MSO.toast(e.message, 'bad'); } } }) : null, h('button', { class: 'btn xs ghost danger', text: 'Remove', onclick: async () => { if (await MSO.confirm('Remove ' + m.email + '\'s login?', { danger: true, ok: 'Remove' })) { await MSO.api('DELETE', '/members/' + m.id); MSO.rerender(); } } })) }], members));
      wrap.append(h('p', { class: 'tiny muted', text: 'Link each login to a team member so time logs, assignments and the designer workspace know who they are.' })); } catch (e) { wrap.append(h('p', { class: 'small bad-text', text: e.message })); } })(); return wrap; }
    if (!sb) return wrap;
    (async () => {
      const { data, error } = await sb.from('mso_members').select('user_id,email,role,person_id,display_name,created_at').order('created_at');
      if (error) { wrap.append(h('p', { class: 'small bad-text', text: 'Could not load members: ' + error.message })); return; }
      const roles = ['', 'ceo', 'pm', 'accountant', 'designer', 'freelancer']; const people = store.list('people');
      wrap.append(U.table([{ l: 'Login', v: m => h('div', {}, h('div', { class: 'semi', text: m.display_name || m.email }), h('div', { class: 'tiny muted', text: m.email })) }, { l: 'Role', v: m => h('select', { class: 'input', style: { height: '30px', width: 'auto' }, onchange: async e => { const { error } = await sb.from('mso_members').update({ role: e.target.value || null }).eq('user_id', m.user_id); MSO.toast(error ? error.message : 'Role updated', error ? 'bad' : 'good'); } }, ...roles.map(r => h('option', { value: r, text: r ? t('role_' + r) : 'No access (pending)', selected: (m.role || '') === r }))) }, { l: 'Team member', v: m => h('select', { class: 'input', style: { height: '30px', width: 'auto' }, onchange: async e => { const { error } = await sb.from('mso_members').update({ person_id: e.target.value || null }).eq('user_id', m.user_id); MSO.toast(error ? error.message : 'Linked', error ? 'bad' : 'good'); } }, h('option', { value: '', text: 'Not linked' }), ...people.map(p => h('option', { value: p.id, text: p.name, selected: m.person_id === p.id }))) }, { l: 'Since', v: m => fmt.date((m.created_at || '').slice(0, 10)) }], data || []));
    })();
    return wrap;
  };
  MSO.exportCSV = async (rows, name) => { if (!rows.length) return; const cols = Object.keys(rows[0]); const csv = [cols.join(','), ...rows.map(r => cols.map(c => '"' + String(r[c] ?? '').replace(/"/g, '""') + '"').join(','))].join('\n'); try { if (!window.claude?.use) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = name + '.csv'; a.click(); MSO.toast('Downloaded ' + name + '.csv', 'good'); return; } await navigator.clipboard.writeText(csv); MSO.toast('CSV copied to clipboard', 'good'); } catch (e) { MSO.modal({ title: name + '.csv', body: h('textarea', { class: 'input', style: { minHeight: '260px', fontFamily: 'var(--mono)', fontSize: '11px' }, text: csv }) }); } };
})();
