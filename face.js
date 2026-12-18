// Free For All: finds the guesser's face in camera frames, so Who Am I? can float the card over their head.
// This is the pico face detector (Markuš, Frljak, Pandžić, Ahlberg and Forchheimer, 2013: "Object detection
// with pixel intensity comparisons organized in decision trees"), written for this app. Its trained face
// finder, vendor/pico/facefinder, comes from github.com/nenadmarkus/pico under the MIT license (see
// vendor/pico/LICENSE). It all runs on the phone: no picture is ever saved or sent anywhere.
(function (root) {
  'use strict';
  var F = {};

  // The file: 8 bytes we skip, the tree depth, the tree count, then for each tree its 2^depth - 1 pixel
  // tests (4 signed bytes each: row and column of two points), its 2^depth leaf scores and a cut-off
  // (float32, little-endian). So each tree takes 8 * 2^depth bytes.
  F.parse = function (buf) {
    var bytes = buf instanceof ArrayBuffer ? new Uint8Array(buf) : new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
    var dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (bytes.length < 16) throw new Error('not a face finder file');
    var depth = dv.getInt32(8, true), trees = dv.getInt32(12, true), leaves = 1 << depth;
    if (depth < 1 || depth > 10 || trees < 1 || trees > 4096 || bytes.length !== 16 + trees * 8 * leaves) throw new Error('not a face finder file');
    // Node k of tree t (k = 1 is the root) keeps its 4 offsets at (t * leaves + k) * 4; slot 0 stays empty.
    var codes = new Int8Array(trees * leaves * 4), preds = new Float32Array(trees * leaves), cut = new Float32Array(trees);
    var p = 16, t, i;
    for (t = 0; t < trees; t++) {
      for (i = 4; i < leaves * 4; i++) codes[t * leaves * 4 + i] = dv.getInt8(p++);
      for (i = 0; i < leaves; i++, p += 4) preds[t * leaves + i] = dv.getFloat32(p, true);
      cut[t] = dv.getFloat32(p, true); p += 4;
    }
    return { depth: depth, trees: trees, leaves: leaves, codes: codes, preds: preds, cut: cut };
  };

  // How face-like the square of side s centered on row r, column c is. Below 0 means not a face.
  // Each tree compares pairs of pixels, placed relative to the square, to pick a leaf; a running total that
  // drops below a tree's cut-off rejects the square early, so most squares cost only a few comparisons.
  function score(K, px, w, r, c, s) {
    var depth = K.depth, leaves = K.leaves, codes = K.codes, preds = K.preds, cut = K.cut, n = K.trees;
    var r8 = r * 256, c8 = c * 256, o = 0, t, j, k, b, q;
    for (t = 0; t < n; t++) {
      b = t * leaves; k = 1;
      for (j = 0; j < depth; j++) {
        q = (b + k) << 2;
        k = (k << 1) | (px[((r8 + codes[q] * s) >> 8) * w + ((c8 + codes[q + 1] * s) >> 8)] <= px[((r8 + codes[q + 2] * s) >> 8) * w + ((c8 + codes[q + 3] * s) >> 8)] ? 1 : 0);
      }
      o += preds[b + k - leaves];
      if (o <= cut[t]) return -1;
    }
    return o - cut[n - 1];
  }
  F.score = score;

  // Every face-like square in a grayscale frame (h rows by w columns), from size o.min up to o.max:
  // [row, column, size, score]. o.r0..o.r1 and o.c0..o.c1 limit where the centers go.
  F.scan = function (K, px, h, w, o) {
    var out = [], s = o.min, max = Math.min(o.max, Math.min(h, w) - 2);
    while (s <= max) {
      var step = Math.max(o.shift * s, 1) | 0, off = (s / 2 + 1) | 0;
      var r0 = Math.max(off, o.r0 == null ? 0 : Math.ceil(o.r0)), r1 = Math.min(h - off - 1, o.r1 == null ? h : Math.floor(o.r1));
      var c0 = Math.max(off, o.c0 == null ? 0 : Math.ceil(o.c0)), c1 = Math.min(w - off - 1, o.c1 == null ? w : Math.floor(o.c1));
      for (var r = r0; r <= r1; r += step) {
        for (var c = c0; c <= c1; c += step) {
          var q = score(K, px, w, r, c, s);
          if (q > 0) out.push([r, c, s, q]);
        }
      }
      s *= o.scale;
    }
    return out;
  };

  // How much two squares overlap: shared area over total area.
  function iou(a, b) {
    var ha = a[2] / 2, hb = b[2] / 2;
    var dr = Math.min(a[0] + ha, b[0] + hb) - Math.max(a[0] - ha, b[0] - hb);
    var dc = Math.min(a[1] + ha, b[1] + hb) - Math.max(a[1] - ha, b[1] - hb);
    if (dr <= 0 || dc <= 0) return 0;
    var i = dr * dc;
    return i / (a[2] * a[2] + b[2] * b[2] - i);
  }
  F.iou = iou;

  // One face sets off many overlapping squares: merge them, averaging the square and adding up the scores.
  F.cluster = function (dets, th) {
    var d = dets.slice().sort(function (a, b) { return b[3] - a[3]; }), used = new Uint8Array(d.length), out = [];
    for (var i = 0; i < d.length; i++) {
      if (used[i]) continue;
      var r = 0, c = 0, s = 0, q = 0, n = 0;
      for (var j = i; j < d.length; j++) {
        if (used[j] || iou(d[i], d[j]) <= th) continue;
        used[j] = 1; r += d[j][0]; c += d[j][1]; s += d[j][2]; q += d[j][3]; n++;
      }
      out.push([r / n, c / n, s / n, q, n]);
    }
    return out;
  };

  // RGBA pixels (from a canvas) to grayscale.
  F.gray = function (rgba, out) {
    for (var i = 0, j = 0, n = out.length; i < n; i++, j += 4) out[i] = (rgba[j] * 2 + rgba[j + 1] * 7 + rgba[j + 2]) / 10;
    return out;
  };

  // Follows one face from frame to frame. Most frames only look near where the face just was, at about the
  // same size: that's quick, and the card won't jump to someone walking past. When that finds nothing it
  // searches the whole frame. step() returns { x, y, size, q } in frame pixels (x, y = the face's middle),
  // or null when there's no face in this frame.
  // A real face scores 30 to 180 here and stray look-alikes stay under 4, so a new face needs 8 and a face
  // it's already following needs 5 (a tilted head scores lower).
  F.tracker = function (K, opt) {
    opt = opt || {};
    var newQ = opt.newQ || 8, keepQ = opt.keepQ || 5, last = null, gone = 0;
    function best(dets, near) {
      var cl = F.cluster(dets, 0.2), pick = null, bestV = -1e9, minQ = near ? keepQ : newQ;
      for (var i = 0; i < cl.length; i++) {
        var d = cl[i];
        if (d[3] < minQ) continue;
        // The strongest face, but one close to the last spot beats a stronger one across the frame.
        var v = d[3];
        if (near) { var dist = Math.hypot(d[0] - near.y, d[1] - near.x) / near.size; v -= dist * 12; }
        if (v > bestV) { bestV = v; pick = d; }
      }
      return pick;
    }
    return {
      reset: function () { last = null; gone = 0; },
      step: function (px, h, w) {
        var side = Math.min(h, w), f = null;
        if (last && gone < 6) {
          var s = last.size, m = s * 0.8;
          f = best(F.scan(K, px, h, w, { min: Math.max(16, s * 0.75), max: s * 1.35, scale: 1.08, shift: 0.06, r0: last.y - m, r1: last.y + m, c0: last.x - m, c1: last.x + m }), last);
        }
        if (!f) f = best(F.scan(K, px, h, w, { min: Math.max(16, side * (opt.minFrac || 0.09)), max: side * 0.95, scale: 1.12, shift: 0.1 }), gone < 15 ? last : null);
        if (f) { last = { x: f[1], y: f[0], size: f[2], q: f[3] }; gone = 0; return last; }
        if (++gone > 45) last = null;
        return null;
      }
    };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FFAFace = F;
})(typeof window !== 'undefined' ? window : globalThis);
