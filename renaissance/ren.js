(function () {
  'use strict';
  var G = window.Golden, P = window.RENAISSANCE, PT = window.REN_PARTS, GR = window.REN_GROUPS;
  var state = {};     // id -> {fx,fy,bfx,bfy,grid,spiral,marks}
  var zoomState = { id: null, z: 1, zi: null, c: { grid: true, spiral: true, marks: true } };
  var PHI = 1.618034;
  var EL = {};        // id -> 以「部位」組成的元素（n＝表格編號）
  var INFO = {};      // id -> 預設方向下的部位偏差資料

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function pct(v) { return (v * 100).toFixed(3) + '%'; }
  function byId(id) { return P.filter(function (x) { return x.id === id; })[0]; }
  function f1(v) { return (v * 100).toFixed(1) + '%'; }
  function fdev(d) { return d < 0.005 ? '&lt;0.5%' : f1(d); }
  function near(arr, v) { var b = 9, bv = 0; arr.forEach(function (a) { var d = Math.abs(a - v); if (d < b) { b = d; bv = a; } }); return { d: b, v: bv }; }
  function short(s) { return s.replace(/（[^）]*）/g, '').replace(/ ?\([^)]*\)/g, ''); }

  // ---- 由「部位」建立元素、並用 golden.js 在預設方向下量出偏差 ----
  P.forEach(function (p) {
    var T = PT[p.id];
    EL[p.id] = T.parts.map(function (q, i) {
      var e = { t: q.t, n: i + 1 };
      ['v', 'x', 'y', 'x0', 'y0', 'x1', 'y1'].forEach(function (k) { if (q[k] !== undefined) e[k] = q[k]; });
      return e;
    });
    var g = G.build(p.portrait, T.flip[0], T.flip[1]), L = G.lines(g, 8), ev = G.evaluate(g, EL[p.id]);
    var rows = T.parts.map(function (q, i) {
      var r = ev.items[i], lz, le;
      if (q.t === 'hl') { var a = near(L.ys, q.v).v; lz = '橫向分割線 y = ' + f1(a); le = 'Horizontal grid line y = ' + f1(a); }
      else if (q.t === 'vl') { var b = near(L.xs, q.v).v; lz = '縱向分割線 x = ' + f1(b); le = 'Vertical grid line x = ' + f1(b); }
      else if (q.t === 'pt') {
        if (r.how === 'eye') { lz = '螺旋收斂點（' + f1(g.eye[0]) + '，' + f1(g.eye[1]) + '）'; le = 'Spiral eye (' + f1(g.eye[0]) + ', ' + f1(g.eye[1]) + ')'; }
        else { var cx = near(L.xs, q.x).v, cy = near(L.ys, q.y).v; lz = '網格交點（' + f1(cx) + '，' + f1(cy) + '）'; le = 'Grid crossing (' + f1(cx) + ', ' + f1(cy) + ')'; }
      } else {
        var ed = [['左緣', 'left', 'x', q.x0, L.xs], ['右緣', 'right', 'x', q.x1, L.xs], ['上緣', 'top', 'y', q.y0, L.ys], ['下緣', 'bottom', 'y', q.y1, L.ys]], zs = [], es = [];
        ed.forEach(function (d) { var n = near(d[4], d[3]); if (n.d <= 0.025) { zs.push(d[0] + ' ' + d[2] + ' = ' + f1(n.v) + '（' + fdev(n.d) + '）'); es.push(d[1] + ' ' + d[2] + ' = ' + f1(n.v) + ' (' + fdev(n.d) + ')'); } });
        lz = r.hit + '/4 邊貼線：' + zs.join('、'); le = r.hit + '/4 edges on a line: ' + es.join(', ');
      }
      return { q: q, n: i + 1, dev: r.dev, box: q.t === 'box', lz: lz, le: le };
    });
    INFO[p.id] = { rows: rows, min: Math.min.apply(null, rows.map(function (r) { return r.dev; })), g: g };
  });

  // ---- 網格 + 螺旋 + 標示 ----
  function gridSvg(g) {
    var out = '<svg class="grid" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">';
    g.squares.slice(0, 8).forEach(function (s) { out += '<rect class="sq" x="' + s.x + '" y="' + s.y + '" width="' + s.w + '" height="' + s.h + '"/>'; });
    var pts = [];
    g.arcs.forEach(function (a) { a.forEach(function (p) { pts.push(p[0].toFixed(4) + ',' + p[1].toFixed(4)); }); });
    out += '<polyline class="sp" points="' + pts.join(' ') + '"/></svg>';
    return out;
  }
  function marksHtml(els, r) {
    var h = '';
    r = r || [0, 0, 1, 1];
    els.forEach(function (e) {
      var n = e.n;
      if (e.t === 'pt') {
        h += '<div class="mp" style="left:' + pct(e.x) + ';top:' + pct(e.y) + '"></div><div class="no" style="left:calc(' + pct(e.x) + ' + 8px);top:calc(' + pct(e.y) + ' - 22px)">' + n + '</div>';
      } else if (e.t === 'box') {
        h += '<div class="mk" style="left:' + pct(e.x0) + ';top:' + pct(e.y0) + ';width:' + pct(e.x1 - e.x0) + ';height:' + pct(e.y1 - e.y0) + '"></div><div class="no" style="left:calc(' + pct(e.x0) + ' + 2px);top:calc(' + pct(e.y0) + ' + 2px)">' + n + '</div>';
      } else if (e.t === 'hl') {
        h += '<div class="mk" style="left:0;top:' + pct(e.v) + ';width:100%;height:0;border-width:2px 0 0 0;background:none"></div><div class="no" style="left:calc(' + pct(r[0]) + ' + 2px);top:calc(' + pct(e.v) + ' - 22px)">' + n + '</div>';
      } else if (e.t === 'vl') {
        h += '<div class="mk" style="top:0;left:' + pct(e.v) + ';height:100%;width:0;border-width:0 0 0 2px;background:none"></div><div class="no" style="left:calc(' + pct(e.v) + ' + 3px);top:calc(' + pct(r[1]) + ' + 2px)">' + n + '</div>';
      }
    });
    return h;
  }
  function stageInner(p, g, els, lazy, r) {
    return '<img class="art" src="' + p.img + '" alt="' + esc(p.nameZh + ' ' + p.nameEn) + '（疊上黃金分割網格）" width="' + p.w + '" height="' + p.h + '"' + (lazy ? ' loading="lazy" decoding="async"' : '') + '>' + gridSvg(g) +
      '<div class="eye" style="left:' + pct(g.eye[0]) + ';top:' + pct(g.eye[1]) + '"></div>' + marksHtml(els, r);
  }
  function stageHtml(p, st, extraCls) {
    var g = G.build(p.portrait, st.fx, st.fy);
    var cls = 'stage' + (st.grid ? '' : ' nogrid') + (st.spiral ? '' : ' nospiral') + (st.marks ? '' : ' nomarks') + (extraCls ? ' ' + extraCls : '');
    return '<div class="' + cls + '" style="aspect-ratio:' + p.w + '/' + p.h + '">' + stageInner(p, g, EL[p.id], true) + '</div>';
  }
  // 局部放大：把同一張圖用百分比位移裁出一塊，網格與標示一起縮放（不另外下載圖檔）
  function cropHtml(p, zi, extraCls, c) {
    var T = PT[p.id], z = T.zooms[zi], r = z.r, cw = r[2] - r[0], ch = r[3] - r[1], g = INFO[p.id].g;
    var els = EL[p.id].filter(function (e, i) { return T.parts[i].z === zi; });
    c = c || { grid: true, spiral: true, marks: true };
    var cls = 'stage crop' + (c.grid ? '' : ' nogrid') + (c.spiral ? '' : ' nospiral') + (c.marks ? '' : ' nomarks') + (extraCls ? ' ' + extraCls : '');
    return '<div class="' + cls + '" style="aspect-ratio:' + (cw * p.w).toFixed(2) + '/' + (ch * p.h).toFixed(2) + '"><div class="cin" style="width:' + (100 / cw).toFixed(3) + '%;height:' + (100 / ch).toFixed(3) + '%;left:-' + (r[0] / cw * 100).toFixed(3) + '%;top:-' + (r[1] / ch * 100).toFixed(3) + '%">' + stageInner(p, g, els, false, r) + '</div></div>';
  }
  function zoomFigs(p) {
    var T = PT[p.id];
    return T.zooms.map(function (z, zi) {
      var nums = []; T.parts.forEach(function (q, i) { if (q.z === zi) nums.push('#' + (i + 1)); });
      var r = z.r, ar = ((r[2] - r[0]) * p.w) / ((r[3] - r[1]) * p.h), mw = Math.max(260, Math.min(760, Math.round(520 * ar) + 14));
      return '<figure class="zfig" style="max-width:' + mw + 'px" tabindex="0" role="button" data-zi="' + zi + '" aria-label="放大局部：' + esc(z.zh) + ' Zoom: ' + esc(z.en) + '">' + cropHtml(p, zi) +
        '<figcaption><b>' + esc(z.zh) + '</b> <span class="en" lang="en">' + esc(z.en) + '</span><br><small>標號 ' + nums.join(' ') + '　·　點一下放大 <span class="en" lang="en">Tap to enlarge</span></small></figcaption></figure>';
    }).join('');
  }

  // ---- 對得上的部位表 ----
  function partsTable(p) {
    var T = PT[p.id], I = INFO[p.id];
    var rows = I.rows.map(function (r) {
      var q = r.q, gp = GR[q.g];
      return '<tr><td data-l="部位 Part"><span class="n">' + r.n + '</span><span class="pn"><span class="gt">' + esc(gp.zh) + ' <span class="en" lang="en">' + esc(gp.en) + '</span></span><b>' + esc(q.zh) + '</b><span class="en" lang="en">' + esc(q.en) + '</span></span></td>' +
        '<td data-l="對應線 Golden line">' + esc(r.lz) + '<span class="en" lang="en">' + esc(r.le) + '</span></td>' +
        '<td data-l="實測偏差 Deviation"><b class="dv">' + (r.box ? '平均 ' : '') + fdev(r.dev) + '</b></td>' +
        '<td data-l="說明 Note">' + esc(q.nz) + '<span class="en" lang="en">' + esc(q.ne) + '</span></td></tr>';
    }).join('');
    var ar = Math.max(p.w, p.h) / Math.min(p.w, p.h), diff = Math.abs(ar / PHI - 1) * 100;
    var fl = T.flip, dz = (fl[0] ? '左右翻轉' : '左右不翻') + '、' + (fl[1] ? '上下翻轉' : '上下不翻'), de = (fl[0] ? 'horizontal flip' : 'no horizontal flip') + ', ' + (fl[1] ? 'vertical flip' : 'no vertical flip');
    return '<table class="fit parts"><thead><tr><th>部位 <span class="en" lang="en">Part</span></th><th>對應的黃金分割線／螺旋點 <span class="en" lang="en">Golden line / spiral point</span></th><th>實測偏差 <span class="en" lang="en">Deviation</span></th><th>說明 <span class="en" lang="en">Note</span></th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p class="note">共 ' + I.rows.length + ' 個部位落在線上，偏差均 ≤2.5%。表中數字以此件的預設方向（' + dz + '）量得；座標在放大圖上目測，誤差約 ±1%，低於 0.5% 一律寫「&lt;0.5%」。<br><span class="en" lang="en">' + I.rows.length + ' parts lie on the grid, all within 2.5%. Values are measured in this work’s default orientation (' + de + '); coordinates are eyeballed on enlarged crops (±1%), anything under 0.5% is shown as “&lt;0.5%”.</span></p>' +
      '<p class="fit-aspect">本圖檔長寬比 1:' + ar.toFixed(2) + '，與黃金矩形 1:1.618 相差 ' + diff.toFixed(1) + '%；網格依圖檔邊緣縮放。<br><span class="en" lang="en">Image ratio 1:' + ar.toFixed(2) + ' vs 1:1.618 (' + diff.toFixed(1) + '% apart); the grid is scaled to the image edges.</span></p>';
  }

  // ---- 總覽 ----
  function glanceHtml() {
    var total = 0;
    var rows = P.map(function (p) {
      var I = INFO[p.id], n = I.rows.length, ar = Math.max(p.w, p.h) / Math.min(p.w, p.h); total += n;
      var main = I.rows.slice(0, 3);
      return '<tr><td><a class="nm" href="#' + p.id + '"><img src="extras/mm/' + p.id + '_t.webp" alt="" loading="lazy" width="40" height="40"><span>' + p.no + '．' + esc(p.nameZh.split('（')[0]) + '<small class="en" lang="en" style="display:block;font-weight:500;color:var(--muted)">' + esc(p.artistEn.split(' (')[0]) + '</small></span></a></td>' +
        '<td class="hide-s">' + esc(p.kind) + '</td><td class="cnt"><b>' + n + '</b> 處</td>' +
        '<td>' + main.map(function (r) { return esc(short(r.q.zh)); }).join('、') + '<span class="en" lang="en" style="display:block;font-size:11.5px;color:var(--muted)">' + main.map(function (r) { return esc(short(r.q.en)); }).join('; ') + '</span></td>' +
        '<td class="hide-s">' + fdev(I.min) + '</td><td class="hide-s">1:' + ar.toFixed(2) + '</td></tr>';
    }).join('');
    return '<h2>一眼看完：15 件作品可以對上的部位 <span class="en" lang="en">At a glance: the parts that line up in all 15 works</span></h2>' +
      '<p>每件作品逐一檢查頭部、臉部五官、手部、上半身、視線焦點與結構，列出落在黃金分割線或螺旋收斂點 2.5% 以內的部位，<b>15 件共印證 ' + total + ' 個部位</b>。點作品名稱可直接跳到該件的表格與局部放大圖。</p>' +
      '<p class="en" lang="en" style="color:var(--muted);font-size:12.5px">For each work we check the head, facial features, hands, upper body, focal point and structure, and list the parts that fall within 2.5% of a golden line or the spiral eye — ' + total + ' confirmed parts across the 15 works. Tap a title to jump to its table and local crops.</p>' +
      '<div class="gwrap"><table class="gtbl"><thead><tr><th>作品 <span class="en" lang="en">Work</span></th><th class="hide-s">類型</th><th>印證部位數 <span class="en" lang="en">Parts</span></th><th>主要印證部位 <span class="en" lang="en">Main confirmed parts</span></th><th class="hide-s">最小偏差 <span class="en" lang="en">Closest</span></th><th class="hide-s">圖檔比例</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="method-note"><b>局部印證法　</b>不拿整幅畫去套一張網格，而是把畫面拆成頭部、五官、手部、上半身、視線焦點與結構，逐一量它們離最近的分割線或螺旋收斂點有多遠，偏差 ≤2.5% 的部位列入表格。部位由我們挑選、座標在放大圖上目測（誤差約 ±1%）；網格是用來比對的尺，不是作者創作意圖的證明。' +
      '<span class="en" lang="en" style="display:block;margin-top:4px;color:var(--muted)"><b>Local confirmation.</b> Rather than forcing one grid over the whole painting, we split each work into head, features, hands, upper body, focal point and structure, measure how far each lies from the nearest golden line or spiral eye, and list those within 2.5%. Parts are chosen by us and coordinates eyeballed on crops (±1%); the grid is a ruler for comparison, not proof of the artist’s intent.</span></div>';
  }

  // ---- 區塊 ----
  function credit(p) { return p.photo ? '攝影 Photo：' + esc(p.photo) + '｜' + esc(p.lic) : esc(p.lic === 'PD' ? '公有領域 Public domain' : p.lic); }
  function articleHtml(p) {
    var st = state[p.id], I = INFO[p.id];
    var a = p.analysis.map(function (x) { return '<li>' + esc(x[0]) + '<span class="en" lang="en">' + esc(x[1]) + '</span></li>'; }).join('');
    var links = p.links.map(function (l) { return '<a href="' + l[1] + '" target="_blank" rel="noopener noreferrer">' + esc(l[0]) + '</a>'; }).join('　·　');
    return '<article class="poster" id="' + p.id + '" data-id="' + p.id + '">' +
      '<header><h2><span class="nb">' + p.no + '</span><span class="tt"><span>' + esc(p.nameZh) + '</span><span class="en" lang="en">' + esc(p.nameEn) + '</span></span></h2>' +
      '<div class="meta"><span class="tag kind">' + esc(p.kind) + ' ' + esc(p.kindEn) + '</span><span class="tag">' + esc(p.yearZh.split('（')[0].split('，')[0]) + '</span><span class="tag o">' + esc(p.artistZh) + '</span><span class="tag lic">' + (p.photo ? '攝影 ' + esc(p.photo) + '｜' : '') + esc(p.lic) + '</span><span class="tag cnt">對得上 ' + I.rows.length + ' 處 <span class="en" lang="en">' + I.rows.length + ' parts</span></span></div></header>' +
      '<div class="pair"><figure class="orig"><div class="cap"><b>原作</b> Original <small class="en" lang="en">(clean, no grid)</small></div><div class="origbox" style="aspect-ratio:' + p.w + '/' + p.h + '"><img class="origimg" src="' + p.img + '" alt="' + esc(p.nameZh + ' 原作 ' + p.nameEn) + '" width="' + p.w + '" height="' + p.h + '" loading="lazy" decoding="async"><div class="credit">' + credit(p) + '</div></div></figure>' +
      '<figure class="anal"><div class="cap"><b>分析圖</b> Analysis <small class="en" lang="en">(grid + spiral + numbered parts)</small></div><div class="fig">' + stageHtml(p, st) + '</div></figure></div>' +
      '<div class="ctrl">' +
      '<button class="btn" data-act="grid" aria-pressed="' + st.grid + '">網格 <small class="en" lang="en">Grid</small></button>' +
      '<button class="btn" data-act="spiral" aria-pressed="' + st.spiral + '">螺旋 <small class="en" lang="en">Spiral</small></button>' +
      '<button class="btn" data-act="marks" aria-pressed="' + st.marks + '">標示 <small class="en" lang="en">Marks</small></button>' +
      '<button class="btn" data-act="fx">↔ 翻轉螺旋（左右）<small class="en" lang="en">Flip H</small></button>' +
      '<button class="btn" data-act="fy">↕ 翻轉螺旋（上下）<small class="en" lang="en">Flip V</small></button>' +
      '<button class="btn" data-act="best">回到預設方向 <small class="en" lang="en">Reset</small></button>' +
      '<button class="btn" data-act="zoom">🔍 放大 <small class="en" lang="en">Zoom</small></button></div>' +
      '<div class="sec partsec"><h3>對得上的部位 <span class="en" lang="en">Parts that line up with the golden grid</span></h3><div class="fitwrap">' + partsTable(p) + '</div></div>' +
      '<div class="sec zsec"><h3>局部放大印證 <span class="en" lang="en">Local crops with the golden lines</span></h3><div class="zfigs n' + PT[p.id].zooms.length + '">' + zoomFigs(p) + '</div></div>' +
      '<div class="cols"><div class="textcol"><div class="sec"><h3>構圖分析 <span class="en" lang="en">Composition analysis</span></h3><ol>' + a + '</ol></div></div>' +
      '<div class="textcol"><dl class="info">' +
      '<dt>年代</dt><dd>' + esc(p.yearZh) + '<span class="en" lang="en">' + esc(p.yearEn) + '</span></dd>' +
      '<dt>作者</dt><dd>' + esc(p.artistZh) + '<span class="en" lang="en">' + esc(p.artistEn) + '</span></dd>' +
      '<dt>形式</dt><dd>' + esc(p.mediumZh) + '<span class="en" lang="en">' + esc(p.mediumEn) + '</span></dd>' +
      '<dt>所在</dt><dd>' + esc(p.placeZh) + '<span class="en" lang="en">' + esc(p.placeEn) + '</span></dd>' +
      '<dt>尺寸</dt><dd>' + esc(p.sizeZh) + '<span class="en" lang="en">' + esc(p.sizeEn) + '</span></dd>' +
      '<dt>內容</dt><dd>' + esc(p.contentZh) + '<span class="en" lang="en">' + esc(p.contentEn) + '</span></dd></dl>' +
      '<div class="sec src"><b>圖片來源與授權 Source &amp; licence</b><br>' + esc(p.srcZh) + '<br><span class="en" lang="en" style="color:var(--muted)">' + esc(p.srcEn) + '</span><br>' + links + '</div></div></div></article>';
  }

  function refresh(id) {
    var p = byId(id), st = state[id], art = document.getElementById(id);
    art.querySelector('.fig').innerHTML = stageHtml(p, st);
    ['grid', 'spiral', 'marks'].forEach(function (k) { art.querySelector('[data-act=' + k + ']').setAttribute('aria-pressed', st[k]); });
    if (zoomState.id === id && zoomState.zi === null) renderZoom();
  }

  // ---- 放大檢視（整幅或局部）----
  function renderZoom() {
    var p = byId(zoomState.id), st = state[p.id], box = document.getElementById('zscroll'), crop = zoomState.zi !== null, ar, title;
    if (crop) {
      var z = PT[p.id].zooms[zoomState.zi], r = z.r;
      ar = ((r[2] - r[0]) * p.w) / ((r[3] - r[1]) * p.h);
      box.innerHTML = cropHtml(p, zoomState.zi, '', zoomState.c);
      title = p.no + '．' + p.nameZh.split('（')[0] + '　局部：' + z.zh + ' ' + z.en;
    } else {
      ar = p.w / p.h; box.innerHTML = stageHtml(p, st);
      title = p.no + '．' + p.nameZh + '　' + p.nameEn;
    }
    var stg = box.querySelector('.stage');
    var base = Math.min(box.clientWidth, box.clientHeight * ar);
    stg.style.width = Math.round(base * zoomState.z) + 'px';
    document.getElementById('ztitle').textContent = title;
    var s = crop ? zoomState.c : st;
    document.getElementById('zgrid').setAttribute('aria-pressed', s.grid);
    document.getElementById('zspiral').setAttribute('aria-pressed', s.spiral);
    document.getElementById('zmarks').setAttribute('aria-pressed', s.marks);
    document.getElementById('zlvl').textContent = Math.round(zoomState.z * 100) + '%';
  }
  function openZoom(id, zi) {
    zoomState.id = id; zoomState.z = 1; zoomState.zi = (zi === undefined ? null : zi); zoomState.c = { grid: true, spiral: true, marks: true };
    document.getElementById('zoom').classList.add('on'); renderZoom(); document.body.style.overflow = 'hidden'; document.getElementById('zclose').focus();
  }
  function closeZoom() { document.getElementById('zoom').classList.remove('on'); document.body.style.overflow = ''; zoomState.id = null; zoomState.zi = null; }

  function applyFilter(f) {
    P.forEach(function (p) { document.getElementById(p.id).hidden = !(f === 'all' || p.kind === f); });
    document.querySelectorAll('.fchip').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.f === f); });
    document.querySelectorAll('#pnav a').forEach(function (a) { var p = byId(a.getAttribute('href').slice(1)); a.hidden = !(f === 'all' || p.kind === f); });
  }

  // ---- 啟動 ----
  function boot() {
    P.forEach(function (p) {
      var fl = PT[p.id].flip;
      state[p.id] = { fx: fl[0], fy: fl[1], bfx: fl[0], bfy: fl[1], grid: true, spiral: true, marks: true };
    });
    document.getElementById('glance').innerHTML = glanceHtml();
    document.getElementById('list').innerHTML = P.map(articleHtml).join('');
    document.getElementById('filters').innerHTML = [['all', '全部 All'], ['畫', '繪畫 Painting'], ['雕塑', '雕塑 Sculpture']].map(function (f) { return '<button class="chip fchip" data-f="' + f[0] + '" aria-pressed="' + (f[0] === 'all') + '">' + f[1] + '</button>'; }).join('');
    document.getElementById('pnav').innerHTML = P.map(function (p) { return '<a class="chip" href="#' + p.id + '">' + p.no + '．' + esc(p.nameZh.split('（')[0]) + '</a>'; }).join('');
    document.getElementById('filters').addEventListener('click', function (e) { var b = e.target.closest('.fchip'); if (b) applyFilter(b.dataset.f); });

    var list = document.getElementById('list');
    list.addEventListener('click', function (e) {
      var zf = e.target.closest('.zfig');
      if (zf) { openZoom(zf.closest('.poster').dataset.id, +zf.dataset.zi); return; }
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
    list.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var zf = e.target.closest && e.target.closest('.zfig'); if (!zf) return;
      e.preventDefault(); openZoom(zf.closest('.poster').dataset.id, +zf.dataset.zi);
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
    function ztoggle(btnId, key) {
      document.getElementById(btnId).addEventListener('click', function () {
        if (zoomState.zi !== null) { zoomState.c[key] = !zoomState.c[key]; renderZoom(); }
        else { var st = state[zoomState.id]; st[key] = !st[key]; refresh(zoomState.id); renderZoom(); }
      });
    }
    ztoggle('zgrid', 'grid'); ztoggle('zspiral', 'spiral'); ztoggle('zmarks', 'marks');
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && zoomState.id) closeZoom(); });
    // 從網址 #id 直接跳到某件
    var h = (location.hash || '').slice(1);
    if (h && document.getElementById(h) && /^[a-z]+$/.test(h)) setTimeout(function () { document.getElementById(h).scrollIntoView(); }, 50);
  }
  boot();
})();
