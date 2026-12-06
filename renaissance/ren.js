(function () {
  'use strict';
  var G = window.Golden, P = window.RENAISSANCE, EL = window.REN_ELEMENTS;
  var state = {};     // id -> {fx,fy,bfx,bfy,grid,spiral,marks}
  var zoomState = { id: null, z: 1 };
  var PHI = 1.618034;

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function pct(v) { return (v * 100).toFixed(3) + '%'; }
  function byId(id) { return P.filter(function (x) { return x.id === id; })[0]; }

  // ---- 網格 + 螺旋 + 標示 ----
  function gridSvg(g) {
    var out = '<svg class="grid" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">';
    g.squares.slice(0, 8).forEach(function (s) { out += '<rect class="sq" x="' + s.x + '" y="' + s.y + '" width="' + s.w + '" height="' + s.h + '"/>'; });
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
  function stageHtml(p, st, extraCls) {
    var g = G.build(p.portrait, st.fx, st.fy);
    var cls = 'stage' + (st.grid ? '' : ' nogrid') + (st.spiral ? '' : ' nospiral') + (st.marks ? '' : ' nomarks') + (extraCls ? ' ' + extraCls : '');
    return '<div class="' + cls + '" style="aspect-ratio:' + p.w + '/' + p.h + '"><img class="art" src="' + p.img + '" alt="' + esc(p.nameZh + ' ' + p.nameEn) + '（疊上黃金分割網格）" width="' + p.w + '" height="' + p.h + '">' + gridSvg(g) +
      '<div class="eye" style="left:' + pct(g.eye[0]) + ';top:' + pct(g.eye[1]) + '"></div>' + marksHtml(EL[p.id]) + '</div>';
  }

  // ---- 貼合度 ----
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
    var ar = Math.max(p.w, p.h) / Math.min(p.w, p.h), diff = Math.abs(ar / PHI - 1) * 100;
    return '<table class="fit"><thead><tr><th>#</th><th>元素 Element</th><th>偏差 Deviation</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p class="note">平均偏差 ' + (ev.score * 100).toFixed(1) + '%（越小越貼合）。✓ ≤2.5%　△ ≤5%　✗ &gt;5%。座標為目測，誤差約 ±1–2%。<br><span class="en" lang="en">Mean deviation ' + (ev.score * 100).toFixed(1) + '% (lower = better fit). Coordinates are eyeballed, ±1–2%.</span></p>' +
      '<p class="fit-aspect">本圖檔長寬比 1:' + ar.toFixed(2) + '，與黃金矩形 1:1.618 ' + (diff < 3 ? '幾乎相同（差 ' + diff.toFixed(1) + '%）：網格幾乎不變形。' : '相差 ' + diff.toFixed(0) + '%：網格被縮放貼合圖片邊緣，比對可信度因此較低。') +
      '<br><span class="en" lang="en">Image ratio 1:' + ar.toFixed(2) + ' vs 1:1.618 — ' + (diff < 3 ? 'almost identical, the grid is barely stretched.' : 'the grid is stretched to the image edges, so the comparison is less reliable.') + '</span></p>';
  }
  function stats(p) {
    var b = G.bestFlip(p.portrait, EL[p.id]), g = G.build(p.portrait, b.fx, b.fy), ev = G.evaluate(g, EL[p.id]);
    var ok = 0;
    ev.items.forEach(function (r) { if (r.t === 'box' ? r.hit >= 2 : r.dev <= 0.025) ok++; });
    var ar = Math.max(p.w, p.h) / Math.min(p.w, p.h);
    var v = (ok >= 2 || ev.score < 0.08) ? 1 : ((ok === 1 && ev.score < 0.10) ? 2 : 3);
    return { ok: ok, n: ev.items.length, score: ev.score, ar: ar, v: v };
  }
  var VERD = { 1: ['較貼合', 'Closer fit'], 2: ['部分貼合', 'Partly fits'], 3: ['對不上為主', 'Mostly does not fit'] };

  // ---- 總覽 ----
  function glanceHtml() {
    var rows = P.map(function (p) {
      var s = stats(p), vd = VERD[s.v];
      return '<tr><td><a class="nm" href="#' + p.id + '"><img src="extras/mm/' + p.id + '_t.webp" alt="" loading="lazy" width="40" height="40"><span>' + p.no + '．' + esc(p.nameZh.split('（')[0]) + '<small class="en" lang="en" style="display:block;font-weight:500;color:var(--muted)">' + esc(p.artistEn.split(' (')[0]) + '</small></span></a></td>' +
        '<td class="hide-s">' + esc(p.kind) + '</td><td><b>' + s.ok + '</b>／' + s.n + '</td>' +
        '<td><span class="bar" aria-hidden="true"><i style="width:' + Math.min(100, s.score * 100 / 12 * 100).toFixed(0) + '%"></i></span>' + (s.score * 100).toFixed(1) + '%</td>' +
        '<td class="hide-s">1:' + s.ar.toFixed(2) + '</td>' +
        '<td><span class="vd v' + s.v + '">' + vd[0] + '</span><span class="en" lang="en" style="display:block;font-size:11.5px;color:var(--muted)">' + vd[1] + '</span></td></tr>';
    }).join('');
    var c = [0, 0, 0, 0]; P.forEach(function (p) { c[stats(p).v]++; });
    return '<h2>一眼看完：15 件誰貼得上、誰對不上 <span class="en" lang="en">At a glance: which works fit the golden ratio</span></h2>' +
      '<p>每件都用「最貼合的翻轉方向」計算：✓ 項目＝落在分割線 2.5% 以內的重點元素；平均偏差越小越貼。<b>結論：15 件裡沒有一件完整符合；繪畫裡最貼的是《春》與《最後的晚餐》，對不上為主的有 ' + c[3] + ' 件。</b>黃金比例在這裡是「拿來比對的尺」，不是這些作品的設計證明。</p>' +
      '<p class="en" lang="en" style="color:var(--muted);font-size:12.5px">Each work is scored at its best-fitting flip. None of the 15 fits completely; the golden grid here is a ruler for comparison, not proof of the artists’ intent.</p>' +
      '<div class="gsum"><span>較貼合 ' + c[1] + ' 件</span><span>部分貼合 ' + c[2] + ' 件</span><span>對不上為主 ' + c[3] + ' 件</span></div>' +
      '<div class="gwrap"><table class="gtbl"><thead><tr><th>作品</th><th class="hide-s">類型</th><th>✓ 項目</th><th>平均偏差</th><th class="hide-s">圖檔比例</th><th>判斷</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="note">判斷規則：✓ ≥2 項或平均偏差 &lt;8% ＝較貼合；✓ 1 項且 &lt;10% ＝部分貼合；其餘＝對不上為主。這是本頁自訂的粗略分級，元素由我們挑選、座標目測。<span class="en" lang="en" style="display:block">Grading: ✓ ≥2 or mean &lt;8% = closer; 1 ✓ and &lt;10% = partly; else mostly not. A rough grading of our own; elements chosen by us, coordinates eyeballed.</span></p>';
  }

  // ---- 區塊 ----
  function credit(p) { return p.photo ? '攝影 Photo：' + esc(p.photo) + '｜' + esc(p.lic) : esc(p.lic === 'PD' ? '公有領域 Public domain' : p.lic); }
  function articleHtml(p) {
    var st = state[p.id], s = stats(p), vd = VERD[s.v];
    var a = p.analysis.map(function (x) { return '<li>' + esc(x[0]) + '<span class="en" lang="en">' + esc(x[1]) + '</span></li>'; }).join('');
    var hz = p.honestZh.map(function (x, i) { return '<li>' + esc(x) + '<span class="en" lang="en">' + esc(p.honestEn[i]) + '</span></li>'; }).join('');
    var links = p.links.map(function (l) { return '<a href="' + l[1] + '" target="_blank" rel="noopener noreferrer">' + esc(l[0]) + '</a>'; }).join('　·　');
    return '<article class="poster" id="' + p.id + '" data-id="' + p.id + '">' +
      '<header><h2><span class="nb">' + p.no + '</span><span class="tt"><span>' + esc(p.nameZh) + '</span><span class="en" lang="en">' + esc(p.nameEn) + '</span></span></h2>' +
      '<div class="meta"><span class="tag kind">' + esc(p.kind) + ' ' + esc(p.kindEn) + '</span><span class="tag">' + esc(p.yearZh.split('（')[0].split('，')[0]) + '</span><span class="tag o">' + esc(p.artistZh) + '</span><span class="tag lic">' + (p.photo ? '攝影 ' + esc(p.photo) + '｜' : '') + esc(p.lic) + '</span></div></header>' +
      '<div class="pair"><figure class="orig"><div class="cap"><b>原作</b> Original <small class="en" lang="en">(clean, no grid)</small></div><div class="origbox" style="aspect-ratio:' + p.w + '/' + p.h + '"><img class="origimg" src="' + p.img + '" alt="' + esc(p.nameZh + ' 原作 ' + p.nameEn) + '" width="' + p.w + '" height="' + p.h + '" loading="lazy"><div class="credit">' + credit(p) + '</div></div></figure>' +
      '<figure class="anal"><div class="cap"><b>分析圖</b> Analysis <small class="en" lang="en">(grid + spiral)</small></div><div class="fig">' + stageHtml(p, st) + '</div></figure></div>' +
      '<div class="cols"><div class="figcol"><div class="ctrl">' +
      '<button class="btn" data-act="grid" aria-pressed="' + st.grid + '">網格 <small class="en" lang="en">Grid</small></button>' +
      '<button class="btn" data-act="spiral" aria-pressed="' + st.spiral + '">螺旋 <small class="en" lang="en">Spiral</small></button>' +
      '<button class="btn" data-act="marks" aria-pressed="' + st.marks + '">標示 <small class="en" lang="en">Marks</small></button>' +
      '<button class="btn" data-act="fx">↔ 翻轉螺旋（左右）<small class="en" lang="en">Flip H</small></button>' +
      '<button class="btn" data-act="fy">↕ 翻轉螺旋（上下）<small class="en" lang="en">Flip V</small></button>' +
      '<button class="btn" data-act="best">最貼合 <small class="en" lang="en">Best fit</small></button>' +
      '<button class="btn" data-act="zoom">🔍 放大 <small class="en" lang="en">Zoom</small></button></div>' +
      '<div class="sec fittbl"><h3>重點元素與分割線 <span class="en" lang="en">Key elements vs. grid lines</span></h3><div class="fitwrap">' + fitTable(p, st) + '</div></div></div>' +
      '<div class="textcol"><dl class="info">' +
      '<dt>年代</dt><dd>' + esc(p.yearZh) + '<span class="en" lang="en">' + esc(p.yearEn) + '</span></dd>' +
      '<dt>作者</dt><dd>' + esc(p.artistZh) + '<span class="en" lang="en">' + esc(p.artistEn) + '</span></dd>' +
      '<dt>形式</dt><dd>' + esc(p.mediumZh) + '<span class="en" lang="en">' + esc(p.mediumEn) + '</span></dd>' +
      '<dt>所在</dt><dd>' + esc(p.placeZh) + '<span class="en" lang="en">' + esc(p.placeEn) + '</span></dd>' +
      '<dt>尺寸</dt><dd>' + esc(p.sizeZh) + '<span class="en" lang="en">' + esc(p.sizeEn) + '</span></dd>' +
      '<dt>內容</dt><dd>' + esc(p.contentZh) + '<span class="en" lang="en">' + esc(p.contentEn) + '</span></dd></dl>' +
      '<p class="verdict-line"><b>本頁判斷：</b><span class="vd v' + s.v + '">' + vd[0] + '</span>（✓ ' + s.ok + '／' + s.n + '，平均偏差 ' + (s.score * 100).toFixed(1) + '%）</p>' +
      '<div class="sec"><h3>構圖分析 <span class="en" lang="en">Composition analysis</span></h3><ol>' + a + '</ol></div>' +
      '<div class="sec honest"><h3>哪裡不符合黃金比例 <span class="en" lang="en">Where it does not fit</span></h3><ul>' + hz + '</ul></div>' +
      '<div class="sec src"><b>圖片來源與授權 Source &amp; licence</b><br>' + esc(p.srcZh) + '<br><span class="en" lang="en" style="color:var(--muted)">' + esc(p.srcEn) + '</span><br>' + links + '</div></div></div></article>';
  }

  function refresh(id) {
    var p = byId(id), st = state[id], art = document.getElementById(id);
    art.querySelector('.fig').innerHTML = stageHtml(p, st);
    art.querySelector('.fitwrap').innerHTML = fitTable(p, st);
    ['grid', 'spiral', 'marks'].forEach(function (k) { art.querySelector('[data-act=' + k + ']').setAttribute('aria-pressed', st[k]); });
    if (zoomState.id === id) renderZoom();
  }

  // ---- 放大檢視 ----
  function renderZoom() {
    var p = byId(zoomState.id), st = state[p.id], box = document.getElementById('zscroll');
    box.innerHTML = stageHtml(p, st);
    var stg = box.querySelector('.stage');
    var base = Math.min(box.clientWidth, box.clientHeight * p.w / p.h);
    stg.style.width = Math.round(base * zoomState.z) + 'px';
    document.getElementById('ztitle').textContent = p.no + '．' + p.nameZh + '　' + p.nameEn;
    document.getElementById('zgrid').setAttribute('aria-pressed', st.grid);
    document.getElementById('zspiral').setAttribute('aria-pressed', st.spiral);
    document.getElementById('zmarks').setAttribute('aria-pressed', st.marks);
    document.getElementById('zlvl').textContent = Math.round(zoomState.z * 100) + '%';
  }
  function openZoom(id) { zoomState.id = id; zoomState.z = 1; document.getElementById('zoom').classList.add('on'); renderZoom(); document.body.style.overflow = 'hidden'; document.getElementById('zclose').focus(); }
  function closeZoom() { document.getElementById('zoom').classList.remove('on'); document.body.style.overflow = ''; zoomState.id = null; }

  function applyFilter(f) {
    P.forEach(function (p) { document.getElementById(p.id).hidden = !(f === 'all' || p.kind === f); });
    document.querySelectorAll('.fchip').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.f === f); });
    document.querySelectorAll('#pnav a').forEach(function (a) { var p = byId(a.getAttribute('href').slice(1)); a.hidden = !(f === 'all' || p.kind === f); });
  }

  // ---- 啟動 ----
  function boot() {
    P.forEach(function (p) {
      var b = G.bestFlip(p.portrait, EL[p.id]);
      state[p.id] = { fx: b.fx, fy: b.fy, bfx: b.fx, bfy: b.fy, grid: true, spiral: true, marks: true };
    });
    document.getElementById('glance').innerHTML = glanceHtml();
    document.getElementById('list').innerHTML = P.map(articleHtml).join('');
    document.getElementById('filters').innerHTML = [['all', '全部 All'], ['畫', '繪畫 Painting'], ['雕塑', '雕塑 Sculpture']].map(function (f) { return '<button class="chip fchip" data-f="' + f[0] + '" aria-pressed="' + (f[0] === 'all') + '">' + f[1] + '</button>'; }).join('');
    document.getElementById('pnav').innerHTML = P.map(function (p) { return '<a class="chip" href="#' + p.id + '">' + p.no + '．' + esc(p.nameZh.split('（')[0]) + '</a>'; }).join('');
    document.getElementById('filters').addEventListener('click', function (e) { var b = e.target.closest('.fchip'); if (b) applyFilter(b.dataset.f); });

    document.getElementById('list').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-act]'); if (!b) return;
      var id = b.closest('.poster').dataset.id, st = state[id], a = b.dataset.act;
      if (a === 'grid') st.grid = !st.grid;
      else if (a === 'spiral') st.spiral = !st.spiral;
      else if (a === 'marks') st.marks = !st.marks;
      else if (a === 'fx') st.fx = st.fx ? 0 : 1;
      else if (a === 'fy') st.fy = st.fy ? 0 : 1;
      else if (a === 'best') { st.fx = st.bfx; st.fy = st.bfy; }
      else if (a === 'zoom') { openZoom(id); return; }
      refresh(id);
    });
    function gtoggle(btnId, key) {
      document.getElementById(btnId).addEventListener('click', function () {
        var on = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', on);
        P.forEach(function (p) { state[p.id][key] = on; refresh(p.id); });
      });
    }
    gtoggle('gGrid', 'grid'); gtoggle('gSpiral', 'spiral'); gtoggle('gMarks', 'marks');
    document.getElementById('gTop').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    document.getElementById('zclose').addEventListener('click', closeZoom);
    document.getElementById('zplus').addEventListener('click', function () { zoomState.z = Math.min(4, zoomState.z * 1.4); renderZoom(); });
    document.getElementById('zminus').addEventListener('click', function () { zoomState.z = Math.max(1, zoomState.z / 1.4); renderZoom(); });
    document.getElementById('zfit').addEventListener('click', function () { zoomState.z = 1; renderZoom(); });
    function ztoggle(btnId, key) { document.getElementById(btnId).addEventListener('click', function () { var st = state[zoomState.id]; st[key] = !st[key]; refresh(zoomState.id); }); }
    ztoggle('zgrid', 'grid'); ztoggle('zspiral', 'spiral'); ztoggle('zmarks', 'marks');
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && zoomState.id) closeZoom(); });
    // 從網址 #id 直接跳到某件
    var h = (location.hash || '').slice(1);
    if (h && document.getElementById(h) && /^[a-z]+$/.test(h)) setTimeout(function () { document.getElementById(h).scrollIntoView(); }, 50);
  }
  boot();
})();
