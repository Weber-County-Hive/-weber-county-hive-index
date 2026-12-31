// Hive "Watch and see" box: shows the videos and graphics that belong to this page's story.
// A case page adds <div id="hive-media"></div> where the box goes, and this script after it.
(function(){
  var BASE='https://weber-county-hive.github.io/-weber-county-hive-index/';
  var GFX='https://weber-county-hive.github.io/graphics/';
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
  function tiles(st){
    var v=st.v.map(function(x){return '<a href="'+(/^https?:/.test(x[1])?esc(x[1])+'" target="_blank" rel="noopener':'https://webercountyhive.substack.com/p/'+esc(x[1]))+'" style="display:block;text-decoration:none;color:#1a1508;background:#fff;border:1px solid #ddd6c4;border-radius:8px;overflow:hidden"><span style="display:block;position:relative;width:100%;aspect-ratio:9/16;max-height:320px;background:#111"><img loading="lazy" src="'+esc(x[2])+'" alt="" style="width:100%;height:100%;object-fit:cover;display:block"><span style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:58px;height:58px;border-radius:50%;background:rgba(0,0,0,.6);color:#fff;font:700 26px/58px sans-serif;text-align:center">&#9654;</span></span><span style="display:block;padding:8px 10px;font:600 1rem/1.35 Inter,sans-serif">'+esc(x[0])+'</span></a>';}).join('');
    var g=st.g.map(function(f){var t=(window.STORY_GTITLE||{})[f]||'';return '<a href="'+GFX+esc(f)+'" target="_blank" rel="noopener" style="display:block;text-decoration:none;color:#1a1508;background:#fff;border:1px solid #ddd6c4;border-radius:8px;overflow:hidden"><img loading="lazy" src="'+GFX+esc(f)+'" alt="'+esc(t)+'" style="width:100%;aspect-ratio:4/5;object-fit:contain;display:block;background:#eee"><span style="display:block;padding:8px 10px;font:600 .95rem/1.35 Inter,sans-serif">'+esc(t.replace(/\s*\((carousel|card)[^)]*\)/i,''))+'</span></a>';}).join('');
    return '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;margin-top:12px">'+v+g+'</div>';
  }
  window.HiveMedia={tiles:tiles,find:function(u){u=u.split('#')[0].split('?')[0].replace(/\/$/,'');return (window.STORY_MEDIA||[]).filter(function(s){return s.p.some(function(p){return p===u;})&&(s.v.length||s.g.length);});},
    label:function(st){var a=[];if(st.v.length)a.push(st.v.length+(st.v.length===1?' video':' videos'));if(st.g.length)a.push(st.g.length+(st.g.length===1?' graphic':' graphics'));return a.join(' and ');}};
  function box(){
    var el=document.getElementById('hive-media'); if(!el)return;
    var hits=window.HiveMedia.find(window.__HIVE_URL||location.href); if(!hits.length)return;
    el.innerHTML=hits.map(function(st){return '<details style="margin:24px 0;background:#faf7ef;border:1px solid #ddd6c4;border-left:6px solid #d4af37;border-radius:8px;padding:14px 16px;font-family:Inter,sans-serif"><summary style="cursor:pointer;font:700 1.2rem/1.35 Inter,sans-serif;color:#1a1508">Watch and see: '+window.HiveMedia.label(st)+' on this story &mdash; tap to open</summary>'+tiles(st)+'</details>';}).join('');
  }
  if(document.getElementById('hive-media')){
    if(window.STORY_MEDIA){box();}
    else{var s=document.createElement('script');s.src=BASE+'story-media.js?v=2';s.onload=box;document.body.appendChild(s);}
  }
})();
// the line back to the exact tip on Tips We Checked, on any page a tip links to (Dec. 31, 2026)
(function () { if (window.__hiveTipLoad || !document.head) return; window.__hiveTipLoad = true; var s = document.createElement('script'); s.src = 'https://weber-county-hive.github.io/-weber-county-hive-index/tip-line.js'; document.head.appendChild(s); })();
