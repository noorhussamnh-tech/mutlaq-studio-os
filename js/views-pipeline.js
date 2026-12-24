/* Project Pipeline — kanban, table, timeline, calendar, brand/region/designer views, plus the shared project drawer. */
(function () {
  const MSO = window.MSO; const { h, t, fmt, esc, store, engine: E, ui: U, charts: C, icon } = MSO;
  let view = 'kanban', filters = { brand: '', market: '', designer: '', stage: '', type: '', q: '', open: true };
  try { view = localStorage.getItem('mso.pipeline.view') || 'kanban'; } catch (e) {}
  const visibleProjects = () => { const role = MSO.role(), me = MSO.session().personId; return E.projectsComputed().filter(p => !MSO.isExternal(role) || p.designerIds.includes(me)); };
  function filtered() { return visibleProjects().filter(p => (!filters.open || E.isOpen(p)) && (!filters.brand || p.brandId === filters.brand) && (!filters.market || p.market === filters.market) && (!filters.designer || p.designerIds.includes(filters.designer)) && (!filters.stage || p.stage === filters.stage) && (!filters.type || p.type === filters.type) && (!filters.q || (p.name + p.code + (E.brand(p.brandId)?.name || '')).toLowerCase().includes(filters.q.toLowerCase()))); }
  const deadlineCls = p => p.c.daysLeft < 0 ? 'bad' : p.c.daysLeft <= 3 ? 'warn' : '';

  MSO.views.pipeline = { render(page) {
    const role = MSO.role(); const canEdit = ['ceo', 'pm'].includes(role);
    page.append(MSO.pageHead(t('nav_pipeline'), MSO.isExternal(role) ? 'Projects you are assigned to.' : 'Every brief from request to close, with deadline risk computed from time left, remaining work, dependencies and progress.',
      [canEdit ? h('button', { class: 'btn primary sm', html: icon('plus', 'sm') + ' New project', onclick: () => MSO.newProject() }) : null, h('button', { class: 'btn sm', html: icon('download', 'sm') + ' CSV', onclick: () => MSO.exportCSV(filtered().map(p => ({ code: p.code, name: p.name, brand: E.brand(p.brandId)?.name, market: p.market, stage: p.stage, progress: p.progress, pm: U.personName(p.pmId), team: p.designerIds.map(U.personName).join('; '), internal_deadline: p.internalDeadline, client_deadline: p.clientDeadline, est_hours: p.estimatedHours, actual_hours: p.c.actual, risk: p.c.risk.level })), 'pipeline') })]));
    const bar = h('div', { class: 'row wrap between toolbar' });
    bar.append(U.sectionTabs([{ id: 'kanban', l: t('kanban') }, { id: 'table', l: t('table') }, { id: 'timeline', l: t('timeline') }, { id: 'calendar', l: t('calendar') }, { id: 'brand', l: t('by_brand') }, { id: 'region', l: t('by_region') }, { id: 'designer', l: t('by_designer') }], view, v => { view = v; try { localStorage.setItem('mso.pipeline.view', v); } catch (e) {} MSO.rerender(); }));
    const sel = (k, opts, ph) => h('select', { class: 'input', style: { width: 'auto', height: '32px' }, onchange: e => { filters[k] = e.target.value; MSO.rerender(); } }, h('option', { value: '', text: ph }), ...opts.map(o => h('option', { value: o.v, text: o.l, selected: filters[k] === o.v })));
    bar.append(h('div', { class: 'row wrap' }, h('input', { class: 'input', style: { width: '170px', height: '32px' }, placeholder: 'Filter…', value: filters.q, oninput: e => { filters.q = e.target.value; clearTimeout(bar._t); bar._t = setTimeout(() => MSO.rerender(), 250); } }),
      sel('brand', store.list('brands').map(b => ({ v: b.id, l: b.name })), 'All brands'), sel('market', [...new Set(store.list('projects').map(p => p.market))].map(m => ({ v: m, l: m })), 'All markets'), !MSO.isExternal(role) ? sel('designer', store.list('people').filter(p => MSO.isCreative(p.role)).map(p => ({ v: p.id, l: p.name })), 'All designers') : null, sel('type', E.taxonomy().projectTypes.concat([...new Set(store.list('projects').map(p => p.type))].filter(x => !E.taxonomy().projectTypes.includes(x))).map(m => ({ v: m, l: m })), 'All types'),
      h('button', { class: 'chip' + (filters.open ? ' on' : ''), text: 'Open only', onclick: () => { filters.open = !filters.open; MSO.rerender(); } })));
    page.append(bar);
    const rows = filtered();
    if (!store.list('projects').length) { page.append(h('div', { class: 'card', style: { textAlign: 'center', padding: '48px 24px' } }, h('h2', { text: 'No projects yet' }), h('p', { class: 'muted', style: { maxWidth: '52ch', margin: '8px auto 18px' }, text: 'This board fills up as briefs come in. Each column is a stage of the lifecycle, from New request to Closed, and a project card moves across as work progresses.' }), h('div', { class: 'row', style: { justifyContent: 'center' } }, canEdit ? h('button', { class: 'btn primary', html: icon('plus', 'sm') + ' Create the first project', onclick: () => MSO.newProject() }) : null, ['supabase', 'cloudflare'].includes(store.state.mode) && role === 'ceo' ? h('button', { class: 'btn', text: 'Load the demo workspace to explore', onclick: () => MSO.go('settings') }) : null))); return; }
    ({ kanban, table, timeline, calendar, brand: grouped, region: grouped, designer: grouped })[view](page, rows, canEdit);
  } };

  function kcard(p) {
    const b = E.brand(p.brandId);
    const el = h('div', { class: 'kcard stripe ' + p.c.risk.level, draggable: 'true', onclick: () => MSO.openProject(p.id) },
      h('div', { class: 'row between' }, U.brandChip(b), p.priority === 'Critical' || p.priority === 'High' ? h('span', { class: 'pill ' + (p.priority === 'Critical' ? 'bad' : 'pink'), text: p.priority }) : null),
      h('div', { class: 't', text: p.name }), h('div', { class: 'b' }, h('span', { class: 'mono tiny', text: p.code }), '·', p.market, p.recurring ? h('span', { class: 'pill', text: 'Recurring' }) : null),
      U.progress(p.progress, p.c.risk.level === 'critical' ? 'bad' : p.c.risk.level === 'high' ? 'pink' : ''),
      h('div', { class: 'foot' }, U.avatars(p.designerIds), h('span', { class: deadlineCls(p) ? 'pill ' + deadlineCls(p) : '', html: icon('clock', 'sm') + ' ' + esc(fmt.rel(p.clientDeadline)) })));
    el.dataset.id = p.id; el.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', p.id); el.classList.add('dragging'); }); el.addEventListener('dragend', () => el.classList.remove('dragging'));
    return el;
  }
  function kanban(page, rows, canEdit) {
    const stages = store.state.settings.stages; const board = h('div', { class: 'kanban' });
    for (const st of stages) {
      const inStage = rows.filter(p => p.stage === st); if (!inStage.length && !filters.open && ['Delivered', 'Closed'].includes(st)) continue;
      const col = h('div', { class: 'kcol' }, h('h4', {}, h('span', { text: st }), h('span', { class: 'cnt', text: inStage.length })));
      inStage.forEach(p => col.append(kcard(p)));
      if (canEdit) { col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('over'); }); col.addEventListener('dragleave', () => col.classList.remove('over')); col.addEventListener('drop', async e => { e.preventDefault(); col.classList.remove('over'); const id = e.dataTransfer.getData('text/plain'); const p = E.project(id); if (p && p.stage !== st) await MSO.setStage(p, st); }); }
      board.append(col);
    }
    page.append(board);
  }
  MSO.setStage = async function (p, st) {
    const patch = { id: p.id, stage: st };
    if (st === 'Client Review') patch.feedbackRequestedAt = MSO.today();
    if (['Approved', 'Delivered', 'Closed'].includes(st)) { patch.progress = 100; if (st === 'Delivered' && !p.deliveredAt) patch.deliveredAt = MSO.today(); }
    const idx = store.state.settings.stages.indexOf(st); if (idx >= 0 && idx <= 3 && (p.progress || 0) > 0 && !patch.progress) {} 
    await store.upsert('projects', patch); store.log(`Moved ${p.code} to ${st}`, p.id); MSO.toast(p.code + ' → ' + st);
  };
  function table(page, rows, canEdit) {
    const money = MSO.canSeeProjectMoney();
    const cols = [
      { l: 'Project', v: p => h('div', {}, h('div', { class: 'semi', text: p.name }), h('div', { class: 'tiny muted', text: p.code + ' · ' + p.type })) },
      { l: 'Brand', v: p => U.brandChip(p.brandId) }, { l: 'Market', v: p => p.market }, { l: 'Stage', v: p => U.stagePill(p.stage) },
      { l: 'Team', v: p => U.avatars(p.designerIds) }, { l: 'Progress', v: p => h('div', { class: 'row', style: { minWidth: '110px' } }, U.progress(p.progress), h('span', { class: 'tiny num', text: p.progress + '%' })) },
      { l: t('deadline_internal'), nowrap: true, v: p => h('span', { class: p.internalDeadline < MSO.today() && p.progress < 90 ? 'pill warn' : '', text: fmt.date(p.internalDeadline) }) }, { l: t('deadline_client'), nowrap: true, v: p => h('span', { class: deadlineCls(p) ? 'pill ' + deadlineCls(p) : '', text: fmt.date(p.clientDeadline) }) },
      { l: 'Hours', r: true, v: p => h('span', { class: 'num ' + (p.c.actual > p.estimatedHours ? 'bold' : ''), text: fmt.num(p.c.actual) + ' / ' + fmt.num(p.estimatedHours) }) },
      { l: 'Risk', v: p => U.riskPill(p.c.risk) }
    ];
    if (money) cols.push({ l: 'Revenue', r: true, v: p => U.money(p.c.revenue, null, { compact: true }) }, { l: 'Margin', r: true, v: p => p.c.revenue ? U.pct(p.c.margin) : '—' });
    page.append(U.table(cols, rows.sort((a, b) => b.c.risk.score - a.c.risk.score || a.clientDeadline.localeCompare(b.clientDeadline)), { onRow: p => MSO.openProject(p.id) }));
  }
  function timeline(page, rows) {
    const from = MSO.addDays(MSO.weekStart(), -14); const weeks = 10; const to = MSO.addDays(from, weeks * 7 - 1); const total = weeks * 7;
    const wrap = h('div', { class: 'card pad-0' }); const g = h('div', { class: 'gantt' });
    g.append(h('div', { class: 'ghead', text: 'Project' })); const wk = h('div', { class: 'gweeks', style: { gridTemplateColumns: `repeat(${weeks},1fr)` } }); for (let i = 0; i < weeks; i++) wk.append(h('span', { text: fmt.date(MSO.addDays(from, i * 7)) })); g.append(wk);
    const pct = d => Math.max(0, Math.min(100, (MSO.daysBetween(from, d)) / total * 100));
    rows.sort((a, b) => a.startDate.localeCompare(b.startDate)).forEach(p => {
      g.append(h('div', { class: 'glabel', title: p.name }, h('i', { class: 'dot', style: { background: E.brand(p.brandId)?.brandColor } }), h('span', { class: 'truncate' }, h('b', { text: p.code }), ' ', p.name)));
      const tr = h('div', { class: 'gtrack', style: { '--cols': weeks } });
      const l = pct(p.startDate), r = pct(MSO.addDays(p.clientDeadline, 1)); const bar = h('div', { class: 'gbar' + (p.c.daysLeft < 0 && E.isOpen(p) ? ' late' : ''), style: { left: l + '%', width: Math.max(0.8, r - l) + '%' }, title: `${p.name}: ${fmt.date(p.startDate)} → ${fmt.date(p.clientDeadline)} · ${p.progress}%`, onclick: () => MSO.openProject(p.id) }, h('span', { style: { width: p.progress + '%' } }));
      tr.append(bar, h('div', { class: 'gmark', style: { left: pct(p.internalDeadline) + '%' }, title: 'Internal deadline ' + fmt.date(p.internalDeadline) }), h('div', { class: 'gtoday', style: { left: pct(MSO.today()) + '%' } }));
      (p.dependencies || []).forEach(d => { const dp = E.project(d); if (dp) tr.append(h('div', { class: 'tiny faint', style: { position: 'absolute', right: '6px', top: '10px' }, text: '← ' + dp.code })); });
      g.append(tr);
    });
    wrap.append(g); page.append(wrap, h('p', { class: 'tiny muted', text: 'Bars run from start to client deadline; the fill is progress; the magenta tick is the internal deadline; the dark line is today.' }));
  }
  function calendar(page, rows) {
    const events = []; rows.forEach(p => { events.push({ date: p.internalDeadline, cls: '', label: p.code + ' internal', p }); events.push({ date: p.clientDeadline, cls: 'client', label: p.code + ' client', p }); });
    page.append(MSO.monthCalendar(events, { onEvent: ev => MSO.openProject(ev.p.id) }));
  }
  function grouped(page, rows) {
    const keyFn = view === 'brand' ? p => p.brandId : view === 'region' ? p => p.market : p => p.designerIds;
    const groups = {}; for (const p of rows) { const ks = [].concat(keyFn(p)); for (const k of ks.length ? ks : ['—']) (groups[k] = groups[k] || []).push(p); }
    const grid = h('div', { class: 'grid c2' });
    for (const [k, ps] of Object.entries(groups).sort((a, b) => b[1].length - a[1].length)) {
      const title = view === 'brand' ? (E.brand(k)?.name || '—') : view === 'region' ? k : U.personName(k);
      const hrs = ps.reduce((a, p) => a + p.c.actual, 0), est = ps.reduce((a, p) => a + (p.estimatedHours || 0), 0);
      const card = U.card(title, null, h('span', { class: 'muted small', text: `${ps.length} projects · ${fmt.num(hrs)}/${fmt.num(est)} h` }));
      ps.sort((a, b) => a.clientDeadline.localeCompare(b.clientDeadline)).forEach(p => card.append(h('div', { class: 'row between small', style: { padding: '7px 0', borderTop: '1px solid var(--rule)', cursor: 'pointer' }, onclick: () => MSO.openProject(p.id) }, h('span', { class: 'truncate grow' }, h('b', { class: 'mono', text: p.code }), ' ', p.name, view !== 'brand' ? h('span', { class: 'muted', text: ' · ' + (E.brand(p.brandId)?.name || '') }) : null), U.stagePill(p.stage), U.riskPill(p.c.risk), h('span', { class: 'tiny muted nowrap', text: fmt.date(p.clientDeadline) }))));
      grid.append(card);
    }
    page.append(grid);
  }

  // Month calendar component shared with the Calendar module. events: [{date, label, cls, ...}]
  MSO.monthCalendar = function (events, { onEvent, month, onMonth, onDay } = {}) {
    const base = month ? new Date(month + '-01T12:00:00') : MSO.now(); const y = base.getFullYear(), m = base.getMonth();
    const first = new Date(y, m, 1); const start = new Date(first); start.setDate(1 - first.getDay()); const days = []; for (let i = 0; i < 42; i++) { const d = new Date(start); d.setDate(start.getDate() + i); days.push(d); }
    const wrap = h('div', { class: 'stack' });
    const head = h('div', { class: 'row between' }, h('h2', { text: first.toLocaleDateString(MSO.isRTL() ? 'ar' : 'en-GB', { month: 'long', year: 'numeric' }) }), onMonth ? h('div', { class: 'row' }, h('button', { class: 'btn sm', text: '‹', onclick: () => onMonth(new Date(y, m - 1, 1).toISOString().slice(0, 7)) }), h('button', { class: 'btn sm', text: t('today'), onclick: () => onMonth(MSO.today().slice(0, 7)) }), h('button', { class: 'btn sm', text: '›', onclick: () => onMonth(new Date(y, m + 1, 1).toISOString().slice(0, 7)) })) : null);
    const cal = h('div', { class: 'cal' }); const names = MSO.isRTL() ? ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']; names.forEach(n => cal.append(h('div', { class: 'dh', text: n })));
    const ww = store.state.settings.workweek.days; const today = MSO.today();
    for (const d of days) { const iso = d.toISOString().slice(0, 10); const dayOpen = onDay === null ? null : (onDay || (date => MSO.openDay && MSO.openDay(date))); const cell = h('div', { class: 'd' + (d.getMonth() !== m ? ' off' : '') + (!ww.includes(d.getDay()) ? ' off' : '') + (iso === today ? ' today' : '') + (dayOpen ? ' clickable' : ''), title: dayOpen ? fmt.dateLong(iso) + ' · click to open the day' : null, onclick: dayOpen ? (e => { if (!e.target.closest('.ev')) dayOpen(iso); }) : null }, h('span', { class: 'dn', text: d.getDate() })); const evs = events.filter(e => e.date === iso); evs.slice(0, 4).forEach(ev => cell.append(h('div', { class: 'ev ' + (ev.cls || ''), text: ev.label, title: ev.title || ev.label, onclick: e => { e.stopPropagation(); onEvent && onEvent(ev); } }))); if (evs.length > 4) cell.append(h('div', { class: 'tiny muted', text: '+' + (evs.length - 4) + ' more' })); cal.append(cell); }
    wrap.append(head, cal); return wrap;
  };

  /* ---------- Project drawer ---------- */
  MSO.openProject = function (id) {
    let p = E.project(id); if (!p) return MSO.toast('Project not found', 'bad');
    const role = MSO.role(); const canEdit = ['ceo', 'pm'].includes(role); const money = MSO.canSeeProjectMoney(role); const me = MSO.session().personId;
    const dr = MSO.drawer({ title: h('div', {}, h('div', { class: 'row gap-sm' }, h('span', { class: 'mono muted', text: p.code }), U.brandChip(p.brandId)), h('h2', { text: p.name })), body: draw, actions: [canEdit ? h('button', { class: 'btn sm', text: t('edit'), onclick: () => editProject(p) }) : null] });
    const unsub = store.subscribe(ev => { if (ev.collection === 'projects' && ev.id === id || ['timeEntries', 'submissions', 'expenses'].includes(ev.collection)) { p = E.project(id); if (p) dr.rerender(draw); } }); dr.el.closest('.scrim').addEventListener('closed', unsub);
    function draw(b) {
      p = E.project(id); const c = E.computeProject(p); const b_ = E.brand(p.brandId);
      // status strip
      b.append(h('div', { class: 'row wrap' }, canEdit ? h('select', { class: 'input', style: { width: 'auto', height: '32px' }, onchange: e => MSO.setStage(p, e.target.value) }, ...store.state.settings.stages.map(s => h('option', { value: s, text: s, selected: s === p.stage }))) : U.stagePill(p.stage), U.riskPill(c.risk), h('span', { class: 'pill', text: p.priority }), p.recurring ? h('span', { class: 'pill lime', text: 'Recurring' }) : null, h('span', { class: 'grow' }), U.linkBtn(p.driveUrl, 'Drive', 'drive'), U.linkBtn(p.figmaUrl, 'Figma', 'figma')));
      if (c.risk.reasons.length) b.append(h('div', { class: 'callout ' + (c.risk.level === 'critical' ? 'bad' : c.risk.level === 'high' ? 'warn' : '') }, h('b', { text: 'Deadline risk · ' + c.risk.score + '/100. ' }), c.risk.reasons.join('. ') + '.'));
      // progress + inline numbers
      const prog = h('div', { class: 'row' }, U.progress(p.progress), canEdit || p.designerIds.includes(me) ? U.inlineEdit(p.progress, v => store.upsert('projects', { id, progress: Math.max(0, Math.min(100, v)) }), { type: 'number', fmtFn: v => v + '%' }) : h('span', { class: 'num small', text: p.progress + '%' }));
      const kv = h('dl', { class: 'kv' });
      const row = (k, v) => kv.append(h('dt', { text: k }), h('dd', {}, v));
      row('Progress', prog); row('Client', (b_?.client || '—') + ' · ' + p.market); row('Type', p.type); row('Project manager', U.personName(p.pmId)); row('Creative team', h('span', { class: 'row wrap' }, ...p.designerIds.map(d => h('span', { class: 'row gap-sm small' }, U.avatar(d, 'sm'), U.personName(d))), p.designerIds.length ? null : '—'));
      row('Start', fmt.dateLong(p.startDate)); row(t('deadline_internal'), canEdit ? U.inlineEdit(p.internalDeadline, v => store.upsert('projects', { id, internalDeadline: v }), { fmtFn: fmt.dateLong }) : fmt.dateLong(p.internalDeadline)); row(t('deadline_client'), h('span', {}, canEdit ? U.inlineEdit(p.clientDeadline, v => store.upsert('projects', { id, clientDeadline: v }), { fmtFn: fmt.dateLong }) : fmt.dateLong(p.clientDeadline), ' ', h('span', { class: 'muted small', text: fmt.rel(p.clientDeadline) })));
      row('Hours', h('span', { class: 'num' }, `${fmt.num(c.actual)} logged · ${fmt.num(c.remainingHours)} remaining of `, canEdit ? U.inlineEdit(p.estimatedHours, v => store.upsert('projects', { id, estimatedHours: v }), { type: 'number' }) : fmt.num(p.estimatedHours), ' estimated'));
      if (money) { row('Budget / cost', h('span', { class: 'num' }, fmt.money(c.cost) + ' of ', canEdit ? U.inlineEdit(p.budget, v => store.upsert('projects', { id, budget: v }), { type: 'number', fmtFn: v => fmt.money(v) }) : fmt.money(p.budget))); if (MSO.canSeeMoney(role) || role === 'pm') row('Revenue / profit', h('span', { class: 'num' }, fmt.money(c.revenue) + ' · ', h('span', { class: 'pill ' + (c.margin < 20 ? 'bad' : c.margin < 40 ? 'warn' : 'good'), text: c.revenue ? fmt.pct(c.margin) + ' margin' : 'Unpriced' }))); }
      if (p.dependencies?.length) row(t('dependencies'), h('span', { class: 'row wrap' }, ...p.dependencies.map(d => { const dp = E.project(d); return dp ? h('button', { class: 'chip', text: dp.code + ' · ' + dp.stage, onclick: () => MSO.openProject(d) }) : null; })));
      b.append(kv);
      // actions
      const acts = h('div', { class: 'row wrap' });
      if (role !== 'accountant') { acts.append(h('button', { class: 'btn sm', html: icon('clock', 'sm') + ' ' + esc(t('log_time')), onclick: () => MSO.logTime({ projectId: id }) })); if (!MSO.timer()) acts.append(h('button', { class: 'btn sm', html: icon('play', 'sm') + ' ' + esc(t('timer')), onclick: () => { MSO.startTimer(id); MSO.toast('Timer running for ' + p.code); } })); acts.append(h('button', { class: 'btn sm', html: icon('upload', 'sm') + ' ' + esc(t('submit_review')), onclick: () => MSO.newSubmission({ projectId: id }) })); }
      if (p.designerIds.includes(me) || canEdit) acts.append(h('button', { class: 'btn sm', html: icon('flag', 'sm') + ' ' + esc(t('blocker')), onclick: async () => { const v = await MSO.prompt(t('blocker'), [{ k: 'text', label: 'What is blocking you?', type: 'textarea', full: true, required: true }]); if (v?.text) { await store.upsert('projects', { id, blockers: [...(p.blockers || []), { by: me, text: v.text, at: new Date().toISOString() }] }); store.log('Flagged blocker: ' + v.text, id); } } }), h('button', { class: 'btn sm', html: icon('calendar', 'sm') + ' ' + esc(t('extension')), onclick: async () => { const v = await MSO.prompt(t('extension'), [{ k: 'requestedDeadline', label: 'Proposed internal deadline', type: 'date', required: true }, { k: 'reason', label: 'Reason', type: 'textarea', full: true, required: true }], { requestedDeadline: MSO.addDays(p.internalDeadline, 2) }); if (v) { await store.upsert('extensionRequests', { projectId: id, by: me, requestedDeadline: v.requestedDeadline, reason: v.reason, at: new Date().toISOString(), status: 'pending' }); store.log('Requested deadline extension to ' + fmt.dateLong(v.requestedDeadline), id); MSO.toast('Extension requested'); } } }));
      if (canEdit) acts.append(h('button', { class: 'btn sm ghost danger', html: icon('trash', 'sm'), title: t('delete'), onclick: async () => { if (await MSO.confirm('Delete ' + p.code + '?', { danger: true, ok: t('delete') })) { await store.remove('projects', id); dr.close(); } } }));
      b.append(acts);
      // blockers & extension requests
      const exts = store.list('extensionRequests').filter(x => x.projectId === id && x.status === 'pending');
      if ((p.blockers || []).length || exts.length) { const bx = h('div', { class: 'stack gap-sm' }); (p.blockers || []).forEach((bl, i) => bx.append(h('div', { class: 'callout warn row between' }, h('span', {}, h('b', { text: U.personName(bl.by) + ': ' }), bl.text, h('span', { class: 'tiny muted', text: ' · ' + fmt.dateTime(bl.at) })), canEdit || bl.by === me ? h('button', { class: 'btn xs', text: 'Resolve', onclick: () => store.upsert('projects', { id, blockers: p.blockers.filter((_, j) => j !== i) }) }) : null))); exts.forEach(x => bx.append(h('div', { class: 'callout row between' }, h('span', {}, h('b', { text: U.personName(x.by) + ' asks to move the internal deadline to ' + fmt.dateLong(x.requestedDeadline) + '. ' }), x.reason), canEdit ? h('span', { class: 'row' }, h('button', { class: 'btn xs primary', text: 'Approve', onclick: async () => { await store.upsert('projects', { id, internalDeadline: x.requestedDeadline }); await store.upsert('extensionRequests', { id: x.id, status: 'approved' }); store.log('Approved extension to ' + fmt.dateLong(x.requestedDeadline), id); } }), h('button', { class: 'btn xs', text: 'Decline', onclick: () => store.upsert('extensionRequests', { id: x.id, status: 'declined' }) })) : h('span', { class: 'pill warn', text: 'Pending' })))); b.append(bx); }
      // brief
      b.append(U.card(t('brief'), h('div', {}, canEdit ? h('textarea', { class: 'input', text: p.brief || '', placeholder: 'Objectives, audience, tone, mandatories…', onchange: e => store.upsert('projects', { id, brief: e.target.value }) }) : h('p', { class: 'small', text: p.brief || 'No brief yet.' }), b_?.guidelinesUrl ? h('div', { class: 'mt-sm' }, U.linkBtn(b_.guidelinesUrl, 'Brand guidelines', 'drive')) : null)));
      // tasks (the unit of work): discipline, New/Amend, assignee, hours, status
      const tasks = E.tasksFor(id).sort((a, b) => (E.TASK_STATUS.indexOf(a.status) - E.TASK_STATUS.indexOf(b.status)) || (a.due || '').localeCompare(b.due || ''));
      const ar = E.amendRatio({ projectId: id }); const canTask = canEdit || p.designerIds.includes(me);
      const tcard = U.card('Tasks', null, h('div', { class: 'row gap-sm' }, ar && ar.amendTasks ? h('span', { class: 'pill ' + (ar.ratio >= 35 ? 'warn' : ''), title: fmt.pct(ar.clientShare) + ' of amends requested by the client', text: fmt.pct(ar.ratio) + ' amends' }) : null, canTask ? h('button', { class: 'btn xs primary', text: '+ Task', onclick: () => MSO.newTask(id) }) : null));
      if (tasks.length) tcard.append(U.table([
        { l: 'Task', v: tk => h('div', {}, h('div', { class: 'semi', text: tk.title }), h('div', { class: 'row gap-sm mt-xs' }, h('span', { class: 'pill', text: tk.discipline }), h('span', { class: 'pill ' + (tk.type === 'Amend' ? 'pink' : 'info'), text: tk.type === 'Amend' ? `Amend r${tk.round || 1} · ${tk.amendSource === 'client' ? 'client' : 'internal'}` : 'New' }), tk.assigneeId ? h('span', { class: 'row gap-sm tiny muted' }, U.avatar(tk.assigneeId, 'sm'), U.personName(tk.assigneeId).split(' ')[0]) : null)) },
        { l: 'Hours', r: true, nowrap: true, v: tk => h('span', { class: 'num ' + (tk.estimatedHours && E.taskHours(tk.id) > tk.estimatedHours ? 'bold' : ''), text: fmt.num(E.taskHours(tk.id), 1) + ' / ' + fmt.num(tk.estimatedHours || 0) }) },
        { l: 'Due', nowrap: true, v: tk => tk.due ? h('span', { class: tk.status !== 'done' && tk.due < MSO.today() ? 'pill warn' : 'small', text: fmt.date(tk.due) }) : '—' },
        { l: 'Status', nowrap: true, v: tk => canTask ? h('select', { class: 'input', style: { height: '28px', width: 'auto', paddingInline: '8px 28px' }, onchange: e => MSO.setTaskStatus(tk, e.target.value) }, ...E.TASK_STATUS.map(x => h('option', { value: x, text: x, selected: x === tk.status }))) : h('span', { class: 'pill ' + (tk.status === 'done' ? 'good' : tk.status === 'doing' ? 'info' : ''), text: tk.status }) },
        { l: '', nowrap: true, v: tk => canTask ? h('span', { class: 'row gap-sm' }, h('button', { class: 'iconbtn xs', html: icon('play', 'sm'), title: 'Log time on this task', onclick: () => MSO.logTime({ projectId: id, taskId: tk.id }) }), h('button', { class: 'iconbtn xs', html: icon('edit', 'sm'), title: t('edit'), onclick: () => MSO.newTask(id, tk) })) : null }
      ], tasks)); else tcard.append(U.empty('No tasks yet. Break the brief into tasks so hours, disciplines and amends can be tracked.'));
      if ((p.deliverables || []).length && !tasks.length && canEdit) tcard.append(h('button', { class: 'btn sm ghost', text: 'Turn ' + p.deliverables.length + ' deliverables into tasks', onclick: async () => { for (const d of p.deliverables) await store.upsert('tasks', { projectId: id, title: d.name, discipline: 'Design', type: 'New', status: d.done ? 'done' : 'todo', assigneeId: p.designerIds[0] || null, estimatedHours: Math.round((p.estimatedHours || 0) / p.deliverables.length), due: p.internalDeadline, createdAt: new Date().toISOString() }); } }));
      b.append(tcard);
      // submissions
      const subs = store.list('submissions').filter(s => s.projectId === id).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
      const sc = U.card('Design submissions', null, h('span', { class: 'muted small', text: subs.length + ' versions' }));
      if (subs.length) { const g = h('div', { class: 'gallery', style: { gridTemplateColumns: 'repeat(auto-fill,minmax(140px,1fr))' } }); subs.slice(0, 6).forEach(s => g.append(MSO.submissionCard(s, true))); sc.append(g); } else sc.append(U.empty('Nothing submitted yet.'));
      b.append(sc);
      // feedback history
      const fb = subs.flatMap(s => (s.comments || []).map(cm => Object.assign({ sub: s }, cm))).sort((a, b) => b.at.localeCompare(a.at));
      if (fb.length) { const fc = U.card(t('feedback') + ' history'); fb.slice(0, 8).forEach(cm => fc.append(h('div', { class: 'cmt', style: { padding: '6px 0' } }, U.avatar(cm.by === 'client' ? { name: 'Client', color: 'var(--pink)' } : cm.by, 'sm'), h('div', {}, h('div', { class: 'who' }, U.personName(cm.by), h('span', { class: 'pill ' + (cm.audience === 'client' ? 'pink' : ''), text: cm.audience }), h('span', { class: 'when', text: fmt.dateTime(cm.at) + ' · v' + cm.sub.version })), h('div', { class: 'txt', text: cm.text }))))); b.append(fc); }
      // time log
      const tl = store.list('timeEntries').filter(x => x.projectId === id).sort((a, b) => b.date.localeCompare(a.date));
      const byP = {}; tl.forEach(x => byP[x.personId] = (byP[x.personId] || 0) + x.hours);
      b.append(U.card('Time by person', C.hbars(Object.entries(byP).sort((a, b) => b[1] - a[1]).map(([pid, hrs]) => ({ label: U.personName(pid), value: hrs, color: E.person(pid)?.color })), { fmtV: v => fmt.num(v, 1) + ' h' })));
      if (money) { const exps = store.list('expenses').filter(e => e.projectId === id); if (exps.length) b.append(U.card('Direct costs', U.table([{ l: 'Date', v: e => fmt.date(e.date) }, { l: 'Vendor', v: e => e.vendor }, { l: 'Category', v: e => e.category }, { l: 'Amount', r: true, v: e => U.money(e.amount, e.currency) }, { l: 'Status', v: e => h('span', { class: 'pill ' + (e.status === 'approved' ? 'good' : e.status === 'pending' ? 'warn' : 'bad'), text: e.status }) }], exps))); }
      // activity
      const act = store.list('activity').filter(a => a.projectId === id).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 10);
      if (act.length) b.append(U.card('Activity', h('div', { class: 'stack gap-sm' }, ...act.map(a => h('div', { class: 'row small' }, U.avatar(a.by === 'client' ? { name: 'Client', color: 'var(--pink)' } : a.by, 'sm'), h('span', { class: 'grow' }, h('b', { text: U.personName(a.by) + ' ' }), a.text), h('span', { class: 'tiny faint nowrap', text: fmt.dateTime(a.at) }))))));
    }
    async function editProject(p) {
      const people = store.list('people');
      const v = await MSO.prompt('Edit ' + p.code, [
        { k: 'name', label: 'Project name', required: true, full: true }, { k: 'brandId', label: 'Brand', type: 'select', options: store.list('brands').map(b => ({ v: b.id, l: b.name })) }, { k: 'market', label: 'Market', type: 'select', options: ['KSA', 'UAE', 'EG', 'KW', 'QA', 'BH', 'OM'].map(m => ({ v: m, l: m })) }, { k: 'type', label: 'Project type', type: 'select', options: E.taxonomy().projectTypes.concat(p.type && !E.taxonomy().projectTypes.includes(p.type) ? [p.type] : []).map(x => ({ v: x, l: x })) }, { k: 'priority', label: 'Priority', type: 'select', options: ['Low', 'Normal', 'High', 'Critical'].map(x => ({ v: x, l: x })) },
        { k: 'pmId', label: 'Project manager', type: 'select', options: people.filter(x => ['pm', 'ceo'].includes(x.role)).map(x => ({ v: x.id, l: x.name })) }, { k: 'designerIds', label: 'Creative team', type: 'multiselect', options: people.filter(x => MSO.isCreative(x.role)).map(x => ({ v: x.id, l: x.name.split(' ')[0] })), full: true },
        { k: 'startDate', label: 'Start', type: 'date' }, { k: 'internalDeadline', label: t('deadline_internal'), type: 'date' }, { k: 'clientDeadline', label: t('deadline_client'), type: 'date' }, { k: 'estimatedHours', label: 'Estimated hours', type: 'number' }, { k: 'budget', label: 'Budget', type: 'number' }, { k: 'contractedRevenue', label: 'Contracted revenue', type: 'number' },
        { k: 'dependencies', label: 'Depends on', type: 'multiselect', options: store.list('projects').filter(x => x.id !== p.id && E.isOpen(x)).map(x => ({ v: x.id, l: x.code })), full: true }, { k: 'recurring', label: 'Recurring', type: 'checkbox' }, { k: 'driveUrl', label: 'Drive folder', full: true }, { k: 'figmaUrl', label: 'Figma / Adobe link', full: true }
      ], p, { wide: true });
      if (v) { await store.upsert('projects', Object.assign({ id: p.id }, v)); MSO.toast('Saved', 'good'); }
    }
  };
})();
