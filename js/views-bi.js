/* Business Intelligence — the analytical layer: trends, mix, profitability, forecasting, capacity economics. */
(function () {
  const MSO = window.MSO; const { h, t, fmt, esc, store, engine: E, ui: U, charts: C, icon } = MSO;
  let range = 12;
  MSO.views.bi = { render(page) {
    if (!MSO.canSeeMoney()) { page.append(U.empty('Business Intelligence is available to the studio director and accountant.')); return; }
    page.append(MSO.pageHead(t('nav_bi'), 'Trends and mix across revenue, cost, clients and capacity. All amounts in ' + store.state.settings.studio.currency + ', excluding VAT unless stated.', [U.chips([{ v: 6, l: '6 months' }, { v: 12, l: '12 months' }, { v: 24, l: '24 months' }], range, v => { range = v; MSO.rerender(); })]));
    const ms = E.monthlySeries(range); const byBrand = E.revenueByBrand(range), byRegion = E.revenueByRegion(range), bySvc = E.revenueByService(range);
    const totalRev = ms.reduce((a, m) => a + m.revenue, 0), totalExp = ms.reduce((a, m) => a + m.expenses, 0), totalProfit = totalRev - totalExp;
    const first = ms.slice(0, Math.floor(ms.length / 2)).reduce((a, m) => a + m.revenue, 0), second = ms.slice(Math.floor(ms.length / 2)).reduce((a, m) => a + m.revenue, 0);
    const growth = first ? (second - first) / first * 100 : 0;
    page.append(h('div', { class: 'tiles' }, U.tile({ k: 'Revenue', v: fmt.money(totalRev, null, { compact: true }), n: range + ' months invoiced', spark: ms.map(m => m.revenue) }), U.tile({ k: 'Expenses', v: fmt.money(totalExp, null, { compact: true }), spark: ms.map(m => m.expenses) }), U.tile({ k: 'Operating profit', v: fmt.money(totalProfit, null, { compact: true }), n: fmt.pct(totalRev ? totalProfit / totalRev * 100 : 0) + ' margin', cls: totalProfit >= 0 ? 'good' : 'bad' }), U.tile({ k: 'Half-on-half growth', v: fmt.pct(growth, 1), n: 'Second half vs first half of the range', cls: growth >= 0 ? 'accent' : 'bad' }), U.tile({ k: 'Avg. collection period', v: fmt.num(E.avgCollectionPeriod()) + '<small> days</small>', n: 'Issue to final payment' }), U.tile({ k: 'Revenue per billable hour', v: fmt.money(totalRev / Math.max(1, store.list('timeEntries').filter(x => x.billable && x.date >= E.months(range)[0]).reduce((a, x) => a + x.hours, 0))), n: 'Effective blended rate' })));
    const g = h('div', { class: 'grid c2' });
    g.append(Object.assign(U.card('Revenue, expenses and profit by month', C.lines({ labels: ms.map(m => fmt.month(m.month)), series: [{ name: 'Revenue', values: ms.map(m => m.revenue) }, { name: 'Expenses', values: ms.map(m => m.expenses) }, { name: 'Profit', values: ms.map(m => m.profit) }], height: 240, label: 'Monthly P&L' })), { className: 'card wide' }));
    g.append(Object.assign(U.card('Collections vs invoicing', C.lines({ labels: ms.map(m => fmt.month(m.month)), series: [{ name: 'Invoiced (incl. VAT)', values: ms.map(m => m.invoicedGross || m.revenue * (1 + store.state.settings.studio.vatRate / 100)) }, { name: 'Collected', values: ms.map(m => m.collected) }], height: 240, label: 'Collections vs invoicing' }), h('p', { class: 'note', text: 'A widening gap means receivables are building up faster than cash arrives.' })), { className: 'card wide' }));
    g.append(U.card('Revenue and margin by brand', C.hbars(byBrand.map(r => ({ label: E.brand(r.brandId)?.name || '—', value: r.revenue, sub: fmt.pct(r.margin) + ' margin · ' + fmt.money(r.outstanding, null, { compact: true }) + ' open', color: r.margin < 20 ? 'var(--s2)' : 'var(--s1)' })))));
    g.append(U.card('Client concentration', C.segments(byBrand.slice(0, 4).map((r, i) => ({ label: E.brand(r.brandId)?.name, value: r.revenue, color: ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--ink-muted)'][i] })).concat(byBrand.length > 4 ? [{ label: 'Others', value: byBrand.slice(4).reduce((a, b) => a + b.revenue, 0), color: 'var(--ink-faint)' }] : [])), h('p', { class: 'note', text: `Top client share ${fmt.pct(totalRev ? (byBrand[0]?.revenue || 0) / totalRev * 100 : 0)}. Top three ${fmt.pct(totalRev ? byBrand.slice(0, 3).reduce((a, b) => a + b.revenue, 0) / totalRev * 100 : 0)}.` })));
    g.append(U.card('Revenue by region', C.hbars(byRegion.map(r => ({ label: r.region, value: r.revenue, sub: fmt.pct(r.margin) + ' margin' })))));
    g.append(U.card('Revenue by service category', C.hbars(bySvc.map(r => ({ label: r.type, value: r.revenue })))));
    page.append(g);
    // Expense mix
    const from = E.months(range)[0]; const cat = {}; store.list('expenses').filter(e => e.date >= from && e.status !== 'rejected').forEach(e => cat[e.category] = (cat[e.category] || 0) + E.fx(e.amount, e.currency));
    const proj = E.projectsComputed().filter(p => p.c.revenue > 0);
    const g2 = h('div', { class: 'grid c2' });
    g2.append(U.card('Operating costs by category', C.hbars(Object.entries(cat).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: k, value: v, sub: fmt.pct(v / totalExp * 100) })))));
    g2.append(U.card('Project profitability distribution', U.table([{ l: 'Project', v: p => h('div', {}, h('div', { class: 'semi', text: p.name }), h('div', { class: 'tiny muted', text: p.code + ' · ' + (E.brand(p.brandId)?.name || '') })) }, { l: 'Revenue', r: true, v: p => U.money(p.c.revenue, null, { compact: true }) }, { l: 'Labour + direct', r: true, v: p => U.money(p.c.cost, null, { compact: true }) }, { l: 'Hours', r: true, v: p => fmt.num(p.c.actual) + '/' + fmt.num(p.estimatedHours) }, { l: 'Margin', r: true, v: p => h('span', { class: 'pill ' + (p.c.margin < 20 ? 'bad' : p.c.margin < 40 ? 'warn' : 'good'), text: fmt.pct(p.c.margin) }) }], proj.sort((a, b) => a.c.margin - b.c.margin), { onRow: p => MSO.openProject(p.id) })));
    page.append(g2);
    // Capacity economics & forecast
    const weeks = [...Array(8)].map((_, i) => MSO.addDays(MSO.weekStart(), (i - 6) * 7));
    const capRows = weeks.map(w => { const tc = E.teamCapacity(w); return { label: fmt.date(w), values: [tc.reduce((a, c) => a + c.available, 0), tc.reduce((a, c) => a + c.actual, 0)] }; });
    const g3 = h('div', { class: 'grid c2' });
    g3.append(U.card('Team capacity vs hours logged (weekly)', C.lines({ labels: capRows.map(r => r.label), series: [{ name: 'Available', values: capRows.map(r => r.values[0]) }, { name: 'Logged', values: capRows.map(r => r.values[1]) }], fmtV: v => fmt.num(v) + ' h', fmtKind: 'hours', height: 220, label: 'Capacity vs logged' }), h('p', { class: 'note', text: 'Utilization is a planning signal. Sustained weeks above 90% are a burnout risk, not a target.' })));
    const fc = [30, 60, 90].map(d => E.cashForecast(d));
    g3.append(U.card('Cash runway projection', C.lines({ labels: ['Today', '30 d', '60 d', '90 d'], series: [{ name: 'Projected cash', values: [fc[0].opening, fc[0].closing, fc[1].closing, fc[2].closing] }], height: 220, label: 'Cash projection' }), h('p', { class: 'note', text: `Monthly fixed outflow ≈ ${fmt.money(fc[0].outflows.filter(o => o.when === 1).reduce((a, o) => a + o.amount, 0), null, { compact: true })}. Runway on verified cash alone: ${fmt.num(E.cashPosition() / Math.max(1, fc[0].outflows.filter(o => o.when === 1).reduce((a, o) => a + o.amount, 0)), 1)} months.` })));
    page.append(g3);
    page.append(h('p', { class: 'tiny muted', text: 'Figures derive from invoices, approved expenses, time logs and verified bank transactions in this workspace. They are a management view, not an accounting statement.' }));
  } };
})();
