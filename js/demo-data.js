/* Mutlaq Studio Absolute Wizard — demo workspace.
   Deterministic sample data so the app opens in a realistic state before a studio
   connects its own records. Every figure here is illustrative and is labelled
   "Demo data" in the interface. Nothing in this file is a real client, invoice or person. */
(function () {
  'use strict';
  // Small seeded PRNG (mulberry32) so the demo is identical on every load.
  let seed = 20261224;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = a => a[Math.floor(rnd() * a.length)];
  const between = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const TODAY = new Date('2026-12-24T09:00:00');
  const iso = d => d.toISOString().slice(0, 10);
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const day = n => iso(addDays(TODAY, n));

  const settings = {
    id: 'studio',
    studio: {
      name: 'Mutlaq Creative Studio', nameAr: 'استوديو مطلق الإبداعي',
      legalName: 'Mutlaq Creative Studio LLC', address: 'Al Olaya, Riyadh 12213, Saudi Arabia',
      taxId: '3101-DEMO-00017', vatRate: 15, currency: 'USD', invoicePrefix: 'MCS',
      email: 'studio@example.com', phone: '+966 11 000 0000', paymentTerms: 30
    },
    fx: { USD: 1, SAR: 0.2667, AED: 0.2723, EGP: 0.0207, KWD: 3.26 },
    workweek: { days: [0, 1, 2, 3, 4], hoursPerDay: 8 },
    holidays: [{ date: '2027-02-22', name: 'Founding Day' }, { date: '2027-03-20', name: 'Eid al-Fitr' }],
    stages: ['New Request', 'Brief Received', 'Scope Confirmed', 'Assigned', 'In Progress', 'Internal Review', 'Client Review', 'Revisions', 'Approved', 'Delivered', 'Closed'],
    bankAccounts: [
      { id: 'acc-rjh', name: 'Operating — Al Rajhi', bank: 'Al Rajhi Bank', masked: '•••• 4471', currency: 'SAR', opening: 412000 },
      { id: 'acc-enbd', name: 'UAE collections — ENBD', bank: 'Emirates NBD', masked: '•••• 9025', currency: 'AED', opening: 86000 },
      { id: 'acc-cib', name: 'Egypt payroll — CIB', bank: 'CIB', masked: '•••• 1180', currency: 'EGP', opening: 540000 }
    ],
    allowedSenders: ['AlRajhiBank', 'EmiratesNBD', 'CIB', 'alerts@alrajhibank.com.sa', 'noreply@emiratesnbd.com', 'alerts@cibeg.com'],
    costRates: { ceo: 420, pm: 260, accountant: 210, designer: 190, senior: 240, copy: 170, motion: 230 }
  };

  const people = [
    { id: 'p-mutlaq', name: 'Raghda', nameAr: 'رغدة', role: 'ceo', title: 'CEO / Studio Director', email: 'raghda@example.com', capacity: 20, costRate: 420, color: '#345CFF', skills: ['Direction', 'Strategy'] },
    { id: 'p-sara', name: 'Sara Al-Dossary', nameAr: 'سارة الدوسري', role: 'pm', title: 'Project Manager', email: 'sara@example.com', capacity: 40, costRate: 260, color: '#E6009D', skills: ['Delivery', 'Client servicing'] },
    { id: 'p-omar', name: 'Omar Fathy', nameAr: 'عمر فتحي', role: 'accountant', title: 'Accountant', email: 'omar@example.com', capacity: 40, costRate: 210, color: '#5F8A00', skills: ['Invoicing', 'Reconciliation'] },
    { id: 'p-layla', name: 'Layla Haddad', nameAr: 'ليلى حداد', role: 'designer', title: 'Senior Art Director', email: 'layla@example.com', capacity: 40, costRate: 240, color: '#C5F542', skills: ['Branding', 'Campaign', 'KV'], leave: [{ type: 'Sick leave', from: day(-4), to: day(-3), requestId: 'lr-3' }] },
    { id: 'p-yousef', name: 'Yousef Nasser', nameAr: 'يوسف ناصر', role: 'designer', title: 'Motion Designer', email: 'yousef@example.com', capacity: 40, costRate: 230, color: '#345CFF', skills: ['Motion', 'Reels', '3D'] },
    { id: 'p-nour', name: 'Nour El-Sayed', nameAr: 'نور السيد', role: 'designer', title: 'Social Designer', email: 'nour@example.com', capacity: 40, costRate: 190, color: '#E6009D', skills: ['Social', 'Layout'] },
    { id: 'p-khalid', name: 'Khalid Mansour', nameAr: 'خالد منصور', role: 'designer', title: 'Graphic Designer', email: 'khalid@example.com', capacity: 40, costRate: 190, color: '#5F8A00', skills: ['Print', 'Packaging', 'Social'] },
    { id: 'p-dina', name: 'Dina Rashed', nameAr: 'دينا راشد', role: 'designer', title: 'Arabic Copywriter', email: 'dina@example.com', capacity: 32, costRate: 170, color: '#345CFF', skills: ['Copy AR', 'Copy EN', 'Scripts'] },
    { id: 'p-tariq', name: 'Tariq Al-Amri', nameAr: 'طارق العمري', role: 'designer', title: 'UI / Web Designer', email: 'tariq@example.com', capacity: 40, costRate: 220, color: '#E6009D', skills: ['Web', 'UI', 'Figma'] },
    { id: 'p-rami', name: 'Rami Saleh', nameAr: 'رامي صالح', role: 'freelancer', title: 'Freelance Motion Designer', email: 'rami@freelance.example', capacity: 20, costRate: 220, color: '#0E7490', skills: ['Motion', 'Reels'] },
    { id: 'p-hana', name: 'Hana Ibrahim', nameAr: 'هنا إبراهيم', role: 'designer', title: 'Junior Designer', email: 'hana@example.com', capacity: 40, costRate: 150, color: '#C5F542', skills: ['Social', 'Resizes'] }
  ];
  people.find(p => p.id === 'p-khalid').leave = [{ from: day(3), to: day(9), type: 'Annual leave' }];
  people.find(p => p.id === 'p-nour').leave = [{ from: day(-2), to: day(0), type: 'Sick leave' }];

  const brands = [
    { id: 'b-tamr', name: 'Tamr & Co.', nameAr: 'تمر وشركاه', client: 'Tamr Holding', industry: 'Food & beverage', brandColor: '#A3571B', markets: ['KSA', 'UAE'], accountOwner: 'p-sara', contractType: 'retainer', contractStart: '2026-03-01', contractEnd: '2027-02-28', renewalDate: '2027-02-28', retainerValue: 48000, currency: 'SAR', monthlyCommitments: [{ type: 'Social posts', qty: 20 }, { type: 'Reels', qty: 4 }, { type: 'Stories', qty: 16 }], contacts: [{ name: 'Faisal Al-Qahtani', role: 'Marketing Manager', email: 'faisal@tamr.example' }], guidelinesUrl: 'https://drive.google.com/drive/folders/demo-tamr-guidelines', driveUrl: 'https://drive.google.com/drive/folders/demo-tamr', notes: 'Ramadan 2027 campaign scoping in January.' },
    { id: 'b-noon', name: 'Noon Fitness', nameAr: 'نون فتنس', client: 'Noon Wellness Group', industry: 'Fitness', brandColor: '#1E6F5C', markets: ['KSA'], accountOwner: 'p-sara', contractType: 'retainer', contractStart: '2026-06-01', contractEnd: '2027-01-31', renewalDate: '2027-01-31', retainerValue: 32000, currency: 'SAR', monthlyCommitments: [{ type: 'Social posts', qty: 16 }, { type: 'Reels', qty: 6 }], contacts: [{ name: 'Reem Saleh', role: 'Brand Lead', email: 'reem@noon.example' }], driveUrl: 'https://drive.google.com/drive/folders/demo-noon' },
    { id: 'b-sahel', name: 'Sahel Properties', nameAr: 'ساحل العقارية', client: 'Sahel Development', industry: 'Real estate', brandColor: '#0E4D92', markets: ['UAE', 'EG'], accountOwner: 'p-mutlaq', contractType: 'project', contractStart: '2026-09-15', contractEnd: '2027-03-31', renewalDate: '2027-03-31', retainerValue: 0, currency: 'AED', monthlyCommitments: [], contacts: [{ name: 'Ahmed Zaki', role: 'Head of Marketing', email: 'ahmed@sahel.example' }, { name: 'Mariam Lotfy', role: 'Brand Manager', email: 'mariam@sahel.example' }], driveUrl: 'https://drive.google.com/drive/folders/demo-sahel' },
    { id: 'b-qamar', name: 'Qamar Jewellery', nameAr: 'مجوهرات قمر', client: 'Qamar Trading', industry: 'Luxury', brandColor: '#8B6F2E', markets: ['KSA', 'UAE', 'KW'], accountOwner: 'p-sara', contractType: 'retainer', contractStart: '2026-01-01', contractEnd: '2026-12-31', renewalDate: '2026-12-31', retainerValue: 55000, currency: 'SAR', monthlyCommitments: [{ type: 'Social posts', qty: 24 }, { type: 'Campaign KV', qty: 1 }, { type: 'Reels', qty: 4 }], contacts: [{ name: 'Lina Haddad', role: 'Marketing Director', email: 'lina@qamar.example' }], driveUrl: 'https://drive.google.com/drive/folders/demo-qamar', notes: 'Renewal due. Client asked for a scope review before signing.' },
    { id: 'b-darb', name: 'Darb Mobility', nameAr: 'درب للتنقل', client: 'Darb Technologies', industry: 'Mobility app', brandColor: '#2B2D42', markets: ['KSA', 'EG'], accountOwner: 'p-mutlaq', contractType: 'project', contractStart: '2026-10-01', contractEnd: '2027-01-15', renewalDate: '2027-01-15', retainerValue: 0, currency: 'SAR', monthlyCommitments: [], contacts: [{ name: 'Hussein Adel', role: 'Growth Lead', email: 'hussein@darb.example' }], driveUrl: 'https://drive.google.com/drive/folders/demo-darb' },
    { id: 'b-lulu', name: 'Lulu Kids', nameAr: 'لولو كيدز', client: 'Lulu Retail', industry: 'Retail', brandColor: '#D23F6B', markets: ['EG'], accountOwner: 'p-sara', contractType: 'retainer', contractStart: '2026-08-01', contractEnd: '2027-07-31', renewalDate: '2027-07-31', retainerValue: 180000, currency: 'EGP', monthlyCommitments: [{ type: 'Social posts', qty: 12 }, { type: 'Stories', qty: 20 }], contacts: [{ name: 'Yasmin Farid', role: 'Marketing Executive', email: 'yasmin@lulu.example' }], driveUrl: 'https://drive.google.com/drive/folders/demo-lulu' },
    { id: 'b-ghaim', name: 'Ghaim Coffee', nameAr: 'قهوة غيم', client: 'Ghaim Roasters', industry: 'Café chain', brandColor: '#4A3728', markets: ['KSA'], accountOwner: 'p-sara', contractType: 'project', contractStart: '2026-11-10', contractEnd: '2027-02-10', renewalDate: '2027-02-10', retainerValue: 0, currency: 'SAR', monthlyCommitments: [], contacts: [{ name: 'Nasser Al-Otaibi', role: 'Founder', email: 'nasser@ghaim.example' }], driveUrl: 'https://drive.google.com/drive/folders/demo-ghaim' },
    { id: 'b-bayt', name: 'Bayt Al-Reef', nameAr: 'بيت الريف', client: 'Reef Hospitality', industry: 'Hospitality', brandColor: '#6B8E23', markets: ['UAE'], accountOwner: 'p-mutlaq', contractType: 'retainer', contractStart: '2026-04-01', contractEnd: '2027-03-31', renewalDate: '2027-03-31', retainerValue: 22000, currency: 'AED', monthlyCommitments: [{ type: 'Social posts', qty: 10 }, { type: 'Newsletter', qty: 1 }], contacts: [{ name: 'Salma Nasr', role: 'Owner', email: 'salma@bayt.example' }], driveUrl: 'https://drive.google.com/drive/folders/demo-bayt' }
  ];

  const stages = settings.stages;
  const projTypes = ['Monthly social calendar', 'Campaign', 'Brand identity', 'Reels pack', 'Website', 'Packaging', 'Pitch', 'Key visual', 'Event collateral'];
  const projects = [];
  let pn = 1;
  function proj(o) {
    const code = 'MCS-' + String(pn++).padStart(3, '0');
    projects.push(Object.assign({
      id: 'pr-' + code.toLowerCase(), code, priority: 'Normal', designerIds: [], deliverables: [], dependencies: [], tags: [],
      progress: 0, driveUrl: 'https://drive.google.com/drive/folders/demo-' + code.toLowerCase(), figmaUrl: '', brief: '', blockers: [], recurring: false, createdAt: day(-40)
    }, o));
    return projects[projects.length - 1];
  }
  const dl = (names, done = 0) => names.map((n, i) => ({ id: 'd' + i, name: n, done: i < done }));

  // Retainer monthly calendars for December (recurring)
  proj({ name: 'December social calendar', brandId: 'b-tamr', market: 'KSA', type: 'Monthly social calendar', pmId: 'p-sara', designerIds: ['p-nour', 'p-dina'], priority: 'High', startDate: day(-24), internalDeadline: day(2), clientDeadline: day(4), estimatedHours: 70, budget: 16800, contractedRevenue: 48000, stage: 'Client Review', progress: 88, recurring: true, deliverables: dl(['20 static posts', '4 reels', '16 stories', 'AR/EN captions'], 2), feedbackRequestedAt: day(-6), brief: 'Winter menu push. Highlight date-based gifting and the new Riyadh branch. Keep the Tamr brown as the hero colour.' });
  proj({ name: 'December social calendar', brandId: 'b-noon', market: 'KSA', type: 'Monthly social calendar', pmId: 'p-sara', designerIds: ['p-hana', 'p-nour'], startDate: day(-22), internalDeadline: day(1), clientDeadline: day(3), estimatedHours: 50, budget: 12000, contractedRevenue: 32000, stage: 'Revisions', progress: 78, recurring: true, deliverables: dl(['16 posts', '6 reels'], 1), brief: 'New-year membership offer. Energetic, high-contrast.' });
  proj({ name: 'December social calendar', brandId: 'b-qamar', market: 'KSA', type: 'Monthly social calendar', pmId: 'p-sara', designerIds: ['p-layla', 'p-khalid'], priority: 'High', startDate: day(-26), internalDeadline: day(-3), clientDeadline: day(-1), estimatedHours: 90, budget: 21600, contractedRevenue: 55000, stage: 'Client Review', progress: 88, recurring: true, deliverables: dl(['24 posts', '4 reels', 'Campaign KV'], 2), feedbackRequestedAt: day(-9), brief: 'Gifting season. Product-first photography with gold accents.' });
  proj({ name: 'December content', brandId: 'b-lulu', market: 'EG', type: 'Monthly social calendar', pmId: 'p-sara', designerIds: ['p-khalid'], startDate: day(-20), internalDeadline: day(-1), clientDeadline: day(1), estimatedHours: 40, budget: 9600, contractedRevenue: 180000, stage: 'Approved', progress: 100, recurring: true, deliverables: dl(['12 posts', '20 stories'], 2) });
  proj({ name: 'December newsletter + socials', brandId: 'b-bayt', market: 'UAE', type: 'Monthly social calendar', pmId: 'p-sara', designerIds: ['p-hana', 'p-rami'], startDate: day(-18), internalDeadline: day(4), clientDeadline: day(7), estimatedHours: 30, budget: 7200, contractedRevenue: 22000, stage: 'In Progress', progress: 55, recurring: true, deliverables: dl(['10 posts', 'Newsletter'], 0) });
  // January calendars queued
  proj({ name: 'January social calendar', brandId: 'b-tamr', market: 'KSA', type: 'Monthly social calendar', pmId: 'p-sara', designerIds: ['p-nour', 'p-dina'], startDate: day(3), internalDeadline: day(28), clientDeadline: day(31), estimatedHours: 70, budget: 16800, contractedRevenue: 48000, stage: 'Brief Received', progress: 0, recurring: true, deliverables: dl(['20 posts', '4 reels', '16 stories']) });
  proj({ name: 'January social calendar', brandId: 'b-noon', market: 'KSA', type: 'Monthly social calendar', pmId: 'p-sara', designerIds: ['p-hana'], startDate: day(5), internalDeadline: day(29), clientDeadline: day(33), estimatedHours: 50, budget: 12000, contractedRevenue: 32000, stage: 'New Request', progress: 0, recurring: true, deliverables: dl(['16 posts', '6 reels']) });
  // One-off projects
  proj({ name: 'Marina launch campaign', brandId: 'b-sahel', market: 'UAE', type: 'Campaign', pmId: 'p-sara', designerIds: ['p-layla', 'p-yousef', 'p-dina'], priority: 'Critical', startDate: day(-35), internalDeadline: day(5), clientDeadline: day(9), estimatedHours: 220, budget: 96000, contractedRevenue: 165000, stage: 'In Progress', progress: 48, deliverables: dl(['Campaign KV', '3 hero films (30s)', 'OOH adaptations x12', 'Landing page design', 'Social launch kit'], 1), brief: 'Launch of the Marina phase. Aspirational, cinematic, sea-front living. Deliver in AR and EN. Films need VO and music licence.', figmaUrl: 'https://www.figma.com/file/demo-sahel-marina', tags: ['launch', 'film'] });
  proj({ name: 'Cairo office opening collateral', brandId: 'b-sahel', market: 'EG', type: 'Event collateral', pmId: 'p-sara', designerIds: ['p-khalid'], startDate: day(-10), internalDeadline: day(12), clientDeadline: day(16), estimatedHours: 40, budget: 9600, contractedRevenue: 28000, stage: 'Scope Confirmed', progress: 10, deliverables: dl(['Invitation', 'Backdrop', 'Giveaway pack', 'Signage']), dependencies: ['pr-mcs-008'] });
  proj({ name: 'Rider app brand refresh', brandId: 'b-darb', market: 'KSA', type: 'Brand identity', pmId: 'p-mutlaq', designerIds: ['p-layla', 'p-tariq'], priority: 'High', startDate: day(-50), internalDeadline: day(-4), clientDeadline: day(14), estimatedHours: 160, budget: 40000, contractedRevenue: 120000, stage: 'Internal Review', progress: 74, deliverables: dl(['Logo system', 'Colour & type', 'App icon set', 'Brand book', 'Motion idents'], 3), brief: 'Refresh without rebrand. Keep the wordmark; modernise the mark; design for dark-mode UI first.', figmaUrl: 'https://www.figma.com/file/demo-darb-refresh' });
  proj({ name: 'Onboarding screens (UI kit)', brandId: 'b-darb', market: 'EG', type: 'Website', pmId: 'p-mutlaq', designerIds: ['p-tariq'], startDate: day(-14), internalDeadline: day(10), clientDeadline: day(13), estimatedHours: 60, budget: 14400, contractedRevenue: 42000, stage: 'In Progress', progress: 45, deliverables: dl(['12 onboarding screens', 'Component library', 'Prototype'], 1), dependencies: ['pr-mcs-010'], figmaUrl: 'https://www.figma.com/file/demo-darb-ui' });
  proj({ name: 'Winter blend packaging', brandId: 'b-ghaim', market: 'KSA', type: 'Packaging', pmId: 'p-sara', designerIds: ['p-khalid', 'p-layla'], startDate: day(-30), internalDeadline: day(-6), clientDeadline: day(-2), estimatedHours: 80, budget: 26000, contractedRevenue: 48000, stage: 'Revisions', progress: 66, deliverables: dl(['250g bag', '1kg bag', 'Gift box', 'Dieline files'], 2), blockers: [{ by: 'p-khalid', text: 'Waiting on printer dieline for the gift box.', at: day(-3) }], brief: 'Seasonal limited edition. Matte black with foil. Three SKUs.' });
  proj({ name: 'Ramadan 2027 campaign pitch', brandId: 'b-tamr', market: 'KSA', type: 'Pitch', pmId: 'p-mutlaq', designerIds: ['p-layla', 'p-yousef'], priority: 'High', startDate: day(-5), internalDeadline: day(18), clientDeadline: day(21), estimatedHours: 90, budget: 20000, contractedRevenue: 0, stage: 'Assigned', progress: 5, deliverables: dl(['Big idea deck', 'KV routes x3', 'Film script', 'Budget']), brief: 'Pitch for the Ramadan campaign. Win theme: generosity across generations.', tags: ['pitch'] });
  proj({ name: 'Eid gifting key visual', brandId: 'b-qamar', market: 'UAE', type: 'Key visual', pmId: 'p-sara', designerIds: ['p-layla'], startDate: day(-60), internalDeadline: day(-40), clientDeadline: day(-36), estimatedHours: 45, budget: 10800, contractedRevenue: 36000, stage: 'Delivered', progress: 100, deliveredAt: day(-37), deliverables: dl(['KV master', 'Adaptations x8'], 2) });
  proj({ name: 'Brand identity', brandId: 'b-ghaim', market: 'KSA', type: 'Brand identity', pmId: 'p-mutlaq', designerIds: ['p-layla', 'p-khalid'], startDate: day(-95), internalDeadline: day(-50), clientDeadline: day(-45), estimatedHours: 140, budget: 31000, contractedRevenue: 95000, stage: 'Closed', progress: 100, deliveredAt: day(-46), deliverables: dl(['Logo', 'Identity system', 'Stationery', 'Cup & bag'], 4) });
  proj({ name: 'Summer membership campaign', brandId: 'b-noon', market: 'KSA', type: 'Campaign', pmId: 'p-sara', designerIds: ['p-nour', 'p-yousef'], startDate: day(-180), internalDeadline: day(-150), clientDeadline: day(-146), estimatedHours: 110, budget: 23000, contractedRevenue: 72000, stage: 'Closed', progress: 100, deliveredAt: day(-148), deliverables: dl(['KV', 'Reels x6', 'OOH'], 3) });
  proj({ name: 'Website redesign', brandId: 'b-bayt', market: 'UAE', type: 'Website', pmId: 'p-mutlaq', designerIds: ['p-tariq'], startDate: day(-120), internalDeadline: day(-70), clientDeadline: day(-62), estimatedHours: 130, budget: 28000, contractedRevenue: 88000, stage: 'Closed', progress: 100, deliveredAt: day(-58), deliverables: dl(['Sitemap', 'UI design', 'Handoff'], 3) });
  proj({ name: 'Back-to-school campaign', brandId: 'b-lulu', market: 'EG', type: 'Campaign', pmId: 'p-sara', designerIds: ['p-khalid', 'p-hana'], startDate: day(-130), internalDeadline: day(-100), clientDeadline: day(-96), estimatedHours: 95, budget: 16000, contractedRevenue: 52000, stage: 'Closed', progress: 100, deliveredAt: day(-97), deliverables: dl(['KV', 'In-store', 'Social'], 3) });
  proj({ name: 'Riyadh Season activation', brandId: 'b-tamr', market: 'KSA', type: 'Event collateral', pmId: 'p-sara', designerIds: ['p-khalid', 'p-yousef'], startDate: day(-75), internalDeadline: day(-45), clientDeadline: day(-40), estimatedHours: 75, budget: 16500, contractedRevenue: 58000, stage: 'Closed', progress: 100, deliveredAt: day(-41), deliverables: dl(['Booth design', 'Screens', 'Uniforms'], 3) });
  proj({ name: 'National Day stories pack', brandId: 'b-qamar', market: 'KSA', type: 'Reels pack', pmId: 'p-sara', designerIds: ['p-yousef'], startDate: day(-95), internalDeadline: day(-92), clientDeadline: day(-90), estimatedHours: 30, budget: 6900, contractedRevenue: 18000, stage: 'Closed', progress: 100, deliveredAt: day(-91), deliverables: dl(['Reels x5'], 1) });
  proj({ name: 'Kuwait launch teaser', brandId: 'b-qamar', market: 'KW', type: 'Reels pack', pmId: 'p-sara', designerIds: ['p-yousef', 'p-dina'], startDate: day(-8), internalDeadline: day(6), clientDeadline: day(8), estimatedHours: 36, budget: 8700, contractedRevenue: 24000, stage: 'In Progress', progress: 30, deliverables: dl(['Teaser 15s', 'Teaser 6s x3', 'AR captions'], 0) });
  proj({ name: 'Q1 2027 content strategy', brandId: 'b-sahel', market: 'UAE', type: 'Pitch', pmId: 'p-mutlaq', designerIds: ['p-dina'], startDate: day(-2), internalDeadline: day(20), clientDeadline: day(24), estimatedHours: 24, budget: 4100, contractedRevenue: 0, stage: 'New Request', progress: 0, deliverables: dl(['Strategy deck']) });

  // Project taxonomy: what we sell. The old descriptor is kept as `kind` for context.
  const TYPE_MAP = { 'Monthly social calendar': 'Social Media Content', 'Reels pack': 'Social Media Content', 'Campaign': 'Campaign', 'Campaign KV': 'Campaign', 'Key visual': 'Campaign', 'Event collateral': 'Campaign', 'Brand identity': 'Branding', 'Packaging': 'Branding', 'Website': 'Other', 'Pitch': 'Other', 'Newsletter': 'Social Media Content' };
  for (const p of projects) { p.kind = p.type; p.type = TYPE_MAP[p.type] || 'Other'; }
  // Tasks: one per deliverable, discipline inferred from the name, plus amends on projects in revision or client review.
  const tasks = []; let tk = 1;
  const disc = (name, p) => /reel|motion|anim|video|gif/i.test(name) ? 'Motion' : /shoot|photo|film/i.test(name) ? 'Shooting' : /copy|caption|tagline|script|tone|newsletter text/i.test(name) ? 'Copywriting' : /illustr|icon|character/i.test(name) ? 'Illustration' : /research|audit|moodboard|strategy|benchmark|competitor/i.test(name) ? 'Creative Research' : /\bai\b|generated/i.test(name) ? 'AI' : /meeting|kickoff|presentation|workshop/i.test(name) ? 'Meeting' : 'Design';
  for (const p of projects) {
    const dels = p.deliverables || []; const n = Math.max(1, dels.length); const done = dels.filter(d => d.done).length;
    dels.forEach((d, i) => { const owner = p.designerIds[i % Math.max(1, p.designerIds.length)] || null; tasks.push({ id: 'tk-' + (tk++), projectId: p.id, title: d.name, discipline: disc(d.name, p), type: 'New', round: null, amendSource: null, assigneeId: owner, estimatedHours: Math.max(2, Math.round((p.estimatedHours || 20) / n)), status: d.done ? 'done' : i === done ? 'doing' : 'todo', due: p.internalDeadline, createdAt: p.createdAt || day(-30), doneAt: d.done ? day(-3) : null }); });
    if (['Revisions', 'Client Review', 'Approved', 'Delivered', 'Closed'].includes(p.stage) && dels.length) { const amends = p.stage === 'Revisions' ? 2 : 1; for (let r = 1; r <= amends; r++) tasks.push({ id: 'tk-' + (tk++), projectId: p.id, title: (r === 1 ? 'Client amends · ' : 'Internal fix · ') + dels[0].name, discipline: disc(dels[0].name, p), type: 'Amend', round: r, amendSource: r === 1 ? 'client' : 'internal', assigneeId: p.designerIds[0] || null, estimatedHours: Math.max(1, Math.round((p.estimatedHours || 20) * 0.08)), status: ['Approved', 'Delivered', 'Closed'].includes(p.stage) ? 'done' : 'doing', due: p.clientDeadline, createdAt: day(-8), doneAt: ['Approved', 'Delivered', 'Closed'].includes(p.stage) ? day(-2) : null }); }
    if (p.id === 'pr-mcs-001' || p.id === 'pr-mcs-003') { tasks.push({ id: 'tk-' + (tk++), projectId: p.id, title: 'Client amends · round 2 captions', discipline: 'Copywriting', type: 'Amend', round: 2, amendSource: 'client', assigneeId: p.designerIds[1] || p.designerIds[0], estimatedHours: 4, status: 'doing', due: p.clientDeadline, createdAt: day(-3), doneAt: null }); tasks.push({ id: 'tk-' + (tk++), projectId: p.id, title: 'Client amends · round 3 colour pass', discipline: 'Design', type: 'Amend', round: 3, amendSource: 'client', assigneeId: p.designerIds[0], estimatedHours: 3, status: 'todo', due: p.clientDeadline, createdAt: day(-1), doneAt: null }); }
    tasks.push({ id: 'tk-' + (tk++), projectId: p.id, title: 'Kick-off and weekly status', discipline: 'Meeting', type: 'New', round: null, amendSource: null, assigneeId: p.pmId, estimatedHours: Math.max(3, Math.round((p.estimatedHours || 20) * 0.12)), status: ['Delivered', 'Closed'].includes(p.stage) ? 'done' : 'doing', due: p.clientDeadline, createdAt: p.createdAt || day(-30), doneAt: null });
  }
  const tasksByProject = {}; tasks.forEach(x => (tasksByProject[x.projectId] = tasksByProject[x.projectId] || []).push(x));

  // Time entries: realistic logs over the last 12 weeks, weighted toward active projects.
  const timeEntries = [];
  let te = 1;
  const active = projects.filter(p => !['Closed', 'Delivered'].includes(p.stage));
  const closed = projects.filter(p => ['Closed', 'Delivered'].includes(p.stage));
  const logged = {};
  const OVERRUN = { 'pr-mcs-003': 1.3, 'pr-mcs-010': 1.25, 'pr-mcs-012': 1.15 };
  function logHours(p, personId, date, hours, billable = true, note = '', force = false) {
    const cap = (p.estimatedHours || 40) * Math.max(0.15, (p.progress || 0) / 100) * (OVERRUN[p.id] || 1.02);
    if (!force && (logged[p.id] || 0) + hours > cap) return false;
    logged[p.id] = (logged[p.id] || 0) + hours;
    const cand = (tasksByProject[p.id] || []).filter(x => x.discipline !== 'Meeting'); const own = cand.filter(x => x.assigneeId === personId); const pick = (own.length ? own : cand)[te % Math.max(1, (own.length ? own : cand).length)]; const meeting = (tasksByProject[p.id] || []).find(x => x.discipline === 'Meeting');
    const useMeeting = !billable && meeting && (te % 3 === 0); timeEntries.push({ id: 'te-' + (te++), projectId: p.id, personId, date, hours, billable, note, taskId: useMeeting ? meeting.id : (pick ? pick.id : undefined), discipline: useMeeting ? 'Meeting' : (pick ? pick.discipline : 'Design') });
    return true;
  }
  for (let d = 0; d >= -84; d--) {
    const date = addDays(TODAY, d); const dow = date.getDay();
    if (dow === 5 || dow === 6) continue; // Fri/Sat weekend
    for (const person of people) {
      if (person.role === 'accountant') continue;
      if (person.leave && person.leave.some(l => iso(date) >= l.from && iso(date) <= l.to)) continue;
      let budget = person.role === 'ceo' ? between(1, 4) : person.role === 'pm' ? between(5, 8) : between(5, 9);
      const mine = (d < -40 ? closed : active).filter(p => p.designerIds.includes(person.id) || p.pmId === person.id);
      const pool = mine.length ? mine : active;
      let guard = 0;
      while (budget > 0 && guard++ < 4) {
        const p = pick(pool); const h = Math.min(budget, pick([1, 1.5, 2, 2.5, 3, 4]));
        const start = new Date(p.startDate), end = new Date(p.clientDeadline);
        if (date < addDays(start, -3) || date > addDays(end, 14)) { budget -= h; continue; }
        if (!logHours(p, person.id, iso(date), h, rnd() > 0.12, pick(['Design', 'Revisions', 'Client call', 'Concept', 'Production', 'Review', 'Adaptations']))) { budget -= h / 2; continue; }
        budget -= h;
      }
      if (person.role !== 'ceo' && rnd() > 0.7) logHours(active[0], person.id, iso(date), 0.5, false, 'Internal stand-up', true);
    }
  }
  // Mark Layla as overloaded this week and Hana as light.
  for (let d = -4; d <= 0; d++) { const date = addDays(TODAY, d); if (![5, 6].includes(date.getDay())) logHours(projects[7], 'p-layla', iso(date), 2.5, true, 'Film boards', true); }

  const svgThumb = (bg, fg, label) => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="${bg}"/><circle cx="300" cy="90" r="46" fill="${fg}" opacity=".9"/><rect x="40" y="190" width="220" height="14" rx="7" fill="${fg}" opacity=".8"/><rect x="40" y="214" width="150" height="10" rx="5" fill="${fg}" opacity=".5"/><text x="40" y="120" font-family="Manrope,Inter,sans-serif" font-size="34" font-weight="700" fill="${fg}">${label}</text></svg>`);

  const submissions = [];
  let sn = 1;
  function sub(o) { submissions.push(Object.assign({ id: 'sub-' + (sn++), kind: 'image', round: 1, final: false, comments: [], fileUrl: '', externalUrl: '' }, o)); }
  const by = (p) => projects.find(x => x.id === p);
  sub({ projectId: 'pr-mcs-008', personId: 'p-layla', title: 'Marina KV — route A', version: 3, thumb: svgThumb('#0E4D92', '#E8EFFF', 'Marina'), submittedAt: day(-2) + 'T15:20', status: 'client_review', round: 2, deadline: by('pr-mcs-008').clientDeadline, comments: [
    { id: 'c1', by: 'p-sara', text: 'Logo lock-up too small on the OOH adaptation; bump 20%.', at: day(-2) + 'T16:02', audience: 'internal', x: 72, y: 18 },
    { id: 'c2', by: 'p-mutlaq', text: 'Strong. Send to client with route B as alternative.', at: day(-2) + 'T18:40', audience: 'internal' },
    { id: 'c3', by: 'client', text: 'We love the horizon shot. Can the headline be in Arabic first?', at: day(-1) + 'T11:15', audience: 'client' }] });
  sub({ projectId: 'pr-mcs-008', personId: 'p-layla', title: 'Marina KV — route A', version: 2, thumb: svgThumb('#123E6E', '#E8EFFF', 'Marina v2'), submittedAt: day(-6) + 'T12:00', status: 'revisions', round: 1, deadline: by('pr-mcs-008').clientDeadline, comments: [{ id: 'c4', by: 'p-sara', text: 'Sky too dark; lift the exposure.', at: day(-6) + 'T13:30', audience: 'internal', x: 50, y: 30 }] });
  sub({ projectId: 'pr-mcs-008', personId: 'p-layla', title: 'Marina KV — route A', version: 1, thumb: svgThumb('#0B2F55', '#E8EFFF', 'Marina v1'), submittedAt: day(-12) + 'T17:45', status: 'rejected', round: 1, deadline: by('pr-mcs-008').clientDeadline, comments: [] });
  sub({ projectId: 'pr-mcs-008', personId: 'p-yousef', title: 'Hero film 01 — animatic', version: 1, kind: 'video', thumb: svgThumb('#10182F', '#C5F542', 'Film 01'), submittedAt: day(-1) + 'T19:10', status: 'internal_review', deadline: by('pr-mcs-008').internalDeadline, externalUrl: 'https://drive.google.com/file/d/demo-film01' });
  sub({ projectId: 'pr-mcs-001', personId: 'p-nour', title: 'Week 4 posts (batch of 5)', version: 2, thumb: svgThumb('#A3571B', '#F8F9FC', 'Tamr W4'), submittedAt: day(-3) + 'T10:05', status: 'client_review', round: 2, deadline: by('pr-mcs-001').clientDeadline, comments: [{ id: 'c5', by: 'client', text: 'Approved except post 3: change the price tag.', at: day(-1) + 'T09:40', audience: 'client' }] });
  sub({ projectId: 'pr-mcs-003', personId: 'p-layla', title: 'Gifting campaign KV', version: 4, thumb: svgThumb('#8B6F2E', '#F8F9FC', 'Qamar KV'), submittedAt: day(-9) + 'T14:00', status: 'client_review', round: 3, deadline: by('pr-mcs-003').clientDeadline, comments: [{ id: 'c6', by: 'p-sara', text: 'Sent to Lina. No reply yet.', at: day(-9) + 'T14:20', audience: 'internal' }] });
  sub({ projectId: 'pr-mcs-003', personId: 'p-khalid', title: 'December posts 1–12', version: 1, thumb: svgThumb('#6E5720', '#F8F9FC', 'Qamar posts'), submittedAt: day(-10) + 'T11:30', status: 'approved', final: true, deadline: by('pr-mcs-003').clientDeadline });
  sub({ projectId: 'pr-mcs-002', personId: 'p-hana', title: 'Reels covers x6', version: 1, thumb: svgThumb('#1E6F5C', '#F8F9FC', 'Noon reels'), submittedAt: day(-4) + 'T16:50', status: 'revisions', round: 2, deadline: by('pr-mcs-002').clientDeadline, comments: [{ id: 'c7', by: 'client', text: 'Too much text on covers 2 and 5.', at: day(-3) + 'T12:00', audience: 'client' }, { id: 'c8', by: 'p-sara', text: 'Hana: keep one line max. Due tomorrow EOD.', at: day(-3) + 'T12:10', audience: 'internal' }] });
  sub({ projectId: 'pr-mcs-010', personId: 'p-layla', title: 'Mark exploration — v5', version: 5, thumb: svgThumb('#2B2D42', '#C5F542', 'Darb'), submittedAt: day(0) + 'T08:30', status: 'internal_review', round: 1, deadline: by('pr-mcs-010').internalDeadline, kind: 'figma', externalUrl: 'https://www.figma.com/file/demo-darb-refresh' });
  sub({ projectId: 'pr-mcs-012', personId: 'p-khalid', title: 'Gift box dieline', version: 2, kind: 'pdf', thumb: svgThumb('#4A3728', '#F8F9FC', 'Ghaim box'), submittedAt: day(-5) + 'T13:15', status: 'revisions', round: 2, deadline: by('pr-mcs-012').clientDeadline, comments: [{ id: 'c9', by: 'client', text: 'Foil area reduced per printer quote.', at: day(-4) + 'T10:00', audience: 'client' }] });
  sub({ projectId: 'pr-mcs-004', personId: 'p-khalid', title: 'December set', version: 1, thumb: svgThumb('#D23F6B', '#F8F9FC', 'Lulu'), submittedAt: day(-7) + 'T15:00', status: 'approved', final: true, deadline: by('pr-mcs-004').clientDeadline });
  sub({ projectId: 'pr-mcs-014', personId: 'p-layla', title: 'Eid KV — final', version: 3, thumb: svgThumb('#8B6F2E', '#F8F9FC', 'Eid KV'), submittedAt: day(-40) + 'T12:00', status: 'approved', final: true, deadline: by('pr-mcs-014').clientDeadline });
  sub({ projectId: 'pr-mcs-021', personId: 'p-yousef', title: 'Teaser 15s — storyboard', version: 1, kind: 'pdf', thumb: svgThumb('#8B6F2E', '#10182F', 'KW teaser'), submittedAt: day(-1) + 'T17:00', status: 'internal_review', deadline: by('pr-mcs-021').internalDeadline });

  // Invoices: 12 months of retainer billing plus project milestones. Some overdue on purpose.
  const invoices = []; let inv = 1;
  function invoice(o) {
    const n = settings.studio.invoicePrefix + '-' + String(2600 + inv++);
    const subtotal = o.subtotal; const tax = Math.round(subtotal * (o.taxRate ?? 0.15)); const total = subtotal + tax;
    const collected = o.collected ?? 0;
    const due = o.dueDate; let status = o.status;
    if (!status) { status = collected >= total ? 'Paid' : collected > 0 ? 'Partially Paid' : due < day(0) ? 'Overdue' : 'Issued'; }
    invoices.push(Object.assign({ id: 'inv-' + n.toLowerCase(), number: n, currency: 'SAR', fxRate: 1, tax, total, collected, status, payments: [], notes: '', documents: [], recurring: false, method: '', accountId: 'acc-rjh' }, o));
  }
  const retainers = brands.filter(b => b.contractType === 'retainer');
  for (let m = 11; m >= 0; m--) {
    const first = new Date(TODAY.getFullYear(), TODAY.getMonth() - m, 1);
    for (const b of retainers) {
      if (iso(first) < b.contractStart) continue;
      const issue = iso(addDays(first, 2)); const due = iso(addDays(first, 32));
      const ageDays = Math.round((TODAY - new Date(due)) / 864e5);
      let collected = 0, payments = [];
      const fx = settings.fx[b.currency] || 1; const total = Math.round(b.retainerValue * 1.15);
      if (ageDays > 20 && !(b.id === 'b-qamar' && m <= 2) && !(b.id === 'b-sahel')) { collected = total; payments = [{ date: iso(addDays(new Date(due), between(-6, 9))), amount: total, method: pick(['Bank transfer', 'Bank transfer', 'Cheque']), accountId: b.currency === 'AED' ? 'acc-enbd' : b.currency === 'EGP' ? 'acc-cib' : 'acc-rjh', ref: 'TRF' + between(100000, 999999) }]; }
      else if (ageDays > 5 && m === 1 && b.id === 'b-tamr') { collected = Math.round(total * 0.5); payments = [{ date: day(-8), amount: collected, method: 'Bank transfer', accountId: 'acc-rjh', ref: 'TRF548210' }]; }
      invoice({ brandId: b.id, projectId: null, issueDate: issue, dueDate: due, currency: b.currency, fxRate: fx, subtotal: b.retainerValue, collected, payments, recurring: true, notes: 'Monthly retainer ' + first.toLocaleString('en', { month: 'long', year: 'numeric' }), accountId: payments[0]?.accountId || (b.currency === 'AED' ? 'acc-enbd' : b.currency === 'EGP' ? 'acc-cib' : 'acc-rjh') });
    }
  }
  // Project milestone invoices
  invoice({ brandId: 'b-sahel', projectId: 'pr-mcs-008', issueDate: day(-30), dueDate: day(-0), currency: 'AED', fxRate: 1.021, subtotal: 82500, notes: 'Marina campaign — 50% on concept approval', taxRate: 0.05, accountId: 'acc-enbd' });
  invoice({ brandId: 'b-darb', projectId: 'pr-mcs-010', issueDate: day(-45), dueDate: day(-15), currency: 'SAR', subtotal: 60000, notes: 'Brand refresh — 50% kick-off', collected: 69000, payments: [{ date: day(-12), amount: 69000, method: 'Bank transfer', accountId: 'acc-rjh', ref: 'TRF771203' }] });
  invoice({ brandId: 'b-darb', projectId: 'pr-mcs-011', issueDate: day(-10), dueDate: day(20), currency: 'SAR', subtotal: 21000, notes: 'Onboarding UI — 50% kick-off' });
  invoice({ brandId: 'b-ghaim', projectId: 'pr-mcs-015', issueDate: day(-48), dueDate: day(-18), currency: 'SAR', subtotal: 95000, notes: 'Brand identity — final', collected: 109250, payments: [{ date: day(-20), amount: 109250, method: 'Bank transfer', accountId: 'acc-rjh', ref: 'TRF690018' }] });
  invoice({ brandId: 'b-ghaim', projectId: 'pr-mcs-012', issueDate: day(-28), dueDate: day(2), currency: 'SAR', subtotal: 24000, notes: 'Packaging — 50% on approval' });
  invoice({ brandId: 'b-qamar', projectId: 'pr-mcs-014', issueDate: day(-36), dueDate: day(-6), currency: 'SAR', subtotal: 36000, notes: 'Eid KV' });
  invoice({ brandId: 'b-qamar', projectId: 'pr-mcs-021', issueDate: day(-1), dueDate: day(29), currency: 'SAR', subtotal: 12000, notes: 'Kuwait teaser — 50% kick-off', status: 'Draft' });
  invoice({ brandId: 'b-bayt', projectId: 'pr-mcs-017', issueDate: day(-62), dueDate: day(-32), currency: 'AED', fxRate: 1.021, subtotal: 88000, taxRate: 0.05, notes: 'Website redesign — final', collected: 92400, payments: [{ date: day(-28), amount: 92400, method: 'Bank transfer', accountId: 'acc-enbd', ref: 'FT2219' }], accountId: 'acc-enbd' });
  invoice({ brandId: 'b-tamr', projectId: 'pr-mcs-019', issueDate: day(-40), dueDate: day(-10), currency: 'SAR', subtotal: 58000, notes: 'Riyadh Season activation', collected: 66700, payments: [{ date: day(-9), amount: 66700, method: 'Bank transfer', accountId: 'acc-rjh', ref: 'TRF802114' }] });
  invoice({ brandId: 'b-lulu', projectId: 'pr-mcs-018', issueDate: day(-96), dueDate: day(-66), currency: 'EGP', fxRate: 0.0775, subtotal: 520000, taxRate: 0.14, notes: 'Back-to-school campaign', collected: 592800, payments: [{ date: day(-60), amount: 592800, method: 'Bank transfer', accountId: 'acc-cib', ref: 'CIB33817' }], accountId: 'acc-cib' });

  // Expenses: payroll monthly, software, freelancers, production.
  const expenses = []; let ex = 1;
  function expense(o) { expenses.push(Object.assign({ id: 'exp-' + (ex++), currency: 'SAR', projectId: null, brandId: null, market: 'KSA', overhead: true, status: 'approved', receiptUrl: '', recurring: false, vendor: '' }, o)); }
  for (let m = 11; m >= 0; m--) {
    const first = new Date(TODAY.getFullYear(), TODAY.getMonth() - m, 1); const d = iso(addDays(first, 24));
    expense({ date: d, category: 'Salaries', vendor: 'Payroll', amount: 118000, recurring: true, notes: 'Monthly payroll (10 staff)' });
    expense({ date: iso(addDays(first, 3)), category: 'Software subscriptions', vendor: 'Adobe', amount: 3900, recurring: true });
    expense({ date: iso(addDays(first, 3)), category: 'Software subscriptions', vendor: 'Figma', amount: 1650, recurring: true });
    expense({ date: iso(addDays(first, 5)), category: 'Software subscriptions', vendor: 'Google Workspace', amount: 1120, recurring: true });
    expense({ date: iso(addDays(first, 1)), category: 'Office expenses', vendor: 'Olaya Business Center', amount: 14000, recurring: true, notes: 'Rent' });
    expense({ date: iso(addDays(first, 12)), category: 'Administrative expenses', vendor: 'Various', amount: between(2200, 4800) });
    expense({ date: iso(addDays(first, 15)), category: 'Bank charges', vendor: 'Al Rajhi Bank', amount: between(180, 420) });
    if (m % 3 === 0) expense({ date: iso(addDays(first, 20)), category: 'Taxes', vendor: 'ZATCA', amount: between(26000, 41000), notes: 'Quarterly VAT' });
  }
  expense({ date: day(-20), category: 'Freelancers', vendor: 'Hamed Films', amount: 28000, projectId: 'pr-mcs-008', brandId: 'b-sahel', market: 'UAE', overhead: false, notes: 'Film shoot crew (2 days)', status: 'approved' });
  expense({ date: day(-14), category: 'Production expenses', vendor: 'Marina Drone Co.', amount: 9500, projectId: 'pr-mcs-008', brandId: 'b-sahel', market: 'UAE', overhead: false, notes: 'Aerial footage' });
  expense({ date: day(-3), category: 'Production expenses', vendor: 'Epidemic Sound', amount: 1400, projectId: 'pr-mcs-008', brandId: 'b-sahel', market: 'UAE', overhead: false, notes: 'Music licence', status: 'pending' });
  expense({ date: day(-9), category: 'Freelancers', vendor: 'Omar Illustration', amount: 6500, projectId: 'pr-mcs-012', brandId: 'b-ghaim', overhead: false, notes: 'Pattern illustration', status: 'pending' });
  expense({ date: day(-25), category: 'Production expenses', vendor: 'Qamar shoot — Studio 9', amount: 14200, projectId: 'pr-mcs-003', brandId: 'b-qamar', overhead: false, notes: 'Product photography' });
  expense({ date: day(-33), category: 'Freelancers', vendor: 'Rana VO', amount: 3800, projectId: 'pr-mcs-019', brandId: 'b-tamr', overhead: false, notes: 'Voice-over' });
  expense({ date: day(-6), category: 'Freelancers', vendor: 'Mostafa 3D', amount: 7200, projectId: 'pr-mcs-010', brandId: 'b-darb', overhead: false, notes: 'Icon renders', status: 'pending' });
  expense({ date: day(-1), category: 'Office expenses', vendor: 'IKEA', amount: 2350, notes: 'Review room screen mount', status: 'pending', receiptUrl: '' });

  // Bank transactions for reconciliation (mixed sources, some unverified, one duplicate)
  const transactions = []; let tx = 1;
  function txn(o) { transactions.push(Object.assign({ id: 'tx-' + (tx++), currency: 'SAR', accountId: 'acc-rjh', bank: 'Al Rajhi Bank', verified: false, reconciledInvoiceId: null, reconciledExpenseId: null, suggestedInvoiceId: null, suggestedCategory: '', counterparty: '', source: 'csv', raw: '' }, o)); }
  txn({ date: day(-12), amount: 69000, type: 'credit', ref: 'TRF771203', counterparty: 'DARB TECHNOLOGIES', verified: true, reconciledInvoiceId: invoices.find(i => i.projectId === 'pr-mcs-010').id, source: 'csv' });
  txn({ date: day(-9), amount: 66700, type: 'credit', ref: 'TRF802114', counterparty: 'TAMR HOLDING', verified: true, reconciledInvoiceId: invoices.find(i => i.projectId === 'pr-mcs-019').id, source: 'gmail' });
  txn({ date: day(-8), amount: 27600, type: 'credit', ref: 'TRF548210', counterparty: 'TAMR HOLDING', verified: true, reconciledInvoiceId: invoices.find(i => i.brandId === 'b-tamr' && i.status === 'Partially Paid')?.id || null, source: 'sms-companion' });
  txn({ date: day(-1), amount: 36000, type: 'credit', ref: 'TRF911045', counterparty: 'QAMAR TRADING', verified: false, source: 'gmail', raw: 'Credit SAR 36,000.00 to acct ****4471 from QAMAR TRADING ref TRF911045', suggestedInvoiceId: invoices.find(i => i.projectId === 'pr-mcs-014').id });
  txn({ date: day(0), amount: 36000, type: 'credit', ref: 'TRF911045', counterparty: 'QAMAR TRADING', verified: false, source: 'sms-companion', raw: 'AlRajhiBank: Credit SAR 36,000.00 acct ****4471 TRF911045', suggestedInvoiceId: invoices.find(i => i.projectId === 'pr-mcs-014').id, duplicateOf: 'tx-4' });
  txn({ date: day(-2), amount: 46000, type: 'credit', ref: 'FT3391', counterparty: 'REEF HOSPITALITY', currency: 'AED', accountId: 'acc-enbd', bank: 'Emirates NBD', verified: false, source: 'gmail', raw: 'Your account ****9025 has been credited with AED 46,000.00', suggestedInvoiceId: null });
  txn({ date: day(-1), amount: 3900, type: 'debit', ref: 'POS ADOBE', counterparty: 'ADOBE SYSTEMS', verified: false, source: 'csv', suggestedCategory: 'Software subscriptions' });
  txn({ date: day(-1), amount: 1400, type: 'debit', ref: 'CARD 7781', counterparty: 'EPIDEMIC SOUND', verified: false, source: 'sms-companion', raw: 'Purchase SAR 1,400.00 at EPIDEMIC SOUND card ****7781', suggestedCategory: 'Production expenses' });
  txn({ date: day(-3), amount: 14000, type: 'debit', ref: 'SO RENT DEC', counterparty: 'OLAYA BUSINESS CENTER', verified: true, source: 'csv', suggestedCategory: 'Office expenses', reconciledExpenseId: expenses.find(e => e.vendor === 'Olaya Business Center' && e.date > day(-30)).id });
  txn({ date: day(0), amount: 118000, type: 'debit', ref: 'PAYROLL DEC', counterparty: 'WPS PAYROLL', verified: false, source: 'api', suggestedCategory: 'Salaries' });
  txn({ date: day(-4), amount: 312, type: 'debit', ref: 'FEES', counterparty: 'AL RAJHI BANK', verified: true, source: 'csv', suggestedCategory: 'Bank charges' });

  const activity = [
    { id: 'a1', at: day(0) + 'T08:31', by: 'p-layla', text: 'Submitted "Mark exploration — v5" for internal review', projectId: 'pr-mcs-010' },
    { id: 'a2', at: day(-1) + 'T19:12', by: 'p-yousef', text: 'Uploaded hero film animatic', projectId: 'pr-mcs-008' },
    { id: 'a3', at: day(-1) + 'T11:20', by: 'client', text: 'Client comment on Marina KV route A', projectId: 'pr-mcs-008' },
    { id: 'a4', at: day(-2) + 'T10:00', by: 'p-sara', text: 'Moved Noon December calendar to Revisions', projectId: 'pr-mcs-002' },
    { id: 'a5', at: day(-3) + 'T09:05', by: 'p-khalid', text: 'Flagged blocker: printer dieline', projectId: 'pr-mcs-012' },
    { id: 'a6', at: day(-3) + 'T15:40', by: 'p-omar', text: 'Issued MCS-2612 to Darb', projectId: 'pr-mcs-011' }
  ];

  const leaveRequests = [
    { id: 'lr-1', personId: 'p-nour', type: 'Annual leave', from: day(9), to: day(12), reason: 'Family trip', status: 'pending', createdAt: day(-1) + 'T09:10' },
    { id: 'lr-2', personId: 'p-khalid', type: 'Training', from: day(14), to: day(14), reason: 'Packaging masterclass', status: 'pending', createdAt: day(0) + 'T08:40' },
    { id: 'lr-3', personId: 'p-layla', type: 'Sick leave', from: day(-4), to: day(-3), reason: '', status: 'approved', decidedBy: 'p-sara', decidedAt: day(-6) + 'T10:00', createdAt: day(-6) + 'T08:00' }
  ];
  const notifications = [
    { id: 'n-1', personId: 'p-layla', type: 'task', title: 'Amend assigned to you: MCS-003 · Client amends · round 3 colour pass', body: 'Sara Al-Dossary assigned you a Design task, due ' + day(3) + ' (round 3, client request).', link: '#pipeline/pr-mcs-003', createdAt: day(0) + 'T08:40' },
    { id: 'n-2', personId: 'p-layla', type: 'review', title: 'Marina KV — route A v3: sent to the client', body: 'By Sara Al-Dossary on MCS-008.', link: '#review', createdAt: day(-1) + 'T17:05' },
    { id: 'n-3', personId: 'p-layla', type: 'leave', title: 'Leave approved: Sick leave ' + day(-6) + ' to ' + day(-5), body: 'Approved by Sara Al-Dossary. Your capacity is updated.', link: '#workspace', createdAt: day(-6) + 'T10:00', readAt: day(-6) + 'T12:00' },
    { id: 'n-4', personId: 'p-mutlaq', type: 'leave', title: 'Leave request from Nour El-Sayed', body: 'Annual leave, ' + day(9) + ' to ' + day(12) + '. Approve or decline from the Overview.', link: '#overview', createdAt: day(-1) + 'T09:10' },
    { id: 'n-5', personId: 'p-sara', type: 'review', title: 'New design to review: Mark exploration — v5', body: 'Layla Haddad submitted it on MCS-010.', link: '#review', createdAt: day(0) + 'T08:30' },
    { id: 'n-6', personId: 'p-sara', type: 'project', title: 'Extension requested on MCS-012', body: 'Khalid Mansour asks to move the internal deadline to ' + day(4) + ': Printer dieline arrives Thursday; need two days after.', link: '#pipeline/pr-mcs-012', createdAt: day(-2) + 'T10:00' },
    { id: 'n-7', personId: 'p-rami', type: 'project', title: 'You were added to MCS-005 · December newsletter + socials', body: 'Sara Al-Dossary added you to the team; client deadline ' + day(7) + '.', link: '#pipeline/pr-mcs-005', createdAt: day(-3) + 'T11:20' }
  ];
  const extensionRequests = [
    { id: 'er1', projectId: 'pr-mcs-012', by: 'p-khalid', requestedDeadline: day(4), reason: 'Printer dieline arrives Thursday; need two days after.', at: day(-2) + 'T10:00', status: 'pending' }
  ];

  // Synthetic daily FX history (units per 1 USD) so the demo behaves like the live feed.
  const fxHistory = []; for (let d = 400; d >= 0; d--) { const dt = new Date(TODAY); dt.setDate(dt.getDate() - d); const iso = dt.toISOString().slice(0, 10); const w = Math.sin(d / 23) * 0.6 + Math.sin(d / 61) * 0.9; fxHistory.push({ date: iso, source: 'demo', rates: { USD: 1, SAR: 3.75, AED: 3.6725, EGP: +(50.2 + w + d * 0.004).toFixed(3), KWD: +(0.3075 + Math.sin(d / 40) * 0.0012).toFixed(5), EUR: +(0.92 + Math.sin(d / 33) * 0.02).toFixed(4), GBP: +(0.79 + Math.sin(d / 29) * 0.015).toFixed(4) } }); }
  const fx = { latest: fxHistory[fxHistory.length - 1], history: fxHistory };

  window.DEMO_DATA = { fx, meta: { label: 'Demo data', generatedFor: iso(TODAY) }, settings, people, brands, projects, timeEntries, submissions, invoices, expenses, transactions, activity, extensionRequests, leaveRequests, tasks, notifications };
})();
