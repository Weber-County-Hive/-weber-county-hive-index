/* Hive footer line: one slim line just above the Hive footer on every Hive page, on both GitHub accounts.
   "Page last updated" (from the nightly site index) + "Search every Hive page" + "Browse every page, by shelf".
   Lives in the Hive library repo; each site loads it with one line, so a change here updates every page. */
(function () {
  if (window.__hiveFooter) return; window.__hiveFooter = true;
  var LIB = 'https://weber-county-hive.github.io/-weber-county-hive-index/';
  var MON = ['Jan.', 'Feb.', 'March', 'April', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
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
      '#hive-footer a{color:#f2c94c;font-weight:700}#hive-footer .hf-sep{color:#8fa0b8;margin:0 8px}';
    document.head.appendChild(st);
    var f = document.createElement('div');
    f.id = 'hive-footer';
    f.innerHTML = (dateText ? '<span>Page last updated ' + dateText + '</span><span class="hf-sep">&middot;</span>' : '') +
      '<a id="hf-search" href="' + LIB + 'index.html">Search every Hive page</a><span class="hf-sep">&middot;</span>' +
      '<a href="' + LIB + 'all-pages.html">Browse every page, by shelf</a>';
    // carry any words typed in this page's own search box over to the every-page search
    f.querySelector('#hf-search').addEventListener('click', function (e) {
      var box = document.querySelector('.hbx input[type=search], .hbx input[type=text], input[type=search]');
      var q = box && box.value && box.value.trim();
      if (q) { e.preventDefault(); location.href = LIB + 'index.html?q=' + encodeURIComponent(q); }
    });
    // sits just above the Hive footer when the page has one, so the bottom of every page stays in one piece
    var foot = document.querySelector('.hb-foot') || document.querySelector('footer');
    if (foot && foot.parentNode) foot.parentNode.insertBefore(f, foot); else document.body.appendChild(f);
  }
  function start() {
    fetch(LIB + 'data/updated.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) {
      var iso = d && d.pages && d.pages[key()], txt = '';
      if (iso) { var p = iso.split('-'); txt = MON[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0]; }
      build(txt);
    }).catch(function () { build(''); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
