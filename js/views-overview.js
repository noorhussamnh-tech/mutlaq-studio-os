/* Studio Overview — four questions, each answered Red / Amber / Green with the metrics that justify it and one action. */
(function () {
  const MSO = window.MSO; const { h, t, fmt, esc, store, engine: E, ui: U, charts: C, icon } = MSO;
  const RAG = { Green: 'good', Amber: 'warn', Red: 'bad' };
  const money = (v, o) => fmt.money(v, null, Object.assign({ compact: true }, o || {}));
  function question(title, rag, answer, body, action) {
    const sec = h('section', { class: 'q card' });
    sec.append(h('div', { class: 'qhead' }, h('div', {}, h('h2', { text: title }), h('div', { class: 'qanswer' }, h('span', { class: 'pill ' + RAG[rag], text: rag }), h('span', { text: answer }))), action ? h('button', { class: 'btn sm', text: action.label, onclick: action.run }) : null));
    sec.append(body); return sec;
  }
  const pct = (a, b) => b ? a / b * 100 : 0;

  // Filters live for the session; period defaults to the last 12 months.
  const F = MSO.overviewFilters = MSO.overviewFilters || { period: 'month', month: MSO.today().slice(0, 7), quarter: '', region: '', brandId: '', billing: '' };
  const quarterOf = key => { const [y, m] = key.split('-').map(Number); return y + '-Q' + Math.ceil(m / 3); };
  function periodRange() {
    const today = MSO.today(); const tk = today.slice(0, 7); const y = +today.slice(0, 4);
    if (F.period === 'ytd') return { fromKey: y + '-01', toKey: tk, label: 'Year to date', phrase: 'year to date' };
    if (F.period === 'month') { const k = F.month || tk; return { fromKey: k, toKey: k, label: fmt.month(k), phrase: 'in ' + fmt.month(k) }; }
    if (F.period === 'quarter') { const q = F.quarter || quarterOf(tk); const [qy, qn] = q.split('-Q').map(Number); const fm = (qn - 1) * 3 + 1; return { fromKey: qy + '-' + String(fm).padStart(2, '0'), toKey: qy + '-' + String(fm + 2).padStart(2, '0'), label: 'Q' + qn + ' ' + qy, phrase: 'in Q' + qn + ' ' + qy }; }
    const ms = E.months(12); return { fromKey: ms[0], toKey: ms[ms.length - 1], label: 'Last 12 months', phrase: 'over the last 12 months' };
  }
  function filterBar() {
    const sel = (k, opts, ph, onchange) => h('select', { class: 'input', style: { width: 'auto', height: '32px' }, onchange: e => { F[k] = e.target.value; (onchange || MSO.rerender)(); } }, ph ? h('option', { value: '', text: ph }) : null, ...opts.map(o => h('option', { value: o.v, text: o.l, selected: F[k] === o.v })));
    const bar = h('div', { class: 'filterbar row wrap' }, h('span', { class: 'tiny semi muted', text: 'Show' }),
      sel('period', [{ v: '12m', l: 'Last 12 months' }, { v: 'ytd', l: 'Year to date' }, { v: 'quarter', l: 'By quarter' }, { v: 'month', l: 'By month' }], ''));
    if (F.period === 'month') bar.append(h('input', { class: 'input', type: 'month', style: { width: 'auto', height: '32px' }, value: F.month, onchange: e => { F.month = e.target.value; MSO.rerender(); } }));
    if (F.period === 'quarter') { const qs = []; const tk = MSO.today().slice(0, 7); let [y, q] = quarterOf(tk).split('-Q').map(Number); for (let i = 0; i < 8; i++) { qs.push({ v: y + '-Q' + q, l: 'Q' + q + ' ' + y }); q--; if (q === 0) { q = 4; y--; } } if (!F.quarter) F.quarter = qs[0].v; bar.append(sel('quarter', qs, '')); }
    const regions = [...new Set(store.list('projects').map(p => p.market).concat(store.list('brands').flatMap(b => b.markets || [])))].filter(Boolean).sort();
    bar.append(sel('region', regions.map(r => ({ v: r, l: r })), 'All regions'), sel('brandId', store.list('brands').map(b => ({ v: b.id, l: b.name })), 'All brands'), sel('billing', [{ v: 'in_progress', l: 'In progress' }, { v: 'ready_to_bill', l: 'Ready to bill' }, { v: 'billed', l: 'Billed' }, { v: 'collected', l: 'Collected' }], 'Any billing status'));
    if (F.region || F.brandId || F.billing || F.period !== 'month' || F.month !== MSO.today().slice(0, 7)) bar.append(h('button', { class: 'chip', text: 'Reset', onclick: () => { Object.assign(F, { period: 'month', month: MSO.today().slice(0, 7), region: '', brandId: '', billing: '', quarter: '' }); MSO.rerender(); } }));
    return bar;
  }
  const scopeLabel = () => { const parts = []; if (F.region) parts.push(F.region); if (F.brandId) parts.push(E.brand(F.brandId)?.name || ''); if (F.billing) parts.push({ in_progress: 'in progress', ready_to_bill: 'ready to bill', billed: 'billed', collected: 'collected' }[F.billing]); return parts.length ? ' · ' + parts.join(' · ') : ''; };

  MSO.views.overview = { render(page) {
    const role = MSO.role(); const canMoney = MSO.canSeeMoney(role); const base = E.base(); const pr = periodRange();
    page.append(MSO.pageHead(role === 'accountant' ? 'Financial pulse' : 'Studio command center', 'Four questions, answered from the records in this workspace as of ' + fmt.dateLong(MSO.today()) + '.', [h('button', { class: 'btn sm', html: icon('refresh', 'sm') + ' Refresh', onclick: () => MSO.rerender() })]));
    const pendingCard = MSO.pendingRequestsCard && MSO.pendingRequestsCard(); if (pendingCard) page.append(pendingCard);
    const leaveCard = MSO.leaveRequestsCard && MSO.leaveRequestsCard(); if (leaveCard) page.append(leaveCard);
    page.append(filterBar());
    const scope = { fromKey: pr.fromKey, toKey: pr.toKey, brandId: F.brandId, region: F.region, billing: F.billing };
    const globalAlerts = E.alerts();
    const cur = E.withScope({ brandId: F.brandId, region: F.region }, () => ({ bill: E.billing(), ag: E.aging(), cash: E.summary().cash, avgCollect: E.avgCollectionPeriod() }));
    if (F.billing) { cur.bill.ready = cur.bill.ready.filter(x => x.state === F.billing); }
    const trendMonths = E.monthsBetween(E.monthsBetween('2000-01', pr.toKey).slice(-12)[0], pr.toKey); const trend = E.withScope({ fromKey: trendMonths[0], toKey: pr.toKey, brandId: F.brandId, region: F.region }, () => E.monthlySeriesFor(trendMonths));
    E.withScope(scope, () => {
    const s = E.summary(); const months = E.monthsBetween(pr.fromKey, pr.toKey); const ms = E.monthlySeriesFor(months); const ytd = MSO.today().slice(0, 4); const plabel = pr.label + scopeLabel();

    /* ---------- 1. How healthy are our financials? ---------- */
    if (canMoney) {
      const stamp = E.fxStamp();
      if (F.billing) { // a billing-status view: value and cost of the work in that state, not invoices
        const items = cur.bill.items.filter(x => x.state === F.billing); const label = { in_progress: 'In progress', ready_to_bill: 'Ready to bill', billed: 'Billed', collected: 'Collected' }[F.billing];
        const projs = E.projectsComputed(); const value = items.reduce((a, x) => a + (x.kind === 'project' ? E.projectRevenueBase(E.project(x.id) || {}) : x.valueBase), 0); const cost = projs.reduce((a, p) => a + p.c.cost, 0); const margin = value ? (value - cost) / value * 100 : 0;
        const byCurMap = {}; items.forEach(x => { const v = x.kind === 'project' ? (E.project(x.id)?.contractedRevenue || 0) : (E.brand(x.brandId)?.retainerValue || 0); byCurMap[x.currency] = byCurMap[x.currency] || { currency: x.currency, native: 0, base: 0, count: 0 }; byCurMap[x.currency].native += v; byCurMap[x.currency].base += x.kind === 'project' ? E.projectRevenueBase(E.project(x.id) || {}) : x.valueBase; byCurMap[x.currency].count++; }); const byCurB = Object.values(byCurMap).sort((a, b) => b.base - a.base); const totB = byCurB.reduce((a, r) => a + r.base, 0);
        const body = h('div', { class: 'stack' });
        body.append(h('div', { class: 'tiles' }, U.tile({ k: label + ' · contract value', v: money(value), n: items.length + ' items' + scopeLabel().replace(' · ' + label.toLowerCase(), ''), cls: 'hero' }), U.tile({ k: 'Cost of this work', v: money(cost), n: 'Labour at cost rates + direct expenses' }), U.tile({ k: 'Margin on this work', v: fmt.pct(margin), cls: margin >= 20 ? 'good' : margin >= 10 ? 'warn' : 'bad' }), U.tile({ k: 'Verified cash', v: money(cur.cash), n: 'Across all accounts at today\'s rate' })));
        body.append(U.card('By billing currency', U.table([{ l: 'Currency', v: r => h('b', { class: 'mono', text: r.currency }) }, { l: 'Items', r: true, v: r => r.count }, { l: 'Contract value (native)', r: true, v: r => h('span', { class: 'num', text: fmt.money(r.native, r.currency) }) }, { l: 'In ' + base, r: true, v: r => h('b', { class: 'num', text: money(r.base) }) }, { l: 'Share', v: r => h('div', { class: 'row', style: { minWidth: '120px' } }, U.progress(totB ? r.base / totB * 100 : 0), h('span', { class: 'tiny num', text: fmt.pct(totB ? r.base / totB * 100 : 0) })) }], byCurB, { empty: 'Nothing in this state.' })));
        page.append(question('How healthy are our financials?', !items.length ? 'Green' : margin >= 20 ? 'Green' : margin >= 10 ? 'Amber' : 'Red', items.length ? `${money(value)} of work is ${label.toLowerCase()}${scopeLabel().replace(' · ' + label.toLowerCase(), '')}, carrying a ${fmt.pct(margin)} margin at cost.` : `Nothing is ${label.toLowerCase()} in this scope.`, body, { label: 'Open BI', run: () => MSO.go('bi') }));
      } else {
      const byCur = E.revenueByCurrency(12, pr.fromKey); const cg = E.costGroups(12, pr.fromKey);
      const revP = ms.reduce((a, m) => a + m.revenue, 0), costP = ms.reduce((a, m) => a + m.expenses, 0); const marginP = revP ? (revP - costP) / revP * 100 : 0;
      const mtd = ms[ms.length - 1] || { revenue: 0, expenses: 0 };
      const exposure = byCur.filter(r => r.currency !== base).sort((a, b) => b.share - a.share)[0];
      const rag = !revP ? 'Amber' : marginP >= 20 ? 'Green' : marginP >= 10 ? 'Amber' : 'Red';
      const answer = revP ? `${fmt.pct(marginP)} operating margin ${pr.phrase}${scopeLabel()}${exposure ? `; ${fmt.pct(exposure.share)} of revenue billed in ${exposure.currency}` : ''}${F.region || F.brandId || F.billing ? ' (overhead excluded in a filtered view)' : ''}.` : `No invoiced revenue ${pr.phrase}${scopeLabel()}.`;
      const body = h('div', { class: 'stack' });
      body.append(h('div', { class: 'tiles' },
        U.tile({ k: 'Total revenue · ' + base, v: money(revP), n: plabel + ', excl. tax' + (months.length > 1 ? ' · ' + money(mtd.revenue) + ' in ' + fmt.month(mtd.month) : ''), cls: 'hero', spark: months.length > 1 ? ms.map(m => m.revenue) : null }),
        U.tile({ k: 'Total cost · ' + base, v: money(costP), n: plabel + (months.length > 1 ? ' · ' + money(mtd.expenses) + ' in ' + fmt.month(mtd.month) : ''), spark: months.length > 1 ? ms.map(m => m.expenses) : null }),
        U.tile({ k: 'Operating profit', v: money(revP - costP), n: fmt.pct(pct(revP - costP, revP), 1) + ' margin · ' + pr.label, cls: revP - costP >= 0 ? 'good' : 'bad' }),
        U.tile({ k: 'Verified cash', v: money(cur.cash), n: 'Across all accounts at today\'s rate', onclick: () => MSO.go('finance-cashflow') }),
        U.tile({ k: 'Exchange rate today', v: stamp ? stamp.pairs.slice(0, 2).map(p => `<small>1 ${base} =</small> ${fmt.num(p.rate, p.rate > 20 ? 1 : 3)} <small>${esc(p.cur)}</small>`).join('<br>') : '—', n: stamp ? `${stamp.pairs.slice(2).map(p => '1 ' + base + ' = ' + fmt.num(p.rate, 3) + ' ' + p.cur).join(' · ')}${stamp.pairs.length > 2 ? ' · ' : ''}${stamp.source} · ${fmt.date(stamp.date)}` : 'No rate feed yet', cls: 'accent' })));
      const g = h('div', { class: 'grid c2' });
      // incoming revenue by currency
      const curCard = U.card('Incoming revenue by currency · ' + plabel);
      curCard.append(U.table([{ l: 'Currency', v: r => h('b', { class: 'mono', text: r.currency }) }, { l: 'Invoiced (native)', r: true, v: r => h('span', { class: 'num', text: fmt.money(r.native, r.currency) }) }, { l: 'In ' + base, r: true, v: r => h('b', { class: 'num', text: money(r.base) }) }, { l: 'Collected', r: true, v: r => h('span', { class: 'num muted', text: money(r.collectedBase) }) }, { l: 'Share', v: r => h('div', { class: 'row', style: { minWidth: '120px' } }, U.progress(r.share), h('span', { class: 'tiny num', text: fmt.pct(r.share) })) }], byCur, { empty: 'No invoices issued yet.' }));
      curCard.append(h('p', { class: 'note', text: 'Each invoice is converted at the rate of its issue date, each payment at the rate of its payment date, so history does not move when today\'s rate moves.' }));
      g.append(curCard);
      // cost groups
      const costCard = U.card('Cost by group · ' + plabel, h('div', { html: C.hbars(cg.groups.map(x => ({ label: x.group, value: x.value, sub: fmt.pct(x.share), color: 'var(--s2)' })), { max: Math.max(1, ...cg.groups.map(x => x.value)) }) }), h('span', { class: 'muted small', text: 'Total ' + money(cg.total) })); costCard.append(h('p', { class: 'note', text: 'Salaries, third-party suppliers (freelancers, production), tax, and general & administrative. Categories map to groups automatically; override in Settings → Finance.' }));
      costCard.append(h('button', { class: 'btn sm ghost', text: 'Open expenses', onclick: () => MSO.go('finance-expenses') })); g.append(costCard);
      body.append(g);
      const tms = months.length > 1 ? ms : trend;
      body.append(U.card((months.length > 1 ? 'Revenue, cost and profit by month · ' : 'Trend to ' + pr.label + ' · ') + base, C.lines({ labels: tms.map(m => fmt.month(m.month)), series: [{ name: 'Revenue', values: tms.map(m => m.revenue) }, { name: 'Cost', values: tms.map(m => m.expenses) }, { name: 'Profit', values: tms.map(m => m.profit) }], height: 240, label: 'Monthly revenue, cost and profit' })));
      page.append(question('How healthy are our financials?', rag, answer, body, { label: 'Open BI', run: () => MSO.go('bi') }));
      }
    }

    /* ---------- 2. Are we getting paid? ---------- */
    let revP2 = 0;
    if (canMoney) {
      const ag = cur.ag; const bill = cur.bill; const recv = Object.values(ag.buckets).reduce((a, b) => a + b, 0); const overdue = recv - ag.buckets.current; const overdueShare = pct(overdue, recv);
      const rag = overdueShare > 25 || bill.oldest > 30 ? 'Red' : overdueShare > 10 || bill.oldest > 14 ? 'Amber' : 'Green';
      const answer = `${money(overdue)} overdue (${fmt.pct(overdueShare)} of receivables); ${bill.ready.length ? money(bill.unbilled) + ' delivered but not yet invoiced, oldest ' + bill.oldest + ' days' : 'nothing waiting to be invoiced'}.`;
      const body = h('div', { class: 'stack' });
      body.append(h('div', { class: 'tiles' },
        U.tile({ k: 'Invoiced', v: money(revP2 = ms.reduce((a, m) => a + m.revenue, 0)), n: plabel }), U.tile({ k: 'Collected', v: money(ms.reduce((a, m) => a + m.collected, 0)), n: plabel + ' · incl. tax' }),
        U.tile({ k: 'Receivables', v: money(recv), n: money(overdue) + ' overdue', cls: overdue ? 'bad' : '', onclick: () => MSO.go('finance-receivables') }),
        U.tile({ k: 'Ready to bill', v: money(bill.unbilled), n: bill.ready.length + ' items · delivered, no invoice yet', cls: bill.ready.length ? 'pink' : 'good', onclick: () => MSO.go('finance-invoices') }),
        U.tile({ k: 'Days to collect', v: fmt.num(cur.avgCollect) + '<small> days</small>', n: 'Issue to final payment · terms ' + store.state.settings.studio.paymentTerms + ' d' })));
      const g = h('div', { class: 'grid c2' });
      g.append(U.card('Billing pipeline', h('div', { html: C.segments([['in_progress', 'In progress', 'var(--ink-faint)'], ['ready_to_bill', 'Ready to bill', 'var(--s2)'], ['billed', 'Billed', 'var(--s1)'], ['collected', 'Collected', 'var(--s3)']].map(([k, l, c]) => ({ label: l + ' (' + bill.counts[k] + ')', value: bill.counts[k], color: c }))) }), null)); g.lastChild.append(h('p', { class: 'note', text: 'Billing status is derived from project stage and the invoice register, never from a checkbox. "Ready to bill" is work that is approved or delivered, or a retainer month that has ended, with no invoice linked.' })); if (bill.ready.length) g.lastChild.append(U.table([{ l: 'Item', v: x => x.label }, { l: 'Client', v: x => U.brandChip(x.brandId) }, { l: 'Value', r: true, v: x => U.money(x.value, x.currency) }, { l: 'Waiting', r: true, v: x => h('span', { class: 'pill ' + (x.days > 30 ? 'bad' : x.days > 14 ? 'warn' : ''), text: x.days + ' d' }) }, { l: '', v: x => h('button', { class: 'btn xs primary', text: 'Invoice', onclick: () => MSO.newInvoice(x.kind === 'project' ? { brandId: x.brandId, projectId: x.id, lines: [{ desc: x.label, price: x.value }] } : { brandId: x.brandId, recurring: true, lines: [{ desc: 'Monthly retainer ' + fmt.month(x.month), price: x.value }] }) }) }], bill.ready.slice(0, 6)));
      g.append(U.card('Receivables aging', C.hbars([['current', 'Not yet due'], ['d30', '1–30 days'], ['d60', '31–60 days'], ['d90', '61–90 days'], ['d90p', 'Over 90 days']].map(([k, l], i) => ({ label: l, value: ag.buckets[k], color: i === 0 ? 'var(--s1)' : i < 3 ? 'var(--warn)' : 'var(--bad)' }))), h('button', { class: 'btn sm ghost', text: 'Open receivables', onclick: () => MSO.go('finance-receivables') })));
      body.append(g);
      page.append(question('Are we getting paid?', rag, answer, body, { label: 'Open finance', run: () => MSO.go('finance') }));
    }

    /* ---------- 3. Are we delivering? ---------- */
    if (role !== 'accountant' || true) {
      const projects = E.projectsComputed().filter(E.isOpen); const critical = projects.filter(p => p.c.risk.level === 'critical'), high = projects.filter(p => p.c.risk.level === 'high');
      const waiting = store.list('submissions').filter(x => x.status === 'client_review').length; const internal = store.list('submissions').filter(x => x.status === 'internal_review').length;
      const rag = critical.length ? 'Red' : high.length || (s.onTime != null && s.onTime < 80) ? 'Amber' : 'Green';
      const answer = `${projects.length} active projects, ${critical.length + high.length} at risk; ${s.onTime == null ? 'no deliveries yet' : fmt.pct(s.onTime) + ' delivered on time'}.`;
      const body = h('div', { class: 'stack' });
      body.append(h('div', { class: 'tiles' }, U.tile({ k: 'Active projects', v: String(projects.length), n: projects.filter(p => p.recurring).length + ' recurring', onclick: () => MSO.go('pipeline') }), U.tile({ k: 'At risk', v: String(critical.length + high.length), n: critical.length + ' critical · ' + high.length + ' high', cls: critical.length ? 'bad' : high.length ? 'pink' : 'good' }), U.tile({ k: 'On-time delivery', v: s.onTime == null ? '—' : fmt.pct(s.onTime), n: 'Delivered on or before client deadline' }), U.tile({ k: 'Awaiting client', v: String(waiting), n: internal + ' in internal review', onclick: () => MSO.go('review') }), U.tile({ k: 'Due in 7 days', v: String(projects.filter(p => p.c.daysLeft >= 0 && p.c.daysLeft <= 7).length), n: projects.filter(p => p.c.daysLeft < 0).length + ' past client deadline', cls: projects.some(p => p.c.daysLeft < 0) ? 'warn' : '' })));
      const risky = projects.filter(p => p.c.risk.level !== 'low').sort((a, b) => b.c.risk.score - a.c.risk.score).slice(0, 6);
      if (risky.length) body.append(U.card('Projects needing a decision', U.table([{ l: 'Project', v: p => h('div', {}, h('div', { class: 'semi', text: p.name }), h('div', { class: 'tiny muted', text: p.code + ' · ' + (E.brand(p.brandId)?.name || '') })) }, { l: 'Stage', v: p => U.stagePill(p.stage) }, { l: 'Team', v: p => U.avatars(p.designerIds) }, { l: 'Client deadline', nowrap: true, v: p => h('span', { class: p.c.daysLeft < 0 ? 'pill bad' : p.c.daysLeft <= 3 ? 'pill warn' : '', text: fmt.rel(p.clientDeadline) }) }, { l: 'Risk', v: p => U.riskPill(p.c.risk) }, { l: 'Why', v: p => h('span', { class: 'small muted', text: p.c.risk.reasons.slice(0, 2).join('. ') }) }], risky, { onRow: p => MSO.openProject(p.id) })));
      page.append(question('Are we delivering?', rag, answer, body, { label: 'Open pipeline', run: () => MSO.go('pipeline') }));
    }

    /* ---------- 4. Is the team sustainable? ---------- */
    {
      const cap = E.teamCapacity(MSO.weekStart()).filter(c => c.available > 0); const over = cap.filter(c => c.load > 115), near = cap.filter(c => c.load > 95 && c.load <= 115), idle = cap.filter(c => c.load < 50);
      const avail = cap.reduce((a, c) => a + c.available, 0), alloc = cap.reduce((a, c) => a + c.allocated, 0); const loadPct = pct(alloc, avail);
      const freelance = store.list('timeEntries').filter(x => x.date >= MSO.addDays(MSO.today(), -28)); const flShare = pct(freelance.filter(x => E.person(x.personId)?.role === 'freelancer').reduce((a, x) => a + x.hours, 0), freelance.reduce((a, x) => a + x.hours, 0));
      const rag = over.length ? 'Red' : near.length || loadPct > 95 ? 'Amber' : 'Green';
      const answer = `${fmt.pct(loadPct)} of this week's capacity is committed; ${over.length ? over.map(c => c.person.name.split(' ')[0]).join(', ') + (over.length > 1 ? ' are' : ' is') + ' overallocated' : 'nobody is overallocated'}${idle.length ? `, ${idle.map(c => c.person.name.split(' ')[0]).join(', ')} ${idle.length > 1 ? 'have' : 'has'} room` : ''}.`;
      const body = h('div', { class: 'stack' });
      body.append(h('div', { class: 'tiles' }, U.tile({ k: 'Utilisation', v: fmt.pct(s.utilization), n: 'Logged vs available, this week', cls: s.utilization > 90 ? 'warn' : '' }), U.tile({ k: 'Committed load', v: fmt.pct(loadPct), n: fmt.num(alloc) + ' of ' + fmt.num(avail) + ' h this week', cls: loadPct > 100 ? 'bad' : '' }), U.tile({ k: 'Overallocated', v: String(over.length), n: near.length + ' near the limit', cls: over.length ? 'pink' : 'good' }), U.tile({ k: 'Freelance share', v: fmt.pct(flShare), n: 'Of hours logged in the last 4 weeks' }), U.tile({ k: 'On leave this week', v: String(cap.filter(c => c.days.some(d => d.onLeave && d.isWork)).length), n: 'People with at least one day off' })));
      body.append(U.card('Capacity vs committed workload · this week', C.hbars(cap.sort((a, b) => b.load - a.load).map(c => ({ label: c.person.name.split(' ')[0] + (c.person.role === 'freelancer' ? ' (freelance)' : ''), value: c.allocated, cap: c.available, over: c.load > 115, sub: fmt.pct(c.load) + ' of ' + fmt.num(c.available) + ' h' })), { fmtV: v => fmt.num(v) + ' h', max: Math.max(1, ...cap.map(c => Math.max(c.available, c.allocated))) }), h('p', { class: 'note', text: 'Hours are a planning signal, never a performance score. Sustained weeks above 90% are a burnout risk.' })));
      page.append(question('Is the team sustainable?', rag, answer + (F.brandId || F.region ? ' (always this week; brand and region filters narrow the projects counted.)' : ''), body, { label: 'Open resources', run: () => MSO.go('resources') }));
    }

    /* ---------- Attention + activity ---------- */
    const alerts = globalAlerts.filter(a => canMoney || !['overdue', 'cash', 'profit', 'budget', 'renewal', 'billing'].includes(a.type));
    const att = U.card(t('attention'), null, h('span', { class: 'pill ' + (alerts.some(a => a.sev === 'critical') ? 'bad' : alerts.length ? 'warn' : 'good'), text: alerts.length + ' items' }));
    const list = h('div', { class: 'alerts' }); let shown = 6;
    const draw = () => { list.innerHTML = ''; alerts.slice(0, shown).forEach(a => list.append(h('div', { class: 'alert', style: { cursor: 'pointer' }, onclick: () => { if (a.link.startsWith('#pipeline/')) MSO.openProject(a.link.split('/')[1]); else if (a.link.startsWith('#brands/')) MSO.go('brands', { open: { brand: a.link.split('/')[1] } }); else MSO.go(a.link.slice(1).replace('/', '-')); } }, h('span', { class: 'sev ' + a.sev }), h('div', {}, h('div', { class: 't', text: a.title }), h('div', { class: 'why' }, h('b', { text: t('why') + ': ' }), a.why), h('div', { class: 'act' }, h('b', { text: t('action') }), h('span', { text: a.action }))), h('span', { class: 'faint', html: icon('chevron', 'sm') })))); if (!alerts.length) list.append(U.empty(t('all_clear'))); if (alerts.length > shown) list.append(h('button', { class: 'btn ghost sm', text: `Show ${alerts.length - shown} more`, onclick: () => { shown += 10; draw(); } })); };
    draw(); att.append(list);
    // Action plan: ranked, owned, dated. Dismissals are per device for the day.
    let dismissed = {}; try { dismissed = JSON.parse(localStorage.getItem('mso.plan.dismissed') || '{}'); } catch (e) {} if (dismissed._day !== MSO.today()) dismissed = { _day: MSO.today() };
    const plan = E.actionPlan(role).filter(x => !dismissed[x.id]); const prio = { 1: ['Now', 'bad'], 2: ['This week', 'warn'], 3: ['This week', ''], 4: ['When possible', ''] };
    const planCard = U.card('Action plan', null, h('span', { class: 'muted small', text: plan.length ? plan.length + ' recommended actions, ranked' : 'Nothing outstanding' }));
    const planList = h('ol', { class: 'plan' });
    plan.slice(0, 8).forEach((x, i) => { const ownerP = E.person(x.owner); planList.append(h('li', { class: 'plan-item' }, h('span', { class: 'n', text: String(i + 1) }), h('div', { class: 'grow' }, h('div', { class: 'row wrap gap-sm' }, h('b', { class: 'plan-title', text: x.title }), h('span', { class: 'pill ' + prio[x.pri][1], text: prio[x.pri][0] })), h('div', { class: 'small muted', text: x.why + (x.action ? ' ' + x.action : '') }), h('div', { class: 'row gap-sm tiny muted mt-xs' }, ownerP ? h('span', { class: 'row gap-sm' }, U.avatar(ownerP, 'sm'), ownerP.name.split(' ')[0]) : h('span', { class: 'pill', text: t('role_' + x.owner) || x.owner }), h('span', { text: '· due ' + (x.due === MSO.today() ? 'today' : fmt.date(x.due)) }))), h('div', { class: 'row gap-sm' }, h('button', { class: 'btn sm primary', text: 'Open', onclick: () => { if (x.link.startsWith('#pipeline/')) MSO.openProject(x.link.split('/')[1]); else if (x.link.startsWith('#brands/')) MSO.go('brands', { open: { brand: x.link.split('/')[1] } }); else MSO.go(x.link.slice(1).replace('/', '-')); } }), h('button', { class: 'iconbtn xs', html: icon('x', 'sm'), title: 'Dismiss for today', onclick: () => { dismissed[x.id] = 1; try { localStorage.setItem('mso.plan.dismissed', JSON.stringify(dismissed)); } catch (e) {} MSO.rerender(); } })))); });
    if (!plan.length) planList.append(U.empty('Everything that needs a decision has one. Nothing to recommend right now.'));
    if (plan.length > 8) planList.append(h('li', { class: 'tiny muted', style: { listStyle: 'none', paddingTop: '6px' }, text: plan.length - 8 + ' more in the attention panel.' }));
    planCard.append(planList, h('p', { class: 'note', text: 'Built from the alerts, the approval queues, set-up gaps and the billing calendar. Owners are suggested by role; dismissing hides an item on this device until tomorrow.' }));
    page.append(h('div', { class: 'grid', style: { gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)' } }, planCard, att));
    }); // end scope
  } };
})();
