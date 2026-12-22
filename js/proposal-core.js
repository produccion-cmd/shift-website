// Pure proposal logic, no DOM. Tested in tests/proposal-core.test.mjs.
// 1. Equipment lines carry description and unit price inside the text: "12 × Beam | Tight beam @$85".
//    A description that starts with ~ is saved but the client does not see it.
// 2. A calculator quote merges into a proposal. Each calculated value keeps a
//    baseline ("cal"), so a value edited by hand is never overwritten.
const pcNum = v => parseFloat(String(v ?? '').replace(/,/g, '')) || 0;
const pcCent = n => Math.round((n + Number.EPSILON) * 100) / 100;
const pcHash = s => { let h = 5381; for (const c of String(s ?? '')) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); };

// ── Lines ────────────────────────────────────────────────────
function pcLine(s) {
  const m = /\s*@\s?\$\s?([\d,]*\.?\d+)\s*$/.exec(s || ''), [t, ...d] = (m ? s.slice(0, m.index) : String(s || '')).split(/\s\|\s?/);
  const a = /^\s*(\d[\d.,]*)\s*[x×]\s*(.*)$/i.exec(t);
  return { q: a ? a[1] : '', n: a ? a[2] : t.trim(), u: m ? pcNum(m[1]) : null, d: d.join(' '), t: t.trim() };
}
const pcLines = els => els ? String(els).split('\n').map(pcLine) : [];
const pcText = l => ((l.q !== '' ? l.q + ' × ' : '') + l.n || ' ') + (l.d ? ' | ' + l.d : '') + (l.u != null ? ' @$' + l.u : '');
const pcJoin = (t, d, u) => t + (d ? ' | ' + d : '') + (u != null ? ' @$' + u : '');
const pcAmt = l => l.u == null ? 0 : pcCent((l.q === '' ? 1 : pcNum(l.q)) * l.u);
// Change, add (k = length) or delete (field null) one line. The service price moves with
// the line, so a package price typed by hand keeps its difference.
function pcSetLine(it, k, field, v) {
  const ls = pcLines(it.elements), old = ls[k] || { q: '', n: '', d: '', u: null }, had = ls.some(l => l.u != null);
  const l = field ? { ...old, [field]: field === 'u' ? (String(v).trim() === '' ? null : pcNum(v)) : v } : null;
  const next = l ? [...ls.slice(0, k), l, ...ls.slice(k + 1)] : ls.filter((_, i) => i !== k);
  const now = l ? pcAmt(l) : 0, priced = old.u != null || (l && l.u != null);
  const same = x => (x.n || '').trim().toLowerCase() === old.n.trim().toLowerCase();
  return { ...it, elements: next.map(pcText).join('\n'),
    price: !priced ? it.price : String(had ? pcCent(pcNum(it.price) + now - pcAmt(old)) : now),
    imgs: !old.n.trim() ? it.imgs : !l ? (it.imgs || []).filter(x => !same(x)) : field === 'n' ? (it.imgs || []).map(x => same(x) ? { ...x, n: v } : x) : it.imgs };
}

// ── Tax row: "IVA 16%" follows the other lines ───────────────
const PC_TAX = /^(?:IVA|VAT)\s+([\d.]+)%$/i;
const pcEvTotal = e => (e.items || []).reduce((s, it) => s + pcNum(it.price), 0);
function pcTax(rows, base) {
  const at = rows.flatMap((r, i) => PC_TAX.test((r[0] || '').trim()) ? [i] : []);
  if (at.length !== 1) return null;
  const sum = rows.reduce((s, r, i) => i === at[0] ? s : s + pcNum(r[2]), base);
  return { i: at[0], v: String(Math.round(sum * parseFloat(PC_TAX.exec(rows[at[0]][0].trim())[1])) / 100) };
}

// ── Setup row: "Setup & Strike Labor 16%" is a share of the events ──
const PC_SET = /^(?:Montaje y desmontaje|Montaje, desmontaje y logística|Mano de obra de montaje y desmontaje|Setup and strike|Setup, strike and logistics|Setup & Strike Labor)\s+([\d.]+)%$/i;
const pcIsSet = r => PC_SET.test((r[0] || '').trim());
const PC_PM = /^(?:Coordinaci[oó]n de producci[oó]n|Production Management)$/i;
const pcIsPm = r => PC_PM.test((r[0] || '').trim());
// Equipment, crew or transport: the calculator says which one. Services made by hand go by name.
const pcKind = it => (it.cal && it.cal.t) || (/^(?:personal|crew|staff|t[ée]cnic|technical crew|operador|operator)/i.test((it.name || '').trim()) ? 'crew'
  : /^(?:transport|traslado|log[ií]stic|vi[aá]tic|travel)/i.test((it.name || '').trim()) ? 'mov' : 'eq');
// The setup charge does not include the discount, production management, the tax or itself.
const PC_ADJ = /^(?:Ajuste de paquete|Package adjustment)$/i; // package price above the sum of the unit prices
const pcAfter = r => pcIsSet(r) || PC_ADJ.test((r[0] || '').trim()) || PC_TAX.test((r[0] || '').trim()) || pcIsPm(r) || pcNum(r[2]) < 0;
const pcSubtotal = (rows, events) => pcCent(rows.reduce((s, r) => pcAfter(r) ? s : s + pcNum(r[2]), events.reduce((n, e) => n + pcEvTotal(e), 0)));
// Rows with the setup and tax amounts up to date.
function pcAuto(rows, events) {
  const at = rows.flatMap((r, i) => pcIsSet(r) ? [i] : []), sub = pcSubtotal(rows, events);
  const a = at.length !== 1 ? rows : rows.map((r, i) => i === at[0] ? [r[0], r[1], String(Math.round(sub * parseFloat(PC_SET.exec(r[0].trim())[1]) / 100))] : r);
  const tax = pcTax(a, events.reduce((n, e) => n + pcEvTotal(e), 0));
  return tax ? a.map((r, i) => i === tax.i ? [r[0], r[1], tax.v] : r) : a;
}

// ── Change of language: f translates one text ────────────────
function pcTranslate(s, f) {
  const line = l => ({ ...l, n: f(l.n), d: l.d[0] === '~' ? '~' + f(l.d.slice(1)) : f(l.d) }), name = n => n ? pcText(line(pcLine(n))) : n;
  const item = it => {
    const own = it.cal && _pcSum(it) !== it.cal.s, im = it.cal && _pcImg(it.imgs) === it.cal.im;
    const t = { ...it, name: name(it.name), elements: it.elements ? pcLines(it.elements).map(line).map(pcText).join('\n') : it.elements, imgs: (it.imgs || []).map(x => ({ ...x, n: f(x.n) })) };
    return it.cal ? { ...t, cal: { ...it.cal, n: name(it.cal.n), s: own ? it.cal.s : _pcSum(t), im: im ? _pcImg(t.imgs) : it.cal.im } } : t;
  };
  const link = Object.fromEntries(Object.entries(s.link).map(([id, L]) => [id, { ...L, t: f(L.t), s: f(L.s), dl: f(L.dl), ...(L.f ? { f: { ...L.f, n: f(L.f.n), no: f(L.f.no) } } : {}) }]));
  return { ...s, link, title: f(s.title), notes: f(s.notes), rows: s.rows.map(r => [f(r[0]), f(r[1]), r[2]]),
    events: s.events.map(e => ({ ...e, name: f(e.name), items: e.items.map(item), ...(e.cal ? { cal: { ...e.cal, n: f(e.cal.n) } } : {}) })) };
}

// ── Calculator quote → proposal ──────────────────────────────
// Descriptions stay out of the sum: showing or editing one is not a price edit.
const _pcSum = it => pcHash(it.price + '|' + pcLines(it.elements).map(l => pcText({ ...l, d: '' })).join('\n')), _pcImg = l => pcHash(JSON.stringify(l || []));
function _pcItem(g) {
  const it = { name: g.n, price: String(g.p), elements: g.el.map((s, i) => pcJoin(s, g.ds && g.ds[i], g.u && g.u[i])).join('\n'), imgs: g.im || [] };
  return { ...it, cal: { k: g.k, ...(g.t ? { t: g.t } : {}), n: g.n, s: _pcSum(it), im: _pcImg(it.imgs) } };
}
const _pcEvent = (p, e) => ({ name: e.n, venue: e.v, date: e.d, startTime: '', img: e.img, items: e.g.map(_pcItem),
  cal: { c: p.id, e: e.id, n: e.n, v: e.v, d: e.d, im: pcHash(e.img), ks: e.g.map(g => g.k) } });
// New lines from the calculator, with the descriptions the user already has.
function _pcKeepDesc(now, old) {
  const m = new Map(pcLines(old).map(l => [l.n, l.d]));
  return pcLines(now).map(l => pcText(m.has(l.n) ? { ...l, d: m.get(l.n) } : l)).join('\n');
}
function _pcMergeEvent(p, e, old, note) {
  const f = _pcEvent(p, e), c = old.cal, keep = (now, base, fresh) => now === base ? fresh : now;
  const used = new Set();
  // Crew and transport were one service before. If you edited or removed that one, it still rules.
  const log = old.items.find(x => x.cal && x.cal.k === 'log'), oldLog = c.ks.includes('log') && (!log || _pcSum(log) !== log.cal.s);
  const linked = f.items.flatMap(n => {
    if (oldLog && (n.cal.k === 'crew' || n.cal.k === 'mov')) return [];
    const o = old.items.find(x => x.cal && x.cal.k === n.cal.k);
    if (!o) return c.ks.includes(n.cal.k) ? [] : [n]; // removed by hand: it stays out
    used.add(o);
    const own = _pcSum(o) !== o.cal.s;
    if (own && n.cal.s !== o.cal.s) note.kept++;
    return [{ ...o, name: keep(o.name, o.cal.n, n.name), imgs: !own && _pcImg(o.imgs) === o.cal.im ? n.imgs : o.imgs,
      ...(own ? {} : { price: n.price, elements: _pcKeepDesc(n.elements, o.elements) }), cal: { ...n.cal, s: own ? o.cal.s : n.cal.s } }];
  });
  const rest = old.items.filter(o => !used.has(o) && (!o.cal || _pcSum(o) !== o.cal.s)); // added or edited by hand
  return { ...old, name: keep(old.name, c.n, f.name), venue: keep(old.venue, c.v, f.venue), date: keep(old.date, c.d, f.date),
    img: pcHash(old.img) === c.im ? f.img : old.img, items: [...linked, ...rest], cal: f.cal };
}
// s: { events, rows:[name,desc,price], link, cur, lang, title, client, notes, calc }. p: calculator package.
// Returns { state, changed, kept } or { err }.
// tr(lang) gives the translator, for a quote that changed its language.
function pcMerge(was, p, tr) {
  const s = tr && was.calc === p.id && was.lang !== p.lang ? pcTranslate(was, tr(p.lang)) : was;
  const L = s.link[p.id] || null, note = { kept: 0 }, mine = e => !!e.cal && e.cal.c === p.id;
  const touched = e => e.items.some(o => !o.cal || _pcSum(o) !== o.cal.s);
  if (s.cur !== p.cur && (s.events.some(e => !mine(e) || touched(e)) || s.rows.some(r => pcNum(r[2]) && !PC_TAX.test(r[0].trim()) && !pcIsSet(r) && !(L && pcIsPm(r) && pcNum(r[2]) === L.m) && !(L && L.d && r[0] === L.dl)))) return { err: 'cur' };
  const live = new Set(p.ev.map(e => e.id)), known = L ? L.known : [];
  const kept = s.events.map(e => {
    if (!mine(e)) return e;
    const n = p.ev.find(x => x.id === e.cal.e);
    return n ? _pcMergeEvent(p, n, e, note) : e;
  }).filter(e => !mine(e) || live.has(e.cal.e) || touched(e));
  const fresh = p.ev.filter(e => !known.includes(e.id) && !kept.some(x => mine(x) && x.cal.e === e.id)).map(e => _pcEvent(p, e));
  const at = kept.reduce((n, e, i) => mine(e) ? i + 1 : n, kept.length && !kept.some(mine) ? kept.length : 0);
  const events = [...kept.slice(0, at), ...fresh, ...kept.slice(at)];

  let rows = s.rows.filter(r => r.some(v => String(v || '').trim()));
  const taxAt = () => { const i = rows.findIndex(r => PC_TAX.test((r[0] || '').trim())); return i < 0 ? rows.length : i; };
  const dAt = L && L.d ? rows.findIndex(r => r[0] === L.dl && pcNum(r[2]) === L.d) : -1;
  if (dAt >= 0) rows = p.desc ? rows.map((r, i) => i === dAt ? [p.descL, r[1], String(p.desc)] : r) : rows.filter((_, i) => i !== dAt);
  else if (p.desc && !(L && L.d)) rows = [...rows.slice(0, taxAt()), [p.descL, '', String(p.desc)], ...rows.slice(taxAt())];
  const newTax = p.ivaAmt ? p.ivaL : '', tAt = L && L.t ? rows.findIndex(r => r[0].trim() === L.t) : -1;
  if (tAt >= 0) rows = newTax ? rows.map((r, i) => i === tAt ? [newTax, r[1], r[2]] : r) : rows.filter((_, i) => i !== tAt);
  else if (newTax && !(L && L.t) && taxAt() === rows.length) rows = [...rows, [newTax, '', '0']];
  // Same rule for setup and strike. It goes before the tax, and stays out if you removed it.
  const newSet = p.setAmt ? p.setL : '', sAt = L && L.s ? rows.findIndex(r => r[0].trim() === L.s) : -1;
  if (sAt >= 0) rows = newSet ? rows.map((r, i) => i === sAt ? [newSet, /^(?:Personal general|General labor)/.test(r[1]) ? p.setD || '' : r[1], r[2]] : r) : rows.filter((_, i) => i !== sAt);
  else if (newSet && !(L && L.s) && !rows.some(pcIsSet)) rows = [...rows.slice(0, taxAt()), [newSet, p.setD || '', '0'], ...rows.slice(taxAt())];
  // Production management shows even at 0. A price typed by hand stays, and so does removing it.
  const mAt = rows.findIndex(pcIsPm);
  if (p.pmL && mAt >= 0 && L && pcNum(rows[mAt][2]) === (L.m || 0)) rows = rows.map((r, i) => i === mAt ? [p.pmL, r[1], String(p.pm)] : r);
  else if (p.pmL && mAt < 0 && !(L && L.m != null)) rows = [...rows.slice(0, taxAt()), [p.pmL, '', String(p.pm)], ...rows.slice(taxAt())];
  rows = pcAuto(rows, events);

  const main = s.calc === p.id, f = (L && L.f) || {}, val = (now, base, v) => main && (!now || now === base) ? v : now;
  const link = { ...s.link, [p.id]: { known: [...new Set([...known, ...p.ev.map(e => e.id)])], t: newTax, s: newSet, ...(p.pmL ? { m: p.pm } : {}), d: p.desc || 0, dl: p.descL, f: { n: p.n, c: p.cli, no: p.notas } } };
  const state = { ...s, events, rows, link, cur: p.cur, lang: main ? p.lang : s.lang,
    title: val(s.title, f.n, p.n), client: val(s.client, f.c, p.cli), notes: val(s.notes, f.no, p.notas) };
  return { state, changed: JSON.stringify(state) !== JSON.stringify(was), kept: note.kept };
}

// ── Versions ─────────────────────────────────────────────────
// Content signature: links to the calculator and internal ids do not count as a change.
const pcSig = d => pcHash(JSON.stringify(d, (k, v) => ['cal', 'calc', 'clientId', 'v', 'proposalDate'].includes(k) ? undefined : v));
const pcFileV = (file, v) => v > 1 ? file.replace(/(?:_V\d+)?(\.html)?$/i, `_V${v}.html`) : file;

// Approved proposal → production record. Gear repeated in several events counts once, with the largest quantity,
// because the same equipment moves from one event to the next.
function proposalProduction(rec, contact) {
  const evs = rec.events || [], dates = evs.map(e => e.date).filter(Boolean).sort(), gear = new Map();
  for (const e of evs) {
    const now = new Map(); // within one event the same item adds up
    for (const it of e.items || []) for (const t of [it.name, ...(it.elements || [])]) {
      const m = /^\s*([\d,]+)\s*[×x]\s+(.+?)\s*$/.exec(t || '');
      if (m) now.set(m[2], (now.get(m[2]) || 0) + parseInt(m[1].replace(/,/g, ''), 10));
    }
    for (const [n, q] of now) gear.set(n, Math.max(gear.get(n) || 0, q));
  }
  return { proposalId: rec.id, title: rec.title || rec.client || '', client: rec.client || '', clientId: contact?.id || '',
    venue: [...new Set(evs.map(e => e.venue).filter(Boolean))].join(' + '), venueAddr: '', date: dates[0] || '', times: {}, status: 'preproduction',
    gear: [...gear].map(([name, qty]) => ({ name, qty })), crew: [], links: {},
    notes: [...evs.map(e => [e.date, e.name, e.venue].filter(Boolean).join(' · ')), rec.url].filter(Boolean).join('\n') };
}
