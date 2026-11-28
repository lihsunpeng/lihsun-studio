(function () {
  'use strict';
  var G = window.Golden, P = window.POSTERS, EL = window.POSTER_ELEMENTS;
  var state = {};     // id -> {fx,fy,grid,marks}
  var zoomState = { id: null, z: 1 };

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function pct(v) { return (v * 100).toFixed(3) + '%'; }
  function bi(zh, en) { return '<span>' + esc(zh) + '</span><span class="en" lang="en">' + esc(en) + '</span>'; }

  // ---- 網格 + 標示 ----
  function gridSvg(g) {
    var out = '<svg class="grid" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">';
    g.squares.slice(0, 8).forEach(function (s) {
      out += '<rect class="sq" x="' + s.x + '" y="' + s.y + '" width="' + s.w + '" height="' + s.h + '"/>';
    });
    var pts = [];
    g.arcs.forEach(function (a) { a.forEach(function (p) { pts.push(p[0].toFixed(4) + ',' + p[1].toFixed(4)); }); });
    out += '<polyline class="sp" points="' + pts.join(' ') + '"/></svg>';
    return out;
  }
  function marksHtml(els) {
    var h = '';
    els.forEach(function (e, i) {
      var n = i + 1;
      if (e.t === 'pt') {
        h += '<div class="mp" style="left:' + pct(e.x) + ';top:' + pct(e.y) + '"></div><div class="no" style="left:calc(' + pct(e.x) + ' + 8px);top:calc(' + pct(e.y) + ' - 22px)">' + n + '</div>';
      } else if (e.t === 'box') {
        h += '<div class="mk" style="left:' + pct(e.x0) + ';top:' + pct(e.y0) + ';width:' + pct(e.x1 - e.x0) + ';height:' + pct(e.y1 - e.y0) + '"></div><div class="no" style="left:calc(' + pct(e.x0) + ' + 2px);top:calc(' + pct(e.y0) + ' + 2px)">' + n + '</div>';
      } else if (e.t === 'hl') {
        h += '<div class="mk" style="left:0;top:' + pct(e.v) + ';width:100%;height:0;border-width:2px 0 0 0;background:none"></div><div class="no" style="left:2px;top:calc(' + pct(e.v) + ' - 22px)">' + n + '</div>';
      } else if (e.t === 'vl') {
        h += '<div class="mk" style="top:0;left:' + pct(e.v) + ';height:100%;width:0;border-width:0 0 0 2px;background:none"></div><div class="no" style="left:calc(' + pct(e.v) + ' + 3px);top:2px">' + n + '</div>';
      }
    });
    return h;
  }
  function wireSvg(p) {
    var W = p.w, H = p.h, s = '<svg class="wf" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-label="自繪構圖示意線稿 Self-drawn schematic">';
    function X(v) { return (v * W).toFixed(1); } function Y(v) { return (v * H).toFixed(1); }
    s += '<rect x="' + X(.012) + '" y="' + Y(.009) + '" width="' + X(.976) + '" height="' + Y(.982) + '" fill="none" stroke="#9a948b" stroke-width="2" stroke-dasharray="8 6"/>';
    s += '<rect x="' + X(.04) + '" y="' + Y(.035) + '" width="' + X(.92) + '" height="' + Y(.93) + '" fill="none" stroke="#bdb7ad" stroke-width="1.5"/>';
    s += '<rect x="' + X(.205) + '" y="' + Y(.02) + '" width="' + X(.595) + '" height="' + Y(.18) + '" fill="#e8c9c6" stroke="#b5221f" stroke-width="2"/><text x="' + X(.5) + '" y="' + Y(.12) + '" text-anchor="middle" font-size="26" fill="#6d1a18" font-family="Noto Sans,sans-serif" font-weight="700">TITLE 標題</text>';
    s += '<polygon points="' + [[.06, .14], [.55, .52], [.67, .80], [.67, .88], [.10, .88], [.06, .60]].map(function (p) { return X(p[0]) + ',' + Y(p[1]); }).join(' ') + '" fill="#c7cbd1" stroke="#3c3f45" stroke-width="2"/>';
    s += '<circle cx="' + X(.38) + '" cy="' + Y(.70) + '" r="' + X(.12) + '" fill="#dfe2e6" stroke="#3c3f45" stroke-width="2"/><circle cx="' + X(.58) + '" cy="' + Y(.80) + '" r="' + X(.07) + '" fill="#dfe2e6" stroke="#3c3f45" stroke-width="2"/>';
    s += '<text x="' + X(.28) + '" y="' + Y(.42) + '" font-size="24" fill="#3c3f45" font-family="Noto Sans,sans-serif" font-weight="700">LOCOMOTIVE 機車</text>';
    [0.80, 0.86, 0.92, 0.97].forEach(function (x0, i) { s += '<line x1="' + X(x0) + '" y1="' + Y(.12) + '" x2="' + X(.80 + i * .06 + .02) + '" y2="' + Y(.85) + '" stroke="#5a7aa6" stroke-width="2"/>'; });
    s += '<text x="' + X(.835) + '" y="' + Y(.5) + '" font-size="20" fill="#3f5e8c" font-family="Noto Sans,sans-serif" font-weight="700" transform="rotate(90 ' + X(.835) + ' ' + Y(.5) + ')">POLES 電線桿</text>';
    s += '<rect x="' + X(.06) + '" y="' + Y(.88) + '" width="' + X(.88) + '" height="' + Y(.08) + '" fill="#e4e4e4" stroke="#7d7d7d" stroke-width="2"/><text x="' + X(.5) + '" y="' + Y(.935) + '" text-anchor="middle" font-size="22" fill="#444" font-family="Noto Sans,sans-serif" font-weight="700">CITIES 站名帶</text>';
    s += '</svg>';
    return s;
  }
  function stageHtml(p, st, extraCls) {
    var g = G.build(p.portrait, st.fx, st.fy);
    var cls = 'stage' + (st.grid ? '' : ' nogrid') + (st.marks ? '' : ' nomarks') + (p.wire ? ' wire' : '') + (extraCls ? ' ' + extraCls : '');
    var body = p.wire ? wireSvg(p) : '<img class="art" src="' + p.img + '" alt="' + esc(p.nameZh + ' ' + p.nameEn) + '" width="' + p.w + '" height="' + p.h + '">';
    return '<div class="' + cls + '" style="aspect-ratio:' + p.w + '/' + p.h + '">' + body + gridSvg(g) +
      '<div class="eye" style="left:' + pct(g.eye[0]) + ';top:' + pct(g.eye[1]) + '"></div>' + marksHtml(EL[p.id]) + '</div>';
  }

  // ---- 示範 ----
  function demoHtml(p, st) {
    var g = G.build(p.portrait, st.fx, st.fy);
    var cls = 'stage' + (st.grid ? '' : ' nogrid') + ' demo';
    var h = '<div class="' + cls + '" style="aspect-ratio:' + p.w + '/' + p.h + ';background:#f4efe6">';
    p.demo.forEach(function (d) {
      var x0 = 9, y0 = 9, x1 = -9, y1 = -9;
      d.sq.forEach(function (i) { var s = g.squares[i]; x0 = Math.min(x0, s.x); y0 = Math.min(y0, s.y); x1 = Math.max(x1, s.x + s.w); y1 = Math.max(y1, s.y + s.h); });
      var rad = d.r ? 'border-radius:50%;' : '';
      var base = d.cp ? d.base : d.bg, shape = d.cp ? '<div style="position:absolute;inset:0;background:' + d.bg + ';clip-path:' + d.cp + '"></div>' : '';
      h += '<div class="dblock" style="left:' + pct(x0) + ';top:' + pct(y0) + ';width:' + pct(x1 - x0) + ';height:' + pct(y1 - y0) + ';background:' + base + ';color:' + d.c + ';font-size:' + d.fs + 'cqw;' + rad + '">' + shape + '<span style="position:relative">' + esc(d.t) + '</span></div>';
    });
    h += gridSvg(g) + '<div class="eye" style="left:' + pct(g.eye[0]) + ';top:' + pct(g.eye[1]) + '"></div></div>';
    return h;
  }

  // ---- 貼合度表 ----
  function grade(dev) { return dev <= 0.025 ? ['ok', '✓'] : (dev <= 0.05 ? ['mid', '△'] : ['bad', '✗']); }
  function fitTable(p, st) {
    var g = G.build(p.portrait, st.fx, st.fy), ev = G.evaluate(g, EL[p.id]);
    var rows = ev.items.map(function (r, i) {
      var parts = r.name.split(' | '), nm = esc(parts[0]) + '<br><span class="en" lang="en">' + esc(parts[1] || '') + '</span>';
      var gr, txt;
      if (r.t === 'box') { var k = r.hit; gr = k >= 2 ? ['ok', '✓'] : (k === 1 ? ['mid', '△'] : ['bad', '✗']); txt = k + '/4 邊貼線（≤2.5%）<br><span class="en" lang="en">' + k + '/4 edges on a line</span>'; }
      else if (r.t === 'pt') { gr = grade(r.dev); txt = (r.how === 'eye' ? '距收斂點 ' : '距最近分割線 ') + (r.dev * 100).toFixed(1) + '%<br><span class="en" lang="en">' + (r.how === 'eye' ? 'to spiral eye ' : 'to nearest line ') + (r.dev * 100).toFixed(1) + '%</span>'; }
      else { gr = grade(r.dev); txt = '距最近分割線 ' + (r.dev * 100).toFixed(1) + '%<br><span class="en" lang="en">to nearest line ' + (r.dev * 100).toFixed(1) + '%</span>'; }
      return '<tr><td><span class="n">' + (i + 1) + '</span></td><td>' + nm + '</td><td>' + txt + '</td><td class="' + gr[0] + '">' + gr[1] + '</td></tr>';
    }).join('');
    return '<table class="fit"><thead><tr><th>#</th><th>元素 Element</th><th>偏差 Deviation</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p class="note">平均偏差 ' + (ev.score * 100).toFixed(1) + '%（越小越貼合）。✓ ≤2.5%　△ ≤5%　✗ &gt;5%。座標為目測，誤差約 ±1–2%。<br><span class="en" lang="en">Mean deviation ' + (ev.score * 100).toFixed(1) + '% (lower = better fit). Coordinates are eyeballed, ±1–2%.</span></p>';
  }

  // ---- 區塊 ----
  function origHtml(p) {
    if (p.wire) {
      return '<figure class="orig"><div class="cap"><b>原作 Original</b></div>' +
        '<div class="origbox" style="aspect-ratio:' + p.w + '/' + p.h + '"><div class="origin">' +
        '<p class="lock">🔒</p><p class="big">版權保護中，請點連結看原作</p><p class="en" lang="en">Copyright protected — please follow the links to view the original.</p>' +
        '<a class="btn lnk" href="' + p.origLinks[0][1] + '" target="_blank" rel="noopener noreferrer">' + esc(p.origLinks[0][0]) + ' ↗</a>' +
        '<a class="btn lnk" href="' + p.origLinks[1][1] + '" target="_blank" rel="noopener noreferrer">' + esc(p.origLinks[1][0]) + ' ↗</a>' +
        '<p class="note">' + esc(p.origNoteZh) + '<span class="en" lang="en" style="display:block">' + esc(p.origNoteEn) + '</span></p></div></div></figure>';
    }
    return '<figure class="orig"><div class="cap"><b>原作 Original</b> <small class="en" lang="en">(clean, no grid)</small></div><div class="origbox" style="aspect-ratio:' + p.w + '/' + p.h + '"><img class="origimg" src="' + p.img + '" alt="' + esc(p.nameZh + ' 原作 ' + p.nameEn) + ' original" width="' + p.w + '" height="' + p.h + '"></div></figure>';
  }
  function posterHtml(p) {
    var st = state[p.id];
    var a = p.analysis.map(function (x) { return '<li>' + esc(x[0]) + '<span class="en" lang="en">' + esc(x[1]) + '</span></li>'; }).join('');
    var hz = p.honestZh.map(function (x, i) { return '<li>' + esc(x) + '<span class="en" lang="en">' + esc(p.honestEn[i]) + '</span></li>'; }).join('');
    var links = p.links.map(function (l) { return '<a href="' + l[1] + '" target="_blank" rel="noopener noreferrer">' + esc(l[0]) + '</a>'; }).join('　·　');
    return '<article class="poster" id="' + p.id + '" data-id="' + p.id + '">' +
      '<header><h2><span>' + p.no + '．' + esc(p.nameZh) + '</span><span class="en" lang="en">' + esc(p.nameEn) + '</span></h2>' +
      '<div class="meta"><span class="tag">' + esc(p.year.split('（')[0].split('／')[0]) + '</span><span class="tag o">' + esc(p.designerZh.split('（')[0]) + '</span>' + (p.wire ? '<span class="tag k">未放原圖・自繪示意 Schematic only</span>' : '') + '</div></header>' +
      '<div class="pair">' + origHtml(p) + '<figure class="anal"><div class="cap"><b>分析圖</b> Analysis <small class="en" lang="en">(grid overlaid)</small></div><div class="fig">' + stageHtml(p, st) + '</div></figure></div>' +
      '<div class="cols"><div class="figcol">' +
      '<div class="ctrl"><button class="btn" data-act="grid" aria-pressed="' + st.grid + '">網格 <small class="en" lang="en">Grid</small></button>' +
      '<button class="btn" data-act="marks" aria-pressed="' + st.marks + '">標示 <small class="en" lang="en">Marks</small></button>' +
      '<button class="btn" data-act="fx">↔ 左右翻轉 <small class="en" lang="en">Flip H</small></button>' +
      '<button class="btn" data-act="fy">↕ 上下翻轉 <small class="en" lang="en">Flip V</small></button>' +
      '<button class="btn" data-act="best">最貼合 <small class="en" lang="en">Best fit</small></button>' +
      '<button class="btn" data-act="zoom">🔍 放大 <small class="en" lang="en">Zoom</small></button></div>' +
      '<div class="sec fittbl">' + '<h3>重點元素與分割線 <span class="en" lang="en">Key elements vs. grid lines</span></h3><div class="fitwrap">' + fitTable(p, st) + '</div></div></div>' +
      '<div class="textcol"><dl class="info">' +
      '<dt>年代</dt><dd>' + esc(p.year) + '<span class="en" lang="en">' + esc(p.yearEn) + '</span></dd>' +
      '<dt>作者</dt><dd>' + esc(p.designerZh) + '<span class="en" lang="en">' + esc(p.designerEn) + '</span></dd>' +
      '<dt>題目</dt><dd>' + esc(p.titleZh) + '<span class="en" lang="en">' + esc(p.titleEn) + '</span></dd>' +
      '<dt>形式</dt><dd>' + esc(p.mediumZh) + '<span class="en" lang="en">' + esc(p.mediumEn) + '</span></dd>' +
      '<dt>內容</dt><dd>' + esc(p.contentZh) + '<span class="en" lang="en">' + esc(p.contentEn) + '</span></dd></dl>' +
      '<div class="sec"><h3>查證結果 <span class="en" lang="en">Fact check</span></h3><p style="margin:0;font-size:13.5px">' + esc(p.verifyZh) + '<span class="en" lang="en" style="display:block;color:var(--muted);font-size:12.5px">' + esc(p.verifyEn) + '</span></p></div>' +
      '<div class="sec"><h3>構圖分析 <span class="en" lang="en">Composition analysis</span></h3><ol>' + a + '</ol></div>' +
      '<div class="sec honest"><h3>哪裡不符合黃金比例 <span class="en" lang="en">Where it does not fit</span></h3><ul>' + hz + '</ul></div></div></div>' +
      '<div class="demo-wrap"><div><div class="fig demo-fig">' + demoHtml(p, st) + '</div></div><div class="dcap"><div class="sec" style="margin-top:0"><h3>示範：依準則重新排版 <span class="en" lang="en">Demo: re-laid out by the rule</span></h3><p style="margin:0">' + esc(p.demoZh) + '<span class="en" lang="en" style="display:block;color:var(--muted);font-size:12.5px;margin-top:4px">' + esc(p.demoEn) + '</span></p></div>' +
      '<div class="sec src"><b>圖片來源與授權 Source &amp; licence</b><br>' + esc(p.srcZh) + '<br><span class="en" lang="en" style="color:var(--muted)">' + esc(p.srcEn) + '</span><br>' + links + '</div></div></div></article>';
  }

  function refresh(id) {
    var p = P.filter(function (x) { return x.id === id; })[0], st = state[id];
    var art = document.getElementById(id);
    art.querySelector('.fig').innerHTML = stageHtml(p, st);
    art.querySelector('.demo-fig').innerHTML = demoHtml(p, st);
    art.querySelector('.fitwrap').innerHTML = fitTable(p, st);
    art.querySelector('[data-act=grid]').setAttribute('aria-pressed', st.grid);
    art.querySelector('[data-act=marks]').setAttribute('aria-pressed', st.marks);
    if (zoomState.id === id) renderZoom();
  }

  // ---- 放大檢視 ----
  function renderZoom() {
    var p = P.filter(function (x) { return x.id === zoomState.id; })[0], st = state[p.id];
    var box = document.getElementById('zscroll');
    box.innerHTML = stageHtml(p, st);
    var stg = box.querySelector('.stage');
    var base = Math.min(box.clientWidth, box.clientHeight * p.w / p.h);
    stg.style.width = Math.round(base * zoomState.z) + 'px';
    document.getElementById('ztitle').textContent = p.no + '．' + p.nameZh + '　' + p.nameEn;
    document.getElementById('zgrid').setAttribute('aria-pressed', st.grid);
    document.getElementById('zmarks').setAttribute('aria-pressed', st.marks);
    document.getElementById('zlvl').textContent = Math.round(zoomState.z * 100) + '%';
  }
  function openZoom(id) { zoomState.id = id; zoomState.z = 1; document.getElementById('zoom').classList.add('on'); renderZoom(); document.body.style.overflow = 'hidden'; document.getElementById('zclose').focus(); }
  function closeZoom() { document.getElementById('zoom').classList.remove('on'); document.body.style.overflow = ''; zoomState.id = null; }

  // ---- 啟動 ----
  function boot() {
    P.forEach(function (p) {
      var b = G.bestFlip(p.portrait, EL[p.id]);
      state[p.id] = { fx: b.fx, fy: b.fy, bfx: b.fx, bfy: b.fy, grid: true, marks: true };
    });
    document.getElementById('list').innerHTML = P.map(posterHtml).join('');
    document.getElementById('pnav').innerHTML = P.map(function (p) { return '<a class="chip" href="#' + p.id + '">' + p.no + '．' + esc(p.nameZh.split('〈')[0]) + '</a>'; }).join('');

    document.getElementById('list').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-act]'); if (!b) return;
      var id = b.closest('.poster').dataset.id, st = state[id], a = b.dataset.act;
      if (a === 'grid') st.grid = !st.grid;
      else if (a === 'marks') st.marks = !st.marks;
      else if (a === 'fx') st.fx = st.fx ? 0 : 1;
      else if (a === 'fy') st.fy = st.fy ? 0 : 1;
      else if (a === 'best') { st.fx = st.bfx; st.fy = st.bfy; }
      else if (a === 'zoom') { openZoom(id); return; }
      refresh(id);
    });
    // 全域浮動工具列
    document.getElementById('gGrid').addEventListener('click', function () {
      var on = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', on);
      P.forEach(function (p) { state[p.id].grid = on; refresh(p.id); });
    });
    document.getElementById('gMarks').addEventListener('click', function () {
      var on = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', on);
      P.forEach(function (p) { state[p.id].marks = on; refresh(p.id); });
    });
    document.getElementById('gTop').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    // 放大
    document.getElementById('zclose').addEventListener('click', closeZoom);
    document.getElementById('zplus').addEventListener('click', function () { zoomState.z = Math.min(4, zoomState.z * 1.4); renderZoom(); });
    document.getElementById('zminus').addEventListener('click', function () { zoomState.z = Math.max(1, zoomState.z / 1.4); renderZoom(); });
    document.getElementById('zfit').addEventListener('click', function () { zoomState.z = 1; renderZoom(); });
    document.getElementById('zgrid').addEventListener('click', function () { var st = state[zoomState.id]; st.grid = !st.grid; refresh(zoomState.id); });
    document.getElementById('zmarks').addEventListener('click', function () { var st = state[zoomState.id]; st.marks = !st.marks; refresh(zoomState.id); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && zoomState.id) closeZoom(); });
  }
  boot();
})();
