/* Studio Overview — the command center. CEO sees finance + operations; PM sees operations; accountant sees finance. */
(function () {
  const MSO = window.MSO; const { h, t, fmt, esc, store, engine: E, ui: U, charts: C, icon } = MSO;
  MSO.views.overview = { render(page) {
    const role = MSO.role(); const money = MSO.canSeeMoney(role); const s = E.summary(); const alerts = E.alerts();
    const ms = E.monthlySeries(12); const last = ms[ms.length - 1], prev = ms[ms.length - 2];
    const delta = (a, b) => b ? (a - b) / Math.abs(b) * 100 : null;
    page.append(MSO.pageHead(role === 'accountant' ? 'Financial pulse' : 'Studio command center', role === 'pm' ? 'What is moving, what is stuck and who is stretched, as of ' + fmt.dateLong(MSO.today()) + '.' : 'Plan, predict, enable. The state of the studio as of ' + fmt.dateLong(MSO.today()) + '.',
      [h('button', { class: 'btn sm', html: icon('refresh', 'sm') + ' Refresh', onclick: () => MSO.rerender() })]));

    const pendingCard = MSO.pendingRequestsCard && MSO.pendingRequestsCard(); if (pendingCard) page.append(pendingCard);
    // KPI tiles
    const tiles = h('div', { class: 'tiles' });
    if (money) {
      tiles.append(
        U.tile({ k: t('contracted'), v: fmt.money(s.contracted, null, { compact: true }), n: 'Signed projects + retainer terms', cls: 'hero' }),
        U.tile({ k: t('recognized'), v: fmt.money(s.recognized, null, { compact: true }), n: 'Earned by progress and months served' }),
        U.tile({ k: t('invoiced'), v: fmt.money(s.invoiced, null, { compact: true }), n: 'Excluding tax, all time', spark: ms.map(m => m.revenue) }),
        U.tile({ k: t('collected'), v: fmt.money(s.collected, null, { compact: true }), n: 'Cash received incl. tax', spark: ms.map(m => m.collected) }),
        U.tile({ k: t('outstanding'), v: fmt.money(s.outstanding, null, { compact: true }), n: fmt.money(s.overdue, null, { compact: true }) + ' overdue', cls: s.overdue > 0 ? 'bad' : '' , onclick: () => MSO.go('finance-receivables') }),
        U.tile({ k: t('opex') + ' YTD', v: fmt.money(s.opexYTD, null, { compact: true }), n: 'Salaries, software, production, office', spark: ms.map(m => m.expenses) }),
        U.tile({ k: t('gross') + ' YTD', v: fmt.money(s.gross, null, { compact: true }), n: 'Revenue minus billable labour and direct costs' }),
        U.tile({ k: t('opprofit') + ' YTD', v: fmt.money(s.operating, null, { compact: true }), n: t('margin') + ' ' + fmt.pct(s.margin, 1), cls: s.operating >= 0 ? 'good' : 'bad' }),
        U.tile({ k: t('cash'), v: fmt.money(s.cash, null, { compact: true }), n: 'Verified balances across accounts', onclick: () => MSO.go('finance-cashflow') }),
        U.tile({ k: t('projected'), v: fmt.money(s.projectedCash, null, { compact: true }), n: 'Expected collections minus commitments', cls: s.projectedCash < 0 ? 'bad' : 'accent' })
      );
    }
    tiles.append(
      U.tile({ k: t('active'), v: String(s.active), n: store.list('projects').filter(p => E.isOpen(p) && p.recurring).length + ' recurring', onclick: () => MSO.go('pipeline') }),
      U.tile({ k: t('at_risk'), v: String(s.atRisk), n: s.atRiskList.slice(0, 2).map(p => p.code).join(', ') || 'None', cls: s.atRisk ? 'pink' : 'good', onclick: () => MSO.go('pipeline') }),
      U.tile({ k: t('ontime'), v: s.onTime == null ? '—' : fmt.pct(s.onTime), n: 'Delivered on or before client deadline' }),
      U.tile({ k: t('utilization'), v: fmt.pct(s.utilization), n: 'Logged vs available, this week', onclick: () => MSO.go('resources') })
    );
    if (money) tiles.append(U.tile({ k: t('concentration'), v: fmt.pct(s.concentration), n: s.topClient + ' of last 12 months revenue', cls: s.concentration > 35 ? 'warn' : '' }));
    page.append(tiles);

    // Attention panel + intelligence
    const grid = h('div', { class: 'grid', style: { gridTemplateColumns: 'minmax(0,1.15fr) minmax(0,1fr)' } });
    const visible = alerts.filter(a => money || !['overdue', 'cash', 'profit', 'budget', 'renewal'].includes(a.type));
    const att = U.card(t('attention'), null, h('span', { class: 'pill ' + (visible.some(a => a.sev === 'critical') ? 'bad' : visible.length ? 'warn' : 'good'), text: visible.length + ' items' }));
    const list = h('div', { class: 'alerts' }); let shown = 8;
    const draw = () => { list.innerHTML = ''; visible.slice(0, shown).forEach(a => list.append(h('div', { class: 'alert', style: { cursor: 'pointer' }, onclick: () => { if (a.link.startsWith('#pipeline/')) MSO.openProject(a.link.split('/')[1]); else if (a.link.startsWith('#brands/')) MSO.go('brands', { open: { brand: a.link.split('/')[1] } }); else MSO.go(a.link.slice(1).replace('/', '-')); } }, h('span', { class: 'sev ' + a.sev }), h('div', {}, h('div', { class: 't', text: a.title }), h('div', { class: 'why' }, h('b', { text: t('why') + ': ' }), a.why), h('div', { class: 'act' }, h('b', { text: t('action') }), h('span', { text: a.action }))), h('span', { class: 'faint', html: icon('chevron', 'sm') })))); if (!visible.length) list.append(U.empty(t('all_clear'))); if (visible.length > shown) list.append(h('button', { class: 'btn ghost sm', text: `Show ${visible.length - shown} more`, onclick: () => { shown += 10; draw(); } })); };
    draw(); att.append(list); grid.append(att);

    const right = h('div', { class: 'stack' });
    if (money) {
      right.append(U.card('Revenue vs expenses vs profit', C.bars({ data: ms.map(m => ({ label: fmt.month(m.month), values: [m.revenue, m.expenses] })), names: ['Revenue (invoiced)', 'Expenses', 'Profit'], line: ms.map(m => m.profit), height: 230, label: 'Monthly revenue, expenses and profit' })));
      const fc = [30, 60, 90].map(d => ({ d, f: E.cashForecast(d) }));
      right.append(U.card('Cash flow projection', h('div', { class: 'stack' }, h('div', { class: 'tiles' }, ...fc.map(({ d, f }) => U.tile({ k: d + ' days', v: fmt.money(f.closing, null, { compact: true }), n: `in ${fmt.money(f.inflow, null, { compact: true })} · out ${fmt.money(f.outflow, null, { compact: true })}`, cls: f.closing < 0 ? 'bad' : '' }))), h('p', { class: 'tiny muted', text: 'Inflows are weighted by each client\'s payment history. Outflows include recurring commitments, pending expenses and unverified debits.' })), h('button', { class: 'btn sm ghost', text: 'Open cash flow', onclick: () => MSO.go('finance-cashflow') })));
    } else {
      right.append(U.card('Pipeline by stage', C.hbars(store.state.settings.stages.map(st => ({ label: st, value: store.list('projects').filter(p => p.stage === st).length })).filter(r => r.value), { fmtV: v => v + ' projects' })));
      const cap = E.teamCapacity(MSO.weekStart());
      right.append(U.card('Team capacity vs committed workload', C.hbars(cap.map(c => ({ label: c.person.name.split(' ')[0], value: c.allocated, cap: c.available, over: c.allocated > c.available * 1.05, sub: fmt.num(c.available) + ' h available' })), { fmtV: v => fmt.num(v) + ' h', max: Math.max(...cap.map(c => Math.max(c.available, c.allocated))) }), h('button', { class: 'btn sm ghost', text: 'Open resource planning', onclick: () => MSO.go('resources') })));
    }
    grid.append(right); page.append(grid);

    if (money) {
      const byBrand = E.revenueByBrand(12), byRegion = E.revenueByRegion(12), bySvc = E.revenueByService(12);
      const g2 = h('div', { class: 'grid c3' });
      g2.append(U.card('Revenue & profitability by brand', C.hbars(byBrand.map(r => ({ label: E.brand(r.brandId)?.name || '—', value: r.revenue, sub: fmt.pct(r.margin) + ' margin', color: r.margin < 20 ? 'var(--s2)' : 'var(--s1)', href: r.brandId })), {}), h('p', { class: 'note', text: 'Last 12 months, invoiced excluding tax. Magenta marks margins under 20%.' })));
      g2.append(U.card('Revenue & profitability by region', C.hbars(byRegion.map(r => ({ label: r.region, value: r.revenue, sub: fmt.pct(r.margin) + ' margin' })))));
      g2.append(U.card('Revenue by service category', C.hbars(bySvc.map(r => ({ label: r.type, value: r.revenue })))));
      page.append(g2);
      g2.querySelectorAll('.hrow[data-href]').forEach(r => r.onclick = () => MSO.go('brands', { open: { brand: r.dataset.href } }));

      const g3 = h('div', { class: 'grid c2' });
      const total = byBrand.reduce((a, b) => a + b.revenue, 0);
      g3.append(U.card('Client concentration & dependency', h('div', {}, C.segments(byBrand.slice(0, 3).map((r, i) => ({ label: E.brand(r.brandId)?.name, value: r.revenue, color: C.series[i] })).concat([{ label: 'Others', value: byBrand.slice(3).reduce((a, b) => a + b.revenue, 0), color: 'var(--ink-faint)' }])), h('p', { class: 'note', text: `Top client is ${fmt.pct(s.concentration)} of revenue. ${s.concentration > 35 ? 'Above the 35% comfort line: losing this account would stress payroll cover.' : 'Within a healthy range.'}` }))));
      const proj = E.projectsComputed().filter(p => p.contractedRevenue > 0).sort((a, b) => a.c.margin - b.c.margin);
      g3.append(U.card('Project profitability (lowest margins first)', U.table([
        { l: 'Project', v: p => h('div', {}, h('div', { class: 'semi', text: p.name }), h('div', { class: 'tiny muted', text: p.code + ' · ' + (E.brand(p.brandId)?.name || '') })) },
        { l: 'Revenue', r: true, v: p => U.money(p.c.revenue, null, { compact: true }) }, { l: 'Cost', r: true, v: p => U.money(p.c.cost, null, { compact: true }) },
        { l: 'Margin', r: true, v: p => h('span', { class: 'pill ' + (p.c.margin < 20 ? 'bad' : p.c.margin < 40 ? 'warn' : 'good'), text: fmt.pct(p.c.margin) }) }
      ], proj.slice(0, 8), { onRow: p => MSO.openProject(p.id) })));
      page.append(g3);

      // Upcoming obligations + forecast
      const fc90 = E.cashForecast(90);
      const obligations = fc90.outflows.filter(o => o.when <= 1).sort((a, b) => b.amount - a.amount).slice(0, 8);
      const g4 = h('div', { class: 'grid c2' });
      g4.append(U.card('Upcoming financial obligations (next 30 days)', C.hbars(obligations.map(o => ({ label: o.label, value: o.amount, color: 'var(--s2)' })))));
      const fcMonths = E.months(1).concat([1, 2, 3].map(i => { const d = new Date(MSO.now().getFullYear(), MSO.now().getMonth() + i, 1); return d.toISOString().slice(0, 7); }));
      const retainerMonthly = store.list('brands').filter(b => b.contractType === 'retainer').reduce((a, b) => a + E.fx(b.retainerValue, b.currency), 0);
      const projRemaining = E.projectsComputed().filter(E.isOpen).reduce((a, p) => a + p.c.revenue * (1 - (p.progress || 0) / 100), 0);
      const forecast = fcMonths.map((m, i) => i === 0 ? ms[ms.length - 1].revenue : retainerMonthly + projRemaining / 3);
      g4.append(U.card('Forecasted revenue', C.lines({ labels: fcMonths.map(fmt.month), series: [{ name: 'Forecast', values: forecast, dashed: true }], height: 200, label: 'Forecasted revenue' }), h('p', { class: 'note', text: 'Retainers at contracted value plus the unearned balance of open projects spread over the coming quarter.' })));
      page.append(g4);
    }

    // Activity
    const act = store.list('activity').slice().sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);
    page.append(U.card('Recent activity', h('div', { class: 'stack gap-sm' }, ...act.map(a => h('div', { class: 'row small' }, U.avatar(a.by === 'client' ? { name: 'Client', color: 'var(--pink)' } : a.by, 'sm'), h('span', { class: 'grow truncate' }, h('b', { text: U.personName(a.by) + ' ' }), a.text, a.projectId ? h('a', { href: '#pipeline', class: 'muted', text: ' · ' + (E.project(a.projectId)?.code || ''), onclick: (e) => { e.preventDefault(); MSO.openProject(a.projectId); } }) : null), h('span', { class: 'tiny faint nowrap', text: fmt.dateTime(a.at) }))), act.length ? null : U.empty())));
  } };
})();
