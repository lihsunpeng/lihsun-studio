/* 瀏覽人數碼錶 Visitor Counter v2 — Abacus (free, no key) + multi-source geo
   修正 (2026-12-22):
   - 聖誕頁與子頁也能計數 (count-only, 無碼錶區塊時只計不顯示)
   - 國家不限數量, 新國家自動登記; 登記失敗下次造訪自動補登記 (self-heal)
   - 定位四來源備援; 全部失敗計入「未知」使分國加總 = 累積總數
   - 移除 2 分鐘畫面快取, 每次載入即時讀取 */
(function () {
  var API = 'https://abacus.jasoncameron.dev';
  var qs = new URLSearchParams(location.search);
  var NS = /^[a-z0-9-]{3,40}$/.test(qs.get('vc_ns') || '') ? qs.get('vc_ns') : 'lihsunpeng-studio';
  var SKEY = 'vc_done_' + NS;
  var box = document.getElementById('visits');

  function isoWeek() {
    var t = new Date(Date.now() + 8 * 3600e3);
    var d = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()));
    var day = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() + 4 - day);
    var y = d.getUTCFullYear(), ys = new Date(Date.UTC(y, 0, 1));
    var w = Math.ceil(((d - ys) / 864e5 + 1) / 7);
    return y + '-W' + (w < 10 ? '0' : '') + w;
  }
  var WK = 'wk-' + isoWeek();

  var active = 0, queue = [];
  function pump() { while (active < 3 && queue.length) { var t = queue.shift(); active++; t().then(done, done); } }
  function done() { active--; pump(); }
  function j(url, opt, tries) {
    tries = tries || 0;
    return new Promise(function (res, rej) {
      queue.push(function () {
        return fetch(url, Object.assign({ cache: 'no-store' }, opt || {})).then(function (r) {
          if (r.status === 404) return res({ value: 0 });
          if ((r.status === 429 || r.status >= 500) && tries < 4)
            return setTimeout(function () { j(url, opt, tries + 1).then(res, rej); }, 2000 * (tries + 1));
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json().then(res);
        }).catch(function (e) {
          if (tries < 3) return setTimeout(function () { j(url, opt, tries + 1).then(res, rej); }, 1500 * (tries + 1));
          rej(e);
        });
      });
      pump();
    });
  }
  var LKEY = 'vc_slots_' + NS;
  var slotCache = {}; try { slotCache = JSON.parse(localStorage.getItem(LKEY) || '{}') || {}; } catch (e) {}
  function hit(k) { return j(API + '/hit/' + NS + '/' + k).then(function (d) { return +d.value || 0; }); }
  function get(k) { return j(API + '/get/' + NS + '/' + k).then(function (d) { return +d.value || 0; }); }
  function enc(cc) { return cc.charCodeAt(0) * 100 + cc.charCodeAt(1); }
  function dec(n) { n = +n; var a = Math.floor(n / 100), b = n % 100; return (a >= 65 && a <= 90 && b >= 65 && b <= 90) ? String.fromCharCode(a, b) : null; }

  function geoOne(url, pick) {
    var ctl = ('AbortController' in window) ? new AbortController() : null;
    var timer = ctl && setTimeout(function () { ctl.abort(); }, 4500);
    return fetch(url, ctl ? { signal: ctl.signal, cache: 'no-store' } : { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) {
        var c = String(pick(d) || '').toUpperCase();
        if (!/^[A-Z]{2}$/.test(c) || c === 'XX') throw 0;
        return c;
      }).then(function (c) { clearTimeout(timer); return c; },
              function (e) { clearTimeout(timer); throw e; });
  }
  function geo() { // 四來源同時問, 先成功者勝; 全失敗回 XX (未知), 不編造
    var srcs = [
      geoOne('https://api.country.is/', function (d) { return d.country; }),
      geoOne('https://get.geojs.io/v1/ip/country.json', function (d) { return d.country; }),
      geoOne('https://ipapi.co/json/', function (d) { return d.country_code; }),
      geoOne('https://ipwho.is/', function (d) { return d.success === false ? '' : d.country_code; })
    ];
    return new Promise(function (res) {
      var left = srcs.length, settled = false;
      srcs.forEach(function (p) {
        p.then(function (c) { if (!settled) { settled = true; res(c); } },
               function () { if (--left === 0 && !settled) res('XX'); });
      });
    });
  }

  function readRegistry() {
    return get('creg').then(function (n) {
      n = Math.min(n, 300); var slots = [];
      for (var i = 1; i <= n; i++) (function (i) {
        slots.push(slotCache[i] ? Promise.resolve(slotCache[i]) : get('cs-' + i).then(function (c) {
          if (dec(c)) { slotCache[i] = c; try { localStorage.setItem(LKEY, JSON.stringify(slotCache)); } catch (e) {} }
          return c;
        }).catch(function () { return 0; }));
      })(i);
      return Promise.all(slots).then(function (codes) {
        var seen = {}, ccs = [];
        codes.map(dec).forEach(function (c) { if (c && !seen[c]) { seen[c] = 1; ccs.push(c); } });
        return ccs;
      });
    });
  }
  function register(cc) {
    return hit('creg').then(function (n) {
      return j(API + '/create/' + NS + '/cs-' + n).then(function (d) {
        if (!d.admin_key) return;
        var tries = 0;
        function setSlot() { // 登記寫入失敗重試, 避免新國家有計數卻不在名單
          return fetch(API + '/set/' + NS + '/cs-' + n + '?value=' + enc(cc),
            { method: 'POST', headers: { Authorization: 'Bearer ' + d.admin_key } })
            .then(function (r) { if (!r.ok) throw 0; return get('cs-' + n); })
            .then(function (v) { if (v !== enc(cc)) throw 0; })
            .catch(function (e) {
              if (++tries < 4) return new Promise(function (res) { setTimeout(res, 1500 * tries); }).then(setSlot);
              throw e;
            });
        }
        return setSlot();
      }).then(function () {
        slotCache[n] = enc(cc);
        try { localStorage.setItem(LKEY, JSON.stringify(slotCache)); } catch (e) {}
      });
    }).catch(function () {});
  }

  var counted = false; try { counted = sessionStorage.getItem(SKEY) === '1'; } catch (e) {}
  var mineP = counted ? Promise.resolve(null) : geo().then(function (cc) {
    return hit('total').then(function () { return hit(WK); }).then(function () {
      return hit('c-' + cc);
    }).then(function () {
      try { sessionStorage.setItem(SKEY, '1'); } catch (e) {}
      return readRegistry().then(function (ccs) { // self-heal: 不在名單就補登記
        if (ccs.indexOf(cc) < 0) return register(cc).then(function () { return cc; });
        return cc;
      });
    });
  });

  if (!box) { mineP.catch(function () {}); return; } // count-only 子頁

  var zhN, enN;
  try { zhN = new Intl.DisplayNames(['zh-Hant-TW'], { type: 'region' }); enN = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) {}
  var OVERRIDE = { XX: ['未知', 'Unknown'], TW: ['台灣', 'Taiwan'] };
  function names(cc) {
    if (OVERRIDE[cc]) return OVERRIDE[cc];
    try { return [zhN.of(cc), enN.of(cc)]; } catch (e) { return [cc, cc]; }
  }
  function fmt(n) { return Number(n).toLocaleString('en-US'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var $ = function (s) { return box.querySelector(s); };

  function render(total, week, list) {
    var sum = list.reduce(function (a, c) { return a + c.n; }, 0);
    var residual = total - sum; // 歷史定位失敗等未歸國次數, 併入未知, 加總一致
    if (residual > 0) {
      var xx = list.filter(function (c) { return c.cc === 'XX'; })[0];
      if (xx) xx.n += residual; else list.push({ cc: 'XX', n: residual });
      list.sort(function (a, b) { return b.n - a.n; });
    }
    var known = list.filter(function (c) { return c.cc !== 'XX'; }).length;
    $('#vc-total').textContent = fmt(total);
    $('#vc-week').textContent = fmt(week);
    $('#vc-ncty').textContent = fmt(known);
    $('#vc-list').innerHTML = list.map(function (c, i) {
      var nm = names(c.cc);
      var flagEmoji = c.cc === 'XX' ? '' : String.fromCodePoint.apply(null, c.cc.split('').map(function (ch) { return 0x1F1E6 + ch.charCodeAt(0) - 65; }));
      var flag = c.cc === 'XX' ? '<span class="vc-flag-x" aria-hidden="true">?</span>'
        : '<span class="vc-flag-emoji" aria-hidden="true" title="' + c.cc + '">' + flagEmoji + '</span>';
      return '<li' + (i >= 6 ? ' class="vc-more"' : '') + '>' + flag
        + '<span class="vc-cn"><b>' + esc(nm[0]) + '</b><small lang="en">' + esc(nm[1]) + '</small></span>'
        + '<span class="vc-cnt">' + fmt(c.n) + '</span></li>';
    }).join('');
    $('#vc-toggle').hidden = list.length <= 6;
    box.classList.remove('vc-loading');
  }
  function fail() {
    box.classList.remove('vc-loading'); box.classList.add('vc-error');
    ['#vc-total', '#vc-week', '#vc-ncty'].forEach(function (s) { $(s).textContent = '—'; });
    $('#vc-list').innerHTML = '<li class="vc-msg">統計服務暫時連不上，稍後再試。<small lang="en">Stats service unavailable — please try later.</small></li>';
  }
  $('#vc-toggle').addEventListener('click', function () {
    var open = box.classList.toggle('vc-open');
    this.innerHTML = open ? '收合 <span lang="en">Show less</span>' : '看全部國家 <span lang="en">Show all</span>';
    this.setAttribute('aria-expanded', open);
  });

  mineP.then(function (mine) {
    return Promise.all([get('total'), get(WK), readRegistry()]).then(function (v) {
      var ccs = v[2].slice();
      if (mine && ccs.indexOf(mine) < 0) ccs.push(mine);
      return Promise.all(ccs.map(function (c) { return get('c-' + c).catch(function () { return 0; }); }))
        .then(function (ns) {
          var list = ccs.map(function (c, i) { return { cc: c, n: ns[i] }; })
            .filter(function (x) { return x.n > 0; })
            .sort(function (a, b) { return b.n - a.n; });
          render(v[0], v[1], list);
        });
    });
  }).catch(fail);
})();
