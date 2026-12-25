// Checks the category library and the pure rules. Run: node test/check.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'content.js'), 'utf8'), sandbox);
const C = sandbox.window.FFA_CONTENT;
const L = require(path.join(root, 'logic.js'));

let problems = 0;
const bad = msg => { problems++; console.log('  x ' + msg); };

// ---- content ----
const MIN = { i: 15, h: 40, r: 15, d: 30, w: 40 };
const ids = new Set();
let total = 0;
const perMode = { i: 0, h: 0, r: 0, d: 0, w: 0 };
for (const c of C.cats) {
  if (!c.id || !c.name || !c.emoji || !c.m || typeof c.items !== 'string') bad(`${c.id}: missing field`);
  if (ids.has(c.id)) bad(`duplicate id ${c.id}`);
  ids.add(c.id);
  const items = c.items.split('|').map(s => s.trim());
  total += items.length;
  if (items.some(s => !s)) bad(`${c.id}: empty item (stray |)`);
  const seen = new Map();
  for (const it of items) {
    const k = it.toLowerCase();
    if (seen.has(k)) bad(`${c.id}: duplicate "${it}"`);
    seen.set(k, 1);
    if (it.length > 48) bad(`${c.id}: long item "${it}"`);
  }
  for (const m of c.m) {
    if (!(m in MIN)) bad(`${c.id}: unknown mode ${m}`);
    else { perMode[m]++; if (items.length < MIN[m]) bad(`${c.id}: only ${items.length} items for mode ${m} (needs ${MIN[m]})`); }
  }
  if (c.m.includes('d') && !c.d) bad(`${c.id}: draft category without a draft goal`);
  if (c.m.includes('r') && !c.r) bad(`${c.id}: rank category without a rank prompt`);
}
// ---- imposter word hints: every Imposter card has one, and none gives its word away ----
vm.runInNewContext(fs.readFileSync(path.join(root, 'hints.js'), 'utf8'), sandbox);
const H = sandbox.window.FFA_HINTS || {};
const STOP = new Set(['the', 'and', 'for', 'with', 'from', 'your', 'not', 'los', 'day']);
const words = s => (s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]+/g) || []).filter(w => w.length >= 3 && !STOP.has(w));
const prefix = (a, b) => { let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return i; };
let hintCount = 0;
for (const c of C.cats) {
  const items = c.items.split('|').map(s => s.trim()), m = {};
  (H[c.id] || '').split('|').filter(Boolean).forEach(p => {
    const k = p.indexOf('>');
    if (k <= 0) { bad(`${c.id}: bad hint pair "${p}"`); return; }
    const key = p.slice(0, k);
    if (key in m) bad(`${c.id}: two hints for "${key}"`);
    m[key] = p.slice(k + 1);
  });
  if (!c.m.includes('i')) { if (H[c.id]) bad(`${c.id}: has hints but is not an Imposter category`); continue; }
  for (const it of items) {
    const h = m[it];
    if (!h) { bad(`${c.id}: no hint for "${it}"`); continue; }
    hintCount++;
    if (h.length > 30) bad(`${c.id}: long hint "${h}"`);
    const iw = words(it), hw = words(h);
    const clash = hw.find(x => iw.some(y => x === y || prefix(x, y) >= 5 || (Math.min(x.length, y.length) >= 4 && (x.startsWith(y) || y.startsWith(x)))));
    if (clash || h.toLowerCase() === it.toLowerCase()) bad(`${c.id}: hint "${h}" gives away "${it}"`);
  }
  for (const k in m) if (!items.includes(k)) bad(`${c.id}: hint for unknown card "${k}"`);
}
for (const id in H) if (!C.cats.some(c => c.id === id)) bad(`hints for unknown category ${id}`);

// ---- AI rankings: every Blind Rank card is ranked exactly once; draft lists cover their category too ----
vm.runInNewContext(fs.readFileSync(path.join(root, 'ai.js'), 'utf8'), sandbox);
const AIR = sandbox.window.FFA_AI || { rank: {}, draft: {} };
let aiCount = 0;
for (const kind of ['rank', 'draft']) {
  for (const id in AIR[kind]) {
    const c = C.cats.find(x => x.id === id);
    if (!c) { bad(`ai ${kind}: unknown category ${id}`); continue; }
    const items = c.items.split('|').map(s => s.trim()), list = AIR[kind][id].split('|');
    if (list.length !== items.length || new Set(list).size !== list.length || list.some(w => !items.includes(w))) bad(`ai ${kind} ${id}: list does not match the category's cards (run node tools/build-ai.js)`);
    aiCount += list.length;
  }
}
for (const c of C.cats) if (c.m.includes('r') && !AIR.rank[c.id]) bad(`ai: no ranking for ${c.id}`);

const pairKeys = new Set();
for (const p of C.spectra) {
  if (!Array.isArray(p) || p.length !== 2 || !p[0] || !p[1]) bad('bad spectrum ' + JSON.stringify(p));
  const k = p.join('|').toLowerCase();
  if (pairKeys.has(k)) bad('duplicate spectrum ' + k);
  pairKeys.add(k);
}

// ---- rules ----
const t = (name, fn) => { try { fn(); } catch (e) { bad(name + ': ' + e.message); } };
t('vibeScore bands', () => {
  assert.strictEqual(L.vibeScore(50, 50).pts, 4);
  assert.strictEqual(L.vibeScore(50, 53).pts, 4);
  assert.strictEqual(L.vibeScore(50, 54).pts, 3);
  assert.strictEqual(L.vibeScore(50, 43).pts, 3);
  assert.strictEqual(L.vibeScore(50, 61).pts, 2);
  assert.strictEqual(L.vibeScore(50, 65).pts, 1);
  assert.strictEqual(L.vibeScore(50, 66).pts, 0);
  assert.strictEqual(L.vibeScore(3, 0).pts, 4);
});
t('vibeTarget range', () => {
  assert.strictEqual(L.vibeTarget(() => 0), 3);
  assert.strictEqual(L.vibeTarget(() => 0.9999), 97);
});
t('maxBid keeps $1 per empty spot', () => {
  assert.strictEqual(L.maxBid(100, 5), 96);
  assert.strictEqual(L.maxBid(10, 1), 10);
  assert.strictEqual(L.maxBid(4, 4), 1);
  assert.strictEqual(L.maxBid(50, 0), 0);
});
t('auction: turns, passes and the winner', () => {
  const P = (money, picks) => ({ money, team: new Array(picks).fill({}) });
  let ps = [P(10, 0), P(10, 0), P(10, 0)];
  let lot = L.lotNew(ps, 3, 1);
  assert.strictEqual(lot.turn, 1);                                   // the starting player opens
  assert.ok(L.lotBid(lot, ps, 3, 1)); assert.strictEqual(lot.turn, 2);
  assert.ok(!L.lotBid(lot, ps, 3, 1));                               // must top the bid
  assert.ok(!L.lotBid(lot, ps, 3, 9));                               // max is $8 with 3 spots open
  assert.ok(L.lotBid(lot, ps, 3, 3)); assert.strictEqual(lot.turn, 0);
  assert.ok(L.lotPass(lot, ps, 3)); assert.strictEqual(lot.turn, 1); // back to player 1, skipping the one who passed
  assert.ok(L.lotPass(lot, ps, 3));
  assert.strictEqual(lot.done, 'sold'); assert.strictEqual(lot.high, 2); assert.strictEqual(lot.bid, 3);
  // everyone passes with no bid: nobody gets it
  lot = L.lotNew(ps, 3, 0); L.lotPass(lot, ps, 3); L.lotPass(lot, ps, 3); L.lotPass(lot, ps, 3);
  assert.strictEqual(lot.done, 'none');
  // full teams and players who can't top the bid sit out on their own
  ps = [P(5, 3), P(2, 1), P(4, 0)];
  lot = L.lotNew(ps, 3, 0);
  assert.deepStrictEqual(lot.out, [0]); assert.strictEqual(lot.turn, 1);
  L.lotBid(lot, ps, 3, 1);                                           // player 1 can only ever bid $1 (2 spots, $2)
  L.lotBid(lot, ps, 3, 2);
  assert.strictEqual(lot.done, 'sold'); assert.strictEqual(lot.high, 2);
  // only one player still needs cards: they can take it for $1
  ps = [P(0, 3), P(3, 2)];
  lot = L.lotNew(ps, 3, 0);
  assert.strictEqual(lot.turn, 1); L.lotBid(lot, ps, 3, 1); assert.strictEqual(lot.done, 'sold');
});
t('head to head: best vs best, most matchups wins', () => {
  let h = L.headToHead([26, 73, 96], [92, 76, 21]);
  assert.deepStrictEqual(h.rows.map(r => [r.a, r.b, r.win]), [[2, 0, 0], [1, 1, 1], [0, 2, 0]]);
  assert.deepStrictEqual(h.wins, [2, 1]); assert.strictEqual(h.winner, 0);
  h = L.headToHead([90, 10], [60, 50]);                               // 1-1 in matchups: the higher total wins
  assert.deepStrictEqual(h.wins, [1, 1]); assert.strictEqual(h.winner, 1);
  assert.strictEqual(L.headToHead([50, 50], [50, 50]).winner, -1);  // dead heat
  h = L.headToHead([40], []);                                       // a missing pick loses its matchup
  assert.strictEqual(h.winner, 0); assert.strictEqual(h.rows[0].b, null);
});
t('maxImposters', () => {
  assert.deepStrictEqual([3, 4, 5, 6, 7, 9].map(L.maxImposters), [1, 1, 2, 2, 3, 3]);
});
t('tally', () => {
  assert.deepStrictEqual(L.tally([1, 1, 0, 2], 3).winners, [1]);
  assert.deepStrictEqual(L.tally([0, 1], 2).winners, [0, 1]);
});
t('rankOf', () => { assert.deepStrictEqual(L.rankOf([2, 0, 1]), [2, 3, 1]); });
t('rankDuel: closer to the AI wins', () => {
  let d = L.rankDuel([1, 2, 3, 4, 5], [5, 4, 3, 2, 1], [1, 2, 3, 4, 5]);
  assert.deepStrictEqual(d.match, [100, 0]); assert.strictEqual(d.winner, 0);
  assert.deepStrictEqual(d.exact, [5, 1]); assert.deepStrictEqual(d.closer, [4, 0]);   // the middle card is a tie
  d = L.rankDuel([2, 1, 3], [1, 3, 2], [3, 2, 1]);                                       // rows come back in the AI's order
  assert.deepStrictEqual(d.rows.map(r => r.i), [2, 1, 0]);
  d = L.rankDuel([2, 3, 1, 4, 5, 6], [2, 1, 4, 3, 5, 6], [1, 2, 3, 4, 5, 6]);            // same match: more cards on the AI's exact spot wins
  assert.strictEqual(d.match[0], d.match[1]); assert.deepStrictEqual(d.exact, [3, 2]); assert.strictEqual(d.winner, 0);
  d = L.rankDuel([2, 1, 3, 4], [1, 2, 4, 3], [1, 2, 3, 4]);                              // level on both: dead heat
  assert.strictEqual(d.match[0], d.match[1]); assert.deepStrictEqual(d.exact, [2, 2]); assert.strictEqual(d.winner, -1);
});
t('rankMatch', () => {
  assert.strictEqual(L.rankMatch([1, 2, 3, 4, 5], [1, 2, 3, 4, 5]), 100);
  assert.strictEqual(L.rankMatch([1, 2, 3, 4, 5], [5, 4, 3, 2, 1]), 0);
  assert.strictEqual(L.rankMatch([1, 2, 3, 4, 5], [1, 2, 3, 5, 4]), 83);
});
t('rankStats', () => {
  const s = L.rankStats([[1, 2, 3, 4, 5], [1, 2, 3, 5, 4], [5, 4, 3, 2, 1]]);
  assert.strictEqual(s.pair.a, 0); assert.strictEqual(s.pair.b, 1);
  assert.strictEqual(s.pair.match, 83);           // distance 2 of a possible 12
  assert.strictEqual(s.hot, 2);                    // the reversed list is the outlier
  assert.deepStrictEqual(s.unanimous, [2]);        // everyone put item 3 in the middle
  assert.strictEqual(L.maxRankDist(5), 12);
});
t('parseItems', () => {
  assert.deepStrictEqual(L.parseItems('Alpha\n beta \n\nalpha\nGam|ma'), ['Alpha', 'beta', 'Gam/ma']);
  assert.deepStrictEqual(L.parseItems('a, b ,c'), ['a', 'b', 'c']);
});
t('parseCards keeps imposter hints', () => {
  const p = L.parseCards('Pizza = Italian\nSushi\npizza = Dup\nTa|co = Mex>ican');
  assert.deepStrictEqual(p.items, ['Pizza', 'Sushi', 'Ta/co']);
  assert.deepStrictEqual(p.hints, { Pizza: 'Italian', 'Ta/co': 'Mex/ican' });
});
t('fmtTime', () => { assert.strictEqual(L.fmtTime(125), '2:05'); assert.strictEqual(L.fmtTime(-3), '0:00'); });
t('shuffle keeps items', () => {
  const a = [1, 2, 3, 4, 5, 6]; const b = L.shuffle(a);
  assert.deepStrictEqual(b.slice().sort(), a); assert.deepStrictEqual(a, [1, 2, 3, 4, 5, 6]);
});

// ---- the Who Am I? face finder ----
const Face = require(path.join(root, 'face.js'));
const faceK = Face.parse(fs.readFileSync(path.join(root, 'vendor/pico/facefinder')));
t('face finder file reads as 468 small trees', () => {
  assert.strictEqual(faceK.depth, 6); assert.strictEqual(faceK.trees, 468);
  assert.ok(Array.from(faceK.preds).every(Number.isFinite) && Array.from(faceK.cut).every(Number.isFinite));
  assert.throws(() => Face.parse(new Uint8Array(100)));
});
t('face finder: no face in a blank or noisy picture', () => {
  const w = 120, h = 200, o = { min: 16, max: 110, scale: 1.12, shift: 0.1 };
  assert.strictEqual(Face.scan(faceK, new Uint8Array(w * h).fill(128), h, w, o).length, 0);
  let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const noise = Uint8Array.from({ length: w * h }, () => rnd() * 255), tr = Face.tracker(faceK);
  for (let i = 0; i < 3; i++) assert.strictEqual(tr.step(noise, h, w), null);
});
t('face finder merges overlapping hits', () => {
  const cl = Face.cluster([[50, 50, 20, 3], [51, 50, 21, 2], [10, 10, 20, 1]], 0.2);
  assert.strictEqual(cl.length, 2); assert.strictEqual(cl[0][3], 5); assert.strictEqual(cl[0][4], 2);
  assert.strictEqual(Face.iou([0, 0, 10, 1], [0, 0, 10, 1]), 1); assert.strictEqual(Face.iou([0, 0, 10, 1], [50, 50, 10, 1]), 0);
});
const appSrc = fs.readFileSync(path.join(root, 'app.js'), 'utf8'), swSrc = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

// ---- the Who Am I? pictures: every one belongs to a card, enough per category, and only from the sites sw.js saves ----
vm.runInNewContext(fs.readFileSync(path.join(root, 'pics.js'), 'utf8'), sandbox);
const PICS = sandbox.window.FFA_PICS;
let picCount = 0;
const hostRe = new RegExp((swSrc.match(/PIC_HOST = \/(.+)\/;/) || [])[1] || 'none');
for (const id of PICS.decks) {
  const c = C.cats.find(x => x.id === id);
  if (!c || !c.m.includes('w')) { bad(`pics: ${id} is not a Who Am I? category`); continue; }
  const items = c.items.split('|').map(s => s.trim()), cards = PICS.cards(id);
  picCount += cards.length;
  if (new Set(cards).size !== cards.length) bad(`pics ${id}: a card is listed twice`);
  if (cards.length < MIN.w) bad(`pics ${id}: only ${cards.length} pictures`);
  for (const w of cards) {
    if (!items.includes(w)) { bad(`pics ${id}: no card called "${w}"`); continue; }
    const i = PICS.info(id, w);
    let u = null, p = null;
    try { u = new URL(i.url); p = new URL(i.page); } catch (e) { bad(`pics ${id}: bad address for "${w}"`); continue; }
    if (u.protocol !== 'https:' || p.protocol !== 'https:' || !hostRe.test(u.hostname) || /undefined|\s/.test(i.url + i.page) || !i.site) bad(`pics ${id}: odd address for "${w}": ${i.url}`);
  }
  if (PICS.info(id, 'Not A Card') !== null) bad(`pics ${id}: a picture for a card that doesn't exist`);
}
for (const c of C.cats) if (c.m.includes('w') && !PICS.decks.includes(c.id)) bad(`pics: none for ${c.id}`);
t('the categories Who Am I? starts with exist', () => {
  const first = JSON.parse((appSrc.match(/WHO_FIRST = (\[[^\]]+\])/) || [])[1].replace(/'/g, '"'));
  assert.ok(first.length && first.every(id => PICS.decks.includes(id)));
});
t('offline copy includes every file the app loads', () => {
  for (const f of ['face.js', 'pics.js', 'vendor/pico/facefinder', 'app.js', 'logic.js', 'content.js', 'hints.js', 'ai.js']) assert.ok(swSrc.includes("'./" + f + "'"), f + ' missing from sw.js');
  assert.ok(appSrc.includes("fetch('vendor/pico/facefinder')"));
});

// A rule for a bare name like .end{...} also hits everything that uses "end" as a state, like .wh-flash.end. That has squashed screens before.
t('no style name is shared by accident', () => {
  const css = fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/<style>([\s\S]*?)<\/style>/)[1].replace(/\/\*[\s\S]*?\*\//g, '');
  const bare = new Set(), state = new Map();
  for (const m of css.matchAll(/([^{}]+)\{/g)) for (const s of m[1].split(',').map(x => x.trim())) {
    if (/^\.[\w-]+$/.test(s)) bare.add(s.slice(1));
    for (const part of s.split(/[\s>+~]+/)) [...part.matchAll(/\.([\w-]+)/g)].slice(1).forEach(x => state.set(x[1], part));
  }
  bare.delete('c'); // .c only centres text, whatever it's on
  assert.deepStrictEqual([...bare].filter(c => state.has(c)).map(c => `.${c} and ${state.get(c)}`), []);
});

console.log(`${C.cats.length} categories, ${total} cards, ${C.spectra.length} Vibe Check scales`);
console.log(`per game: Imposter ${perMode.i}, Forehead ${perMode.h}, Blind Rank ${perMode.r}, Bid Draft ${perMode.d}, Who Am I? ${perMode.w}`);
console.log(`${hintCount} imposter word hints`);
console.log(`${aiCount} AI-ranked cards`);
console.log(`${picCount} Who Am I? pictures`);
console.log(problems ? `${problems} problem(s)` : 'all checks passed');
process.exit(problems ? 1 : 0);
