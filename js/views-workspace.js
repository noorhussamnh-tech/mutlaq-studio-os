/* My Workspace — a designer's day: priorities, deadlines, feedback, capacity, timer. No financials. */
(function () {
  const MSO = window.MSO; const { h, t, fmt, esc, store, engine: E, ui: U, charts: C, icon } = MSO;
  MSO.views.workspace = { render(page) {
    const me = MSO.me(); const myId = me.id; const role = MSO.role();
    const mine = E.projectsComputed().filter(p => E.isOpen(p) && (p.designerIds.includes(myId) || p.pmId === myId));
    const subs = store.list('submissions').filter(s => s.personId === myId);
    const week = E.weekCapacity(me, MSO.weekStart());
    const hour = MSO.now().getHours(); const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    page.append(MSO.pageHead(`${greet}, ${me.name.split(' ')[0]}`, `${fmt.dateLong(MSO.today())} · ${mine.length} active projects · ${fmt.num(week.remaining)} h free this week`,
      [h('button', { class: 'btn sm', html: icon('calendar', 'sm') + ' Request leave', onclick: () => MSO.requestLeave() }), h('button', { class: 'btn sm', html: icon('clock', 'sm') + ' ' + esc(t('log_time')), onclick: () => MSO.logTime() }), h('button', { class: 'btn primary sm', html: icon('upload', 'sm') + ' ' + esc(t('submit_review')), onclick: () => MSO.newSubmission() })]));

    // Today's priorities: ranked by risk score, deadline proximity, pending revisions
    const prios = mine.map(p => { let score = p.c.risk.score; if (p.c.daysLeft <= 2) score += 30; if (subs.some(s => s.projectId === p.id && s.status === 'revisions')) score += 25; if (p.stage === 'Revisions') score += 20; return { p, score }; }).sort((a, b) => b.score - a.score).slice(0, 5);
    const grid = h('div', { class: 'grid', style: { gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,.8fr)' } });
    const left = h('div', { class: 'stack' });
    const pc = U.card("Today's priorities");
    prios.forEach(({ p }, i) => { const rev = subs.find(s => s.projectId === p.id && s.status === 'revisions'); pc.append(h('div', { class: 'row', style: { padding: '9px 0', borderTop: i ? '1px solid var(--rule)' : 0, cursor: 'pointer' }, onclick: () => MSO.openProject(p.id) }, h('span', { class: 'avatar sm', style: { background: E.brand(p.brandId)?.brandColor }, text: String(i + 1) }), h('div', { class: 'grow truncate' }, h('div', { class: 'semi truncate', text: p.name }), h('div', { class: 'tiny muted truncate', text: `${E.brand(p.brandId)?.name} · ${p.stage}${rev ? ' · revisions requested on v' + rev.version : ''}` })), p.c.risk.level !== 'low' ? U.riskPill(p.c.risk) : null, h('span', { class: 'pill ' + (p.c.daysLeft < 0 ? 'bad' : p.c.daysLeft <= 2 ? 'warn' : ''), html: icon('clock', 'sm') + ' ' + esc(fmt.rel(p.internalDeadline)) }), MSO.timer()?.projectId === p.id ? h('button', { class: 'btn xs pink', html: icon('pause', 'sm'), onclick: e => { e.stopPropagation(); MSO.stopTimer(); } }) : h('button', { class: 'btn xs', html: icon('play', 'sm'), title: 'Start timer', onclick: e => { e.stopPropagation(); MSO.startTimer(p.id); MSO.toast('Timer running for ' + p.code); } }))); });
    if (!prios.length) pc.append(U.empty('No active assignments. Enjoy the calm or pick up pitch work.')); left.append(pc);

    // Pending feedback & revisions
    const pend = subs.filter(s => ['revisions', 'internal_review', 'client_review'].includes(s.status)).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
    const fc = U.card('Feedback & revision requests', null, h('span', { class: 'pill ' + (pend.some(s => s.status === 'revisions') ? 'warn' : ''), text: pend.filter(s => s.status === 'revisions').length + ' to revise' }));
    pend.slice(0, 6).forEach(s => { const last = (s.comments || []).slice(-1)[0]; fc.append(h('div', { class: 'row', style: { padding: '8px 0', borderTop: '1px solid var(--rule)', cursor: 'pointer' }, onclick: () => MSO.openSubmission(s.id) }, h('img', { src: s.thumb, alt: '', style: { width: '52px', height: '39px', objectFit: 'cover', borderRadius: '6px' } }), h('div', { class: 'grow truncate' }, h('div', { class: 'semi truncate', text: s.title + ' · v' + s.version }), h('div', { class: 'tiny muted truncate', text: last ? `${U.personName(last.by)}: ${last.text}` : 'Awaiting review' })), h('span', { class: 'pill ' + ({ revisions: 'warn', internal_review: 'info', client_review: 'pink' }[s.status]), text: s.status.replace('_', ' ') }))); });
    if (!pend.length) fc.append(U.empty('Nothing waiting on you.')); left.append(fc);

    // My tasks: open tasks assigned to me, soonest first
    const myTasks = store.list('tasks').filter(tk => tk.assigneeId === myId && tk.status !== 'done' && E.project(tk.projectId) && E.isOpen(E.project(tk.projectId))).sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
    const tc = U.card('My tasks', null, h('span', { class: 'muted small', text: myTasks.length + ' open · ' + fmt.num(myTasks.reduce((a, tk) => a + Math.max(0, (tk.estimatedHours || 0) - E.taskHours(tk.id)), 0)) + ' h remaining' }));
    if (myTasks.length) tc.append(U.table([{ l: 'Task', v: tk => h('div', {}, h('div', { class: 'semi', text: tk.title }), h('div', { class: 'tiny muted', text: (E.project(tk.projectId)?.code || '') + ' · ' + (E.brand(E.project(tk.projectId)?.brandId)?.name || '') })) }, { l: 'Discipline', v: tk => h('span', { class: 'pill', text: tk.discipline }) }, { l: 'Type', v: tk => h('span', { class: 'pill ' + (tk.type === 'Amend' ? 'pink' : 'info'), text: tk.type === 'Amend' ? 'Amend r' + (tk.round || 1) : 'New' }) }, { l: 'Due', nowrap: true, v: tk => tk.due ? h('span', { class: tk.due < MSO.today() ? 'pill warn' : '', text: fmt.rel(tk.due) }) : '—' }, { l: 'Hours', r: true, v: tk => h('span', { class: 'num', text: fmt.num(E.taskHours(tk.id), 1) + ' / ' + fmt.num(tk.estimatedHours || 0) }) }, { l: 'Status', v: tk => h('select', { class: 'input', style: { height: '28px', width: 'auto' }, onchange: e => MSO.setTaskStatus(tk, e.target.value) }, ...E.TASK_STATUS.map(x => h('option', { value: x, text: x, selected: x === tk.status }))) }, { l: '', v: tk => h('button', { class: 'btn xs', html: icon('play', 'sm'), title: 'Log time', onclick: () => MSO.logTime({ projectId: tk.projectId, taskId: tk.id }) }) }], myTasks.slice(0, 12), { onRow: tk => MSO.openProject(tk.projectId) })); else tc.append(U.empty('No open tasks assigned to you.'));
    left.append(tc);
    // Assigned projects table
    left.append(U.card('Assigned projects', U.table([{ l: 'Project', v: p => h('div', {}, h('div', { class: 'semi', text: p.name }), h('div', { class: 'tiny muted', text: p.code + ' · ' + E.brand(p.brandId)?.name })) }, { l: 'Stage', v: p => U.stagePill(p.stage) }, { l: 'Progress', v: p => h('div', { class: 'row', style: { minWidth: '100px' } }, U.progress(p.progress), h('span', { class: 'tiny num', text: p.progress + '%' })) }, { l: 'My hours', r: true, v: p => h('span', { class: 'num', text: fmt.num(E.hoursFor(p.id, myId), 1) }) }, { l: t('deadline_internal'), nowrap: true, v: p => fmt.date(p.internalDeadline) }, { l: t('deadline_client'), nowrap: true, v: p => fmt.date(p.clientDeadline) }, { l: '', v: p => h('span', { class: 'row' }, U.linkBtn(p.driveUrl, 'Drive', 'drive'), U.linkBtn(p.figmaUrl, 'Figma', 'figma')) }], mine.sort((a, b) => a.internalDeadline.localeCompare(b.internalDeadline)), { onRow: p => MSO.openProject(p.id) })));
    grid.append(left);

    const right = h('div', { class: 'stack' });
    // Weekly capacity
    const cap = U.card('This week', h('div', { class: 'stack gap-sm' }, h('div', { class: 'tiles' }, U.tile({ k: 'Logged', v: fmt.num(week.actual, 1) + '<small> h</small>' }), U.tile({ k: 'Planned', v: fmt.num(week.allocated) + '<small> h</small>', cls: week.allocated > week.available ? 'pink' : '' }), U.tile({ k: 'Available', v: fmt.num(week.available) + '<small> h</small>' })),
      h('div', { class: 'heatgrid', style: { gridTemplateColumns: 'repeat(7,1fr)' } }, ...week.days.map(d => { const hrs = store.list('timeEntries').filter(x => x.personId === myId && x.date === d.date).reduce((a, x) => a + x.hours, 0); return h('div', { class: 'hcell ' + (!d.isWork ? 'hm-off' : d.onLeave ? 'hm-off' : C.heat(d.available ? hrs / d.available : null)), title: `${fmt.dateLong(d.date)}: ${fmt.num(hrs, 1)} h${d.onLeave ? ' · on leave' : ''}`, text: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][new Date(d.date + 'T12:00:00').getDay()] }); })),
      h('p', { class: 'tiny muted', text: 'Planned hours are your share of remaining work on assigned projects. Hours are for planning, never for ranking people.' })));
    right.append(cap);
    // Upcoming deadlines
    const ups = mine.flatMap(p => [{ d: p.internalDeadline, l: 'Internal', p }, { d: p.clientDeadline, l: 'Client', p }]).filter(x => x.d >= MSO.today()).sort((a, b) => a.d.localeCompare(b.d)).slice(0, 7);
    right.append(U.card('Upcoming deadlines', h('div', { class: 'stack gap-sm' }, ...ups.map(u => h('div', { class: 'row small', style: { cursor: 'pointer' }, onclick: () => MSO.openProject(u.p.id) }, h('span', { class: 'pill ' + (u.l === 'Client' ? 'pink' : ''), text: u.l }), h('span', { class: 'grow truncate', text: u.p.name }), h('span', { class: 'num muted nowrap', text: fmt.date(u.d) }))), ups.length ? null : U.empty())));
    // Approved & completed
    const approved = subs.filter(s => s.status === 'approved');
    right.append(U.card('Approved designs', h('div', { class: 'gallery', style: { gridTemplateColumns: 'repeat(auto-fill,minmax(110px,1fr))' } }, ...approved.slice(0, 6).map(s => MSO.submissionCard(s, true))), h('p', { class: 'note', text: `${approved.length} approved · ${mine.flatMap(p => p.deliverables).filter(d => d.done).length} deliverables completed across active projects` })));
    // My leave: requests and their status
    const myLeave = store.list('leaveRequests').filter(x => x.personId === myId).sort((a, b) => b.from.localeCompare(a.from));
    const usedDays = myLeave.filter(x => x.status === 'approved' && x.type === 'Annual leave' && x.from.startsWith(MSO.today().slice(0, 4))).reduce((a, x) => a + E.leaveDays(x.from, x.to), 0);
    const lc = U.card('My leave', null, h('span', { class: 'muted small', text: usedDays + ' annual leave day' + (usedDays === 1 ? '' : 's') + ' approved this year' }));
    myLeave.slice(0, 6).forEach(x => lc.append(h('div', { class: 'row small', style: { padding: '7px 0', borderTop: '1px solid var(--rule)' } }, h('span', { class: 'pill ' + ({ pending: 'warn', approved: 'good', declined: 'bad', cancelled: '' }[x.status]), text: x.status }), h('span', { class: 'grow' }, h('b', { text: x.type }), ' · ' + fmt.date(x.from) + (x.to !== x.from ? ' → ' + fmt.date(x.to) : ''), x.note ? h('span', { class: 'muted', text: ' · ' + x.note }) : null), x.status === 'pending' || (x.status === 'approved' && x.from > MSO.today()) ? h('button', { class: 'btn xs ghost', text: x.status === 'pending' ? 'Withdraw' : 'Cancel', onclick: async () => { if (await MSO.confirm('Cancel this leave?', { ok: 'Yes, cancel' })) { await E.cancelLeave(x); MSO.rerender(); } } }) : null)));
    if (!myLeave.length) lc.append(U.empty('No leave requested yet.')); lc.append(h('button', { class: 'btn sm mt-sm', html: icon('calendar', 'sm') + ' Request leave', onclick: () => MSO.requestLeave() })); right.append(lc);
    // Personal calendar (next 14 days)
    const evs = []; mine.forEach(p => { evs.push({ date: p.internalDeadline, label: p.code + ' internal', p }); evs.push({ date: p.clientDeadline, label: p.code + ' client', cls: 'client', p }); }); (me.leave || []).forEach(l => { for (let d = l.from; d <= l.to; d = MSO.addDays(d, 1)) evs.push({ date: d, label: l.type, cls: 'leave' }); });
    right.append(U.card('My calendar', MSO.monthCalendar(evs, { onEvent: ev => ev.p && MSO.openProject(ev.p.id) })));
    grid.append(right); page.append(grid);
  } };
})();
