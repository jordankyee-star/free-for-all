// Free For All: app shell and the six games.
{
'use strict';
const C = window.FFA_CONTENT, L = window.FFAL;
const app = document.getElementById('app');
const modalEl = document.getElementById('modal');
const fxEl = document.getElementById('fx');
const toastEl = document.getElementById('toast');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plural = (n, w, p) => n + ' ' + (n === 1 ? w : (p || w + 's'));

/* ---------- storage (this browser only; the app works without it) ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('ffa.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('ffa.' + k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }
};

/* ---------- the six games ---------- */
const MODES = {
  imp: { name: 'Imposter', color: 'var(--red)', letter: 'i', art: 'spr-imp', meta: '3+ players', blurb: 'Everyone gets the secret word except the imposter. Give clues, bluff, vote them out.' },
  vibe: { name: 'Vibe Check', color: 'var(--pink)', letter: '', art: 'spr-vibe', meta: '2+ players', blurb: 'One clue, one hidden spot on a scale. Get your crew to land on it.' },
  bid: { name: 'Bid Draft', color: 'var(--gold)', letter: 'd', art: 'spr-bid', meta: '1v1 · 2 players', blurb: '$10 each. Bid on cards, build the better team, then go head to head.' },
  rank: { name: 'Blind Rank', color: 'var(--cyan)', letter: 'r', art: 'spr-rank', meta: '1v1 · 2 players', blurb: 'Rank the same cards blind, no take-backs. The AI decides whose list wins.' },
  head: { name: 'Forehead Frenzy', color: 'var(--lime)', letter: 'h', art: 'spr-head', meta: '2+ players', blurb: 'Phone on your forehead. Friends shout clues. Beat the clock.' },
  who: { name: 'Who Am I?', color: 'var(--violet)', letter: 'w', art: 'spr-who', meta: '1+ players · camera', blurb: 'A picture of a character pops up over your head, like the filter. Say who it is before time runs out.', isNew: true }
};
const ORDER = ['imp', 'vibe', 'bid', 'rank', 'head', 'who'];
const MIN_ITEMS = { i: 2, h: 15, r: 5, d: 8, w: 10 };
const LETTER_NAME = { i: 'Imposter', h: 'Forehead Frenzy', r: 'Blind Rank', d: 'Bid Draft', w: 'Who Am I?' };
const RULES = {
  imp: { title: 'How to play Imposter', steps: [
    'Pass the phone around. Each person holds down their card to see it in secret, and it flips back over as soon as they let go. Everyone gets the same secret word, except the imposter, who only gets a hint.',
    'In the order shown, each person says one word that hints at the secret word. Prove you know it without giving it away.',
    'After two laps, count down and everyone points at their suspect. Tap whoever got the most votes.',
    'Catch the imposter and the crew wins, unless the imposter then guesses the secret word. Pick the wrong person and the imposter wins.'
  ], tip: 'Hints: by default the imposter gets a related word, like “Italian” for Pizza. You can switch to just the category, no hint, or Undercover, where the imposter gets a similar word and has no idea they are the odd one out.' },
  vibe: { title: 'How to play Vibe Check', steps: [
    'Each round, one clue giver holds down the dial to secretly see where a hidden target sits between two opposites, like Cold and Hot. Let go and it hides again.',
    'They hand the phone back and say one clue out loud that lands on that spot. Target near Hot? Maybe "hot sauce". Just past the middle? Maybe "bath water".',
    'Everyone else talks it over and drags the needle to where they think the target is.',
    'Lock it in to reveal. The center of the target scores 4, then 3, 2 and 1 as you get further out.'
  ], tip: 'Add player names and the app picks the clue giver each round. With two teams, players are split between the teams, teams take turns, and most points wins.' },
  bid: { title: 'How to play Bid Draft', steps: [
    "It's 1v1. You each start with $10, and cards from the category come up one at a time.",
    'Take turns: tap Bid to go $1 higher, More to jump higher, or Pass. If you pass after your opponent bids, the card is theirs at that price.',
    'You have to keep $1 for every empty spot on your team, so the app shows how high you can go.',
    'When both teams are full, compare them head to head. The AI can judge it pick by pick, best pick against best pick, or a friend can pick the winner.'
  ], tip: 'Tapped the wrong thing? Undo goes back one tap at a time. Nobody wants a card? Skip it.' },
  rank: { title: 'How to play Blind Rank', steps: [
    "It's 1v1. You both rank the same cards, in the same order, in secret.",
    'Cards show up one at a time. Put each one in a ranking spot the moment you see it. No moving things later and no peeking at what comes next.',
    'When you finish, hand the phone over without showing your list.',
    'The AI ranked every card too. Whoever’s list is closest to the AI’s wins. If that’s level, the most cards in exactly the AI’s spot wins.'
  ], tip: 'Think the AI is wrong? The results show where each of you and the AI put every card.' },
  head: { title: 'How to play Forehead Frenzy', steps: [
    'The guesser holds the phone sideways on their forehead, screen facing out.',
    'Everyone else gives clues: describe it, act it out, hum it. No saying the word or any part of it.',
    'Got it? Tap the bottom half of the screen. Stuck? Tap the top half to pass.',
    'Get as many as you can before time runs out, then hand the phone to the next guesser.'
  ], tip: '' },
  who: { title: 'How to play Who Am I?', steps: [
    'Hold the phone like a selfie, or have a friend hold it facing you. A picture of a character pops up over your head, like the filter.',
    'Say who it is, then tap Got it. No idea? Tap Pass. The name shows after each one, and the clock waits while it does.',
    'Tapped Got it but the name says you were wrong? Tap “Oops, I was wrong” before the next picture comes up.',
    'Get as many as you can before time runs out, then pass the phone to the next person.',
    'Want to use your friends? Pick Ask your friends. A friend points the phone at you, everyone can see who you are except you, and you ask yes-or-no questions until you work it out.'
  ], tip: 'The pictures need internet the first time they come up. After that, the last few hundred stay saved on this phone. Photos: the game snaps one for every card. They stay on the phone and are gone when you leave the game, unless you save or share them. No camera? Play without it: the pictures show on a plain screen.' }
};

/* ---------- categories ---------- */
const BUILTIN = C.cats.map(c => ({ id: c.id, name: c.name, emoji: c.emoji, modes: c.m, rank: c.r || '1 = best', draft: c.d || '', items: c.items.split('|').map(s => s.trim()).filter(Boolean) }));
const BUILTIN_CARDS = BUILTIN.reduce((s, c) => s + c.items.length, 0);
// Imposter word hints: built-in ones from hints.js, plus any "card = hint" lines in your own categories.
const WORD_HINTS = {};
Object.keys(window.FFA_HINTS || {}).forEach(id => {
  const m = WORD_HINTS[id] = {};
  String(window.FFA_HINTS[id]).split('|').forEach(p => { const k = p.indexOf('>'); if (k > 0) m[p.slice(0, k)] = p.slice(k + 1); });
});
function hintFor(catId, word) {
  const b = WORD_HINTS[catId];
  if (b && b[word]) return b[word];
  const c = S.custom.find(x => x.id === catId);
  return c && c.hints && typeof c.hints[word] === 'string' ? c.hints[word] : null;
}
function customCats() {
  // Not in Blind Rank: its winner is decided by the AI's ranking, and only the built-in categories have one.
  // Who Am I? takes them all, so you can put your own people over someone's head.
  return S.custom.map(c => ({ id: c.id, name: c.name, emoji: c.emoji || '⭐', modes: 'ihdw', rank: '1 = best', draft: 'Draft the best lineup from ' + c.name + '.', items: c.items, custom: true }));
}
function allCats() { return customCats().concat(BUILTIN); }
function catById(id) { return allCats().find(c => c.id === id) || null; }
function catsFor(letter) { return allCats().filter(c => c.modes.indexOf(letter) >= 0 && c.items.length >= MIN_ITEMS[letter]); }
function pickCat(mode, letter) { const cats = catsFor(letter); return cats.find(c => c.id === S.cfg[mode].cat) || cats[0]; }
function fitsIn(c) { return ['i', 'h', 'r', 'd', 'w'].filter(l => c.modes.indexOf(l) >= 0 && c.items.length >= MIN_ITEMS[l]); }
function modesText(c) { const f = fitsIn(c).map(l => LETTER_NAME[l]); return f.length ? 'Works in ' + f.join(', ') : 'Too few cards for any game yet'; }

/* ---------- AI rankings: written ahead of time by Claude (ai.js), best first, so they work offline ---------- */
// 'r' follows each category's Blind Rank prompt; 'd' its Bid Draft goal (falls back to 'r' when the goal is the same idea).
const AI = window.FFA_AI || { rank: {}, draft: {} }, AI_T = {};
function aiTable(kind, catId) {
  const key = kind + ':' + catId;
  if (!(key in AI_T)) {
    const src = (kind === 'd' && AI.draft[catId]) || AI.rank[catId];
    let m = null;
    if (src) { const list = src.split('|'); m = new Map(); list.forEach((w, i) => m.set(w, list.length > 1 ? 1 - i / (list.length - 1) : 1)); }
    AI_T[key] = m;
  }
  return AI_T[key];
}
// 0 to 100, where 100 is the AI's top pick in that category. null when the AI has no opinion (your own categories).
function aiScore(kind, catId, card) { const m = aiTable(kind, catId); return m && m.has(card) ? Math.round(100 * m.get(card)) : null; }
// The AI's rank (1 = top) for each of these cards, or null if any card has no AI score.
function aiRanks(catId, items) {
  const sc = items.map(w => aiScore('r', catId, w));
  if (!items.length || sc.some(v => v == null)) return null;
  const r = new Array(items.length);
  items.map((_, i) => i).sort((a, b) => sc[b] - sc[a] || a - b).forEach((it, pos) => { r[it] = pos + 1; });
  return r;
}

/* ---------- state ---------- */
const DEF = {
  imp: { cats: [], imps: 1, hint: 'word', timer: 0 },
  vibe: { teams: false, rounds: 8, trounds: 5, t1: 'Team 1', t2: 'Team 2' },
  bid: { cat: 'heroes', slots: 5, p1: '', p2: '' },
  rank: { cat: 'fastfood', size: 7 },
  vs: { p1: '', p2: '' },
  head: { cats: [], time: 60, rot: 1 },
  who: { cats: [], style: 'pic', ptime: 60, time: 90, pcam: 'user', cam: 'environment', photos: true }
};
// Who Am I? starts with the made-up characters. Real people (celebrities, athletes and so on) are a tap away.
const WHO_FIRST = ['heroes', 'characters', 'cartoons', 'gamechars', 'disney', 'animechars', 'pokemon'];
const asArr = (v, d) => Array.isArray(v) ? v : d;
const S = {
  screen: 'home', mode: null, g: null, modal: null, edit: null, focus: null, peekOpen: false, find: {},
  players: asArr(store.get('players', []), []).filter(p => typeof p === 'string').slice(0, 20),
  custom: asArr(store.get('custom', []), []).filter(c => c && typeof c.name === 'string' && Array.isArray(c.items)),
  sound: store.get('sound', true) !== false,
  buzz: store.get('buzz', true) !== false,
  used: store.get('used', {}) || {},
  cfg: {}
};
const savedCfg = store.get('cfg', {}) || {};
for (const k in DEF) S.cfg[k] = Object.assign({}, DEF[k], savedCfg[k] || {});
S.cfg.imp.cats = asArr(S.cfg.imp.cats, []);
S.cfg.head.cats = asArr(S.cfg.head.cats, []);
function whoCfg() {
  const c = S.cfg.who;
  c.cats = asArr(c.cats, []);
  // The game used to show names instead of pictures, with other ways to play: everyone starts on pictures, once.
  if (c.v !== 2) { c.v = 2; c.style = 'pic'; if (!c.cats.length) c.cats = WHO_FIRST.slice(); }
  if (c.style !== 'ask') c.style = 'pic';
}
whoCfg();
// Word hints became the default; move anyone still on the old default over once.
if (S.cfg.imp.hv !== 2) { if (S.cfg.imp.hint === 'cat') S.cfg.imp.hint = 'word'; S.cfg.imp.hv = 2; }
// The 1v1 names used to live with Bid Draft; both 1v1 games share them now.
if (!S.cfg.vs.p1 && !S.cfg.vs.p2 && (S.cfg.bid.p1 || S.cfg.bid.p2)) { S.cfg.vs.p1 = S.cfg.bid.p1 || ''; S.cfg.vs.p2 = S.cfg.bid.p2 || ''; }
const T = {}; // timers and handles, never saved
const saveCfg = () => store.set('cfg', S.cfg);
const savePlayers = () => store.set('players', S.players);

/* ---------- cards without repeats: unseen cards first, across sessions ---------- */
// keep(word, category id), if given, says which cards may come up.
function draw(ids, n, keep) {
  const fresh = [], old = [];
  ids.forEach(id => {
    const cat = catById(id); if (!cat) return;
    const items = keep ? cat.items.filter(w => keep(w, id)) : cat.items;
    let used = new Set(S.used[id] || []);
    if (items.every(w => used.has(w))) { S.used[id] = keep ? (S.used[id] || []).filter(w => !keep(w, id)) : []; used = new Set(); }
    items.forEach(w => (used.has(w) ? old : fresh).push({ w, c: id }));
  });
  const out = L.shuffle(fresh).concat(L.shuffle(old));
  return n == null ? out : out.slice(0, n);
}
function markUsed(list) {
  list.forEach(x => { const a = S.used[x.c] || (S.used[x.c] = []); if (a.indexOf(x.w) < 0) a.push(x.w); });
  store.set('used', S.used);
}

/* ---------- sound: every effect is made on the spot with Web Audio, so there are no sound files ---------- */
let AC = null, OUT = null, NOISE = null;
const FX = { heard: false, felt: false }; // whether the current tap's action already made its own sound or buzz
function audioUnlock() {
  if (!S.sound) return;
  try {
    if (!AC) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      AC = new Ctx();
      OUT = AC.createGain(); OUT.gain.value = 0.9;
      try { // a gentle limiter keeps stacked sounds loud on phone speakers without crackling
        const comp = AC.createDynamicsCompressor();
        comp.threshold.value = -18; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
        OUT.connect(comp); comp.connect(AC.destination);
      } catch (e) { OUT.connect(AC.destination); }
      const len = Math.floor(AC.sampleRate * 0.8), buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      NOISE = buf;
    }
    if (AC.state !== 'running') AC.resume().catch(() => {});
  } catch (e) { AC = null; }
}
function amp(t0, vol, att, dur) {
  const g = AC.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + att);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  g.connect(OUT);
  return g;
}
function tone(f, dur, type, vol, delay, slide) {
  if (!S.sound || !AC) return;
  FX.heard = true;
  try {
    const t0 = AC.currentTime + (delay || 0), o = AC.createOscillator();
    o.type = type || 'triangle';
    o.frequency.setValueAtTime(f, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
    o.connect(amp(t0, vol || 0.15, Math.min(0.012, dur / 4), dur));
    o.start(t0); o.stop(t0 + dur + 0.05);
  } catch (e) { /* audio refused */ }
}
// Filtered noise: card swishes, drum hits, clock ticks.
function noise(dur, vol, delay, o) {
  if (!S.sound || !AC || !NOISE) return;
  FX.heard = true;
  o = o || {};
  try {
    const t0 = AC.currentTime + (delay || 0), src = AC.createBufferSource(), flt = AC.createBiquadFilter();
    src.buffer = NOISE; src.loop = true;
    flt.type = o.type || 'bandpass'; flt.Q.value = o.q || 1;
    flt.frequency.setValueAtTime(o.f || 2000, t0);
    if (o.to) flt.frequency.exponentialRampToValueAtTime(o.to, t0 + dur);
    src.connect(flt); flt.connect(amp(t0, vol, o.att || 0.004, dur));
    src.start(t0, Math.random() * 0.5); src.stop(t0 + dur + 0.05);
  } catch (e) { /* audio refused */ }
}
const run = (fs, step, dur, vol, d) => fs.forEach((f, i) => tone(f, dur, 'triangle', vol, (d || 0) + i * step));
const sparkle = d => noise(0.35, 0.045, d, { type: 'highpass', f: 7000, att: 0.01 });
const knock = d => { noise(0.06, 0.3, d, { type: 'lowpass', f: 1500 }); tone(300, 0.09, 'triangle', 0.26, d, 130); };
const SFX = {
  // taps and menus
  tap: () => { noise(0.02, 0.07, 0, { type: 'highpass', f: 3000 }); tone(1150, 0.035, 'sine', 0.05); },
  pop: () => tone(470, 0.1, 'sine', 0.17, 0, 940),
  unpop: () => tone(760, 0.11, 'sine', 0.13, 0, 330),
  open: () => noise(0.24, 0.1, 0, { f: 500, to: 2600, q: 0.9, att: 0.08 }),
  whoosh: () => noise(0.36, 0.18, 0, { f: 320, to: 3000, q: 0.7, att: 0.13 }),
  hush: () => noise(0.55, 0.1, 0, { type: 'highpass', f: 2500, to: 5000, att: 0.2 }),
  // cards
  deal: () => { noise(0.11, 0.13, 0, { type: 'highpass', f: 5000, to: 1600, att: 0.01 }); tone(392, 0.05, 'triangle', 0.05, 0.07); },
  shuffle: () => { for (let i = 0; i < 10; i++) noise(0.04, 0.08 + (i % 3) * 0.025, i * 0.038, { f: 2400 + (i % 4) * 550, q: 1.3 }); noise(0.1, 0.13, 0.4, { type: 'highpass', f: 2400, to: 900 }); },
  flip: () => { noise(0.08, 0.13, 0, { f: 1400, to: 4800, q: 1.1 }); tone(523, 0.09, 'triangle', 0.08, 0, 784); },
  unflip: () => noise(0.07, 0.07, 0, { f: 4200, to: 1300, q: 1.1 }),
  // clocks
  tick: () => noise(0.025, 0.18, 0, { f: 3300, q: 6 }),
  beep: () => { tone(1568, 0.09, 'square', 0.05); tone(1568, 0.09, 'triangle', 0.13); },
  count: () => { tone(659, 0.17, 'square', 0.045); tone(659, 0.19, 'triangle', 0.17); },
  go: () => { tone(1319, 0.4, 'square', 0.04); tone(1319, 0.4, 'triangle', 0.17); tone(1976, 0.32, 'triangle', 0.07, 0.03); },
  buzzer: () => { tone(208, 0.8, 'sawtooth', 0.12); tone(220, 0.8, 'square', 0.05); },
  // a snare roll that speeds up and gets louder, for reveals
  drum: dur => { for (let t = 0, gap = 0.1; t < dur; t += gap, gap = Math.max(0.032, gap * 0.9)) { const k = t / dur; noise(0.06, 0.05 + 0.14 * k, t, { f: 1700 + 700 * k, q: 0.8 }); } },
  crash: () => { knock(0); noise(1, 0.15, 0, { type: 'highpass', f: 4500 }); },
  // results
  ok: () => { tone(988, 0.1, 'triangle', 0.18); tone(1319, 0.24, 'triangle', 0.18, 0.08); sparkle(0.08); },
  pass: () => { tone(494, 0.26, 'triangle', 0.15, 0, 233); noise(0.2, 0.05, 0, { f: 1200, to: 500 }); },
  error: () => { tone(196, 0.08, 'square', 0.08); tone(175, 0.14, 'square', 0.08, 0.09); },
  miss: () => { tone(392, 0.16, 'triangle', 0.14); tone(294, 0.34, 'triangle', 0.13, 0.15, 247); },
  meh: () => { tone(587, 0.18, 'triangle', 0.13); tone(554, 0.26, 'triangle', 0.11, 0.13); },
  good: () => run([784, 988], 0.09, 0.22, 0.15),
  great: () => { run([784, 988, 1319], 0.08, 0.24, 0.15); sparkle(0.16); },
  reveal: () => { run([523, 659, 784, 1047], 0.08, 0.22, 0.14); sparkle(0.3); },
  win: () => { run([523, 659, 784, 1047], 0.1, 0.2, 0.15); [1047, 1319, 1568].forEach(f => tone(f, 0.8, 'triangle', 0.08, 0.44)); sparkle(0.44); },
  lose: () => { run([659, 587, 523], 0.17, 0.22, 0.14); tone(440, 0.65, 'triangle', 0.14, 0.51, 330); },
  points: p => SFX[['miss', 'meh', 'good', 'great', 'win'][p] || 'meh'](),
  // game pieces
  sold: () => { knock(0); knock(0.16); tone(1760, 0.42, 'triangle', 0.14, 0.32); tone(2637, 0.3, 'sine', 0.05, 0.32); },
  coin: up => { tone(up ? 1319 : 988, 0.05, 'square', 0.045); tone(up ? 1976 : 1319, 0.1, 'square', 0.04, 0.05); },
  cash: () => { run([1319, 1976, 2637], 0.05, 0.12, 0.06); sparkle(0.1); },
  stamp: () => { knock(0); noise(0.05, 0.08, 0.01, { type: 'highpass', f: 3000 }); },
  place: s => { knock(0); tone(1047 * Math.pow(0.94, s), 0.14, 'triangle', 0.12, 0.02); },
  detent: v => tone(500 + v * 9, 0.02, 'sine', 0.06)
};
// Sound after a short pause, only if the same game is still on screen.
function later(ms, f) { const g = S.g; setTimeout(() => { if (S.g === g) f(); }, ms); }

/* ---------- vibration ---------- */
// Android plays these patterns (ms on, ms off, ...). iPhones have no vibration API: Safari only ticks when a
// switch control flips, and since iOS 26.5 only when a finger really taps it. So on iPhones every button gets
// a see-through label holding a hidden switch (hxDress), and buzzes started by code only tick on older iOS.
const BUZZ = {
  tap: 8, pop: 12, flip: 16, deal: 10, place: 24, stamp: 40, detent: 4, warn: 22, count: 35, pass: 70,
  go: [70, 50, 120], ok: [30, 50, 50], error: [45, 40, 45], reveal: [25, 45, 25, 45, 90],
  win: [40, 60, 40, 60, 160], lose: [160, 90, 260], sold: [35, 80, 35, 90, 130], buzzer: [320, 90, 320, 90, 520]
};
// Pulses that speed up along with the drumroll.
const drumBuzz = sec => { const p = []; for (let t = 0, gap = 100; t < sec * 1000; t += gap, gap = Math.max(34, gap * 0.9)) p.push(18, Math.round(gap - 18)); return p; };
const canVibrate = typeof navigator.vibrate === 'function';
const appleTouch = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// ?hx=1 turns the iPhone labels on in any browser, for testing.
const HX = { on: (appleTouch && !canVibrate) || /[?&]hx=1/.test(location.search), lbl: null, tapAt: -1e9 };
const canBuzz = () => HX.on || (canVibrate && !!window.matchMedia && matchMedia('(pointer: coarse)').matches);
function buzz(kind) {
  const p = Array.isArray(kind) ? kind : BUZZ[kind];
  if (!S.buzz || p == null) return;
  FX.felt = true;
  if (canVibrate) {
    try { if (!navigator.userActivation || navigator.userActivation.hasBeenActive) navigator.vibrate(p); } catch (e) { /* no vibration */ }
    return;
  }
  if (!HX.lbl) return;
  // One tick per pulse, at most 3. Skip the first when the finger's own tap on a button just ticked.
  const n = Math.min(3, Array.isArray(p) ? Math.ceil(p.length / 2) : 1), skip = performance.now() - HX.tapAt < 150 ? 1 : 0;
  for (let i = skip; i < n; i++) setTimeout(() => { try { HX.lbl.click(); } catch (e) { /* no haptics */ } }, i * 130);
}
const HX_SEL = 'button[data-a], [role="button"][data-a], .hd-zone';
function hxDress(root) {
  const els = root.matches && root.matches(HX_SEL) ? [root] : [];
  if (root.querySelectorAll) els.push(...root.querySelectorAll(HX_SEL));
  els.forEach(el => {
    if (el.querySelector(':scope > [data-hx]')) return;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    // Keep the label inside its own button's layer, so a sticky bar or sheet drawn over the button also gets the tap.
    el.style.isolation = 'isolate';
    el.insertAdjacentHTML('beforeend', '<label data-hx aria-hidden="true"><input type="checkbox" switch></label>');
  });
}
function hxInit() {
  if (!HX.on) return;
  const box = document.createElement('label');
  box.hidden = true; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<input type="checkbox" switch tabindex="-1">';
  document.body.appendChild(box);
  HX.lbl = box;
  document.addEventListener('click', e => { if (e.isTrusted && e.target.hasAttribute && e.target.hasAttribute('data-hx')) HX.tapAt = performance.now(); }, true);
  hxDress(document.body);
  // Screens redraw all the time, so dress new buttons as they appear (and ones whose text was replaced).
  new MutationObserver(list => list.forEach(m => { if (m.target.nodeType === 1) hxDress(m.target); })).observe(document.body, { childList: true, subtree: true });
}
function confetti(n) {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cols = ['#ff5a47', '#ff74b8', '#ffc93a', '#45d4ff', '#bdf23f', '#ffffff'];
  let h = '';
  for (let i = 0; i < (n || 80); i++) {
    const x = (Math.random() * 100).toFixed(1), dx = ((Math.random() - 0.5) * 50).toFixed(1), r = Math.round(Math.random() * 900 - 450);
    const d = (1.4 + Math.random() * 1.3).toFixed(2), dl = (Math.random() * 0.35).toFixed(2);
    h += `<i style="left:${x}vw;--dx:${dx}vw;--r:${r}deg;--d:${d}s;animation-delay:${dl}s;background:${cols[i % cols.length]}"></i>`;
  }
  fxEl.innerHTML = h;
  clearTimeout(T.fx); T.fx = setTimeout(() => { fxEl.innerHTML = ''; }, 3300);
}
function toast(msg) {
  toastEl.textContent = msg; toastEl.classList.add('on');
  clearTimeout(T.toast); T.toast = setTimeout(() => toastEl.classList.remove('on'), 2400);
}
function copyText(text, okMsg) {
  const fallback = () => { S.modal = { t: 'copy', text }; renderModal(); };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => toast(okMsg), fallback);
    else fallback();
  } catch (e) { fallback(); }
}
function bump(el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
function wake(on) {
  try {
    if (on) { if (!T.wl && navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { T.wl = l; }).catch(() => {}); }
    else if (T.wl) { T.wl.release().catch(() => {}); T.wl = null; }
  } catch (e) { /* screen may sleep */ }
}
function stopTimers() {
  clearInterval(T.imp); clearInterval(T.hd); clearInterval(T.who); clearTimeout(T.shuf); clearTimeout(T.wait);
  camStop(); whoDropShots();
  clearTimeout(T.cd); clearTimeout(T.flash); clearTimeout(T.end); clearTimeout(T.drum); clearTimeout(T.vbr);
  wake(false);
}

/* ---------- rendering ---------- */
const V = {}, SETUP = {}, GAME = {}, A = {}, BIND = {};
function render() {
  const m = (S.screen === 'setup' || S.screen === 'game') && MODES[S.mode] ? S.mode : null;
  app.style.setProperty('--c', m ? MODES[m].color : 'var(--gold)');
  app.className = 'scr-' + S.screen;
  // The clue giver's secret screen goes dark so the whole room can tell not to look.
  document.body.classList.toggle('private', S.screen === 'game' && !!S.g && S.g.mode === 'vibe' && S.g.phase === 'clue');
  app.innerHTML = (V[S.screen] || V.home)();
  renderModal();
  after();
}
function go(screen) { S.screen = screen; render(); window.scrollTo(0, 0); }
function after() {
  if (S.focus) { const el = document.getElementById(S.focus); S.focus = null; if (el) { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } } }
  document.querySelectorAll('[data-filter]').forEach(inp => { const q = S.find[inp.id]; if (q) { inp.value = q; applyFilter(inp); } });
  const g = S.g;
  if (S.screen === 'game' && g) {
    if (g.mode === 'vibe' && g.phase === 'guess') bindScale();
    if (g.mode === 'head' && (g.phase === 'count' || g.phase === 'play' || g.phase === 'end')) bindStage();
    if (g.mode === 'imp' && (g.phase === 'deal' || g.phase === 'peekcard')) bindHold();
    if (g.mode === 'vibe' && g.phase === 'clue') bindPeek();
    if (g.mode === 'who' && WHO_LIVE.indexOf(g.phase) >= 0) whoBind();
  }
}

const top = (title, mode) => `<div class="top"><button class="btn ghost sm" data-a="go" data-v="home">‹ Games</button><h2>${esc(title)}</h2>${mode ? `<button class="btn ghost sm" data-a="rules" data-v="${mode}">Rules</button>` : ''}</div>`;
const gtop = title => `<div class="top"><button class="btn ghost sm" data-a="quit">Quit</button><h2>${esc(title)}</h2><button class="btn ghost sm" data-a="rules" data-v="${S.mode}">Rules</button></div>`;
const panel = (title, sub, body) => `<section class="panel"><h3>${esc(title)}${sub ? ` <small>${esc(sub)}</small>` : ''}</h3>${body}</section>`;
const optRow = (label, body, note) => `<div class="opt"><span class="lbl2">${esc(label)}</span>${body}${note ? `<p class="note">${esc(note)}</p>` : ''}</div>`;
const cta = (action, label, why) => `<div class="cta"><button class="btn big go" data-a="${action}" ${why ? 'disabled' : ''}>${esc(label)}</button>${why ? `<p class="why">${esc(why)}</p>` : ''}</div>`;
function seg(path, opts, cur) {
  const [mode, key] = path.split('.');
  if (cur === undefined) cur = S.cfg[mode][key];
  return `<div class="seg" role="group">${opts.map(o => { const on = o[0] === cur; return `<button class="chip ${on ? 'on' : ''}" data-a="opt" data-v="${path}:${o[0]}" aria-pressed="${on}" ${o[2] ? 'disabled' : ''}>${esc(o[1])}</button>`; }).join('')}</div>`;
}
function playerEditor() {
  const p = S.players;
  const chips = p.length ? `<div class="chips">${p.map((n, i) => `<span class="pchip">${esc(n)}<button class="x" data-a="delPlayer" data-v="${i}" aria-label="Remove ${esc(n)}">×</button></span>`).join('')}</div>` : '';
  const more = p.length
    ? `<div class="row" style="margin-top:12px"><button class="btn sm" data-a="shufflePlayers">Shuffle order</button><button class="btn sm" data-a="clearPlayers">Clear all</button></div>`
    : `<div class="quick">No names? Just number us: ${[3, 4, 5, 6, 8].map(k => `<button class="chip" data-a="quickPlayers" data-v="${k}">${k}</button>`).join('')}</div>`;
  return `${chips}<form class="addrow" data-submit="addPlayer"><input type="text" id="pl-new" maxlength="16" placeholder="Add a name" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="Player name"><button class="btn sm go" type="submit">Add</button></form>${more}`;
}
function catPicker(mode, letter, multi) {
  const cats = mode === 'who' ? whoCats() : catsFor(letter), cfg = S.cfg[mode];
  const sel = multi ? cfg.cats.filter(id => cats.some(c => c.id === id)) : [];
  const chips = cats.map(c => {
    const on = multi ? sel.indexOf(c.id) >= 0 : cfg.cat === c.id;
    return `<button class="chip ${on ? 'on' : ''}" data-a="catPick" data-v="${mode}:${esc(c.id)}" data-name="${esc(c.name.toLowerCase())}" aria-pressed="${on}"><span aria-hidden="true">${esc(c.emoji)}</span>${esc(c.name)}<span class="n">${c.items.length}</span></button>`;
  }).join('');
  const lead = multi
    ? `<button class="chip ${sel.length ? '' : 'on'}" data-a="catMix" data-v="${mode}" aria-pressed="${!sel.length}">Mix of everything</button>`
    : `<button class="chip" data-a="catRandom" data-v="${mode}:${letter}">Surprise me</button>`;
  return `<input type="search" class="find" id="find-${mode}" data-filter="1" placeholder="Search ${cats.length} categories" aria-label="Search categories" autocomplete="off"><div class="chips">${lead}${chips}</div>`;
}
function applyFilter(inp) {
  const q = inp.value.trim().toLowerCase(), box = document.getElementById(inp.dataset.filter) || inp.nextElementSibling;
  if (!box) return;
  box.querySelectorAll('[data-name]').forEach(ch => { ch.hidden = !!q && ch.dataset.name.indexOf(q) < 0; });
}

/* ---------- install as a phone app (only when opened on its own website) ---------- */
let framed = true;
try { framed = window.self !== window.top; } catch (e) { framed = true; }
let installEvt = null;
const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (S.screen === 'home') render(); });
function installCard() {
  if (framed || standalone() || store.get('hideInstall', false)) return '';
  if (installEvt) return '<div class="install"><p>Install Free For All as an app: full screen, and it works with no signal.</p><div class="row"><button class="btn sm go" data-a="install">Install</button><button class="btn sm ghost" data-a="hideInstall">Not now</button></div></div>';
  if (isIOS()) return '<div class="install"><p>Put it on your home screen: tap Safari\'s Share button, then <b>Add to Home Screen</b>. It opens full screen and works with no signal.</p><div class="row"><button class="btn sm ghost" data-a="hideInstall">Got it</button></div></div>';
  return '';
}
A.install = () => {
  if (!installEvt) return;
  const ev = installEvt;
  ev.prompt();
  ev.userChoice.then(() => { installEvt = null; render(); }, () => { installEvt = null; render(); });
};
A.hideInstall = () => { store.set('hideInstall', true); render(); };

/* ---------- send the app to friends ---------- */
// Always the public website, even from another copy of the app (a claude.ai link needs a Claude sign-in).
const SITE = 'https://jordankyee-star.github.io/free-for-all/';
const SHARE_ICO = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
// The phone's own share menu (AirDrop, Messages, Snapchat...). No share menu, or it fails? Copy the link instead.
A.share = () => {
  const copy = () => copyText(SITE, 'Link copied. Paste it to your friends');
  SFX.pop(); buzz('pop');
  if (!navigator.share) { copy(); return; }
  navigator.share({ title: 'Free For All', text: 'Free party games for your phone: Imposter, Vibe Check, Bid Draft, Blind Rank, Forehead Frenzy and Who Am I? No ads, every category unlocked.', url: SITE })
    .catch(e => { if (!e || e.name !== 'AbortError') copy(); });
};

/* ---------- home, players, categories ---------- */
V.home = () => `
  <header>
    <div class="home-top"><h1 class="logo">Free For All</h1><svg class="fan" viewBox="0 0 120 84" aria-hidden="true"><use href="#spr-fan"/></svg></div>
    <p class="sub">Six pass-the-phone party games. ${BUILTIN.length} categories, every one unlocked. No ads.</p>
    ${installCard()}
  </header>
  <section class="decks" aria-label="Games">${ORDER.map(k => { const m = MODES[k]; return `<button class="deck" style="--c:${m.color}" data-a="setup" data-v="${k}"><span><span class="deck-name">${m.name}${m.isNew ? '<span class="deck-new">New</span>' : ''}</span><span class="deck-blurb">${m.blurb}</span><span class="deck-meta">${m.meta}</span></span><svg viewBox="0 0 160 120" aria-hidden="true"><use href="#${m.art}"/></svg></button>`; }).join('')}</section>
  <button class="btn sendbtn" data-a="share">${SHARE_ICO}Send to friends</button>
  <nav class="util" aria-label="More">
    <button class="btn ghost sm" data-a="go" data-v="players">Players · ${S.players.length}</button>
    <button class="btn ghost sm" data-a="go" data-v="cats">Categories · ${allCats().length}</button>
    <button class="btn ghost sm" data-a="sound" aria-pressed="${S.sound}">Sound ${S.sound ? 'on' : 'off'}</button>
    ${canBuzz() ? `<button class="btn ghost sm" data-a="vib" aria-pressed="${S.buzz}">Vibrate ${S.buzz ? 'on' : 'off'}</button>` : ''}
  </nav>
  <p class="foot">Players, settings and your own categories are saved on this device.</p>`;

V.players = () => top('Players')
  + panel("Who's playing?", plural(S.players.length, 'player'), playerEditor() + '<p class="note">Every game uses this list.</p>')
  + `<div class="cta"><button class="btn big go" data-a="go" data-v="home">Done</button></div>`;

function catRow(c, act) {
  const dots = ['i', 'h', 'r', 'd'].map(l => { const k = ORDER.find(m => MODES[m].letter === l); return `<i class="md ${fitsIn(c).indexOf(l) >= 0 ? '' : 'off'}" style="background:${MODES[k].color}"></i>`; }).join('');
  return `<button class="crow" data-a="${act}" data-v="${esc(c.id)}" aria-label="${esc(c.name)}, ${plural(c.items.length, 'card')}. ${esc(modesText(c))}"><span class="em" aria-hidden="true">${esc(c.emoji)}</span><span><span class="cn">${esc(c.name)}</span><span class="cm">${dots}</span></span><span class="cc">${c.items.length}</span></button>`;
}
V.cats = () => {
  const key = `<div class="keyrow">${['i', 'h', 'r', 'd'].map(l => { const k = ORDER.find(m => MODES[m].letter === l); return `<span><i class="md" style="background:${MODES[k].color}"></i>${MODES[k].name}</span>`; }).join('')}</div>`;
  return top('Categories')
    + panel('Your categories', plural(S.custom.length, 'category', 'categories'),
      (S.custom.length ? `<div>${customCats().map(c => catRow(c, 'catEdit')).join('')}</div>` : '<p class="note" style="margin-top:0">Make your own for inside jokes, your friend group or your class. They show up in every game.</p>')
      + '<div class="row" style="margin-top:12px"><button class="btn sm go" data-a="catNew">New category</button></div>')
    + panel('Built in', `${BUILTIN.length} categories · ${BUILTIN_CARDS.toLocaleString()} cards`, key + `<div>${BUILTIN.map(c => catRow(c, 'catView')).join('')}</div>`)
    + panel('Saved on this device', '', '<p class="note" style="margin-top:0">Players, settings and your categories live in this browser. Copy a backup to keep them safe.</p><div class="row" style="margin-top:12px"><button class="btn sm" data-a="backup">Copy backup</button><button class="btn sm" data-a="restore">Restore</button><button class="btn sm" data-a="forget">Reset seen cards</button></div>');
};
function ceCount(text) {
  const p = L.parseCards(text), n = p.items.length, hn = Object.keys(p.hints).length;
  const f = ['i', 'h', 'd', 'w'].filter(l => n >= MIN_ITEMS[l]).map(l => LETTER_NAME[l]);
  return `${plural(n, 'card')}${hn ? `, ${hn} with imposter hints` : ''}. ${f.length ? 'Works in ' + f.join(', ') + '.' : 'Add at least 2 to play.'}${n < MIN_ITEMS.h ? ` Forehead Frenzy needs ${MIN_ITEMS.h}.` : ''}`;
}
const cardsText = c => c.items.map(w => c.hints && c.hints[w] ? w + ' = ' + c.hints[w] : w).join('\n');
V.catEdit = () => {
  const e = S.edit || { id: null, name: '', emoji: '', text: '' };
  return `<div class="top"><button class="btn ghost sm" data-a="go" data-v="cats">‹ Back</button><h2>${e.id ? 'Edit category' : 'New category'}</h2></div>
  <section class="panel"><label for="ce-name" style="margin-top:0">Name</label><input type="text" id="ce-name" data-bind="ceName" maxlength="32" value="${esc(e.name)}" placeholder="Inside jokes" autocomplete="off">
  <label for="ce-emoji">Icon</label><input type="text" id="ce-emoji" data-bind="ceEmoji" maxlength="8" value="${esc(e.emoji)}" placeholder="One emoji" autocomplete="off">
  <label for="ce-items">Cards, one per line</label><textarea id="ce-items" data-bind="ceText" placeholder="The group chat = Phones&#10;Coach's whistle = Gym&#10;Grandma's lasagna = Sunday">${esc(e.text)}</textarea>
  <p class="note">Want a hint for the imposter? Put it after an equals sign, like “Pizza = Italian”. Cards without one give the category as the hint.</p>
  <p class="note" id="ce-count">${ceCount(e.text)}</p></section>
  <div class="cta"><button class="btn big go" data-a="catSave">Save category</button>${e.id ? '<div class="row c" style="margin-top:10px"><button class="btn ghost sm" data-a="catDel">Delete this category</button></div>' : ''}</div>`;
};
V.setup = () => (SETUP[S.mode] || V.home)();
V.game = () => (S.g && GAME[S.g.mode] ? GAME[S.g.mode]() : V.home());

/* ---------- setup screens ---------- */
function catSummary(mode, letter) {
  const cats = catsFor(letter), sel = S.cfg[mode].cats.map(id => cats.find(c => c.id === id)).filter(Boolean);
  const cards = (sel.length ? sel : cats).reduce((s, c) => s + c.items.length, 0).toLocaleString();
  const main = sel.length ? sel.slice(0, 3).map(c => c.emoji + ' ' + c.name).join(', ') + (sel.length > 3 ? ` + ${sel.length - 3} more` : '') : '🎲 Mix of everything';
  const sub = sel.length ? `${plural(sel.length, 'category', 'categories')} · ${cards} cards` : `All ${cats.length} categories · ${cards} cards`;
  return `<button class="pickrow" data-a="catSheet" data-v="${mode}:${letter}"><span class="pr-main">${esc(main)}</span><span class="pr-sub">${sub}</span><span class="pr-go">Change</span></button>`;
}
const HINT_MODES = [
  ['word', 'Word hint', 'The imposter gets a related word, like “Italian” for Pizza. Best for most groups.'],
  ['cat', 'Category hint', 'The imposter only sees the category. Harder.'],
  ['none', 'No hint', 'The imposter gets nothing. Hardest.'],
  ['under', 'Undercover', 'The imposter gets a similar word and has no idea they are the imposter.']
];
SETUP.imp = () => {
  const cfg = S.cfg.imp, n = S.players.length, maxI = L.maxImposters(Math.max(n, 3)), imps = Math.min(cfg.imps, maxI);
  return top('Imposter', 'imp')
    + panel('Players', n >= 3 ? plural(n, 'player') : 'need 3 or more', playerEditor())
    + panel('Category', '', catSummary('imp', 'i'))
    + panel('Settings', '',
      `<div class="setrow"><div><b>Imposters</b><small>${maxI === 3 ? 'Up to 3' : `More unlock at ${maxI === 1 ? 5 : 7} players`}</small></div><div class="stepper"><button class="btn sm" data-a="impImps" data-v="-1" ${imps <= 1 ? 'disabled' : ''} aria-label="One fewer imposter">−</button><output aria-live="polite">${imps}</output><button class="btn sm" data-a="impImps" data-v="1" ${imps >= maxI ? 'disabled' : ''} aria-label="One more imposter">+</button></div></div>`
      + `<div class="opt"><span class="lbl2">Imposter's hint</span><div class="choices" role="radiogroup" aria-label="Imposter's hint">${HINT_MODES.map(h => `<button class="choice${cfg.hint === h[0] ? ' on' : ''}" role="radio" aria-checked="${cfg.hint === h[0]}" data-a="opt" data-v="imp.hint:${h[0]}"><span class="radio" aria-hidden="true"></span><span><b>${h[1]}</b><small>${h[2]}</small></span></button>`).join('')}</div></div>`
      + optRow('Discussion timer', seg('imp.timer', [[0, 'Off'], [2, '2 min'], [3, '3 min'], [5, '5 min']])))
    + cta('impStart', 'Deal the cards', n < 3 ? 'Add at least 3 players' : '');
};
A.impImps = v => {
  const maxI = L.maxImposters(Math.max(S.players.length, 3));
  S.cfg.imp.imps = L.clamp(Math.min(S.cfg.imp.imps, maxI) + Number(v), 1, maxI); saveCfg(); render();
  if (Number(v) > 0) SFX.pop(); else SFX.unpop();
};
A.catSheet = v => { const p = v.split(':'); S.modal = { t: 'cats', mode: p[0], letter: p[1] }; render(); SFX.open(); };
const choiceBtn = (path, o, cur) => { const on = o[0] === cur; return `<button class="choice${on ? ' on' : ''}" role="radio" aria-checked="${on}" data-a="opt" data-v="${path}:${o[0]}"><span class="radio" aria-hidden="true"></span><span><b>${o[1]}</b><small>${o[2]}</small></span></button>`; };
const VIBE_MODES = [
  [false, 'Everyone together', 'One team, one score. See how in sync your group is.'],
  [true, 'Two teams', 'Teams take turns giving clues. Most points wins.']
];
SETUP.vibe = () => {
  const cfg = S.cfg.vibe, p = S.players, r0 = p.filter((_, i) => i % 2 === 0), r1 = p.filter((_, i) => i % 2 === 1);
  const split = !cfg.teams ? '' : `<div class="tsplit">
      <div><input type="text" id="vb-t1" data-bind="t1" maxlength="14" value="${esc(cfg.t1)}" aria-label="Team 1 name"><span>${r0.length ? esc(r0.join(', ')) : 'Add players below'}</span></div>
      <div><input type="text" id="vb-t2" data-bind="t2" maxlength="14" value="${esc(cfg.t2)}" aria-label="Team 2 name"><span>${r1.length ? esc(r1.join(', ')) : 'Add players below'}</span></div></div>
    ${p.length >= 2 ? '<div class="row" style="margin-top:10px"><button class="btn sm" data-a="shufflePlayers">Shuffle teams</button></div>' : ''}`;
  return top('Vibe Check', 'vibe')
    + `<div class="spec" aria-hidden="true">${dial({ id: 'demo', target: 72, guess: 68 })}${specEnds('Cold', 'Hot')}</div><p class="lead" style="margin:12px 0 18px">Example: the clue “bath water” landed 4 away for 3 points.</p>`
    + panel('How you’re playing', '', `<div class="choices" role="radiogroup" aria-label="How you’re playing">${VIBE_MODES.map(o => choiceBtn('vibe.teams', o, !!cfg.teams)).join('')}</div>${split}`)
    + panel('Length', '', cfg.teams ? seg('vibe.trounds', [[3, '3 turns each'], [5, '5 each'], [7, '7 each']]) : seg('vibe.rounds', [[5, '5 rounds'], [8, '8 rounds'], [10, '10 rounds']]))
    + panel('Players', 'optional, so the app picks each clue giver', playerEditor())
    + cta('vibeStart', 'Start', '');
};
// Bid Draft and Blind Rank are 1v1 and share one pair of names: the ones typed on either setup screen,
// else the first two saved players, else Player 1 and Player 2.
function vsNames() {
  const c = S.cfg.vs, a = String(c.p1 || S.players[0] || 'Player 1').trim().slice(0, 14) || 'Player 1';
  let b = String(c.p2 || S.players[1] || 'Player 2').trim().slice(0, 14) || 'Player 2';
  if (b.toLowerCase() === a.toLowerCase()) b = b.slice(0, 12) + ' 2';
  return [a, b];
}
const vsRow = () => {
  const nm = vsNames(), box = i => `<input type="text" id="vs-p${i}" data-bind="vp${i}" maxlength="14" value="${esc(nm[i - 1])}" aria-label="Player ${i} name" autocomplete="off" autocapitalize="words" enterkeyhint="done">`;
  return `<div class="vsrow">${box(1)}<span class="vstag">vs</span>${box(2)}</div>`;
};
SETUP.bid = () => {
  const cfg = S.cfg.bid, cat = pickCat('bid', 'd'), need = 2 * cfg.slots;
  const why = need > cat.items.length ? `${cat.name} has ${cat.items.length} cards but you need ${need}. Pick a smaller team size.` : '';
  return top('Bid Draft', 'bid')
    + panel('Who’s playing?', '1v1, $10 each', vsRow())
    + panel('Category', '', `<p class="goal-in">${esc(cat.emoji)} <b>${esc(cat.name)}</b>: ${esc(cat.draft)}</p>` + catPicker('bid', 'd', false))
    + panel('Team size', `${need} cards get drafted`, seg('bid.slots', [[3, '3 each'], [4, '4 each'], [5, '5 each'], [6, '6 each']]))
    + cta('bidStart', 'Start the auction', why);
};
SETUP.rank = () => {
  const cat = pickCat('rank', 'r');
  return top('Blind Rank', 'rank')
    + panel('Who’s playing?', '1v1, the AI judges', vsRow())
    + panel('Category', '', `<p class="goal-in">${esc(cat.emoji)} <b>${esc(cat.name)}</b>: ${esc(cat.rank)}</p>` + catPicker('rank', 'r', false))
    + panel('Cards to rank', 'the same cards for both of you', seg('rank.size', [[5, '5 cards'], [7, '7 cards'], [10, '10 cards']]))
    + cta('rankStart', 'Start ranking', '');
};
SETUP.head = () => {
  const cfg = S.cfg.head;
  return top('Forehead Frenzy', 'head')
    + panel('Categories', cfg.cats.length ? cfg.cats.length + ' picked' : 'mix of everything', catPicker('head', 'h', true))
    + panel('Round length', '', seg('head.time', [[30, '30 sec'], [60, '60 sec'], [90, '90 sec'], [120, '2 min']]))
    + panel('Guessers', 'optional, for a scoreboard', playerEditor())
    + cta('headStart', "Let's go", '');
};
SETUP.who = () => {
  const cfg = S.cfg.who, pic = cfg.style === 'pic', cats = whoCats(), n = cfg.cats.filter(id => cats.some(c => c.id === id)).length;
  const own = pic && catsFor('w').some(c => c.custom) ? '<p class="note">Your own categories don’t have pictures, so they’re only in Ask your friends.</p>' : '';
  return top('Who Am I?', 'who')
    + panel('How you play', '', `<div class="choices" role="radiogroup" aria-label="How you play">${WHO_STYLES.map(o => choiceBtn('who.style', o, cfg.style)).join('')}</div>`)
    + panel('Characters', n ? n + ' picked' : 'mix of everything', catPicker('who', 'w', true) + own)
    + panel('Turn length', '', pic ? seg('who.ptime', [[30, '30 sec'], [60, '60 sec'], [90, '90 sec'], [120, '2 min']]) : seg('who.time', [[60, '60 sec'], [90, '90 sec'], [120, '2 min'], [180, '3 min']]))
    + panel('Photos', '', seg('who.photos', [[true, 'Snap photos'], [false, 'No photos']]) + `<p class="note">${cfg.photos !== false ? 'One for every card, with the character over the guesser’s head. They stay on this phone and are gone when you leave the game, unless you save them.' : 'The camera picture stays on this phone. Nothing is saved or sent anywhere.'}</p>`)
    + panel('Guessers', 'optional, for a scoreboard', playerEditor())
    + '<div class="row c"><button class="btn ghost sm" data-a="picCredits">Picture credits</button></div>'
    + cta('whoStart', "Let's go", '');
};

/* ---------- Imposter ---------- */
A.impStart = () => {
  const cfg = S.cfg.imp, n = S.players.length;
  if (n < 3) return;
  const pool = catsFor('i');
  let ids = cfg.cats.filter(id => pool.some(c => c.id === id));
  if (!ids.length) ids = pool.map(c => c.id);
  const catId = L.pick(ids), cat = catById(catId), word = draw([catId], 1)[0];
  markUsed([word]);
  stopTimers();
  S.g = {
    mode: 'imp', names: S.players.slice(), cat: catId, word: word.w, hint: cfg.hint,
    alt: cfg.hint === 'under' ? L.pick(cat.items.filter(w => w !== word.w)) : null,
    hintWord: cfg.hint === 'word' ? hintFor(catId, word.w) : null,
    imps: L.sample(S.players.map((_, i) => i), Math.min(cfg.imps, L.maxImposters(n))),
    i: 0, who: 0, seen: false, phase: 'deal', starter: Math.floor(Math.random() * n),
    timer: cfg.timer * 60, left: cfg.timer * 60, run: false, accused: null, steal: null
  };
  T.dealt = null; S.mode = 'imp'; go('game');
  SFX.shuffle(); buzz('deal');
};
// Every card looks the same from across the room: same colors for the crew and the imposter.
function impCard(idx, anim) {
  const g = S.g, cat = catById(g.cat) || { name: 'Mystery', emoji: '?' }, isImp = g.imps.indexOf(idx) >= 0, nm = esc(g.names[idx]);
  const catLine = esc(cat.emoji + ' ' + cat.name);
  let lbl = 'Your secret word', word = g.word, foot = `<span class="cf-foot">${catLine}</span>`;
  if (g.hint === 'under') word = isImp ? g.alt : g.word;
  else if (isImp) {
    lbl = 'Your role'; word = 'Imposter';
    if (g.hint === 'word' && g.hintWord) foot = `<span class="cf-hint"><small>Your hint</small><b>${esc(g.hintWord)}</b></span>`;
    else foot = `<span class="cf-foot">${g.hint === 'none' ? 'No hint. Blend in!' : 'Hint: ' + catLine}</span>`;
  }
  // Always dealt face down: it only shows while someone holds it.
  return `<div class="flip${anim ? ' deal' : ''}" id="imp-card" role="button" tabindex="0" aria-label="Hold to see ${nm}'s card"><div class="flip-in">
    <div class="face back"><span class="cb-name">${nm}</span><span class="cb-mark" aria-hidden="true">?</span><span class="cb-tap">Hold to see your card</span></div>
    <div class="face front" aria-hidden="true"><span class="cf-lbl">${lbl}</span><span class="cf-word">${esc(word)}</span>${foot}</div>
  </div></div>`;
}
const impProgress = g => `<div class="seen" aria-label="Who has seen their card">${g.names.map((nm, i) => `<span class="sp${i < g.i ? ' done' : i === g.i ? ' now' : ''}">${i < g.i ? '✓ ' : ''}${esc(nm)}</span>`).join('')}</div>`;
GAME.imp = () => {
  const g = S.g, n = g.names.length, cat = catById(g.cat) || { name: 'Mystery', emoji: '?' }, head = gtop('Imposter');
  const imps = g.imps.slice().sort((a, b) => a - b), many = imps.length > 1;
  if (g.phase === 'deal' || g.phase === 'peekcard') {
    const peek = g.phase === 'peekcard', idx = peek ? g.who : g.i, nm = esc(g.names[idx]);
    const key = (peek ? 'p' : 'd') + idx, anim = T.dealt !== key; T.dealt = key;
    const next = !peek && idx + 1 < n ? g.names[idx + 1] : null;
    return head + `<div class="stage">${peek ? '' : impProgress(g)}
      <p class="lead c" id="imp-tip">${g.seen ? SEEN_TIP : `Hand the phone to <b>${nm}</b>. Hold the card to see your word.`}</p>
      ${impCard(idx, anim)}
      <button class="btn big go" id="imp-next" data-a="impNext"${g.seen ? '' : ' hidden'}>${peek ? 'Done' : next ? 'Pass to ' + esc(next) : "Everyone's in. Let's go"}</button></div>`;
  }
  if (g.phase === 'clues') {
    const order = g.names.map((_, k) => (g.starter + k) % n);
    return head + `<div class="stage">${g.hint === 'cat' || g.hint === 'under' ? `<p class="pill">${esc(cat.emoji)} ${esc(cat.name)}</p>` : ''}
      <h2 class="huge">${esc(g.names[g.starter])} goes first</h2>
      <ol class="order" aria-label="Clue order">${order.map((i, k) => `<li><span>${k + 1}</span>${esc(g.names[i])}</li>`).join('')}</ol>
      <p class="lead">Say one word that hints at the secret word. Go around twice, then vote.</p>
      ${g.timer ? `<div class="timer"><output id="imp-time">${L.fmtTime(g.left)}</output><div class="row"><button class="btn sm go" id="imp-tbtn" data-a="impTimer">${g.run ? 'Pause' : g.left <= 0 ? 'Restart' : 'Start timer'}</button><button class="btn sm" data-a="impAdd">+30s</button></div></div>` : ''}
      <button class="btn big go" data-a="impVote">Vote</button><button class="btn ghost" data-a="impPeek">Forgot your word?</button></div>`;
  }
  if (g.phase === 'peek') {
    return head + `<div class="stage"><h2 class="huge">Who needs another look?</h2><div class="names">${g.names.map((nm, i) => `<button class="btn" data-a="impPeekPick" data-v="${i}">${esc(nm)}</button>`).join('')}</div><button class="btn ghost" data-a="impBack">Never mind</button></div>`;
  }
  if (g.phase === 'vote') {
    return head + `<div class="stage c"><h2 class="huge">Who's the imposter?</h2><p class="lead">On three, everyone points at their suspect.</p><div class="count" id="imp-count">3</div><button class="btn big go" id="imp-cbtn" data-a="impCount">Count down</button></div>`;
  }
  if (g.phase === 'drum') {
    return head + `<div class="stage c"><p class="kick">The votes are in</p><h2 class="huge">Is ${esc(g.names[g.accused])} ${many ? 'an' : 'the'} imposter?</h2><div class="drum" aria-hidden="true"><i></i><i></i><i></i></div></div>`;
  }
  if (g.phase === 'accuse') {
    return head + `<div class="stage"><h2 class="huge">Who got the most votes?</h2><p class="lead">Tap them to see if you were right. Tied? Point again between the tied players.</p><div class="names">${g.names.map((nm, i) => `<button class="btn" data-a="impAccuse" data-v="${i}">${esc(nm)}</button>`).join('')}</div><button class="btn ghost" data-a="impReveal">Skip and just reveal</button></div>`;
  }
  const under = g.hint === 'under', caught = g.accused != null && g.imps.indexOf(g.accused) >= 0;
  if (caught && !under && g.steal == null) {
    const an = esc(g.names[g.accused]);
    return head + `<div class="stage"><div class="verdict good pop"><p class="v-head">Caught!</p><p class="v-sub">${an} is ${many ? 'an' : 'the'} imposter.</p></div>
      <div class="bigcard"><p class="lbl">Last chance, ${an}</p><p class="word steal">Guess the secret word</p><p class="cat">Say it out loud. Get it right and you steal the win.</p></div>
      <div class="duo"><button class="btn big go" data-a="impSteal" data-v="1">They got it</button><button class="btn big" data-a="impSteal" data-v="0">They missed</button></div></div>`;
  }
  let verdict = '';
  if (g.accused != null) {
    const an = esc(g.names[g.accused]), crew = caught && g.steal !== true;
    const why = !caught ? `${an} was innocent.` : under ? 'You found the undercover player.' : g.steal ? `Caught, but ${an} guessed the word.` : `Caught, and ${an} missed the word.`;
    verdict = `<div class="verdict ${crew ? 'good' : 'bad'} pop"><p class="v-head">${crew ? 'Crew wins!' : many ? 'Imposters win!' : 'Imposter wins!'}</p><p class="v-sub">${why}</p></div>`;
  }
  return head + `<div class="stage">${verdict}
    <div class="bigcard${verdict ? '' : ' pop'}"><p class="lbl">The imposter${many ? 's were' : ' was'}</p><p class="word">${esc(imps.map(i => g.names[i]).join(' & '))}</p>
      <div class="reveal-word"><span>Secret word</span><b>${esc(g.word)}</b><small>${esc(cat.emoji)} ${esc(cat.name)}</small></div>
      ${g.hint === 'word' && g.hintWord ? `<div class="reveal-word"><span>Imposter's hint</span><b>${esc(g.hintWord)}</b></div>` : ''}
      ${under ? `<div class="reveal-word"><span>Decoy word</span><b>${esc(g.alt)}</b></div>` : ''}</div>
    <button class="btn big go" data-a="impStart">Play again</button><button class="btn ghost" data-a="setup" data-v="imp">Change settings</button></div>`;
};
/* Hold to see: the card flips up while a finger (or Space/Enter) is down and flips back on release. */
const SEEN_TIP = 'Got it? Pass the phone on. You can hold again to check.';
function setImpFace(c, up) {
  c.classList.toggle('flipped', up);
  const f = c.querySelectorAll('.face');
  f[0].toggleAttribute('aria-hidden', up); f[1].toggleAttribute('aria-hidden', !up);
}
function hideImpCard() { const c = document.getElementById('imp-card'); if (c && c.classList.contains('flipped')) { setImpFace(c, false); SFX.unflip(); } T.holdId = null; }
function showImpCard() {
  const g = S.g, c = document.getElementById('imp-card');
  if (!c || !g || (g.phase !== 'deal' && g.phase !== 'peekcard')) return;
  c.classList.remove('deal'); setImpFace(c, true); SFX.flip(); buzz('flip');
  if (!g.seen) {
    g.seen = true;
    const b = document.getElementById('imp-next'), t = document.getElementById('imp-tip');
    if (b) b.hidden = false;
    if (t) t.textContent = SEEN_TIP;
  }
}
function bindHold() {
  const c = document.getElementById('imp-card');
  if (!c) return;
  T.holdId = null;
  c.addEventListener('pointerdown', e => {
    if (T.holdId != null) return;
    T.holdId = e.pointerId; e.preventDefault(); audioUnlock();
    try { c.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer */ }
    showImpCard();
  });
  const end = e => { if (e.pointerId === T.holdId) hideImpCard(); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => c.addEventListener(ev, end));
  c.addEventListener('contextmenu', e => e.preventDefault());
  c.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); showImpCard(); } });
  c.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); hideImpCard(); } });
  c.addEventListener('blur', hideImpCard);
}
window.addEventListener('blur', hideImpCard);
document.addEventListener('visibilitychange', () => { if (document.hidden) hideImpCard(); });
A.impNext = () => {
  const g = S.g, dealing = g.phase === 'deal';
  g.seen = false;
  if (g.phase === 'peekcard') g.phase = 'clues';
  else { g.i++; if (g.i >= g.names.length) g.phase = 'clues'; }
  render(); window.scrollTo(0, 0);
  if (dealing && g.phase === 'clues') { SFX.go(); buzz('go'); } else SFX.whoosh();
};
A.impPeek = () => { S.g.phase = 'peek'; render(); SFX.open(); };
A.impBack = () => { S.g.phase = 'clues'; render(); };
A.impPeekPick = v => { const g = S.g; g.who = +v; g.seen = false; g.phase = 'peekcard'; render(); window.scrollTo(0, 0); SFX.whoosh(); };
function impShowTime() {
  const g = S.g, o = document.getElementById('imp-time'), b = document.getElementById('imp-tbtn');
  if (o) o.textContent = L.fmtTime(g.left);
  if (b) b.textContent = g.run ? 'Pause' : g.left <= 0 ? 'Restart' : 'Start timer';
}
function impTick() {
  const g = S.g;
  if (!g || g.mode !== 'imp' || !g.run) { clearInterval(T.imp); return; }
  const now = Date.now(); g.left -= (now - g.stamp) / 1000; g.stamp = now;
  // The clock ticks through the last 10 seconds and beeps on the last 3.
  const s = Math.ceil(g.left);
  if (s !== T.impSec) { T.impSec = s; if (s > 0 && s <= 3) { SFX.beep(); buzz('warn'); } else if (s > 0 && s <= 10) SFX.tick(); }
  if (g.left <= 0) { g.left = 0; g.run = false; clearInterval(T.imp); SFX.buzzer(); buzz('buzzer'); toast("Time's up. Go to the vote"); }
  impShowTime();
}
A.impTimer = () => {
  const g = S.g;
  if (g.run) { g.run = false; clearInterval(T.imp); SFX.unpop(); }
  else { if (g.left <= 0) g.left = g.timer; g.run = true; g.stamp = Date.now(); T.impSec = Math.ceil(g.left); clearInterval(T.imp); T.imp = setInterval(impTick, 250); SFX.pop(); }
  impShowTime();
};
A.impAdd = () => { S.g.left += 30; impShowTime(); SFX.coin(true); };
A.impVote = () => { const g = S.g; g.run = false; clearInterval(T.imp); g.phase = 'vote'; render(); window.scrollTo(0, 0); SFX.open(); };
A.impCount = () => {
  const g = S.g, btn = document.getElementById('imp-cbtn');
  if (btn) btn.disabled = true;
  let n = 3;
  const step = () => {
    const el = document.getElementById('imp-count');
    if (!el || S.g !== g || g.phase !== 'vote') return;
    if (n > 0) { el.textContent = n; bump(el); SFX.count(); buzz('count'); n--; T.cd = setTimeout(step, 850); }
    else { el.textContent = 'Point!'; bump(el); SFX.go(); buzz('go'); T.cd = setTimeout(() => { if (S.g === g && g.phase === 'vote') { g.phase = 'accuse'; render(); window.scrollTo(0, 0); } }, 1100); }
  };
  step();
};
// A drumroll first, then the verdict.
A.impAccuse = v => {
  const g = S.g;
  g.accused = +v; g.steal = null; g.phase = 'drum'; render(); window.scrollTo(0, 0);
  SFX.drum(1.5); buzz(drumBuzz(1.5));
  clearTimeout(T.drum);
  T.drum = setTimeout(() => {
    if (S.g !== g || g.phase !== 'drum') return;
    g.phase = 'reveal'; render(); window.scrollTo(0, 0);
    if (g.imps.indexOf(g.accused) < 0) { SFX.lose(); buzz('lose'); }
    else if (g.hint === 'under') { SFX.crash(); SFX.win(); buzz('win'); confetti(); }
    else { SFX.crash(); SFX.great(); buzz('reveal'); }
  }, 1500);
};
A.impSteal = v => {
  const g = S.g; g.steal = v === '1'; render(); window.scrollTo(0, 0);
  if (g.steal) { SFX.lose(); buzz('lose'); } else { SFX.win(); buzz('win'); confetti(); }
};
A.impReveal = () => { const g = S.g; g.accused = null; g.steal = null; g.phase = 'reveal'; render(); window.scrollTo(0, 0); SFX.reveal(); buzz('reveal'); };

/* ---------- Vibe Check ---------- */
function vbOrder() {
  const all = C.spectra.map((_, i) => i);
  let used = new Set(S.used.__vibe || []);
  if (all.every(i => used.has(i))) { S.used.__vibe = []; used = new Set(); }
  return L.shuffle(all.filter(i => !used.has(i))).concat(L.shuffle(all.filter(i => used.has(i))));
}
function vbDeal() {
  const g = S.g;
  if (g.di >= g.deck.length) { g.deck = vbOrder(); g.di = 0; }
  const idx = g.deck[g.di++];
  g.card = C.spectra[idx]; g.target = L.vibeTarget();
  const u = S.used.__vibe || (S.used.__vibe = []);
  if (u.indexOf(idx) < 0) { u.push(idx); store.set('used', S.used); }
}
A.vibeStart = () => {
  const cfg = S.cfg.vibe, p = S.players.slice();
  stopTimers();
  S.g = {
    mode: 'vibe', teams: !!cfg.teams, names: [cfg.t1 || 'Team 1', cfg.t2 || 'Team 2'],
    players: p, rosters: [p.filter((_, i) => i % 2 === 0), p.filter((_, i) => i % 2 === 1)],
    turns: cfg.teams ? cfg.trounds * 2 : cfg.rounds, turn: 0, scores: [0, 0], hist: [],
    deck: vbOrder(), di: 0, card: null, target: 50, guess: 50, clue: '', phase: 'pass', last: null, peeked: false
  };
  vbDeal(); S.mode = 'vibe'; go('game');
  SFX.shuffle(); buzz('deal');
};
const specEnds = (l, r) => `<div class="spec-ends"><span class="se l">← ${esc(l)}</span><span class="se r">${esc(r)} →</span></div>`;
// Clue givers take turns in roster order; with two teams, each team rotates through its own players.
function vbGiver() {
  const g = S.g, p = g.players || [];
  if (!p.length) return null;
  if (!g.teams) return p[g.turn % p.length];
  const r = (g.rosters || [[], []])[g.turn % 2];
  return r.length ? r[Math.floor(g.turn / 2) % r.length] : null;
}
function vbTrack() {
  const g = S.g, hist = g.hist || [];
  const dot = i => { const h = hist[i]; return h ? `<span class="tk p${h.pts}">${h.pts}</span>` : `<span class="tk${i === g.turn && g.phase !== 'end' ? ' now' : ''}"></span>`; };
  if (!g.teams) return `<div class="track-row"><div class="track" aria-label="Points each round">${Array.from({ length: g.turns }, (_, i) => dot(i)).join('')}</div><b>${g.scores[0]}</b></div>`;
  return [0, 1].map(t => `<div class="track-row${g.phase !== 'end' && g.turn % 2 === t ? ' on' : ''}"><span class="tr-name">${esc(g.names[t])}</span><div class="track">${Array.from({ length: g.turns / 2 }, (_, k) => dot(k * 2 + t)).join('')}</div><b>${g.scores[t]}</b></div>`).join('');
}
/* The dial: a half circle from 0 (left end) to 100 (right end), hub at the bottom middle. */
const DIAL = { cx: 150, cy: 158, R: 140 };
const dAng = v => (v - 50) * 1.8; // degrees clockwise from straight up
function dialPt(r, deg) { const a = (deg - 90) * Math.PI / 180; return [(DIAL.cx + r * Math.cos(a)).toFixed(1), (DIAL.cy + r * Math.sin(a)).toFixed(1)]; }
function dialWedge(r0, r1, a0, a1) {
  const p0 = dialPt(r1, a0), p1 = dialPt(r1, a1), p2 = dialPt(r0, a1), p3 = dialPt(r0, a0);
  return `M${p0[0]} ${p0[1]}A${r1} ${r1} 0 0 1 ${p1[0]} ${p1[1]}L${p2[0]} ${p2[1]}A${r0} ${r0} 0 0 0 ${p3[0]} ${p3[1]}Z`;
}
function dial(o) {
  const { cx, cy, R } = DIAL, id = o.id, face = `M${cx - R} ${cy}A${R} ${R} 0 0 1 ${cx + R} ${cy}Z`;
  let zones = '', ticks = '';
  if (o.target != null) {
    const bands = L.VIBE_BANDS.slice().reverse().map(b => { const h = (b.r + 0.5) * 1.8; return `<path class="w${b.pts}" d="${dialWedge(R * 0.17, R, -h, h)}"/>`; }).join('');
    const nums = [[0, 4], [5.5, 3], [-5.5, 3], [9.5, 2], [-9.5, 2], [13.5, 1], [-13.5, 1]].map(([u, p]) => { const a = u * 1.8, q = dialPt(R * 0.87, a); return `<text class="wn" x="${q[0]}" y="${q[1]}" transform="rotate(${a} ${q[0]} ${q[1]})">${p}</text>`; }).join('');
    zones = `<g class="wz"><g transform="rotate(${dAng(o.target)} ${cx} ${cy})">${bands}${nums}</g></g>`;
  }
  for (let v = 0; v <= 100; v += 10) { const a = dAng(v), p = dialPt(R - 2, a), q = dialPt(R - (v % 50 ? 9 : 15), a); ticks += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`; }
  const needle = o.guess == null ? '' : `<g class="ndl" id="vb-needle" transform="rotate(${dAng(o.guess)} ${cx} ${cy})"><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - R + 14}"/><circle class="kn" cx="${cx}" cy="${cy - R * 0.66}" r="15"/></g>`;
  const cover = o.cover ? `<g class="dcover"><path d="${face}" fill="url(#ds-${id})"/><rect class="dpill" x="${cx - 94}" y="${cy - 75}" width="188" height="36" rx="18"/><text class="dtxt" x="${cx}" y="${cy - 57}">Hold to see the target</text></g>` : '';
  return `<svg class="dial${o.cls ? ' ' + o.cls : ''}" ${o.attrs || 'aria-hidden="true"'} viewBox="0 0 300 170">
    <defs><linearGradient id="dg-${id}" x1="0" x2="1"><stop offset="0" stop-color="#45d4ff"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#ff74b8"/></linearGradient>
    <clipPath id="dc-${id}"><path d="${face}"/></clipPath>
    <pattern id="ds-${id}" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="18" height="18" fill="#ff74b8"/><rect width="9" height="18" fill="#ff9ccd"/></pattern></defs>
    <path d="${face}" fill="url(#dg-${id})"/><g clip-path="url(#dc-${id})">${zones}<g class="dt">${ticks}</g></g>
    ${needle}<circle class="hub" cx="${cx}" cy="${cy}" r="15"/><path class="rim" d="${face}"/><rect class="base" x="${cx - R - 8}" y="${cy - 2}" width="${2 * R + 16}" height="12" rx="6"/>${cover}</svg>`;
}
const EYE_OFF = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3.2"/><path d="M4 4l16 16"/></svg>';
const EYE_ON = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3.2"/></svg>';
const VB_TIP = 'Got it? Hand the phone back, then say your clue out loud.';
GAME.vibe = () => {
  const g = S.g, head = gtop('Vibe Check'), l = g.card[0], r = g.card[1], giver = vbGiver(), gv = giver ? esc(giver) : '';
  const ends = specEnds(l, r);
  const round = g.teams ? `Round ${Math.floor(g.turn / 2) + 1} of ${g.turns / 2}` : `Round ${g.turn + 1} of ${g.turns}`;
  const team = g.teams ? ` <span class="tchip">${esc(g.names[g.turn % 2])}</span>` : '';
  const who = giver ? gv : g.teams ? esc(g.names[g.turn % 2]) + '’s clue giver' : 'the clue giver';
  if (g.phase === 'pass') {
    return head + `<div class="stage"><div class="vb-board">${vbTrack()}</div>
      <div class="handoff"><span class="ho-ico">${EYE_OFF}</span><p class="kick">${round}${team}</p>
      <h2 class="huge">Pass the phone to ${who}</h2>
      <p class="lead">${giver ? gv + ' gives the clue this round. ' : ''}The next screen is secret, so everyone else look away.</p></div>
      <button class="btn big go" data-a="vbClue">${giver ? `I'm ${gv}. Show me` : "I'm the clue giver. Show me"}</button></div>`;
  }
  if (g.phase === 'clue') {
    return head + `<div class="stage"><div class="secret">${EYE_OFF}<div><b>Only ${giver ? gv : 'the clue giver'} looks</b><span>Everyone else, look away until the phone comes back.</span></div></div>
      <div class="spec">${dial({ id: 'clue', target: g.target, cover: true, cls: 'peek', attrs: 'id="vb-peek" role="button" tabindex="0" aria-label="Hold to see the target"' })}${ends}</div>
      <p class="lead c" id="vb-tip">${g.peeked ? VB_TIP : 'Hold the dial to peek at the target. Let go and it hides again.'}</p>
      <div class="vb-after" id="vb-after"${g.peeked ? '' : ' hidden'}><p class="lead c">Think of one clue that lands right on the 4, somewhere between “${esc(l)}” and “${esc(r)}”. No typing: you say it out loud.</p>
        <button class="btn big go" data-a="vbHide">Got it. Hand the phone back</button></div>
      <div class="row c"><button class="btn ghost sm" data-a="vbNew">Different card</button></div></div>`;
  }
  if (g.phase === 'guess') {
    return head + `<div class="stage"><div class="public">${EYE_ON}<span>Everyone can look now</span></div>
      <p class="kick">${round} · ${giver ? 'Everyone but ' + gv + ' guesses' : 'Everyone guesses'}</p>
      <h2 class="huge">${giver ? `Listen to ${gv}'s clue` : 'Listen to the clue'}</h2>
      <div class="spec">${dial({ id: 'guess', guess: g.guess, cls: 'live', attrs: `id="vb-scale" role="slider" tabindex="0" aria-label="Your guess" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${g.guess}"` })}${ends}</div>
      <p class="lead c">Drag the needle. Talk it out, then lock it in.</p><button class="btn big go" data-a="vbLock">Lock it in</button></div>`;
  }
  if (g.phase === 'reveal') {
    // Just locked in: the target waits for the drumroll before it swings into view.
    const s = g.last, fresh = T.vbFresh; T.vbFresh = false;
    return head + `<div class="stage${fresh ? ' suspense' : ''}"><p class="kick">${round}${giver ? ' · ' + gv + '’s clue' : ''}</p>
      <div class="spec">${dial({ id: 'rev', target: g.target, guess: g.guess, cls: 'reveal' })}${ends}</div>
      <div class="vb-result p${s.pts} pop"><b>+${s.pts}</b><span>${esc(s.label)}<small>${s.d === 0 ? 'Right on it' : s.d + ' away'}</small></span></div>
      <div class="vb-board">${vbTrack()}</div>
      <button class="btn big go" data-a="vbNext">${g.turn + 1 >= g.turns ? 'See the final score' : 'Next round'}</button></div>`;
  }
  let cls, title, sub;
  if (g.teams) {
    const a = g.scores[0], b = g.scores[1];
    cls = a === b ? 'mid' : 'good'; title = a === b ? "It's a tie!" : esc(g.names[a > b ? 0 : 1]) + ' wins!'; sub = `${Math.max(a, b)} to ${Math.min(a, b)}`;
  } else {
    const p = g.scores[0] / (4 * g.turns);
    cls = p >= 0.55 ? 'good' : p >= 0.3 ? 'mid' : 'bad'; title = plural(g.scores[0], 'point'); sub = esc(L.vibeRating(g.scores[0], g.turns));
  }
  // Best clue giver: whoever's clues earned the most points.
  const hist = (g.hist || []).filter(Boolean), byGiver = {};
  hist.forEach(h => { if (h.giver) byGiver[h.giver] = (byGiver[h.giver] || 0) + h.pts; });
  const bestGiver = Object.keys(byGiver).sort((a, b) => byGiver[b] - byGiver[a])[0];
  const recap = hist.map((h, k) => `<li><span class="rk p${h.pts}">+${h.pts}</span><span><b>${esc(h.card[0])} ↔ ${esc(h.card[1])}</b><small>${h.giver ? 'Clue by ' + esc(h.giver) : 'Round ' + (k + 1)}</small></span></li>`).join('');
  return head + `<div class="stage"><div class="verdict ${cls} pop"><p class="v-head">${title}</p><p class="v-sub">${sub}</p></div>
    <div class="vb-board">${vbTrack()}</div>
    ${bestGiver && byGiver[bestGiver] > 0 ? `<div class="award">Best clue giver<b>${esc(bestGiver)} · ${plural(byGiver[bestGiver], 'point')}</b></div>` : ''}
    <section class="panel"><h3>Every round</h3><ol class="recap">${recap}</ol></section>
    <button class="btn big go" data-a="vibeStart">Play again</button><button class="btn ghost" data-a="setup" data-v="vibe">Change settings</button></div>`;
};
/* Hold to peek: the target shows only while the clue giver holds the bar. */
function hideVbPeek() { const el = document.getElementById('vb-peek'); if (el && el.classList.contains('show')) { el.classList.remove('show'); SFX.unflip(); } }
function bindPeek() {
  const el = document.getElementById('vb-peek');
  if (!el) return;
  let pid = null;
  const show = () => {
    el.classList.add('show'); SFX.flip(); buzz('flip');
    const g = S.g;
    if (g && !g.peeked) {
      g.peeked = true;
      const a = document.getElementById('vb-after'), t = document.getElementById('vb-tip');
      if (a) a.hidden = false;
      if (t) t.textContent = VB_TIP;
    }
  };
  const hide = () => { pid = null; hideVbPeek(); };
  el.addEventListener('pointerdown', e => {
    if (pid != null) return;
    pid = e.pointerId; e.preventDefault(); audioUnlock();
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer */ }
    show();
  });
  const end = e => { if (e.pointerId === pid) hide(); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => el.addEventListener(ev, end));
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); show(); } });
  el.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); hide(); } });
  el.addEventListener('blur', hide);
}
window.addEventListener('blur', hideVbPeek);
document.addEventListener('visibilitychange', () => { if (document.hidden) hideVbPeek(); });
function bindScale() {
  const s = document.getElementById('vb-scale');
  if (!s) return;
  const show = v => {
    const was = S.g.guess;
    S.g.guess = v; s.setAttribute('aria-valuenow', v);
    const n = document.getElementById('vb-needle');
    if (n) n.setAttribute('transform', `rotate(${dAng(v)} ${DIAL.cx} ${DIAL.cy})`);
    // The dial clicks every 5 steps (and at both ends), rising in pitch toward the right.
    if (v !== was && (Math.floor(v / 5) !== Math.floor(was / 5) || v === 0 || v === 100)) {
      const now = performance.now();
      if (!(now - T.detAt < 28)) { T.detAt = now; SFX.detent(v); buzz('detent'); }
    }
  };
  // Point the needle at the finger: the angle around the hub becomes 0 (left) to 100 (right).
  const set = (x, y) => {
    const r = s.getBoundingClientRect(), k = 300 / r.width, px = (x - r.left) * k, py = (y - r.top) * k;
    let ang = Math.atan2(DIAL.cy - py, px - DIAL.cx) * 180 / Math.PI;
    if (ang < 0) ang = px < DIAL.cx ? 180 : 0;
    show(Math.round(L.clamp((180 - ang) / 1.8, 0, 100)));
  };
  s.addEventListener('pointerdown', e => { e.preventDefault(); try { s.setPointerCapture(e.pointerId); } catch (err) { /* older browser */ } set(e.clientX, e.clientY); });
  s.addEventListener('pointermove', e => { if (s.hasPointerCapture && s.hasPointerCapture(e.pointerId)) set(e.clientX, e.clientY); });
  s.addEventListener('keydown', e => {
    const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (!d) return;
    e.preventDefault(); show(L.clamp(S.g.guess + d * (e.shiftKey ? 10 : 1), 0, 100));
  });
}
A.vbClue = () => { const g = S.g; g.phase = 'clue'; g.peeked = false; render(); window.scrollTo(0, 0); SFX.hush(); buzz('pop'); };
A.vbNew = () => { const g = S.g; vbDeal(); g.clue = ''; g.peeked = false; render(); SFX.deal(); };
A.vbHide = () => { const g = S.g; g.guess = 50; g.phase = 'guess'; render(); window.scrollTo(0, 0); SFX.whoosh(); buzz('pop'); };
A.vbLock = () => {
  const g = S.g, s = L.vibeScore(g.target, g.guess);
  g.last = s; g.scores[g.teams ? g.turn % 2 : 0] += s.pts;
  (g.hist || (g.hist = []))[g.turn] = { pts: s.pts, giver: vbGiver(), card: g.card };
  g.phase = 'reveal'; T.vbFresh = true; render(); window.scrollTo(0, 0);
  // Drumroll while the needle waits, then the target swings in with a sound for the score.
  SFX.drum(0.85); buzz(drumBuzz(0.85));
  clearTimeout(T.vbr);
  T.vbr = setTimeout(() => {
    if (S.g !== g || g.phase !== 'reveal') return;
    SFX.points(s.pts); buzz(s.pts === 4 ? 'win' : s.pts > 0 ? 'ok' : 'lose');
    if (s.pts === 4) confetti();
  }, 900);
};
A.vbNext = () => {
  const g = S.g; g.turn++;
  clearTimeout(T.vbr);
  if (g.turn >= g.turns) {
    g.phase = 'end'; render();
    const p = g.teams ? 1 : g.scores[0] / (4 * g.turns);
    if (p >= 0.55) { SFX.win(); buzz('win'); confetti(); } else if (p >= 0.3) { SFX.great(); buzz('ok'); } else { SFX.lose(); buzz('lose'); }
  } else { vbDeal(); g.clue = ''; g.peeked = false; g.phase = 'pass'; render(); SFX.whoosh(); }
  window.scrollTo(0, 0);
};

/* ---------- Bid Draft ---------- */
const slotsLeft = p => S.g.slots - p.team.length;
const maxOf = p => L.maxBid(p.money, slotsLeft(p));
A.bidStart = () => {
  const cfg = S.cfg.bid, cat = pickCat('bid', 'd');
  if (2 * cfg.slots > cat.items.length) return;
  stopTimers();
  // 1v1: a coin flip decides who opens the bidding on the first card, then it alternates.
  const ps = vsNames().map(name => ({ name, money: L.BID_BUDGET, team: [] })), first = Math.random() < 0.5 ? 0 : 1;
  S.g = { mode: 'bid', cat: cat.id, budget: L.BID_BUDGET, slots: cfg.slots, ps, queue: draw([cat.id]).map(x => x.w), qi: 0, first, lot: L.lotNew(ps, cfg.slots, first), more: false, undo: [], phase: 'draft', out: false, ai: false, judge: null };
  S.peekOpen = false; T.lot = -1;
  S.mode = 'bid'; go('game');
  SFX.shuffle(); buzz('deal');
};
// Undo steps back one tap at a time: every bid, pass and skip saves the auction first.
function bidSave() {
  const g = S.g;
  g.undo.push(JSON.stringify({ ps: g.ps, qi: g.qi, first: g.first, lot: g.lot, out: g.out }));
  if (g.undo.length > 80) g.undo.shift();
}
A.bidUndo = () => {
  const g = S.g, snap = g.undo.pop(); if (!snap) return;
  Object.assign(g, JSON.parse(snap), { phase: 'draft', more: false, ai: false, judge: null });
  T.lot = -1; render(); toast('Undone'); SFX.unpop();
};
// After a card is won or skipped: the next card comes up (the first bidder moves one seat on), or the teams are set.
function bidNextLot(gap) {
  const g = S.g;
  g.qi++; g.more = false;
  if (g.qi < g.queue.length && g.ps.some(p => slotsLeft(p) > 0)) {
    g.first = (g.first + 1) % g.ps.length;
    g.lot = L.lotNew(g.ps, g.slots, g.first);
    if (!g.lot.done) { render(); later(gap, () => { if (g.phase === 'draft') SFX.deal(); }); return; }
  }
  g.out = g.ps.some(p => slotsLeft(p) > 0); g.phase = 'teams'; g.lot = null;
  render(); window.scrollTo(0, 0);
  later(gap, () => { SFX.win(); buzz('win'); confetti(60); });
}
// When the auction for this card is over, hand it to the top bidder.
function bidSettle() {
  const g = S.g, lot = g.lot, item = g.queue[g.qi];
  if (lot.done === 'sold') {
    const p = g.ps[lot.high];
    p.team.push({ item, price: lot.bid }); p.money -= lot.bid;
    markUsed([{ w: item, c: g.cat }]);
    toast(`Sold! ${p.name} gets ${item} for $${lot.bid}`);
    SFX.sold(); buzz('sold'); bidNextLot(700);
  } else if (lot.done === 'none') {
    toast(`Nobody bid on ${item}`);
    SFX.pass(); buzz('pass'); bidNextLot(320);
  } else render();
}
A.bidRaise = v => {
  const g = S.g, lot = g.lot;
  if (!lot || lot.done) return;
  bidSave();
  if (!L.lotBid(lot, g.ps, g.slots, +v)) { g.undo.pop(); SFX.error(); buzz('error'); return; }
  g.more = false; SFX.coin(true); buzz('tap');
  bidSettle();
};
A.bidMore = () => { const g = S.g; g.more = !g.more; render(); if (g.more) SFX.pop(); else SFX.unpop(); };
A.bidPass = () => {
  const g = S.g, lot = g.lot;
  if (!lot || lot.done) return;
  bidSave(); L.lotPass(lot, g.ps, g.slots); g.more = false;
  if (!lot.done) { SFX.unpop(); buzz('tap'); }
  bidSettle();
};
A.bidSkip = () => { const g = S.g; if (!g.lot) return; bidSave(); toast(`Skipped ${g.queue[g.qi]}`); SFX.pass(); buzz('pass'); bidNextLot(320); };
// The AI's 0-100 score for a pick (only in built-in categories).
const aiPick = it => aiScore('d', S.g.cat, it);
function teamCard(p, o) {
  o = o || {};
  const items = p.team.length ? p.team.map(t => `<li><span>${esc(t.item)}</span><em>$${t.price}</em></li>`).join('') : '<li class="empty">No picks yet</li>';
  const act = o.act ? ` role="button" tabindex="0" data-a="${o.act}" data-v="${o.i}" style="cursor:pointer"` : '';
  return `<div class="team ${o.win ? 'win' : ''}"${act}><div class="th"><b>${esc(p.name)}</b><span>$${p.money} left</span></div><ol>${items}</ol></div>`;
}
GAME.bid = () => {
  const g = S.g, cat = catById(g.cat) || { name: '', draft: '', emoji: '' }, head = gtop('Bid Draft');
  const canAI = !!aiTable('d', g.cat);
  if (g.phase === 'draft') {
    const lot = g.lot, item = g.queue[g.qi], cur = lot.turn != null ? g.ps[lot.turn] : null, mx = cur ? maxOf(cur) : 0, next = lot.bid + 1;
    const filled = g.ps.reduce((s, p) => s + p.team.length, 0), total = g.ps.length * g.slots;
    const anim = T.lot !== g.qi ? ' pop' : ''; T.lot = g.qi;
    const status = lot.high == null ? 'No bids yet' : `Top bid <b>$${lot.bid}</b> · ${esc(g.ps[lot.high].name)}`;
    const seats = g.ps.map((p, i) => {
      const full = slotsLeft(p) <= 0, out = lot.out.indexOf(i) >= 0;
      const st = i === lot.turn ? 'up' : i === lot.high ? 'high' : full || out ? 'out' : '';
      const note = i === lot.turn ? 'Their turn' : i === lot.high ? 'Top bid' : full ? 'Team full' : out ? 'Out' : `${p.team.length}/${g.slots} picks`;
      return `<li class="bidder ${st}"><span class="bn">${esc(p.name)}</span><span class="bm">$${p.money}</span><span class="bs">${note}</span></li>`;
    }).join('');
    const amounts = g.more && cur ? `<div class="chips more">${Array.from({ length: Math.max(0, mx - next) }, (_, k) => next + 1 + k).map(v => `<button class="chip" data-a="bidRaise" data-v="${v}">$${v}</button>`).join('')}</div>` : '';
    return head + `<p class="goal">${esc(cat.draft)}</p>
      <div class="bigcard lot${anim}"><p class="lbl">Up for auction · ${filled} of ${total} spots filled</p><p class="word">${esc(item)}</p><p class="bidline">${status}</p></div>
      <ul class="bidders seats" aria-label="Bidders">${seats}</ul>
      <div class="row c" style="margin-top:12px"><button class="btn ghost sm" data-a="bidSkip">Skip this card</button><button class="btn ghost sm" data-a="bidUndo" ${g.undo.length ? '' : 'disabled'}>Undo</button></div>
      <details class="peek" id="peek" ${S.peekOpen ? 'open' : ''}><summary>Teams so far</summary><div class="h2h">${g.ps.map(p => teamCard(p)).join('')}</div></details>
      <div class="cta"><p class="turnline"><b>${cur ? esc(cur.name) : ''}</b>, bid or pass <small>You can go up to $${mx}</small></p>${amounts}
        <div class="bidrow"><button class="btn big go" data-a="bidRaise" data-v="${next}">Bid $${next}</button><button class="btn" data-a="bidMore" aria-expanded="${!!g.more}" ${mx > next ? '' : 'disabled'}>More</button><button class="btn" data-a="bidPass">Pass</button></div></div>`;
  }
  const [p0, p1] = g.ps, vs = `${esc(p0.name)} vs ${esc(p1.name)}`;
  // The two teams side by side.
  const sides = (o, win) => `<div class="h2h">${g.ps.map((p, i) => teamCard(p, Object.assign({ win: win === i }, o && o.act ? { act: o.act, i } : {}))).join('')}</div>`;
  if (g.phase === 'teams') {
    return head + `<div class="stage" style="justify-content:flex-start"><p class="kick">Head to head</p><h2 class="huge">${vs}</h2><p class="goal">${esc(cat.draft)}</p>${g.out ? '<p class="lead">The deck ran out before both teams filled up.</p>' : ''}
      ${sides()}
      <div class="acts">${canAI ? '<button class="btn big go" data-a="bidAI">Let the AI judge</button>' : ''}<button class="btn big${canAI ? '' : ' go'}" data-a="bidJudgeGo">A friend picks the winner</button><div class="row c"><button class="btn ghost sm" data-a="bidUndo">Undo last pick</button><button class="btn ghost sm" data-a="bidStart">New draft</button></div></div></div>`;
  }
  if (g.phase === 'aidrum') {
    return head + `<div class="stage c"><p class="kick">AI judge</p><h2 class="huge">The AI is comparing your teams pick by pick</h2><p class="lead">${vs}</p><div class="drum" aria-hidden="true"><i></i><i></i><i></i></div></div>`;
  }
  if (g.phase === 'judge') {
    return head + `<div class="stage" style="justify-content:flex-start"><p class="kick">Pass the phone to someone who didn't draft</p><h2 class="huge">Tap the better team</h2><p class="goal">${esc(cat.draft)}</p>${sides({ act: 'bidJudge' })}</div>`;
  }
  if (g.ai) {
    // Best pick vs best pick, second vs second... most matchups won takes it (a tie goes to the higher total).
    const h = L.headToHead(p0.team.map(t => aiPick(t.item) || 0), p1.team.map(t => aiPick(t.item) || 0)), W = h.winner;
    const cell = (p, k, side) => k == null ? `<span class="${side} none">No pick</span>` : `<span class="${side}"><b>${esc(p.team[k].item)}</b><i class="ais">${aiPick(p.team[k].item) || 0}</i></span>`;
    const score = W < 0 ? 'Dead even' : `Wins ${h.wins[W]} to ${h.wins[1 - W]}${h.wins[0] === h.wins[1] ? ' on total score' : ''}`;
    return head + `<div class="stage" style="justify-content:flex-start"><div class="bigcard pop"><p class="lbl">${W < 0 ? 'The AI calls it a tie' : 'The AI picks'}</p><p class="word">${W < 0 ? vs : esc(g.ps[W].name)}</p><p class="cat">${score}</p></div>
      <div class="muhead"><span>${esc(p0.name)}</span><span>${esc(p1.name)}</span></div>
      <ol class="mus" aria-label="Matchups, best pick against best pick">${h.rows.map(r => `<li class="mu w${r.win}">${cell(p0, r.a, 'ma')}<span class="vstag">vs</span>${cell(p1, r.b, 'mb')}</li>`).join('')}</ol>
      <p class="mufoot">Total AI score: <b>${esc(p0.name)} ${h.totals[0]}</b> · <b>${esc(p1.name)} ${h.totals[1]}</b><br>Each pick scores 0 to 100 for this goal: ${esc(cat.draft)} Best pick faces best pick.</p>
      <div class="acts"><button class="btn big go" data-a="bidStart">Draft again</button><button class="btn" data-a="bidJudgeGo">A friend picks instead</button><button class="btn ghost" data-a="setup" data-v="bid">Change category</button></div></div>`;
  }
  const J = g.judge;
  if (J == null) { g.phase = 'teams'; return GAME.bid(); }
  return head + `<div class="stage" style="justify-content:flex-start"><div class="bigcard pop"><p class="lbl">A friend picks</p><p class="word">${esc(g.ps[J].name)}</p><p class="cat">${vs}</p></div>
    ${sides(null, J)}
    <div class="acts"><button class="btn big go" data-a="bidStart">Draft again</button>${canAI ? '<button class="btn" data-a="bidAI">See what the AI thinks</button>' : ''}<button class="btn ghost" data-a="setup" data-v="bid">Change category</button></div></div>`;
};
// AI judge: a drumroll, then best pick vs best pick down the line.
A.bidAI = () => {
  const g = S.g;
  g.phase = 'aidrum'; g.judge = null; render(); window.scrollTo(0, 0);
  SFX.drum(1.4); buzz(drumBuzz(1.4));
  clearTimeout(T.drum);
  T.drum = setTimeout(() => {
    if (S.g !== g || g.phase !== 'aidrum') return;
    g.ai = true; g.phase = 'result'; render(); window.scrollTo(0, 0);
    SFX.crash(); SFX.win(); buzz('win'); confetti();
  }, 1400);
};
// Or someone who didn't draft taps the team they like better.
A.bidJudgeGo = () => { const g = S.g; g.ai = false; g.judge = null; g.phase = 'judge'; render(); window.scrollTo(0, 0); SFX.hush(); };
const bidCrown = () => later(260, () => { SFX.win(); buzz('win'); confetti(); });
A.bidJudge = v => { const g = S.g; g.judge = +v; g.ai = false; g.phase = 'result'; render(); window.scrollTo(0, 0); SFX.stamp(); buzz('stamp'); bidCrown(); };

/* ---------- Blind Rank (1v1, the AI judges) ---------- */
A.rankStart = () => {
  const cfg = S.cfg.rank, cat = pickCat('rank', 'r');
  if (!cat) return;
  const size = Math.min(cfg.size, cat.items.length), picks = draw([cat.id], size);
  markUsed(picks); stopTimers();
  S.g = { mode: 'rank', cat: cat.id, items: picks.map(x => x.w), names: vsNames(), pi: 0, slots: new Array(size).fill(-1), k: 0, last: null, res: [], phase: 'pass' };
  T.card = -1; S.mode = 'rank'; go('game');
  SFX.shuffle(); buzz('deal');
};
GAME.rank = () => {
  const g = S.g, cat = catById(g.cat) || { name: '', emoji: '', rank: '' }, head = gtop('Blind Rank'), N = g.items.length;
  const n0 = esc(g.names[0]), n1 = esc(g.names[1]), goal = `<p class="goal">${esc(cat.emoji)} ${esc(cat.name)} · ${esc(cat.rank)}</p>`;
  if (g.phase === 'pass') {
    const nm = esc(g.names[g.pi]);
    const lead = g.pi ? `Same ${N} cards, same order. No peeking at ${n0}'s list.` : `You both rank the same ${N} cards in secret. Then the AI decides whose list is better.`;
    return head + `<div class="stage"><p class="kick">Ranker ${g.pi + 1} of 2 · ${n0} vs ${n1}</p><h2 class="huge">Pass to ${nm}</h2><p class="lead">${lead}</p><button class="btn big go" data-a="rankGo">I'm ${nm}. Start</button></div>`;
  }
  if (g.phase === 'rank') {
    const anim = T.card !== g.k ? ' pop' : ''; T.card = g.k;
    return head + goal + `<div class="rk-now"><div class="bigcard${anim}"><p class="lbl">${esc(g.names[g.pi])} · Card ${g.k + 1} of ${N}</p><p class="word">${esc(g.items[g.k])}</p></div><div class="next" aria-hidden="true">${'<i></i>'.repeat(N - g.k - 1)}</div></div>
      <ol class="slots">${g.slots.map((it, s) => it < 0
        ? `<li><button class="slot" data-a="rankPlace" data-v="${s}"><span class="sn">${s + 1}</span><span class="st">Put it here</span></button></li>`
        : `<li><div class="slot${s === g.last ? ' just' : ''}"><span class="sn">${s + 1}</span><span class="st">${esc(g.items[it])}</span></div></li>`).join('')}</ol>
      <div class="row c" style="margin-top:14px"><button class="btn ghost sm" data-a="rankUndo" ${g.last == null ? 'disabled' : ''}>Undo last placement</button></div>`;
  }
  if (g.phase === 'done') {
    const first = g.pi === 0;
    const lead = first ? `Your list is hidden. Hand the phone to ${n1}.` : 'Both lists are in. The AI ranked these cards too: whoever matches it best wins.';
    return head + `<div class="stage"><div class="bigcard pop"><p class="lbl">Locked in</p><p class="word">Nice, ${esc(g.names[g.pi])}</p></div><p class="lead">${lead}</p>
      <button class="btn big go" data-a="${first ? 'rankNext' : 'rankJudge'}">${first ? 'Pass to ' + n1 : 'See who wins'}</button><button class="btn ghost" data-a="rankUndo">Wait, undo my last placement</button></div>`;
  }
  if (g.phase === 'rdrum') {
    return head + `<div class="stage c"><p class="kick">AI judge</p><h2 class="huge">The AI is comparing your lists</h2><p class="lead">${n0} vs ${n1}</p><div class="drum" aria-hidden="true"><i></i><i></i><i></i></div></div>`;
  }
  // The verdict: whose list sits closest to the AI's ranking of the same cards.
  const air = aiRanks(g.cat, g.items), acts = '<div class="acts"><button class="btn big go" data-a="rankStart">Rank a new set</button><button class="btn ghost" data-a="setup" data-v="rank">Change category</button></div></div>';
  if (!air || g.res.length < 2) {
    return head + `<div class="stage" style="justify-content:flex-start"><div class="bigcard pop"><p class="lbl">No AI ranking for these cards</p><p class="word">${n0} vs ${n1}</p></div>${goal}` + acts;
  }
  const d = L.rankDuel(g.res[0], g.res[1], air), W = d.winner;
  // Each row: card in the AI's order (with the AI's spot), and the spot each of you gave it.
  // Gold = closer to the AI on that card; a tick = the exact same spot as the AI.
  const row = r => `<li><span class="dr${r.closer === 0 ? ' w' : ''}${r.a === r.ai ? ' x' : ''}">${r.a}</span><span class="dc"><i>${r.ai}</i><b>${esc(g.items[r.i])}</b></span><span class="dr${r.closer === 1 ? ' w' : ''}${r.b === r.ai ? ' x' : ''}">${r.b}</span></li>`;
  return head + `<div class="stage" style="justify-content:flex-start"><div class="bigcard pop"><p class="lbl">${W < 0 ? 'The AI calls it a tie' : 'The AI picks'}</p><p class="word">${W < 0 ? n0 + ' vs ' + n1 : esc(g.names[W])}</p><p class="cat">${n0} ${d.match[0]}% · ${n1} ${d.match[1]}% match with the AI</p></div>${goal}
    <div class="duelhead"><b>${n0}</b><span>The AI's ranking</span><b>${n1}</b></div>
    <ol class="duel" aria-label="Every card in the AI's order, with where each of you put it">${d.rows.map(row).join('')}</ol>
    <p class="mufoot">Closer to the AI: <b>${n0} on ${plural(d.closer[0], 'card')}</b> · <b>${n1} on ${plural(d.closer[1], 'card')}</b><br>Exactly where the AI put it: ${n0} ${d.exact[0]}, ${n1} ${d.exact[1]}. A 100% match means the same order as the AI.</p>` + acts;
};
A.rankGo = () => { S.g.phase = 'rank'; T.card = -1; render(); window.scrollTo(0, 0); SFX.whoosh(); };
A.rankPlace = v => {
  const g = S.g, s = +v;
  if (g.phase !== 'rank' || g.slots[s] !== -1) return;
  g.slots[s] = g.k; g.last = s; g.k++; SFX.place(s); buzz('place');
  if (g.k >= g.items.length) {
    g.res[g.pi] = L.rankOf(g.slots); g.phase = 'done';
    render(); window.scrollTo(0, 0);
    later(220, () => SFX.good());
    return;
  }
  render(); later(170, () => { if (g.phase === 'rank') SFX.deal(); });
};
A.rankUndo = () => {
  const g = S.g; if (g.last == null) return;
  if (g.phase === 'done') { g.res.length = g.pi; g.phase = 'rank'; }
  g.slots[g.last] = -1; g.k--; g.last = null; T.card = -1; render(); SFX.unpop();
};
A.rankNext = () => { const g = S.g; g.pi = 1; g.slots = g.slots.map(() => -1); g.k = 0; g.last = null; g.phase = 'pass'; render(); window.scrollTo(0, 0); SFX.whoosh(); };
// AI judge: a drumroll, then the verdict.
A.rankJudge = () => {
  const g = S.g;
  g.phase = 'rdrum'; render(); window.scrollTo(0, 0);
  SFX.drum(1.4); buzz(drumBuzz(1.4));
  clearTimeout(T.drum);
  T.drum = setTimeout(() => {
    if (S.g !== g || g.phase !== 'rdrum') return;
    g.phase = 'result'; render(); window.scrollTo(0, 0);
    SFX.crash(); SFX.win(); buzz('win'); confetti();
  }, 1400);
};

/* ---------- Forehead Frenzy ---------- */
A.headStart = () => {
  const cfg = S.cfg.head, pool = catsFor('h');
  let ids = cfg.cats.filter(id => pool.some(c => c.id === id));
  if (!ids.length) ids = pool.map(c => c.id);
  stopTimers();
  S.g = { mode: 'head', cats: ids, time: cfg.time, names: S.players.slice(), pi: 0, rounds: 0, scores: {}, deck: [], di: 0, word: null, res: [], phase: 'ready', tilt: false, lock: true, endAt: 0, cur: null, lastName: null };
  S.mode = 'head'; go('game');
  SFX.shuffle(); buzz('deal');
};
function turnHint() {
  if (window.innerWidth > window.innerHeight) return '';
  const r = S.cfg.head.rot > 0;
  return `<div class="turn"><svg viewBox="0 0 72 48" aria-hidden="true"><rect x="6" y="8" width="60" height="34" rx="8" fill="#fff" stroke="#14143c" stroke-width="3"/><rect x="${r ? 11 : 55}" y="18" width="6" height="14" rx="3" fill="#14143c"/><path d="M36 33V16m-6 6l6-6 6 6" fill="none" stroke="#14143c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Turn it sideways with the top of the phone pointing ${r ? 'left' : 'right'}.</span><button class="btn sm" data-a="hdFlip">Flip</button></div>`;
}
function headStage() {
  const g = S.g, ok = g.res.filter(r => r.ok).length;
  return `<div class="hd-wrap" id="hd-wrap"><div class="hd-time"><i id="hd-bar"></i></div><div class="hd-score" id="hd-score">${ok}</div><div class="hd-sec" id="hd-sec">${g.time}</div>
    <div class="hd-word" id="hd-word"><span id="hd-w">${g.phase === 'play' && g.word ? esc(g.word.w) : ''}</span></div>
    <p class="hd-hint t">Tap up here to pass</p><p class="hd-hint b">Tap down here when they get it</p>
    <div class="hd-zone t" data-z="pass"></div><div class="hd-zone b" data-z="ok"></div>
    <div class="hd-flash" id="hd-flash"></div><button class="hd-quit" data-a="quit" aria-label="Stop the round">×</button></div>`;
}
GAME.head = () => {
  const g = S.g;
  if (g.phase === 'count' || g.phase === 'play' || g.phase === 'end') return headStage();
  if (g.phase === 'ready') {
    const nm = g.names.length ? g.names[g.pi % g.names.length] : null;
    return gtop('Forehead Frenzy') + `<div class="stage"><p class="kick">${nm ? 'Up next' : 'Round ' + (g.rounds + 1)}</p><h2 class="huge">${nm ? esc(nm) + ' is guessing' : "Who's guessing?"}</h2>
      <section class="panel how"><p><b>Hold the phone sideways on your forehead,</b> screen facing out.</p><p>Friends describe it, act it out or hum it. No saying the word!</p><p>${T.tiltSeen ? '<b>Tilt the phone down</b> when you get it, <b>tilt it up</b> to pass. Tapping works too.' : '<b>Tap the bottom half</b> when you get it. <b>Tap the top half</b> to pass.'}</p></section>
      ${turnHint()}<button class="btn big go" data-a="hdGo">Start · ${g.time} seconds</button></div>`;
  }
  const ok = g.res.filter(r => r.ok).length, nextNm = g.names.length ? g.names[g.pi % g.names.length] : null;
  const keys = Object.keys(g.scores).sort((a, b) => g.scores[b] - g.scores[a]);
  const board = keys.length > 1 ? panel('Scoreboard', '', `<ol class="board">${keys.map(k => `<li><span>${esc(k)}</span><b>${g.scores[k]}</b></li>`).join('')}</ol>`) : '';
  return gtop('Forehead Frenzy') + `<div class="stage" style="justify-content:flex-start"><p class="kick">${g.lastName ? esc(g.lastName) + "'s round" : 'Round over'}</p><h2 class="huge">${plural(ok, 'point')}</h2>
    <ul class="res">${g.res.map(r => `<li class="${r.ok ? 'ok' : 'no'}"><span aria-hidden="true">${r.ok ? '✓' : '✗'}</span>${r.ok ? esc(r.w) : `<s>${esc(r.w)}</s>`}</li>`).join('') || '<li class="no">No cards this round</li>'}</ul>
    ${board}<div class="acts"><button class="btn big go" data-a="hdNext">${nextNm ? 'Next up: ' + esc(nextNm) : 'Next round'}</button><button class="btn ghost" data-a="setup" data-v="head">Change categories</button></div></div>`;
};
function layoutStage() {
  const w = document.getElementById('hd-wrap');
  if (!w) return;
  const W = window.innerWidth, H = window.innerHeight;
  if (H > W) {
    w.style.width = H + 'px'; w.style.height = W + 'px';
    w.style.transform = S.cfg.head.rot > 0 ? 'rotate(90deg) translateY(-100%)' : 'rotate(-90deg) translateX(-100%)';
  } else { w.style.width = W + 'px'; w.style.height = H + 'px'; w.style.transform = 'none'; }
  fitWord();
}
function fitWord() {
  const box = document.getElementById('hd-word'), sp = document.getElementById('hd-w');
  if (!box || !sp) return;
  let size = Math.floor(Math.min(box.clientHeight * 0.8, box.clientWidth * 0.32, 180));
  for (let i = 0; i < 40; i++) {
    sp.style.fontSize = size + 'px';
    if ((sp.scrollWidth <= sp.clientWidth + 1 && sp.offsetHeight <= box.clientHeight + 1) || size <= 22) break;
    size = Math.floor(size * 0.92);
  }
}
function bindStage() {
  const w = document.getElementById('hd-wrap');
  if (!w) return;
  w.addEventListener('pointerdown', e => {
    const z = e.target.closest('.hd-zone');
    if (!z) return;
    // Touches keep their click: on iPhones that click flips the zone's hidden switch, which is the only way to buzz.
    if (e.pointerType !== 'touch') e.preventDefault();
    audioUnlock();
    headAnswer(z.dataset.z === 'ok');
  });
  layoutStage();
}
function headSay(text) { const sp = document.getElementById('hd-w'); if (sp) { sp.textContent = text; fitWord(); } }
function headFlash(cls, text) { const f = document.getElementById('hd-flash'); if (f) { f.className = 'hd-flash' + (cls ? ' ' + cls : ''); f.textContent = text || ''; } }
function tiltOn() {
  if (T.tilt) return;
  const listen = () => { if (T.tilt) return; T.tilt = true; window.addEventListener('deviceorientation', onTilt); };
  try {
    const D = window.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === 'function') D.requestPermission().then(r => { if (r === 'granted') listen(); }).catch(() => {});
    else if (D) listen();
  } catch (e) { /* motion is not allowed here; taps still work */ }
}
function onTilt(e) {
  const g = S.g;
  if (!g || g.mode !== 'head' || e.beta == null || e.gamma == null) return;
  g.tilt = true; T.tiltSeen = true;
  // How much the screen faces up (+1) or down (-1); 0 is upright on a forehead, in either landscape direction.
  const f = Math.cos(e.beta * Math.PI / 180) * Math.cos(e.gamma * Math.PI / 180);
  if (Math.abs(f) < 0.35) { T.armed = true; return; }
  if (g.phase !== 'play' || !T.armed) return;
  if (f < -0.6) { T.armed = false; headAnswer(true); }
  else if (f > 0.6) { T.armed = false; headAnswer(false); }
}
A.hdFlip = () => { S.cfg.head.rot = S.cfg.head.rot > 0 ? -1 : 1; saveCfg(); render(); SFX.pop(); };
A.hdGo = () => {
  const g = S.g;
  if (g.phase !== 'ready') return;
  tiltOn(); wake(true); T.armed = false;
  g.deck = draw(g.cats); g.di = 0; g.res = []; g.word = null; g.lock = true;
  g.cur = g.names.length ? g.names[g.pi % g.names.length] : null;
  g.phase = 'count'; render();
  let n = 3;
  const step = () => {
    if (S.g !== g || g.phase !== 'count') return;
    if (n > 0) { headSay(String(n)); SFX.count(); buzz('count'); n--; T.cd = setTimeout(step, 800); }
    else { SFX.go(); buzz('go'); headPlay(); }
  };
  step();
};
function headPlay() {
  const g = S.g;
  g.phase = 'play'; g.endAt = Date.now() + g.time * 1000; g.lastSec = g.time;
  headNext(true);
  clearInterval(T.hd); T.hd = setInterval(headTick, 100); headTick();
}
function headNext(first) {
  const g = S.g;
  if (g.di >= g.deck.length) { g.deck = draw(g.cats); g.di = 0; }
  g.word = g.deck[g.di++]; g.lock = false;
  headSay(g.word.w);
  if (!first) SFX.deal();
}
function headTick() {
  const g = S.g;
  if (!g || g.mode !== 'head' || g.phase !== 'play') { clearInterval(T.hd); return; }
  const left = Math.max(0, (g.endAt - Date.now()) / 1000), s = Math.ceil(left);
  const bar = document.getElementById('hd-bar'), sec = document.getElementById('hd-sec');
  if (bar) bar.style.transform = `scaleX(${left / g.time})`;
  if (sec) sec.textContent = s;
  // Ticks for the last 10 seconds, beeps for the last 5.
  if (s !== g.lastSec) { g.lastSec = s; if (s > 0 && s <= 5) { SFX.beep(); buzz('warn'); } else if (s > 0 && s <= 10) SFX.tick(); }
  if (left <= 0) headEnd();
}
function headAnswer(ok) {
  const g = S.g;
  if (!g || g.mode !== 'head' || g.phase !== 'play' || g.lock || !g.word) return;
  g.lock = true; g.res.push({ w: g.word.w, ok }); markUsed([g.word]);
  const sc = document.getElementById('hd-score');
  if (sc) sc.textContent = g.res.filter(r => r.ok).length;
  headFlash(ok ? 'ok' : 'no', ok ? 'Got it!' : 'Pass');
  if (ok) { SFX.ok(); buzz('ok'); } else { SFX.pass(); buzz('pass'); }
  clearTimeout(T.flash);
  T.flash = setTimeout(() => { if (S.g === g && g.phase === 'play') { headFlash(''); headNext(); } }, 700);
}
function headEnd() {
  const g = S.g;
  clearInterval(T.hd); clearTimeout(T.flash);
  g.phase = 'end'; g.lock = true; SFX.buzzer(); buzz('buzzer');
  headFlash('end', 'Time!');
  const ok = g.res.filter(r => r.ok).length, key = g.cur || 'Round ' + (g.rounds + 1);
  g.scores[key] = (g.scores[key] || 0) + ok; g.rounds++; g.lastName = g.cur;
  if (g.names.length) g.pi = (g.pi + 1) % g.names.length;
  T.end = setTimeout(() => {
    if (S.g !== g) return;
    g.phase = 'results'; wake(false); render(); window.scrollTo(0, 0);
    if (ok >= 8) { SFX.win(); confetti(50); } else if (ok >= 5) { SFX.great(); confetti(50); } else if (ok > 0) SFX.good(); else SFX.meh();
  }, 1400);
}
A.hdNext = () => { S.g.phase = 'ready'; render(); window.scrollTo(0, 0); SFX.whoosh(); };

/* ---------- Who Am I? ---------- */
// A picture of a character floats over the guesser's head, like the filter. Two ways to play:
//   'pic'  Name the picture: the selfie camera is on, you see the picture over your own head and say who it is.
//   'ask'  Ask your friends: a friend points the phone at you, and everyone can see who you are but you.
// The face finder (face.js) keeps the card on the head as it moves. Without a camera the card shows on a plain
// screen instead. The camera picture never leaves the phone.
const FACE = window.FFAFace;
const WHO = { shots: [], shotN: 0, K: null, P: null, vid: null, stream: null, facing: 'user', track: null, cv: null, cx: null, px: null, face: null, seenAt: 0, lastDet: 0, pos: null, found: null, high: false, side: 1, raf: 0, els: null };
const WHO_LIVE = ['aim', 'count', 'play', 'end'];
const whoLive = () => !!S.g && S.g.mode === 'who' && S.screen === 'game' && WHO_LIVE.indexOf(S.g.phase) >= 0;
const camOK = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && window.isSecureContext !== false;
const CAM_ICO = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.5A2.5 2.5 0 0 1 5.5 6H7l1.6-2h6.8L17 6h1.5A2.5 2.5 0 0 1 21 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5z"/><circle cx="12" cy="12.5" r="3.6"/></svg>';
const FLIP_ICO = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 10a8 8 0 0 1 14-3.5M19.5 14a8 8 0 0 1-14 3.5"/><path d="M19 3v4h-4M5 21v-4h4"/></svg>';
// Head and shoulders, standing in for the guesser when there's no camera.
const WHO_DUMMY = '<svg class="wh-dummy" id="wh-guide" viewBox="0 0 200 230" aria-hidden="true"><path d="M14 230q8-70 86-70t86 70z"/><ellipse cx="100" cy="88" rx="54" ry="66"/></svg>';
const WHO_STYLES = [
  ['pic', 'Name the picture', 'You see the picture over your own head. Say who it is, then tap. The name shows after.'],
  ['ask', 'Ask your friends', 'Everyone sees the picture but you. Ask yes-or-no questions or get clues until you work it out.']
];
const CAM_ERR = {
  framed: ['The camera only works on the app’s own website', 'Open jordankyee-star.github.io/free-for-all to use it, or play without the camera.'],
  blocked: ['The camera is blocked', 'Allow the camera for this website, then try again. On an iPhone: Settings, then Apps, then Safari, then Camera.'],
  none: ['No camera found', 'This device has no camera the game can use. You can still play without it.'],
  busy: ['The camera is busy', 'Another app is using it. Close that app, then try again.'],
  other: ['The camera didn’t start', 'Try again, or play without the camera.']
};
function camErr(e) {
  const n = e && e.name;
  if (n === 'NotAllowedError' || n === 'SecurityError' || n === 'PermissionDeniedError') return framed ? 'framed' : 'blocked';
  if (n === 'NotFoundError' || n === 'OverconstrainedError' || n === 'DevicesNotFoundError') return 'none';
  if (n === 'NotReadableError' || n === 'TrackStartError' || n === 'AbortError') return 'busy';
  return 'other';
}

/* the characters' pictures */
// pics.js knows where each one is online (Wikipedia, TVmaze and so on). They load while you play: none are in the app.
const PIC_AHEAD = 7, PIC_KEEP = 30, PIC_GIVEUP = 8;
const PIC = { all: new Map(), fails: 0 };
const picOf = x => (window.FFA_PICS ? window.FFA_PICS.info(x.c, x.w) : null);
// null: this card has no picture. Otherwise st says how its picture is doing: 'load', 'ok' or 'bad'.
function picPeek(x) { const i = picOf(x); return i ? PIC.all.get(i.url) || { st: 'load' } : null; }
function picGet(x) {
  const i = picOf(x);
  if (!i) return null;
  let p = PIC.all.get(i.url);
  if (p) { PIC.all.delete(i.url); PIC.all.set(i.url, p); return p; } // the newest ones sit last
  p = { url: i.url, im: new Image(), st: 'load' };
  PIC.all.set(i.url, p);
  const im = p.im, end = ok => {
    if (p.st !== 'load') return;
    clearTimeout(slow);
    p.st = ok ? 'ok' : 'bad';
    if (ok) im.style.setProperty('--r', (im.naturalWidth / im.naturalHeight || 1).toFixed(4)); // its shape, so it fills the card's box
    PIC.fails = ok ? 0 : PIC.fails + 1;
    whoPicIn();
  };
  const slow = setTimeout(() => end(false), 15000);
  im.crossOrigin = 'anonymous'; im.decoding = 'sync'; im.alt = ''; im.draggable = false; // crossOrigin lets photos include it
  im.onload = () => { if (im.decode) im.decode().then(() => end(true), () => end(im.naturalWidth > 0)); else end(true); };
  im.onerror = () => end(false);
  im.src = i.url;
  for (const u of PIC.all.keys()) { if (PIC.all.size <= PIC_KEEP) break; PIC.all.delete(u); }
  return p;
}
function picRetry() { PIC.fails = 0; PIC.all.forEach((p, u) => { if (p.st === 'bad') PIC.all.delete(u); }); }
// The pictures this phone has already saved, for playing with no internet (sw.js saves them as they load).
function picSaved() {
  if (!window.caches) return Promise.resolve(new Set());
  return caches.open('ffa-pics').then(c => c.keys()).then(k => new Set(k.map(r => r.url))).catch(() => new Set());
}
// Name the picture needs a picture for every card, so it only has the built-in categories, and only their cards with one.
function whoCats() {
  const all = catsFor('w');
  if (S.cfg.who.style !== 'pic') return all;
  return all.filter(c => !c.custom).map(c => Object.assign({}, c, { items: c.items.filter(w => picOf({ c: c.id, w })) })).filter(c => c.items.length >= MIN_ITEMS.w);
}
// Some characters are in two categories (Simba, Mario): each comes up once.
function whoDraw(g) {
  const seen = new Set();
  return draw(g.cats, null, g.style === 'pic' ? (w, c) => !!picOf({ c, w }) : null).filter(x => {
    const p = picOf(x), k = x.w.toLowerCase();
    if (seen.has(k) || (p && seen.has(p.url))) return false;
    seen.add(k); if (p) seen.add(p.url);
    return true;
  });
}
function whoUsed(x) { markUsed(S.g.cats.filter(id => { const c = catById(id); return c && c.items.indexOf(x.w) >= 0; }).map(c => ({ w: x.w, c }))); }
// Keep the next few pictures loading, so there's always one ready.
function whoFill() {
  const g = S.g;
  if (!g || g.mode !== 'who') return;
  if (g.deck.length < PIC_AHEAD * 2 && !g.offline) {
    const have = new Set(g.deck.concat(g.word || []).map(x => x.w));
    g.deck = g.deck.concat(whoDraw(g).filter(x => !have.has(x.w)));
  }
  if (PIC.fails >= PIC_GIVEUP) return;
  for (let i = 0, n = 0; i < g.deck.length && n < PIC_AHEAD; i++) { const p = picGet(g.deck[i]); if (p && p.st !== 'bad') n++; }
}
// A picture came in, or failed.
function whoPicIn() {
  const g = S.g;
  if (!g || g.mode !== 'who') return;
  if (PIC.fails >= PIC_GIVEUP) { whoNoNet(); return; }
  whoFill();
  if (g.waiting && g.deck.some(x => { const p = picPeek(x); return p && p.st === 'ok'; })) { g.waiting = false; clearTimeout(T.wait); whoNext(); return; }
  // With friends helping, the name shows straight away and the picture joins it when it's in.
  if (g.style === 'ask' && g.phase === 'play' && g.word && g.shown && WHO.els && !WHO.els.card.classList.contains('wh-pics')) { const p = picPeek(g.word); if (p && p.st === 'ok') whoShow(g.word); }
}
// Nothing is loading. Play with the pictures saved on this phone if there are enough of them, or say what's wrong.
function whoNoNet() {
  const g = S.g;
  if (!g || g.mode !== 'who' || g.style !== 'pic' || g.noNet) return;
  g.noNet = true;
  picSaved().then(saved => {
    if (S.g !== g) return;
    // Mid-turn: any that are left will do, but not the one on screen or one they've already had this turn.
    const on = g.phase === 'play', had = new Set((on ? g.res : []).concat(g.word || []).map(x => x.w));
    const here = x => picPeek(x).st === 'ok' || saved.has(new URL(picOf(x).url).href);
    const left = g.offline ? [] : whoDraw(g).filter(x => !had.has(x.w) && here(x));
    if (left.length >= (on ? 1 : 10)) { g.offline = true; g.noNet = false; g.deck = left; picRetry(); whoPicIn(); if (g.phase === 'ready') render(); return; }
    whoStuck();
  });
}
function whoStuck() {
  const g = S.g;
  if (!g || g.mode !== 'who') return;
  clearTimeout(T.wait);
  const live = whoLive(), some = g.deck.some(x => { const p = picPeek(x); return p && p.st === 'ok'; });
  g.picErr = true;
  // There's still a card to finish, or a few to start with: whoWait comes back here when they run out.
  if (live && !g.waiting && (g.phase !== 'aim' || some)) return;
  g.waiting = false;
  if (live && g.res.length) { whoEnd('net'); return; }
  if (live) { clearInterval(T.who); camStop(); wake(false); g.phase = 'ready'; }
  if (g.phase === 'ready') { render(); window.scrollTo(0, 0); SFX.error(); buzz('error'); }
}
const PIC_ERR = () => framed
  ? ['The pictures only load on the app’s own website', 'Open jordankyee-star.github.io/free-for-all to play with them.']
  : ['The pictures aren’t loading', 'They need internet. Check your connection, then try again.'];
A.whoRetry = () => {
  const g = S.g;
  if (!g || g.phase !== 'ready') return;
  g.picErr = g.noNet = g.offline = false; picRetry(); g.deck = whoDraw(g); whoFill(); render();
};
// Only names are needed for this one, so it works with no internet. It's still the same game: scores and photos stay.
A.whoAsk = () => {
  const g = S.g;
  if (!g || g.mode !== 'who' || g.phase !== 'ready') return;
  S.cfg.who.style = 'ask'; saveCfg();
  g.style = 'ask'; g.time = S.cfg.who.time; g.picErr = g.noNet = g.offline = false; g.deck = whoDraw(g);
  render(); window.scrollTo(0, 0); SFX.shuffle(); buzz('deal');
};
// Back online: carry on loading.
window.addEventListener('online', () => {
  const g = S.g;
  if (!g || g.mode !== 'who' || !(PIC.fails || g.picErr || g.offline)) return;
  if (g.phase === 'ready') A.whoRetry(); else { g.picErr = g.noNet = g.offline = false; picRetry(); whoPicIn(); }
});

// The face finder's data file loads once, the first time it's needed. It's saved for offline play like the rest.
function faceLoad() {
  if (WHO.K) return Promise.resolve(WHO.K);
  if (!WHO.P) {
    WHO.P = (FACE && window.fetch ? fetch('vendor/pico/facefinder').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }) : Promise.reject(new Error('no face finder')))
      .then(buf => (WHO.K = FACE.parse(buf)))
      .catch(() => { WHO.P = null; return null; });
  }
  return WHO.P;
}

/* the camera */
function camVideo() {
  if (!WHO.vid) {
    const v = document.createElement('video');
    v.className = 'camvid'; v.muted = true; v.playsInline = true; v.autoplay = true;
    ['muted', 'playsinline', 'autoplay'].forEach(a => v.setAttribute(a, ''));
    v.setAttribute('aria-hidden', 'true');
    document.body.appendChild(v);
    WHO.vid = v;
  }
  return WHO.vid;
}
function camStart(facing) {
  camStop();
  const g = S.g;
  return navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } } })
    .then(stream => {
      // The turn may have ended while the phone asked about the camera.
      if (S.g !== g || !whoLive() || g.nocam) { stream.getTracks().forEach(t => t.stop()); return; }
      const v = camVideo();
      WHO.stream = stream; WHO.facing = facing;
      v.srcObject = stream;
      v.classList.toggle('mirror', facing === 'user');
      document.body.classList.add('cam-on');
      const p = v.play();
      if (p && p.catch) p.catch(() => { /* it plays once the frames arrive */ });
      whoTip();
    });
}
function camStop() {
  if (WHO.stream) { WHO.stream.getTracks().forEach(t => { try { t.stop(); } catch (e) { /* already stopped */ } }); WHO.stream = null; }
  if (WHO.vid) WHO.vid.srcObject = null;
  document.body.classList.remove('cam-on');
}

/* the card over the guesser's head */
function whoBind() {
  const st = document.getElementById('wh-stage');
  if (!st) return;
  const el = id => document.getElementById(id);
  WHO.els = { st, card: el('wh-card'), box: el('wh-box'), word: el('wh-w'), name: el('wh-name'), guide: el('wh-guide'), top: el('wh-top'), bot: el('wh-bot'), tip: el('wh-tip') };
  whoMeasure();
  st.classList.toggle('wh-found', !!WHO.found);
  whoFit(); whoTip();
  whoPlace(performance.now(), !WHO.pos);
  if (!WHO.raf) WHO.raf = requestAnimationFrame(whoLoop);
}
// Where the top bar ends, where the buttons start and where the card waits when there's no face.
function whoMeasure() {
  const e = WHO.els;
  if (!e) return;
  e.topB = e.top ? e.top.getBoundingClientRect().bottom - 14 : 60;
  e.botT = e.bot ? e.bot.getBoundingClientRect().top : window.innerHeight;
  const r = e.guide && e.guide.getBoundingClientRect();
  e.rest = r ? Math.max(r.top - 20, e.topB + 90) : window.innerHeight * 0.42;
  e.gap = r ? r.width / 2 : 60;
}
// The biggest text that fits a name-only card in two lines or less. On a picture card, "?" and 3-2-1 have a set size.
function whoFit() {
  const e = WHO.els;
  if (!e || !e.word) return;
  const sp = e.word, big = e.card.classList.contains('wh-big');
  if (e.card.classList.contains('wh-pics')) { sp.style.fontSize = ''; return; }
  let size = big ? 80 : 52;
  for (let i = 0; i < 30; i++) {
    sp.style.fontSize = size + 'px';
    if ((sp.scrollWidth <= sp.clientWidth + 1 && sp.offsetHeight <= size * (big ? 1.1 : 2.25)) || size <= 20) break;
    size = Math.floor(size * 0.92);
  }
}
function whoSay(text, big) {
  const e = WHO.els;
  if (!e || !e.word) return;
  e.word.textContent = text;
  e.card.classList.toggle('wh-big', !!big);
  whoFit();
}
// Put a loaded picture on the card. The very same image goes back in each time, so it shows at once.
function whoPic(p) {
  const e = WHO.els;
  if (!e || !e.box) return;
  e.card.classList.add('wh-pics');
  e.word.textContent = '';
  if (p) e.box.replaceChildren(p.im); else e.box.replaceChildren();
}
// The strip with the name on it: after a guess, or all along when friends are helping. how: 'ok', 'no', 'time' or ''.
function whoName(text, how) {
  const e = WHO.els;
  if (!e || !e.name) return;
  const n = e.name;
  n.textContent = text;
  n.className = 'wh-name' + (text ? ' on' : '') + (how ? ' ' + how : '');
  if (!text) return;
  // One line if that's still easy to read, so it covers less of the picture. Otherwise two.
  n.style.whiteSpace = 'nowrap';
  for (let size = 30; size >= 19; size -= 1) { n.style.fontSize = size + 'px'; if (n.scrollWidth <= n.clientWidth) return; }
  n.style.whiteSpace = '';
  for (let size = 25; size >= 13; size -= 1) { n.style.fontSize = size + 'px'; if (n.scrollWidth <= n.clientWidth && n.clientHeight - 12 <= size * 2.2) return; }
}
// A card face up: its picture, or just the name when it has none.
function whoShow(x) {
  const e = WHO.els, p = picPeek(x);
  if (!e || !e.card) return;
  if (p && p.st === 'ok') { whoPic(p); whoName(S.g.style === 'ask' ? x.w : ''); }
  else { e.card.classList.remove('wh-pics'); e.box.replaceChildren(); whoName(''); whoSay(x.w); }
}
function whoTip() {
  const e = WHO.els, g = S.g;
  if (!e || !e.tip || !g || g.mode !== 'who') return;
  const nm = g.cur || 'the guesser', aim = g.phase === 'aim', play = g.phase === 'play';
  let t = '';
  if (g.phase === 'end') t = '';
  else if (g.waiting) t = 'Loading the next picture…';
  else if (!g.nocam && !WHO.stream) t = 'Starting the camera…';
  else if (g.style === 'pic') {
    const say = play && g.res.length < 2 && !g.lock ? 'Say who it is, then tap' : '';
    if (g.nocam) t = aim ? 'Ready? Tap Start' : say;
    else if (WHO.K && !WHO.found) t = aim ? 'Put your face in the oval' : 'Get your face back in the picture';
    else if (WHO.high) t = 'Hold the phone a little higher';
    else t = aim ? (WHO.K ? 'Looking good! Tap Start' : 'Put your face in the oval') : say;
  }
  else if (g.nocam) t = 'Hold it so only the others can see';
  else if (!WHO.K) t = `Keep ${nm}’s head under the card`;
  else if (!WHO.found) t = `Point the camera at ${nm}`;
  else if (WHO.high) t = 'Hold the phone a little higher';
  else t = aim ? `Found ${nm}! Tap Start` : 'Don’t say the name!';
  if (e.tip.textContent !== t) e.tip.textContent = t;
  e.tip.hidden = !t;
}
// A phone held sideways has no room for a picture over the head, so the card goes next to it. (The same test as in index.html.)
const sideways = () => window.innerWidth > window.innerHeight && window.innerHeight <= 560;
// Glide the card toward its spot: just over the face when there is one, else over the outline.
function whoPlace(now, snap) {
  const e = WHO.els;
  if (!e || !e.card || !e.card.isConnected) return;
  const W = window.innerWidth, cw = e.card.offsetWidth, ch = e.card.offsetHeight, pics = e.card.classList.contains('wh-pics');
  const f = WHO.face && now - WHO.seenAt < 700 ? WHO.face : null;
  let x = W / 2, y = e.rest, k = pics && S.g.nocam ? 1.25 : 1;
  if (f) { k = L.clamp(f.size * 2.6 / cw, 0.7, pics ? 1.2 : 1.05); x = f.x; y = f.y - f.size * 0.8 - 16; }
  // A picture is tall, so it shrinks to fit between the top bar and the head, but never too small to make out.
  const room = (y - e.topB - 6) / ch, side = pics && sideways();
  if (side) k = Math.min(1.3, (e.botT + 6 - e.topB) / ch, W * 0.42 / cw);
  else if (pics) k = Math.max(0.65, Math.min(k, room, (W - 12) / cw));
  const high = pics && !side && !!f && room < 0.55;
  const half = cw * k / 2, aim = x;
  if (side) {
    // It only changes sides when the face is well past the middle, so it doesn't hop back and forth.
    if (x < W * 0.42) WHO.side = 1; else if (x > W * 0.58) WHO.side = -1;
    if (!S.g.nocam) x += WHO.side * ((f ? f.size * 0.8 : e.gap) + 18 + half);
    y = e.topB + 4 + ch * k;
  } else y = Math.max(e.topB + ch * k + 6, Math.min(y, e.botT - 40));
  x = L.clamp(x, half + 6, W - half - 6);
  const p = WHO.pos;
  if (!p || snap) WHO.pos = { x, y, k, tip: 0 };
  else { p.x += (x - p.x) * 0.24; p.y += (y - p.y) * 0.24; p.k += (k - p.k) * 0.24; }
  const q = WHO.pos;
  // Near the edge of the screen the card can't sit right over the head, so its point slides over to aim at it.
  const tip = L.clamp((aim - q.x) / q.k, 34 - cw / 2, cw / 2 - 34);
  q.tip = snap ? tip : q.tip + (tip - q.tip) * 0.24;
  e.card.style.transform = `translate(${(q.x - cw / 2).toFixed(1)}px,${(q.y - ch).toFixed(1)}px) scale(${q.k.toFixed(3)})`;
  e.card.style.setProperty('--tip', q.tip.toFixed(1) + 'px');
  if (!!f !== WHO.found || high !== WHO.high) {
    const fresh = !!f && !WHO.found;
    WHO.found = !!f; WHO.high = high; e.st.classList.toggle('wh-found', WHO.found && !high); whoTip();
    if (fresh && S.g.phase === 'aim') { SFX.pop(); buzz('pop'); }
  }
}
// About 25 face checks a second while it has the face; fewer while it searches the whole picture, which costs more.
function whoLoop(now) {
  if (!whoLive()) { WHO.raf = 0; return; }
  WHO.raf = requestAnimationFrame(whoLoop);
  const g = S.g, v = WHO.vid;
  if (!g.nocam && WHO.K && WHO.stream && v && v.readyState >= 2 && v.videoWidth >= 32 && v.videoHeight >= 32) {
    const gap = WHO.face && now - WHO.seenAt < 400 ? 40 : 110;
    if (now - WHO.lastDet >= gap) { WHO.lastDet = now; try { whoDetect(v, now); } catch (e) { /* try the next frame */ } }
  }
  whoPlace(now);
}
function whoDetect(v, now) {
  const W = window.innerWidth, H = window.innerHeight, vw = v.videoWidth, vh = v.videoHeight;
  // Only the part of the video that's on screen: it covers the screen, so its edges are cut off.
  const k = Math.max(W / vw, H / vh), sw = W / k, sh = H / k;
  // 240 pixels across the short side: enough for a face across the room, small enough to check 25 times a second.
  const sc = 240 / Math.min(W, H), dw = Math.round(W * sc), dh = Math.round(H * sc);
  if (!WHO.cv) { WHO.cv = document.createElement('canvas'); WHO.cx = WHO.cv.getContext('2d', { willReadFrequently: true }); }
  if (WHO.cv.width !== dw || WHO.cv.height !== dh) { WHO.cv.width = dw; WHO.cv.height = dh; WHO.px = new Uint8Array(dw * dh); if (WHO.track) WHO.track.reset(); }
  WHO.cx.drawImage(v, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, dw, dh);
  if (!WHO.track) WHO.track = FACE.tracker(WHO.K);
  const f = WHO.track.step(FACE.gray(WHO.cx.getImageData(0, 0, dw, dh).data, WHO.px), dh, dw);
  if (!f) return;
  const s = W / dw;
  // The selfie camera shows a mirror image, so flip the face across too.
  WHO.face = { x: WHO.facing === 'user' ? W - f.x * s : f.x * s, y: f.y * s, size: f.size * s };
  WHO.seenAt = now;
}

/* photos: the guesser with the card over their head, one for every card */
// They stay in the phone's memory only. Leaving or quitting the game drops them, after a warning if some aren't saved.
const SHOT_MAX = 100;
const SHOT_KIND = { ok: ['✓', 'got it', '#bdf23f'], pass: ['✗', 'passed', '#ff5a47'], miss: ['✗', 'missed it', '#ff5a47'], time: ['⏱', 'ran out of time', '#ffc93a'] };
const unsavedShots = () => WHO.shots.filter(s => s.url && !s.saved).length;
const shotCaption = s => (s.style !== 'pic' ? `${s.name || 'The guesser'} as ${s.word}` : s.name ? `${s.name} guessing ${s.word}` : `Guessing ${s.word}`);
const shotOf = r => WHO.shots.find(s => s.id === r.shot);
function whoDropShots() { WHO.shots.forEach(s => { if (s.url) URL.revokeObjectURL(s.url); }); WHO.shots = []; }
function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
// One line if it fits, else two lines as even as possible, like the card on screen.
function shotLines(c, text, max) {
  if (c.measureText(text).width <= max) return [text];
  const w = text.split(' ');
  let best = [text], bm = Infinity;
  for (let i = 1; i < w.length; i++) {
    const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(c.measureText(a).width, c.measureText(b).width);
    if (m < bm) { bm = m; best = [a, b]; }
  }
  return best;
}
// The camera picture as it was on screen, with the card drawn exactly where it floated. Its tag comes later (shotDone),
// once it's certain how the card went.
function whoSnap(r) {
  const g = S.g, v = WHO.vid, e = WHO.els, q = WHO.pos;
  // No photo from a camera that isn't really sending pictures yet.
  if (!g || !g.photos || g.nocam || !WHO.stream || !v || v.readyState < 2 || v.videoWidth < 32 || v.videoHeight < 32 || !e || !e.card || !e.card.isConnected || !q) return;
  try {
    const W = window.innerWidth, H = window.innerHeight, vw = v.videoWidth, vh = v.videoHeight;
    const k0 = Math.max(W / vw, H / vh), sw = W / k0, sh = H / k0;
    // As sharp as the camera gives it, up to 1280 pixels on the long side.
    const P = Math.min(1 / k0, 1280 / Math.max(W, H)), ow = Math.round(W * P), oh = Math.round(H * P);
    const cv = document.createElement('canvas');
    cv.width = ow; cv.height = oh;
    const c = cv.getContext('2d'), ink = '#14143c';
    c.save();
    if (WHO.facing === 'user') { c.translate(ow, 0); c.scale(-1, 1); }
    c.drawImage(v, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, ow, oh);
    c.restore();
    // the card: its shadow, its body, then its point
    const k = q.k * P, cw = e.card.offsetWidth * k, chh = e.card.offsetHeight * k;
    const x0 = q.x * P - cw / 2, y0 = q.y * P - chh, bw = 4 * k, rad = 24 * k, d = 15.6 * k, tx = (q.x + q.tip * q.k) * P, by = y0 + chh, s6 = 6 * k;
    c.fillStyle = ink;
    rrect(c, x0, y0 + s6, cw, chh, rad); c.fill();
    c.beginPath(); c.moveTo(tx - d, by + s6); c.lineTo(tx + d, by + s6); c.lineTo(tx, by + d + s6); c.closePath(); c.fill();
    rrect(c, x0 + bw / 2, y0 + bw / 2, cw - bw, chh - bw, Math.max(0, rad - bw / 2));
    c.fillStyle = '#fff'; c.fill(); c.lineWidth = bw; c.strokeStyle = ink; c.stroke();
    c.beginPath(); c.moveTo(tx, by - d); c.lineTo(tx + d, by); c.lineTo(tx, by + d); c.lineTo(tx - d, by); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(tx + d - bw * 0.7, by); c.lineTo(tx, by + d - bw * 0.7); c.lineTo(tx - d + bw * 0.7, by); c.lineJoin = 'miter'; c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    // offsetLeft and offsetTop start inside the card's border
    const at = n => ({ x: x0 + bw + n.offsetLeft * k, y: y0 + bw + n.offsetTop * k, w: n.offsetWidth * k, h: n.offsetHeight * k });
    const write = (text, x, y, max, size, color) => {
      c.font = `400 ${size}px "Lilita One", "Arial Rounded MT Bold", sans-serif`; c.fillStyle = color;
      const lines = shotLines(c, text, max);
      lines.forEach((t, i) => c.fillText(t, x, y + (i - (lines.length - 1) / 2) * size * 1.05));
    };
    const p = picPeek(r), im = e.card.classList.contains('wh-pics') && p && p.st === 'ok' && p.im.isConnected ? p.im : null;
    if (im) {
      const b = at(im);
      c.save(); rrect(c, b.x, b.y, b.w, b.h, Math.min(12 * k, b.w / 2, b.h / 2)); c.clip(); c.drawImage(im, b.x, b.y, b.w, b.h); c.restore();
      const n = at(e.name);
      if (n.w > 0) { c.fillStyle = ink; rrect(c, n.x, n.y, n.w, n.h, Math.min(12 * k, n.h / 2)); c.fill(); write(r.w, n.x + n.w / 2, n.y + n.h / 2, n.w - 14 * k, (parseFloat(e.name.style.fontSize) || 24) * k, '#fff'); }
    } else write(r.w, x0 + cw / 2, y0 + chh / 2, cw - 2 * (14 * k + bw), (parseFloat(e.word.style.fontSize) || 52) * k, ink);
    // The app's name goes in the top corner: the card always stays below the bar that's there during a turn.
    c.font = `400 ${Math.round(20 * P)}px "Lilita One", sans-serif`; c.textAlign = 'right';
    c.lineJoin = 'round'; c.lineWidth = 5 * P; c.strokeStyle = ink; c.strokeText('Free For All', ow - 16 * P, 28 * P);
    c.fillStyle = '#fff'; c.fillText('Free For All', ow - 16 * P, 28 * P);
    const shot = { id: ++WHO.shotN, name: g.cur, word: r.w, style: g.style, kind: '', turn: g.rounds, url: '', blob: null, saved: false, cv, P, under: null };
    r.shot = shot.id;
    WHO.shots.push(shot);
    // Full? Let go of one that's already saved, or else the oldest.
    while (WHO.shots.length > SHOT_MAX) { const o = WHO.shots.splice(Math.max(0, WHO.shots.findIndex(s => s.saved)), 1)[0]; if (o.url) URL.revokeObjectURL(o.url); }
  } catch (err) { /* no photo this time */ }
}
// "✓ Sam got it" along the bottom, in smaller letters if a long name needs the room. What it covers is kept, so the tag can change.
function shotTag(c, s) {
  const P = s.P, ow = c.canvas.width, oh = c.canvas.height, ink = '#14143c';
  const kd = SHOT_KIND[s.kind], label = `${kd[0]} ${s.name || 'The guesser'} ${kd[1]}`, ph = 44 * P, px0 = 16 * P, py0 = oh - ph - 18 * P;
  const tagFont = z => { c.font = `800 ${z.toFixed(1)}px Nunito, system-ui, sans-serif`; return c.measureText(label).width; };
  const room = ow - 64 * P, wide = tagFont(21 * P), pw = (wide > room ? tagFont(21 * P * room / wide) : wide) + 32 * P;
  const ux = Math.floor(px0 - 3 * P), uy = Math.floor(py0 - 3 * P);
  s.under = { x: ux, y: uy, d: c.getImageData(ux, uy, Math.min(ow - ux, Math.ceil(pw + 8 * P)), Math.min(oh - uy, Math.ceil(ph + 12 * P))) };
  c.fillStyle = ink; rrect(c, px0, py0 + 4 * P, pw, ph, ph / 2); c.fill();
  rrect(c, px0 + 1.5 * P, py0 + 1.5 * P, pw - 3 * P, ph - 3 * P, ph / 2 - 1.5 * P);
  c.fillStyle = kd[2]; c.fill(); c.lineWidth = 3 * P; c.strokeStyle = ink; c.stroke();
  c.fillStyle = ink; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(label, px0 + 16 * P, py0 + ph / 2 + P);
}
function shotFinish(s, cv) {
  const g = S.g;
  cv.toBlob(b => {
    if (!b || WHO.shots.indexOf(s) < 0) return;
    if (s.url) URL.revokeObjectURL(s.url);
    s.blob = b; s.url = URL.createObjectURL(b); s.saved = false;
    // A turn's last photo can finish after its results are already on screen.
    if (S.g === g && g.phase === 'results' && S.screen === 'game') whoRedraw();
  }, 'image/jpeg', 0.86);
}
// How the card went: tag its photo and keep it.
function shotDone(r, kind) {
  const s = r && shotOf(r);
  if (!s || !s.cv) return;
  s.kind = kind;
  try { shotTag(s.cv.getContext('2d'), s); shotFinish(s, s.cv); } catch (e) { WHO.shots = WHO.shots.filter(x => x !== s); }
  s.cv = null;
}
// The result was changed on the results screen: put back what was under the old tag, then draw the new one.
function shotRetag(s, kind) {
  if (!s || s.kind === kind || !s.under) return;
  s.kind = kind;
  if (!s.url) return;
  const im = new Image();
  im.onload = () => {
    if (WHO.shots.indexOf(s) < 0 || s.kind !== kind) return;
    const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight;
    const c = cv.getContext('2d'); c.drawImage(im, 0, 0); c.putImageData(s.under.d, s.under.x, s.under.y);
    shotTag(c, s); shotFinish(s, cv);
  };
  im.src = s.url;
}
const shotFile = s => new File([s.blob], ('who-am-i-' + (s.name || 'guesser') + '-' + s.word).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 56) + '-' + s.id + '.jpg', { type: 'image/jpeg', lastModified: Date.now() });
// iPhones save pictures from the share menu (Save Image). On other phones a download is the sure way to save them, so
// sharing gets a button of its own there, one photo at a time (Chrome refuses more than 10).
const canShareShot = s => { try { return !!(s.blob && navigator.share && navigator.canShare && navigator.canShare({ files: [shotFile(s)] })); } catch (e) { return false; } };
function shareShots(list) {
  navigator.share({ files: list.map(shotFile) }).then(() => { list.forEach(s => { s.saved = true; }); }, e => { if (!e || e.name !== 'AbortError') downloadShots(list); });
}
function saveShots(list) {
  if (!list.length) return;
  if (isIOS() && canShareShot(list[0])) shareShots(list); else downloadShots(list);
}
function downloadShots(list) {
  list.forEach((s, i) => setTimeout(() => {
    const a = document.createElement('a');
    a.href = s.url; a.download = shotFile(s).name;
    document.body.appendChild(a); a.click(); a.remove(); s.saved = true;
  }, i * 300));
  toast(list.length > 1 ? `Saving ${list.length} photos` : 'Photo saved');
}
const shotThumb = (s, from) => `<button class="wh-shot" data-a="shotOpen" data-v="${from}${s.id}" aria-label="${esc(shotCaption(s))}"><img src="${s.url}" alt=""><span class="wh-shottag wh-k-${s.kind}" aria-hidden="true">${SHOT_KIND[s.kind][0]}</span></button>`;
function whoShotsPanel(g) {
  const turn = g.rounds - 1, mine = WHO.shots.filter(s => s.url && s.turn === turn), all = WHO.shots.filter(s => s.url).length;
  const every = `<button class="btn" data-a="shotAll">Every photo · ${all}</button>`;
  if (!mine.length) return all ? `<div class="row c">${every.replace('class="btn"', 'class="btn ghost sm"')}</div>` : '';
  // Say so well before it is full: a turn can add ten or more.
  const full = WHO.shots.length >= SHOT_MAX - 20 ? `<p class="note">That’s ${WHO.shots.length} of the ${SHOT_MAX} photos the game can hold. After that, new ones push out the oldest, so save the ones you like.</p>` : '';
  return panel('Photos', mine.length > 3 ? 'swipe for more, tap to see one big' : 'tap one to see it big', `<div class="wh-strip">${mine.map(s => shotThumb(s, '')).join('')}</div>${full}<div class="row" style="margin-top:12px"><button class="btn go" data-a="shotSave" data-v="turn">${mine.length > 1 ? 'Save all ' + mine.length : 'Save it'}</button>${all > mine.length ? every : ''}</div>`);
}
A.shotOpen = v => { const from = v.charAt(0) === 'g'; S.modal = { t: 'shot', id: +(from ? v.slice(1) : v), from }; renderModal(); SFX.flip(); };
A.shotAll = () => { S.modal = { t: 'shots' }; renderModal(); SFX.open(); };
A.shotSave = v => {
  const g = S.g, ready = WHO.shots.filter(s => s.blob);
  const list = v === 'all' ? ready : v === 'turn' ? ready.filter(s => g && s.turn === g.rounds - 1) : ready.filter(s => s.id === +v);
  SFX.pop(); buzz('pop');
  saveShots(list);
};
A.shotShare = v => {
  const s = WHO.shots.find(x => x.id === +v);
  if (!s) return;
  SFX.pop(); buzz('pop');
  if (canShareShot(s)) shareShots([s]); else downloadShots([s]);
};
A.shotDel = v => {
  const s = WHO.shots.find(x => x.id === +v);
  if (s) { if (s.url) URL.revokeObjectURL(s.url); WHO.shots = WHO.shots.filter(x => x !== s); }
  S.modal = S.modal && S.modal.from && WHO.shots.some(x => x.url) ? { t: 'shots' } : null;
  whoRedraw();
  toast('Photo deleted'); SFX.unpop();
};
// Redraw the results, keeping the photo row and the page where they were.
function whoRedraw() {
  const row = document.querySelector('.wh-strip'), at = row ? row.scrollLeft : 0, y = window.scrollY;
  render();
  const r2 = document.querySelector('.wh-strip');
  if (r2 && at) r2.scrollLeft = at;
  if (window.scrollY !== y) window.scrollTo(0, y);
}
// Leaving the game drops its photos, so say so first if some aren't saved.
A.whoLeave = () => {
  const n = unsavedShots();
  if (!n) { A.setup('who'); return; }
  S.modal = { t: 'confirm', title: 'Leave without saving?', text: `${plural(n, 'photo')} you haven’t saved will be gone.`, yes: 'whoLeaveYes', yesLabel: 'Leave anyway' };
  renderModal();
};
A.whoLeaveYes = () => { S.modal = null; A.setup('who'); };
// With text it covers the screen for a moment; without, it's just a colored edge, so the picture and its name stay in view.
function whoFlash(cls, text, sub) {
  const f = document.getElementById('wh-flash');
  if (f) { f.className = 'wh-flash' + (cls ? ' ' + cls : '') + (cls && !text ? ' edge' : ''); f.innerHTML = text ? `<b>${esc(text)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}` : ''; }
}

/* the turn */
const whoCamKey = g => (g.style === 'pic' ? 'pcam' : 'cam'); // each way to play remembers which camera it likes
A.whoStart = () => {
  const cfg = S.cfg.who, pool = whoCats();
  let ids = cfg.cats.filter(id => pool.some(c => c.id === id));
  if (!ids.length) ids = pool.map(c => c.id);
  stopTimers();
  S.g = { mode: 'who', cats: ids, time: cfg.style === 'pic' ? cfg.ptime : cfg.time, style: cfg.style, names: S.players.slice(), pi: 0, rounds: 0, scores: {}, deck: [], word: null, res: [], phase: 'ready', lock: true, endAt: 0, held: null, cur: null, lastName: null, lastKey: '', nocam: false, camErr: null, picErr: false, noNet: false, offline: false, waiting: false, photos: cfg.photos !== false, shown: false };
  S.mode = 'who'; go('game');
  SFX.shuffle(); buzz('deal');
  faceLoad(); picRetry();
  S.g.deck = whoDraw(S.g); whoFill();
};
// The camera (or the plain screen) comes up, with a "?" card waiting over the guesser's head.
function whoAim(nocam) {
  const g = S.g;
  g.nocam = !!nocam; g.camErr = null;
  g.cur = g.names.length ? g.names[g.pi % g.names.length] : null;
  g.res = []; g.word = null; g.lock = true; g.held = null; g.waiting = false;
  g.phase = 'aim'; wake(true);
  WHO.face = null; WHO.pos = null; WHO.found = null; WHO.high = false;
  if (WHO.track) WHO.track.reset();
  whoFill();
  render();
  if (!nocam) faceLoad().then(() => whoTip());
}
A.whoCam = () => {
  const g = S.g;
  if (!g || g.phase !== 'ready') return;
  if (!camOK()) { A.whoNoCam(); return; }
  whoAim(false); SFX.whoosh();
  camStart(S.cfg.who[whoCamKey(g)]).catch(e => {
    if (S.g !== g || g.phase !== 'aim' || g.nocam) return;
    camStop(); wake(false); g.phase = 'ready'; g.camErr = camErr(e); render(); window.scrollTo(0, 0); SFX.error(); buzz('error');
  });
};
A.whoNoCam = () => { const g = S.g; if (!g || g.phase !== 'ready') return; camStop(); whoAim(true); SFX.whoosh(); };
A.whoFlip = () => {
  const g = S.g;
  if (!g || g.nocam || !whoLive()) return;
  const was = WHO.facing, f = was === 'user' ? 'environment' : 'user', key = whoCamKey(g);
  S.cfg.who[key] = f; saveCfg(); SFX.flip(); buzz('flip');
  WHO.face = null; if (WHO.track) WHO.track.reset();
  camStart(f).catch(() => { toast('That camera didn’t start'); S.cfg.who[key] = was; saveCfg(); camStart(was).catch(() => {}); });
};
A.whoGo = () => {
  const g = S.g;
  if (!g || g.phase !== 'aim') return;
  g.phase = 'count'; render();
  let n = 3;
  const step = () => {
    if (S.g !== g || g.phase !== 'count') return;
    if (n > 0) { whoSay(String(n), true); SFX.count(); buzz('count'); n--; T.cd = setTimeout(step, 800); }
    else { SFX.go(); buzz('go'); whoPlay(); }
  };
  step();
};
// The clock can stop: while the first card lands, while a name is showing after a guess, and while a picture loads.
const whoLeft = g => Math.max(0, (g.held != null ? g.held : g.endAt - Date.now()) / 1000);
function whoHold(g) { if (g.held == null) g.held = Math.max(0, g.endAt - Date.now()); }
function whoRun(g) { if (g.held != null) { g.endAt = Date.now() + g.held; g.held = null; } }
function whoPlay() {
  const g = S.g;
  g.phase = 'play'; g.held = g.time * 1000; g.lastSec = g.time;
  render();
  clearInterval(T.who); T.who = setInterval(whoTick, 100); whoTick();
  whoNext();
}
// The next card whose picture is in. With friends helping, any card will do: they can read the name.
function whoTake(g) {
  if (g.style !== 'pic') { if (!g.deck.length) g.deck = whoDraw(g); return g.deck.shift(); }
  g.deck = g.deck.filter(x => picPeek(x).st !== 'bad');
  const i = g.deck.findIndex(x => picPeek(x).st === 'ok');
  return i < 0 ? null : g.deck.splice(i, 1)[0];
}
// Which buttons are under the card: '' Pass and Got it, 'rev' the way to take back a "Got it" (where Pass was, so a
// double tap on Got it can't hit it), 'rev off' nothing.
function whoBtns(cls) { const b = document.getElementById('wh-bot'); if (b) b.className = 'wh-bot' + (cls ? ' ' + cls : ''); }
// Like the filter: pictures flick past fast, slow down, and land on the one to guess.
function whoNext() {
  const g = S.g;
  if (!g || g.mode !== 'who' || g.phase !== 'play') return;
  const x = whoTake(g);
  whoFlash(''); whoBtns('');
  if (!x) { whoWait(); return; }
  whoFill();
  g.word = x; g.lock = true; g.shown = false;
  const p = picPeek(x), pics = !!p && p.st === 'ok';
  const pool = pics ? [...PIC.all.values()].filter(o => o.st === 'ok' && o !== p) : g.deck.filter(o => o.w !== x.w).slice(0, 40);
  const steps = pool.length < 2 ? [] : [50, 55, 60, 68, 78, 92, 110, 135];
  let i = 0, last = null;
  clearTimeout(T.shuf);
  whoName('');
  if (WHO.els && WHO.els.card) WHO.els.card.classList.add('wh-spin');
  const spin = () => {
    if (S.g !== g || g.phase !== 'play') return;
    const e = WHO.els;
    if (i < steps.length) {
      let o = L.pick(pool);
      if (o === last) o = pool[(pool.indexOf(o) + 1) % pool.length];
      last = o;
      if (pics) whoPic(o); else if (e && e.card) { e.card.classList.remove('wh-pics'); e.box.replaceChildren(); whoSay(o.w); }
      SFX.tick(); T.shuf = setTimeout(spin, steps[i++]);
      return;
    }
    if (e && e.card) e.card.classList.remove('wh-spin');
    whoShow(x);
    if (e && e.card) bump(pics ? e.box : e.word);
    SFX.deal(); buzz('deal'); g.lock = false; g.shown = true;
    whoRun(g); whoTip();
  };
  spin();
}
// The next picture isn't in yet, so the clock stays stopped until it is.
function whoWait() {
  const g = S.g;
  whoHold(g);
  g.word = null; g.lock = true; g.waiting = true;
  whoPic(null); whoName(''); whoSay('…', true); whoTip();
  clearTimeout(T.wait);
  if (g.picErr || (g.offline && !g.deck.length)) { whoStuck(); return; } // nothing more is coming
  T.wait = setTimeout(() => { if (S.g === g && g.waiting) whoStuck(); }, 12000);
  whoPicIn();
}
function whoTick() {
  const g = S.g;
  if (!g || g.mode !== 'who' || g.phase !== 'play') { clearInterval(T.who); return; }
  const left = whoLeft(g), s = Math.ceil(left);
  const bar = document.getElementById('wh-bar'), sec = document.getElementById('wh-sec');
  if (bar) bar.style.transform = `scaleX(${left / g.time})`;
  if (sec) sec.textContent = s;
  // Ticks for the last 10 seconds, beeps for the last 5.
  if (s !== g.lastSec) { g.lastSec = s; if (s > 0 && s <= 5) { SFX.beep(); buzz('warn'); } else if (s > 0 && s <= 10) SFX.tick(); }
  if (left <= 0 && g.held == null) whoEnd();
}
function whoScore() {
  const g = S.g, sc = document.getElementById('wh-score');
  if (sc) { sc.textContent = g.res.filter(r => r.ok).length; bump(sc); }
}
const whoKind = r => (r.ok ? 'ok' : r.late ? 'time' : r.passed ? 'pass' : 'miss');
function whoAnswer(ok) {
  const g = S.g;
  if (!g || g.mode !== 'who' || g.phase !== 'play' || g.lock || !g.word) return;
  const x = g.word, r = { w: x.w, c: x.c, ok, passed: !ok };
  g.lock = true; g.word = null;
  g.res.push(r); whoUsed(x); whoScore();
  if (ok) { SFX.ok(); buzz('ok'); } else { SFX.pass(); buzz('pass'); }
  clearTimeout(T.flash);
  if (g.style === 'pic') {
    // The name comes up now, with the clock stopped. "Got it" for a wrong guess? There's a moment to say so.
    whoHold(g);
    whoName(x.w, ok ? 'ok' : 'no'); whoSnap(r);
    whoFlash(ok ? 'ok' : 'no'); whoBtns(ok ? 'rev' : 'rev off'); whoTip();
    T.flash = setTimeout(whoOn, ok ? 1300 : 1700);
    return;
  }
  whoSnap(r); shotDone(r, whoKind(r));
  whoFlash(ok ? 'ok' : 'no', ok ? 'Got it!' : 'Pass');
  T.flash = setTimeout(() => { if (S.g === g && g.phase === 'play') whoNext(); }, 650);
}
// The name has been up long enough: on to the next picture, or the end if the clock was all but out.
function whoOn() {
  const g = S.g;
  if (!g || g.mode !== 'who' || g.phase !== 'play') return;
  const r = g.res[g.res.length - 1];
  shotDone(r, whoKind(r));
  if (g.held != null && g.held < 400) whoEnd(); else whoNext();
}
A.whoOk = () => whoAnswer(true);
A.whoPass = () => whoAnswer(false);
A.whoOops = () => {
  const g = S.g, r = g && g.mode === 'who' && g.phase === 'play' && g.style === 'pic' && g.lock && !g.word && !g.waiting ? g.res[g.res.length - 1] : null;
  if (!r || !r.ok) return;
  r.ok = false; whoScore(); whoName(r.w, 'no'); whoFlash('no'); whoBtns('rev off');
  SFX.pass(); buzz('pass');
  clearTimeout(T.flash); T.flash = setTimeout(whoOn, 900);
};
// Time's up (or the pictures stopped loading): show what the last one was, then the results.
function whoEnd(why) {
  const g = S.g, pic = g.style === 'pic';
  clearInterval(T.who); clearTimeout(T.flash); clearTimeout(T.shuf); clearTimeout(T.wait);
  g.phase = 'end'; g.lock = true; g.waiting = false; SFX.buzzer(); buzz('buzzer');
  // A card still flicking past when time ran out was never really shown, so it doesn't count.
  const last = g.word && g.shown ? g.word : null;
  if (last) {
    const r = { w: last.w, c: last.c, ok: false, late: true };
    if (pic) whoName(last.w, 'time');
    whoSnap(r); shotDone(r, 'time'); g.res.push(r); whoUsed(last);
  }
  g.word = null;
  if (why === 'net') whoFlash('end', 'Hold on!', 'The pictures stopped loading, so this turn ends here.');
  else whoFlash('end', 'Time!', last ? (pic ? 'That was ' : g.cur ? g.cur + ' was ' : 'It was ') + last.w : '');
  whoBtns('rev off'); whoTip();
  const ok = g.res.filter(r => r.ok).length;
  g.lastKey = g.cur || 'Turn ' + (g.rounds + 1);
  g.scores[g.lastKey] = (g.scores[g.lastKey] || 0) + ok; g.rounds++; g.lastName = g.cur;
  if (g.names.length) g.pi = (g.pi + 1) % g.names.length;
  T.end = setTimeout(() => {
    if (S.g !== g) return;
    camStop(); g.phase = 'results'; wake(false); render(); window.scrollTo(0, 0);
    const n = pic ? ok / (g.time / 60) : ok, hi = pic ? 8 : 4, mid = pic ? 5 : 2;
    if (ok && n >= hi) { SFX.win(); confetti(50); } else if (ok && n >= mid) { SFX.great(); confetti(40); } else if (ok) SFX.good(); else SFX.meh();
  }, 2200);
}
A.whoNext = () => {
  const g = S.g;
  g.phase = 'ready'; g.camErr = null;
  if (g.picErr || PIC.fails) { g.picErr = g.noNet = g.offline = false; picRetry(); }
  whoFill(); render(); window.scrollTo(0, 0); SFX.whoosh();
};
// Tap a result to change it, for the one you said just as time ran out.
A.whoFix = v => {
  const g = S.g, r = g && g.mode === 'who' && g.phase === 'results' ? g.res[+v] : null;
  if (!r) return;
  r.ok = !r.ok;
  g.scores[g.lastKey] = Math.max(0, (g.scores[g.lastKey] || 0) + (r.ok ? 1 : -1));
  shotRetag(shotOf(r), whoKind(r));
  whoRedraw();
  if (r.ok) { SFX.ok(); buzz('ok'); } else { SFX.unpop(); buzz('tap'); }
};

function whoStage() {
  const g = S.g, ok = g.res.filter(r => r.ok).length, play = g.phase === 'play', wait = g.phase === 'aim' || g.phase === 'count';
  let bot = '';
  if (g.phase === 'aim') bot = `${g.nocam ? '' : `<button class="btn wh-flipcam" data-a="whoFlip" aria-label="Switch camera">${FLIP_ICO}</button>`}<button class="btn go" data-a="whoGo">Start · ${g.time} sec</button>`;
  else if (play) bot = '<button class="btn wh-oops" data-a="whoOops">Oops, I was wrong</button><button class="btn wh-no" data-a="whoPass">✕ Pass</button><button class="btn wh-yes" data-a="whoOk">✓ Got it</button>';
  return `<div class="wh-stage${g.nocam ? ' wh-nocam' : ''}${g.style === 'pic' ? '' : ' wh-ask'}" id="wh-stage">
    ${g.nocam ? WHO_DUMMY : '<div class="wh-guide" id="wh-guide" aria-hidden="true"></div>'}
    <div class="wh-card wh-pics${wait ? ' wh-big' : ''}" id="wh-card"><div class="wh-box" id="wh-box"></div><span id="wh-w">${g.phase === 'aim' ? '?' : ''}</span><div class="wh-name" id="wh-name" aria-live="polite"></div></div>
    <div class="wh-top" id="wh-top"><button class="wh-x" data-a="quit" aria-label="Stop this turn">×</button><div class="wh-time"><i id="wh-bar"${play ? '' : ' style="transform:scaleX(1)"'}></i></div><span class="wh-score" id="wh-score" aria-label="Points">${ok}</span><span class="wh-sec" id="wh-sec">${play ? Math.ceil(whoLeft(g)) : g.time}</span></div>
    <p class="wh-tip" id="wh-tip" hidden></p>
    <div class="wh-bot" id="wh-bot">${bot}</div>
    <div class="wh-flash" id="wh-flash" aria-live="assertive"></div>
  </div>`;
}
GAME.who = () => {
  const g = S.g, pic = g.style === 'pic';
  if (WHO_LIVE.indexOf(g.phase) >= 0) return whoStage();
  if (g.phase === 'ready') {
    const nm = g.names.length ? g.names[g.pi % g.names.length] : null, who = nm ? esc(nm) : 'the guesser', err = g.camErr && CAM_ERR[g.camErr];
    const head = gtop('Who Am I?') + `<div class="stage"><p class="kick">${nm ? 'Up next' : 'Turn ' + (g.rounds + 1)}</p><h2 class="huge">${nm ? esc(nm) + ' is guessing' : 'Who’s guessing?'}</h2>`;
    if (g.picErr) {
      const p = PIC_ERR();
      return head + `<section class="panel camerr" role="alert"><h3>${esc(p[0])}</h3><p>${esc(p[1])}</p></section>
        ${framed ? '' : '<button class="btn big go" data-a="whoRetry">Try again</button>'}<button class="btn${framed ? ' big go' : ' ghost'}" data-a="whoAsk">Play with names and friends’ help</button></div>`;
    }
    const how = pic
      ? `<p><b>Hold the phone like a selfie,</b> or have a friend hold it facing ${who}. A picture pops up over ${nm ? who + '’s' : 'their'} head.</p><p><b>Say who it is,</b> then tap <b>Got it</b>. Stuck? Tap <b>Pass</b>. The name shows after each one.</p>`
      : `<p><b>Hand the phone to a friend.</b> They point the camera at ${who}, and a character pops up over ${nm ? who + '’s' : 'their'} head.</p><p><b>${nm ? who + ', don’t' : 'Guesser, don’t'} look at the screen!</b> Ask yes-or-no questions, like “Am I a cartoon?”, or have your friends give clues, until you know who you are.</p><p>Whoever holds the phone taps <b>Got it</b> or <b>Pass</b>.</p>`;
    const go2 = camOK()
      ? `<button class="btn big go" data-a="whoCam">${CAM_ICO}${err ? 'Try the camera again' : 'Start the camera'}</button><button class="btn ghost" data-a="whoNoCam">Play without the camera</button>`
      : `<section class="panel"><p>This browser can’t use the camera here, so the card shows on a plain screen.${pic ? '' : ' Hold the phone so only the others can see it.'}</p></section><button class="btn big go" data-a="whoNoCam">Start · ${g.time} seconds</button>`;
    return head + `<section class="panel how">${how}${g.photos && camOK() ? '<p>📸 It snaps a photo for every card. You can save them after the turn.</p>' : ''}${g.offline ? '<p>You’re offline, so this turn uses pictures already saved on this phone.</p>' : ''}</section>
      ${err ? `<section class="panel camerr" role="alert"><h3>${esc(err[0])}</h3><p>${esc(err[1])}</p></section>` : ''}${go2}</div>`;
  }
  const ok = g.res.filter(r => r.ok).length, nextNm = g.names.length ? g.names[g.pi % g.names.length] : null;
  const keys = Object.keys(g.scores).sort((a, b) => g.scores[b] - g.scores[a]);
  const board = keys.length > 1 ? panel('Scoreboard', '', `<ol class="board">${keys.map(k => `<li><span>${esc(k)}</span><b>${g.scores[k]}</b></li>`).join('')}</ol>`) : '';
  const row = (r, i) => { const p = picOf(r); return `<li><button class="wh-row ${r.ok ? 'ok' : 'no'}" data-a="whoFix" data-v="${i}" aria-pressed="${r.ok}"><span aria-hidden="true">${r.ok ? '✓' : '✗'}</span>${p ? `<img src="${esc(p.url)}" crossorigin="anonymous" alt="">` : ''}<b>${r.ok ? esc(r.w) : `<s>${esc(r.w)}</s>`}</b>${!r.ok && r.late ? '<small>time ran out</small>' : ''}</button></li>`; };
  return gtop('Who Am I?') + `<div class="stage" style="justify-content:flex-start"><p class="kick">${g.lastName ? esc(g.lastName) + '’s turn' : 'Turn over'}</p><h2 class="huge">${plural(ok, 'point')}</h2>
    ${g.res.length ? `<ul class="wh-res">${g.res.map(row).join('')}</ul><p class="wh-hint">Wrong mark? Tap it to change it.</p>` : '<ul class="res"><li class="no">No cards this turn</li></ul>'}
    ${whoShotsPanel(g)}${board}<button class="btn ghost" data-a="whoLeave">Change characters</button></div>` + cta('whoNext', nextNm ? 'Next up: ' + nextNm : 'Next turn', '');
};
// iPhones stop the camera while the app is in the background: start it again on the way back.
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !whoLive() || S.g.nocam || !camOK()) return;
  const live = WHO.stream && WHO.stream.getVideoTracks().some(t => t.readyState === 'live');
  if (!live) camStart(WHO.facing || S.cfg.who[whoCamKey(S.g)]).catch(() => { /* the buttons still work */ });
  else if (WHO.vid && WHO.vid.paused) WHO.vid.play().catch(() => {});
});

A.picCredits = () => { S.modal = { t: 'credits' }; renderModal(); SFX.open(); };

/* ---------- general actions ---------- */
A.go = v => { if (v === 'cats' || v === 'home') S.edit = null; go(v); };
A.setup = v => { stopTimers(); S.g = null; S.mode = v; go('setup'); SFX.open(); };
A.rules = v => { S.modal = { t: 'rules', m: v }; renderModal(); SFX.open(); };
A.closeModal = () => { S.modal = null; renderModal(); };
A.sound = () => { S.sound = !S.sound; store.set('sound', S.sound); if (S.sound) { audioUnlock(); SFX.ok(); } render(); };
A.vib = () => { S.buzz = !S.buzz; store.set('buzz', S.buzz); if (S.buzz) buzz('ok'); render(); };
A.quit = () => {
  const n = S.g && S.g.mode === 'who' ? unsavedShots() : 0;
  S.modal = { t: 'confirm', title: 'Quit this game?', text: n ? `You will go back to the setup screen, and ${plural(n, 'photo')} you haven’t saved will be gone.` : 'You will go back to the setup screen.', yes: 'quitYes', yesLabel: 'Quit game' };
  renderModal();
};
A.quitYes = () => { stopTimers(); S.modal = null; S.g = null; S.screen = 'setup'; render(); window.scrollTo(0, 0); SFX.unpop(); };
A.opt = v => {
  const i = v.indexOf(':'), path = v.slice(0, i), raw = v.slice(i + 1), parts = path.split('.');
  S.cfg[parts[0]][parts[1]] = raw === 'true' ? true : raw === 'false' ? false : (raw !== '' && !isNaN(raw) ? Number(raw) : raw);
  saveCfg(); render(); SFX.pop(); buzz('pop');
};
A.catPick = v => {
  const i = v.indexOf(':'), mode = v.slice(0, i), id = v.slice(i + 1), cfg = S.cfg[mode];
  let on = true;
  if (Array.isArray(cfg.cats)) { const k = cfg.cats.indexOf(id); if (k >= 0) { cfg.cats.splice(k, 1); on = false; } else cfg.cats.push(id); }
  else cfg.cat = id;
  saveCfg(); render();
  if (on) { SFX.pop(); buzz('pop'); } else SFX.unpop();
};
A.catMix = mode => { S.cfg[mode].cats = []; saveCfg(); render(); SFX.pop(); buzz('pop'); };
A.catRandom = v => {
  const parts = v.split(':'), mode = parts[0], cats = catsFor(parts[1]).filter(c => c.id !== S.cfg[mode].cat);
  if (!cats.length) return;
  const c = L.pick(cats); S.cfg[mode].cat = c.id; S.find['find-' + mode] = ''; saveCfg(); render(); toast(c.emoji + ' ' + c.name);
  SFX.deal(); buzz('deal');
};
A.addPlayer = () => {
  const inp = document.getElementById('pl-new');
  if (!inp) return;
  const base = inp.value.trim().replace(/\s+/g, ' ').slice(0, 16);
  if (!base) return;
  if (S.players.length >= 20) { toast('20 players max'); SFX.error(); buzz('error'); return; }
  let name = base, k = 2;
  while (S.players.some(p => p.toLowerCase() === name.toLowerCase())) name = base.slice(0, 13) + ' ' + k++;
  S.players.push(name); savePlayers(); S.focus = 'pl-new'; render(); SFX.pop(); buzz('pop');
};
A.delPlayer = v => { S.players.splice(+v, 1); savePlayers(); render(); SFX.unpop(); };
A.shufflePlayers = () => { S.players = L.shuffle(S.players); savePlayers(); render(); toast('Order shuffled'); SFX.shuffle(); buzz('deal'); };
A.clearPlayers = () => { S.modal = { t: 'confirm', title: 'Remove every player?', text: '', yes: 'clearYes', yesLabel: 'Remove all' }; renderModal(); };
A.clearYes = () => { S.players = []; savePlayers(); S.modal = null; render(); SFX.unpop(); };
A.quickPlayers = v => { S.players = Array.from({ length: +v }, (_, i) => 'Player ' + (i + 1)); savePlayers(); render(); SFX.pop(); buzz('pop'); };
A.catView = v => { S.modal = { t: 'cat', id: v }; renderModal(); };
A.catNew = () => { S.edit = { id: null, name: '', emoji: '', text: '' }; go('catEdit'); };
A.catEdit = v => { const c = S.custom.find(x => x.id === v); if (!c) return; S.edit = { id: c.id, name: c.name, emoji: c.emoji || '', text: cardsText(c) }; go('catEdit'); };
A.catSave = () => {
  const e = S.edit;
  if (!e) return;
  const name = e.name.trim().slice(0, 32), cards = L.parseCards(e.text), items = cards.items, hints = cards.hints, emoji = e.emoji.trim().slice(0, 8) || '⭐';
  if (!name) { toast('Give it a name first'); SFX.error(); buzz('error'); return; }
  if (items.length < 2) { toast('Add at least 2 cards'); SFX.error(); buzz('error'); return; }
  const c = e.id && S.custom.find(x => x.id === e.id);
  if (c) Object.assign(c, { name, emoji, items, hints });
  else S.custom.unshift({ id: 'c' + Date.now().toString(36), name, emoji, items, hints });
  store.set('custom', S.custom); S.edit = null; go('cats'); toast('Saved. It shows up in every game now'); SFX.good(); buzz('ok');
};
A.catDel = () => { S.modal = { t: 'confirm', title: 'Delete this category?', text: 'Its cards will be gone from this device.', yes: 'catDelYes', yesLabel: 'Delete' }; renderModal(); };
A.catDelYes = () => { const e = S.edit; S.custom = S.custom.filter(c => !e || c.id !== e.id); store.set('custom', S.custom); S.modal = null; S.edit = null; go('cats'); toast('Deleted'); SFX.unpop(); };
A.backup = () => copyText(JSON.stringify({ app: 'free-for-all', v: 1, players: S.players, custom: S.custom }), 'Backup copied. Paste it somewhere safe');
A.restore = () => { S.modal = { t: 'restore' }; renderModal(); };
A.doRestore = () => {
  const ta = document.getElementById('rs-text');
  let d = null;
  try { d = JSON.parse(ta ? ta.value : ''); } catch (e) { d = null; }
  if (!d || d.app !== 'free-for-all') { toast("That doesn't look like a Free For All backup"); SFX.error(); buzz('error'); return; }
  let added = 0;
  (Array.isArray(d.custom) ? d.custom : []).forEach(c => {
    if (!c || typeof c.name !== 'string' || !Array.isArray(c.items)) return;
    const items = L.parseItems(c.items.map(String).join('\n'));
    if (items.length < 2) return;
    const id = typeof c.id === 'string' && /^c[a-z0-9]+$/.test(c.id) ? c.id : 'c' + (Date.now() + added).toString(36);
    const hints = {};
    if (c.hints && typeof c.hints === 'object') items.forEach(w => { const h = c.hints[w]; if (typeof h === 'string' && h.trim()) hints[w] = h.trim().replace(/[|>]/g, '/').slice(0, 30); });
    const rec = { id, name: c.name.trim().slice(0, 32) || 'My category', emoji: String(c.emoji || '⭐').slice(0, 8), items, hints };
    const ex = S.custom.find(x => x.id === id);
    if (ex) Object.assign(ex, rec); else S.custom.push(rec);
    added++;
  });
  (Array.isArray(d.players) ? d.players : []).forEach(p => {
    const n = typeof p === 'string' ? p.trim().slice(0, 16) : '';
    if (n && S.players.length < 20 && !S.players.some(x => x.toLowerCase() === n.toLowerCase())) S.players.push(n);
  });
  store.set('custom', S.custom); savePlayers(); S.modal = null; render();
  toast(`Restored ${plural(added, 'category', 'categories')}`); SFX.good(); buzz('ok');
};
A.forget = () => { S.modal = { t: 'confirm', title: 'Reset seen cards?', text: 'Cards you already played can come up again right away.', yes: 'forgetYes', yesLabel: 'Reset' }; renderModal(); };
A.forgetYes = () => { S.used = {}; store.set('used', S.used); S.modal = null; renderModal(); toast('Every card is fresh again'); SFX.shuffle(); };

Object.assign(BIND, {
  ceName: v => { if (S.edit) S.edit.name = v; },
  ceEmoji: v => { if (S.edit) S.edit.emoji = v; },
  ceText: v => { if (S.edit) { S.edit.text = v; const c = document.getElementById('ce-count'); if (c) c.textContent = ceCount(v); } },
  vp1: v => { S.cfg.vs.p1 = v.slice(0, 14); saveCfg(); },
  vp2: v => { S.cfg.vs.p2 = v.slice(0, 14); saveCfg(); },
  t1: v => { S.cfg.vibe.t1 = v.slice(0, 14); saveCfg(); },
  t2: v => { S.cfg.vibe.t2 = v.slice(0, 14); saveCfg(); }
});

/* ---------- dialogs ---------- */
const MODAL = {
  rules: m => { const r = RULES[m.m]; return `<h2>${esc(r.title)}</h2><ol class="steps">${r.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>${r.tip ? `<p class="note">${esc(r.tip)}</p>` : ''}<div class="row"><button class="btn big go" data-a="closeModal">Got it</button></div>`; },
  confirm: m => `<h2>${esc(m.title)}</h2>${m.text ? `<p>${esc(m.text)}</p>` : ''}<div class="row"><button class="btn go" data-a="${m.yes}">${esc(m.yesLabel || 'Yes')}</button><button class="btn" data-a="closeModal">Cancel</button></div>`,
  cat: m => { const c = catById(m.id); if (!c) return '<h2>Not found</h2>'; return `<h2>${esc(c.emoji)} ${esc(c.name)}</h2><p class="note" style="margin:0 0 12px">${plural(c.items.length, 'card')} · ${esc(modesText(c))}</p><ul class="preview">${c.items.map(w => `<li>${esc(w)}</li>`).join('')}</ul>`; },
  copy: m => `<h2>Copy this</h2><p class="note" style="margin:0 0 10px">Your browser blocked copying. Select the text and copy it yourself.</p><textarea readonly id="copy-text" aria-label="Text to copy">${esc(m.text)}</textarea>`,
  cats: m => {
    const cats = m.mode === 'who' ? whoCats() : catsFor(m.letter), sel = S.cfg[m.mode].cats.filter(id => cats.some(c => c.id === id));
    const tile = (a, v, on, em, name, sub, key) => `<button class="tile${on ? ' on' : ''}" data-a="${a}" data-v="${esc(v)}" data-name="${esc(key)}" aria-pressed="${on}"><span class="te" aria-hidden="true">${esc(em)}</span><b>${esc(name)}</b><small>${sub}</small></button>`;
    return `<div class="sheet-head"><h2>Categories</h2><input type="search" class="find" id="find-cats-${m.mode}" data-filter="tiles-${m.mode}" placeholder="Search ${cats.length} categories" aria-label="Search categories" autocomplete="off"></div>
      <div class="tiles" id="tiles-${m.mode}">${tile('catMix', m.mode, !sel.length, '🎲', 'Mix of everything', 'All ' + cats.length, 'mix of everything')}${cats.map(c => tile('catPick', m.mode + ':' + c.id, sel.indexOf(c.id) >= 0, c.emoji, c.name, plural(c.items.length, 'card'), c.name.toLowerCase())).join('')}</div>
      <div class="sheet-cta"><button class="btn big go" data-a="closeModal">${sel.length ? 'Done · ' + plural(sel.length, 'category', 'categories') : 'Done · mix of everything'}</button></div>`;
  },
  shot: m => {
    const s = WHO.shots.find(x => x.id === m.id);
    if (!s || !s.url) return '<h2>That photo is gone</h2>';
    const sharing = !isIOS() && canShareShot(s);
    return `<h2>${esc(shotCaption(s))}</h2><div class="wh-shotbig"><img src="${s.url}" alt="${esc(shotCaption(s))}"></div><div class="row"><button class="btn go" data-a="shotSave" data-v="${s.id}">${isIOS() ? 'Save or share' : 'Save'}</button>${sharing ? `<button class="btn" data-a="shotShare" data-v="${s.id}">Share</button>` : ''}<button class="btn" data-a="shotDel" data-v="${s.id}">Delete</button>${m.from ? '<button class="btn" data-a="shotAll">All photos</button>' : ''}</div>`;
  },
  // Whose pictures they are: every name links to the page with its maker and license.
  credits: () => {
    const P = window.FFA_PICS, link = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>`;
    const decks = P ? P.decks.map(catById).filter(Boolean) : [];
    return `<h2>Picture credits</h2><p class="note" style="margin:0 0 12px">The pictures load from ${link('https://commons.wikimedia.org', 'Wikimedia Commons')}, ${link('https://en.wikipedia.org', 'Wikipedia')}, ${link('https://www.tvmaze.com', 'TVmaze')} (CC BY-SA), ${link('https://anilist.co', 'AniList')}, ${link('https://github.com/PokeAPI/sprites', 'PokeAPI')}, ${link('https://valorant-api.com', 'valorant-api.com')} and ${link('https://developer.riotgames.com/docs/lol', 'Riot Games')} while you play. Tap a name for its page, with who made the picture and its license. The characters belong to their owners, who have nothing to do with this free game.</p>`
      + decks.map(c => `<details class="cred"><summary>${esc(c.emoji)} ${esc(c.name)}</summary><ul>${P.cards(c.id).map(w => { const i = P.info(c.id, w); return `<li>${link(i.page, w)} <small>${esc(i.site)}</small></li>`; }).join('')}</ul></details>`).join('');
  },
  shots: () => {
    const list = WHO.shots.filter(s => s.url);
    if (!list.length) return '<h2>No photos yet</h2>';
    return `<h2>Every photo</h2><div class="wh-shots">${list.slice().reverse().map(s => shotThumb(s, 'g')).join('')}</div><div class="sheet-cta"><button class="btn big go" data-a="shotSave" data-v="all">Save all ${list.length}</button></div>`;
  },
  restore: () => `<h2>Restore a backup</h2><p class="note" style="margin:0">Paste a backup you copied earlier. Its categories and players get merged in.</p><label for="rs-text">Backup</label><textarea id="rs-text" placeholder="Paste here"></textarea><div class="row"><button class="btn go" data-a="doRestore">Restore</button></div>`
};
function renderModal() {
  const m = S.modal;
  if (!m || !MODAL[m.t]) { modalEl.innerHTML = ''; T.modalKey = null; return; }
  // Keep the sheet's scroll spot (and skip the slide-in) when it redraws after a tap inside it.
  const key = [m.t, m.mode, m.m, m.id].join('|'), same = T.modalKey === key;
  const prev = modalEl.querySelector('.sheet-body'), keep = same && prev ? prev.scrollTop : 0;
  const mode = MODES[m.mode] ? m.mode : (S.screen === 'setup' || S.screen === 'game') && MODES[S.mode] ? S.mode : null;
  // The × sits on the sheet itself and only the body scrolls, so the × never scrolls out of reach.
  modalEl.innerHTML = `<div class="scrim" data-a="closeModal"></div><div class="sheet${same ? '' : ' anim'}" role="dialog" aria-modal="true" style="--c:${mode ? MODES[mode].color : 'var(--gold)'}"><button class="x" data-a="closeModal" aria-label="Close">×</button><div class="sheet-body">${MODAL[m.t](m)}</div></div>`;
  if (keep) modalEl.querySelector('.sheet-body').scrollTop = keep;
  T.modalKey = key;
}

/* ---------- events ---------- */
// Every tap gets a soft click and a light buzz, unless its action made a sound or buzz of its own.
function withFeedback(f) {
  audioUnlock();
  FX.heard = FX.felt = false;
  f();
  if (!FX.heard) SFX.tap();
  if (!FX.felt) buzz('tap');
}
document.addEventListener('click', e => {
  const el = e.target;
  // On iPhones a tap lands on a button's haptic label, which passes a second click to its hidden switch: skip that echo.
  if (el.matches && el.matches('[data-hx] input')) return;
  const t = el.closest('[data-a]');
  if (!t || t.disabled) return;
  const f = A[t.dataset.a];
  if (!f) return;
  // A second tap on the same spot right after the screen changed is a slip (a double tap), not a choice:
  // without this, a double tap on "Bid" or "Pass" would also bid or pass for the next player.
  if (e.detail > 0) {
    const now = performance.now(), last = T.tap;
    if (last && now - last.t < 320 && last.el !== t && Math.abs(e.clientX - last.x) < 40 && Math.abs(e.clientY - last.y) < 40) { e.preventDefault(); return; }
    T.tap = { t: now, x: e.clientX, y: e.clientY, el: t };
  }
  // The haptic label's own click must go through: flipping its switch is what makes the phone tick.
  if (!el.hasAttribute('data-hx')) e.preventDefault();
  withFeedback(() => f(t.dataset.v, t, e));
});
// A small picture on the results list that won't load (no internet) just goes away.
document.addEventListener('error', e => { const t = e.target; if (t && t.matches && t.matches('.wh-row img')) t.remove(); }, true);
document.addEventListener('submit', e => { e.preventDefault(); const f = A[e.target.dataset.submit]; if (f) withFeedback(() => f(e.target)); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.bind && BIND[t.dataset.bind]) BIND[t.dataset.bind](t.value, t);
  if (t.dataset.filter) { S.find[t.id] = t.value; applyFilter(t); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && S.modal) { S.modal = null; renderModal(); return; }
  const g = S.g;
  if (g && g.mode === 'head' && g.phase === 'play' && S.screen === 'game' && !S.modal) {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); headAnswer(true); }
    else if (e.key === 'ArrowUp' || e.key === 'Backspace') { e.preventDefault(); headAnswer(false); }
    return;
  }
  if (g && g.mode === 'who' && g.phase === 'play' && S.screen === 'game' && !S.modal) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'Enter') { e.preventDefault(); whoAnswer(true); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'Backspace') { e.preventDefault(); whoAnswer(false); }
    return;
  }
  const t = e.target;
  if ((e.key === 'Enter' || e.key === ' ') && t && t.getAttribute && t.getAttribute('role') === 'button' && t.dataset.a) { e.preventDefault(); t.click(); }
});
document.addEventListener('toggle', e => { if (e.target && e.target.id === 'peek') S.peekOpen = e.target.open; }, true);
window.addEventListener('resize', () => {
  const g = S.g;
  if (whoLive()) { whoMeasure(); return; }
  if (!g || g.mode !== 'head' || S.screen !== 'game') return;
  if (g.phase === 'ready') { clearTimeout(T.rs); T.rs = setTimeout(render, 150); }
  else if (g.phase !== 'results') layoutStage();
});

/* ---------- boot (keeps a game in progress across page updates) ---------- */
function snapshot() {
  const g = S.g ? JSON.parse(JSON.stringify(S.g)) : null;
  if (g && g.mode === 'head' && ['count', 'play', 'end'].indexOf(g.phase) >= 0) g.phase = 'ready';
  if (g && g.mode === 'imp') { g.run = false; if (g.phase === 'drum') g.phase = 'reveal'; }
  if (g && g.mode === 'bid' && g.phase === 'aidrum') g.phase = 'teams';
  if (g && g.mode === 'rank' && g.phase === 'rdrum') g.phase = 'result';
  if (g && g.mode === 'who' && WHO_LIVE.indexOf(g.phase) >= 0) g.phase = 'ready';
  return { v: 1, screen: S.screen, mode: S.mode, g, edit: S.edit, players: S.players, custom: S.custom, cfg: S.cfg, sound: S.sound };
}
function start(data) {
  const d = data && data.v === 1 ? data : null;
  if (d) {
    if (!S.players.length && Array.isArray(d.players)) S.players = d.players.filter(p => typeof p === 'string');
    if (!S.custom.length && Array.isArray(d.custom)) S.custom = d.custom.filter(c => c && typeof c.name === 'string' && Array.isArray(c.items));
    if (d.cfg && !store.get('cfg', null)) { for (const k in DEF) S.cfg[k] = Object.assign({}, DEF[k], d.cfg[k] || {}); whoCfg(); }
    if (V[d.screen]) { S.screen = d.screen; S.mode = d.mode; S.g = d.g || null; S.edit = d.edit || null; }
    if (S.g && S.g.mode === 'imp' && (S.g.phase === 'pass' || S.g.phase === 'card')) { S.g.phase = S.g.peek ? 'peekcard' : 'deal'; S.g.seen = false; }
    if (S.g && S.g.mode === 'imp' && S.g.phase === 'drum') S.g.phase = 'reveal';
    // Bid Draft from before the 1v1 turn-by-turn auction: start that game over.
    if (S.g && S.g.mode === 'bid' && (!S.g.undo || !Array.isArray(S.g.ps) || S.g.ps.length !== 2 || (S.g.phase === 'draft' && !S.g.lot) || S.g.phase === 'vpass' || S.g.phase === 'vote')) { S.g = null; S.screen = 'setup'; }
    if (S.g && S.g.mode === 'bid' && S.g.phase === 'aidrum') S.g.phase = 'teams';
    // Blind Rank from before it was 1v1 (one shared list, or a group compare): start that game over.
    if (S.g && S.g.mode === 'rank' && (S.g.solo != null || !Array.isArray(S.g.names) || S.g.names.length !== 2 || S.g.phase === 'compare')) { S.g = null; S.screen = 'setup'; }
    if (S.g && S.g.mode === 'rank' && S.g.phase === 'rdrum') S.g.phase = 'result';
    // Who Am I? from before it had pictures: start that game over.
    if (S.g && S.g.mode === 'who' && S.g.style !== 'pic' && S.g.style !== 'ask') { S.g = null; S.screen = 'setup'; }
    // The camera can't carry over a reload: go back to the hand-off screen.
    if (S.g && S.g.mode === 'who' && WHO_LIVE.indexOf(S.g.phase) >= 0) { S.g.phase = 'ready'; S.g.camErr = null; }
    if (S.g && S.g.mode === 'vibe') { if (!Array.isArray(S.g.hist)) S.g.hist = []; if (!Array.isArray(S.g.players)) { S.g.players = []; S.g.rosters = [[], []]; } }
    if (S.screen === 'game' && (!S.g || !GAME[S.g.mode])) S.screen = 'home';
    if ((S.screen === 'setup' || S.screen === 'game') && !MODES[S.mode]) S.screen = 'home';
    if (S.screen === 'catEdit' && !S.edit) S.screen = 'cats';
  }
  render();
}
hxInit();
const hot = window.claude && window.claude.hot;
try { if (hot && hot.snapshot) hot.snapshot(snapshot); } catch (e) { /* no live updates here */ }
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
// Offline support when it runs as its own website (not inside another page).
if (!framed && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* offline mode unavailable */ }); });
}
}
