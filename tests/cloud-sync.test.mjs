import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../manager_v2.html', import.meta.url), 'utf8');
const src = html.slice(html.indexOf("const CLOUD_DB_FILE"), html.indexOf('// ── PORTAL LINKS'));
const b64 = s => Buffer.from(s, 'utf8').toString('base64');
const reply = (status, body) => ({ ok: status < 300, status, json: async () => body });
const settle = async () => { for (let i = 0; i < 30; i++) await new Promise(r => setImmediate(r)); };

// One "page load". `disk` and `cloud` outlive it, like the browser storage and the repo do.
function page(disk, cloud) {
  class Storage {
    getItem(k) { return disk.has(k) ? disk.get(k) : null; }
    setItem(k, v) { disk.set(k, String(v)); }
    removeItem(k) { disk.delete(k); }
  }
  // Like a real browser: `localStorage.x = value` is stored on disk and survives reloads.
  const localStorage = new Proxy(new Storage(), {
    get: (t, k) => k in t ? t[k] : disk.get(k),
    set: (t, k, v) => { if (typeof v === 'function') t[k] = v; else disk.set(k, String(v)); return true; },
  });
  const timers = [], ticks = [];
  const ctx = vm.createContext({
    Storage, localStorage, window: {}, console: { error() {} }, atob, escape,
    document: { getElementById: () => null }, location: { reload() {} }, confirm: () => cloud.confirm ?? true,
    _t: x => x, toast() {}, toBase64: b64, getGHToken: () => 't', DATA_REPO: 'o/r',
    setTimeout: f => timers.push(f), clearTimeout: id => { timers[id - 1] = null; }, setInterval: f => ticks.push(f),
    fetch: async (url, o = {}) => {
      if (o.method === 'PUT') { cloud.puts++; cloud.file = Buffer.from(JSON.parse(o.body).content, 'base64').toString(); cloud.sha = 's' + cloud.puts; return reply(200, { content: { sha: cloud.sha } }); }
      if (cloud.gate) await cloud.gate;
      return cloud.down ? reply(500, {}) : cloud.file ? reply(200, { sha: cloud.sha || 's', content: b64(cloud.file) }) : reply(404, {});
    },
  });
  vm.runInContext(src, ctx);
  const run = async list => { for (const f of list.splice(0)) await f?.(); await settle(); };
  return { ctx, edit: v => ctx.localStorage.setItem('shift-crm', v), start: async () => { ctx.startAutoSync(); await settle(); },
    flush: () => run(timers), tick: async () => { for (const f of ticks) await f(); await settle(); } };
}
const cloudWith = v => ({ puts: 0, file: JSON.stringify({ timestamp: 1, keys: { 'shift-crm': v } }) });
const saved = c => JSON.parse(c.file).keys['shift-crm'];

test('autosave still runs after the page is reloaded', async () => {
  const disk = new Map([['shift-crm', 'a']]), cloud = cloudWith('a');
  for (const v of ['b', 'c', 'd']) {
    const p = page(disk, cloud);
    await p.start(); p.edit(v); await p.flush();
    assert.equal(saved(cloud), v);
  }
});

test('a failed cloud read never overwrites the cloud, and saving resumes once it can be read', async () => {
  const disk = new Map([['shift-crm', 'old'], ['shift-cloud-last-sync', '5']]), cloud = { ...cloudWith('newer'), down: true };
  const p = page(disk, cloud);
  await p.start(); p.edit('mine'); await p.flush(); await p.ctx.cloudSyncPush(false); await settle();
  assert.equal(cloud.puts, 0);
  cloud.down = false; await p.tick();
  assert.equal(saved(cloud), 'mine');
});

test('an edit made before the cloud was read is not pushed early', async () => {
  let open; const disk = new Map([['shift-crm', 'stale']]), cloud = cloudWith('newer');
  cloud.gate = new Promise(r => { open = r; });
  const p = page(disk, cloud);
  const started = p.start(); p.edit('stale2'); await p.flush();
  assert.equal(cloud.puts, 0);
  open(); await started; await settle();
  assert.equal(saved(cloud), 'newer');
  assert.equal(disk.get('shift-crm'), 'newer');
});

test('an empty repo gets the first backup', async () => {
  const cloud = { puts: 0, file: '' }, p = page(new Map([['shift-crm', 'a']]), cloud);
  await p.start();
  assert.equal(saved(cloud), 'a');
});

// Another computer saves `keys` straight to the cloud.
const other = (cloud, keys) => { cloud.file = JSON.stringify({ timestamp: 2, keys }); cloud.sha = 'other' + Math.random(); };
const keysOf = c => JSON.parse(c.file).keys;

test('two computers editing different sections keep both changes', async () => {
  const disk = new Map([['shift-crm', 'a'], ['shift-tasks', 't']]), cloud = { puts: 0, file: JSON.stringify({ timestamp: 1, keys: { 'shift-crm': 'a', 'shift-tasks': 't' } }) };
  const p = page(disk, cloud); await p.start();
  other(cloud, { 'shift-crm': 'a', 'shift-tasks': 'theirs' });
  p.edit('mine'); await p.flush();
  assert.deepEqual(keysOf(cloud), { 'shift-crm': 'mine', 'shift-tasks': 'theirs' });
  assert.equal(disk.get('shift-tasks'), 'theirs');
});
test('records added on both computers to the same list are joined, and deletions hold', async () => {
  const L = (...x) => JSON.stringify(x), A = { id: 1, n: 'a' }, B = { id: 2, n: 'b' }, C = { id: 3, n: 'c' }, D = { id: 4, n: 'd' };
  const disk = new Map([['shift-crm', L(A, B)]]), cloud = cloudWith(L(A, B)), p = page(disk, cloud); await p.start();
  other(cloud, { 'shift-crm': L(A, C) }); // they deleted B and added C
  p.edit(L({ ...A, n: 'a2' }, B, D)); await p.flush();
  assert.deepEqual(JSON.parse(saved(cloud)), [{ id: 1, n: 'a2' }, D, C]);
});
test('the same record changed on both sides asks which one stays', async () => {
  for (const [answer, want] of [[true, 'mine'], [false, 'theirs']]) {
    const rec = n => JSON.stringify([{ id: 1, n }]), disk = new Map([['shift-crm', rec('a')]]), cloud = { ...cloudWith(rec('a')), confirm: answer };
    const p = page(disk, cloud); await p.start();
    other(cloud, { 'shift-crm': rec('theirs') }); p.edit(rec('mine')); await p.flush();
    assert.equal(JSON.parse(saved(cloud))[0].n, want);
    assert.equal(JSON.parse(disk.get('shift-crm'))[0].n, want);
  }
});

test('a section that exists only in the cloud survives a push from a newer computer', async () => {
  const disk = new Map([['shift-crm', 'mine'], ['shift-cloud-last-sync', '5']]);
  const cloud = { puts: 0, file: JSON.stringify({ timestamp: 1, keys: { 'shift-crm': 'old', 'shift-quote-key': 'K' } }) };
  await page(disk, cloud).start();
  assert.deepEqual(keysOf(cloud), { 'shift-crm': 'mine', 'shift-quote-key': 'K' });
  assert.equal(disk.get('shift-quote-key'), 'K');
});
test('keeping local when the cloud is newer joins both copies', async () => {
  const L = (...x) => JSON.stringify(x), A = { id: 1 }, B = { id: 2 }, disk = new Map([['shift-crm', L(A)]]);
  const cloud = { puts: 0, confirm: false, file: JSON.stringify({ timestamp: 9, keys: { 'shift-crm': L(B), 'shift-events': 'e' } }) };
  await page(disk, cloud).start();
  assert.deepEqual([JSON.parse(saved(cloud)), keysOf(cloud)['shift-events']], [[A, B], 'e']);
});

test('loading a newer cloud copy asks once at most, whatever the section order or extra local sections', async () => {
  for (const extra of [[], [['shift-staff', '[]']]]) {
    const disk = new Map([['shift-crm', 'old'], ['shift-cloud-last-sync', '5'], ...extra]);
    const cloud = { puts: 0, file: JSON.stringify({ timestamp: 9, keys: { 'shift-quote-key': 'k', 'shift-clients': 'c', 'shift-crm': 'new' } }) };
    let asked = 0, reloads = 0;
    for (let i = 0; i < 4; i++) {
      const p = page(disk, cloud);
      p.ctx.confirm = () => { asked++; return true; };
      p.ctx.location.reload = () => { reloads++; };
      await p.start(); await p.flush();
    }
    assert.deepEqual([asked, reloads], [1, 1]);
    assert.equal(saved(cloud), 'new');
    assert.equal(JSON.parse(cloud.file).keys['shift-quote-key'], 'k');
  }
});

test('a newer cloud copy loads without asking when this computer has nothing unsaved', async () => {
  const disk = new Map([['shift-crm', 'a']]), cloud = cloudWith('a');
  let p = page(disk, cloud);
  await p.start(); p.edit('b'); await p.flush();
  cloud.file = JSON.stringify({ timestamp: Date.now() + 1000, keys: { 'shift-crm': 'c' } }); cloud.sha = 'other';
  let asked = 0;
  p = page(disk, cloud); p.ctx.confirm = () => { asked++; return false; };
  await p.start();
  assert.equal(asked, 0);
  assert.equal(disk.get('shift-crm'), 'c');
});
