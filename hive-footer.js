/* Hive footer line: one slim line at the top of the Hive footer on every Hive page, on both GitHub accounts.
   Also adds the mission line and the Send a tip / Tips we checked / See a mistake buttons to any page footer that doesn't have them yet.
   "Page last updated" (from the nightly site index) + "Search every Hive page" + "Browse every page, by shelf".
   "Follow the Hive" links are added to any page that doesn't have them yet (Dec. 22, 2026).
   Records Fund box is added to any page that doesn't already link to the fund (Dec. 24, 2026).
   New Hive look (Dec. 22, 2026): cream top bar, bee mark, navy footer, on any page that doesn't have hive-look.css of its own.
   To change the look everywhere, change hive-look.css in this repo.
   Lives in the Hive library repo; each site loads it with one line, so a change here updates every page. */
(function () {
  if (window.__hiveFooter) return; window.__hiveFooter = true;
  var LIB = 'https://weber-county-hive.github.io/-weber-county-hive-index/';
  var MON = ['Jan.', 'Feb.', 'March', 'April', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
  // the new Hive look: runs right away so the bar changes before the footer loads
  function look() {
    if (document.querySelector('link[href*="hive-look.css"]')) return;
    var bar = document.querySelector('.hb-bar'), hf = document.querySelector('.hb-foot');
    if (!bar && !hf) return;
    var c = document.createElement('style');
    c.textContent = '.hb-bar{background:#FAF6EC!important;border-bottom:3px solid #A9822F!important}.hb-bar .hb-name{color:#14213D!important}.hb-bar .hb-sub{color:#8A6A1F!important}.hb-foot{background:#14213D!important}';
    document.head.appendChild(c);
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = LIB + 'hive-look.css'; document.head.appendChild(l);
    [bar, hf].forEach(function (b) {
      if (!b) return;
      var i = b.querySelector('img'), n = b.querySelector('.hb-name'), u = b.querySelector('.hb-sub');
      if (i) { i.removeAttribute('srcset'); i.src = LIB + 'hive-bee-mark.png'; i.alt = b === bar ? 'Weber County Hive bee mark' : ''; }
      if (n) n.textContent = 'Weber County Hive';
      if (u) u.textContent = 'Utah Hive Politics';
    });
    var t = hf && hf.querySelector('.hb-tag');
    if (t) t.textContent = 'Local roots \u00b7 Statewide reporting \u00b7 Public records \u00b7 You decide';
  }
  // easier reading: no words under 14px on any page. Charts, maps and diagrams are left alone.
  var MIN = 14;
  function px(v) { var m = /^([\d.]+)(px|rem|pt)$/.exec(v || ''); return m ? m[1] * (m[2] === 'rem' ? parseFloat(getComputedStyle(document.documentElement).fontSize) : m[2] === 'pt' ? 4 / 3 : 1) : 0; }
  function inChart(sel) {
    if (/svg|text\b|tspan|leaflet|mermaid|axis|tick|chart|node|edge/i.test(sel)) return true;
    try { return [].some.call(document.querySelectorAll(sel), function (e) { return e.namespaceURI === 'http://www.w3.org/2000/svg'; }); } catch (x) { return true; }
  }
  function sizes() {
    function walk(rules) {
      [].forEach.call(rules, function (q) {
        if (q.type === 4 && /print/.test(q.media.mediaText)) return;
        if (q.cssRules && q.cssRules.length && q.type !== 1) return walk(q.cssRules);
        if (!q.style) return;
        var z = px(q.style.fontSize);
        if (z >= 5 && z < MIN && !inChart(q.selectorText || '')) q.style.setProperty('font-size', MIN + 'px', q.style.getPropertyPriority('font-size'));
      });
    }
    [].forEach.call(document.styleSheets, function (h) { if (h.__hive) return; try { walk(h.cssRules); h.__hive = true; } catch (x) {} });
    [].forEach.call(document.querySelectorAll('[style*="font"]'), function (e) {
      var z = px(e.style.fontSize);
      if (z >= 5 && z < MIN && e.namespaceURI !== 'http://www.w3.org/2000/svg') e.style.fontSize = MIN + 'px';
    });
  }
  // a table or box wider than the phone slides sideways inside its own box, so the page itself stays put
  function fit() {
    if (!document.getElementById('hive-wrap')) {
      var c = document.createElement('style'); c.id = 'hive-wrap';
      c.textContent = '@media(max-width:700px){body{overflow-wrap:break-word}p,li,dd,.rec,.clause-quote,.sources a{overflow-wrap:anywhere}.start-here-head,.card-bottom{flex-wrap:wrap;overflow-wrap:anywhere}.start-here-head *{min-width:0}img,video,iframe{max-width:100%}.candidate-cards,.docket-grid{grid-template-columns:minmax(0,1fr)!important}.card-bottom *{min-width:0;white-space:normal}.stack-layer,.tile,.stats,.tr{flex-wrap:wrap;min-width:0}.stack-layer *,.tile *,.stats *{min-width:0;white-space:normal}.tl-axis{overflow:hidden}}';
      document.head.appendChild(c);
    }
    var W = document.documentElement.clientWidth;
    if (W > 900) return;
    [].forEach.call(document.querySelectorAll('table'), function (t) {
      if (t.parentNode.className === 'hive-slide' || t.getBoundingClientRect().right <= W + 1) return;
      for (var p = t.parentElement; p && p !== document.body; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowX)) return;
      var d = document.createElement('div'); d.className = 'hive-slide'; d.style.cssText = 'overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%';
      t.parentNode.insertBefore(d, t); d.appendChild(t);
    });
  }
  // bar, footer and call-number box: any words too close to their background color turn cream (links gold) or navy
  function readable() {
    function lum(c) { var m = (c.match(/[\d.]+/g) || [0, 0, 0]).map(Number); function f(x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); } return { l: 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]), a: m.length > 3 ? m[3] : 1 }; }
    [].forEach.call(document.querySelectorAll('.hb-bar *,.hb-foot *,.hbx-slim,.hbx-slim *,.hbx-shelfwrap *,.topbar *,body>footer,body>footer *'), function (e) {
      if (![].some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); })) return;
      var b = null, p = e, g, t = lum(getComputedStyle(e).color);
      for (; p; p = p.parentElement) { g = getComputedStyle(p); if (g.backgroundImage !== 'none') return; b = lum(g.backgroundColor); if (b.a > 0.9) break; b = null; }
      if (!b) return;
      if ((Math.max(b.l, t.l) + 0.05) / (Math.min(b.l, t.l) + 0.05) >= 4.5) return;
      e.style.setProperty('color', b.l < 0.2 ? (e.closest('a') ? '#F2C94C' : '#F5F1E6') : '#14213D', 'important');
    });
  }
  // diagrams: when a flowchart shrinks until its words can't be read, show it at a readable size in a box that slides sideways
  function charts() {
    [].forEach.call(document.querySelectorAll('.mermaid svg'), function (g) {
      if (g.getAttribute('data-hive')) return;
      var v = g.viewBox && g.viewBox.baseVal, w = g.getBoundingClientRect().width;
      if (!v || !v.width || !w) return;
      if (16 * w / v.width >= 12.5) return;
      g.setAttribute('data-hive', '1');
      var m = g.closest('.mermaid'), want = Math.round(v.width * 15 / 16);
      g.style.setProperty('max-width', 'none', 'important'); g.style.setProperty('width', want + 'px', 'important'); g.style.setProperty('height', 'auto', 'important'); g.style.setProperty('display', 'block'); g.style.setProperty('margin', '0');
      m.style.setProperty('overflow-x', 'auto', 'important'); m.style.setProperty('display', 'block', 'important'); m.style.setProperty('max-width', '100%', 'important'); m.style.setProperty('min-width', '0', 'important'); m.style.setProperty('width', 'auto', 'important'); m.style.setProperty('text-align', 'left'); m.style.webkitOverflowScrolling = 'touch';
      m.setAttribute('tabindex', '0');
      var n = document.createElement('p'); n.className = 'hive-slide-note';
      n.style.cssText = 'font:700 16px/1.4 Arial,sans-serif;margin:0 0 8px;text-align:left';
      n.textContent = 'Slide the chart sideways to see all of it \u2192';
      m.parentNode.insertBefore(n, m);
    });
  }
  look(); sizes();
  function key() {
    var host = location.hostname.toLowerCase(), parts = location.pathname.split('/').filter(Boolean);
    if (!parts.length) return '';
    var repo = decodeURIComponent(parts[0]), page = decodeURIComponent(parts.slice(1).join('/')) || 'index.html';
    if (!/\.html?$/i.test(page)) page = page.replace(/\/?$/, '/index.html').replace(/^\//, '');
    return host.indexOf('webercountyhive-coder') === 0 ? 'webercountyhive-coder/' + repo + '/' + page : repo + '/' + page;
  }
  function build(dateText) {
    if (document.getElementById('hive-footer')) return;
    var st = document.createElement('style');
    st.textContent = '#hive-footer{background:#14213d;color:#f5f1e6;padding:16px 18px;font:600 1.05rem/1.6 Inter,Arial,sans-serif;text-align:center;border-top:1px solid #2c3e5c}' +
      '#hive-footer a{color:#f2c94c;font-weight:700}#hive-footer .hf-sep{color:#8fa0b8;margin:0 8px}' +
      '#hive-footer.hf-in{background:transparent;border-top:0;border-bottom:1px solid rgba(217,180,90,.35);margin:-26px 0 22px}' +
      '#hive-follow{text-align:center;color:#f5f1e6;font:18px/1.9 Georgia,serif;max-width:860px;margin:16px auto 4px;padding:0 18px}#hive-follow b{color:#D9B45A}#hive-follow a{color:#fff;text-decoration:underline;text-decoration-color:#D9B45A;text-underline-offset:3px;padding:4px 0}#hive-follow.hw-out{background:#14213d;max-width:none;margin:0;padding:14px 18px}' +
      '#hive-tips{text-align:center;padding:6px 18px 4px;font-family:Georgia,serif}' +
      '#hive-tips .ht-line{color:#f5f1e6;font-size:17px;line-height:1.55;max-width:760px;margin:16px auto 0}' +
      '#hive-tips .ht-btns{margin:16px 0 6px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap}' +
      '#hive-tips .ht-btn{display:inline-block;border:2px solid #D9B45A;background:#D9B45A;color:#14213D;font:700 17px Georgia,serif;padding:11px 20px;border-radius:6px;text-decoration:none}' +
      '#hive-tips .ht-btn2{background:transparent;color:#D9B45A}' +
      '#hive-tips .ht-small{font-size:16px;color:#D8D3C4;margin:8px 0 0}';
    document.head.appendChild(st);
    var f = document.createElement('div');
    f.id = 'hive-footer';
    f.innerHTML = (dateText ? '<span>Page last updated ' + dateText + '</span><span class="hf-sep">&middot;</span>' : '') +
      '<a id="hf-search" href="' + LIB + 'index.html">Search every Hive page</a><span class="hf-sep">&middot;</span>' +
      '<a href="' + LIB + 'all-pages.html">Browse every page, by shelf</a><span class="hf-sep">&middot;</span>' +
      '<a href="' + LIB + 'encyclopedia.html">Look up a name in the Encyclopedia</a>';
    // carry any words typed in this page's own search box over to the every-page search
    f.querySelector('#hf-search').addEventListener('click', function (e) {
      var box = document.querySelector('.hbx input[type=search], .hbx input[type=text], input[type=search]');
      var q = box && box.value && box.value.trim();
      if (q) { e.preventDefault(); location.href = LIB + 'index.html?q=' + encodeURIComponent(q); }
    });
    // one footer: the line sits inside the top of the Hive footer when the page has one
    var hb = document.querySelector('.hb-foot');
    var foot = hb || document.querySelector('footer');
    if (hb) { f.className = 'hf-in'; hb.insertBefore(f, hb.firstChild); }
    else if (foot && foot.parentNode) foot.parentNode.insertBefore(f, foot);
    else document.body.appendChild(f);
    // the Follow line: add it only where the page doesn't already have one
    if (!document.querySelector('.hb-follow')) {
      var fw = document.createElement('p');
      fw.id = 'hive-follow';
      fw.innerHTML = '<b>Follow the Hive:</b> ' + [
        ['https://webercountyhive.substack.com/subscribe', 'Subscribe free on Substack'],
        ['https://www.youtube.com/@uthive', 'YouTube @uthive'],
        ['https://www.instagram.com/uthivepolitics/', 'Instagram @uthivepolitics'],
        ['https://www.facebook.com/1143312335530461', 'Facebook: Weber County Hive'],
        ['https://www.tiktok.com/@uthivepolitics', 'TikTok @uthivepolitics'],
        ['https://bsky.app/profile/webercountyhive.bsky.social', 'Bluesky']
      ].map(function (x) { return '<a href="' + x[0] + '">' + x[1] + '</a>'; }).join(' &middot; ');
      var tips = hb && hb.querySelector('.hb-tips');
      if (tips) tips.parentNode.insertBefore(fw, tips);
      else if (hb) hb.appendChild(fw);
      else { fw.className = 'hw-out'; f.parentNode.insertBefore(fw, f.nextSibling); }
    }
    // Records Fund box (Dec. 24, 2026): on every page, unless the page already links to the fund
    if (!document.querySelector('a[href*="buy.stripe.com/bJecN6evZ5n25W2aqJfQI00"], a[href*="hive-records-fund"], a[href*="tinyurl.com/WCHfund"]')) {
      var rf = document.createElement('div');
      rf.id = 'hive-fund';
      var rc = document.createElement('style');
      rc.textContent = '#hive-fund{background:#FAF6EC;color:#14213D;border:2px solid #A9822F;border-radius:8px;max-width:900px;margin:24px auto;padding:16px 20px;font:20px/1.5 Georgia,serif;text-align:center}#hive-fund b{font-size:22px}#hive-fund .rf-btn{display:inline-block;background:#14213D;color:#fff;font-weight:700;padding:10px 20px;border-radius:6px;text-decoration:none;margin:10px 8px 0}#hive-fund .rf-btn2{background:#fff;color:#14213D;border:2px solid #14213D}@media(max-width:940px){#hive-fund{margin:24px 16px}}';
      document.head.appendChild(rc);
      rf.innerHTML = '<b>Help pay for public records.</b> Records requests, fees and data cost money. The Hive Records Fund pays for them, and every record we get is posted for you to read.<br>' +
        '<a class="rf-btn" href="https://buy.stripe.com/bJecN6evZ5n25W2aqJfQI00">Give to the Records Fund</a>' +
        '<a class="rf-btn rf-btn2" href="https://weber-county-hive.github.io/Transparency/hive-records-fund.html">What the fund pays for</a>';
      if (hb) hb.insertBefore(rf, hb.firstChild.nextSibling); else f.parentNode.insertBefore(rf, f);
    }
    // fold-out list of this page's people and groups, from the Encyclopedia; the list loads only when a reader opens it
    (function () {
      var d = document.createElement('details'); d.id = 'hive-names';
      var c = document.createElement('style');
      c.textContent = '#hive-names{background:#FAF6EC;color:#14213D;border:2px solid #A9822F;border-radius:8px;max-width:900px;margin:28px auto;font:18px/1.5 Georgia,serif;text-align:left}#hive-names summary{cursor:pointer;font-weight:700;font-size:20px;padding:14px 18px}#hive-names ul{list-style:none;margin:0;padding:0 18px 16px;columns:2 300px;column-gap:28px}#hive-names li{break-inside:avoid;padding:7px 0;border-top:1px solid #e4d9bd}#hive-names a{color:#14213D;font-weight:700}#hive-names p{margin:0;padding:0 18px 16px}@media(max-width:940px){#hive-names{margin:28px 16px}}';
      document.head.appendChild(c);
      d.innerHTML = '<summary>People and groups on this page (tap to open)</summary><p>Loading\u2026</p>';
      d.addEventListener('toggle', function () {
        if (!d.open || d.getAttribute('data-on')) return; d.setAttribute('data-on', '1');
        var s = document.createElement('script'); s.src = LIB + 'encyclopedia-names.js';
        s.onload = function () {
          var me = decodeURIComponent(location.href.split(/[?#]/)[0]).toLowerCase().replace(/index\.html$/, ''), at = {};
          ENC_PAGES.forEach(function (p, i) { if (decodeURIComponent(p[1].split(/[?#]/)[0]).toLowerCase().replace(/index\.html$/, '') === me) at[i] = 1; });
          var L = ENC_NAMES.filter(function (n) { return n.p.some(function (i) { return at[i]; }); }).sort(function (a, b) { return a.n < b.n ? -1 : 1; });
          var p = d.querySelector('p');
          if (!L.length) { p.innerHTML = 'No cards point to this page yet. <a href="' + LIB + 'encyclopedia.html">Search the Encyclopedia</a>'; return; }
          var u = document.createElement('ul');
          u.innerHTML = L.map(function (n) { return '<li><a href="' + LIB + 'encyclopedia.html#' + n.i + '">' + n.n + '</a></li>'; }).join('');
          d.replaceChild(u, p);
        };
        document.head.appendChild(s);
      });
      var stop = document.querySelector('.hbx-shelfwrap') || hb || f; while (stop.parentNode && stop.parentNode !== document.body) stop = stop.parentNode;
      document.body.insertBefore(d, stop);
    })();
    // same tip buttons on every page: add them only where the page doesn't already have them
    if (!document.querySelector('.hb-tips')) {
      var T = LIB + 'tips.html';
      var box = document.createElement('div');
      box.id = 'hive-tips';
      box.innerHTML = (document.querySelector('.hb-line') ? '' : '<p class="ht-line">The Weber County Hive and Utah Hive Politics: the people\'s publication. We investigate what\'s best for the public as a whole, not for any party or special interest group. We report public records. You decide.</p>') +
        '<p class="ht-btns"><a class="ht-btn" href="' + T + '#send">Send a tip</a><a class="ht-btn ht-btn2" href="' + T + '">Tips we checked</a><a class="ht-btn ht-btn2" href="' + T + '#send">See a mistake? Tell us</a></p>' +
        '<p class="ht-small">We never name tipsters. When we correct a page, the fix and its date are shown on the page.</p>';
      if (hb) hb.appendChild(box); else f.parentNode.insertBefore(box, f.nextSibling);
    }
  }
  function start() {
    look(); sizes(); fit();
    window.addEventListener('load', function () { sizes(); fit(); readable(); setTimeout(readable, 800); [300, 1200, 3000, 6000].forEach(function (t) { setTimeout(charts, t); }); document.addEventListener('toggle', function () { setTimeout(charts, 300); }, true); });
    fetch(LIB + 'data/updated.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) {
      var iso = d && d.pages && d.pages[key()], txt = '';
      if (iso) { var p = iso.split('-'); txt = MON[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0]; }
      build(txt);
    }).catch(function () { build(''); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
// the line back to the exact tip on Tips We Checked, on any page a tip links to (Dec. 31, 2026)
(function () { if (window.__hiveTipLoad || !document.head) return; window.__hiveTipLoad = true; var s = document.createElement('script'); s.src = 'https://weber-county-hive.github.io/-weber-county-hive-index/tip-line.js'; document.head.appendChild(s); })();
