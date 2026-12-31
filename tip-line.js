/* Hive tip line: on any case page that a tip in tips-data.js links to, adds a line back to that exact tip.
   Nothing to edit per page: add the tip to tips-data.js with its link, and the line shows up here by itself.
   "start": true on a tip means the page was built because of that tip. No tipster is ever named. Dec. 31, 2026. */
(function(){
  if(window.__hiveTipLine)return; window.__hiveTipLine=true;
  var LIB='https://weber-county-hive.github.io/-weber-county-hive-index/';
  function norm(u){return u.split('#')[0].split('?')[0].replace(/-plain\.html$/,'.html').toLowerCase();}
  function strip(s){var d=document.createElement('div');d.innerHTML=s;return d.textContent;}
  function draw(){
    var D=window.HIVE_TIP_LIST; if(!D||document.getElementById('hive-tip-line'))return;
    var me=norm(window.__HIVE_URL||location.href), hits=D.tips.filter(function(t){return t.link&&norm(t.link)===me;});
    if(!hits.length)return;
    var row=function(t){return '<a href="'+LIB+'tips.html#tip-'+t.id+'" style="color:#1D4ED8;text-decoration:underline">'+strip(t.claim).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</a> <span style="color:#3E4C66">('+t.badge+')</span>';};
    var st=hits.filter(function(t){return t.start;}), h;
    if(hits.length===1)h='<b>'+(st.length?'This page started with a tip.':'A tip we checked for this page.')+'</b> '+row(hits[0]);
    else h='<details><summary style="cursor:pointer;font-weight:700">'+hits.length+' tips we checked for this page (tap to open)</summary><ul style="margin:10px 0 0 22px;padding:0">'+hits.map(function(t){return '<li style="margin:6px 0">'+row(t)+'</li>';}).join('')+'</ul></details>';
    var b=document.createElement('aside'); b.id='hive-tip-line'; b.setAttribute('aria-label','Tips behind this page');
    b.style.cssText='box-sizing:border-box;max-width:880px;width:calc(100% - 32px);margin:20px auto;padding:14px 18px;background:#FAF6EC;border:1px solid #DDD6C4;border-left:6px solid #A9822F;color:#14213D;font-size:18px;line-height:1.5;text-align:left';
    b.innerHTML=h;
    var hd=[].slice.call(document.querySelectorAll('header')).filter(function(x){return !x.classList.contains('hb-bar')&&x.querySelector('h1');})[0], h1=document.querySelector('h1');
    var up=h1; while(!hd&&up&&up.parentNode&&up.parentNode!==document.body&&!/^(MAIN|ARTICLE)$/.test(up.parentNode.tagName)&&up.parentNode.offsetHeight<1600)up=up.parentNode;
    var at=hd||up;
    if(at)at.parentNode.insertBefore(b,at.nextSibling);
    else{var f=document.querySelector('.hb-foot'); if(f)f.parentNode.insertBefore(b,f); else document.body.appendChild(b);}
  }
  function go(){
    if(window.HIVE_TIP_LIST)return draw();
    var s=document.createElement('script'); s.src=LIB+'tips-data.js'; s.onload=draw; document.head.appendChild(s);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go); else go();
})();
