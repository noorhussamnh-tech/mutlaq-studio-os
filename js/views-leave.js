/* Leave — one place for time off: the approval queue, who is away when, balances, and my own requests. Approving updates capacity at once. */
(function () {
  const { h, t, fmt, esc, store, engine: E, ui: U, icon } = MSO;
  let month = null; let tab = null;
  MSO.views.leave = { render(page) {
    const role = MSO.role(); const me = MSO.me(); const myId = me?.id; const manager = ['ceo', 'pm'].includes(role);
    const S = store.state.settings; const allowance = S.leaveAllowance || 21; const year = MSO.today().slice(0, 4);
    const all = store.list('leaveRequests').slice().sort((a, b) => b.from.localeCompare(a.from));
    const pending = all.filter(x => x.status === 'pending');
    const actions = [h('button', { class: 'btn primary sm', html: icon('calendar', 'sm') + ' Request leave', onclick: () => MSO.requestLeave() })];
    if (manager) actions.unshift(h('button', { class: 'btn sm', text: '+ Record leave for someone', title: 'Adds approved leave on their behalf, e.g. sick leave phoned in', onclick: async () => { const v = await MSO.prompt('Record leave', [{ k: 'personId', label: 'Person', type: 'select', options: store.list('people').map(p => ({ v: p.id, l: p.name })), required: true }, { k: 'type', label: 'Type', type: 'select', options: E.LEAVE_TYPES.map(x => ({ v: x, l: x })) }, { k: 'from', label: 'From', type: 'date', required: true }, { k: 'to', label: 'To', type: 'date', required: true }, { k: 'reason', label: 'Note', full: true }], { type: 'Sick leave', from: MSO.today(), to: MSO.today() }); if (v) { const req = await store.upsert('leaveRequests', { personId: v.personId, type: v.type, from: v.from, to: v.to, reason: v.reason || 'Recorded by ' + (me?.name || 'manager'), status: 'pending', createdAt: new Date().toISOString() }); await E.approveLeave(req, MSO.session().personId); MSO.toast('Leave recorded', 'good'); MSO.rerender(); } } }));
    page.append(MSO.pageHead(t('nav_leave'), manager ? 'Requests to decide, who is away when, and how much annual leave each person has left. Approving a request updates that person\'s capacity immediately.' : 'Request time off, follow its status, and see when the team is away.', actions));
    tab = tab || (manager ? 'requests' : 'mine');
    const tabs = [manager ? { id: 'requests', l: 'Requests' + (pending.length ? ` (${pending.length})` : '') } : null, { id: 'calendar', l: 'Who is away' }, manager || role === 'accountant' ? { id: 'balances', l: 'Balances' } : null, { id: 'mine', l: 'My leave' }].filter(Boolean);
    page.append(h('div', { class: 'row wrap between toolbar' }, U.sectionTabs(tabs, tab, v => { tab = v; MSO.rerender(); })));
    const pill = x => h('span', { class: 'pill ' + ({ pending: 'warn', approved: 'good', declined: 'bad', cancelled: '' }[x.status] || ''), text: x.status });
    const range = x => fmt.date(x.from) + (x.to !== x.from ? ' → ' + fmt.date(x.to) : '');
    const days = x => { const n = E.leaveDays(x.from, x.to); return n + ' working day' + (n === 1 ? '' : 's'); };

    if (tab === 'requests' && manager) {
      const q = U.card('Waiting for a decision', null, h('span', { class: 'muted small', text: pending.length ? 'Overlaps with other leave and client deadlines are flagged.' : '' }));
      if (!pending.length) q.append(U.empty('Nothing waiting. New requests appear here and in your notifications.'));
      pending.sort((a, b) => a.from.localeCompare(b.from)).forEach(r => { const p = E.person(r.personId); const ov = E.leaveOverlap(r); const used = (p?.leave || []).filter(l => l.type === 'Annual leave' && l.from.startsWith(year)).reduce((a, l) => a + E.leaveDays(l.from, l.to), 0);
        q.append(h('div', { class: 'row wrap', style: { padding: '12px 0', borderTop: '1px solid var(--rule)' } }, U.avatar(p || { name: '?' }), h('div', { class: 'grow' }, h('div', { class: 'semi', text: `${p?.name || '—'} · ${r.type}` }), h('div', { class: 'small', text: `${fmt.dateLong(r.from)}${r.to !== r.from ? ' → ' + fmt.dateLong(r.to) : ''} · ${days(r)}` + (r.type === 'Annual leave' ? ` · ${Math.max(0, allowance - used)} of ${allowance} days left this year` : '') }), r.reason ? h('div', { class: 'tiny muted', text: '“' + r.reason + '”' }) : null, ov.others.length || ov.deadlines.length ? h('div', { class: 'tiny', style: { color: 'var(--warn)' } }, ov.others.length ? `Also off then: ${ov.others.join(', ')}. ` : '', ov.deadlines.length ? `Client deadlines in that window: ${ov.deadlines.map(x => x.code).join(', ')}.` : '') : h('div', { class: 'tiny', style: { color: 'var(--good)' }, text: 'No overlap with other leave or client deadlines.' })),
          h('div', { class: 'row gap-sm' }, h('button', { class: 'btn sm primary', html: icon('check', 'sm') + ' Approve', onclick: async () => { await E.approveLeave(r, MSO.session().personId); MSO.toast('Leave approved', 'good'); MSO.rerender(); } }), h('button', { class: 'btn sm ghost danger', text: 'Decline', onclick: async () => { const v = await MSO.prompt('Decline leave request', [{ k: 'note', label: 'Reason (shown to them)', full: true }], {}, { ok: 'Decline' }); if (!v) return; await E.declineLeave(r, MSO.session().personId, v.note); MSO.toast('Declined'); MSO.rerender(); } })))); });
      page.append(q);
      const hist = all.filter(x => x.status !== 'pending');
      const hc = U.card('All requests', null, h('span', { class: 'muted small', text: hist.length + ' decided' }));
      if (hist.length) hc.append(U.table([{ l: 'Person', v: x => h('span', { class: 'row gap-sm' }, U.avatar(x.personId, 'sm'), U.personName(x.personId)) }, { l: 'Type', v: x => x.type }, { l: 'Dates', nowrap: true, v: x => range(x) }, { l: 'Days', r: true, v: x => String(E.leaveDays(x.from, x.to)) }, { l: 'Status', v: x => pill(x) }, { l: 'Decided by', v: x => x.decidedBy ? U.personName(x.decidedBy) : '—' }, { l: 'Note', v: x => h('span', { class: 'muted small', text: x.note || x.reason || '' }) }, { l: '', v: x => x.status === 'approved' && x.to >= MSO.today() ? h('button', { class: 'btn xs ghost', text: 'Cancel', onclick: async () => { if (await MSO.confirm('Cancel this approved leave? Their capacity is restored.')) { await E.cancelLeave(x); MSO.rerender(); } } }) : null }], hist.slice(0, 60))); else hc.append(U.empty('No decided requests yet.'));
      page.append(hc);
    }

    if (tab === 'calendar') {
      const evs = []; const people = store.list('people');
      people.forEach(p => (p.leave || []).forEach(l => { for (let d = l.from; d <= l.to; d = MSO.addDays(d, 1)) evs.push({ date: d, label: p.name.split(' ')[0] + ' · ' + l.type, cls: 'leave', p }); }));
      pending.forEach(r => { for (let d = r.from; d <= r.to; d = MSO.addDays(d, 1)) evs.push({ date: d, label: (E.person(r.personId)?.name.split(' ')[0] || '?') + ' · ' + r.type + ' (pending)', cls: 'pending' }); });
      (S.holidays || []).forEach(hd => evs.push({ date: hd.date, label: 'Holiday · ' + hd.name, cls: 'client' }));
      const g = h('div', { class: 'grid', style: { gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,.6fr)' } });
      { const tc = U.card('Team calendar', MSO.monthCalendar(evs, { month, onMonth: m => { month = m; MSO.rerender(); } })); tc.append(h('p', { class: 'note', text: 'Approved leave in green, pending requests in grey, studio holidays in pink. Click a day to open it. Holidays are set under Settings → Studio.' })); g.append(tc); }
      const soon = []; people.forEach(p => (p.leave || []).forEach(l => { if (l.to >= MSO.today() && l.from <= MSO.addDays(MSO.today(), 60)) soon.push({ p, l }); })); soon.sort((a, b) => a.l.from.localeCompare(b.l.from));
      const sc = U.card('Away in the next 60 days'); soon.forEach(u => sc.append(h('div', { class: 'row small', style: { padding: '7px 0', borderTop: '1px solid var(--rule)' } }, U.avatar(u.p, 'sm'), h('span', { class: 'grow' }, h('b', { text: u.p.name }), ' · ' + u.l.type), h('span', { class: 'muted nowrap', text: range(u.l) })))); if (!soon.length) sc.append(U.empty('Nobody is away in the next 60 days.'));
      const today = people.filter(p => (p.leave || []).some(l => l.from <= MSO.today() && l.to >= MSO.today()));
      sc.prepend(h('div', { class: 'row gap-sm wrap', style: { paddingBottom: '8px' } }, h('span', { class: 'pill ' + (today.length ? 'warn' : 'good'), text: today.length ? today.length + ' away today' : 'Everyone in today' }), ...today.map(p => h('span', { class: 'chip', text: p.name.split(' ')[0] }))));
      g.append(sc); page.append(g);
    }

    if (tab === 'balances' && (manager || role === 'accountant')) {
      const rows = store.list('people').filter(p => p.role !== 'freelancer').map(p => { const mine = all.filter(x => x.personId === p.id && x.from.startsWith(year)); const by = type => (p.leave || []).filter(l => l.type === type && l.from.startsWith(year)).reduce((a, l) => a + E.leaveDays(l.from, l.to), 0); const annual = by('Annual leave'); const pend = mine.filter(x => x.status === 'pending' && x.type === 'Annual leave').reduce((a, x) => a + E.leaveDays(x.from, x.to), 0); return { p, annual, sick: by('Sick leave'), unpaid: by('Unpaid leave'), training: by('Training'), pend, left: Math.max(0, allowance - annual) }; }).sort((a, b) => a.left - b.left);
      const bc = U.card(`Annual leave balances · ${year}`, null, role === 'ceo' ? h('button', { class: 'btn xs', text: `Allowance: ${allowance} days`, title: 'Change the annual allowance', onclick: async () => { const v = await MSO.prompt('Annual leave allowance', [{ k: 'n', label: 'Working days per person per year', type: 'number', required: true }], { n: allowance }); if (v?.n) { await store.saveSettings({ leaveAllowance: +v.n }); MSO.rerender(); } } }) : h('span', { class: 'muted small', text: allowance + ' days per year' }));
      bc.append(U.table([{ l: 'Person', v: r => h('span', { class: 'row gap-sm' }, U.avatar(r.p, 'sm'), h('span', {}, h('div', { text: r.p.name }), h('div', { class: 'tiny muted', text: r.p.title || t('role_' + r.p.role) }))) }, { l: 'Annual used', r: true, v: r => String(r.annual) }, { l: 'Pending', r: true, v: r => r.pend ? h('span', { class: 'pill warn', text: String(r.pend) }) : '—' }, { l: 'Left', r: true, v: r => h('span', { class: 'num ' + (r.left <= 3 ? 'bold' : ''), text: String(r.left) }) }, { l: 'Balance', v: r => h('div', { class: 'row', style: { minWidth: '120px' } }, U.progress(Math.round(r.annual / allowance * 100))) }, { l: 'Sick', r: true, v: r => String(r.sick) }, { l: 'Training', r: true, v: r => String(r.training) }, { l: 'Unpaid', r: true, v: r => String(r.unpaid) }], rows));
      bc.append(h('p', { class: 'note', text: 'Sick, training and unpaid days are shown for planning, not for ranking people. Freelancers are not on an allowance.' }));
      page.append(bc);
    }

    if (tab === 'mine') {
      const mine = all.filter(x => x.personId === myId); const used = (me?.leave || []).filter(l => l.type === 'Annual leave' && l.from.startsWith(year)).reduce((a, l) => a + E.leaveDays(l.from, l.to), 0);
      const g = h('div', { class: 'grid c3' });
      if (role !== 'freelancer') { g.append(U.tile({ k: 'Annual leave left', v: String(Math.max(0, allowance - used)), n: `of ${allowance} days in ${year}` })); g.append(U.tile({ k: 'Approved this year', v: String(used), n: 'working days' })); }
      g.append(U.tile({ k: 'Pending', v: String(mine.filter(x => x.status === 'pending').length), n: 'awaiting a decision' })); page.append(g);
      const mc = U.card('My requests', null, h('button', { class: 'btn xs primary', text: '+ Request leave', onclick: () => MSO.requestLeave() }));
      if (mine.length) mc.append(U.table([{ l: 'Type', v: x => h('b', { text: x.type }) }, { l: 'Dates', nowrap: true, v: x => range(x) }, { l: 'Days', r: true, v: x => String(E.leaveDays(x.from, x.to)) }, { l: 'Status', v: x => pill(x) }, { l: 'Note', v: x => h('span', { class: 'muted small', text: x.status === 'declined' && x.note ? 'Declined: ' + x.note : (x.reason || '') }) }, { l: '', v: x => x.status === 'pending' || (x.status === 'approved' && x.from > MSO.today()) ? h('button', { class: 'btn xs ghost', text: x.status === 'pending' ? 'Withdraw' : 'Cancel', onclick: async () => { if (await MSO.confirm(x.status === 'pending' ? 'Withdraw this request?' : 'Cancel this approved leave?')) { await E.cancelLeave(x); MSO.rerender(); } } }) : null }], mine)); else mc.append(U.empty('No leave requested yet. Your manager is notified the moment you send one.'));
      page.append(mc);
    }
  } };
})();
