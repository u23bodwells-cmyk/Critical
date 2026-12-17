/* ===== Memory black hole: see what you have learnt ===== */
/* "Orbit": every finished lesson is a star, brighter and further out the better you remember it. Data, page and UI live here;
   the 3D scene is orbit.js (window.CRIT_ORBIT), loaded the first time the tab opens. If it is missing or fails, the List view is used. */
var ORBIT=(function(){
 var INTV=[1,3,7,14,30,60],SUBJ=['GCSE','Maths','Theory','Calculus','Quantum','A-level'];
 var TSUB={maths:'Maths',theory:'Theory',calc:'Calculus',qm:'Quantum',gp:'GCSE',gc:'GCSE',gm:'GCSE',gcs:'GCSE',am:'A-level',ap:'A-level',ac:'A-level'};
 var FADE=0.35,STRONG=0.75;
 function D12(s){return new Date(s+'T12:00:00')}
 function dBetween(a,b){return Math.round((D12(b)-D12(a))/864e5)}
 function dAdd(s,n){var d=D12(s);d.setDate(d.getDate()+n);return dstr(d)}
 var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 function fmtD(s){if(!s)return '\u2014';var d=D12(s);return d.getDate()+' '+MON[d.getMonth()]}
 function ago(s){if(!s)return '\u2014';var n=dBetween(s,today());if(n<=0)return 'Today';if(n===1)return 'Yesterday';if(n<14)return n+' days ago';if(n<60)return Math.round(n/7)+' weeks ago';return Math.round(n/30)+' months ago'}
 function calm(){try{return document.documentElement.classList.contains('neocalm')||matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}

 /* ---------- data ---------- */
 var cache=null;
 function invalidate(){cache=null}
 function build(){
  var t=today(),M=(S.mem&&typeof S.mem==='object')?S.mem:{},Wr=S.wrong||{},DA=S.doneAt||{},stars=[],dust=[],totals={},lids={};
  UNITS.forEach(function(u){u.lessons.forEach(function(l){lids[l.id]=1})});
  var wc={};Object.keys(Wr).forEach(function(k){if(!Wr[k])return;var b=k.split('#')[0];if(!lids[b]&&b.charAt(0)==='F'&&lids[b.slice(1)])b=b.slice(1);wc[b]=(wc[b]||0)+1});
  var nx=null;try{var na=nextAction(curMode());if(na&&na.t!=='follow'&&na.t!=='test'&&UNITS[na.ui]&&UNITS[na.ui].lessons[na.li])nx=UNITS[na.ui].lessons[na.li].id}catch(e){}
  var fallbackNext=null;
  UNITS.forEach(function(u,ui){var sub=TSUB[trk(ui)]||'Maths';u.lessons.forEach(function(l,li){totals[sub]=(totals[sub]||0)+1;
   if(!S.done[l.id]){dust.push({lid:l.id,subject:sub,next:l.id===nx,ui:ui,li:li,title:l.title});return}
   var sum=0,n=0,cards=0,last=null,anyDue=false;
   (l.cards||[]).forEach(function(c,ci){if(!c||'QNO'.indexOf(c.t)<0)return;cards++;var e=M[l.id+'#'+ci];if(!e)return;
    var b=Math.max(0,Math.min(INTV.length-1,e[0]||0)),ls=dAdd(e[1],-INTV[b]),days=Math.max(0,dBetween(ls,t)),stab=INTV[b]*1.4;
    sum+=Math.exp(-days/stab);n++;if(!last||ls>last)last=ls;if(e[1]<=t)anyDue=true});
   var w=wc[l.id]||0,s,unknown=false,da=DA[l.id]||null;
   if(n){s=sum/n}else if(da){s=Math.exp(-Math.max(0,dBetween(da,t))/3);last=da}else{s=0.55;unknown=true}
   s=Math.max(0,Math.min(1,s*Math.pow(0.85,Math.min(3,w))));
   if(!n&&da&&dBetween(da,t)>=1)anyDue=true;
   stars.push({lid:l.id,ui:ui,li:li,subject:sub,title:l.title,unit:u.title,learntAt:da,lastSeen:last,strength:s,fading:s<FADE,strong:s>=STRONG,due:anyDue,unknown:unknown,cards:cards,wrong:w,next:false})})});
  if(!dust.some(function(d){return d.next})&&dust.length){var m=dust.filter(function(d){return d.subject===(TSUB[curMode()]||'Maths')})[0]||dust[0];m.next=true}
  return {stars:stars,dust:dust,totals:totals,subjects:SUBJ}}
 function orbitData(){if(cache&&Date.now()-cache.t<3000)return cache.v;var v=build();cache={t:Date.now(),v:v};return v}
 window.orbitData=orbitData;

 /* record the first time a lesson is finished */
 var _fin=finish;finish=function(){var id=null;try{if(typeof P!=='undefined'&&P&&P.mode==='lesson'&&!P.finished&&UNITS[P.ui]){var lid=UNITS[P.ui].lessons[P.li].id;if(!S.done[lid])id=lid}}catch(e){}
  var r=_fin.apply(this,arguments);try{if(id&&S.done[id]&&!(S.doneAt&&S.doneAt[id])){if(!S.doneAt||typeof S.doneAt!=='object')S.doneAt={};S.doneAt[id]=today();save()}invalidate()}catch(e){}return r};

 /* ---------- page + tab ---------- */
 var main=document.querySelector('main');if(main&&!document.getElementById('page-orbit')){var sec=document.createElement('section');sec.className='page';sec.id='page-orbit';sec.setAttribute('aria-label','Orbit');main.appendChild(sec)}
 var tabs=document.querySelector('.tabs');if(tabs&&!tabs.querySelector('[data-p=orbit]')){var tb=document.createElement('button');tb.className='tab';tb.dataset.p='orbit';tb.textContent='Orbit';tb.onclick=function(){showPage('orbit')};var rv=tabs.querySelector('[data-p=review]');tabs.insertBefore(tb,rv?rv.nextSibling:tabs.querySelector('[data-p=ref]'))}

 /* ---------- state ---------- */
 var V={view:'scene',filter:'all',subject:null,q:'',sel:null,handle:null,loading:false,failed:false,built:false,mounted:null,prevStr:null};
 try{var sv=localStorage.getItem('critical_orbit_view');if(sv==='list'||sv==='scene')V.view=sv}catch(e){}
 function $o(id){return document.getElementById(id)}
 function pg(){return $o('page-orbit')}
 function match(s){
  if(V.subject&&s.subject!==V.subject)return false;
  if(V.filter==='fading'&&!s.fading)return false;if(V.filter==='strong'&&!s.strong)return false;if(V.filter==='due'&&!s.due)return false;
  if(V.q){var q=V.q.toLowerCase();if((s.title+' '+s.unit+' '+s.subject).toLowerCase().indexOf(q)<0)return false}return true}
 function shown(){return orbitData().stars.filter(match).sort(function(a,b){return a.strength-b.strength})}
 function pct(s){return Math.round(s*100)}
 function status(s){return (s.fading?'Fading':s.strong?'Strong':'Steady')+(s.unknown?' (unknown)':'')+(s.due?' \u00b7 due':'')}
 function cellsBar(v){var n=Math.round(v*20),h='';for(var i=0;i<20;i++)h+='<i'+(i<n?' class="on"':'')+'></i>';return '<span class="ob-bar" aria-hidden="true">'+h+'</span>'}

 /* ---------- css ---------- */
 var X='#page-orbit';
 var css=[
  X+'{max-width:1180px;margin:0 auto;padding:0 8px 48px;color:var(--text);font-family:var(--sans,"IBM Plex Sans",system-ui,sans-serif)}',
  X+' *{box-sizing:border-box}',
  X+' button{font:inherit;color:inherit;cursor:pointer;background:none;border:0;padding:0;border-radius:0}',
  X+' button:focus-visible,'+X+' input:focus-visible,'+X+' tr:focus-visible{outline:1px solid var(--amber,#e8a33d);outline-offset:2px}',
  X+' .ob-top{display:flex;align-items:center;gap:24px;height:56px;border-bottom:1px solid var(--line,#262a30)}',
  X+' .ob-top h2{font:600 15px/1 var(--sans,"IBM Plex Sans",sans-serif);margin:0;color:var(--text);letter-spacing:-.005em}',
  X+' .ob-tog{display:flex;border:1px solid var(--line2,#3a4049)}',
  X+' .ob-tog button{padding:6px 14px;font:400 13px/1 var(--sans,sans-serif);color:var(--muted,#9c9a93)}',
  X+' .ob-tog button+button{border-left:1px solid var(--line2,#3a4049)}',
  X+' .ob-tog button[aria-pressed=true]{color:var(--text);box-shadow:inset 0 -2px 0 var(--amber,#e8a33d)}',
  X+' .ob-tog button[aria-disabled=true]{color:var(--faint);cursor:default}',
  X+' .ob-q{margin-left:auto;width:260px;max-width:40%;background:none;border:0;border-bottom:1px solid var(--line2,#3a4049);color:var(--text);font:400 13px/1.2 var(--mono,"IBM Plex Mono",monospace);padding:8px 0;border-radius:0}',
  X+' .ob-q::placeholder{color:var(--faint)}',
  X+' .ob-main{display:grid;grid-template-columns:minmax(0,1fr) 336px;align-items:start}',
  X+' .ob-stage{position:relative;min-height:560px;height:calc(100vh - 56px - 32px - 56px - 24px);max-height:820px;border-right:1px solid var(--line,#262a30);background:#000;overflow:hidden}',
  X+' .ob-stage.list{background:none;height:auto;max-height:none;overflow:visible}',
  X+' .ob-scene{position:absolute;inset:0}',
  X+' .ob-scene canvas{display:block;width:100%;height:100%;touch-action:none}',
  X+' .ob-empty{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;padding:0 24px;pointer-events:none}',
  X+' .ob-empty p{margin:0 0 16px;font:400 14px/1.5 var(--sans,sans-serif);color:var(--muted,#9c9a93)}',
  X+' .ob-empty button{pointer-events:auto}',
  X+' .ob-amber{background:var(--amber,#e8a33d)!important;color:#0d0e10!important;font:500 14px/1 var(--sans,sans-serif)!important;padding:11px 18px!important;border:0}',
  X+' .ob-ghost{border:1px solid var(--line2,#3a4049)!important;color:var(--text);font:400 14px/1 var(--sans,sans-serif)!important;padding:10px 16px!important}',
  X+' .ob-ghost:hover{border-color:var(--muted,#9c9a93)!important}',
  X+' .ob-tip{position:absolute;z-index:3;pointer-events:none;background:#0d0e10;border:1px solid var(--line2,#3a4049);padding:6px 9px;font:400 12px/1.35 var(--sans,sans-serif);color:var(--text);white-space:nowrap;max-width:260px;overflow:hidden;text-overflow:ellipsis}',
  X+' .ob-tip b{font:500 12px var(--mono,monospace);color:var(--amber,#e8a33d);margin-left:8px}',
  X+' .ob-note{position:absolute;left:16px;bottom:12px;font:400 12px var(--mono,monospace);color:var(--faint)}',
  X+' .ob-side{padding:0 0 0 24px;min-width:0}',
  X+' .ob-sec{padding:16px 0;border-bottom:1px solid var(--line,#262a30)}',
  X+' .ob-h{font:400 12px/1 var(--mono,monospace);color:var(--faint);margin:0 0 12px}',
  X+' .ob-filt{display:flex;gap:18px}',
  X+' .ob-filt button{font:400 13px/1 var(--sans,sans-serif);color:var(--muted,#9c9a93);padding:6px 0;border-bottom:2px solid transparent}',
  X+' .ob-filt button[aria-pressed=true]{color:var(--text);border-bottom-color:var(--amber,#e8a33d)}',
  X+' .ob-sub{display:block;width:100%;text-align:left;padding:9px 0 8px;border-top:1px solid var(--line,#262a30)}',
  X+' .ob-sub:first-of-type{border-top:0}',
  X+' .ob-sub .r{display:grid;grid-template-columns:1fr auto auto;gap:14px;align-items:baseline;font:400 13px var(--sans,sans-serif)}',
  X+' .ob-sub .r span+span,'+X+' .ob-sub .r span+span+span{font:400 12px var(--mono,monospace);color:var(--muted,#9c9a93);font-variant-numeric:tabular-nums}',
  X+' .ob-sub .r .fd{color:var(--amber,#e8a33d)}',
  X+' .ob-sub[aria-pressed=true] .r span:first-child{color:var(--amber,#e8a33d)}',
  X+' .ob-strip{display:flex;flex-wrap:wrap;gap:2px;margin-top:8px;line-height:0}',
  X+' .ob-strip i{width:5px;height:5px;background:var(--faint);opacity:.4;display:block}',
  X+' .ob-strip i.d{opacity:1}',
  X+' .ob-strip i.nx{outline:1px solid var(--amber,#e8a33d);outline-offset:-1px;background:none;opacity:1}',
  X+' .ob-side.dim .ob-sub:not([aria-pressed=true]) .ob-strip{opacity:.5}',
  X+' .ob-leg p{margin:0 0 8px;font:400 12px/1.4 var(--sans,sans-serif);color:var(--muted,#9c9a93)}',
  X+' .ob-leg p:last-child{margin:0}',
  X+' .ob-leg i{display:inline-block;width:8px;height:8px;margin-right:9px;vertical-align:-0px}',
  X+' .ob-dt h3{font:600 18px/1.3 var(--sans,sans-serif);margin:0 0 4px;color:var(--text)}',
  X+' .ob-dt .sub{font:400 13px/1.4 var(--sans,sans-serif);color:var(--muted,#9c9a93);margin:0 0 16px}',
  X+' .ob-dt dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:9px 18px;font:400 12px/1.3 var(--mono,monospace)}',
  X+' .ob-dt dt{color:var(--faint)}',
  X+' .ob-dt dd{margin:0;color:var(--text);font-variant-numeric:tabular-nums}',
  X+' .ob-bar{display:inline-flex;gap:1px;margin-left:10px;vertical-align:middle}',
  X+' .ob-bar i{width:4px;height:10px;background:var(--line2,#3a4049);display:block}',
  X+' .ob-bar i.on{background:var(--amber,#e8a33d)}',
  X+' .ob-dt.fd .ob-bar i.on{background:#b5502e}',
  X+' .ob-act{display:flex;gap:10px;margin-top:20px;flex-wrap:wrap}',
  X+' .ob-x{float:right;font:400 12px var(--mono,monospace);color:var(--faint);padding:2px 0}',
  X+' .ob-x:hover{color:var(--text)}',
  /* list */
  X+' .ob-list{width:100%;border-collapse:collapse;font:400 13px/1.3 var(--sans,sans-serif)}',
  X+' .ob-list th{font:400 12px var(--mono,monospace);color:var(--faint);text-align:left;padding:10px 12px 10px 0;border-bottom:1px solid var(--line2,#3a4049);white-space:nowrap}',
  X+' .ob-list td{padding:10px 12px 10px 0;border-bottom:1px solid var(--line,#262a30);vertical-align:middle}',
  X+' .ob-list td.n{font-family:var(--mono,monospace);font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--muted,#9c9a93)}',
  X+' .ob-list tbody tr{cursor:pointer}',
  X+' .ob-list tbody tr:hover td,'+X+' .ob-list tbody tr.sel td{background:#13151a}',
  X+' .ob-list tbody tr.sel td:first-child{box-shadow:inset 2px 0 var(--amber,#e8a33d);padding-left:8px}',
  X+' .ob-list .st-f{color:var(--amber,#e8a33d)}',
  X+' .ob-list .go{font:400 13px var(--sans,sans-serif);color:var(--muted,#9c9a93);padding:2px 0;margin-right:14px;border-bottom:1px solid var(--line2,#3a4049)}',
  X+' .ob-list .go:hover{color:var(--amber,#e8a33d);border-color:var(--amber,#e8a33d)}',
  X+' .ob-list .none td{color:var(--faint);text-align:center;padding:36px 0;cursor:default}',
  /* entry rows */
  '#obProg{display:flex;align-items:baseline;gap:22px;padding:14px 0;border-bottom:1px solid var(--line,#262a30);font:400 13px var(--sans,sans-serif);grid-column:1/-1;color:var(--muted,#9c9a93)}',
  '#obProg b{font:500 14px var(--mono,monospace);color:var(--text);margin-left:6px}',
  '#obProg .t{font:600 15px var(--sans,sans-serif);color:var(--text);margin-right:auto}',
  '#obProg button,#obLearn button{font:400 13px var(--sans,sans-serif);color:var(--amber,#e8a33d);background:none;border:0;padding:0;cursor:pointer;border-bottom:1px solid transparent}',
  '#obProg button:hover,#obLearn button:hover{border-bottom-color:var(--amber,#e8a33d)}',
  '#obLearn{display:flex;align-items:baseline;gap:10px;padding:0 24px 12px;font:400 13px var(--sans,sans-serif);color:var(--muted,#9c9a93)}',
  '#obLearn b{font:500 13px var(--mono,monospace);color:var(--amber,#e8a33d)}',
  '@media (max-width:760px){'+
   X+' .ob-top{gap:12px;height:52px}'+X+' .ob-q{width:auto;flex:1;max-width:none}'+
   X+' .ob-main{display:block}'+
   X+' .ob-stage{height:62vh;min-height:360px;max-height:none;border-right:0;border-bottom:1px solid var(--line,#262a30)}'+
   X+' .ob-stage.list{height:auto;min-height:0;overflow-x:auto}'+
   X+' .ob-list{min-width:560px}'+
   X+' .ob-side{padding:0 0 84px}'+
   X+' .ob-dt.sheet{position:fixed;left:0;right:0;bottom:64px;z-index:60;background:#0d0e10;border-top:1px solid var(--line2,#3a4049);padding:16px 18px 18px;max-height:60vh;overflow:auto}'+
   '#obProg{gap:14px;flex-wrap:wrap}#obLearn{padding:0 16px 10px}}',
  '@media (prefers-reduced-motion:reduce){'+X+' *{transition:none!important;animation:none!important}}'
 ].join('\n');
 var st=document.createElement('style');st.id='orbitCss';st.textContent=css;document.head.appendChild(st);

 /* ---------- render ---------- */
 function startFirst(){try{runAction(nextAction())}catch(e){showPage('learn')}}
 function emptyHTML(){return '<div class="ob-empty"><p>Nothing in orbit yet. Every lesson you finish becomes a star here.</p><button type="button" class="ob-amber" id="obFirst">Start your first lesson</button></div>'}
 function build_(){var el=pg();if(!el)return;
  el.innerHTML='<div class="ob-top"><h2>Orbit</h2><div class="ob-tog" role="group" aria-label="View"><button type="button" id="obVS" aria-pressed="false">Scene</button><button type="button" id="obVL" aria-pressed="false">List</button></div>'+
   '<input class="ob-q" id="obQ" type="search" placeholder="Search lessons" aria-label="Search lessons" autocomplete="off" spellcheck="false"></div>'+
   '<div class="ob-main"><div class="ob-stage" id="obStage"></div><aside class="ob-side" id="obSide" aria-label="Orbit panel"></aside></div>';
  $o('obVS').onclick=function(){setView('scene')};$o('obVL').onclick=function(){setView('list')};
  var q=$o('obQ');q.value=V.q;q.oninput=function(){V.q=q.value.trim();refresh(true)};
  q.onkeydown=function(e){if(e.key==='Enter'){var a=shown()[0];if(a)select(a.lid,true);e.preventDefault()}};
  V.built=true;V.mounted=null;V.handle=V.handle;paintStage();paintSide()}
 function effView(){return (V.view==='scene'&&!V.failed)?'scene':'list'}
 function paintToggle(){var s=$o('obVS'),l=$o('obVL');if(!s)return;var ev=effView();s.setAttribute('aria-pressed',ev==='scene');l.setAttribute('aria-pressed',ev==='list');
  if(V.failed){s.setAttribute('aria-disabled','true');s.title='The 3D scene could not load'}else{s.removeAttribute('aria-disabled');s.removeAttribute('title')}}
 function setView(v){if(v==='scene'&&V.failed){V.failed=false;V.mounted=null;V.loadTried=false}V.view=v;try{localStorage.setItem('critical_orbit_view',v)}catch(e){}paintStage();paintToggle()}

 function paintStage(){var stage=$o('obStage');if(!stage)return;paintToggle();var d=orbitData();
  if(effView()==='scene'){stage.classList.remove('list');
   if(V.handle&&V.mounted===stage.firstChild&&stage.firstChild)return;
   stage.innerHTML='<div class="ob-scene" id="obScene" role="img" aria-label="'+escH(summary())+'"></div><div class="ob-tip" id="obTip" hidden></div>'+(d.stars.length?'':emptyHTML())+'<span class="ob-note" id="obNote"></span>';
   wireEmpty();loadScene();return}
  stage.classList.add('list');if(V.handle){try{V.handle.destroy()}catch(e){}V.handle=null}V.mounted=null;
  var rows=shown(),h;
  if(!d.stars.length){h='<table class="ob-list"><tbody><tr class="none"><td>Nothing in orbit yet. Every lesson you finish becomes a star here.<br><br><button type="button" class="ob-amber" id="obFirst">Start your first lesson</button></td></tr></tbody></table>'}
  else{h='<table class="ob-list"><thead><tr><th scope="col">Lesson</th><th scope="col">Subject</th><th scope="col">Strength</th><th scope="col">Last seen</th><th scope="col">Status</th><th scope="col"><span style="position:absolute;left:-9999px">Actions</span></th></tr></thead><tbody>'+
   (rows.length?rows.map(function(s){return '<tr tabindex="0" data-lid="'+escH(s.lid)+'"'+(V.sel===s.lid?' class="sel"':'')+'><td>'+escH(s.title)+'</td><td class="n">'+escH(s.subject)+'</td><td class="n">'+pct(s.strength)+'%</td><td class="n">'+escH(ago(s.lastSeen))+'</td><td class="n'+(s.fading?' st-f':'')+'">'+escH(status(s))+'</td><td class="n"><button type="button" class="go" data-r="'+escH(s.lid)+'">Review</button><button type="button" class="go" data-o="'+escH(s.lid)+'">Open</button></td></tr>'}).join(''):'<tr class="none"><td colspan="6">No lessons match.</td></tr>')+'</tbody></table>'}
  stage.innerHTML=h;wireEmpty();
  [].forEach.call(stage.querySelectorAll('tbody tr[data-lid]'),function(tr){var go=function(){select(tr.dataset.lid,false)};tr.onclick=go;tr.onkeydown=function(e){if(e.key==='Enter'&&e.target===tr){go()}}});
  [].forEach.call(stage.querySelectorAll('[data-r]'),function(b){b.onclick=function(e){e.stopPropagation();reviewNow(b.dataset.r)}});
  [].forEach.call(stage.querySelectorAll('[data-o]'),function(b){b.onclick=function(e){e.stopPropagation();openLesson(b.dataset.o)}})}
 function wireEmpty(){var b=$o('obFirst');if(b)b.onclick=startFirst}
 function summary(){var d=orbitData(),f=d.stars.filter(function(s){return s.fading}).length;return 'Orbit: '+d.stars.length+' lessons learnt shown as stars, '+f+' fading, '+d.dust.length+' not learnt yet.'}

 function paintSide(){var side=$o('obSide');if(!side)return;var d=orbitData(),sel=V.sel&&d.stars.filter(function(s){return s.lid===V.sel})[0],h='';
  if(sel){var phone=innerWidth<=760;h+='<div class="ob-dt'+(sel.fading?' fd':'')+(phone?' sheet':' ob-sec')+'" id="obDt" role="region" aria-label="Lesson detail"><button type="button" class="ob-x" id="obX" aria-label="Close detail">Close</button><h3>'+escH(sel.title)+'</h3><p class="sub">'+escH(sel.subject)+' \u00b7 '+escH(sel.unit)+'</p>'+
   '<dl><dt>Learnt</dt><dd>'+escH(fmtD(sel.learntAt))+'</dd><dt>Last seen</dt><dd>'+escH(sel.lastSeen?fmtD(sel.lastSeen)+' ('+ago(sel.lastSeen).toLowerCase()+')':'\u2014')+'</dd><dt>Strength</dt><dd>'+pct(sel.strength)+'%'+(sel.unknown?' (unknown)':'')+cellsBar(sel.strength)+'</dd><dt>Cards</dt><dd>'+sel.cards+' \u00b7 wrong '+sel.wrong+'</dd></dl>'+
   '<div class="ob-act"><button type="button" class="ob-amber" id="obRev">Review now</button><button type="button" class="ob-ghost" id="obOpen">Open lesson</button></div></div>'}
  var subs=SUBJ.map(function(sj){var st=d.stars.filter(function(s){return s.subject===sj}),ds=d.dust.filter(function(x){return x.subject===sj}),tot=st.length+ds.length,fd=st.filter(function(s){return s.fading}).length;
   var cells=st.slice().sort(function(a,b){return a.ui-b.ui||a.li-b.li}).map(function(s){return '<i class="d" data-lid="'+escH(s.lid)+'" title="'+escH(s.title+' \u00b7 '+pct(s.strength)+'%')+'" style="background:'+col(s.strength)+'"></i>'}).join('')+ds.sort(function(a,b){return a.ui-b.ui||a.li-b.li}).map(function(x){return '<i'+(x.next?' class="nx"':'')+' title="'+escH(x.title)+'"></i>'}).join('');
   return '<button type="button" class="ob-sub" data-sj="'+sj+'" aria-pressed="'+(V.subject===sj)+'"><span class="r"><span>'+sj+'</span><span>'+st.length+'/'+tot+'</span><span'+(fd?' class="fd"':'')+'>'+fd+' fading</span></span><span class="ob-strip" aria-hidden="true">'+cells+'</span></button>'}).join('');
  h+='<div class="ob-sec"><div class="ob-filt" role="group" aria-label="Filter">'+[['all','All'],['fading','Fading'],['strong','Strong'],['due','Due']].map(function(f){return '<button type="button" data-f="'+f[0]+'" aria-pressed="'+(V.filter===f[0])+'">'+f[1]+'</button>'}).join('')+'</div></div>'+
   '<div class="ob-sec"><p class="ob-h">Subjects \u00b7 learnt/total \u00b7 fading</p>'+subs+'</div>'+
   '<div class="ob-sec ob-leg"><p><i style="background:#e8a33d"></i>Brighter and further out: remembered</p><p><i style="background:#8a3a22"></i>Dim and red, sinking in: fading</p><p><i style="background:#4d544f"></i>Grey dust: not learnt yet</p></div>';
  side.innerHTML=h;
  var x=$o('obX');if(x)x.onclick=function(){select(null)};var r=$o('obRev');if(r)r.onclick=function(){reviewNow(sel.lid)};var o=$o('obOpen');if(o)o.onclick=function(){openLesson(sel.lid)};
  [].forEach.call(side.querySelectorAll('[data-f]'),function(b){b.onclick=function(){V.filter=b.dataset.f;refresh(true)}});
  [].forEach.call(side.querySelectorAll('[data-sj]'),function(b){b.onclick=function(){V.subject=V.subject===b.dataset.sj?null:b.dataset.sj;refresh(true)}});
  [].forEach.call(side.querySelectorAll('.ob-strip i.d'),function(c){c.style.cursor='pointer';c.onclick=function(e){e.stopPropagation();select(c.dataset.lid,true)}})}
 function col(s){return s>=STRONG?'#e8a33d':s>=FADE?'#c9803a':'#8a3a22'}

 function applyFilter(){if(!V.handle)return;var any=V.filter!=='all'||V.q,ids=any?shown().map(function(s){return s.lid}):null;try{V.handle.filter({subject:V.subject,ids:ids})}catch(e){}}
 function refresh(keepSel){paintSide();if(effView()==='list')paintStage();else applyFilter()}
 function select(lid,fromUI){V.sel=lid||null;paintSide();if(effView()==='list'){[].forEach.call(document.querySelectorAll('#obStage tbody tr[data-lid]'),function(tr){tr.classList.toggle('sel',tr.dataset.lid===V.sel)})}
  else if(V.handle&&fromUI!==2){try{V.handle.select(V.sel)}catch(e){}}
  if(V.sel&&innerWidth>760){var d=$o('obDt');if(d&&d.scrollIntoView&&!calm())try{d.scrollIntoView({block:'nearest'})}catch(e){}}}
 function openLesson(lid){var L=lessonById(lid);if(L)startLesson(L.ui,L.li)}
 function reviewNow(lid){var L=lessonById(lid);if(!L)return;var l=L.l,cs=[];
  (l.cards||[]).forEach(function(c,ci){if(!c||'QNO'.indexOf(c.t)<0)return;var k=l.id+'#'+ci,e=(S.mem||{})[k],x=Object.assign({},c);x._key=k;x._src=L.u.title+' \u00b7 '+l.title;x._mem=1;cs.push([e?e[0]:-1,ci,x])});
  if(!cs.length){toast('\ud83e\udde0','No questions in this lesson','Open it to go over it again','');return}
  cs.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});cs=cs.slice(0,10).map(function(c){return c[2]});
  var before={};orbitData().stars.forEach(function(s){before[s.lid]=s.strength});V.prevStr=before;V.revLid=lid;invalidate();
  sessGo({title:'Review: '+l.title,icon:'\ud83e\udde0',doneTitle:'Reviewed',color:L.u.color,cards:cs,onDone:function(){invalidate();return 'It will stay in orbit longer now.'}})}
 var _cp=closePlayer;closePlayer=function(){var r=_cp.apply(this,arguments);try{if(V.prevStr&&PAGE==='orbit'){var old=V.prevStr;V.prevStr=null;invalidate();setTimeout(function(){after(old)},60)}else if(V.prevStr){V.prevStr=null}}catch(e){}return r};
 function after(old){var d=orbitData(),ch={};d.stars.forEach(function(s){if(old[s.lid]!=null&&Math.abs(old[s.lid]-s.strength)>0.005)ch[s.lid]=old[s.lid]});
  paintSide();if(effView()==='list'){paintStage();return}
  if(V.handle){try{V.handle.setData(feed(d))}catch(e){}applyFilter();if(Object.keys(ch).length)try{V.handle.animateStrength(ch,calm()?0:1200)}catch(e){}}}

 /* ---------- scene ---------- */
 function feed(d){return {stars:d.stars.map(function(s){return {lid:s.lid,subject:s.subject,title:s.title,strength:s.strength,next:false}}),dust:d.dust.map(function(x){return {lid:x.lid,subject:x.subject,next:!!x.next}})}}
 function fail(msg){V.failed=true;V.loading=false;V.mounted=null;if(V.handle){try{V.handle.destroy()}catch(e){}V.handle=null}try{if(window.console&&msg)console.warn('Orbit scene unavailable: '+msg)}catch(e){}if(pg()&&pg().classList.contains('show'))paintStage()}
 function loadScene(){
  if(V.handle||V.loading)return;
  if(window.CRIT_ORBIT)return mountScene();
  if(V.loadTried)return fail('orbit.js missing');V.loadTried=true;V.loading=true;
  var s=document.createElement('script'),v=String(typeof APPV!=='undefined'?APPV:'0').split(' ')[0];window.CRIT_ORBIT_V=v;s.src='orbit.js?v='+encodeURIComponent(v);
  s.onload=function(){V.loading=false;if(window.CRIT_ORBIT)mountScene();else fail('no CRIT_ORBIT')};
  s.onerror=function(){s.remove();fail('load error')};document.head.appendChild(s)}
 function mountScene(){var c=$o('obScene');if(!c||V.handle)return;var o=window.CRIT_ORBIT;V.loading=true;
  Promise.resolve(o&&o.ready).then(function(){V.loading=false;c=$o('obScene');if(!c||effView()!=='scene'||V.handle)return;var d=orbitData(),f=feed(d);
   var h=o.mount(c,{stars:f.stars,dust:f.dust,subjects:SUBJ,calm:calm(),
    onSelect:function(lid){if((lid||null)!==V.sel){V.sel=lid||null;paintSide()}},
    onHover:function(lid,x,y){tip(lid,x,y)}});
   if(!h||h.mode==='list'||h.mode==='none'){try{h&&h.destroy&&h.destroy()}catch(e){}return fail('no renderer')}
   V.handle=h;V.mounted=$o('obStage').firstChild;var n=$o('obNote');if(n&&h.mode==='2d')n.textContent='2D view';
   applyFilter();if(V.sel)try{h.select(V.sel)}catch(e){}
   if(!(pg()&&pg().classList.contains('show')))try{h.pause()}catch(e){}
  }).catch(function(e){V.loading=false;fail(e&&e.message||'mount failed')})}
 function tip(lid,x,y){var t=$o('obTip');if(!t)return;if(!lid){t.hidden=true;return}var s=orbitData().stars.filter(function(a){return a.lid===lid})[0];if(!s){t.hidden=true;return}
  t.innerHTML=escH(s.title)+'<b>'+pct(s.strength)+'%</b>';t.hidden=false;var st=$o('obStage'),w=st.clientWidth,tw=t.offsetWidth;t.style.left=Math.max(8,Math.min(w-tw-8,x+14))+'px';t.style.top=Math.max(8,y-34)+'px'}

 /* ---------- show / hide ---------- */
 function show(){invalidate();if(!V.built||!pg().firstChild)build_();else{paintStage();paintSide()}
  if(V.handle){try{V.handle.resume();V.handle.resize()}catch(e){}var d=orbitData();try{V.handle.setData(feed(d))}catch(e){}applyFilter()}}
 function hide(){if(V.handle){try{V.handle.pause()}catch(e){}}}
 var _sp=showPage;showPage=function(p){var r=_sp.apply(this,arguments);try{if(p==='orbit')show();else hide()}catch(e){if(window.console)console.error(e)}return r};
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&PAGE==='orbit'&&V.sel&&!document.querySelector('#player.open')){var a=document.activeElement;select(null);if(a&&a.id==='obQ')a.blur()}});
 var rzT=0;window.addEventListener('resize',function(){clearTimeout(rzT);rzT=setTimeout(function(){if(PAGE!=='orbit')return;if(V.handle)try{V.handle.resize()}catch(e){}paintSide()},150)});

 /* ---------- entry points ---------- */
 function counts(){var d=orbitData();return {n:d.stars.length,f:d.stars.filter(function(s){return s.fading}).length}}
 function goOrbit(f){V.filter=f||'all';V.subject=null;V.q='';V.sel=null;if(V.built)build_();showPage('orbit')}
 var _rr=renderReview;renderReview=function(){var r=_rr.apply(this,arguments);try{var el=$o('page-review'),old=$o('obProg');if(old)old.remove();if(!el)return r;var c=counts(),row=document.createElement('div');row.id='obProg';
   row.innerHTML='<span class="t">Orbit</span><span>Stars<b>'+c.n+'</b></span><span>Fading<b>'+c.f+'</b></span><button type="button" id="obProgGo">Open orbit</button>';
   var first=el.querySelector(':scope > .card');if(first&&first.nextSibling)el.insertBefore(row,first.nextSibling);else el.appendChild(row);
   $o('obProgGo').onclick=function(){goOrbit('all')}}catch(e){if(window.console)console.error(e)}return r};
 var _rl=renderLearn;renderLearn=function(){var r=_rl.apply(this,arguments);try{var el=$o('page-learn'),old=$o('obLearn');if(old)old.remove();if(!el)return r;var c=counts();if(c.f>0){var row=document.createElement('div');row.id='obLearn';
   row.innerHTML='<button type="button" id="obLearnGo" aria-label="'+c.f+' fading, open Orbit">Fading '+c.f+'</button>';
   var at=$o('memCard')||$o('motCard')||el.querySelector('.hero');if(at&&at.parentNode)at.parentNode.insertBefore(row,at.nextSibling);else el.insertBefore(row,el.firstChild);
   $o('obLearnGo').onclick=function(){goOrbit('fading')}}}catch(e){if(window.console)console.error(e)}return r};

 return {data:orbitData,view:V,select:select,go:goOrbit,invalidate:invalidate};
})();
