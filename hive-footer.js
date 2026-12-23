/* Hive footer line: one slim line at the top of the Hive footer on every Hive page, on both GitHub accounts.
   Also adds the mission line and the Send a tip / Tips we checked / See a mistake buttons to any page footer that doesn't have them yet.
   "Page last updated" (from the nightly site index) + "Search every Hive page" + "Browse every page, by shelf".
   "Follow the Hive" links are added to any page that doesn't have them yet (Dec. 22, 2026).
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
      '#hive-footer a{color:#f2c94c;font-weight:700}#hive-footer .hf-sep{color:#8fa0b8;margin:0 8px}' +
      '#hive-footer.hf-in{background:transparent;border-top:0;border-bottom:1px solid rgba(217,180,90,.35);margin:-26px -20px 22px}' +
      '#hive-follow{text-align:center;color:#f5f1e6;font:18px/1.9 Georgia,serif;max-width:860px;margin:16px auto 4px;padding:0 18px}#hive-follow b{color:#D9B45A}#hive-follow a{color:#fff;text-decoration:underline;text-decoration-color:#D9B45A;text-underline-offset:3px;padding:4px 0}#hive-follow.hw-out{background:#14213d;max-width:none;margin:0;padding:14px 18px}' +
      '#hive-tips{text-align:center;padding:6px 18px 4px;font-family:Georgia,serif}' +
      '#hive-tips .ht-line{color:#f5f1e6;font-size:17px;line-height:1.55;max-width:760px;margin:16px auto 0}' +
      '#hive-tips .ht-btns{margin:16px 0 6px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap}' +
      '#hive-tips .ht-btn{display:inline-block;border:2px solid #D9B45A;background:#D9B45A;color:#14213D;font:700 17px Georgia,serif;padding:11px 20px;border-radius:6px;text-decoration:none}' +
      '#hive-tips .ht-btn2{background:transparent;color:#D9B45A}' +
      '#hive-tips .ht-small{font-size:14px;color:#c9b98f;margin:8px 0 0}';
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
        ['https://www.youtube.com/@WeberCountyHive', 'YouTube @WeberCountyHive'],
        ['https://www.instagram.com/uthivepolitics/', 'Instagram @uthivepolitics'],
        ['https://www.facebook.com/1143312335530461', 'Facebook: Weber County Hive'],
        ['https://www.tiktok.com/@webercountyhive', 'TikTok @webercountyhive'],
        ['https://bsky.app/profile/webercountyhive.bsky.social', 'Bluesky']
      ].map(function (x) { return '<a href="' + x[0] + '">' + x[1] + '</a>'; }).join(' &middot; ');
      var tips = hb && hb.querySelector('.hb-tips');
      if (tips) tips.parentNode.insertBefore(fw, tips);
      else if (hb) hb.appendChild(fw);
      else { fw.className = 'hw-out'; f.parentNode.insertBefore(fw, f.nextSibling); }
    }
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
    fetch(LIB + 'data/updated.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) {
      var iso = d && d.pages && d.pages[key()], txt = '';
      if (iso) { var p = iso.split('-'); txt = MON[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0]; }
      build(txt);
    }).catch(function () { build(''); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
