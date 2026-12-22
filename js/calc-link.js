// Calculator dock + two-way link between calculator quotes and documents.
// The calculator sends sale prices only: costs and margins never leave it.
const CALC_SRC = 'SHIFT_calculadora.html?v=20261222m';
const _el = id => document.getElementById(id);
const _calcF = () => _el('calc-frame');
let _calcTab = false;
function _calcTop() { const d = _el('calc-dock'), n = document.querySelector('.tab-nav'); d.style.top = (d.classList.contains('full') ? n.getBoundingClientRect().bottom : n.getBoundingClientRect().top) + 'px'; }
function _calcLoad() {
  const f = _calcF();
  if (!f.getAttribute('src')) f.src = CALC_SRC;
  else if (f.contentWindow.boot) f.contentWindow.boot(); // the token may have arrived later
}
function calcPlace(full, unload) {
  const d = _el('calc-dock');
  const side = d.classList.contains('side') && !unload && !_calcTab && !full;
  _calcTab = full;
  d.className = full ? 'full' : side ? 'side' : '';
  if (unload) _calcF().removeAttribute('src');
  if (full) { _calcLoad(); calcBackLabel(); }
  _calcTop();
  if (sessionStorage.getItem('shift-mgr') === '1') _showFAB(!full && !side);
}
function calcDock(open) {
  if (_calcTab) return;
  _el('calc-dock').className = open ? 'side' : '';
  if (open) { _calcLoad(); _calcTop(); _calcF().focus(); }
  _showFAB(!open);
}
addEventListener('resize', _calcTop);
document.addEventListener('keydown', e => { if (e.key === 'Escape') calcDock(false); });
function _calcReady(fn) {
  const f = _calcF(), w = f.contentWindow;
  if (f.getAttribute('src') && w.recibir) return fn(w);
  f.addEventListener('load', () => fn(f.contentWindow), { once: true });
  _calcLoad();
}

// ── Calculator → document ────────────────────────────────────
const _CONTRACT_ES = {
  cancel: 'Si el Cliente cancela con 30 días o más de anticipación a la fecha del evento, pierde el anticipo y no se cobra el saldo. Las cancelaciones con menos de 30 días de anticipación no son reembolsables en su totalidad. Si Shift Events LLC debe cancelar por circunstancias fuera de su control, reembolsará el total en un plazo de 14 días hábiles.',
  liability: 'La responsabilidad total de Shift Events LLC conforme a este contrato no excederá el valor total del contrato. No somos responsables de daños indirectos, incidentales o consecuentes. El Cliente es responsable de que la sede y el evento cumplan con las leyes, los permisos y los reglamentos locales aplicables.'
};
// The default clauses follow the contract language. Edited clauses stay as they are.
function contractClauses() {
  const es = _el('c-lang').value === 'es';
  [['c-cancel', DEFAULT_CANCEL, _CONTRACT_ES.cancel], ['c-liability', DEFAULT_LIABILITY, _CONTRACT_ES.liability]].forEach(([id, en, sp]) => {
    const el = _el(id); if ([en, sp, ''].includes(el.value.trim())) el.value = es ? sp : en;
  });
}
function _rowsFill(listSel, add, rows) {
  const box = document.querySelector(listSel); box.innerHTML = '';
  rows.forEach(r => { add(); const inp = box.lastElementChild.querySelectorAll('input'); r.forEach((v, i) => { inp[i].value = v; }); });
}
const _formData = kind => kind === 'proposal' ? getProposalData() : kind === 'invoice' ? getInvoiceData() : getContractData();
const _calcLast = {}; // form content right after the calculator filled it
function _formBusy(kind) {
  const d = _formData(kind);
  if (_calcLast[kind] === JSON.stringify(d)) return false;
  return !!d.client || [...(d.services || []), ...(d.items || [])].some(x => x.price || x.amount) || !!(d.events || []).length;
}
function calcToDoc(kind, p) {
  if (kind === 'proposal') return calcToProposal(p);
  if (kind === 'add') return pAddPick(p);
  if (_formBusy(kind) && !confirm(_t('This form already has information. Replace it with the calculator quote?'))) return;
  const pre = { invoice: 'i', contract: 'c' }[kind];
  const set = (id, v) => { _el(id).value = v == null ? '' : v; };
  const contact = _crmLoad().find(c => p.cli && (c.name || '').trim().toLowerCase() === p.cli.trim().toLowerCase());
  const tab = { invoice: 'invoices', contract: 'contracts' }[kind];
  switchTab(tab);
  document.querySelector('#tab-' + tab + ' .builder').classList.remove('focus'); // always show the preview
  calcDock(false);
  _activeDraftId[kind] = null;
  const hadQuote = !!_el(pre + '-calc').value;
  set(pre + '-calc', p.id); set(pre + '-lang', p.lang); set(pre + '-currency', p.cur);
  if (p.cli || hadQuote) { set(pre + '-client', p.cli); set(pre + '-client-id', contact ? contact.id : ''); }
  const evName = e => e.n + (e.v ? ', ' + e.v : '');
  // Same items as the summary of the proposal. The list of events goes with the notes.
  const notes = `${p.lang === 'es' ? 'Eventos' : 'Events'}: ${p.ev.map(evName).join('; ')}\n${p.notas}`;
  if (kind === 'invoice') {
    switchInvView('build');
    set('i-date', todayISO()); set('i-due', addDaysISO(30)); set('i-tax', p.iva); set('i-notes', notes); set('i-filename', '');
    _rowsFill('#invoice-items', addInvoiceItem, p.con.map(([n, v]) => [n, 1, v]));
    calcInvoiceTotal(); forceInvoicePreview();
  } else {
    set('c-event', p.n); set('c-venue', [...new Set(p.ev.map(e => e.v).filter(Boolean))].join(', '));
    set('c-event-date', p.ev.map(e => e.d).filter(Boolean).sort()[0] || ''); set('c-terms', notes); set('c-filename', '');
    _rowsFill('#contract-items', addContractItem, [...p.con, ...(p.ivaAmt ? [[p.ivaL, p.ivaAmt]] : [])]);
    contractClauses(); calcContractDeposit(); forceContractPreview();
  }
  _calcLast[kind] = JSON.stringify(_formData(kind));
  toast(_t('Filled from the calculator'), 'ok');
}
function modalShare(by) {
  const url = _el('modal-url').textContent, es = /<html[^>]*lang="es/.test(_lastPublishHtml), who = _el('p-client').value.trim();
  const txt = es ? `Hola ${who}, aquí está tu propuesta de SHIFT Events: ${url}` : `Hi ${who}, here is your SHIFT Events proposal: ${url}`;
  const mail = (_crmLoad().find(x => x.id === _el('p-client-id').value) || {}).email || '';
  open(by === 'wa' ? 'https://wa.me/?text=' + encodeURIComponent(txt)
    : `mailto:${encodeURIComponent(mail)}?subject=${encodeURIComponent(es ? 'Tu propuesta de SHIFT Events' : 'Your SHIFT Events proposal')}&body=${encodeURIComponent(txt)}`, '_blank');
}
function calcPull(kind) { _calcReady(w => { if (!w.enviar(kind)) calcDock(true); }); }

// ── Document → calculator ────────────────────────────────────
function docToCalc(kind) {
  const d = _formData(kind);
  let iva = d.taxPct || 0;
  // The tax row goes to the calculator tax field, not to the line items.
  const keep = (n, amount) => { const t = /^(?:IVA|VAT|Tax)\b\D*([\d.]+)\s*%/i.exec(n || ''); if (t && amount) { iva = parseFloat(t[1]); return false; } return !!(n || amount); };
  const other = (d.services || []).filter(s => keep(s.name, s.price) && !(pcIsPm([s.name]) && !s.price)).map(s => ({ n: s.name || 'Service', p: s.price, el: s.desc ? [s.desc] : [], im: [] }));
  const ev = (d.events || []).map(e => ({ n: e.name, v: e.venue, d: e.date, img: e.img, g: e.items.map(it => ({ n: it.name, p: it.price, el: it.elements, ds: it.descs, u: it.units, im: it.imgs })) }));
  const items = (d.items || []).filter(i => keep(i.desc, i.amount) && !(pcIsPm([i.desc]) && !i.amount)).map(i => ({ n: i.desc || 'Service', q: i.qty || 1, p: i.unitPrice != null ? i.unitPrice : i.amount, el: [], im: [] }));
  if (other.length) ev.push({ n: d.lang === 'es' ? 'Servicios' : 'Services', v: '', d: '', g: other });
  if (items.length) ev.push({ n: d.eventName || (d.lang === 'es' ? 'Servicios' : 'Services'), v: d.venue || '', d: d.eventDate || '', g: items });
  if (!ev.length) { toast(_t('Nothing to send yet — add at least one line'), 'err'); return; }
  const tot = kind === 'proposal' ? d.services.reduce((s, x) => s + x.price, 0) + d.events.reduce((s, e) => s + e.price, 0) : d.total;
  if (!_calcTab) calcDock(true);
  _calcReady(w => w.recibir({ id: d.calc, linked: kind === 'proposal' && !!_pLink()[d.calc], n: kind === 'proposal' ? d.title : kind === 'contract' ? d.eventName : (d.lang === 'es' ? 'Factura ' : 'Invoice ') + d.invoiceNum, cli: d.client, lang: d.lang, cur: d.currency, iva, tot, ev }));
}

// Tax ("IVA 16%") and setup ("Montaje y desmontaje 16%") rows follow the other lines when a price changes.
// Invoices have the setup as a plain line, so there only the tax follows.
function _taxRow(rows, events) {
  const now = rows.map(([n, p]) => [n?.value || '', '', p?.value]), t = events ? null : pcTax(now, 0);
  const next = events ? pcAuto(now, events) : t ? now.map((r, i) => i === t.i ? [r[0], '', t.v] : r) : now;
  next.forEach((r, i) => { if (r[2] !== now[i][2]) rows[i][1].value = r[2]; });
}
// The document changed language: translate what comes from the catalog and tell its quote.
const _calcTr = l => { const w = _calcF().contentWindow; return w && w.traductor ? w.traductor(l) : x => x; };
function docLang(kind) {
  const pre = { invoice: 'i', contract: 'c' }[kind], l = _el(pre + '-lang').value;
  _calcReady(() => {
    const f = _calcTr(l), ids = kind === 'invoice' ? ['i-notes'] : ['c-event', 'c-terms'];
    document.querySelectorAll(kind === 'invoice' ? '#invoice-items tr input:first-child' : '#contract-items input').forEach(x => { if (x.type !== 'number') x.value = f(x.value); });
    ids.forEach(id => { _el(id).value = f(_el(id).value); });
    if (kind === 'invoice') scheduleInvoicePreview(); else scheduleContractPreview();
  });
}
function proposalLang() {
  scheduleProposalPreview();
  _calcReady(w => {
    const l = _el('p-lang').value, id = _el('p-calc').value;
    _pApply(pcTranslate(_pState(), _calcTr(l)));
    if (_pLink()[id] && w.idiomaDe) w.idiomaDe(id, l);
  });
}
// Full size calculator: the way back to the document in work.
let _calcFrom = 'proposals';
function calcBackLabel() {
  const es = uiLang() === 'es', b = _el('calc-back');
  const what = { proposals: es ? 'la propuesta' : 'the proposal', invoices: es ? 'la factura' : 'the invoice', contracts: es ? 'el contrato' : 'the contract' }[_calcFrom];
  const name = _calcFrom === 'proposals' ? [_el('p-client').value, _el('p-title').value].filter(Boolean).join(' · ') : _el(_calcFrom === 'invoices' ? 'i-client' : 'c-client').value;
  b.textContent = `← ${es ? 'Volver a' : 'Back to'} ${what}${name ? ': ' + name : ''}`;
}

// ── Photos inside proposal service groups ────────────────────
const GEAR = { beam: 'BEAM', spot: 'SPOT', wash: 'WASH', par: 'PAR LED', uplight: 'UPLIGHT', tube: 'LED TUBE', pinspot: 'PINSPOT', elip: 'ELLIPSOIDAL', batten: 'LED BATTEN', blinder: 'BLINDER', strobe: 'STROBE', hazer: 'HAZER', lxconsole: 'Lighting console', line: 'Line array', sub: 'Subwoofer', column: 'Column speaker', wedge: 'Monitor', console: 'Audio console', hand: 'Wireless microphone', headset: 'Headset', ant: 'Antennas', flx: 'DDJ FLX10', totem: 'Truss totem', planta: 'Generator' };
function pImgsHTML(i, j) {
  const l = _pEvents[i].items[j].imgs || [];
  return `<div class="p-ims">${l.map((x, k) => `<figure><img src="${esc(x.u)}" alt="${esc(x.n || '')}"/><button type="button" aria-label="Remove image" onclick="pImgDel(${i},${j},${k})">×</button></figure>`).join('')}
    <select aria-label="Add generic image" onchange="pImgAdd(${i},${j},new URL('img/equipo/'+this.value+'.jpg',location.href).href,GEAR[this.value])"><option value="">Add generic image</option>${Object.entries(GEAR).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>
    <button type="button" onclick="pImgUpload(${i},${j})">Upload my image</button></div>`;
}
function pImgAdd(i, j, u, n) { const it = _pEvents[i].items[j]; it.imgs = [...(it.imgs || []), { u, n: n || '' }]; pEvRender(); _pEvSync(); }
function pImgDel(i, j, k) { const it = _pEvents[i].items[j]; it.imgs = it.imgs.filter((_, x) => x !== k); pEvRender(); _pEvSync(); }
function pImgUpload(i, j) {
  const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*';
  f.onchange = async () => {
    if (!f.files[0]) return;
    try {
      const b = await createImageBitmap(f.files[0]), k = Math.min(1, 720 / Math.max(b.width, b.height)), c = document.createElement('canvas');
      c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
      pImgAdd(i, j, c.toDataURL('image/jpeg', .75), prompt(_t('Image caption (optional)'), '') || '');
    } catch (e) { toast(_t('That image could not be read'), 'err'); }
  };
  f.click();
}
async function pImgsPublish(token) {
  const up = async u => {
    if (!/^data:image\//.test(u || '')) return u;
    const h = [...new Uint8Array(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(u)))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 20);
    const name = `img/cotizaciones/${h}.jpg`;
    await publishToGitHub(name, u, 'Proposal image', token);
    return `${SITE_URL}/${name}`;
  };
  for (const e of _pEvents) {
    if (e.img) e.img = await up(e.img);
    for (const it of e.items || []) for (const x of it.imgs || []) x.u = await up(x.u);
  }
  _pEvSync();
}

// ── Buttons on top of each builder ───────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  [['invoice', 'invoice-form-pane'], ['contract', 'contract-form-pane']].forEach(([k, id]) => {
    _el(id).insertAdjacentHTML('afterbegin', `<div class="calc-row"><button type="button" onclick="calcPull('${k}')">Bring from calculator</button><button type="button" onclick="docToCalc('${k}')">Open in calculator</button></div>`);
  });
  _el('c-lang').addEventListener('change', contractClauses);
});
