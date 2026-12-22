// Proposal builder: compact event editor, open and append, calculator sync, versions.
// Uses globals of manager_v2.html and the pure logic of proposal-core.js at call time.

// ── State of the form ────────────────────────────────────────
const _pLink = v => { try { return JSON.parse(v ?? _el('p-link').value) || {}; } catch { return {}; } };
const _pRec = () => _proposalsLoad().find(r => r.id && r.id === _el('p-rec').value) || null;
const _pBlank = () => ({ ...Object.fromEntries(DRAFT_FIELDS.proposal.map(id => [id, ''])), 'p-title': 'Propuesta Integral de Servicios', 'p-lang': 'es', 'p-currency': 'USD',
  'p-bg': _el('p-bg').value || 'dark', 'p-ver': _el('p-ver').value || 'full', 'p-prices': _el('p-prices').value || 'package', 'p-date': todayISO(), 'p-expiry': addDaysISO(30), 'p-deposit': '50' });
function _pFill(fields, rows) {
  Object.entries(fields).forEach(([id, v]) => { const el = _el(id); if (el) el.value = v ?? ''; });
  _rowsFill('#services-list', addService, rows.length ? rows : [['', '', '']]);
  pEvLoadFromJson(); onHeroImgChange(); forceProposalPreview();
}
const _pStateOf = (f, rows) => ({ events: JSON.parse(f['p-events-json'] || '[]'), rows, link: _pLink(f['p-link'] || '{}'), cur: f['p-currency'], lang: f['p-lang'], title: f['p-title'], client: f['p-client'], notes: f['p-notes'], calc: f['p-calc'] });
const _pFieldsOf = s => ({ 'p-events-json': JSON.stringify(s.events), 'p-link': JSON.stringify(s.link), 'p-currency': s.cur, 'p-lang': s.lang, 'p-title': s.title, 'p-client': s.client, 'p-notes': s.notes });
const _pFields = () => Object.fromEntries(DRAFT_FIELDS.proposal.map(id => [id, _el(id).value]));
const _pState = () => ({ ..._pStateOf(_pFields(), _draftRows('proposal')), events: _pMode === 'events' ? _pEvents : [] });
const _pApply = s => _pFill(_pFieldsOf(s), s.rows);
function _pShow() {
  switchTab('proposals'); calcDock(false);
  document.querySelector('#tab-proposals .builder').classList.remove('focus'); // always show the preview
}
// Unsent work saves itself as a draft, so opening another proposal never loses it.
function _pAuto() {
  const d = getProposalData(), r = _pRec();
  if (!d.client && !d.events.length && !d.services.some(s => s.price)) return;
  if (r && !r.sig) return; // being opened
  if (r && r.sig === pcSig(d)) { _draftConsume('proposal'); return; }
  try { saveDraft('proposal', true); } catch (e) { console.warn('Draft not saved:', e.message); }
}
function proposalNew() { _pAuto(); _activeDraftId.proposal = null; _pFill(_pBlank(), []); _el('ps-cli').open = true; renderDraftBars(); }

// ── Open a proposal: to edit it (next version) or as a copy ──
const _pEvIn = (evs, copy) => (evs || []).map(e => ({ name: e.name || '', venue: e.venue || '', date: e.date || '', startTime: e.startTime || '', img: e.img || '', ...(e.cal && !copy ? { cal: e.cal } : {}),
  items: (Array.isArray(e.items) && e.items.length ? e.items : e.price || (e.equipment || []).length ? [{ name: 'Production Package', price: e.price, elements: e.equipment }] : [])
    .map(it => ({ name: it.name || '', price: it.price != null ? String(it.price) : '', elements: (it.elements || []).map((x, i) => pcJoin(x, it.descs && it.descs[i], it.units && it.units[i])).join('\n'), imgs: it.imgs || [], ...(it.cal && !copy ? { cal: it.cal } : {}) })) }));
function proposalOpen(id, copy, ver) {
  const all = _proposalsLoad(), r = all.find(x => x.id === id);
  if (!r) return;
  _pAuto();
  const draft = !copy && ver == null && _draftsLoad().find(d => d.type === 'proposal' && d.fields['p-rec'] === id);
  if (draft) { resumeDraft(draft.id); return; }
  const s = ver == null ? r : r.versions[ver];
  _pShow(); _activeDraftId.proposal = null;
  _pFill({ ..._pBlank(), 'p-client': r.client, 'p-company': r.company, 'p-title': r.title, 'p-currency': r.currency || 'USD', 'p-lang': r.lang || 'es', 'p-calc': r.calc, 'p-bg': r.bg || 'dark', 'p-ver': r.ver || 'full', 'p-prices': 'package',
    ...(s.form || {}), 'p-events-json': JSON.stringify(_pEvIn(s.events, copy)), 'p-rec': copy ? '' : id, 'p-filename': copy ? '' : r.filename,
    ...(copy ? { 'p-calc': '', 'p-link': '', 'p-date': todayISO(), 'p-expiry': addDaysISO(30) } : {}) },
    s.form ? s.form.rows : (s.services || []).map(x => [x.name || '', x.desc || '', x.price || '']));
  if (!copy && ver == null && !r.sig) { r.sig = pcSig(getProposalData()); _proposalsSave(all); pStatus(); } // sent before versions existed
  _el('ps-cli').open = !!copy; renderDraftBars();
  toast(_t(copy ? 'Copy ready: change the client and publish' : 'Proposal open: edit it and send the new version'), 'ok');
}
const reuseProposal = id => proposalOpen(id, true);

// ── Versions ─────────────────────────────────────────────────
function _pVer() { const r = _pRec(); if (!r) return { r, v: 1, dirty: true }; const dirty = r.sig !== pcSig(getProposalData()); return { r, dirty, v: (r.v || 1) + (dirty ? 1 : 0) }; }
const _pDoc = () => { const { v } = _pVer(); return { ...getProposalData(), v }; };
// Where this version goes. A page already sent is never overwritten by different content.
function _pTarget(d) {
  const { r, v, dirty } = _pVer(), typed = _el('p-filename').value.trim().replace(/[^\w.-]+/g, '_') || autoProposalFilename(d);
  if (r && !dirty) return { v, filename: r.filename };
  const taken = _proposalsLoad().flatMap(x => [x.filename, ...(x.versions || []).map(y => y.filename)]);
  let filename = r ? pcFileV(taken.includes(typed) ? r.filename : typed, taken.includes(typed) ? v : 1) : typed;
  if (taken.includes(filename)) filename = filename.replace(/(\.html)?$/i, '_' + Date.now().toString(36).toUpperCase() + '.html');
  return { v, filename };
}
const _pDate = iso => iso ? new Date(iso + 'T12:00:00').toLocaleDateString(uiLang() === 'es' ? 'es-MX' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
function saveProposalRecord(d, url, filename, v) {
  const all = _proposalsLoad(), old = all.find(r => r.id === _el('p-rec').value), up = old && v > (old.v || 1);
  const { 'p-events-json': _, ...form } = _pFields();
  const snap = o => ({ v: o.v || 1, date: o.date, amount: o.amount, currency: o.currency, url: o.url, filename: o.filename, services: o.services, events: o.events, form: o.form });
  const rec = { ...(old || {}), id: old ? old.id : 'prop_' + Date.now(), client: d.client || '', company: d.company || '', title: d.title || '', filename, url,
    date: d.proposalDate || todayISO(), expiry: d.expiryDate || '', amount: pcCent([...d.services, ...d.events].reduce((s, x) => s + (parseFloat(x.price) || 0), 0)),
    services: d.services.filter(s => s.name || s.price), events: d.events, currency: d.currency || 'USD', calc: d.calc || '', bg: d.bg, ver: d.ver, lang: d.lang || 'en',
    status: old && !up ? old.status : 'sent', signedDate: old && !up ? old.signedDate : null, created: old ? old.created : Date.now(),
    v, sig: pcSig(d), form: { ...form, rows: _draftRows('proposal') }, versions: up ? [snap(old), ...(old.versions || [])] : (old && old.versions) || [] };
  const list = [rec, ...all.filter(r => r !== old)];
  // ponytail: each version keeps its content in localStorage; when it is full the old ones keep date, total and link only
  try { _proposalsSave(list); } catch { _proposalsSave(list.map(r => ({ ...r, versions: (r.versions || []).map(({ services, events, form, ...x }) => x) }))); }
  _el('p-rec').value = rec.id; _el('p-filename').value = filename;
  toast('Proposal record saved ✓', 'ok');
}
function pStatus() {
  const { r, v, dirty } = _pVer(), es = uiLang() === 'es', d = getProposalData(), linked = Object.keys(_pLink()).length > 0;
  const ev = d.events.length, set = (id, s) => { _el(id).textContent = s; };
  set('p-status', !r ? (es ? 'Sin enviar' : 'Not sent') + (linked ? es ? '. Sigue los cambios de la calculadora' : '. Follows the calculator' : '')
    : dirty ? (es ? `Hay cambios. Sale como versión ${v}` : `Changed. Goes out as version ${v}`) : (es ? `Versión ${v}, enviada el ` : `Version ${v}, sent `) + _pDate(r.date));
  set('p-publish', v > 1 && dirty ? (es ? `↑ Enviar versión ${v}` : `↑ Send version ${v}`) : es ? '↑ Publicar' : '↑ Publish');
  set('ps-cli-s', [d.client, d.city].filter(Boolean).join(' · '));
  set('ps-ev-s', ev ? ev + (es ? ev > 1 ? ' eventos' : ' evento' : ev > 1 ? ' events' : ' event') : '');
  set('ps-ds-s', [_el('p-bg'), _el('p-ver')].map(x => x.selectedOptions[0]?.textContent).join(' · '));
  set('ps-tm-s', `${d.depositPct}% · ${es ? 'vence' : 'valid to'} ${_pDate(d.expiryDate)}`);
  const list = r ? [r, ...(r.versions || [])] : [];
  _el('ps-ver').hidden = !r; set('ps-ver-s', String(list.length));
  _el('p-versions').innerHTML = list.map((x, i) => {
    const prev = list[i + 1], df = prev && prev.currency === x.currency ? pcCent(x.amount - prev.amount) : 0;
    return `<div class="pv no-i18n"><div><b>${es ? 'Versión' : 'Version'} ${x.v || 1}</b> <span>${esc(_pDate(x.date))}</span></div><div>${docMoney(x.amount)} ${esc(x.currency || '')}${df ? ` <span>${df > 0 ? '+' : ''}${docMoney(df)}</span>` : ''}</div>
      <div><a href="${esc(x.url)}" target="_blank" rel="noopener">${es ? 'Abrir' : 'Open'}</a><button type="button" onclick="navigator.clipboard.writeText('${esc(x.url)}').then(()=>toast(_t('Link copied'),'ok'))">${es ? 'Copiar link' : 'Copy link'}</button>${i && x.events ? `<button type="button" onclick="proposalOpen('${esc(r.id)}',false,${i - 1})">${es ? 'Volver a usar' : 'Use again'}</button>` : ''}</div></div>`;
  }).join('');
  const sel = _el('p-open'), html = `<option value="">${es ? 'Abrir una propuesta enviada' : 'Open a sent proposal'}</option>` + _proposalsLoad().map(x => `<option value="${esc(x.id)}">${esc([x.client, x.title, 'V' + (x.v || 1), _pDate(x.date)].filter(Boolean).join(' · '))}</option>`).join('');
  if (sel.dataset.h !== html) { sel.innerHTML = html; sel.dataset.h = html; }
  sel.value = r ? r.id : '';
}

// ── Calculator link ──────────────────────────────────────────
// The calculator calls this after each change. It updates proposals not sent yet
// (the open form and the drafts). A published page never changes by itself.
function calcSync(p) {
  if (!p.ev.length) return '';
  const es = uiLang() === 'es', n = { hit: 0, kept: 0, err: 0 };
  const run = s => { const r = pcMerge(s, p, _calcTr); if (r.err) { n.err++; return null; } n.kept += r.kept; if (r.changed) n.hit++; return r.changed ? r.state : null; };
  const open = !!_pLink()[p.id];
  if (open) { const s = run(_pState()); if (s) _pApply(s); }
  let any = open, dirty = false;
  const drafts = _draftsLoad().map(d => {
    if (d.type !== 'proposal' || d.id === _activeDraftId.proposal || !_pLink(d.fields['p-link'] || '{}')[p.id]) return d;
    any = true;
    const s = run(_pStateOf(d.fields, d.rows)); if (!s) return d;
    dirty = true;
    return { ...d, fields: { ...d.fields, ..._pFieldsOf(s) }, rows: s.rows, savedAt: Date.now() };
  });
  if (dirty) { _draftsSave(drafts); renderDraftBars(); }
  if (n.err) return es ? 'La propuesta está en otra moneda y tiene precios a mano. No se actualizó.' : 'The proposal uses another currency and has manual prices. It was not updated.';
  if (n.hit) return (es ? 'Propuesta sin enviar actualizada.' : 'Unsent proposal updated.') + (n.kept ? es ? ` Precios que cambiaste a mano y se quedaron: ${n.kept}.` : ` Manual prices kept: ${n.kept}.` : '');
  const sent = !any && _proposalsLoad().find(r => r.calc === p.id && Math.abs(r.amount - p.tot) >= 1);
  return sent ? es ? `Ya enviaste la versión ${sent.v || 1}. Con Mandar propuesta sale la versión ${(sent.v || 1) + 1}.` : `Version ${sent.v || 1} is already sent. Send proposal makes version ${(sent.v || 1) + 1}.` : '';
}
function calcToProposal(p) {
  const old = _proposalsLoad().find(r => r.calc === p.id), linked = !!_pLink()[p.id];
  if (!linked) {
    _pAuto();
    const draft = _draftsLoad().find(d => d.type === 'proposal' && d.fields['p-calc'] === p.id && _pLink(d.fields['p-link'] || '{}')[p.id]);
    if (draft) resumeDraft(draft.id);
    else if (old && old.form && _pLink(old.form['p-link'] || '{}')[p.id]) proposalOpen(old.id);
    else {
      _activeDraftId.proposal = null;
      _pFill({ ..._pBlank(), 'p-title': '', 'p-calc': p.id, 'p-expiry': p.expira, ...(old ? { 'p-rec': old.id, 'p-title': old.title, 'p-client': old.client, 'p-company': old.company, 'p-filename': old.filename, 'p-bg': old.bg || 'dark', 'p-ver': old.ver || 'full' } : {}) }, []);
    }
  }
  _pShow();
  if (!_pPut(p)) return;
  const c = _crmLoad().find(x => p.cli && (x.name || '').trim().toLowerCase() === p.cli.trim().toLowerCase());
  if (c) _el('p-client-id').value = c.id;
  _el('ps-cli').open = !_el('p-client').value;
  toast(_t('Filled from the calculator'), 'ok');
}
function _pPut(p) {
  const r = pcMerge(_pState(), p, _calcTr);
  if (r.err) { toast(_t('The quote and the proposal use different currencies. Change the currency in the calculator first'), 'err'); return false; }
  if (r.changed) _pApply(r.state);
  return true;
}
// An added quote speaks the language of the proposal; the main quote sets it.
function calcLang(id) {
  const f = [_pFields(), ..._draftsLoad().filter(d => d.type === 'proposal').map(d => d.fields)].find(x => _pLink(x['p-link'] || '{}')[id]);
  return f && f['p-calc'] !== id ? f['p-lang'] : undefined;
}
function _pAdd(p) {
  const w = _calcF().contentWindow;
  if (p.id !== _el('p-calc').value && w.paqueteDe) p = w.paqueteDe(p.id, _el('p-lang').value);
  _pShow();
  if (_pPut(p)) { _el('ps-ev').open = true; toast(_t('Events added to the proposal'), 'ok'); }
}
// One small list to choose from: a proposal to add to, or a quote to bring.
function _pPick(title, rows) {
  const d = _el('p-pick');
  d.innerHTML = `<h3>${esc(_t(title))}</h3>${rows.map((r, i) => `<button type="button" class="no-i18n" data-i="${i}"><b>${esc(r.t)}</b><span>${esc(r.s)}</span></button>`).join('') || `<p>${esc(_t('Nothing here yet'))}</p>`}<button type="button" data-i="x">${esc(_t('Cancel'))}</button>`;
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return; d.close(); if (rows[b.dataset.i]) rows[b.dataset.i].f(); };
  d.showModal();
}
function pAddPick(p) {
  const d = getProposalData(), cur = _el('p-rec').value, act = _activeDraftId.proposal;
  _pPick('Add these events to', [
    ...(d.client || d.events.length ? [{ t: [d.client, d.title].filter(Boolean).join(' · '), s: _t('Open now'), f: () => _pAdd(p) }] : []),
    ..._draftsLoad().filter(x => x.type === 'proposal' && x.id !== act).map(x => ({ t: x.name, s: _t('Not sent'), f: () => { _pAuto(); resumeDraft(x.id); _pAdd(p); } })),
    ..._proposalsLoad().filter(x => x.id !== cur).map(x => ({ t: [x.client, x.title].filter(Boolean).join(' · '), s: `V${x.v || 1} · ${_pDate(x.date)}`, f: () => { proposalOpen(x.id); _pAdd(p); } }))]);
}
function pAddFromCalc() {
  _calcReady(async w => {
    for (let i = 0; i < 40; i++) {
      const l = w.lista && w.lista();
      if (l) return _pPick('Add events from this quote', l.map(q => ({ t: q.n, s: q.s, f: () => { const p = w.paqueteDe(q.id); p.ev.length ? _pAdd(p) : toast(_t('That quote has no events'), 'err'); } })));
      await new Promise(r => setTimeout(r, 100));
    }
    calcDock(true);
  });
}

// ── Event editor: one closed row per event, one row per service ──
const _pUnit = () => _el('p-prices').value === 'unit';
const _pBtn = (f, label, t = '×') => `<button type="button" class="pe-x" aria-label="${esc(_t(label))}" title="${esc(_t(label))}" onclick="${f}">${t}</button>`;
function _pEvPaint() { pEvRender(); _pEvSync(); }
function pEvAdd() { _pEvents.push({ name: '', venue: '', date: '', startTime: '', o: true, items: [] }); _pEvPaint(); }
function pEvRemove(i) { if (_pEvents[i].name && !confirm(_t('Remove this event from the proposal?'))) return; _pEvents.splice(i, 1); _pEvPaint(); }
function pEvCopy(i) { _pEvents.splice(i + 1, 0, { ..._pEvIn([{ ..._pEvents[i], items: _pEvents[i].items.map(it => ({ ...it, elements: it.elements ? it.elements.split('\n') : [] })) }], true)[0], o: true }); _pEvPaint(); }
function pEvSet(i, k, v) { if (_pEvents[i]) { _pEvents[i][k] = v; if (k !== 'startTime') _pEvHead(i); _pEvSync(); } }
function pEvItemAdd(i, name, price) { _pEvents[i].items.push({ name: name || '', price: price != null ? String(price) : '', elements: '', o: true }); _pEvPaint(); }
function pEvItemRemove(i, j) { _pEvents[i].items.splice(j, 1); _pEvPaint(); }
function pEvItemSet(i, j, k, v) { const it = _pEvents[i] && _pEvents[i].items[j]; if (!it) return; it[k] = v; _pEvHead(i); _pEvSync(); }
function pEvTog(i, j) { const it = _pEvents[i].items[j]; it.o = !it.o; pEvRender(); }
function pEvLine(i, j, k, f, v) {
  const it = _pEvents[i].items[j] = pcSetLine(_pEvents[i].items[j], k, f, v);
  _el(`pev-p-${i}-${j}`).value = it.price;
  const a = _el(`pev-a-${i}-${j}-${k}`); if (a) a.textContent = docMoney(pcAmt(pcLines(it.elements)[k]));
  _pEvHead(i); _pEvSync();
}
function _pDescHTML(i, j, k, l) {
  const on = !!l.d && l.d[0] !== '~';
  return `<div class="pe-d"><label><input type="checkbox" ${on ? 'checked' : ''} onchange="pEvDescShow(${i},${j},${k},this)"/>${esc(_t('Description'))}</label><textarea rows="2" ${on ? '' : 'hidden'} aria-label="${esc(_t('Description'))}" oninput="pEvLine(${i},${j},${k},'d',this.value.replace(/\\s*\\n\\s*/g,' '))">${esc(l.d.replace(/^~/, ''))}</textarea></div>`;
}
// Show or hide the description of one kind of equipment, in every event where it appears.
function pEvDescShow(i, j, k, box) {
  const l = pcLines(_pEvents[i].items[j].elements)[k], area = box.closest('.pe-d').querySelector('textarea');
  if (!l.d.replace(/^~/, '').trim()) { area.hidden = !box.checked; if (box.checked) area.focus(); return; }
  const flip = x => x.n !== l.n || !x.d ? x : { ...x, d: (box.checked ? '' : '~') + x.d.replace(/^~/, '') };
  _pEvents = _pEvents.map(e => ({ ...e, items: e.items.map(it => ({ ...it, elements: pcLines(it.elements).map(flip).map(pcText).join('\n') })) }));
  _pEvPaint();
  _el('p-events-list').querySelector(`[data-l="${i}-${j}-${k}"]`)?.closest('.pe-l').querySelector('.pe-d input').focus({ preventScroll: true });
}
function pEvLineAdd(i, j) { const it = _pEvents[i].items[j], k = pcLines(it.elements).length; _pEvents[i].items[j] = { ...pcSetLine(it, k, 'n', ''), o: true }; _pEvPaint(); _el('p-events-list').querySelector(`[data-l="${i}-${j}-${k}"]`)?.focus(); }
function pEvLineDel(i, j, k) { _pEvents[i].items[j] = pcSetLine(_pEvents[i].items[j], k, null); _pEvPaint(); }
function pEvOpenServicePicker(i) { _pEventIdx = i; rcOpenPicker('p-event-service'); }
function pEvOpenItemPicker(i, j) { _pEventIdx = i; _pItemIdx = j; rcOpenPicker('p-event'); }
function pEvAddServiceFromRC(name, price) { if (_pEvents[_pEventIdx]) pEvItemAdd(_pEventIdx, name, price || ''); }
function pEvAddEquip(name, qty, price, desc) {
  const it = _pEvents[_pEventIdx] && _pEvents[_pEventIdx].items[_pItemIdx]; if (!it) return;
  const k = pcLines(it.elements).length, line = pcSetLine(pcSetLine(pcSetLine(it, k, 'n', name), k, 'q', String(qty)), k, 'd', (desc || '').replace(/\s*\n\s*/g, ' '));
  _pEvents[_pEventIdx].items[_pItemIdx] = { ...(_pUnit() && price ? pcSetLine(line, k, 'u', price) : line), o: true };
  _pEvPaint();
}
const _pEvSub = e => [_pDate(e.date), e.venue].filter(Boolean).join(' · ');
function _pEvHead(i) { const e = _pEvents[i]; _el('pev-n-' + i).textContent = e.name || _t('Event name'); _el('pev-s-' + i).textContent = _pEvSub(e); _el('pev-total-' + i).textContent = docMoney(_pEvTotal(e)); }
function _pLinesHTML(i, j, it) {
  const unit = _pUnit(), ls = pcLines(it.elements), inp = (k, f, v, a) => `<input value="${esc(v ?? '')}" oninput="pEvLine(${i},${j},${k},'${f}',this.value)" ${a}/>`;
  return `<div class="pe-lines${unit ? ' unit' : ''}">${ls.length ? `<div class="pe-l pe-h"><span>Qty</span><span>Item</span>${unit ? '<span>Unit price</span><span>Amount</span>' : ''}<span></span></div>` : ''}
    ${ls.map((l, k) => `<div class="pe-l">${inp(k, 'q', l.q, `inputmode="decimal" aria-label="${esc(_t('Qty'))}"`)}${inp(k, 'n', l.n, `data-l="${i}-${j}-${k}" aria-label="${esc(_t('Item'))}"`)}${unit ? inp(k, 'u', l.u, `type="number" min="0" step="0.01" aria-label="${esc(_t('Unit price'))}"`) + `<span class="no-i18n" id="pev-a-${i}-${j}-${k}">${docMoney(pcAmt(l))}</span>` : ''}${_pBtn(`pEvLineDel(${i},${j},${k})`, 'Remove line')}${_pDescHTML(i, j, k, l)}</div>`).join('')}
    <div class="pe-act"><button type="button" onclick="pEvLineAdd(${i},${j})">+ Line</button><button type="button" onclick="pEvOpenItemPicker(${i},${j})">From rate card</button></div>${pImgsHTML(i, j)}</div>`;
}
function pEvRender() {
  const el = _el('p-events-list'); if (!el) return;
  _pEvents.forEach(_pEvNormalize);
  el.innerHTML = _pEvents.map((e, i) => `<details class="pe" ${e.o ? 'open' : ''} ontoggle="_pEvents[${i}]&&(_pEvents[${i}].o=this.open)">
    <summary class="no-i18n"><span class="pe-num">${i + 1}</span><span class="pe-t"><b id="pev-n-${i}">${esc(e.name || _t('Event name'))}</b><small id="pev-s-${i}">${esc(_pEvSub(e))}</small></span><b class="pe-p" id="pev-total-${i}">${docMoney(_pEvTotal(e))}</b></summary>
    <div class="pe-b">
      <div class="pe-f"><label>Name<input value="${esc(e.name)}" oninput="pEvSet(${i},'name',this.value)"/></label><label>Venue<input value="${esc(e.venue)}" oninput="pEvSet(${i},'venue',this.value)"/></label>
        <label>Date<input type="date" value="${esc(e.date)}" onchange="pEvSet(${i},'date',this.value)"/></label><label>Start<input type="time" value="${esc(e.startTime)}" onchange="pEvSet(${i},'startTime',this.value)"/></label></div>
      ${e.items.map((it, j) => { const n = pcLines(it.elements).length; return `<div class="pe-g"><div class="pe-gh"><button type="button" class="pe-tg" aria-expanded="${!!it.o}" aria-label="${esc(_t('Show items'))}" onclick="pEvTog(${i},${j})"><i></i>${n || ''}</button>
        <input value="${esc(it.name)}" oninput="pEvItemSet(${i},${j},'name',this.value)" placeholder="Audio System / Lighting / Personnel…" aria-label="${esc(_t('Service'))}"/>
        <input type="number" step="0.01" id="pev-p-${i}-${j}" value="${esc(it.price)}" oninput="pEvItemSet(${i},${j},'price',this.value)" placeholder="0" aria-label="${esc(_t('Price'))}"/>${_pBtn(`pEvItemRemove(${i},${j})`, 'Remove service')}</div>${it.o ? _pLinesHTML(i, j, it) : ''}</div>`; }).join('')}
      <div class="pe-act"><button type="button" onclick="pEvItemAdd(${i})">+ Service</button><button type="button" onclick="pEvOpenServicePicker(${i})">From rate card</button><span></span><button type="button" onclick="pEvCopy(${i})">Duplicate event</button><button type="button" onclick="pEvRemove(${i})">Remove event</button></div>
    </div></details>`).join('');
}
// Other charges: name, description and price in one row
function addService() {
  const row = document.createElement('div'); row.className = 'svc-row';
  row.innerHTML = `<input class="f-input" name="svc-name" placeholder="Service name" aria-label="${esc(_t('Service name'))}" oninput="scheduleProposalPreview()"/><input class="f-input" name="svc-desc" placeholder="Description" aria-label="${esc(_t('Description'))}" oninput="scheduleProposalPreview()"/><input class="f-input" type="number" step="0.01" name="svc-price" placeholder="0" aria-label="${esc(_t('Price'))}" oninput="updateProposalTotal();scheduleProposalPreview()"/>${_pBtn('removeService(this)', 'Remove')}`;
  _el('services-list').append(row);
}
// Setup and strike for a proposal made by hand. The amount follows the subtotal.
function pAddSetup() {
  const rows = _draftRows('proposal').filter(r => r.some(v => String(v || '').trim())), es = _el('p-lang').value === 'es';
  const has = [...document.querySelectorAll('#services-list [name="svc-name"]')].find(x => PC_SET.test(x.value.trim()));
  if (has) { has.focus(); return; }
  const at = rows.findIndex(r => PC_TAX.test((r[0] || '').trim())), i = at < 0 ? rows.length : at;
  _rowsFill('#services-list', addService, [...rows.slice(0, i), [es ? 'Mano de obra de montaje y desmontaje 16%' : 'Setup & Strike Labor 16%', es ? 'Personal general para carga, montaje, desmontaje y maniobras' : 'General labor for load in, setup, strike and load out', '0'], ...rows.slice(i)]);
  updateProposalTotal(); scheduleProposalPreview();
}
function removeService(btn) {
  const row = btn.closest('.svc-row');
  if (_el('services-list').children.length > 1) row.remove(); else row.querySelectorAll('input').forEach(i => { i.value = ''; });
  updateProposalTotal(); scheduleProposalPreview();
}
