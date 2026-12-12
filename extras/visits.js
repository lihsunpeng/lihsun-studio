/* 瀏覽人數碼錶 Visitor Counter — Abacus (free, no key) + api.country.is / geojs */
(function () {
  var API = 'https://abacus.jasoncameron.dev';
  var qs = new URLSearchParams(location.search);
  var NS = /^[a-z0-9-]{3,40}$/.test(qs.get('vc_ns') || '') ? qs.get('vc_ns') : 'lihsunpeng-studio';
  var SKEY = 'vc_done_' + NS;
  var box = document.getElementById('visits');
  if (!box) return;

  function isoWeek() { // ISO week in Taipei time (UTC+8), Monday start
    var t = new Date(Date.now() + 8 * 3600e3);
    var d = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()));
    var day = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() + 4 - day);
    var y = d.getUTCFullYear(), ys = new Date(Date.UTC(y, 0, 1));
    var w = Math.ceil(((d - ys) / 864e5 + 1) / 7);
    return y + '-W' + (w < 10 ? '0' : '') + w;
  }
  var WK = 'wk-' + isoWeek();
  // Abacus allows ~30 requests / 10 s per visitor: run at most 3 at a time, back off on 429
  var active = 0, queue = [];
  function pump() { while (active < 3 && queue.length) { var t = queue.shift(); active++; t().then(done, done); } }
  function done() { active--; pump(); }
  function j(url, opt, tries) {
    tries = tries || 0;
    return new Promise(function (res, rej) {
      queue.push(function () {
        return fetch(url, Object.assign({ cache: 'no-store' }, opt || {})).then(function (r) {
          if (r.status === 404) return res({ value: 0 });
          if (r.status === 429 && tries < 4) return setTimeout(function () { j(url, opt, tries + 1).then(res, rej); }, 2500 * (tries + 1));
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json().then(res);
        }).catch(rej);
      });
      pump();
    });
  }
  var LKEY = 'vc_slots_' + NS; // country slots never change once written: cache them
  var slotCache = {}; try { slotCache = JSON.parse(localStorage.getItem(LKEY) || '{}') || {}; } catch (e) {}
  function hit(k) { return j(API + '/hit/' + NS + '/' + k).then(function (d) { return +d.value || 0; }); }
  function get(k) { return j(API + '/get/' + NS + '/' + k).then(function (d) { return +d.value || 0; }); }
  function enc(cc) { return cc.charCodeAt(0) * 100 + cc.charCodeAt(1); }
  function dec(n) { n = +n; var a = Math.floor(n / 100), b = n % 100; return (a >= 65 && a <= 90 && b >= 65 && b <= 90) ? String.fromCharCode(a, b) : null; }
  function geo() {
    return fetch('https://api.country.is/').then(function (r) { return r.json(); }).then(function (d) { return d.country; })
      .catch(function () { return fetch('https://get.geojs.io/v1/ip/country.json').then(function (r) { return r.json(); }).then(function (d) { return d.country; }); })
      .then(function (c) { c = String(c || '').toUpperCase(); return /^[A-Z]{2}$/.test(c) ? c : null; })
      .catch(function () { return null; });
  }
  function register(cc) { // first visitor from a country adds it to the public country list
    return hit('creg').then(function (n) {
      return j(API + '/create/' + NS + '/cs-' + n).then(function (d) {
        if (!d.admin_key) return;
        return fetch(API + '/set/' + NS + '/cs-' + n + '?value=' + enc(cc), { method: 'POST', headers: { Authorization: 'Bearer ' + d.admin_key } });
      });
    }).catch(function () {});
  }

  var zhN, enN;
  try { zhN = new Intl.DisplayNames(['zh-Hant-TW'], { type: 'region' }); enN = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) {}
  function flagEmoji(cc) { return String.fromCodePoint(127397 + cc.charCodeAt(0), 127397 + cc.charCodeAt(1)); }
  function fmt(n) { return Number(n).toLocaleString('en-US'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var $ = function (s) { return box.querySelector(s); };
  function render(total, week, list) {
    $('#vc-total').textContent = fmt(total);
    $('#vc-week').textContent = fmt(week);
    $('#vc-ncty').textContent = fmt(list.length);
    var ul = $('#vc-list');
    ul.innerHTML = list.map(function (c, i) {
      var zh = zhN ? zhN.of(c.cc) : c.cc, en = enN ? enN.of(c.cc) : c.cc;
      return '<li' + (i >= 6 ? ' class="vc-more"' : '') + '><img src="https://flagcdn.com/w40/' + c.cc.toLowerCase() + '.png" width="28" height="20" alt="' + esc(flagEmoji(c.cc)) + '" loading="lazy" onerror="this.replaceWith(document.createTextNode(this.alt))">'
        + '<span class="vc-cn"><b>' + esc(zh) + '</b><small lang="en">' + esc(en) + '</small></span><span class="vc-cnt">' + fmt(c.n) + '</span></li>';
    }).join('');
    var btn = $('#vc-toggle');
    btn.hidden = list.length <= 6;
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

  var CKEY = 'vc_view_' + NS, cached = null;
  try { cached = JSON.parse(sessionStorage.getItem(CKEY) || 'null'); } catch (e) {}
  if (cached && Date.now() - cached.t < 120000) { render(cached.total, cached.week, cached.list); return; }
  var counted = false; try { counted = sessionStorage.getItem(SKEY) === '1'; } catch (e) {}
  var step = counted ? Promise.resolve(null) : geo().then(function (cc) {
    var hits = [hit('total'), hit(WK)];
    if (cc) hits.push(hit('c-' + cc).then(function (n) { if (n === 1) return register(cc); }));
    return Promise.all(hits).then(function () { try { sessionStorage.setItem(SKEY, '1'); } catch (e) {} return cc; });
  });
  step.then(function (mine) {
    return Promise.all([get('total'), get(WK), get('creg')]).then(function (v) {
      var n = Math.min(v[2], 300), slots = [];
      for (var i = 1; i <= n; i++) (function (i) {
        slots.push(slotCache[i] ? Promise.resolve(slotCache[i]) : get('cs-' + i).then(function (c) { if (dec(c)) { slotCache[i] = c; try { localStorage.setItem(LKEY, JSON.stringify(slotCache)); } catch (e) {} } return c; }).catch(function () { return 0; }));
      })(i);
      return Promise.all(slots).then(function (codes) {
        var seen = {}, ccs = [];
        codes.map(dec).concat(mine ? [mine] : []).forEach(function (c) { if (c && !seen[c]) { seen[c] = 1; ccs.push(c); } });
        return Promise.all(ccs.map(function (c) { return get('c-' + c).catch(function () { return 0; }); })).then(function (ns) {
          var list = ccs.map(function (c, i) { return { cc: c, n: ns[i] }; }).filter(function (x) { return x.n > 0; })
            .sort(function (a, b) { return b.n - a.n; });
          render(v[0], v[1], list);
          try { sessionStorage.setItem(CKEY, JSON.stringify({ t: Date.now(), total: v[0], week: v[1], list: list })); } catch (e) {}
        });
      });
    });
  }).catch(fail);
})();
