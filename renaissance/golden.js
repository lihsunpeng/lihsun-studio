/* 黃金分割網格：依 SOP 黃金比例構圖法。網格「縮放貼合版面」，並可翻轉。 */
(function (root) {
  var PHI = (1 + Math.sqrt(5)) / 2;

  // 回傳單位方框 (0..1) 內的方塊序列與螺旋折線。portrait = 版面高 > 寬
  function build(portrait, flipX, flipY, n) {
    n = n || 12;
    var W = 1, H = PHI, x = 0, y = 0, w = W, h = H;
    var cuts = ['top', 'right', 'bottom', 'left'];
    var sq = [], arcs = [], Apt = [0, 0], eye = null;
    for (var i = 0; i < n; i++) {
      var c = cuts[i % 4], s = Math.min(w, h), r;
      if (c === 'top') { r = [x, y, s]; y += s; h -= s; }
      else if (c === 'right') { r = [x + w - s, y, s]; w -= s; }
      else if (c === 'bottom') { r = [x, y + h - s, s]; h -= s; }
      else { r = [x, y, s]; x += s; w -= s; }
      var sx = r[0], sy = r[1], ss = r[2];
      var corners = [[sx, sy], [sx + ss, sy], [sx + ss, sy + ss], [sx, sy + ss]];
      var k = 0, best = 1e9;
      for (var j = 0; j < 4; j++) { var d = Math.hypot(corners[j][0] - Apt[0], corners[j][1] - Apt[1]); if (d < best) { best = d; k = j; } }
      var B = corners[(k + 2) % 4];
      var cands = [corners[(k + 1) % 4], corners[(k + 3) % 4]], C = null;
      for (var q = 0; q < 2; q++) {
        var cc = cands[q];
        var cr = (Apt[0] - cc[0]) * (B[1] - cc[1]) - (Apt[1] - cc[1]) * (B[0] - cc[0]);
        if (cr > 0) { C = cc; break; }
      }
      if (!C) C = cands[0];
      var a0 = Math.atan2(Apt[1] - C[1], Apt[0] - C[0]);
      var a1 = Math.atan2(B[1] - C[1], B[0] - C[0]);
      var dd = ((a1 - a0 + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      var pts = [];
      for (var t = 0; t <= 60; t++) { var a = a0 + dd * t / 60; pts.push([C[0] + ss * Math.cos(a), C[1] + ss * Math.sin(a)]); }
      arcs.push(pts);
      sq.push({ x: sx, y: sy, w: ss, h: ss });
      Apt = B; eye = B;
    }
    // 正規化到單位方框
    function nx(v) { return v / W; }
    function ny(v) { return v / H; }
    var S = sq.map(function (s) { return { x: nx(s.x), y: ny(s.y), w: nx(s.w), h: ny(s.h) }; });
    var A = arcs.map(function (a) { return a.map(function (p) { return [nx(p[0]), ny(p[1])]; }); });
    var E = [nx(eye[0]), ny(eye[1])];
    if (!portrait) { // 橫式：轉置
      S = S.map(function (s) { return { x: s.y, y: s.x, w: s.h, h: s.w }; });
      A = A.map(function (a) { return a.map(function (p) { return [p[1], p[0]]; }); });
      E = [E[1], E[0]];
    }
    if (flipX) {
      S = S.map(function (s) { return { x: 1 - s.x - s.w, y: s.y, w: s.w, h: s.h }; });
      A = A.map(function (a) { return a.map(function (p) { return [1 - p[0], p[1]]; }); });
      E = [1 - E[0], E[1]];
    }
    if (flipY) {
      S = S.map(function (s) { return { x: s.x, y: 1 - s.y - s.h, w: s.w, h: s.h }; });
      A = A.map(function (a) { return a.map(function (p) { return [p[0], 1 - p[1]]; }); });
      E = [E[0], 1 - E[1]];
    }
    return { squares: S, arcs: A, eye: E };
  }

  function lines(g, upto) {
    var xs = [], ys = [];
    g.squares.slice(0, upto || 8).forEach(function (s) {
      [s.x, s.x + s.w].forEach(function (v) { if (v > 0.003 && v < 0.997) xs.push(v); });
      [s.y, s.y + s.h].forEach(function (v) { if (v > 0.003 && v < 0.997) ys.push(v); });
    });
    return { xs: xs, ys: ys };
  }
  function near(arr, v) { var b = 9, bv = null; arr.forEach(function (a) { var d = Math.abs(a - v); if (d < b) { b = d; bv = a; } }); return { d: b, v: bv }; }

  // 評估：回傳每個標註的偏差（以版面寬或高的比例）與總分（越小越貼合）
  function evaluate(g, els) {
    var L = lines(g, 8), res = [], total = 0;
    els.forEach(function (e) {
      var r = { name: e.n, t: e.t };
      if (e.t === 'pt') {
        var de = Math.hypot(e.x - g.eye[0], e.y - g.eye[1]);
        var nx_ = near(L.xs, e.x), ny_ = near(L.ys, e.y);
        r.eyeDist = de; r.lineDist = Math.max(nx_.d, ny_.d);
        r.dev = Math.min(de, r.lineDist); r.how = de <= r.lineDist ? 'eye' : 'cross';
      } else if (e.t === 'hl') { r.dev = near(L.ys, e.v).d; r.how = 'h'; }
      else if (e.t === 'vl') { r.dev = near(L.xs, e.v).d; r.how = 'v'; }
      else {
        var d = [near(L.xs, e.x0).d, near(L.xs, e.x1).d, near(L.ys, e.y0).d, near(L.ys, e.y1).d];
        var sorted = d.slice().sort(function (a, b) { return a - b; });
        r.edges = d; r.dev = (sorted[0] + sorted[1]) / 2; r.hit = d.filter(function (v) { return v <= 0.025; }).length; r.how = 'box';
      }
      total += Math.min(r.dev, 0.15);
      res.push(r);
    });
    return { items: res, score: total / els.length };
  }

  function bestFlip(portrait, els) {
    var best = null;
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (f) {
      var g = build(portrait, f[0], f[1]); var ev = evaluate(g, els);
      if (!best || ev.score < best.score) best = { fx: f[0], fy: f[1], score: ev.score };
    });
    return best;
  }

  var api = { PHI: PHI, build: build, lines: lines, evaluate: evaluate, bestFlip: bestFlip };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Golden = api;
})(this);
