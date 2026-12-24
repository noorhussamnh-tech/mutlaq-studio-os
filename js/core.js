/* Mutlaq Studio Absolute Wizard — core runtime: i18n, formatting, DOM helpers, store + adapters,
   business engine (risk, capacity, finance, alerts) and SVG charts. Plain ES2020, no build step. */
(function () {
  'use strict';
  const MSO = window.MSO = window.MSO || {};

  /* ---------- i18n ---------- */
  const DICT = {
    en: {
      app: 'Mutlaq Studio Absolute Wizard', tagline: 'Creative Operations & BI', demo: 'Demo data', search: 'Search projects, brands, invoices…', quick: 'Quick create',
      approve: 'Approve', reject: 'Reject', request_changes: 'Request changes', compare: 'Compare', comment: 'Comment', internal: 'Internal', client: 'Client', weekly: 'Weekly', monthly: 'Monthly', invoices: 'Invoices', receivables: 'Receivables', expenses: 'Expenses', cashflow: 'Cash flow', transactions: 'Transactions', record_payment: 'Record payment', send_reminder: 'Send reminder', payment_history: 'Payment history', nav_overview: 'Studio Overview', nav_pipeline: 'Project Pipeline', nav_workspace: 'My Workspace', nav_review: 'Creative Review', nav_brands: 'Brands & Markets', nav_resources: 'Resource Planning', nav_leave: 'Leave', nav_calendar: 'Calendar', nav_finance: 'Finance', nav_bi: 'Business Intelligence', nav_integrations: 'Integrations', nav_settings: 'Settings',
      role_ceo: 'CEO / Studio Director', role_pm: 'Project Manager', role_accountant: 'Accountant', role_designer: 'Designer', role_freelancer: 'Freelancer',
      attention: 'Management attention', why: 'Why', action: 'Suggested action', all_clear: 'Nothing needs attention right now.',
      contracted: 'Contracted revenue', recognized: 'Recognized revenue', invoiced: 'Invoiced', collected: 'Collected', outstanding: 'Outstanding receivables', opex: 'Operating costs', gross: 'Gross profit', opprofit: 'Operating profit', margin: 'Profit margin', cash: 'Verified cash', projected: 'Projected cash (30d)', active: 'Active projects', at_risk: 'Projects at risk', ontime: 'On-time delivery', utilization: 'Team utilization', concentration: 'Top-client share',
      save: 'Save', cancel: 'Cancel', close: 'Close', create: 'Create', edit: 'Edit', delete: 'Delete', add: 'Add', open: 'Open', copy: 'Copy', copied: 'Copied',
      sign_in: 'Sign in', sign_out: 'Sign out', email: 'Email', password: 'Password', signing_in: 'Signing in…', enter_demo: 'Explore the demo workspace as',
      light: 'Light', dark: 'Dark', system: 'System', lang: 'العربية',
      today: 'Today', week: 'This week', month: 'This month', quarter: 'Quarter', year: 'Year',
      kanban: 'Board', table: 'Table', timeline: 'Timeline', calendar: 'Calendar', by_brand: 'By brand', by_region: 'By region', by_designer: 'By designer',
      deadline_internal: 'Internal deadline', deadline_client: 'Client deadline', hours: 'h', est: 'Est.', actual: 'Actual', budget: 'Budget', cost: 'Cost', revenue: 'Revenue', profit: 'Profit', risk: 'Risk', low: 'Low', medium: 'Medium', high: 'High', critical: 'Critical',
      none: 'None', notes: 'Notes', brief: 'Brief', deliverables: 'Deliverables', dependencies: 'Dependencies', feedback: 'Feedback', versions: 'Versions', timer: 'Timer', log_time: 'Log time', blocker: 'Flag a blocker', extension: 'Request extension', submit_review: 'Submit for review',
      no_access: 'This area is not part of your role.', empty: 'Nothing here yet.'
    },
    ar: {
      app: 'مطلق ستوديو أبسولوت ويزارد', tagline: 'العمليات الإبداعية وذكاء الأعمال', demo: 'بيانات تجريبية', search: 'ابحث في المشاريع والعلامات والفواتير…', quick: 'إنشاء سريع',
      approve: 'اعتماد', reject: 'رفض', request_changes: 'طلب تعديلات', compare: 'مقارنة', comment: 'تعليق', internal: 'داخلي', client: 'العميل', weekly: 'أسبوعي', monthly: 'شهري', invoices: 'الفواتير', receivables: 'الذمم المدينة', expenses: 'المصروفات', cashflow: 'التدفق النقدي', transactions: 'الحركات البنكية', record_payment: 'تسجيل دفعة', send_reminder: 'إرسال تذكير', payment_history: 'سجل الدفعات', nav_overview: 'نظرة عامة', nav_pipeline: 'خط المشاريع', nav_workspace: 'مساحتي', nav_review: 'المراجعة الإبداعية', nav_brands: 'العلامات والأسواق', nav_resources: 'تخطيط الموارد', nav_leave: 'الإجازات', nav_calendar: 'التقويم', nav_finance: 'المالية', nav_bi: 'ذكاء الأعمال', nav_integrations: 'التكاملات', nav_settings: 'الإعدادات',
      role_ceo: 'الرئيس التنفيذي', role_pm: 'مدير المشاريع', role_accountant: 'المحاسب', role_designer: 'مصمم', role_freelancer: 'مستقل',
      attention: 'يحتاج انتباه الإدارة', why: 'السبب', action: 'إجراء مقترح', all_clear: 'لا يوجد ما يستدعي الانتباه الآن.',
      contracted: 'الإيراد المتعاقد عليه', recognized: 'الإيراد المحقق', invoiced: 'المفوتر', collected: 'المحصّل', outstanding: 'الذمم المدينة', opex: 'التكاليف التشغيلية', gross: 'إجمالي الربح', opprofit: 'الربح التشغيلي', margin: 'هامش الربح', cash: 'النقد المتحقق', projected: 'النقد المتوقع (٣٠ يوم)', active: 'مشاريع نشطة', at_risk: 'مشاريع معرضة للخطر', ontime: 'التسليم في الوقت', utilization: 'استغلال الفريق', concentration: 'حصة أكبر عميل',
      save: 'حفظ', cancel: 'إلغاء', close: 'إغلاق', create: 'إنشاء', edit: 'تعديل', delete: 'حذف', add: 'إضافة', open: 'فتح', copy: 'نسخ', copied: 'تم النسخ',
      sign_in: 'تسجيل الدخول', sign_out: 'تسجيل الخروج', email: 'البريد الإلكتروني', password: 'كلمة المرور', signing_in: 'جارٍ الدخول…', enter_demo: 'استكشف المساحة التجريبية بصفتك',
      light: 'فاتح', dark: 'داكن', system: 'النظام', lang: 'English',
      today: 'اليوم', week: 'هذا الأسبوع', month: 'هذا الشهر', quarter: 'الربع', year: 'السنة',
      kanban: 'لوحة', table: 'جدول', timeline: 'الجدول الزمني', calendar: 'التقويم', by_brand: 'حسب العلامة', by_region: 'حسب المنطقة', by_designer: 'حسب المصمم',
      deadline_internal: 'الموعد الداخلي', deadline_client: 'موعد العميل', hours: 'س', est: 'تقديري', actual: 'فعلي', budget: 'الميزانية', cost: 'التكلفة', revenue: 'الإيراد', profit: 'الربح', risk: 'الخطر', low: 'منخفض', medium: 'متوسط', high: 'مرتفع', critical: 'حرج',
      none: 'لا يوجد', notes: 'ملاحظات', brief: 'الملخص', deliverables: 'المخرجات', dependencies: 'الاعتماديات', feedback: 'الملاحظات', versions: 'الإصدارات', timer: 'المؤقت', log_time: 'تسجيل وقت', blocker: 'الإبلاغ عن عائق', extension: 'طلب تمديد', submit_review: 'إرسال للمراجعة',
      no_access: 'هذا القسم ليس ضمن صلاحيات دورك.', empty: 'لا يوجد شيء هنا بعد.'
    }
  };
  let lang = 'en';
  try { lang = localStorage.getItem('mso.lang') || 'en'; } catch (e) {}
  MSO.t = (k) => (DICT[lang] && DICT[lang][k]) || DICT.en[k] || k;
  MSO.lang = () => lang;
  MSO.setLang = (l) => { lang = l; try { localStorage.setItem('mso.lang', l); } catch (e) {} document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'; };
  MSO.isRTL = () => lang === 'ar';

  /* ---------- formatting ---------- */
  const locale = () => lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-GB';
  const fmt = MSO.fmt = {
    money(v, cur, opts = {}) {
      if (v == null || isNaN(v)) return '—';
      const c = cur || (MSO.store && MSO.store.state.settings?.studio?.currency) || 'USD';
      const SYM = { USD: '$', EUR: '€', GBP: '£', EGP: 'E£', AED: 'AED ', SAR: 'SAR ', KWD: 'KD ', QAR: 'QR ', BHD: 'BD ', OMR: 'RO ' };
      const sym = opts.code ? c + ' ' : (SYM[c] || (c + ' '));
      const abs = Math.abs(v); const sign = v < 0 ? '−' : '';
      if (opts.compact !== false && abs >= 1e6) return sign + sym + (abs / 1e6).toFixed(abs >= 1e7 ? 1 : 2) + 'M';
      if (opts.compact && abs >= 1e4) return sign + sym + Math.round(abs / 1e3) + 'k';
      return sign + sym + abs.toLocaleString(locale(), { maximumFractionDigits: opts.dp ?? 0, minimumFractionDigits: opts.dp ?? 0 });
    },
    num(v, dp = 0) { return v == null || isNaN(v) ? '—' : Number(v).toLocaleString(locale(), { maximumFractionDigits: dp, minimumFractionDigits: dp }); },
    pct(v, dp = 0) { return v == null || isNaN(v) ? '—' : fmt.num(v, dp) + '%'; },
    hours(v) { return v == null ? '—' : fmt.num(v, v % 1 ? 1 : 0) + ' ' + MSO.t('hours'); },
    date(d, o = {}) { if (!d) return '—'; const x = typeof d === 'string' ? new Date(d.length === 10 ? d + 'T12:00:00' : d) : d; return x.toLocaleDateString(locale(), Object.assign({ day: 'numeric', month: 'short' }, o)); },
    dateLong(d) { return fmt.date(d, { day: 'numeric', month: 'short', year: 'numeric' }); },
    dateTime(d) { if (!d) return '—'; const x = new Date(d); return x.toLocaleString(locale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); },
    rel(d) { if (!d) return '—'; const days = Math.round((new Date(typeof d === 'string' && d.length === 10 ? d + 'T12:00:00' : d) - MSO.now()) / 864e5); if (days === 0) return MSO.t('today'); if (days === 1) return lang === 'ar' ? 'غدًا' : 'Tomorrow'; if (days === -1) return lang === 'ar' ? 'أمس' : 'Yesterday'; return days > 0 ? (lang === 'ar' ? `خلال ${days} يوم` : `in ${days} d`) : (lang === 'ar' ? `منذ ${-days} يوم` : `${-days} d ago`); },
    month(d) { const x = typeof d === 'string' ? new Date(d + (d.length === 7 ? '-01T12:00:00' : '')) : d; return x.toLocaleDateString(locale(), { month: 'short', year: '2-digit' }); },
    initials(name) { return (name || '?').split(/\s+/).slice(0, 2).map(s => s[0]).join('').toUpperCase(); }
  };
  MSO.now = () => MSO._now || new Date();
  MSO.today = () => MSO.now().toISOString().slice(0, 10);
  MSO.addDays = (d, n) => { const x = new Date(typeof d === 'string' ? d + 'T12:00:00' : d); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  MSO.daysBetween = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
  MSO.workingDays = (from, to) => { const days = (MSO.store?.state.settings?.workweek?.days) || [0, 1, 2, 3, 4]; let n = 0; let d = new Date(from + 'T12:00:00'); const end = new Date(to + 'T12:00:00'); while (d <= end) { if (days.includes(d.getDay())) n++; d.setDate(d.getDate() + 1); } return n; };
  MSO.weekStart = (d) => { const x = new Date((d || MSO.today()) + 'T12:00:00'); const dow = x.getDay(); x.setDate(x.getDate() - dow); return x.toISOString().slice(0, 10); }; // Sunday-start weeks (Gulf working week)
  MSO.uid = (p = 'id') => p + '-' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);

  /* ---------- DOM ---------- */
  const esc = MSO.esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  MSO.h = function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v; else if (k === 'html') el.innerHTML = v; else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of children.flat(Infinity)) { if (c == null || c === false) continue; el.append(c.nodeType ? c : document.createTextNode(String(c))); }
    return el;
  };
  const ICONS = {
    overview: '<path d="M3 12 12 3l9 9"/><path d="M5 10v10h14V10"/>', leave: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', pipeline: '<rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="10" rx="1"/><rect x="17" y="4" width="4" height="13" rx="1"/>', workspace: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', review: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>', brands: '<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M12 12 3 7M12 12l9-5M12 12v10"/>', resources: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>', calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>', finance: '<path d="M3 6h18v12H3z"/><circle cx="12" cy="12" r="2.5"/><path d="M7 12h.01M17 12h.01"/>', bi: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', integrations: '<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>', settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', comment: '<path d="M21 12a8 8 0 0 1-8 8H7l-4 3V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z"/>', bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>', edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>', pin: '<path d="M12 22s7-7 7-12a7 7 0 1 0-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>', print: '<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6z"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', chevron: '<path d="m9 18 6-6-6-6"/>', chevdown: '<path d="m6 9 6 6 6-6"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', check: '<path d="m5 12 5 5L20 7"/>', link: '<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>', drive: '<path d="m8 3 8 0 5 9-4 7H7l-4-7z"/>', figma: '<circle cx="15" cy="12" r="3"/><path d="M9 3h6a3 3 0 0 1 0 6H9a3 3 0 0 1 0-6zM9 9h3v6H9a3 3 0 0 1 0-6zM9 15h3v3a3 3 0 1 1-3-3z"/>', play: '<path d="m6 4 14 8-14 8z"/>', pause: '<path d="M7 4h4v16H7zM13 4h4v16h-4z"/>', flag: '<path d="M4 22V4h12l-2 4 2 4H4"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', upload: '<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>', filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', dots: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', download: '<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', refresh: '<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', grid: '<path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', star: '<path d="m12 3 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 18l-5.9 3 1.2-6.5L2.5 9.9 9.1 9z"/>', bank: '<path d="M3 10 12 4l9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>', spark: '<path d="m12 2 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>'
  };
  MSO.icon = (name, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

  /* ---------- Store with pluggable adapters ---------- */
  const COLLECTIONS = ['people', 'brands', 'projects', 'timeEntries', 'submissions', 'invoices', 'expenses', 'transactions', 'activity', 'extensionRequests', 'leaveRequests', 'tasks'];
  const store = MSO.store = {
    state: { settings: null, session: null, mode: 'demo', ready: false },
    listeners: new Set(), adapter: null,
    subscribe(fn) { store.listeners.add(fn); return () => store.listeners.delete(fn); },
    emit(what) { for (const fn of store.listeners) { try { fn(what); } catch (e) { console.error(e); } } },
    list(c) { return store.state[c] || []; },
    get(c, id) { return (store.state[c] || []).find(x => x.id === id) || null; },
    async init(adapter) {
      store.adapter = adapter; store.state.mode = adapter.mode;
      const data = await adapter.loadAll();
      for (const c of COLLECTIONS) store.state[c] = data[c] || [];
      if (data.fx) store.state.fx = data.fx;
      store.state.settings = data.settings || (window.DEMO_DATA && JSON.parse(JSON.stringify(window.DEMO_DATA.settings)));
      store.state.ready = true; store.emit({ type: 'init' });
    },
    async upsert(c, doc, opts = {}) {
      const list = store.state[c] || (store.state[c] = []);
      if (!doc.id) doc.id = MSO.uid(c.slice(0, 3));
      doc.updatedAt = new Date().toISOString();
      const i = list.findIndex(x => x.id === doc.id);
      if (i >= 0) list[i] = Object.assign({}, list[i], doc); else list.push(doc);
      if (!opts.silent) store.emit({ type: 'upsert', collection: c, id: doc.id });
      try { await store.adapter.save(c, list[i >= 0 ? i : list.length - 1]); } catch (e) { console.warn('save failed', e); MSO.toast && MSO.toast('Could not save: ' + (e.message || e), 'bad'); }
      return doc;
    },
    async remove(c, id) {
      const list = store.state[c] || []; const i = list.findIndex(x => x.id === id); if (i >= 0) list.splice(i, 1);
      store.emit({ type: 'remove', collection: c, id });
      try { await store.adapter.remove(c, id); } catch (e) { console.warn(e); }
    },
    async saveSettings(patch) { const s = Object.assign({}, store.state.settings, patch); store.state.settings = s; store.emit({ type: 'settings' }); try { await store.adapter.saveSettings(s); } catch (e) { console.warn(e); } },
    log(text, projectId, by) { return store.upsert('activity', { at: new Date().toISOString(), by: by || store.state.session?.personId || 'system', text, projectId: projectId || null }, { silent: true }); }
  };
  MSO.COLLECTIONS = COLLECTIONS;

  // Demo adapter: in memory, with edits layered in localStorage so refresh keeps your changes.
  MSO.DemoAdapter = function () {
    const key = 'mso.demo.overlay';
    let overlay = {}; try { overlay = JSON.parse(localStorage.getItem(key) || '{}'); } catch (e) {}
    const persist = () => { try { localStorage.setItem(key, JSON.stringify(overlay)); } catch (e) {} };
    return {
      mode: 'demo',
      async loadAll() {
        const base = JSON.parse(JSON.stringify(window.DEMO_DATA));
        for (const c of COLLECTIONS) { const ov = overlay[c] || {}; base[c] = base[c].filter(d => ov[d.id] !== null).map(d => ov[d.id] ? Object.assign(d, ov[d.id]) : d); for (const [id, d] of Object.entries(ov)) if (d && !base[c].some(x => x.id === id)) base[c].push(d); }
        if (overlay.settings) base.settings = overlay.settings;
        return base;
      },
      async save(c, doc) { overlay[c] = overlay[c] || {}; overlay[c][doc.id] = doc; persist(); },
      async remove(c, id) { overlay[c] = overlay[c] || {}; overlay[c][id] = null; persist(); },
      async saveSettings(s) { overlay.settings = s; persist(); },
      reset() { overlay = {}; persist(); }
    };
  };

  // Artifact DB adapter (claude.ai hosted page): shared documents per collection.
  MSO.ArtifactAdapter = function (db) {
    return {
      mode: 'artifact',
      async loadAll() {
        const out = {}; const settingsSnap = await db.doc('settings/studio').get();
        out.settings = settingsSnap.exists ? JSON.parse(JSON.stringify(settingsSnap.data())) : null;
        for (const c of COLLECTIONS) { const snap = await db.collection(c).get(); out[c] = snap.docs.map(d => Object.assign({ id: d.id }, d.data())); }
        return out;
      },
      async save(c, doc) { await db.doc(c + '/' + doc.id).set(JSON.parse(JSON.stringify(doc))); },
      async remove(c, id) { await db.doc(c + '/' + id).delete(); },
      async saveSettings(s) { await db.doc('settings/studio').set(JSON.parse(JSON.stringify(s))); }
    };
  };

  // Supabase adapter: one table per collection (mso_<collection>), jsonb document + indexed columns for RLS.
  MSO.SupabaseAdapter = function (sb) {
    const table = c => 'mso_' + c.replace(/[A-Z]/g, m => '_' + m.toLowerCase());
    const cols = (c, doc) => { const r = { id: doc.id, data: doc, updated_at: new Date().toISOString() }; if (doc.projectId) r.project_id = doc.projectId; if (doc.personId) r.person_id = doc.personId; if (doc.brandId) r.brand_id = doc.brandId; return r; };
    return {
      mode: 'supabase',
      async loadAll() {
        const out = {};
        const { data: s } = await sb.from('mso_settings').select('data').eq('id', 'studio').maybeSingle(); out.settings = s ? s.data : null;
        await Promise.all(COLLECTIONS.map(async c => { const { data, error } = await sb.from(table(c)).select('id,data'); if (error) { console.warn(c, error.message); out[c] = []; } else out[c] = data.map(r => Object.assign({ id: r.id }, r.data)); }));
        return out;
      },
      async save(c, doc) { const { error } = await sb.from(table(c)).upsert(cols(c, doc)); if (error) throw error; },
      async remove(c, id) { const { error } = await sb.from(table(c)).delete().eq('id', id); if (error) throw error; },
      async saveSettings(s) { const { error } = await sb.from('mso_settings').upsert({ id: 'studio', data: s, updated_at: new Date().toISOString() }); if (error) throw error; }
    };
  };

  // Cloudflare Worker adapter: JSON API on /api, cookie session, role checks server-side.
  MSO.CloudflareAdapter = function (api) {
    return {
      mode: 'cloudflare',
      async loadAll() { return api('GET', '/data'); },
      async save(c, doc) { await api('PUT', '/data/' + c + '/' + encodeURIComponent(doc.id), doc); },
      async remove(c, id) { await api('DELETE', '/data/' + c + '/' + encodeURIComponent(id)); },
      async saveSettings(s) { await api('PUT', '/settings', s); },
      async bulk(settings, docs) { for (let i = 0; i < docs.length; i += 400) await api('POST', '/data/bulk', { settings: i === 0 ? settings : null, docs: docs.slice(i, i + 400) }); }
    };
  };

  /* ---------- Engine ---------- */
  const E = MSO.engine = {};
  const S = () => store.state;
  E.base = () => S().settings?.studio?.currency || 'USD';
  // Daily rates: store.state.fx = { latest: {date, rates}, history: [{date, rates}] } where rates are units of currency per 1 USD.
  E.rateOn = function (cur, date) {
    if (!cur || cur === 'USD') return 1; const fx = S().fx; if (!fx || !fx.latest) return null;
    if (date && fx.history && fx.history.length) { let best = null; for (const h of fx.history) { if (h.date <= date && (!best || h.date > best.date)) best = h; } if (best && best.rates[cur]) return best.rates[cur]; }
    return fx.latest.rates[cur] || null;
  };
  E.fx = function (amount, cur, date) {
    amount = amount || 0; cur = cur || E.base(); const base = E.base(); if (cur === base) return amount;
    const rc = E.rateOn(cur, date), rb = E.rateOn(base, date);
    if (rc && rb) return amount / rc * rb;                       // via USD at that day's rate
    const legacy = S().settings?.fx || {}; if (legacy[cur]) return amount * legacy[cur]; // manual table: 1 cur = X base
    return amount;
  };
  E.fxStamp = () => { const fx = S().fx; if (!fx || !fx.latest) return null; const r = fx.latest.rates; const base = E.base(); const show = [...new Set([...store.list('invoices').map(i => i.currency), ...store.list('expenses').map(e => e.currency), 'EGP', 'AED'])].filter(c => c && c !== base && r[c]).slice(0, 4); return { date: fx.latest.date, pairs: show.map(c => ({ cur: c, rate: base === 'USD' ? r[c] : r[c] / r[base] })), source: fx.latest.source || 'open.er-api.com' }; };
  E.person = id => store.get('people', id);
  E.brand = id => store.get('brands', id);
  E.project = id => store.get('projects', id);
  E.isOpen = p => !['Delivered', 'Closed'].includes(p.stage);
  E.stageIndex = p => (S().settings?.stages || []).indexOf(p.stage);
  E.hoursFor = (projectId, personId) => store.list('timeEntries').filter(t => t.projectId === projectId && (!personId || t.personId === personId)).reduce((a, t) => a + t.hours, 0);
  E.laborCost = (projectId) => store.list('timeEntries').filter(t => t.projectId === projectId).reduce((a, t) => a + t.hours * ((E.person(t.personId) || {}).costRate || 190), 0);
  E.directCost = (projectId) => store.list('expenses').filter(e => e.projectId === projectId && e.status !== 'rejected').reduce((a, e) => a + E.fx(e.amount, e.currency, e.date), 0);
  E.projectRevenueBase = p => { const b = E.brand(p.brandId); return E.fx(p.contractedRevenue || 0, b?.currency || E.base(), p.startDate); };
  E.computeProject = function (p, { realistic } = {}) {
    const tp = E.taskProgress(p.id); if (tp != null) p = Object.assign({}, p, { progress: tp });
    const actual = E.hoursFor(p.id);
    const cost = E.laborCost(p.id) + E.directCost(p.id);
    const revenue = E.projectRevenueBase(p);
    const profit = revenue - cost; const margin = revenue ? profit / revenue * 100 : null;
    const remainingHours = Math.max(0, (p.estimatedHours || 0) * (1 - (p.progress || 0) / 100));
    const today = MSO.today();
    const daysLeft = MSO.daysBetween(today, p.clientDeadline); const wdLeft = p.clientDeadline >= today ? MSO.workingDays(today, p.clientDeadline) : 0;
    const assigned = (p.designerIds || []).map(E.person).filter(Boolean);
    const nominalDaily = assigned.reduce((a, d) => a + (d.capacity || 40) / 5 * E.FOCUS, 0) || 4; // 60% of a day is realistic focused output per person
    let spareByPerson = null, dailyCapacity = nominalDaily;
    if (realistic && wdLeft > 0) { spareByPerson = assigned.map(d => Object.assign({ person: d }, E.spareCapacity(d, today, p.clientDeadline, p.id))); dailyCapacity = spareByPerson.reduce((a, x) => a + x.spare, 0) / wdLeft; }
    const needPerDay = wdLeft > 0 ? remainingHours / wdLeft : remainingHours;
    const deps = (p.dependencies || []).map(E.project).filter(Boolean);
    const blockedDeps = deps.filter(d => E.isOpen(d) && (d.progress || 0) < 90);
    const awaiting = p.stage === 'Client Review' && p.feedbackRequestedAt ? MSO.daysBetween(p.feedbackRequestedAt, today) : 0;
    const reasons = []; let score = 0;
    if (!E.isOpen(p)) score = 0;
    else {
      if (daysLeft < 0) { score += 60; reasons.push(`Client deadline passed ${-daysLeft} d ago`); }
      else if (needPerDay > dailyCapacity) { score += 35; reasons.push(`${fmt.num(remainingHours)} h left but only ${fmt.num(dailyCapacity * wdLeft)} h of realistic capacity before the deadline`); }
      else if (needPerDay > dailyCapacity * 0.75) { score += 15; reasons.push('Little slack between remaining work and capacity'); }
      if (p.internalDeadline < today && (p.progress || 0) < 90) { score += 15; reasons.push('Internal deadline missed'); }
      if (actual > (p.estimatedHours || 0) * 1.1 && (p.progress || 0) < 100) { score += 15; reasons.push(`${fmt.num(actual)} h logged against ${fmt.num(p.estimatedHours)} h estimate`); }
      if (cost > (p.budget || Infinity)) { score += 10; reasons.push('Production cost above allocated budget'); }
      if (blockedDeps.length) { score += 15; reasons.push('Depends on ' + blockedDeps.map(d => d.code).join(', ') + ' which is not near done'); }
      if (p.blockers && p.blockers.length) { score += 15; reasons.push('Open blocker: ' + p.blockers[p.blockers.length - 1].text); }
      if (awaiting > 5) { score += 10; reasons.push(`Awaiting client feedback for ${awaiting} d`); }
      const expectedProgress = Math.min(100, Math.max(0, MSO.daysBetween(p.startDate, today) / Math.max(1, MSO.daysBetween(p.startDate, p.clientDeadline)) * 100));
      if (expectedProgress - (p.progress || 0) > 25 && daysLeft >= 0) { score += 15; reasons.push(`Progress ${p.progress || 0}% vs ${Math.round(expectedProgress)}% expected by now`); }
    }
    score = Math.min(100, score);
    const level = score >= 60 ? 'critical' : score >= 35 ? 'high' : score >= 15 ? 'medium' : 'low';
    return { actual, cost, revenue, profit, margin, remainingHours, daysLeft, wdLeft, needPerDay, dailyCapacity, nominalDaily, spareByPerson, blockedDeps, awaiting, risk: { score, level, reasons } };
  };
  E.projectsComputed = () => store.list('projects').map(p => Object.assign({}, p, { c: E.computeProject(p) }));

  // Capacity per person for a week starting `weekStart` (Sunday).
  E.weekCapacity = function (person, weekStart) {
    const ww = S().settings?.workweek || { days: [0, 1, 2, 3, 4], hoursPerDay: 8 };
    const perDay = (person.capacity || 40) / ww.days.length;
    let available = 0; const days = [];
    for (let i = 0; i < 7; i++) {
      const d = MSO.addDays(weekStart, i); const dow = new Date(d + 'T12:00:00').getDay();
      const isWork = ww.days.includes(dow); const onLeave = (person.leave || []).some(l => d >= l.from && d <= l.to); const holiday = (S().settings?.holidays || []).some(h => h.date === d);
      const hrs = isWork && !onLeave && !holiday ? perDay : 0; available += hrs; days.push({ date: d, available: hrs, onLeave, holiday, isWork });
    }
    const weekEnd = MSO.addDays(weekStart, 6);
    const entries = store.list('timeEntries').filter(t => t.personId === person.id && t.date >= weekStart && t.date <= weekEnd);
    const actual = entries.reduce((a, t) => a + t.hours, 0); const billable = entries.filter(t => t.billable).reduce((a, t) => a + t.hours, 0);
    // Allocated: remaining hours of assigned open projects spread over their remaining weeks, falling in this week.
    let allocated = 0; const allocations = [];
    for (const p of store.list('projects')) {
      if (!E.isOpen(p) || !(p.designerIds || []).includes(person.id)) continue;
      const c = E.computeProject(p); const share = c.remainingHours / Math.max(1, p.designerIds.length);
      const start = p.startDate > MSO.today() ? p.startDate : MSO.today(); const end = p.clientDeadline > start ? p.clientDeadline : start;
      const weeksLeft = Math.max(1, Math.ceil((MSO.daysBetween(start, end) + 1) / 7));
      if (weekEnd < start || weekStart > end) continue;
      const h = share / weeksLeft; allocated += h; allocations.push({ project: p, hours: h });
    }
    return { available, actual, billable, nonBillable: actual - billable, allocated, allocations, days, utilization: available ? actual / available * 100 : 0, load: available ? allocated / available * 100 : 0, remaining: Math.max(0, available - Math.max(actual, allocated)) };
  };
  // Spare capacity for one person between two dates: working hours left (minus leave and holidays), at the 60% focus factor,
  // minus what their other open projects still need from them in that window. This is what a what-if should count on, not nominal capacity.
  E.FOCUS = 0.6;
  E.spareCapacity = function (person, from, to, excludeProjectId) {
    const ww = S().settings?.workweek || { days: [0, 1, 2, 3, 4], hoursPerDay: 8 }; const perDay = (person.capacity || 40) / ww.days.length;
    let workDays = 0, leaveDays = 0; for (let d = from; d <= to; d = MSO.addDays(d, 1)) { const dow = new Date(d + 'T12:00:00').getDay(); if (!ww.days.includes(dow) || (S().settings?.holidays || []).some(h => h.date === d)) continue; if ((person.leave || []).some(l => d >= l.from && d <= l.to)) { leaveDays++; continue; } workDays++; }
    const available = workDays * perDay * E.FOCUS; let committed = 0; const onOthers = [];
    for (const p of store.list('projects')) {
      if (p.id === excludeProjectId || !E.isOpen(p) || !(p.designerIds || []).includes(person.id)) continue;
      const c = E.computeProject(p); const share = c.remainingHours / Math.max(1, p.designerIds.length);
      const start = p.startDate > MSO.today() ? p.startDate : MSO.today(); const end = p.clientDeadline > start ? p.clientDeadline : start;
      const total = Math.max(1, MSO.workingDays(start, end)); const oStart = from > start ? from : start; const oEnd = to < end ? to : end; if (oEnd < oStart) continue;
      const inWindow = share * Math.min(1, MSO.workingDays(oStart, oEnd) / total); committed += inWindow; onOthers.push({ project: p, hours: inWindow });
    }
    return { workDays, leaveDays, available, committed, spare: Math.max(0, available - committed), onOthers: onOthers.sort((a, b) => b.hours - a.hours) };
  };
  E.teamCapacity = (weekStart) => store.list('people').filter(p => p.role !== 'accountant').map(p => Object.assign({ person: p }, E.weekCapacity(p, weekStart)));

  // Finance
  E.invoiceBase = inv => E.fx(inv.total, inv.currency, inv.issueDate);
  E.invoiceSubBase = inv => E.fx(inv.subtotal, inv.currency, inv.issueDate);
  E.collectedBase = inv => (inv.payments && inv.payments.length) ? inv.payments.reduce((a, p) => a + E.fx(p.amount, inv.currency, p.date), 0) : E.fx(inv.collected || 0, inv.currency, inv.issueDate);
  E.outstandingBase = inv => ['Draft', 'Cancelled'].includes(inv.status) ? 0 : Math.max(0, E.invoiceBase(inv) - E.collectedBase(inv));
  E.effectiveStatus = inv => { if (['Draft', 'Cancelled', 'Paid'].includes(inv.status)) return inv.status; const out = inv.total - (inv.collected || 0); if (out <= 0) return 'Paid'; if (inv.dueDate < MSO.today()) return 'Overdue'; return (inv.collected || 0) > 0 ? 'Partially Paid' : 'Issued'; };
  E.monthKey = d => (d || '').slice(0, 7);
  E.monthsBetween = (fromKey, toKey) => { const out = []; let [y, m] = fromKey.split('-').map(Number); const [ty, tm] = toKey.split('-').map(Number); while (y < ty || (y === ty && m <= tm)) { out.push(y + '-' + String(m).padStart(2, '0')); m++; if (m > 12) { m = 1; y++; } } return out; };
  E.months = (n = 12) => { const out = []; const t = MSO.now(); for (let i = n - 1; i >= 0; i--) { const d = new Date(t.getFullYear(), t.getMonth() - i, 1); out.push(d.toISOString().slice(0, 7)); } return out; };
  E.monthlySeries = function (n = 12) { return E.monthlySeriesFor(E.months(n)); };
  E.monthlySeriesFor = function (months) {
    const inv = store.list('invoices'), exp = store.list('expenses');
    return months.map(m => {
      const revenue = inv.filter(i => !['Draft', 'Cancelled'].includes(i.status) && E.monthKey(i.issueDate) === m).reduce((a, i) => a + E.invoiceSubBase(i), 0);
      const collected = inv.flatMap(i => (i.payments || []).map(p => ({ p, i }))).filter(x => E.monthKey(x.p.date) === m).reduce((a, x) => a + E.fx(x.p.amount, x.i.currency, x.p.date), 0);
      const expenses = exp.filter(e => e.status !== 'rejected' && E.monthKey(e.date) === m).reduce((a, e) => a + E.fx(e.amount, e.currency, e.date), 0);
      return { month: m, revenue, collected, expenses, profit: revenue - expenses };
    });
  };
  E.summary = function () {
    const projects = E.projectsComputed(); const inv = store.list('invoices'); const exp = store.list('expenses');
    const open = projects.filter(E.isOpen);
    const contracted = projects.filter(p => p.contractedRevenue).reduce((a, p) => a + p.c.revenue, 0) + store.list('brands').filter(b => b.contractType === 'retainer').reduce((a, b) => { const months = Math.max(0, Math.round(MSO.daysBetween(b.contractStart, b.contractEnd) / 30)); return a + E.fx(b.retainerValue * months, b.currency); }, 0);
    const recognized = projects.filter(p => p.contractedRevenue).reduce((a, p) => a + p.c.revenue * (p.progress || 0) / 100, 0) + store.list('brands').filter(b => b.contractType === 'retainer').reduce((a, b) => { const elapsed = Math.max(0, Math.min(MSO.daysBetween(b.contractStart, MSO.today()), MSO.daysBetween(b.contractStart, b.contractEnd)) / 30); return a + E.fx(b.retainerValue * elapsed, b.currency); }, 0);
    const invoiced = inv.filter(i => !['Draft', 'Cancelled'].includes(i.status)).reduce((a, i) => a + E.invoiceSubBase(i), 0);
    const collected = inv.reduce((a, i) => a + E.collectedBase(i), 0);
    const outstanding = inv.reduce((a, i) => a + E.outstandingBase(i), 0);
    const overdue = inv.filter(i => E.effectiveStatus(i) === 'Overdue').reduce((a, i) => a + E.outstandingBase(i), 0);
    const ytd = MSO.today().slice(0, 4);
    const opexYTD = exp.filter(e => e.status !== 'rejected' && e.date.startsWith(ytd)).reduce((a, e) => a + E.fx(e.amount, e.currency, e.date), 0);
    const revenueYTD = inv.filter(i => !['Draft', 'Cancelled'].includes(i.status) && i.issueDate.startsWith(ytd)).reduce((a, i) => a + E.invoiceSubBase(i), 0);
    const directYTD = exp.filter(e => e.status !== 'rejected' && !e.overhead && e.date.startsWith(ytd)).reduce((a, e) => a + E.fx(e.amount, e.currency, e.date), 0);
    const laborYTD = store.list('timeEntries').filter(t => t.date.startsWith(ytd) && t.billable).reduce((a, t) => a + t.hours * ((E.person(t.personId) || {}).costRate || 190), 0);
    const gross = revenueYTD - directYTD - laborYTD; const operating = revenueYTD - opexYTD; const margin = revenueYTD ? operating / revenueYTD * 100 : 0;
    const cash = E.cashPosition();
    const atRisk = open.filter(p => ['high', 'critical'].includes(p.c.risk.level));
    const delivered = projects.filter(p => !E.isOpen(p)); const onTime = delivered.length ? delivered.filter(p => (p.deliveredAt || p.clientDeadline) <= p.clientDeadline).length / delivered.length * 100 : null;
    const cap = E.teamCapacity(MSO.weekStart()); const util = cap.reduce((a, c) => a + c.actual, 0) / Math.max(1, cap.reduce((a, c) => a + c.available, 0)) * 100;
    const byBrand = E.revenueByBrand(12); const top = byBrand[0]; const concentration = top && byBrand.length ? top.revenue / byBrand.reduce((a, b) => a + b.revenue, 0) * 100 : 0;
    return { contracted, recognized, invoiced, collected, outstanding, overdue, opexYTD, revenueYTD, gross, operating, margin, cash, projectedCash: E.cashForecast(30).closing, active: open.length, atRisk: atRisk.length, atRiskList: atRisk, onTime, utilization: util, concentration, topClient: top ? E.brand(top.brandId)?.name : '—' };
  };
  E.revenueByBrand = (months = 12) => { const from = E.months(months)[0]; const map = {}; for (const i of store.list('invoices')) { if (['Draft', 'Cancelled'].includes(i.status) || E.monthKey(i.issueDate) < from) continue; map[i.brandId] = map[i.brandId] || { brandId: i.brandId, revenue: 0, collected: 0, outstanding: 0 }; map[i.brandId].revenue += E.invoiceSubBase(i); map[i.brandId].collected += E.collectedBase(i); map[i.brandId].outstanding += E.outstandingBase(i); } const out = Object.values(map); for (const r of out) { const pids = store.list('projects').filter(p => p.brandId === r.brandId).map(p => p.id); r.cost = pids.reduce((a, id) => a + E.laborCost(id) + E.directCost(id), 0) + store.list('expenses').filter(e => e.brandId === r.brandId && !e.projectId).reduce((a, e) => a + E.fx(e.amount, e.currency, e.date), 0); r.profit = r.revenue - r.cost; r.margin = r.revenue ? r.profit / r.revenue * 100 : 0; } return out.sort((a, b) => b.revenue - a.revenue); };
  E.revenueByRegion = (months = 12) => { const from = E.months(months)[0]; const map = {}; for (const i of store.list('invoices')) { if (['Draft', 'Cancelled'].includes(i.status) || E.monthKey(i.issueDate) < from) continue; const p = i.projectId && E.project(i.projectId); const regions = p ? [p.market] : (E.brand(i.brandId)?.markets || ['—']); for (const r of regions) { map[r] = map[r] || { region: r, revenue: 0, cost: 0 }; map[r].revenue += E.invoiceSubBase(i) / regions.length; } } for (const p of store.list('projects')) { const c = E.laborCost(p.id) + E.directCost(p.id); map[p.market] = map[p.market] || { region: p.market, revenue: 0, cost: 0 }; map[p.market].cost += c; } return Object.values(map).map(r => Object.assign(r, { profit: r.revenue - r.cost, margin: r.revenue ? (r.revenue - r.cost) / r.revenue * 100 : 0 })).sort((a, b) => b.revenue - a.revenue); };
  E.revenueByService = (months = 12) => { const from = E.months(months)[0]; const map = {}; for (const i of store.list('invoices')) { if (['Draft', 'Cancelled'].includes(i.status) || E.monthKey(i.issueDate) < from) continue; const p = i.projectId && E.project(i.projectId); const t = p ? p.type : 'Retainer'; map[t] = (map[t] || 0) + E.invoiceSubBase(i); } return Object.entries(map).map(([type, revenue]) => ({ type, revenue })).sort((a, b) => b.revenue - a.revenue); };
  // Run fn with the workspace narrowed to a filter: {fromKey, toKey} month range, brandId, region (market), billing (in_progress|ready_to_bill|billed|collected).
  E.withScope = function (f, fn) {
    f = f || {}; const st = store.state; const keep = {}; const cols = ['projects', 'invoices', 'expenses', 'timeEntries', 'transactions', 'brands', 'submissions'];
    for (const c of cols) keep[c] = st[c];
    try {
      const inRange = d => !f.fromKey || (d && d.slice(0, 7) >= f.fromKey && d.slice(0, 7) <= f.toKey);
      let projects = keep.projects, brands = keep.brands;
      if (f.region) { brands = brands.filter(b => (b.markets || []).includes(f.region)); projects = projects.filter(p => p.market === f.region); }
      if (f.brandId) { brands = brands.filter(b => b.id === f.brandId); projects = projects.filter(p => p.brandId === f.brandId); }
      let retainerKeys = null;
      if (f.billing) { const bill = E.billing(); const pids = new Set(bill.items.filter(x => x.kind === 'project' && x.state === f.billing).map(x => x.id)); retainerKeys = new Set(bill.items.filter(x => x.kind === 'retainer' && x.state === f.billing).map(x => x.brandId + ':' + x.month)); projects = projects.filter(p => pids.has(p.id)); const bids = new Set([...projects.map(p => p.brandId), ...[...retainerKeys].map(k => k.split(':')[0])]); brands = brands.filter(b => bids.has(b.id)); }
      const pset = new Set(projects.map(p => p.id)), bset = new Set(brands.map(b => b.id)); const narrowed = !!(f.region || f.brandId || f.billing);
      const invoices = keep.invoices.filter(i => inRange(i.issueDate) && (!narrowed || (i.projectId ? pset.has(i.projectId) : (bset.has(i.brandId) && (!retainerKeys || retainerKeys.has(i.brandId + ':' + E.monthKey(i.issueDate)))))));
      const expenses = keep.expenses.filter(e => inRange(e.date) && (!narrowed || (e.projectId ? pset.has(e.projectId) : (!e.overhead && (f.brandId ? e.brandId === f.brandId : (f.region ? e.market === f.region : false))))));
      const timeEntries = narrowed ? keep.timeEntries.filter(t => pset.has(t.projectId)) : keep.timeEntries;
      const transactions = keep.transactions.filter(t => inRange(t.date));
      const submissions = narrowed ? keep.submissions.filter(x => pset.has(x.projectId)) : keep.submissions;
      Object.assign(st, { projects, brands, invoices, expenses, timeEntries, transactions, submissions });
      return fn();
    } finally { Object.assign(st, keep); }
  };
  // Taxonomy (editable in Settings → Pipeline). Project type = what we sell; discipline = the craft; task type = new work or an amend.
  E.DEFAULT_TAXONOMY = { projectTypes: ['Branding', 'Campaign', 'Social Media Content', 'Other'], disciplines: ['Design', 'Shooting', 'AI', 'Motion', 'Illustration', 'Copywriting', 'Creative Research', 'Meeting'], taskTypes: ['New', 'Amend'], nonBillable: ['Meeting'] };
  E.taxonomy = () => Object.assign({}, E.DEFAULT_TAXONOMY, S().settings?.taxonomy || {});
  E.TASK_STATUS = ['todo', 'doing', 'review', 'done'];
  E.tasksFor = (projectId) => store.list('tasks').filter(x => x.projectId === projectId);
  E.taskHours = (taskId) => store.list('timeEntries').filter(x => x.taskId === taskId).reduce((a, x) => a + x.hours, 0);
  E.taskProgress = (projectId) => { const ts = E.tasksFor(projectId); if (!ts.length) return null; const w = ts.reduce((a, x) => a + (x.estimatedHours || 1), 0); const done = ts.reduce((a, x) => a + (x.status === 'done' ? (x.estimatedHours || 1) : x.status === 'review' ? (x.estimatedHours || 1) * 0.8 : x.status === 'doing' ? (x.estimatedHours || 1) * 0.4 : 0), 0); return Math.round(done / w * 100); };
  E.disciplineOf = (entry) => { if (entry.discipline) return entry.discipline; const tk = entry.taskId && store.get('tasks', entry.taskId); return tk ? tk.discipline : 'Design'; };
  E.hoursByDiscipline = (fromDate) => { const out = {}; for (const x of store.list('timeEntries')) { if (fromDate && x.date < fromDate) continue; const d = E.disciplineOf(x); out[d] = (out[d] || 0) + x.hours; } return E.taxonomy().disciplines.concat(Object.keys(out).filter(k => !E.taxonomy().disciplines.includes(k))).map(d => ({ discipline: d, hours: out[d] || 0 })).filter(r => r.hours > 0 || E.taxonomy().disciplines.includes(r.discipline)).sort((a, b) => b.hours - a.hours); };
  E.openLoadByDiscipline = () => { const out = {}; for (const tk of store.list('tasks')) { if (tk.status === 'done') continue; const p = E.project(tk.projectId); if (!p || !E.isOpen(p)) continue; const rem = Math.max(0, (tk.estimatedHours || 0) - E.taskHours(tk.id)); out[tk.discipline] = (out[tk.discipline] || 0) + rem; } return Object.entries(out).map(([discipline, hours]) => ({ discipline, hours })).sort((a, b) => b.hours - a.hours); };
  // Amend ratio: share of hours (or tasks when no hours) that went into amends. A rising ratio means weak briefs, scope creep or a difficult client.
  E.amendRatio = (filter = {}) => { const ts = store.list('tasks').filter(tk => (!filter.projectId || tk.projectId === filter.projectId) && (!filter.brandId || E.project(tk.projectId)?.brandId === filter.brandId)); if (!ts.length) return null; const hrs = tk => E.taskHours(tk.id) || tk.estimatedHours || 1; const total = ts.reduce((a, tk) => a + hrs(tk), 0); const amend = ts.filter(tk => tk.type === 'Amend').reduce((a, tk) => a + hrs(tk), 0); const client = ts.filter(tk => tk.type === 'Amend' && tk.amendSource === 'client').reduce((a, tk) => a + hrs(tk), 0); return { ratio: total ? amend / total * 100 : 0, clientShare: amend ? client / amend * 100 : 0, amendTasks: ts.filter(tk => tk.type === 'Amend').length, tasks: ts.length }; };
  E.amendByBrand = () => store.list('brands').map(b => Object.assign({ brandId: b.id }, E.amendRatio({ brandId: b.id }) || { ratio: 0, clientShare: 0, amendTasks: 0, tasks: 0 })).filter(r => r.tasks).sort((a, b) => b.ratio - a.ratio);
  // Leave requests: pending queue, overlap check, apply on approval (writes the person's leave so capacity follows).
  E.LEAVE_TYPES = ['Annual leave', 'Sick leave', 'Unpaid leave', 'Training', 'Public holiday', 'Other'];
  E.leaveDays = (from, to) => { const ww = S().settings?.workweek?.days || [0, 1, 2, 3, 4]; let n = 0; for (let d = from; d <= to; d = MSO.addDays(d, 1)) if (ww.includes(new Date(d + 'T12:00:00').getDay())) n++; return n; };
  E.leaveOverlap = (req) => { const others = []; for (const p of store.list('people')) { if (p.id === req.personId) continue; for (const l of (p.leave || [])) if (l.from <= req.to && l.to >= req.from) others.push(p.name.split(' ')[0]); } const projects = store.list('projects').filter(p => E.isOpen(p) && (p.designerIds || []).includes(req.personId) && p.clientDeadline >= req.from && p.clientDeadline <= MSO.addDays(req.to, 2)); return { others: [...new Set(others)], deadlines: projects }; };
  E.approveLeave = async function (req, by, note) { const person = E.person(req.personId); if (person) await store.upsert('people', { id: person.id, leave: [...(person.leave || []), { type: req.type, from: req.from, to: req.to, requestId: req.id }] }); await store.upsert('leaveRequests', { id: req.id, status: 'approved', decidedBy: by, decidedAt: new Date().toISOString(), note: note || '' }); store.log(`Approved ${req.type.toLowerCase()} for ${person?.name || '—'}: ${fmt.date(req.from)}${req.to !== req.from ? ' → ' + fmt.date(req.to) : ''}`); };
  E.declineLeave = async function (req, by, note) { await store.upsert('leaveRequests', { id: req.id, status: 'declined', decidedBy: by, decidedAt: new Date().toISOString(), note: note || '' }); store.log(`Declined ${req.type.toLowerCase()} for ${E.person(req.personId)?.name || '—'}${note ? ': ' + note : ''}`); };
  E.cancelLeave = async function (req) { if (req.status === 'approved') { const person = E.person(req.personId); if (person) await store.upsert('people', { id: person.id, leave: (person.leave || []).filter(l => l.requestId !== req.id) }); } await store.upsert('leaveRequests', { id: req.id, status: 'cancelled' }); };
  // Incoming revenue by billing currency (native and in base), last n months of issued invoices.
  E.revenueByCurrency = (months = 12, fromKey) => { const from = fromKey || E.months(months)[0]; const map = {}; for (const i of store.list('invoices')) { if (['Draft', 'Cancelled'].includes(i.status) || E.monthKey(i.issueDate) < from) continue; const c = i.currency || E.base(); map[c] = map[c] || { currency: c, native: 0, base: 0, collectedBase: 0, count: 0 }; map[c].native += i.subtotal; map[c].base += E.invoiceSubBase(i); map[c].collectedBase += E.collectedBase(i); map[c].count++; } const out = Object.values(map).sort((a, b) => b.base - a.base); const tot = out.reduce((a, r) => a + r.base, 0); out.forEach(r => r.share = tot ? r.base / tot * 100 : 0); return out; };
  // Cost groups: Salaries · Third-party suppliers · Tax · G&A (overridable in settings.costGroups: {category: group}).
  E.COST_GROUPS = ['Salaries', 'Third-party suppliers', 'Tax', 'G&A'];
  E.costGroupOf = (category) => { const o = S().settings?.costGroups || {}; if (o[category]) return o[category]; if (/salar|payroll|wps/i.test(category)) return 'Salaries'; if (/freelanc|production|supplier|vendor|print|contractor|talent|media/i.test(category)) return 'Third-party suppliers'; if (/tax|vat|zakat|withholding/i.test(category)) return 'Tax'; return 'G&A'; };
  E.costGroups = (months = 12, fromKey) => { const from = fromKey || E.months(months)[0]; const out = {}; E.COST_GROUPS.forEach(g => out[g] = 0); let total = 0; for (const e of store.list('expenses')) { if (e.status === 'rejected' || e.date < from) continue; const v = E.fx(e.amount, e.currency, e.date); out[E.costGroupOf(e.category)] += v; total += v; } return { groups: E.COST_GROUPS.map(g => ({ group: g, value: out[g], share: total ? out[g] / total * 100 : 0 })), total }; };
  // Billing status: derived, never a checkbox. Projects: in_progress → ready_to_bill (approved/delivered, no invoice) → billed → collected. Retainers: one item per month.
  E.billing = function () {
    const items = []; const inv = store.list('invoices').filter(i => !['Cancelled'].includes(i.status)); const today = MSO.today(); const thisMonth = today.slice(0, 7);
    for (const p of store.list('projects')) { if (!p.contractedRevenue) continue; const b = E.brand(p.brandId); const cur = b?.currency || E.base(); const mine = inv.filter(i => i.projectId === p.id); const invoiced = mine.reduce((a, i) => a + i.subtotal, 0); const collected = mine.reduce((a, i) => a + (i.collected || 0), 0); const done = ['Approved', 'Delivered', 'Closed'].includes(p.stage);
      let state, since = null; if (invoiced >= p.contractedRevenue * 0.99) state = collected >= mine.reduce((a, i) => a + i.total, 0) - 0.01 ? 'collected' : 'billed'; else if (done) { state = 'ready_to_bill'; since = p.deliveredAt || p.clientDeadline; } else state = 'in_progress';
      items.push({ kind: 'project', id: p.id, label: p.code + ' · ' + p.name, brandId: p.brandId, currency: cur, value: p.contractedRevenue - invoiced, valueBase: E.fx(p.contractedRevenue - invoiced, cur, since || today), state, since, days: since ? Math.max(0, MSO.daysBetween(since, today)) : 0 }); }
    for (const b of store.list('brands')) { if (b.contractType !== 'retainer' || !b.retainerValue) continue; const start = (b.contractStart || today).slice(0, 7); const months = E.months(12).filter(m => m >= start && m <= thisMonth && (!b.contractEnd || m <= b.contractEnd.slice(0, 7)));
      for (const m of months) { const got = inv.filter(i => i.brandId === b.id && !i.projectId && E.monthKey(i.issueDate) === m); let state, since = null; if (got.length) state = got.every(i => E.effectiveStatus(i) === 'Paid') ? 'collected' : 'billed'; else if (m < thisMonth) { state = 'ready_to_bill'; const d = new Date(m + '-01T12:00:00'); d.setMonth(d.getMonth() + 1); d.setDate(0); since = d.toISOString().slice(0, 10); } else state = 'in_progress';
        items.push({ kind: 'retainer', id: b.id + ':' + m, brandId: b.id, label: b.name + ' · retainer ' + fmt.month(m), currency: b.currency, value: state === 'in_progress' || state === 'ready_to_bill' ? b.retainerValue : 0, valueBase: E.fx(b.retainerValue, b.currency, since || today), state, since, days: since ? Math.max(0, MSO.daysBetween(since, today)) : 0, month: m }); } }
    const ready = items.filter(x => x.state === 'ready_to_bill'); const unbilled = ready.reduce((a, x) => a + x.valueBase, 0); const oldest = ready.length ? Math.max(...ready.map(x => x.days)) : 0;
    return { items, ready: ready.sort((a, b) => b.days - a.days), unbilled, oldest, counts: { in_progress: items.filter(x => x.state === 'in_progress').length, ready_to_bill: ready.length, billed: items.filter(x => x.state === 'billed').length, collected: items.filter(x => x.state === 'collected').length } };
  };
  E.aging = () => { const b = { current: 0, d30: 0, d60: 0, d90: 0, d90p: 0 }; const rows = []; for (const i of store.list('invoices')) { const out = E.outstandingBase(i); if (out <= 0) continue; const age = MSO.daysBetween(i.dueDate, MSO.today()); const k = age <= 0 ? 'current' : age <= 30 ? 'd30' : age <= 60 ? 'd60' : age <= 90 ? 'd90' : 'd90p'; b[k] += out; rows.push({ invoice: i, age, bucket: k, outstanding: out }); } return { buckets: b, rows: rows.sort((a, b) => b.age - a.age) }; };
  E.clientPaymentStats = (brandId) => { const paid = store.list('invoices').filter(i => i.brandId === brandId && (i.payments || []).length); const delays = paid.map(i => MSO.daysBetween(i.dueDate, i.payments[i.payments.length - 1].date)); const avg = delays.length ? delays.reduce((a, b) => a + b, 0) / delays.length : 0; const onTime = delays.length ? delays.filter(d => d <= 3).length / delays.length : 0.7; return { avgDelay: avg, onTime, count: delays.length }; };
  E.avgCollectionPeriod = () => { const rows = store.list('invoices').filter(i => (i.payments || []).length); if (!rows.length) return 0; return rows.reduce((a, i) => a + MSO.daysBetween(i.issueDate, i.payments[i.payments.length - 1].date), 0) / rows.length; };
  E.cashPosition = () => { const accounts = S().settings?.bankAccounts || []; let total = 0; for (const a of accounts) { const tx = store.list('transactions').filter(t => t.accountId === a.id && t.verified && !t.duplicateOf); const bal = (a.opening || 0) + tx.reduce((s, t) => s + (t.type === 'credit' ? t.amount : -t.amount), 0); total += E.fx(bal, a.currency); } return total; };
  E.accountBalances = () => (S().settings?.bankAccounts || []).map(a => { const tx = store.list('transactions').filter(t => t.accountId === a.id && !t.duplicateOf); const verified = (a.opening || 0) + tx.filter(t => t.verified).reduce((s, t) => s + (t.type === 'credit' ? t.amount : -t.amount), 0); const pending = tx.filter(t => !t.verified).reduce((s, t) => s + (t.type === 'credit' ? t.amount : -t.amount), 0); return { account: a, verified, pending, inBase: E.fx(verified, a.currency) }; });
  E.cashForecast = function (days) {
    const today = MSO.today(), end = MSO.addDays(today, days); const opening = E.cashPosition();
    let inflow = 0; const inflows = [];
    for (const i of store.list('invoices')) { const out = E.outstandingBase(i); if (out <= 0) continue; const stats = E.clientPaymentStats(i.brandId); const expected = MSO.addDays(i.dueDate, Math.round(Math.max(0, stats.avgDelay))); const prob = i.dueDate < today ? 0.5 : Math.max(0.6, stats.onTime); if (expected <= end) { inflow += out * prob; inflows.push({ invoice: i, expected, amount: out, prob }); } }
    // Upcoming retainer invoices not yet issued within the window
    for (const b of store.list('brands')) { if (b.contractType !== 'retainer') continue; const nextIssue = MSO.today().slice(0, 7) + '-02'; const nextDue = MSO.addDays(nextIssue, S().settings?.studio?.paymentTerms || 30); if (nextDue > today && nextDue <= end && !store.list('invoices').some(i => i.brandId === b.brandId && E.monthKey(i.issueDate) === E.monthKey(nextIssue))) { inflow += E.fx(b.retainerValue * 1.15, b.currency) * 0.6; } }
    let outflow = 0; const outflows = [];
    const recurring = {}; for (const e of store.list('expenses')) { if (!e.recurring) continue; recurring[e.vendor + e.category] = e; }
    const monthsAhead = Math.ceil(days / 30);
    for (const e of Object.values(recurring)) { for (let m = 1; m <= monthsAhead; m++) { const amt = E.fx(e.amount, e.currency); outflow += amt; outflows.push({ label: e.vendor || e.category, amount: amt, when: m }); } }
    for (const e of store.list('expenses')) if (e.status === 'pending') { outflow += E.fx(e.amount, e.currency); outflows.push({ label: e.vendor || e.category, amount: E.fx(e.amount, e.currency), when: 0 }); }
    for (const t of store.list('transactions')) if (!t.verified && !t.duplicateOf && t.type === 'debit') { outflow += E.fx(t.amount, t.currency, t.date); }
    return { opening, inflow, outflow, closing: opening + inflow - outflow, inflows, outflows };
  };
  // Transaction matching: suggest invoices by amount (±1%), currency and counterparty tokens.
  E.matchInvoice = function (tx) {
    const cands = store.list('invoices').filter(i => E.outstandingBase(i) > 0 && i.currency === (tx.currency || E.base()));
    const scored = cands.map(i => { let s = 0; const out = i.total - (i.collected || 0); if (Math.abs(out - tx.amount) / Math.max(1, out) < 0.01) s += 60; else if (Math.abs(i.total * 0.5 - tx.amount) / i.total < 0.01) s += 35; const client = (E.brand(i.brandId)?.client || '').toUpperCase(); const cp = (tx.counterparty || '').toUpperCase(); if (cp && client && client.split(' ').some(w => w.length > 3 && cp.includes(w))) s += 30; if (tx.ref && (i.notes || '').includes(tx.ref)) s += 20; const age = Math.abs(MSO.daysBetween(i.dueDate, tx.date)); s += Math.max(0, 10 - age / 10); return { invoice: i, score: s }; }).filter(x => x.score >= 30).sort((a, b) => b.score - a.score);
    return scored.slice(0, 3);
  };
  E.bestMatch = tx => (E.matchInvoice(tx) || [])[0] || null;
  E.suggestCategory = (tx) => { const cp = (tx.counterparty || '').toUpperCase(); const map = [['ADOBE|FIGMA|GOOGLE|NOTION|SLACK|CANVA', 'Software subscriptions'], ['PAYROLL|WPS|SALARY', 'Salaries'], ['RENT|BUSINESS CENTER', 'Office expenses'], ['BANK|FEES|CHARGE', 'Bank charges'], ['ZATCA|VAT|TAX', 'Taxes'], ['SOUND|STUDIO|PRINT|DRONE|FILM', 'Production expenses']]; for (const [re, cat] of map) if (new RegExp(re).test(cp)) return cat; return tx.type === 'debit' ? 'Other operating expenses' : ''; };

  // Alerts: the management attention panel.
  // Action plan: a ranked, owned to-do list for the week, derived from alerts, queues and set-up gaps. Never a free-text log.
  E.actionPlan = function (role) {
    const items = []; const today = MSO.today(); const add = (o) => items.push(Object.assign({ id: o.type + ':' + (o.key || o.title) }, o));
    const owner = (r) => { const p = store.list('people').find(x => x.role === r); return p ? p.id : r; };
    const money = ['ceo', 'accountant'].includes(role);
    // 1. set-up gaps for a young workspace
    if (!store.list('people').filter(p => p.role !== 'ceo').length) add({ type: 'setup', key: 'team', pri: 1, title: 'Add the team', why: 'Capacity, assignments and the designer workspace all start from people records.', action: 'Settings → Team & roles, or let colleagues sign up and approve them here.', owner: owner('ceo'), due: today, link: '#settings' });
    if (!store.list('brands').length) add({ type: 'setup', key: 'brands', pri: 1, title: 'Add the first client brands', why: 'Projects, invoices and revenue by market hang off a brand.', action: 'Brands & Markets → New brand.', owner: owner('pm'), due: today, link: '#brands' });
    if (store.list('brands').length && !store.list('projects').length) add({ type: 'setup', key: 'projects', pri: 1, title: 'Create the first projects', why: 'Deadline risk, workload and ready-to-bill need live projects.', action: 'Project Pipeline → New project.', owner: owner('pm'), due: today, link: '#pipeline' });
    if (money && !(S().settings?.bankAccounts || []).length) add({ type: 'setup', key: 'bank', pri: 2, title: 'Add the bank accounts and opening balances', why: 'Verified cash and the 30/60/90-day projection are empty until then.', action: 'Settings → Finance → Bank accounts.', owner: owner('accountant'), due: today, link: '#settings' });
    if (money && store.list('invoices').length === 0 && store.list('projects').length) add({ type: 'setup', key: 'invoices', pri: 2, title: 'Record issued invoices', why: 'Receivables, collections and revenue by currency come from the invoice register.', action: 'Finance → Invoices → New invoice.', owner: owner('accountant'), due: today, link: '#finance-invoices' });
    // 2. queues
    const lr = store.list('leaveRequests').filter(x => x.status === 'pending'); if (lr.length && ['ceo', 'pm'].includes(role)) add({ type: 'queue', key: 'leave', pri: 2, title: `Decide ${lr.length} leave request${lr.length > 1 ? 's' : ''}`, why: lr.map(x => (E.person(x.personId)?.name.split(' ')[0] || '—') + ' ' + fmt.date(x.from)).join(', ') + '.', action: 'Approve or decline from the card above; capacity updates at once.', owner: owner('pm'), due: today, link: '#resources' });
    const ext = store.list('extensionRequests').filter(x => x.status === 'pending'); if (ext.length && ['ceo', 'pm'].includes(role)) add({ type: 'queue', key: 'ext', pri: 2, title: `Answer ${ext.length} deadline extension request${ext.length > 1 ? 's' : ''}`, why: ext.map(x => E.project(x.projectId)?.code).filter(Boolean).join(', ') + '.', action: 'Open the project and approve or decline.', owner: owner('pm'), due: today, link: '#pipeline/' + ext[0].projectId });
    const rev = store.list('submissions').filter(x => x.status === 'internal_review'); if (rev.length && ['ceo', 'pm'].includes(role)) add({ type: 'queue', key: 'review', pri: 3, title: `Review ${rev.length} design${rev.length > 1 ? 's' : ''} waiting internally`, why: 'Internal review is the single-threaded step before the client sees anything.', action: 'Creative Review → Internal review.', owner: owner('pm'), due: today, link: '#review' });
    if (money) { const pend = store.list('expenses').filter(e => e.status === 'pending'); if (pend.length) add({ type: 'queue', key: 'exp', pri: 3, title: `Approve ${pend.length} expense${pend.length > 1 ? 's' : ''}`, why: fmt.money(pend.reduce((a, e) => a + E.fx(e.amount, e.currency, e.date), 0), null, { compact: true }) + ' waiting.', action: 'Finance → Expenses → Pending approval.', owner: owner('accountant'), due: today, link: '#finance-expenses' });
      const unv = store.list('transactions').filter(x => !x.verified && !x.duplicateOf); if (unv.length) add({ type: 'queue', key: 'tx', pri: 3, title: `Verify ${unv.length} bank movement${unv.length > 1 ? 's' : ''}`, why: 'Unverified movements do not count toward cash.', action: 'Finance → Transactions → Needs verification.', owner: owner('accountant'), due: today, link: '#finance-transactions' }); }
    // 3. alerts become actions
    const sevPri = { critical: 1, high: 2, medium: 3, low: 4 }; const dueFor = a => a.sev === 'critical' ? today : a.sev === 'high' ? MSO.addDays(today, 2) : MSO.addDays(today, 7);
    for (const a of E.alerts()) { if (!money && ['overdue', 'cash', 'profit', 'budget', 'renewal', 'billing'].includes(a.type)) continue; if (a.type === 'leave') continue; const pid = a.link.startsWith('#pipeline/') ? a.link.split('/')[1] : null; const proj = pid ? E.project(pid) : null; const own = a.type === 'overdue' || a.type === 'billing' || a.type === 'cash' ? owner('accountant') : a.type === 'renewal' || a.type === 'profit' ? owner('ceo') : (proj ? proj.pmId : owner('pm')); add({ type: a.type, key: a.title, pri: sevPri[a.sev] || 4, title: a.title, why: a.why, action: 'Do: ' + a.action, owner: own, due: dueFor(a), link: a.link, sev: a.sev }); }
    // 4. cadence
    const dow = new Date(today + 'T12:00:00').getDay(); if (money && new Date(today + 'T12:00:00').getDate() >= 25) { const bill = E.billing(); const m = today.slice(0, 7); const due = bill.items.filter(x => x.kind === 'retainer' && x.month === m && x.state !== 'billed' && x.state !== 'collected'); if (due.length) add({ type: 'cadence', key: 'retainers', pri: 2, title: `Issue ${due.length} retainer invoice${due.length > 1 ? 's' : ''} for ${fmt.month(m)}`, why: due.map(x => E.brand(x.brandId)?.name).join(', ') + '.', action: 'Finance → Invoices; the Overview ready-to-bill list pre-fills each one.', owner: owner('accountant'), due: MSO.addDays(today, 3), link: '#finance-invoices' }); }
    if (dow === 0 || dow === 1) add({ type: 'cadence', key: 'weekly', pri: 4, title: 'Run the weekly capacity check', why: 'Start of the week: confirm nobody is above 100% before new briefs are accepted.', action: 'Resource Planning → heatmap and bottlenecks.', owner: owner('pm'), due: today, link: '#resources' });
    // dedupe and rank
    const seen = new Set(); const out = items.filter(x => !seen.has(x.id) && seen.add(x.id)).sort((a, b) => a.pri - b.pri || a.due.localeCompare(b.due));
    return out;
  };
  E.alerts = function () {
    const out = []; const push = (sev, type, title, why, action, link) => out.push({ sev, type, title, why, action, link });
    for (const r of E.amendByBrand()) { if (r.tasks >= 6 && r.ratio >= 35) push('medium', 'amend', `${E.brand(r.brandId)?.name}: ${fmt.pct(r.ratio)} of work is amends`, `${r.amendTasks} of ${r.tasks} tasks are amends, ${fmt.pct(r.clientShare)} requested by the client.`, 'Tighten the brief and sign-off steps; price revision rounds beyond the second.', '#brands/' + r.brandId); }
    const projects = E.projectsComputed();
    for (const p of projects) { if (!E.isOpen(p)) continue; const r = p.c.risk; const b = E.brand(p.brandId);
      if (['high', 'critical'].includes(r.level)) push(r.level === 'critical' ? 'critical' : 'high', 'deadline', `${p.name} · ${b?.name} likely to miss its deadline`, r.reasons.join('. ') + '.', p.c.needPerDay > p.c.dailyCapacity ? 'Add a designer or move the client deadline; ' + fmt.num(p.c.remainingHours) + ' h remain.' : 'Review scope with ' + (E.person(p.pmId)?.name || 'the PM') + ' today.', '#pipeline/' + p.id);
      if (p.c.actual > (p.estimatedHours || 0) * 1.1 && (p.progress || 0) < 100) push('medium', 'hours', `${p.name} is over its hour estimate`, `${fmt.num(p.c.actual)} h logged vs ${fmt.num(p.estimatedHours)} h estimated at ${p.progress}% progress.`, 'Re-estimate remaining work and agree a change order if scope grew.', '#pipeline/' + p.id);
      if (p.c.cost > (p.budget || Infinity)) push('medium', 'budget', `${p.name} exceeds its production budget`, `${fmt.money(p.c.cost)} spent vs ${fmt.money(p.budget)} allocated.`, 'Freeze non-essential production spend; check freelancer invoices.', '#pipeline/' + p.id);
      if (p.c.awaiting > 5) push('medium', 'feedback', `${b?.name} has not responded on ${p.name}`, `Sent for client review ${p.c.awaiting} days ago.`, 'Account owner to call the client; propose a review slot.', '#review');
      if (p.c.margin != null && p.c.margin < 20 && p.c.revenue > 0 && (p.progress || 0) >= 40) push('medium', 'profit', `${p.name} margin down to ${fmt.pct(p.c.margin)}`, `Cost ${fmt.money(p.c.cost)} against ${fmt.money(p.c.revenue)} contracted.`, 'Cap further hours; bill extra rounds as revisions.', '#pipeline/' + p.id);
    }
    const aging = E.aging();
    const byBrand = {}; for (const r of aging.rows) if (r.age > 0) { byBrand[r.invoice.brandId] = byBrand[r.invoice.brandId] || { amt: 0, max: 0, n: 0 }; byBrand[r.invoice.brandId].amt += r.outstanding; byBrand[r.invoice.brandId].max = Math.max(byBrand[r.invoice.brandId].max, r.age); byBrand[r.invoice.brandId].n++; }
    for (const [bid, v] of Object.entries(byBrand)) push(v.max > 30 ? 'high' : 'medium', 'overdue', `${E.brand(bid)?.name} has ${v.n} overdue invoice${v.n > 1 ? 's' : ''}`, `${fmt.money(v.amt)} outstanding, oldest ${v.max} days past due.`, 'Send a payment reminder from Finance; pause new work if beyond 45 days.', '#finance/receivables');
    const cap = E.teamCapacity(MSO.weekStart());
    for (const c of cap) { if (c.available === 0) continue; if (c.load > 115) push('high', 'overload', `${c.person.name} is overallocated this week`, `${fmt.num(c.allocated)} h planned against ${fmt.num(c.available)} h available (${fmt.pct(c.load)}).`, 'Rebalance one project to a lighter designer or move an internal deadline.', '#resources'); else if (c.load < 40 && c.person.role === 'designer') push('low', 'underused', `${c.person.name} has spare capacity`, `Only ${fmt.pct(c.load)} of the week is planned.`, 'Good candidate for the next incoming brief or for pitch work.', '#resources'); }
    const fc = E.cashForecast(60); if (fc.closing < 0) push('critical', 'cash', 'Projected cash shortfall within 60 days', `Opening ${fmt.money(fc.opening)}, expected in ${fmt.money(fc.inflow)}, out ${fmt.money(fc.outflow)}.`, 'Chase overdue receivables first; delay discretionary spend.', '#finance/cashflow'); else if (fc.closing < fc.outflow * 0.5) push('medium', 'cash', 'Cash cover is thin over the next 60 days', `Projected closing balance ${fmt.money(fc.closing)} covers under half of the outflows.`, 'Issue January retainer invoices early.', '#finance/cashflow');
    for (const b of store.list('brands')) { const d = MSO.daysBetween(MSO.today(), b.renewalDate); if (d >= -7 && d <= 45) push(d <= 14 ? 'high' : 'medium', 'renewal', `${b.name} contract ${d < 0 ? 'expired ' + (-d) + ' d ago' : 'renews in ' + d + ' d'}`, `${b.contractType === 'retainer' ? fmt.money(b.retainerValue, b.currency) + '/month' : 'Project contract'}, ends ${fmt.dateLong(b.contractEnd)}.`, 'Prepare the renewal proposal with delivered-vs-contracted scope.', '#brands/' + b.id); }
    const lr = store.list('leaveRequests').filter(x => x.status === 'pending'); if (lr.length) push('medium', 'leave', `${lr.length} leave request${lr.length > 1 ? 's' : ''} waiting for a decision`, lr.slice(0, 3).map(x => `${E.person(x.personId)?.name.split(' ')[0] || '—'} ${fmt.date(x.from)}`).join(', ') + '.', 'Approve or decline from the Overview or Resource Planning; capacity updates immediately.', '#resources');
    const bill = E.billing(); if (bill.ready.length) push(bill.oldest > 14 ? 'high' : 'medium', 'billing', `${fmt.money(bill.unbilled, null, { compact: true })} of delivered work is not yet invoiced`, bill.ready.slice(0, 3).map(x => `${x.label} (${x.days} d)`).join(', ') + '.', 'Issue the invoices from Finance → Invoices; the money is earned and the clock on payment terms has not started.', '#finance/invoices');
    const ms = E.monthlySeries(6); const last = ms.slice(-3); if (last.length === 3 && last[2].profit < last[1].profit && last[1].profit < last[0].profit) push('medium', 'profit', 'Profit has declined three months in a row', last.map(m => fmt.month(m.month) + ' ' + fmt.money(m.profit, null, { compact: true })).join(' → '), 'Review retainer pricing and overhead growth in BI.', '#bi');
    const order = { critical: 0, high: 1, medium: 2, low: 3 };
    return out.sort((a, b) => order[a.sev] - order[b.sev]);
  };
  E.brandScope = (brand, month) => { const m = month || MSO.today().slice(0, 7); const committed = (brand.monthlyCommitments || []).reduce((a, c) => a + c.qty, 0); const ps = store.list('projects').filter(p => p.brandId === brand.id && p.recurring && (p.clientDeadline || '').slice(0, 7) === m); const delivered = ps.reduce((a, p) => a + (E.tasksFor(p.id).filter(tk => tk.status === 'done' && tk.type === 'New').length || (p.deliverables || []).filter(d => d.done).length), 0); return { committed, delivered }; };

  /* ---------- Charts (inline SVG, theme-token coloured) ---------- */
  const C = MSO.charts = {};
  const SER = ['var(--s1)', 'var(--s2)', 'var(--s3)'];
  C.series = SER;
  function niceMax(v) { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v / p; const m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10; return m * p; }
  C.tooltip = function (svgWrap) { let tip = svgWrap.querySelector('.ctip'); if (!tip) { tip = MSO.h('div', { class: 'ctip', role: 'status' }); svgWrap.append(tip); } return { show(x, y, html) { tip.innerHTML = html; tip.style.opacity = 1; const r = svgWrap.getBoundingClientRect(); tip.style.left = Math.min(r.width - 10, Math.max(10, x)) + 'px'; tip.style.top = y + 'px'; }, hide() { tip.style.opacity = 0; } }; };
  // Grouped/single bars with optional line overlay. data: [{label, values:[..]}], names:[..]
  C.bars = function (opts) {
    const { data, names = [], height = 220, fmtV = v => fmt.money(v, null, { compact: true }), stacked = false, line } = opts;
    const W = 720, H = height, padL = 54, padR = 12, padT = 14, padB = 30; const n = data.length; const series = names.length || 1;
    const maxV = niceMax(Math.max(...data.map(d => stacked ? d.values.reduce((a, b) => a + Math.max(0, b), 0) : Math.max(...d.values)), line ? Math.max(...line) : 0));
    const minV = Math.min(0, ...data.flatMap(d => d.values), ...(line || [0]));
    const y = v => padT + (H - padT - padB) * (1 - (v - minV) / (maxV - minV || 1));
    const bw = (W - padL - padR) / n; const inner = Math.min(bw * 0.72, 56); const sw = stacked ? inner : inner / series;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${esc(opts.label || 'chart')}">`;
    for (let i = 0; i <= 4; i++) { const v = minV + (maxV - minV) * i / 4; s += `<line x1="${padL}" x2="${W - padR}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${padL - 8}" y="${y(v) + 4}" text-anchor="end" class="ax">${esc(fmtV(v))}</text>`; }
    data.forEach((d, i) => { const x0 = padL + bw * i + (bw - inner) / 2; let acc = 0; d.values.forEach((v, k) => { const col = SER[k % 3]; if (stacked) { const y1 = y(acc + Math.max(0, v)), y2 = y(acc); s += `<rect x="${x0}" y="${y1 + 1}" width="${sw}" height="${Math.max(0, y2 - y1 - 2)}" rx="3" fill="${col}"><title>${esc(d.label)} · ${esc(names[k] || '')} ${esc(fmtV(v))}</title></rect>`; acc += Math.max(0, v); } else { const top = y(Math.max(0, v)), base = y(Math.min(0, v)); s += `<rect x="${x0 + sw * k}" y="${top}" width="${Math.max(2, sw - 3)}" height="${Math.max(0, base - top)}" rx="3" fill="${col}"><title>${esc(d.label)} · ${esc(names[k] || '')} ${esc(fmtV(v))}</title></rect>`; } }); if (n <= 14 || i % 2 === 0) s += `<text x="${x0 + inner / 2}" y="${H - 10}" text-anchor="middle" class="ax">${esc(d.label)}</text>`; });
    if (line) { const pts = line.map((v, i) => `${padL + bw * i + bw / 2},${y(v)}`); s += `<polyline points="${pts.join(' ')}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>`; line.forEach((v, i) => { s += `<circle cx="${padL + bw * i + bw / 2}" cy="${y(v)}" r="3.5" fill="var(--surface)" stroke="var(--ink)" stroke-width="2"><title>${esc(data[i].label)} · ${esc(names[series] || 'line')} ${esc(fmtV(v))}</title></circle>`; }); }
    s += '</svg>';
    const legendNames = line ? names : names.slice(0, series);
    const legend = legendNames.length > 1 ? `<div class="legend">${legendNames.map((nm, k) => `<span><i class="sw" style="background:${k < series ? SER[k % 3] : 'var(--ink)'}"></i>${esc(nm)}</span>`).join('')}</div>` : '';
    return `<div class="chartwrap">${s}${legend}</div>`;
  };
  // Smooth area/line chart for anything over time. series: [{name, values, color, dashed}], labels. No gridlines; baseline, three quiet y labels, direct end labels, crosshair tooltip.
  C.smoothPath = function (pts) { // monotone cubic: no overshoot between points
    const n = pts.length; if (n < 2) return pts.length ? `M${pts[0][0]},${pts[0][1]}` : '';
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); const d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / ((xs[i + 1] - xs[i]) || 1));
    m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; } else { const a = m[i] / d[i], b = m[i + 1] / d[i]; const h = Math.hypot(a, b); if (h > 3) { m[i] = 3 * a / h * d[i]; m[i + 1] = 3 * b / h * d[i]; } } }
    let path = `M${xs[0]},${ys[0]}`; for (let i = 0; i < n - 1; i++) { const dx = (xs[i + 1] - xs[i]) / 3; path += ` C${xs[i] + dx},${ys[i] + m[i] * dx} ${xs[i + 1] - dx},${ys[i + 1] - m[i + 1] * dx} ${xs[i + 1]},${ys[i + 1]}`; } return path;
  };
  let chartSeq = 0;
  C.lines = function (opts) {
    const { labels, series, height = 220, fmtV = v => fmt.money(v, null, { compact: true }), area = true } = opts;
    const W = 720, H = height, padL = 56, padR = 96, padT = 18, padB = 28; const n = labels.length; const id = 'ch' + (++chartSeq);
    const all = series.flatMap(sr => sr.values); const empty = !all.some(v => v); const maxV = empty ? 1 : niceMax(Math.max(...all, 0) * 1.08); const minV = Math.min(0, ...all);
    const x = i => padL + (W - padL - padR) * (n > 1 ? i / (n - 1) : 0.5); const y = v => padT + (H - padT - padB) * (1 - (v - minV) / (maxV - minV || 1));
    let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="chart smooth" role="img" aria-label="${esc(opts.label || 'chart')}"><defs>`;
    series.forEach((sr, k) => { const col = sr.color || SER[k % 3]; s += `<linearGradient id="${id}g${k}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".28"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient>`; });
    s += '</defs>';
    const lbls = []; const px = v => (v / W * 100).toFixed(2) + '%', py = v => (v / H * 100).toFixed(2) + '%';
    // quiet y labels (no lines) and a baseline
    if (!empty) { const seen = new Set(); [0, 0.5, 1].forEach(t => { const v = minV + (maxV - minV) * t; const txt = fmtV(v); if (seen.has(txt)) return; seen.add(txt); lbls.push(`<span class="lbl y" style="left:${px(padL - 8)};top:${py(y(v))}">${esc(txt)}</span>`); }); }
    else lbls.push(`<span class="lbl y" style="left:${px(padL - 8)};top:${py(y(0))}">${esc(fmtV(0))}</span><div class="chart-empty">${esc(opts.emptyText || 'No data in this period yet')}</div>`);
    s += `<line x1="${padL}" x2="${W - padR}" y1="${y(0)}" y2="${y(0)}" class="baseline" vector-effect="non-scaling-stroke"/>`;
    series.forEach((sr, k) => { const col = sr.color || SER[k % 3]; const pts = sr.values.map((v, i) => [x(i), y(v)]); const path = C.smoothPath(pts);
      if (area && k === 0) s += `<path d="${path} L${x(n - 1)},${y(Math.max(0, minV))} L${x(0)},${y(Math.max(0, minV))}Z" fill="url(#${id}g${k})"/>`;
      s += `<path d="${path}" fill="none" stroke="${col}" stroke-width="2.25" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"${sr.dashed ? ' stroke-dasharray="6 5"' : ''}/>`;
      const last = pts[pts.length - 1]; if (!empty) lbls.push(`<span class="dot" style="left:${px(last[0])};top:${py(last[1])};background:${col}"></span>`); });
    // direct end labels, nudged apart
    const ends = series.map((sr, k) => ({ k, yv: y(sr.values[sr.values.length - 1]), name: sr.short || (series.length > 1 ? sr.name.replace(/\s*\([^)]*\)\s*/g, '').trim() : sr.name), col: sr.color || SER[k % 3] })).sort((a, b) => a.yv - b.yv);
    for (let i = 1; i < ends.length; i++) if (ends[i].yv - ends[i - 1].yv < 14) ends[i].yv = ends[i - 1].yv + 14;
    if (!empty) ends.forEach(e => { lbls.push(`<span class="lbl end" style="left:${px(W - padR + 10)};top:${py(e.yv)};color:${e.col}">${esc(e.name)}</span>`); });
    { const minGap = 78; const step = Math.max(1, Math.ceil(minGap / ((W - padL - padR) / Math.max(1, n - 1)))); const show = new Set(); for (let i = n - 1; i >= 0; i -= step) show.add(i); if (n > 1 && !show.has(0) && x(Math.min(...show)) - x(0) >= minGap * 0.8) show.add(0);
      labels.forEach((l, i) => { if (show.has(i)) lbls.push(`<span class="lbl x ${i === 0 ? 'first' : i === n - 1 ? 'last' : ''}" style="left:${px(x(i))};top:${py(H - 4)}">${esc(l)}</span>`); }); }
    // crosshair + hover markers
    lbls.push(`<div class="xh" style="opacity:0"><i class="xline" style="top:${py(padT)};height:${((H - padT - padB) / H * 100).toFixed(2)}%"></i>${series.map((sr, k) => `<i class="xm" data-k="${k}" style="border-color:${sr.color || SER[k % 3]}"></i>`).join('')}</div>`);
    s += `<rect class="hit" x="${padL}" y="0" width="${W - padL - padR}" height="${H}" fill="transparent"/>`;
    s += '</svg>';
    const data = { labels, series: series.map((sr, k) => ({ name: sr.name, values: sr.values, color: sr.color || SER[k % 3] })), geom: { padL, padR, W, H, padT, padB, maxV, minV } };
    const legend = series.length > 1 ? `<div class="legend">${series.map((sr, k) => `<span><i class="sw" style="background:${sr.color || SER[k % 3]}"></i>${esc(sr.name)}</span>`).join('')}</div>` : '';
    return `<div class="chartwrap interactive" data-chart='${esc(JSON.stringify(data)).replace(/'/g, '&#39;')}' data-fmt="${opts.fmtKind || (fmtV === undefined ? 'money' : '')}"><div class="plot" style="--h:${H}px">${s}${lbls.join('')}</div>${legend}</div>`;
  };
  // Hover behaviour for every interactive chart on the page (event delegation; charts are plain HTML strings).
  document.addEventListener('mousemove', e => {
    const wrap = e.target.closest && e.target.closest('.chartwrap.interactive'); document.querySelectorAll('.chartwrap.interactive.hover').forEach(w => { if (w !== wrap) { w.classList.remove('hover'); const g = w.querySelector('.xh'); if (g) g.style.opacity = 0; const t = w.querySelector('.ctip'); if (t) t.style.opacity = 0; } });
    if (!wrap) return; let data; try { data = JSON.parse(wrap.dataset.chart); } catch (err) { return; }
    const svg = wrap.querySelector('svg'); const r = svg.getBoundingClientRect(); const plot = wrap.querySelector('.plot'); const { padL, padR, W, H, padT, padB, maxV, minV } = data.geom; const n = data.labels.length;
    const px = (e.clientX - r.left) / r.width * W; if (px < padL - 10 || px > W - padR + 10) return;
    const i = Math.max(0, Math.min(n - 1, Math.round((px - padL) / ((W - padL - padR) / Math.max(1, n - 1)))));
    const x = padL + (W - padL - padR) * (n > 1 ? i / (n - 1) : 0.5); const y = v => padT + (H - padT - padB) * (1 - (v - minV) / (maxV - minV || 1));
    wrap.classList.add('hover'); const g = wrap.querySelector('.xh'); g.style.opacity = 1; g.querySelector('.xline').style.left = (x / W * 100) + '%';
    g.querySelectorAll('.xm').forEach(c => { const k = +c.dataset.k; c.style.left = (x / W * 100) + '%'; c.style.top = (y(data.series[k].values[i]) / H * 100) + '%'; });
    const fmtKind = wrap.dataset.fmt; const fv = v => fmtKind === 'hours' ? fmt.num(v, 1) + ' h' : fmtKind === 'num' ? fmt.num(v) : fmt.money(v, null, { compact: true });
    const tip = C.tooltip(plot || wrap); tip.show(x / W * r.width, 8, `<b>${esc(data.labels[i])}</b>${data.series.map(sr => `<div><i class="sw" style="background:${sr.color}"></i>${esc(sr.name)} <b>${esc(fv(sr.values[i]))}</b></div>`).join('')}`);
  });
  document.addEventListener('mouseleave', e => { if (e.target && e.target.classList && e.target.classList.contains('chartwrap')) { e.target.classList.remove('hover'); const g = e.target.querySelector('.xh'); if (g) g.style.opacity = 0; const t = e.target.querySelector('.ctip'); if (t) t.style.opacity = 0; } }, true);
  // Horizontal ranked bars: rows [{label, value, sub, color, pct}]
  C.hbars = function (rows, opts = {}) {
    const max = opts.max || Math.max(...rows.map(r => Math.abs(r.value)), 1); const f = opts.fmtV || (v => fmt.money(v, null, { compact: true }));
    return `<div class="hbars">${rows.map((r, i) => `<div class="hrow"${r.href ? ` data-href="${esc(r.href)}"` : ''}><div class="hl" title="${esc(r.label)}">${esc(r.label)}</div><div class="ht">${r.cap != null ? `<span class="hcap" style="width:${Math.min(100, r.cap / max * 100)}%"></span>` : ''}<span class="hb${r.over ? ' over' : ''}" style="width:${Math.min(100, Math.abs(r.value) / max * 100)}%;background:${r.color || 'var(--s1)'}"></span></div><div class="hv"><b>${esc(f(r.value))}</b>${r.sub ? `<span class="sub">${esc(r.sub)}</span>` : ''}</div></div>`).join('')}</div>`;
  };
  C.spark = function (values, opts = {}) { const W = 120, H = 32; const max = Math.max(...values, 1), min = Math.min(...values, 0); const x = i => (W / Math.max(1, values.length - 1)) * i; const y = v => H - 3 - (H - 6) * (v - min) / (max - min || 1); const pts = values.map((v, i) => [x(i), y(v)]); const d = C.smoothPath(pts); return `<svg viewBox="0 0 ${W} ${H}" class="spark" preserveAspectRatio="none"><path d="${d} L${W},${H} L0,${H}Z" fill="currentColor" opacity=".12"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`; };
  // Segmented part-to-whole bar
  C.segments = function (parts) { const total = parts.reduce((a, p) => a + p.value, 0) || 1; return `<div class="segbar">${parts.map((p, i) => `<span style="width:${p.value / total * 100}%;background:${p.color || SER[i % 3]}" title="${esc(p.label)} ${esc(fmt.pct(p.value / total * 100))}"></span>`).join('')}</div><div class="legend">${parts.map((p, i) => `<span><i class="sw" style="background:${p.color || SER[i % 3]}"></i>${esc(p.label)} <b>${esc(fmt.pct(p.value / total * 100))}</b></span>`).join('')}</div>`; };
  // Heat cell class for 0..1+ ratio (sequential, one hue)
  C.heat = (ratio) => ratio == null ? 'hm0' : ratio > 1.1 ? 'hm-over' : ratio > 0.85 ? 'hm4' : ratio > 0.6 ? 'hm3' : ratio > 0.3 ? 'hm2' : ratio > 0 ? 'hm1' : 'hm0';

  /* ---------- Permissions ---------- */
  const PERMS = {
    ceo: ['overview', 'pipeline', 'workspace', 'review', 'brands', 'resources', 'calendar', 'finance', 'bi', 'integrations', 'settings', 'leave'],
    pm: ['overview', 'pipeline', 'workspace', 'review', 'brands', 'resources', 'calendar', 'integrations', 'settings', 'leave'],
    accountant: ['overview', 'brands', 'calendar', 'finance', 'bi', 'integrations', 'settings', 'leave'],
    designer: ['workspace', 'pipeline', 'review', 'brands', 'resources', 'calendar', 'settings', 'leave'],
    freelancer: ['workspace', 'pipeline', 'review', 'calendar', 'settings', 'leave']
  };
  MSO.can = (module, role) => (PERMS[role || store.state.session?.role] || []).includes(module);
  MSO.canSeeMoney = (role) => ['ceo', 'accountant'].includes(role || store.state.session?.role);
  MSO.canSeeProjectMoney = (role) => ['ceo', 'accountant', 'pm'].includes(role || store.state.session?.role);
  MSO.PERMS = PERMS;
  // External creatives (designers, freelancers) only ever see what they are assigned to.
  MSO.isExternal = (role) => ['designer', 'freelancer'].includes(role || store.state.session?.role);
  MSO.isCreative = (role) => ['designer', 'freelancer'].includes(role);
})();
