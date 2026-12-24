/* Creative Review — gallery, full-screen viewer, versions, pinned comments, internal vs client feedback, approvals. */
(function () {
  const MSO = window.MSO; const { h, t, fmt, esc, store, engine: E, ui: U, icon } = MSO;
  const STATUS = { internal_review: ['Internal review', 'info'], client_review: ['Client review', 'pink'], revisions: ['Revisions', 'warn'], approved: ['Approved', 'good'], rejected: ['Rejected', 'bad'] };
  let filter = 'all', q = '';
  MSO.submissionCard = function (s, compact) {
    const [lbl, cls] = STATUS[s.status] || [s.status, ''];
    const real = s.thumb && !/^data:image\/svg/.test(s.thumb); const bc = E.brand(E.project(s.projectId)?.brandId)?.brandColor || 'var(--accent)';
    return h('div', { class: 'gcard', onclick: () => MSO.openSubmission(s.id) }, h('div', { class: 'thumb' }, real ? h('img', { src: s.thumb, alt: s.title, loading: 'lazy' }) : h('div', { class: 'ptile', style: { '--tile': bc } }, h('span', { class: 'pcode', text: E.project(s.projectId)?.code || '' }), h('div', { class: 'pv', text: 'v' + s.version }), h('div', { class: 'pk', text: (s.kind || 'image') + ' · round ' + (s.round || 1) })), h('span', { class: 'pill ' + cls, text: lbl }), s.final ? h('span', { class: 'pill lime final', html: icon('star', 'sm') + ' Final' }) : null, s.kind !== 'image' ? h('span', { class: 'pill kind', text: s.kind.toUpperCase() }) : null),
      h('div', { class: 'gmeta' }, h('div', { class: 'semi truncate', text: s.title }), compact ? h('div', { class: 'tiny muted', text: 'v' + s.version + ' · ' + fmt.date(s.submittedAt) }) : h('div', { class: 'row between tiny muted' }, h('span', { text: (E.project(s.projectId)?.code || '') + ' · v' + s.version + ' · round ' + s.round }), h('span', { class: 'row gap-sm' }, U.avatar(s.personId, 'sm'), (s.comments || []).length ? h('span', { html: icon('comment', 'sm') + ' ' + (s.comments || []).length }) : null))));
  };
  MSO.views.review = { render(page) {
    const role = MSO.role(), me = MSO.session().personId;
    let subs = store.list('submissions').filter(s => !MSO.isExternal(role) || s.personId === me || (E.project(s.projectId)?.designerIds || []).includes(me));
    page.append(MSO.pageHead(t('nav_review'), 'Every version, every comment, in one place. Client feedback stays separate from internal notes.', [role !== 'accountant' ? h('button', { class: 'btn primary sm', html: icon('upload', 'sm') + ' ' + esc(t('submit_review')), onclick: () => MSO.newSubmission() }) : null]));
    const counts = {}; subs.forEach(s => counts[s.status] = (counts[s.status] || 0) + 1);
    page.append(h('div', { class: 'row wrap between toolbar' }, U.chips([{ v: 'all', l: 'All (' + subs.length + ')' }, ...Object.entries(STATUS).map(([k, [l]]) => ({ v: k, l: l + (counts[k] ? ' (' + counts[k] + ')' : '') })), { v: 'final', l: 'Final assets' }], filter, v => { filter = v; MSO.rerender(); }), h('input', { class: 'input', style: { width: '220px', height: '32px' }, placeholder: 'Search title, project, brand…', value: q, oninput: e => { q = e.target.value; clearTimeout(page._t); page._t = setTimeout(() => MSO.rerender(), 250); } })));
    subs = subs.filter(s => filter === 'all' || (filter === 'final' ? s.final : s.status === filter)).filter(s => !q || (s.title + (E.project(s.projectId)?.name || '') + (E.brand(E.project(s.projectId)?.brandId)?.name || '')).toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
    // group by project
    const groups = {}; subs.forEach(s => (groups[s.projectId] = groups[s.projectId] || []).push(s));
    if (!subs.length) page.append(U.empty('No submissions match.'));
    for (const [pid, list] of Object.entries(groups)) { const p = E.project(pid); const card = U.card(null); card.append(h('div', { class: 'cardhead revhead', style: { cursor: 'pointer' }, onclick: () => p && MSO.openProject(pid) }, h('h3', {}, h('span', { text: p?.name || 'Unknown project' }), h('span', { class: 'code', text: p?.code || '' }), U.brandChip(p?.brandId)), h('span', { class: 'muted small', text: list.length + (list.length === 1 ? ' version' : ' versions') + ' · ' + list.filter(x => x.status === 'approved').length + ' approved' }))); const g = h('div', { class: 'gallery' }); list.forEach(s => g.append(MSO.submissionCard(s))); card.append(g); page.append(card); }
  } };

  MSO.newSubmission = async function (preset = {}) {
    const me = MSO.session().personId; const role = MSO.role();
    const mine = E.projectsComputed().filter(p => E.isOpen(p) && (!MSO.isExternal(role) || p.designerIds.includes(me)));
    const v = await MSO.prompt(t('submit_review'), [
      { k: 'projectId', label: 'Project', type: 'select', required: true, options: mine.map(p => ({ v: p.id, l: p.code + ' · ' + p.name })), full: true },
      { k: 'title', label: 'Title', required: true, full: true, placeholder: 'e.g. Launch KV — route A' },
      { k: 'kind', label: 'File type', type: 'select', options: ['image', 'pdf', 'video'].map(x => ({ v: x, l: x.toUpperCase() })) },
      { k: 'audience', label: 'Send to', type: 'select', options: [{ v: 'internal_review', l: 'Internal review first' }, { v: 'client_review', l: 'Straight to client review' }] },
      { k: 'fileUrl', label: 'File link (Drive, Figma, Frame.io…)', full: true, placeholder: 'https://' },
      { k: 'thumbData', label: 'Preview image', type: 'file', accept: 'image/*', full: true, help: 'Optional. A small JPG/PNG preview; stored with the submission.' },
      { k: 'note', label: 'Note for reviewers', type: 'textarea', full: true }
    ], Object.assign({ kind: 'image', audience: 'internal_review' }, preset));
    if (!v) return;
    const prev = store.list('submissions').filter(s => s.projectId === v.projectId); const sameTitle = prev.filter(s => s.title === v.title);
    const version = sameTitle.length ? Math.max(...sameTitle.map(s => s.version)) + 1 : 1; const round = Math.max(1, ...prev.map(s => s.round || 1));
    const thumb = v.thumbData || '';
    const s = await store.upsert('submissions', { projectId: v.projectId, personId: me, title: v.title, version, round, kind: v.kind, status: v.audience, fileUrl: v.fileUrl || '', externalUrl: v.fileUrl || '', thumb, final: false, submittedAt: new Date().toISOString(), comments: v.note ? [{ id: MSO.uid(), by: me, text: v.note, at: new Date().toISOString(), audience: 'internal' }] : [] });
    const p = E.project(v.projectId); if (p && ['Assigned', 'In Progress', 'Revisions'].includes(p.stage)) await store.upsert('projects', { id: p.id, stage: v.audience === 'client_review' ? 'Client Review' : 'Internal Review', feedbackRequestedAt: v.audience === 'client_review' ? MSO.today() : p.feedbackRequestedAt });
    store.log(`Submitted ${v.title} v${version} for review`, v.projectId); MSO.toast('Submitted for review', 'good'); MSO.openSubmission(s.id);
  };
  function placeholderThumb(title, color) { return 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="${color || '#345CFF'}"/><text x="24" y="270" font-family="Inter,Arial" font-size="22" fill="#fff" opacity=".9">${esc(title).slice(0, 28)}</text></svg>`); }

  /* Viewer */
  MSO.openSubmission = function (id) {
    let s = store.get('submissions', id); if (!s) return MSO.toast('Submission not found', 'bad');
    const role = MSO.role(), me = MSO.session().personId; const canDecide = ['ceo', 'pm'].includes(role); let audience = 'internal', compareId = null, pinMode = false, pendingPin = null;
    const scrim = h('div', { class: 'scrim viewer-scrim' }); const el = h('div', { class: 'viewer' }); scrim.append(el); document.body.append(scrim);
    const close = () => { scrim.remove(); unsub(); document.removeEventListener('keydown', onKey); }; const onKey = e => { if (e.key === 'Escape') close(); }; document.addEventListener('keydown', onKey);
    const unsub = store.subscribe(ev => { if (ev.collection === 'submissions') { s = store.get('submissions', id); if (s) draw(); else close(); } });
    function versions() { return store.list('submissions').filter(x => x.projectId === s.projectId && x.title === s.title).sort((a, b) => a.version - b.version); }
    async function addComment(text, pin) { const c = { id: MSO.uid(), by: me, text, at: new Date().toISOString(), audience }; if (pin) { c.x = pin.x; c.y = pin.y; } await store.upsert('submissions', { id, comments: [...(s.comments || []), c] }); store.log(`Commented on ${s.title} v${s.version}`, s.projectId); }
    async function setStatus(st, note) { await store.upsert('submissions', { id, status: st, round: st === 'revisions' ? (s.round || 1) + 1 : s.round }); const p = E.project(s.projectId); if (p) { const stage = st === 'approved' ? 'Approved' : st === 'revisions' ? 'Revisions' : st === 'client_review' ? 'Client Review' : st === 'rejected' ? 'Revisions' : p.stage; if (stage !== p.stage) await store.upsert('projects', { id: p.id, stage, feedbackRequestedAt: st === 'client_review' ? MSO.today() : p.feedbackRequestedAt, progress: st === 'approved' ? Math.max(p.progress, 95) : p.progress }); } if (note) await addComment(note); store.log(`${STATUS[st][0]}: ${s.title} v${s.version}`, s.projectId); MSO.toast(STATUS[st][0]); }
    function media(sub, cls) {
      const wrap = h('div', { class: 'media ' + (cls || '') });
      if (sub.kind === 'video' && sub.fileUrl && /\.(mp4|webm|mov)$/i.test(sub.fileUrl)) wrap.append(h('video', { src: sub.fileUrl, controls: true })); else if (sub.kind === 'pdf' && sub.fileUrl) wrap.append(h('iframe', { src: sub.fileUrl, title: sub.title })); else if (sub.thumb && !/^data:image\/svg/.test(sub.thumb)) wrap.append(h('img', { src: sub.thumb, alt: sub.title })); else wrap.append(h('div', { class: 'empty', style: { padding: '48px 16px' } }, h('div', { class: 'semi', text: 'No preview image for this version.' }), h('div', { class: 'tiny muted', text: sub.fileUrl ? 'Open the file link below to see it.' : 'Add a preview image or a file link when submitting.' })));
      if (sub.id === id) { (sub.comments || []).filter(c => c.x != null && (c.audience === audience || audience === 'all')).forEach((c, i) => wrap.append(h('span', { class: 'pin ' + (c.audience === 'client' ? 'client' : ''), style: { left: c.x + '%', top: c.y + '%' }, text: String(i + 1), title: c.text }))); if (pendingPin) wrap.append(h('span', { class: 'pin pending', style: { left: pendingPin.x + '%', top: pendingPin.y + '%' }, text: '+' })); wrap.onclick = e => { if (!pinMode || e.target.tagName === 'VIDEO') return; const r = wrap.getBoundingClientRect(); pendingPin = { x: +((e.clientX - r.left) / r.width * 100).toFixed(1), y: +((e.clientY - r.top) / r.height * 100).toFixed(1) }; draw(); el.querySelector('#cmt-input')?.focus(); }; }
      return wrap;
    }
    function draw() {
      el.innerHTML = ''; const p = E.project(s.projectId); const vs = versions(); const [lbl, cls] = STATUS[s.status] || [s.status, ''];
      const head = h('div', { class: 'vhead' }, h('div', { class: 'grow' }, h('div', { class: 'row gap-sm small muted' }, U.brandChip(p?.brandId), h('span', { class: 'mono', text: p?.code || '' }), h('a', { href: '#pipeline', text: p?.name || '', onclick: e => { e.preventDefault(); close(); MSO.openProject(p.id); } })), h('h2', {}, s.title, ' ', h('span', { class: 'pill ' + cls, text: lbl }), s.final ? h('span', { class: 'pill lime', text: 'Final asset' }) : null)),
        h('div', { class: 'row wrap' }, h('div', { class: 'tabs' }, ...vs.map(v => h('button', { role: 'tab', 'aria-selected': String(v.id === id), text: 'v' + v.version, onclick: () => { close(); MSO.openSubmission(v.id); } }))), vs.length > 1 ? h('select', { class: 'input', style: { width: 'auto', height: '32px' }, onchange: e => { compareId = e.target.value || null; draw(); } }, h('option', { value: '', text: t('compare') + '…' }), ...vs.filter(v => v.id !== id).map(v => h('option', { value: v.id, text: 'Compare with v' + v.version, selected: compareId === v.id }))) : null, U.linkBtn(s.fileUrl, 'Open file', 'link'), U.linkBtn(p?.figmaUrl, 'Figma', 'figma'), U.linkBtn(p?.driveUrl, 'Drive', 'drive'), h('button', { class: 'iconbtn', html: icon('x'), 'aria-label': t('close'), onclick: close })));
      const stage = h('div', { class: 'vstage' + (compareId ? ' split' : '') }); stage.append(media(s)); if (compareId) { const o = store.get('submissions', compareId); if (o) stage.append(h('div', { class: 'cmp' }, h('span', { class: 'pill', text: 'v' + o.version + ' · ' + fmt.date(o.submittedAt) }), media(o, 'other'))); }
      // side panel
      const side = h('aside', { class: 'vside' });
      const meta = h('div', { class: 'small muted row wrap gap-sm' }, U.avatar(s.personId, 'sm'), h('span', { text: U.personName(s.personId) }), '·', h('span', { text: 'v' + s.version + ' · round ' + (s.round || 1) }), '·', h('span', { text: fmt.dateTime(s.submittedAt) }));
      side.append(meta);
      // decisions
      const dec = h('div', { class: 'row wrap' });
      if (canDecide) { if (s.status === 'internal_review') dec.append(h('button', { class: 'btn primary sm', text: 'Send to client', onclick: () => setStatus('client_review') })); if (s.status !== 'approved') dec.append(h('button', { class: 'btn sm good', html: icon('check', 'sm') + ' ' + esc(t('approve')), onclick: () => setStatus('approved') })); if (!['revisions', 'rejected'].includes(s.status)) dec.append(h('button', { class: 'btn sm', text: t('request_changes'), onclick: async () => { const v = await MSO.prompt(t('request_changes'), [{ k: 'note', label: 'What needs to change?', type: 'textarea', full: true, required: true }]); if (v) setStatus('revisions', v.note); } }), h('button', { class: 'btn sm ghost danger', text: t('reject'), onclick: async () => { if (await MSO.confirm('Reject this version?', { danger: true, ok: t('reject') })) setStatus('rejected'); } })); if (s.status === 'approved') dec.append(h('button', { class: 'btn sm ' + (s.final ? '' : 'lime'), html: icon('star', 'sm') + ' ' + (s.final ? 'Unmark final' : 'Mark as final asset'), onclick: () => store.upsert('submissions', { id, final: !s.final }) })); }
      if (MSO.isExternal(role) && s.personId === me && ['revisions', 'rejected'].includes(s.status)) dec.append(h('button', { class: 'btn primary sm', text: 'Upload revised version', onclick: () => { close(); MSO.newSubmission({ projectId: s.projectId, title: s.title, kind: s.kind }); } }));
      if (canDecide || s.personId === me) dec.append(h('button', { class: 'btn sm ghost danger', html: icon('trash', 'sm'), title: t('delete'), onclick: async () => { if (await MSO.confirm('Delete this version?', { danger: true, ok: t('delete') })) store.remove('submissions', id); } }));
      side.append(dec);
      // comments
      const tabs = U.sectionTabs([{ id: 'internal', l: t('internal') + ' (' + (s.comments || []).filter(c => c.audience === 'internal').length + ')' }, { id: 'client', l: t('client') + ' (' + (s.comments || []).filter(c => c.audience === 'client').length + ')' }], audience, v => { audience = v; pendingPin = null; draw(); });
      side.append(tabs); if (audience === 'client') side.append(h('p', { class: 'tiny muted', text: 'Client-facing thread. Clients never see internal notes.' }));
      const list = h('div', { class: 'cmts' }); const cs = (s.comments || []).filter(c => c.audience === audience); let pinIdx = 0;
      cs.forEach(c => { const n = c.x != null ? ++pinIdx : null; list.append(h('div', { class: 'cmt' }, U.avatar(c.by === 'client' ? { name: 'Client', color: 'var(--pink)' } : c.by, 'sm'), h('div', {}, h('div', { class: 'who' }, U.personName(c.by), n ? h('span', { class: 'pin inline ' + (c.audience === 'client' ? 'client' : ''), text: String(n) }) : null, h('span', { class: 'when', text: fmt.dateTime(c.at) })), h('div', { class: 'txt', text: c.text })), c.by === me || canDecide ? h('button', { class: 'iconbtn xs', html: icon('x', 'sm'), title: t('delete'), onclick: () => store.upsert('submissions', { id, comments: s.comments.filter(x => x.id !== c.id) }) }) : null)); });
      if (!cs.length) list.append(U.empty('No ' + audience + ' comments yet.')); side.append(list);
      const input = h('textarea', { id: 'cmt-input', class: 'input', rows: 2, placeholder: pendingPin ? 'Describe the pinned spot…' : (audience === 'client' ? 'Log client feedback (from email, call, WhatsApp)…' : 'Add an internal note…') });
      side.append(h('div', { class: 'stack gap-sm' }, input, h('div', { class: 'row between' }, h('button', { class: 'chip' + (pinMode ? ' on' : ''), html: icon('pin', 'sm') + ' ' + (pinMode ? 'Click the design to place a pin' : 'Pin to a spot'), onclick: () => { pinMode = !pinMode; if (!pinMode) pendingPin = null; draw(); } }), h('button', { class: 'btn primary sm', text: t('comment'), onclick: async () => { const txt = input.value.trim(); if (!txt) return; await addComment(txt, pendingPin); pendingPin = null; pinMode = false; } }))));
      el.append(head, h('div', { class: 'vbody' }, stage, side));
    }
    draw(); return { close };
  };
})();
