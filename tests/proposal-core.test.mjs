import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = vm.createContext({});
vm.runInContext(readFileSync(new URL('../js/proposal-core.js', import.meta.url), 'utf8') + ';this.x={pcLine,pcText,pcSetLine,pcMerge,pcSig,pcFileV,pcEvTotal,pcNum,pcTranslate,proposalProduction}', ctx);
const { pcLine, pcText, pcSetLine, pcMerge, pcSig, pcFileV, pcEvTotal, pcNum, pcTranslate } = ctx.x;
const j = x => JSON.parse(JSON.stringify(x));

const quote = (k = 1, o = {}) => ({ id: 'q1', n: 'Boda', cli: 'Ana', lang: 'es', cur: 'USD', ivaL: 'IVA 16%', ivaAmt: 1, desc: 0, descL: 'Descuento', notas: 'N',
  ev: [{ id: 'e1', n: 'Sangeet', v: 'Patio', d: '2027-11-04', img: '', g: [
    { k: 'Audio', n: 'Audio', p: 200 * k, el: ['2 × SUB'], u: [100 * k], im: [] },
    { k: 'Luz', n: 'Iluminación', p: 120 * k, el: ['12 × BEAM'], u: [10 * k], im: [] }] }], ...o });
const blank = { events: [], rows: [['', '', '']], link: {}, cur: 'USD', lang: 'es', title: '', client: '', notes: '', calc: 'q1' };
const total = s => s.events.reduce((n, e) => n + pcEvTotal(e), 0) + s.rows.reduce((n, r) => n + pcNum(r[2]), 0);

test('a line keeps quantity, name and unit price', () => {
  assert.deepEqual(j(pcLine('1,200 × CABLE @$2.50')), { q: '1,200', n: 'CABLE', u: 2.5, d: '', t: '1,200 × CABLE' });
  const l = pcLine('8 × Beam | Haz cerrado @$85');
  assert.deepEqual([l.n, l.d, l.u, l.t, pcText(l)], ['Beam', 'Haz cerrado', 85, '8 × Beam', '8 × Beam | Haz cerrado @$85']);
  const h = pcLine('1 × Uplight | ~Oculta @$9');
  assert.deepEqual([h.d, h.u, pcText(h)], ['~Oculta', 9, '1 × Uplight | ~Oculta @$9']);
  assert.equal(pcText(pcLine('12 × BEAM @$85')), '12 × BEAM @$85');
  assert.equal(pcLine('Personal técnico').u, null);
});
test('quantity and unit price move the service price and keep a manual difference', () => {
  const it = { price: '1000', elements: '10 × BEAM @$110', imgs: [{ u: 'x', n: 'BEAM' }] }; // package discount of 100
  assert.equal(pcSetLine(it, 0, 'q', '12').price, '1220');
  assert.equal(pcSetLine(it, 0, 'n', 'SPOT').imgs[0].n, 'SPOT');
  assert.deepEqual(j(pcSetLine(it, 0, null)), { price: '-100', elements: '', imgs: [] });
  assert.equal(pcSetLine({ price: '500', elements: '2 × SUB' }, 0, 'u', '90').price, '180');
  assert.equal(pcSetLine({ price: '500', elements: '2 × SUB' }, 0, 'q', '3').price, '500');
});
test('a new margin updates the whole proposal and its tax', () => {
  const a = pcMerge(blank, quote()).state;
  assert.equal(total(a), 371.2); assert.equal(a.title, 'Boda');
  const b = pcMerge(a, quote(2));
  assert.equal(b.changed, true); assert.equal(total(b.state), 742.4);
  assert.equal(pcMerge(b.state, quote(2)).changed, false);
});
test('hand edits stay: price, title, removed service, added event', () => {
  const a = pcMerge(blank, quote()).state;
  const mine = { ...a, title: 'Mi título', events: [{ ...a.events[0], items: [{ ...a.events[0].items[0], price: '150' }] }, { name: 'Extra', items: [{ name: 'X', price: '50', elements: '' }] }] };
  const b = pcMerge(mine, quote(2));
  assert.equal(b.kept, 1); assert.equal(b.state.title, 'Mi título');
  assert.equal(b.state.events.length, 2); assert.equal(b.state.events[0].items.length, 1);
  assert.equal(b.state.events[0].items[0].price, '150'); assert.equal(total(b.state), 232);
});
test('a second quote is appended; other currency is refused', () => {
  const a = pcMerge(blank, quote()).state;
  const p2 = { ...quote(1), id: 'q2', n: 'Otra', desc: -20, ev: [{ ...quote().ev[0], id: 'z' }] };
  const b = pcMerge(a, p2).state;
  assert.equal(b.events.length, 2); assert.equal(b.title, 'Boda'); assert.equal(b.rows.length, 2);
  assert.equal(Math.round(total(b) * 100), Math.round((640 - 20) * 116));
  assert.equal(pcMerge(a, { ...p2, cur: 'MXN' }).err, 'cur');
  assert.equal(pcMerge(a, quote(20, { cur: 'MXN' })).state.cur, 'MXN');
});
test('discount and tax follow the calculator', () => {
  const a = pcMerge(blank, quote(1, { desc: -32 })).state;
  assert.equal(total(a), 334.08);
  const b = pcMerge(a, quote(1, { ivaAmt: 0 })).state;
  assert.equal(total(b), 320); assert.equal(b.rows.length, 0);
});
test('versions', () => {
  assert.equal(pcFileV('A_B.html', 2), 'A_B_V2.html'); assert.equal(pcFileV('A_B_V2.html', 3), 'A_B_V3.html');
  assert.equal(pcSig({ a: 1, proposalDate: 'x', cal: 1 }), pcSig({ a: 1, proposalDate: 'y' }));
});

test('a hidden description stays hidden and prices still follow the calculator', () => {
  const withDesc = m => { const q = quote(m); return { ...q, ev: q.ev.map(e => ({ ...e, g: e.g.map(g => ({ ...g, ds: g.el.map(() => 'Texto') })) })) }; };
  const a = pcMerge(blank, withDesc()).state;
  const hide = els => els.replaceAll('| Texto', '| ~Texto');
  const mine = { ...a, events: a.events.map(e => ({ ...e, items: e.items.map(i => ({ ...i, elements: hide(i.elements) })) })) };
  const b = pcMerge(mine, withDesc(2)), it = b.state.events[0].items[0];
  assert.equal(b.kept, 0); assert.notEqual(it.price, a.events[0].items[0].price);
  assert.match(it.elements, /~Texto/); assert.doesNotMatch(it.elements, /\| Texto/);
});

const withCrew = (k, o) => { const q = quote(k, { setAmt: 1, setL: 'Montaje y desmontaje 16%', setD: 'Staff', ...o }); return { ...q, ev: q.ev.map(e => ({ ...e, g: [...e.g, { k: 'log', w: 1, n: 'Personal', p: 50, el: ['Técnicos'], im: [] }] })) }; };
test('setup and strike: 16% of the subtotal with crew, before the tax', () => {
  const a = pcMerge(blank, withCrew()).state;
  assert.deepEqual(j(a.rows.map(r => [r[0], r[2]])), [['Montaje y desmontaje 16%', '59'], ['IVA 16%', String(Math.round((370 + 59) * 16) / 100)]]);
  assert.equal(pcMerge(a, withCrew(2)).state.rows[0][2], '110'); // follows the price
  assert.equal(pcMerge(a, withCrew(1, { setL: 'Montaje y desmontaje 8%' })).state.rows[0][2], '30');
  assert.equal(pcMerge({ ...a, rows: a.rows.slice(1) }, withCrew(2)).state.rows.length, 1); // removed by hand
  assert.equal(pcMerge(a, withCrew(1, { setAmt: 0 })).state.rows.length, 1);
});
test('a new language translates the equipment and keeps what you changed', () => {
  const dic = { BEAM: 'Beam EN', SUB: 'Sub EN', 'Iluminación': 'Lighting', 'IVA 16%': 'VAT 16%', 'Montaje y desmontaje 16%': 'Setup and strike 16%' };
  const tr = () => s => dic[s] || s, a = pcMerge(blank, withCrew()).state;
  const mine = { ...a, events: a.events.map(e => ({ ...e, items: e.items.map(i => i.name === 'Audio' ? { ...i, price: '999' } : i) })) };
  const en = { ...withCrew(2, { lang: 'en', ivaL: 'VAT 16%', setL: 'Setup and strike 16%' }) };
  en.ev = en.ev.map(e => ({ ...e, g: e.g.map(g => ({ ...g, n: dic[g.n] || g.n, el: g.el.map(x => x.replace('BEAM', 'Beam EN').replace('SUB', 'Sub EN')) })) }));
  const b = pcMerge(mine, en, tr).state, [audio, light] = b.events[0].items;
  assert.equal(audio.price, '999'); assert.match(audio.elements, /Sub EN/);
  assert.equal(light.name, 'Lighting'); assert.equal(light.price, '240'); assert.match(light.elements, /Beam EN/);
  assert.deepEqual(j(b.rows.map(r => r[0])), ['Setup and strike 16%', 'VAT 16%']);
  assert.equal(pcMerge(pcTranslate(a, tr()), { ...en }, tr).kept, 0);
});

test('production management: shows at 0, follows the calculator, stays out of the setup charge', () => {
  const pm = (v, k = 1) => withCrew(k, { pm: v, pmL: 'Coordinación de producción' }), row = s => s.rows.find(r => /^Coord/.test(r[0]));
  const a = pcMerge(blank, pm(0)).state;
  assert.equal(row(a)[2], '0'); assert.equal(pcMerge(a, pm(0)).changed, false);
  const b = pcMerge(a, pm(500)).state;
  assert.equal(row(b)[2], '500'); assert.equal(b.rows[0][2], '59');
  assert.equal(row(pcMerge({ ...b, rows: b.rows.map(r => /^Coord/.test(r[0]) ? [r[0], '', '300'] : r) }, pm(900)).state)[2], '300'); // typed by hand
  assert.equal(row(pcMerge({ ...b, rows: b.rows.filter(r => !/^Coord/.test(r[0])) }, pm(900)).state), undefined); // removed by hand
});
test('the old crew and transport service becomes two, never three', () => {
  const now = () => { const q = quote(); return { ...q, ev: q.ev.map(e => ({ ...e, g: [...e.g, { k: 'crew', t: 'crew', n: 'Personal técnico', p: 30, el: ['x'], im: [] }, { k: 'mov', t: 'mov', n: 'Transporte y logística', p: 20, el: ['y'], im: [] }] })) }; };
  const a = pcMerge(blank, withCrew()).state, names = s => j(s.events[0].items.map(i => i.name)).slice(2);
  assert.deepEqual(names(pcMerge(a, now()).state), ['Personal técnico', 'Transporte y logística']);
  const set = f => ({ ...a, events: a.events.map(e => ({ ...e, items: f(e.items) })) });
  const own = pcMerge(set(l => l.map(i => i.cal.k === 'log' ? { ...i, price: '80' } : i)), now()).state;
  assert.deepEqual(names(own), ['Personal']); assert.deepEqual(names(pcMerge(own, now()).state), ['Personal']);
  assert.deepEqual(names(pcMerge(set(l => l.filter(i => i.cal.k !== 'log')), now()).state), []);
});

test('an approved proposal becomes one production with its gear', () => {
  const p = j(ctx.x.proposalProduction({ id: 'p1', title: 'Boda', client: 'Ana', url: 'u', events: [
    { name: 'B', venue: 'Patio', date: '2027-04-17', items: [{ name: 'Audio', elements: ['4 × SUB', '1,200 × CABLE', 'Operadores y técnicos'] }, { name: '2 × SUB', elements: [] }] },
    { name: 'A', venue: 'Jardín', date: '2027-04-15', items: [{ name: 'Audio', elements: ['8 × BEAM', '3 × SUB'] }] }] }, { id: 'c1' }));
  assert.deepEqual([p.date, p.venue, p.clientId, p.proposalId, p.status], ['2027-04-15', 'Patio + Jardín', 'c1', 'p1', 'preproduction']);
  assert.deepEqual(p.gear, [{ name: 'SUB', qty: 6 }, { name: 'CABLE', qty: 1200 }, { name: 'BEAM', qty: 8 }]);
});
test('a package price above or below the sum: setup stays on the events and the total is the typed one', () => {
  // events 370, setup 59. The adjustment makes subtotal x and total x * 1.16.
  for (const [desc, descL] of [[71, 'Ajuste de paquete'], [71, 'Package adjustment'], [-29, 'Descuento de paquete']]) {
    const a = pcMerge(blank, withCrew(1, { desc, descL })).state;
    assert.equal(a.rows.find(r => /^Montaje/.test(r[0]))[2], '59');
    assert.equal(+total(a).toFixed(2), +((370 + 59 + desc) * 1.16).toFixed(2));
    assert.equal(+total(pcMerge(a, withCrew()).state).toFixed(2), +((370 + 59) * 1.16).toFixed(2)); // cleared: back to the sum
  }
});
