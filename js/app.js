
// Generated from src/. Edit modules, then run build.py.
var byId = {}; MOVIES.forEach(function(m){ byId[m.id]=m; });
/* Foreign films keep their original English title — never transliterated into Arabic.
   Arabic/Egyptian films lead with their Arabic title. */
function displayTitle(m){ return m.cat === 'foreign' ? m.title : m.ar; }
function titleCls(m, arCls, enCls){ return m.cat === 'foreign' ? enCls : arCls; }
function durAr(min){
  var h = Math.floor(min/60), mm = min % 60, hs = '', ms = '';
  if(h === 1) hs = 'ساعة'; else if(h === 2) hs = 'ساعتان'; else if(h > 2) hs = h + ' ساعات';
  if(mm === 1) ms = 'دقيقة'; else if(mm === 2) ms = 'دقيقتان'; else if(mm >= 3 && mm <= 10) ms = mm + ' دقائق'; else if(mm > 10) ms = mm + ' دقيقة';
  return [hs, ms].filter(Boolean).join(' و');
}
function durShort(min){
  var h = Math.floor(min/60), mm = min % 60;
  return h + 'h ' + ('0'+mm).slice(-2) + 'm';
}

var MYLIST_KEY = 'shashati-mylist-v1';
var myList = new Set();
var showMyListOnly = false;
var listStamp = 0;
/* Durable My List: the same record {t, ids} is written to localStorage, a cookie, window.name and IndexedDB.
   On load the NEWEST copy wins, so one cleared store is refilled from another. */
function packList(){ return JSON.stringify({t:listStamp, ids:Array.from(myList)}); }
function parseList(s){
  try{ var o = JSON.parse(s); if(Array.isArray(o)) o = {t:0, ids:o};
    if(o && Array.isArray(o.ids)) return {t:+o.t||0, ids:o.ids.filter(function(id){ return byId[id]; })}; }catch(e){}
  return null;
}
function readCookie(){ var m = document.cookie.match(/(?:^|; )shl=([^;]*)/); return m ? decodeURIComponent(m[1]) : null; }
function readWinName(){ try{ var m = String(window.name).match(/^shl:(.*)$/); return m ? m[1] : null; }catch(e){ return null; } }
function idbOpen(cb){
  try{
    var rq = indexedDB.open('shashati', 1);
    rq.onupgradeneeded = function(){ rq.result.createObjectStore('kv'); };
    rq.onsuccess = function(){ cb(rq.result); };
    rq.onerror = function(){ cb(null); };
  }catch(e){ cb(null); }
}
function idbSave(s){ idbOpen(function(db){ if(!db) return; try{ db.transaction('kv','readwrite').objectStore('kv').put(s,'mylist'); }catch(e){} }); }
function idbLoad(cb){
  idbOpen(function(db){
    if(!db) return cb(null);
    try{ var g = db.transaction('kv').objectStore('kv').get('mylist'); g.onsuccess = function(){ cb(g.result || null); }; g.onerror = function(){ cb(null); }; }
    catch(e){ cb(null); }
  });
}
function applyList(rec){ myList = new Set(rec.ids); listStamp = rec.t; }
(function loadList(){
  var best = null;
  [function(){ return localStorage.getItem(MYLIST_KEY); }, readCookie, readWinName].forEach(function(rd){
    try{ var r = parseList(rd()); if(r && (!best || r.t > best.t)) best = r; }catch(e){}
  });
  if(best) applyList(best);
})();
function writeListCopies(){
  var s = packList();
  try{ localStorage.setItem(MYLIST_KEY, s); }catch(e){}
  try{ document.cookie = 'shl=' + encodeURIComponent(s) + '; max-age=31536000; path=/; SameSite=Lax'; }catch(e){}
  try{ window.name = 'shl:' + s; }catch(e){}
  idbSave(s);
}
function saveMyList(){
  listStamp = Date.now();
  writeListCopies();
}
try{ if(navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function(){}); }catch(e){}
/* IndexedDB loads async: if it holds a newer list (e.g. localStorage was cleared) restore it */
idbLoad(function(s){
  var r = s && parseList(s);
  if(r && r.t > listStamp){ applyList(r); writeListCopies(); if(window.syncListUI){ syncListUI(); if(showMyListOnly) renderGrid(false); } }
  else if(r || myList.size){ writeListCopies(); }
});

var activeCol = "all";
var curView = "home";
var searchTerm = "";
function starSvg(){ return '<svg viewBox="0 0 24 24" fill="currentColor" style="width:13px;height:13px"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z"/></svg>'; }
function toast(msg){ var t=document.getElementById('toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(t._h); t._h=setTimeout(function(){t.classList.remove('show')},2200); }
/* ---------- Card builder (single source for every card on the site) ---------- */
function cardHtml(m, rank){
  return '<button class="card" type="button" data-detail="'+m.id+'">' +
    '<span class="poster"><img src="'+m.img+'" alt="بوستر فيلم '+displayTitle(m)+'" loading="lazy" decoding="async" />' +
    '<span class="rate-badge">'+starSvg()+'<span class="en">'+m.rating.toFixed(1)+'</span></span>' +
    (m.short ? '<span class="dur-badge">'+m.durMin+' د</span>' : '') +
    (rank ? '<span class="rank-badge en">'+rank+'</span>' : '') + '</span>' +
    '<span class="card-body">' +
    '<span class="card-title '+titleCls(m,'ar-title','en-title')+'">'+displayTitle(m)+'</span>' +
    '<span class="card-meta">'+CAT_LABEL[m.cat]+' · <span class="en" dir="ltr">'+m.year+'</span> · '+m.genres[0]+'</span>' +
    '</span></button>';
}
/* ---------- Home rows: trending 5 + curated rows of 10 ---------- */
var TREND_SNAPSHOT = {"updatedAt": "2026-11-30T22:15:00Z", "source": "TMDB", "weeklySample": 100, "items": [{"id": "seeko", "tmdbId": 1316416, "basis": "popularity-fallback", "popularity": 1.3592, "weekRank": null}, {"id": "elqassas", "tmdbId": 1329071, "basis": "popularity-fallback", "popularity": 1.2658, "weekRank": null}, {"id": "sitdays", "tmdbId": 1554938, "basis": "popularity-fallback", "popularity": 0.9902, "weekRank": null}, {"id": "elsett", "tmdbId": 1246595, "basis": "popularity-fallback", "popularity": 0.938, "weekRank": null}, {"id": "rambo", "tmdbId": 1170841, "basis": "popularity-fallback", "popularity": 0.9259, "weekRank": null}]};
function renderTrend(snapshot){
  if(!snapshot || !Array.isArray(snapshot.items)) return;
  var used = new Set();
  var items = snapshot.items.filter(function(item){ if(!byId[item.id] || used.has(item.id)) return false; used.add(item.id); return true; }).slice(0,5);
  if(items.length !== 5) return;
  document.getElementById('trendGrid').innerHTML = items.map(function(item,index){ return cardHtml(byId[item.id],index+1); }).join('');
  document.getElementById('trendBasis').textContent = items.some(function(item){return item.basis==='popularity-fallback';}) ? 'المصدر: TMDB · ترند الأسبوع أولًا، والتكملة حسب الشعبية الحالية، بأولوية أفلام السنة دي واللي قبلها. مش أرقام مشاهدات.' : 'المصدر: ترند الأسبوع على TMDB · اهتمام الجمهور، مش أرقام مشاهدات.';
  var date = new Date(snapshot.updatedAt);
  document.getElementById('trendFreshness').textContent = 'آخر تحديث: '+date.toLocaleDateString('ar-EG')+' · '+(location.protocol==='file:' ? 'نسخة محفوظة، التحديث التلقائي بعد الاستضافة' : 'آخر نتيجة محفوظة على الموقع');
}
renderTrend(TREND_SNAPSHOT);
if(/^https?:$/.test(location.protocol)){
  fetch('trend.json',{cache:'no-cache'}).then(function(response){if(!response.ok) throw Error('trend unavailable');return response.json();}).then(renderTrend).catch(function(){document.getElementById('trendFreshness').textContent += ' · تعذر جلب تحديث';});
}
var COLLECTIONS = [
 {key:"all", label:"الكل", sub:"كل أفلام المكتبة", f:function(){ return true; }},
 {key:"egypt", label:"مصري", sub:"أقوى الأفلام المصرية", f:function(m){ return m.cat==="egypt"; }},
 {key:"arab", label:"عربي", sub:"مختارات من السينما العربية", f:function(m){ return m.cat==="arab"; }},
 {key:"foreign", label:"أجنبي", sub:"أفلام عالمية بتقييمات عالية", f:function(m){ return m.cat==="foreign"; }},
 {key:"animation", label:"أنيميشن", sub:"رسوم متحركة للكل", f:function(m){ return m.moods.indexOf("animation")>-1; }},
 {key:"comedy", label:"كوميديا", sub:"أفلام تضحّك", f:function(m){ return m.genres.indexOf("كوميديا")>-1; }},
 {key:"action", label:"أكشن", sub:"حركة وإثارة", f:function(m){ return m.moods.indexOf("action")>-1; }},
 {key:"thriller", label:"إثارة", sub:"أفلام تشدّك لآخر لحظة", f:function(m){ return m.moods.indexOf("thriller")>-1; }},
 {key:"scifi", label:"خيال علمي", sub:"عوالم وأفكار كبيرة", f:function(m){ return m.moods.indexOf("scifi")>-1; }},
 {key:"drama", label:"دراما", sub:"قصص إنسانية قوية", f:function(m){ return m.moods.indexOf("drama")>-1; }},
 {key:"short", label:"قصيرة", sub:"أفلام قصيرة (بنضيفها قريب)", f:function(m){ return m.short===true; }}
];
function colByKey(k){ for(var i=0;i<COLLECTIONS.length;i++) if(COLLECTIONS[i].key===k) return COLLECTIONS[i]; return null; }
/* home rows: one generator, each row links to its own page */
var ROW_KEYS = ["new","egypt","arab","foreign"];
document.getElementById('rows').innerHTML = ROW_KEYS.map(function(k){
  var isNew = k==="new", col = isNew ? null : colByKey(k);
  var list = isNew ? MOVIES.slice().sort(function(a,b){ return b.year - a.year; }) : MOVIES.filter(col.f);
  return '<section class="section"><div class="section-head row-head"><div><h2>'+(isNew?'جديد':col.label==='قصيرة'?'أفلام قصيرة':col.label)+'</h2><p>'+(isNew?'أحدث الإضافات للمكتبة':col.sub)+'</p></div>' +
    '<a class="row-more" href="#/movies/'+(isNew?'all':k)+'">عرض الكل</a></div>' +
    '<div class="trend-grid">'+list.slice(0,14).map(function(m){ return cardHtml(m); }).join('')+'</div></section>';
}).join('');
/* ---------- Browse grid ---------- */
function normalizeAr(str){
  return (str || '').toString().toLowerCase()
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
var featId = null;
function renderFeature(col){
  var el = document.getElementById('feature');
  featId = null; el.hidden = true; el.innerHTML = '';
  if(col !== 'animation') return;
  var best = MOVIES.filter(colByKey(col).f).sort(function(a,b){ return b.rating-a.rating; })[0];
  if(!best) return;
  featId = best.id; el.hidden = false;
  el.innerHTML = '<img src="'+best.img+'" alt="بوستر فيلم '+displayTitle(best)+'" decoding="async" />' +
    '<div class="f-info"><small>الأعلى تقييمًا</small><h3 class="'+titleCls(best,'ar-sheet','en-sheet')+'">'+displayTitle(best)+'</h3>' +
    '<p class="f-meta"><span class="en">'+best.year+'</span> · '+best.genres.slice(0,1).join('، ')+' · ★ <span class="en">'+best.rating.toFixed(1)+'</span></p>' +
    '<p class="f-desc">'+best.desc+'</p>' +
    '<div class="f-btns"><button class="btn-play" type="button" data-play="'+best.id+'">شاهد الآن</button><button class="btn-quiet" type="button" data-detail="'+best.id+'">تفاصيل</button></div></div>';
}
var IC_BOOK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-6-4-6 4z"/></svg>';
var IC_SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
function emptyHtml(){
  if(activeCol==='short' && !showMyListOnly && !normalizeAr(searchTerm)) return '<div class="empty-msg"><span class="empty-ic">'+IC_SEARCH+'</span><h3>الأفلام القصيرة قريبًا</h3><p>لسه بنجهّز أفلام قصيرة حقيقية وهتتضاف هنا.</p><div class="empty-act"><button class="btn-play" type="button" data-empty="clear">شوف كل الأفلام</button></div></div>';
  if(showMyListOnly && !normalizeAr(searchTerm)) return '<div class="empty-msg"><span class="empty-ic">'+IC_BOOK+'</span><h3>قائمتك لسه فاضية</h3><p>افتح أي فيلم واضغط «قائمتي» عشان تلاقيه هنا بعدين.</p><div class="empty-act"><button class="btn-play" type="button" data-empty="browse">تصفح الأفلام</button><button class="btn-quiet" type="button" data-empty="random">اختار لي فيلم</button></div></div>';
  return '<div class="empty-msg"><span class="empty-ic">'+IC_SEARCH+'</span><h3>مفيش نتيجة لـ <bdi>«'+escHtml(searchTerm.trim())+'»</bdi></h3><p>جرّب كلمة أقصر أو اسم الفيلم بالإنجليزي، أو شوف كل الأفلام.</p><div class="empty-act"><button class="btn-play" type="button" data-empty="clear">امسح البحث</button><button class="btn-quiet" type="button" data-empty="random">اختار لي فيلم</button></div></div>';
}
function escHtml(t){ return String(t).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
document.getElementById('movieGrid').addEventListener('click', function(e){
  var b = e.target.closest('[data-empty]'); if(!b) return;
  var a = b.getAttribute('data-empty');
  if(a === 'random') randomFilm();
  else { var i = document.getElementById('searchInput'); i.value = ''; searchTerm = ''; location.hash = '#/movies/all'; renderGrid(); }
});
function renderGrid(resetPages){
  if(resetPages === undefined) resetPages = true;
  var grid = document.getElementById('movieGrid');
  var list = MOVIES.filter(function(m){
    var okCol = showMyListOnly ? myList.has(m.id) : colByKey(activeCol).f(m);
    if(okCol && featId && m.id===featId) okCol = false;
    var q = normalizeAr(searchTerm);
    var okQ = !q || normalizeAr(m.title).indexOf(q)>-1 || normalizeAr(m.ar).indexOf(q)>-1 || normalizeAr(m.director).indexOf(q)>-1 || normalizeAr((m.genres||[]).join(' ')).indexOf(q)>-1 || (m.cast || []).some(function(c){ return normalizeAr(c).indexOf(q)>-1; });
    return okCol && okQ;
  });
  if(!list.length){ grid.innerHTML = emptyHtml(); document.getElementById('pager').hidden = true; return; }
  if(resetPages) pageIdx = 0;
  var pages = Math.max(1, Math.ceil(list.length / pageSize()));
  if(pageIdx > pages-1) pageIdx = pages-1;
  grid.innerHTML = list.slice(pageIdx*pageSize(), (pageIdx+1)*pageSize()).map(function(m){ return cardHtml(m); }).join('');
  var pager = document.getElementById('pager');
  pager.hidden = pages <= 1;
  document.getElementById('pgInfo').innerHTML = '<span class="en">' + (pageIdx+1) + ' / ' + pages + '</span>';
  document.getElementById('pgPrev').disabled = pageIdx <= 0;
  document.getElementById('pgNext').disabled = pageIdx >= pages-1;
}
/* page size always fills whole rows for the current column count */
function pageSize(){
  var c = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--cols'),10) || 2;
  return {2:10,3:9,4:12,5:10,6:12,7:14}[c] || 10;
}
var _lastCols = null;
window.addEventListener('resize', debounce(function(){
  var c = getComputedStyle(document.documentElement).getPropertyValue('--cols');
  if(c !== _lastCols){ _lastCols = c; if(typeof renderGrid==='function') renderGrid(true); }
}, 150));
var pageIdx = 0;
function renderGridKeepPage(){ renderGrid(false); }
function goPage(d){
  pageIdx = Math.max(0, pageIdx + d); renderGrid(false);
  var g = document.getElementById('movieGrid');
  var top = g.getBoundingClientRect().top + window.pageYOffset - 70;
  window.scrollTo(0, Math.max(0, top));
}
document.getElementById('pgNext').addEventListener('click', function(){ goPage(1); });
document.getElementById('pgPrev').addEventListener('click', function(){ goPage(-1); });
renderGrid();
/* category tabs: built once, each tab is a route */
document.getElementById('catTabs').innerHTML = COLLECTIONS.filter(function(c){ return c.key!=='short'; }).map(function(c){ return '<button class="cat-tab" type="button" data-cat="'+c.key+'">'+c.label+'</button>'; }).join('');
document.getElementById('catTabs').addEventListener('click', function(e){
  var b = e.target.closest('[data-cat]'); if(!b) return;
  location.hash = '#/movies/' + b.getAttribute('data-cat');
});
function debounce(fn, ms){ var t; return function(){ var a=arguments, s=this; clearTimeout(t); t=setTimeout(function(){ fn.apply(s,a); }, ms); }; }
function syncSearch(val){
  searchTerm = val;
  if(val.trim() && curView !== 'browse'){ location.hash = '#/movies/all'; return; }  /* route() renders */
  renderGrid();
}
document.getElementById('searchInput').addEventListener('input', debounce(function(e){ syncSearch(e.target.value); }, 120));
/* ---------- My list ---------- */
function listSubText(){ return myList.size ? 'الأفلام اللي ضفتها · ' + myList.size + ' فيلم' : 'الأفلام اللي ضفتها'; }
function syncListUI(){
  document.getElementById('myListCount').textContent = myList.size;
  document.querySelectorAll('[data-addlist]').forEach(function(b){
    var on = myList.has(b.getAttribute('data-addlist'));
    b.classList.toggle('added', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  if(showMyListOnly){ var bs = document.getElementById('browseSub'); if(bs) bs.textContent = listSubText(); }
  var btn = document.getElementById('myListBtn');
  btn.classList.toggle('active', showMyListOnly);
  btn.setAttribute('aria-pressed', showMyListOnly ? 'true' : 'false');
  ['navCount','bnCount'].forEach(function(id){ var counter=document.getElementById(id); counter.textContent=myList.size; counter.classList.toggle('zero',!myList.size); });
}
function toggleList(id){
  if(myList.has(id)){ myList.delete(id); toast('اتشال «'+displayTitle(byId[id])+'» من قائمتك'); }
  else { myList.add(id); toast('اتضاف «'+displayTitle(byId[id])+'» لقائمتك'); }
  saveMyList();
  syncListUI();
  if(showMyListOnly) renderGrid();
}
document.getElementById('myListBtn').addEventListener('click', function(){ location.hash = '#/list'; });
/* ---------- Random film: no repeats of the last 10 ---------- */
var recentRand = [];
function randomFilm(){
  var pool = MOVIES.filter(function(m){ return recentRand.indexOf(m.id) < 0; });
  var pick = pool[Math.floor(Math.random()*pool.length)];
  recentRand.push(pick.id); if(recentRand.length > 10) recentRand.shift();
  openDetail(pick.id, {random:true});
}

/* ---------- Detail sheet ---------- */
var detailOverlay = document.getElementById('detailOverlay');
function openDetail(id, opt){
  opt = opt || {};
  var wasOpen = detailOverlay.classList.contains('open');
  var m = byId[id];
  var enCls = m.cat === 'foreign' ? ' class="en"' : '';
  document.getElementById('detailSheet').innerHTML =
    '<div class="sheet-hero" style="--hbg:url(\''+m.img+'\')"><img src="'+m.img+'" alt="بوستر فيلم '+displayTitle(m)+'" decoding="async" />' +
    '<button class="close-x" type="button" data-close-detail aria-label="إغلاق"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
    '<div class="sheet-body"><h2 class="'+titleCls(m,'ar-sheet','en-sheet')+'">'+displayTitle(m)+'</h2>' + (m.cat === 'foreign' ? '' : '<p class="en-sub">'+m.title+'</p>') +
    '<div class="meta-row"><span class="en" dir="ltr">'+m.year+'</span><span class="sep">·</span><span>'+m.genres.join('، ')+'</span><span class="sep">·</span><span class="rating">'+starSvg()+'<span class="en">'+m.rating.toFixed(1)+'</span></span></div>' +
    '<div class="sheet-actions"><button class="btn-play btn-play-big" type="button" data-play="'+m.id+'"><svg viewBox="0 0 24 24" fill="#fff"><path d="M8 5.5v13l11-6.5z"/></svg> '+(hasVideo(m)?'شاهد الآن':'قريبًا')+'</button>' + (opt.random ? '<button class="btn-quiet btn-reroll" type="button" data-reroll>غيّر</button>' : '') + '</div>' +
    (!hasVideo(m) ? '<p class="sample-notice">الفيلم ده هيتضاف قريبًا.</p>' : '') +
    '<p class="desc">'+m.desc+'</p>' +
    '<div class="sheet-secondary">' +
    '<button class="btn-quiet" type="button" data-addlist="'+m.id+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg> قائمتي</button>' +
    '<button class="btn-quiet" type="button" data-share="'+m.id+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="6" r="2.6"/><circle cx="18" cy="18" r="2.6"/><path d="m8.3 10.8 7.4-3.6M8.3 13.2l7.4 3.6"/></svg> نسخ الوصف</button>' +
    '<button class="btn-quiet" type="button" data-dl="'+m.id+'" data-q="original"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m0 0 4.5-4.5M12 15 7.5 10.5M4.5 19.5h15"/></svg> تحميل الملف المتاح</button></div>' +
    '<p class="dir-line">إخراج: <b'+enCls+'>'+m.director+'</b></p>' +
    '<div class="cast-row">' +
    m.cast.map(function(c){ return '<span class="cast-chip"'+(m.cat==='foreign'?'':' style="direction:rtl;font-family:\'Tajawal\',sans-serif"')+'>'+c+'</span>'; }).join('') + '</div></div>';
  detailOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  if(!wasOpen) navPush('detail');
  syncListUI();
}
function closeDetailUI(){ detailOverlay.classList.remove('open'); if(!playerOverlay.classList.contains('open')) document.body.style.overflow=''; }
function closeDetail(){ if(navStack.length && navStack[navStack.length-1]==='detail'){ history.back(); } else closeDetailUI(); }
detailOverlay.addEventListener('click', function(e){ if(e.target===detailOverlay) closeDetail(); });
/* ---------- Global click delegation ---------- */
document.addEventListener('click', function(e){
  var play = e.target.closest('[data-play]');
  if(play){ openPlayer(play.getAttribute('data-play')); return; }
  var add = e.target.closest('[data-addlist]');
  if(add){ toggleList(add.getAttribute('data-addlist')); return; }
  if(e.target.closest('[data-reroll]')){ randomFilm(); return; }
  var share = e.target.closest('[data-share]');
  if(share){
    var m = byId[share.getAttribute('data-share')];
    var text = '«' + displayTitle(m) + '» (' + m.year + ')، تقييم ' + m.rating.toFixed(1) + ' في مكتبة Sultan Movies. ده وصف فيلم، مش رابط مشاهدة.';
    if(navigator.clipboard){ navigator.clipboard.writeText(text).then(function(){ toast('اتنسخ وصف الفيلم — ابعته للي تحب'); }, function(){ toast(text); }); }
    else toast(text);
    return;
  }
  var dl = e.target.closest('[data-dl]');
  if(dl){ startDownload(dl.getAttribute('data-dl'), dl.getAttribute('data-q')); return; }
  if(e.target.closest('[data-close-detail]')){ closeDetail(); return; }
  var det = e.target.closest('[data-detail]');
  if(det){ openDetail(det.getAttribute('data-detail')); return; }
});
document.addEventListener('keydown', function(e){ if(e.key==='Escape'){ if(playerOverlay.classList.contains('open')) closePlayer(); else if(detailOverlay.classList.contains('open')) closeDetail(); } });
/* ---------- Download (real file to device) ---------- */
function startDownload(id, quality){
  var m = byId[id];
  if(!hasVideo(m)){ toast('الفيلم ده هيتضاف قريبًا'); return; }
  if(m.yt && !/^https:\/\/archive\.org\/download\//.test(m.video||'')){ toast('الفيلم ده للمشاهدة على يوتيوب فقط'); return; }
  { var al=document.createElement('a'); al.href=m.video; al.target='_blank'; al.rel='noopener'; al.setAttribute('download',''); document.body.appendChild(al); al.click(); al.remove(); toast('بدأ التحميل من أرشيف الإنترنت'); return; }
  toast('بنحاول نحمّل الملف المتاح للفيلم، من غير ضمان جودة محددة');
  fetch(m.video).then(function(r){ return r.blob(); }).then(function(blob){
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = m.title.replace(/[^a-z0-9]+/gi,'-') + '.mp4';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 4000);
  }).catch(function(){
    var a = document.createElement('a');
    a.href = m.video; a.download = ''; a.target = '_blank';
    document.body.appendChild(a); a.click(); a.remove();
  });
}

/* Local preference memory, used only by Quick Pick. No network requests. */
var TASTE_KEY = 'shashati-taste-v1';
var taste = {updatedAt:0, signals:{}};
function validTaste(value){
  if(!value || typeof value.signals!=='object' || !value.signals) return null;
  var clean={updatedAt:Number(value.updatedAt)||0,signals:{}};
  Object.keys(value.signals).forEach(function(id){if(byId[id] && ['like','skip','watched'].indexOf(value.signals[id])>=0) clean.signals[id]=value.signals[id];});
  return clean;
}
try{taste=validTaste(JSON.parse(localStorage.getItem(TASTE_KEY)))||taste;}catch(error){}
idbOpen(function(db){
  if(!db)return;
  var request=db.transaction('kv').objectStore('kv').get('taste');
  request.onsuccess=function(){var saved=validTaste(request.result);if(saved && saved.updatedAt>taste.updatedAt) taste=saved;};
});
function saveTaste(){
  taste.updatedAt=Date.now();
  try{localStorage.setItem(TASTE_KEY,JSON.stringify(taste));}catch(error){}
  idbOpen(function(db){if(db)db.transaction('kv','readwrite').objectStore('kv').put(taste,'taste');});
}
function recordTaste(id,signal){taste.signals[id]=signal;saveTaste();}
function restoreTaste(id,previous){if(previous)taste.signals[id]=previous;else delete taste.signals[id];saveTaste();}
function tasteWeights(){
  var weights={};
  MOVIES.forEach(function(movie){
    var signal=taste.signals[movie.id];
    var weight=signal==='like'?3:signal==='skip'?-.5:0;
    if(myList.has(movie.id)) weight+=1;
    movie.genres.forEach(function(genre){weights[genre]=(weights[genre]||0)+weight;});
  });
  return weights;
}
function recommendFilms(limit){
  var weights=tasteWeights();
  return MOVIES.filter(function(movie){return taste.signals[movie.id]!=='watched' && seen.indexOf(movie.id)<0;}).map(function(movie){
    var matched=movie.genres.filter(function(genre){return weights[genre]>0;}).sort(function(a,b){return weights[b]-weights[a];});
    var score=movie.genres.reduce(function(total,genre){return total+(weights[genre]||0);},0);
    if(taste.signals[movie.id]==='like')score+=6;
    if(taste.signals[movie.id]==='skip')score-=.5;
    var reason=taste.signals[movie.id]==='like'?'من الأفلام اللي عجبتك':matched.length?'بناءً على اهتمامك بـ'+matched[0]:'مختارات للبداية';
    return {movie:movie,score:score,reason:reason};
  }).sort(function(a,b){return b.score-a.score || b.movie.rating-a.movie.rating;}).slice(0,limit);
}
function resetTaste(){
  taste={updatedAt:0,signals:{}};saveTaste();
  liked=[];seen=[];deckHist=[];deckIdx=0;renderDeck();
  toast('اتصفر ذوق اختيار سريع، وقائمتك زي ما هي');
}
document.getElementById('resetTaste').addEventListener('click',function(){if(confirm('تصفير ذاكرة اختيار سريع؟ قائمتك مش هتتمسح.'))resetTaste();});

/* ---------- Swipe deck ---------- */
var deckOrder = ["kira","inception","blueelephant","spiderverse","capernaum","topgun","hepta","johnwick","rambo","interstellar","torab","dune"];
var deckBusy = false;
var deckIdx = 0, liked = [], seen = [], deckHist = [], lastPicks = [];
var deckEl = document.getElementById('deck');
function renderDeck(){
  deckEl.innerHTML = '';
  document.getElementById('deckProgress').textContent = deckIdx >= deckOrder.length ? 'خلصت الكروت' : (deckIdx+1) + ' / ' + deckOrder.length;
  document.getElementById('passBtn').disabled = deckIdx >= deckOrder.length;
  document.getElementById('likeBtn').disabled = deckIdx >= deckOrder.length;
  document.getElementById('seenBtn').disabled = deckIdx >= deckOrder.length;
  document.getElementById('undoBtn').disabled = !deckHist.length;
  if(deckIdx >= deckOrder.length){
    var done = document.createElement('div');
    done.className = 'deck-done show';
    done.innerHTML = '<h4>خلصت الكروت</h4><p>اختياراتك جاهزة في نفس القسم.<br/>عايز تعيد من الأول؟</p><button class="btn-play" type="button" id="restartDeck" style="height:48px;font-size:15.5px">إعادة الاختيار</button>';
    deckEl.appendChild(done);
    done.querySelector('#restartDeck').addEventListener('click', function(){ deckIdx=0; liked=[]; seen=[]; deckHist=[]; document.getElementById('picks').classList.remove('show'); document.getElementById('picksHead').classList.remove('show'); renderDeck(); });
    showPicks();
    return;
  }
  document.getElementById('picks').classList.remove('show'); document.getElementById('picksHead').classList.remove('show');
  if(deckIdx+1 < deckOrder.length){
    var behind = document.createElement('div');
    behind.className = 'deck-card deck-behind';
    behind.innerHTML = '<img src="'+byId[deckOrder[deckIdx+1]].img+'" alt="" />';
    deckEl.appendChild(behind);
  }
  var m = byId[deckOrder[deckIdx]];
  var card = document.createElement('div');
  card.className = 'deck-card';
  card.innerHTML = '<span class="stamp like">عجبني</span><span class="stamp pass">عدّيه</span><img src="'+m.img+'" alt="بوستر فيلم '+displayTitle(m)+'" draggable="false" decoding="async" />' +
    '<div class="shade"></div><div class="info"><h4 class="'+titleCls(m,'ar-deck','en-deck')+'">'+displayTitle(m)+'</h4>' + (m.cat === 'foreign' ? '' : '<p class="en-sub">'+m.title+'</p>') + '<p><span class="en">'+m.year+'</span> · '+CAT_LABEL[m.cat]+' · '+durAr(m.durMin)+' · '+m.genres.join('، ')+' · <span style="color:var(--mint);font-weight:900">★ '+m.rating.toFixed(1)+'</span></p></div>';
  deckEl.appendChild(card);
  attachDrag(card);
}
function swipeOut(dir){
  if(deckBusy) return;
  var card = deckEl.querySelector('.deck-card:not(.deck-behind)');
  if(!card) return;
  deckBusy = true;
  var cid = deckOrder[deckIdx];
  deckHist.push({id:cid, dir:dir, previousTaste:taste.signals[cid]});
  recordTaste(cid,dir>0?'like':dir===0?'watched':'skip');
  if(dir>0) liked.push(cid);
  if(dir===0) seen.push(cid);
  card.style.transition = 'transform .32s ease, opacity .32s';
  card.style.transform = dir===0 ? 'translateY(-120%)' : 'translateX('+(dir*130)+'%) rotate('+(dir*14)+'deg)';
  card.style.opacity = '0';
  setTimeout(function(){ deckBusy=false; deckIdx++; renderDeck(); }, 300);
}
function attachDrag(card){
  var startX=0, startY=0, dx=0, dragging=false, locked=false;
  var likeStamp = card.querySelector('.stamp.like'), passStamp = card.querySelector('.stamp.pass');
  card.addEventListener('pointerdown', function(e){
    if(e.pointerType === 'mouse' && e.button !== 0) return;
    dragging=true; locked=false; startX=e.clientX; startY=e.clientY; dx=0;
    card.style.transition='none';
  });
  card.addEventListener('pointermove', function(e){
    if(!dragging) return;
    var moveX = e.clientX - startX, moveY = e.clientY - startY;
    if(!locked){
      /* Decide direction first: vertical movement belongs to page scroll, not the deck */
      if(Math.abs(moveY) > 10 && Math.abs(moveY) > Math.abs(moveX)){
        dragging=false; dx=0;
        card.style.transition='transform .2s ease'; card.style.transform='';
        likeStamp.style.opacity=0; passStamp.style.opacity=0;
        return;
      }
      if(Math.abs(moveX) > 10){
        locked=true;
        try{ card.setPointerCapture(e.pointerId); }catch(err){}
      } else return;
    }
    dx = moveX;
    card.style.transform = 'translateX('+dx+'px) rotate('+(dx/16)+'deg)';
    likeStamp.style.opacity = dx > 14 ? Math.min(1, dx/70) : 0;
    passStamp.style.opacity = dx < -14 ? Math.min(1, -dx/70) : 0;
  });
  function end(cancelled){
    if(!dragging) return; dragging=false; locked=false;
    card.style.transition = 'transform .25s ease';
    if(!cancelled && dx > 90) swipeOut(1);
    else if(!cancelled && dx < -90) swipeOut(-1);
    else { card.style.transform=''; likeStamp.style.opacity=0; passStamp.style.opacity=0; }
    dx=0;
  }
  card.addEventListener('pointerup', function(){ end(false); });
  card.addEventListener('pointercancel', function(){ end(true); });
}
document.getElementById('likeBtn').addEventListener('click', function(){ swipeOut(1); });
document.getElementById('passBtn').addEventListener('click', function(){ swipeOut(-1); });
document.getElementById('seenBtn').addEventListener('click', function(){ swipeOut(0); });
document.getElementById('undoBtn').addEventListener('click', function(){
  if(deckBusy || !deckHist.length) return;
  var hh = deckHist.pop();
  restoreTaste(hh.id,hh.previousTaste);
  if(hh.dir>0) liked.splice(liked.lastIndexOf(hh.id),1);
  if(hh.dir===0) seen.splice(seen.lastIndexOf(hh.id),1);
  deckIdx--; renderDeck();
});
document.getElementById('addPicksBtn').addEventListener('click', function(){
  var n = 0; lastPicks.forEach(function(id){ if(!myList.has(id)){ myList.add(id); n++; } });
  saveMyList(); syncListUI();
  toast(n ? 'اتضافوا ' + n + ' أفلام لقائمتك' : 'الأفلام دي في قائمتك أصلاً');
});
function showPicks(){
  var recommendations = recommendFilms(3);
  var picks = recommendations.map(function(item){return item.movie;});
  lastPicks = picks.map(function(m){ return m.id; });
  var total = picks.reduce(function(s,m){ return s+m.durMin; }, 0);
  var ph = Math.floor(total/60), pm = total % 60;
  var phTxt = ph === 1 ? 'ساعة' : ph === 2 ? 'ساعتان' : (ph >= 3 && ph <= 10) ? ph + ' ساعات' : ph + ' ساعة';
  var pmTxt = (pm >= 3 && pm <= 10) ? pm + ' دقائق' : pm + ' دقيقة';
  document.getElementById('picksSub').textContent = '3 أفلام · ' + phTxt + ' و' + pmTxt + ' مشاهدة' + (Object.keys(taste.signals).some(function(id){return taste.signals[id]==='like';}) || myList.size ? ' · مبنية على ذوقك المحفوظ' : ' · مختارات للبداية');
  document.getElementById('picks').innerHTML = picks.map(function(m,i){
    var selectionLabel = recommendations[i].reason;
    return '<button class="pick" type="button" data-detail="'+m.id+'"><img src="'+m.img+'" alt="بوستر فيلم '+displayTitle(m)+'" loading="lazy" decoding="async" />' +
      '<span class="p-info"><span class="match">'+selectionLabel+'</span><h5 class="'+titleCls(m,'','en-pick')+'">'+displayTitle(m)+'</h5><p>'+m.why+'</p></span></button>';
  }).join('');
  document.getElementById('picks').classList.add('show');
  document.getElementById('picksHead').classList.add('show');
}
/* Quick Pick starts only when the user asks for it */
var deckStarted = false;
function startSwipe(){
  document.getElementById('deckZone').hidden = false;
  var sb = document.getElementById('startSwipeBtn'); if(sb) sb.hidden = true;
  if(!deckStarted){ deckStarted = true; renderDeck(); }
}
document.getElementById('startSwipeBtn').addEventListener('click', startSwipe);

/* ---------- Player ---------- */
var playerOverlay = document.getElementById('playerOverlay');
var video = document.getElementById('video');
var currentId = null;
function fmt(t){ if(!isFinite(t)) t=0; t=Math.max(0,Math.floor(t)); return Math.floor(t/60)+':'+('0'+(t%60)).slice(-2); }
function openPlayer(id){
  if(!hasVideo(byId[id])){ toast('الفيلم ده هيتضاف قريبًا'); return; }
  /* Watch is its own page: #/watch/<id>. Browser/Android back returns to the previous page. */
  var target = '#/watch/' + id;
  if(location.hash === target){ showWatch(id); return; }
  if(detailOverlay.classList.contains('open')){
    if(navStack.length && navStack[navStack.length-1]==='detail') navStack.pop();
    closeDetailUI();
    location.replace(target); navCount++; route();
  } else { location.hash = target; }
}
function showWatch(id){
  var m = byId[id]; if(!m) return; currentId = id;
  var pt = document.getElementById('playerTitle');
  pt.textContent = displayTitle(m) + ' (' + m.year + ')';
  if(m.cat === 'foreign'){ pt.style.direction = 'ltr'; pt.style.fontFamily = "'DM Sans',sans-serif"; }
  else { pt.style.direction = 'rtl'; pt.style.fontFamily = "'Tajawal',sans-serif"; }
  var pb0 = document.querySelector('.player-box'), yf = document.getElementById('ytFrame');
  if(!yf){ yf = document.createElement('iframe'); yf.id='ytFrame'; yf.setAttribute('allow','accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen'); yf.setAttribute('allowfullscreen',''); yf.setAttribute('referrerpolicy','strict-origin-when-cross-origin'); yf.title='مشغل يوتيوب'; pb0.appendChild(yf); }
  var useYt = !!m.yt && !/^https:\/\/archive\.org\/download\//.test(m.video||'');
  if(useYt){ pb0.classList.add('yt-mode'); video.pause(); yf.src = 'https://www.youtube.com/embed/'+m.yt+'?rel=0&autoplay=1&hl=ar&cc_lang_pref=ar'; }
  else { pb0.classList.remove('yt-mode'); yf.removeAttribute('src'); if(video.getAttribute('src') !== m.video){ video.src = m.video; } }
  var pe=document.getElementById('playerErr'); if(pe) pe.style.display='none';
  var enCls = m.cat === 'foreign' ? ' class="en"' : '';
  var rel = MOVIES.filter(function(x){ return x.id!==m.id && (x.cat===m.cat || x.genres[0]===m.genres[0]); }).slice(0,8);
  document.getElementById('watchInfo').innerHTML =
    '<h1 class="'+titleCls(m,'ar-sheet','en-sheet')+'">'+displayTitle(m)+'</h1>' +
    '<div class="meta-row"><span class="en" dir="ltr">'+m.year+'</span><span class="sep">·</span><span>'+m.genres.join('، ')+'</span><span class="sep">·</span><span class="rating">'+starSvg()+'<span class="en">'+m.rating.toFixed(1)+'</span></span><span class="sep">·</span><span>'+m.dur+'</span></div>' +
    (!hasVideo(m) ? '<p class="sample-notice">الفيلم ده هيتضاف قريبًا.</p>' : '') +
    '<div class="sheet-secondary"><button class="btn-quiet" type="button" data-addlist="'+m.id+'">+ قائمتي</button>' +
    '<button class="btn-quiet" type="button" data-share="'+m.id+'">مشاركة</button>' +
    (useYt ? '' : '<button class="btn-quiet" type="button" data-dl="'+m.id+'" data-q="original">تحميل</button>') + '</div>' +
    (useYt ? '<p class="yt-credit">المصدر: القناة الرسمية للمخرج على يوتيوب.</p>' : '') +
    '<p class="desc">'+m.desc+'</p>' +
    '<p class="dir-line">إخراج: <b'+enCls+'>'+m.director+'</b></p>' +
    '<div class="cast-row">'+m.cast.map(function(c){ return '<span class="cast-chip"'+(m.cat==='foreign'?'':' style="direction:rtl;font-family:\'Tajawal\',sans-serif"')+'>'+c+'</span>'; }).join('')+'</div>' +
    (rel.length ? '<h2>أفلام مشابهة</h2><div class="watch-rel">'+rel.map(function(x){ return cardHtml(x).replace('data-detail=','data-play='); }).join('')+'</div>' : '');
  document.title = displayTitle(m) + ' — Sultan Movies';
  var wasOpen = playerOverlay.classList.contains('open');
  playerOverlay.classList.add('open'); playerOverlay.scrollTop = 0;
  document.body.style.overflow = 'hidden';
  syncListUI();
  if(!useYt) video.play().catch(function(){});
}
function closePlayerUI(){
  if(!playerOverlay.classList.contains('open')) return;
  if(typeof exitFs==='function' && inFs()) exitFs();
  video.pause(); var yf2=document.getElementById('ytFrame'); if(yf2) yf2.removeAttribute('src');
  playerOverlay.classList.remove('open');
  document.title = 'Sultan Movies';
  document.body.style.overflow = detailOverlay.classList.contains('open') ? 'hidden' : '';
}
function closePlayer(){ if(navCount > 0) history.back(); else location.replace('#/'); }

/* ---------- Back-button navigation (Android back / browser back) ---------- */
/* Layers pushed in order: 'list' (My List view) -> 'detail' (sheet) -> 'player'.
   Android back pops one layer instead of leaving the site. */
var navStack = [];
function navPush(layer){ navStack.push(layer); try{ history.pushState({shashati:layer}, ''); }catch(e){} }
window.addEventListener('popstate', function(){
  var layer = navStack.pop();
  if(layer === 'detail'){ closeDetailUI(); return; }
  /* desync recovery: close whatever is open, topmost first */
  if(playerOverlay.classList.contains('open')) closePlayerUI();
  else if(detailOverlay.classList.contains('open')) closeDetailUI();
});
document.getElementById('playerClose').addEventListener('click', closePlayer);
video.addEventListener('error', function(){ var cm=byId[currentId]; if(cm && cm.yt && playerOverlay.classList.contains('open') && !document.querySelector('.player-box').classList.contains('yt-mode')){ var pbx=document.querySelector('.player-box'), yfx=document.getElementById('ytFrame'); pbx.classList.add('yt-mode'); video.pause(); if(yfx) yfx.src='https://www.youtube.com/embed/'+cm.yt+'?rel=0&autoplay=1&hl=ar'; return; } var pe=document.getElementById('playerErr'); if(pe) pe.style.display='block'; });
var bigPlay = document.getElementById('bigPlay');
function syncPlayUI(){
  var playing = !video.paused && !video.ended;
  document.getElementById('playIcon').style.display = playing ? 'none' : '';
  document.getElementById('pauseIcon').style.display = playing ? '' : 'none';
  bigPlay.classList.toggle('hide', playing);
}
video.addEventListener('play', syncPlayUI);
video.addEventListener('pause', syncPlayUI);
video.addEventListener('ended', syncPlayUI);
function togglePlay(){ if(video.paused) video.play().catch(function(){}); else video.pause(); }
bigPlay.addEventListener('click', togglePlay);
document.getElementById('playPauseBtn').addEventListener('click', togglePlay);
function seekBy(d){
  var dur = video.duration;
  if(!isFinite(dur) || !dur) return; /* metadata not loaded yet: do nothing instead of jumping to 0 */
  video.currentTime = Math.min(dur, Math.max(0, video.currentTime + d));
}
document.getElementById('back10').addEventListener('click', function(){ seekBy(-10); });
document.getElementById('fwd10').addEventListener('click', function(){ seekBy(10); });
video.addEventListener('timeupdate', function(){
  if(scrubbing) return;
  var pct = video.duration ? (video.currentTime / video.duration) * 100 : 0;
  document.getElementById('progressFill').style.width = pct + '%';
  document.getElementById('timeLabel').textContent = fmt(video.currentTime) + ' / ' + fmt(video.duration);
});
video.addEventListener('loadedmetadata', function(){
  document.getElementById('timeLabel').textContent = '0:00 / ' + fmt(video.duration);
});
/* ---------- Mobile-friendly player controls ---------- */
var playerBox = document.querySelector('.player-box');
var progressBar = document.getElementById('progress');
var scrubbing = false, scrubRatio = 0, hideTimer = null;
var tip = document.createElement('div'); tip.className = 'seek-tip'; progressBar.appendChild(tip);
var flashEl = document.createElement('div'); flashEl.className = 'skip-flash'; playerBox.appendChild(flashEl);
function showControls(){
  playerBox.classList.remove('ui-hide');
  clearTimeout(hideTimer);
  hideTimer = setTimeout(function(){
    if(!video.paused && !scrubbing) playerBox.classList.add('ui-hide');
  }, 3200);
}
['pointermove','pointerdown','keydown'].forEach(function(ev){ playerBox.addEventListener(ev, showControls); });
video.addEventListener('pause', function(){ playerBox.classList.remove('ui-hide'); });
video.addEventListener('play', showControls);
video.addEventListener('waiting', function(){ playerBox.classList.add('buffering'); });
['playing','canplay','seeked','pause'].forEach(function(ev){ video.addEventListener(ev, function(){ playerBox.classList.remove('buffering'); }); });

function ratioAt(e){
  var r = progressBar.getBoundingClientRect();
  return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
}
function scrubTo(ratio){
  scrubRatio = ratio;
  var t = ratio * (video.duration || 0);
  document.getElementById('progressFill').style.width = (ratio * 100) + '%';
  document.getElementById('timeLabel').textContent = fmt(t) + ' / ' + fmt(video.duration);
  tip.textContent = fmt(t);
  tip.style.left = (ratio * 100) + '%';
}
progressBar.style.touchAction = 'none';
progressBar.addEventListener('pointerdown', function(e){
  if(!isFinite(video.duration) || !video.duration) return;
  scrubbing = true; progressBar.classList.add('drag'); showControls();
  try{ progressBar.setPointerCapture(e.pointerId); }catch(x){}
  scrubTo(ratioAt(e)); e.preventDefault();
});
progressBar.addEventListener('pointermove', function(e){ if(scrubbing) scrubTo(ratioAt(e)); });
function endScrub(e, commit){
  if(!scrubbing) return;
  scrubbing = false; progressBar.classList.remove('drag');
  if(commit && isFinite(video.duration) && video.duration) video.currentTime = scrubRatio * video.duration; /* seek once, on release */
  showControls();
}
progressBar.addEventListener('pointerup', function(e){ endScrub(e, true); });
progressBar.addEventListener('pointercancel', function(e){ endScrub(e, false); });

/* Tap: show/hide play. Double-tap left/right: back/forward 10s. */
var lastTap = 0, tapTimer = null;
function flashSkip(txt, side){
  flashEl.textContent = txt; flashEl.className = 'skip-flash show ' + side;
  clearTimeout(flashEl._t); flashEl._t = setTimeout(function(){ flashEl.className = 'skip-flash'; }, 650);
}
video.addEventListener('click', function(e){
  var now = Date.now(), r = video.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
  if(now - lastTap < 320){
    clearTimeout(tapTimer); lastTap = 0;
    if(x < 0.4){ seekBy(-10); flashSkip('\u221210', 'left'); }
    else if(x > 0.6){ seekBy(10); flashSkip('+10', 'right'); }
    else togglePlay();
    return;
  }
  lastTap = now;
  tapTimer = setTimeout(function(){ togglePlay(); showControls(); }, 260);
});

/* Fullscreen: real fullscreen API, iPhone native fallback, then CSS pseudo-fullscreen */
var pseudoFs = false;
function nativeFsEl(){ return document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement; }
function inFs(){ return !!nativeFsEl() || pseudoFs; }
function lockLandscape(){ try{ if(screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function(){}); }catch(x){} }
function unlockOrient(){ try{ if(screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); }catch(x){} }
function setPseudoFs(on){
  pseudoFs = on;
  playerBox.classList.toggle('pseudo-fs', on);
  document.documentElement.classList.toggle('pseudo-fs-on', on);
  syncFsIcons();
}
function syncFsIcons(){
  var on = inFs();
  document.querySelectorAll('.fs-toggle').forEach(function(b){ b.classList.toggle('is-fs', on); b.setAttribute('aria-label', on ? 'خروج من ملء الشاشة' : 'ملء الشاشة'); });
}
function exitFs(){
  if(pseudoFs) setPseudoFs(false);
  var ex = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
  if(nativeFsEl() && ex){ try{ var p = ex.call(document); if(p && p.catch) p.catch(function(){}); }catch(x){} }
  unlockOrient(); syncFsIcons();
}
function enterFs(){
  var req = playerBox.requestFullscreen || playerBox.webkitRequestFullscreen || playerBox.msRequestFullscreen;
  function fallback(){
    if(video.webkitEnterFullscreen && !/iPad/.test(navigator.userAgent) && /iPhone|iPod/.test(navigator.userAgent)){ try{ video.webkitEnterFullscreen(); return; }catch(x){} }
    setPseudoFs(true); lockLandscape();
  }
  if(req){
    try{
      var pr = req.call(playerBox);
      Promise.resolve(pr).then(function(){ lockLandscape(); syncFsIcons(); }).catch(fallback);
    }catch(x){ fallback(); }
  } else fallback();
}
function toggleFs(){ if(inFs()) exitFs(); else enterFs(); showControls && showControls(); }
document.querySelectorAll('.fs-toggle').forEach(function(b){
  b.addEventListener('click', function(e){ e.stopPropagation(); toggleFs(); });
  b.addEventListener('dblclick', function(e){ e.stopPropagation(); });
});
['fullscreenchange','webkitfullscreenchange'].forEach(function(ev){
  document.addEventListener(ev, function(){ if(!nativeFsEl()) unlockOrient(); syncFsIcons(); });
});
/* Rotating a phone to landscape while watching goes fullscreen; back to portrait leaves it */
function onRotate(){
  if(!playerOverlay.classList.contains('open')) return;
  var land = window.innerWidth > window.innerHeight && window.innerHeight < 520;
  if(land && !inFs()) setPseudoFs(true);
  else if(!land && pseudoFs) setPseudoFs(false);
}
window.addEventListener('orientationchange', function(){ setTimeout(onRotate, 250); });
window.addEventListener('resize', function(){ setTimeout(onRotate, 100); });
document.addEventListener('keydown', function(e){ if(e.key==='Escape' && pseudoFs){ setPseudoFs(false); e.stopPropagation(); } }, true);
var speeds = [1, 1.25, 1.5, 2, 0.5], speedIdx = 0;
document.getElementById('speedBtn').addEventListener('click', function(){
  speedIdx = (speedIdx + 1) % speeds.length;
  video.playbackRate = speeds[speedIdx];
  this.textContent = speeds[speedIdx] + 'x';
});
document.getElementById('muteBtn').addEventListener('click', function(){
  video.muted = !video.muted;
  document.getElementById('volIcon').style.display = video.muted ? 'none' : '';
  document.getElementById('muteIcon').style.display = video.muted ? '' : 'none';
});
document.addEventListener('keydown', function(e){
  if(!playerOverlay.classList.contains('open')) return;
  if(e.key === ' '){ e.preventDefault(); togglePlay(); }
  if(e.key === 'ArrowLeft') video.currentTime = Math.max(0, video.currentTime - 10);
  if(e.key === 'ArrowRight') video.currentTime = Math.min(video.duration || 0, video.currentTime + 10);
});
syncPlayUI();
syncListUI();

/* Poster fallback: any poster that fails to load shows a dark card with the title */
document.addEventListener('error', function(e){
  var img = e.target;
  if(!img || img.tagName !== 'IMG' || img.dataset.fb) return;
  var holder = img.closest('.poster, .trend-poster, .sheet-hero, .pick, .deck-card');
  if(!holder) return;
  img.dataset.fb = '1';
  img.style.visibility = 'hidden';
  holder.classList.add('poster-fallback');
  holder.setAttribute('data-title', (img.getAttribute('alt') || '').replace('بوستر فيلم ', ''));
}, true);
/* Random action */
(function(){
  document.getElementById('bnRandom').addEventListener('click', function(){
    randomFilm();
  });
  document.getElementById('navRandom').addEventListener('click', function(e){ e.preventDefault(); document.getElementById('bnRandom').click(); });
})();
/* ---------- Pages: hash routing (#/, #/movies/<key>, #/swipe, #/list) ---------- */
function route(){
  var p = (location.hash || '').replace(/^#\/?/, '').split('/');
  var watchId = null;
  if(p[0]==='watch' && byId[p[1]] && hasVideo(byId[p[1]])){
    if(window.__homeDone){ showWatch(p[1]); return; }
    watchId = p[1]; p = [''];
  } else if(playerOverlay.classList.contains('open')) closePlayerUI();
  var view = 'home', col = 'all';
  if(p[0]==='movies'){ view = 'browse'; col = colByKey(p[1]) ? p[1] : 'all'; }
  else if(p[0]==='list'){ view = 'browse'; col = 'list'; }
  else if(p[0]==='swipe'){ view = 'swipe'; }
  curView = view; activeCol = col; showMyListOnly = (col==='list');
  document.querySelectorAll('[data-v]').forEach(function(el){ el.hidden = el.getAttribute('data-v') !== view; });
  var si = document.getElementById('searchInput');
  if(view !== 'browse' && (searchTerm || si.value)){ searchTerm = ''; si.value = ''; }
  var navKey = col==='list' ? 'list' : view==='browse' ? ((col==='animation'||col==='short') ? col : 'browse') : view;
  document.querySelectorAll('[data-nav]').forEach(function(a){ a.classList.toggle('active', a.getAttribute('data-nav')===navKey); });
  if(view === 'browse'){
    var isList = col==='list', c = colByKey(col);
    document.getElementById('browseTitle').textContent = isList ? 'قائمتي' : (col==='all' ? 'الأفلام' : c.label==='قصيرة' ? 'أفلام قصيرة' : c.label);
    document.getElementById('browseSub').textContent = isList ? listSubText() : (col==='all' ? 'ابحث بالاسم من فوق، أو اختار قسم' : c.sub);
    var tabs = document.getElementById('catTabs'); tabs.hidden = isList;
    tabs.querySelectorAll('.cat-tab').forEach(function(t){ t.classList.toggle('active', t.getAttribute('data-cat')===col); });
    var at = tabs.querySelector('.active');
    if(at && !isList){ var fit = function(){ at.scrollIntoView({inline:'center', block:'nearest'}); }; fit(); setTimeout(fit, 250); }
    var sub = (col==='animation' || col==='short');
    document.body.classList.toggle('sub', sub);
    document.getElementById('pageHead').hidden = !sub;
    var THEME = {short:{t:'أفلام قصيرة',s:''}, animation:{t:'أنيميشن',s:'رسوم متحركة للكل'}};
    var th = (col==='short'||col==='animation') ? THEME[col] : null;
    if(th){ document.body.setAttribute('data-page', col); document.getElementById('tbTitle').textContent = th.t; document.getElementById('tbSub').textContent = th.s; document.getElementById('tbCount').textContent = MOVIES.filter(c.f).length + ' فيلم'; }
    else document.body.removeAttribute('data-page');
    document.getElementById('themeBanner').hidden = !th;
    if(sub){
      document.getElementById('pageTitle').textContent = document.getElementById('browseTitle').textContent;
      document.getElementById('pageCount').textContent = MOVIES.filter(c.f).length + ' فيلم';
    }
    renderFeature(col);
    renderGrid();
  } else { document.body.classList.remove('sub'); document.body.removeAttribute('data-page'); document.getElementById('themeBanner').hidden = true; renderFeature(null); }
  if(view === 'swipe') startSwipe();
  syncListUI();
  window.scrollTo(0, 0);
  window.__homeDone = 1;
  if(watchId) showWatch(watchId);
}
var navCount = 0;
window.addEventListener('hashchange', function(){ navCount++; route(); });
document.getElementById('pageBack').addEventListener('click', function(){
  if(navCount > 0) history.back(); else location.replace('#/');
});
route();

/* ---------- Carousel rails: arrows, whole cards per view ---------- */
(function(){
  function setup(grid){
    if(grid.parentNode.classList.contains('rail')) return;
    var rail=document.createElement('div'); rail.className='rail';
    grid.parentNode.insertBefore(rail,grid); rail.appendChild(grid);
    var prev=document.createElement('button'), next=document.createElement('button');
    prev.className='rail-btn rail-prev'; next.className='rail-btn rail-next';
    prev.type=next.type='button'; prev.setAttribute('aria-label','السابق'); next.setAttribute('aria-label','التالي');
    prev.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22"><path d="M9 6l6 6-6 6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" transform="translate(24 0) scale(-1 1)"/></svg>';
    next.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22"><path d="M9 6l6 6-6 6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    rail.appendChild(prev); rail.appendChild(next);
    function dirSign(){ return getComputedStyle(grid).direction==='rtl' ? -1 : 1; }
    function page(){ return grid.clientWidth; }
    prev.addEventListener('click',function(){ grid.scrollBy({left:-dirSign()*page(),behavior:'smooth'}); });
    next.addEventListener('click',function(){ grid.scrollBy({left:dirSign()*page(),behavior:'smooth'}); });
    function upd(){
      var max=grid.scrollWidth-grid.clientWidth, pos=Math.abs(grid.scrollLeft);
      prev.classList.toggle('off',pos<4); next.classList.toggle('off',pos>max-4);
      rail.classList.toggle('no-scroll',max<4);
    }
    grid.addEventListener('scroll',upd,{passive:true}); window.addEventListener('resize',upd); upd(); setTimeout(upd,600);
  }
  function all(){ document.querySelectorAll('.trend-grid').forEach(setup); }
  all(); setTimeout(all,300); setTimeout(all,1200);
})();
