// Free For All: pure game rules, shared by the app and the Node tests.
(function (root) {
  'use strict';
  var L = {};

  L.shuffle = function (arr, rand) {
    rand = rand || Math.random;
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };
  L.pick = function (arr, rand) { return arr[Math.floor((rand || Math.random)() * arr.length)]; };
  L.sample = function (arr, n, rand) { return L.shuffle(arr, rand).slice(0, n); };
  L.clamp = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };

  // Imposter: at most 3, and always fewer imposters than half the table.
  L.maxImposters = function (n) { return Math.max(1, Math.min(3, Math.floor((n - 1) / 2))); };

  // Vibe Check: a hidden target on a 0-100 scale, scored by distance.
  L.VIBE_BANDS = [
    { r: 3, pts: 4, label: 'Bullseye!' },
    { r: 7, pts: 3, label: 'So close!' },
    { r: 11, pts: 2, label: 'Pretty good' },
    { r: 15, pts: 1, label: 'Just made it' }
  ];
  L.vibeScore = function (target, guess) {
    var d = Math.abs(Math.round(target) - Math.round(guess));
    for (var i = 0; i < L.VIBE_BANDS.length; i++) {
      var b = L.VIBE_BANDS[i];
      if (d <= b.r) return { pts: b.pts, label: b.label, d: d };
    }
    return { pts: 0, label: 'Missed it', d: d };
  };
  L.vibeTarget = function (rand) { return 3 + Math.floor((rand || Math.random)() * 95); }; // 3..97
  L.vibeRating = function (pts, turns) {
    var p = turns ? pts / (4 * turns) : 0;
    if (p >= 0.75) return 'You share one brain cell, and it works';
    if (p >= 0.55) return 'Scary good. Are you all related?';
    if (p >= 0.4) return 'Solidly in sync';
    if (p >= 0.25) return 'Some signals got crossed';
    return 'Total strangers. Rematch?';
  };

  // Bid Draft: you must keep $1 for every empty spot after this one.
  L.maxBid = function (money, slotsLeft) { return slotsLeft <= 0 ? 0 : Math.max(0, money - (slotsLeft - 1)); };

  // Bid Draft auction. Everyone starts with $10. For each card, players take turns around the table:
  // raise the bid or pass. Passing drops you out of that card, and so does not being able to top the bid.
  // When only the top bidder is left, they win it; if everyone passes with no bid, nobody gets it.
  // lot = { bid, high (player index or null), out: [player indexes], turn (player index or null), done: null | 'sold' | 'none' }
  L.BID_BUDGET = 10;
  var canTop = function (p, slots, bid) { return L.maxBid(p.money, slots - p.team.length) > bid; };
  L.lotSettle = function (lot, ps, slots, from) {
    ps.forEach(function (p, i) { if (i !== lot.high && lot.out.indexOf(i) < 0 && !canTop(p, slots, lot.bid)) lot.out.push(i); });
    var n = ps.length, next = null;
    for (var k = 0; k < n && next == null; k++) {
      var i = (from + k) % n;
      if (i !== lot.high && lot.out.indexOf(i) < 0) next = i;
    }
    lot.turn = next;
    lot.done = next != null ? null : lot.high == null ? 'none' : 'sold';
    return lot;
  };
  L.lotNew = function (ps, slots, first) { return L.lotSettle({ bid: 0, high: null, out: [], turn: null, done: null }, ps, slots, first || 0); };
  L.lotBid = function (lot, ps, slots, amount) {
    var i = lot.turn;
    if (lot.done || i == null || amount <= lot.bid || amount > L.maxBid(ps[i].money, slots - ps[i].team.length)) return false;
    lot.bid = amount; lot.high = i;
    L.lotSettle(lot, ps, slots, (i + 1) % ps.length);
    return true;
  };
  // 1v1 head to head: sort each team's AI scores (0-100) best first, then best vs best, second vs second...
  // Most matchups won takes it; if that's level, the higher total score wins. winner: 0, 1, or -1 for a dead heat.
  L.headToHead = function (a, b) {
    var order = function (s) { return s.map(function (v, i) { return { s: v, i: i }; }).sort(function (x, y) { return y.s - x.s || x.i - y.i; }); };
    var sum = function (s) { return s.reduce(function (t, v) { return t + v; }, 0); };
    var A = order(a), B = order(b), rows = [], wins = [0, 0];
    for (var k = 0; k < Math.max(A.length, B.length); k++) {
      var x = A[k] || null, y = B[k] || null;
      var w = !y ? 0 : !x ? 1 : x.s > y.s ? 0 : y.s > x.s ? 1 : -1;
      if (w >= 0) wins[w]++;
      rows.push({ a: x ? x.i : null, b: y ? y.i : null, win: w });
    }
    var totals = [sum(a), sum(b)];
    var winner = wins[0] !== wins[1] ? (wins[0] > wins[1] ? 0 : 1) : totals[0] !== totals[1] ? (totals[0] > totals[1] ? 0 : 1) : -1;
    return { rows: rows, wins: wins, totals: totals, winner: winner };
  };
  L.lotPass = function (lot, ps, slots) {
    var i = lot.turn;
    if (lot.done || i == null) return false;
    lot.out.push(i);
    L.lotSettle(lot, ps, slots, (i + 1) % ps.length);
    return true;
  };

  // Votes: winners are everyone tied on the most votes.
  L.tally = function (votes, n) {
    var t = []; for (var i = 0; i < n; i++) t.push(0);
    votes.forEach(function (v) { if (v >= 0 && v < n) t[v]++; });
    var top = Math.max.apply(null, t);
    var winners = [];
    t.forEach(function (v, i) { if (v === top && top > 0) winners.push(i); });
    return { t: t, top: top, winners: winners };
  };

  // Blind Rank: slots[s] = index of the item placed in spot s. Returns rank (1..N) per item.
  L.rankOf = function (slots) {
    var r = new Array(slots.length);
    slots.forEach(function (it, s) { r[it] = s + 1; });
    return r;
  };
  L.maxRankDist = function (n) { var d = 0; for (var i = 1; i <= n; i++) d += Math.abs(2 * i - n - 1); return d; };
  // Blind Rank 1v1: whose list is closer to the AI's? a, b and ai give each card's rank (1..N).
  // The higher match with the AI wins; if that's level, more cards in exactly the AI's spot; else a dead heat (-1).
  // rows come back in the AI's order, each saying who put that card closer to where the AI did.
  L.rankDuel = function (a, b, ai) {
    var match = [L.rankMatch(a, ai), L.rankMatch(b, ai)], exact = [0, 0], closer = [0, 0];
    var rows = ai.map(function (r, i) {
      var da = Math.abs(a[i] - r), db = Math.abs(b[i] - r), c = da < db ? 0 : db < da ? 1 : -1;
      if (!da) exact[0]++;
      if (!db) exact[1]++;
      if (c >= 0) closer[c]++;
      return { i: i, ai: r, a: a[i], b: b[i], closer: c };
    }).sort(function (x, y) { return x.ai - y.ai; });
    var winner = match[0] !== match[1] ? (match[0] > match[1] ? 0 : 1) : exact[0] !== exact[1] ? (exact[0] > exact[1] ? 0 : 1) : -1;
    return { rows: rows, match: match, exact: exact, closer: closer, winner: winner };
  };
  // How alike two rankings are: 100 = identical, 0 = exactly reversed.
  L.rankMatch = function (a, b) {
    var d = a.reduce(function (s, v, k) { return s + Math.abs(v - b[k]); }, 0);
    return Math.round(100 * (1 - d / (L.maxRankDist(a.length) || 1)));
  };
  L.rankStats = function (res) {
    var P = res.length, N = res[0].length, i;
    var avg = [];
    for (i = 0; i < N; i++) { var s = 0; res.forEach(function (r) { s += r[i]; }); avg.push(s / P); }
    var dist = res.map(function (r) { return r.reduce(function (s, v, k) { return s + Math.abs(v - avg[k]); }, 0); });
    var maxD = L.maxRankDist(N) || 1, pair = null;
    for (var a = 0; a < P; a++) for (var b = a + 1; b < P; b++) {
      var d = res[a].reduce(function (s, v, k) { return s + Math.abs(v - res[b][k]); }, 0);
      if (!pair || d < pair.d) pair = { a: a, b: b, d: d, match: Math.round(100 * (1 - d / maxD)) };
    }
    var order = avg.map(function (v, k) { return k; }).sort(function (x, y) { return avg[x] - avg[y] || x - y; });
    var unanimous = [];
    for (i = 0; i < N; i++) if (res.every(function (r) { return r[i] === res[0][i]; })) unanimous.push(i);
    var sync = 0, hot = 0;
    dist.forEach(function (d, k) { if (d < dist[sync]) sync = k; if (d > dist[hot]) hot = k; });
    return { avg: avg, dist: dist, pair: pair, order: order, unanimous: unanimous, sync: sync, hot: hot };
  };

  // Custom categories: one card per line (or comma separated on a single line), no duplicates.
  // An imposter hint can follow an equals sign: "Pizza = Italian".
  L.parseCards = function (text) {
    var parts = String(text || '').split(/\r?\n/);
    if (parts.length === 1 && parts[0].indexOf(',') >= 0 && parts[0].indexOf('=') < 0) parts = parts[0].split(',');
    var seen = {}, items = [], hints = {};
    for (var i = 0; i < parts.length && items.length < 500; i++) {
      var raw = parts[i], eq = raw.indexOf('=');
      var w = (eq >= 0 ? raw.slice(0, eq) : raw).trim().replace(/\s+/g, ' ').replace(/\|/g, '/').slice(0, 60);
      var h = (eq >= 0 ? raw.slice(eq + 1) : '').trim().replace(/\s+/g, ' ').replace(/[|>]/g, '/').slice(0, 30);
      var k = w.toLowerCase();
      if (w && !seen[k]) { seen[k] = 1; items.push(w); if (h) hints[w] = h; }
    }
    return { items: items, hints: hints };
  };
  L.parseItems = function (text) { return L.parseCards(text).items; };

  L.fmtTime = function (sec) {
    sec = Math.max(0, Math.ceil(sec));
    return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = L;
  else root.FFAL = L;
})(typeof window !== 'undefined' ? window : globalThis);
