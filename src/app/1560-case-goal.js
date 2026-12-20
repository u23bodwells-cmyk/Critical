/* ===== Case goal: the level's case file is the mission from lesson 1, and closing it is a big moment ===== */
/* A level with a case file shows it at the top of Learn from the very first lesson, as the level's mission:
   a path from lessons → test → video → 7 project days → case closed, one redacted clue per lesson that
   finishing the lesson decrypts (the lesson's done screen says so), the badge you'll earn (locked until
   then), and a sneak peek at the briefing with the Day 7 3D model running live. Closing the case plays a
   finale: the case is verified line by line, stamped CASE CLOSED, the badge is revealed with your grade,
   and the next case is set as the new target. A case can add badge {name, icon}, clues [one per lesson,
   in order] and promise [what you'll prove]; without them the lesson titles and day titles are used. */
var GOAL=(function(){
 var GC={'A*':CFK().acc,'A':CFK().acc,'B':'#c9d6ff','C':'#e7a873','D':'#e7a873'};
 function E(s){return CF.esc(s)}
 function o(c){return CF._st(c)}
 function lessons(c){try{return allLessons(c.track,c.level)}catch(e){return []}}
 function lessonOf(x){return UNITS[x[0]].lessons[x[1]]}
 function clue(c,k,x){return (c.clues&&c.clues[k])||('Lesson '+(k+1)+' feeds the case: '+lessonOf(x).title)}
 function xpTotal(c){return 40+60*c.days.length+300}
 function badgeOf(c){var b=c.badge||{};return {name:b.name||c.title,icon:b.icon||''}}
 function closed(c){var s=o(c);if(s.closed)return s.closed;if(CF.done(c)){var r=CF.rigour(c);return {d:s.d[c.days.length-1],r:r,g:CF.grade(r)}}return null}
 /* the badge: locked (a dark silhouette) until the case is closed, then in the colour of your grade */
 function badge(c,cls){var b=badgeOf(c),k=closed(c),col=k?GC[k.g]||CFK().acc:'#3a5a80';
  return '<div class="cfbadge'+(k?' won':' lock')+(cls?' '+cls:'')+'" style="--bc:'+col+'"><div class="cfbr"><span class="cfbi">'+b.icon+'</span>'+(k?'<i class="cfbg">'+E(k.g)+'</i>':'<i class="cfbl">'+CFLK()+'</i>')+'</div><div class="cfbn">'+E(b.name)+'</div><div class="cfbs">'+(k?'Earned '+CF.nice(CF.parseD(k.d))+' · rigour '+k.r+'%':'Close the case to earn it')+'</div></div>'}
 /* where you are on the road to the case */
 function where(c){var L=lessons(c),dn=L.filter(function(x){return S.done[lessonOf(x).id]}).length,t=CF.testDone(c),v=CF.videoDone(c),sc=CF.schedule(c),dd=sc.filter(function(s){return s.done}).length,nx=-1;
  for(var i=0;i<sc.length;i++)if(!sc[i].done){nx=i;break}
  var left=L.filter(function(x){return !S.done[lessonOf(x).id]}),mins=left.reduce(function(n,x){return n+(+lessonOf(x).mins||8)},0);
  return {L:L,dn:dn,t:t,v:v,sc:sc,dd:dd,nx:nx,left:left,mins:mins,fin:CF.done(c)}}
 function status(c,w){var lv=c.level,k=closed(c);
  if(k)return ' <b>Case closed</b> on '+CF.nice(CF.parseD(k.d))+' with grade <b>'+E(k.g)+'</b>. The '+E(badgeOf(c).name)+' badge is yours.';
  if(w.v){var s=w.sc[w.nx],l7=w.sc[w.sc.length-1];return ' <b>Day '+(w.nx+1)+' of '+c.days.length+'</b> '+(s&&s.open?'is open now.':'opens '+(s&&s.on?CF.nice(s.on):'soon')+'.')+(l7&&l7.on?' The finale, Day '+c.days.length+', lands on <b>'+CF.nice(l7.on)+'</b>.':'')}
  if(w.t)return ''+CFLK(1)+' <b>Case unlocked.</b> One '+E((c.video&&c.video.by)||'short')+' video and the project begins.';
  if(!w.left.length)return 'All '+w.L.length+' clues decrypted. <b>Pass the Level '+lv+' test</b> (or beat the boss) and the case file opens.';
  return '<b>'+w.left.length+' lesson'+(w.left.length===1?'':'s')+'</b> (about '+w.mins+' min) and the Level '+lv+' test stand between you and this case.'}
 function path(c,w){var h='<div class="cfgpath" aria-hidden="true"><span class="cfgseg">'+w.L.map(function(x){return '<i class="'+(S.done[lessonOf(x).id]?'d':'')+'"></i>'}).join('')+'</span>'+
   '<span class="cfgseg one"><i class="t'+(w.t?' d':'')+'"></i></span><span class="cfgseg one"><i class="v'+(w.v?' d':'')+'"></i></span>'+
   '<span class="cfgseg">'+c.days.map(function(_,i){return '<i class="p'+(w.sc[i].done?' d':w.v&&w.sc[i].open?' o':'')+'"></i>'}).join('')+'</span><span class="cfgtro'+(w.fin?' d':'')+'"></span></div>'+
   '<div class="cfgpl"><span>Lessons '+w.dn+'/'+w.L.length+'</span><span>Test</span><span>Video</span><span>Project '+w.dd+'/'+c.days.length+'</span></div>';return h}
 function redact(t){return String(t).replace(/<[^>]*>/g,'').slice(0,70).replace(/\S/g,'█')}
 function evidence(c,w){return '<div class="cfgev">'+w.L.map(function(x,k){var l=lessonOf(x),d=S.done[l.id];
   return '<div class="cfev'+(d?' d':'')+'"><b>'+(d?CFLK(1):CFLK())+' L'+(k+1)+' · '+E(l.title)+'</b><span>'+(d?clue(c,k,x):'<s>'+redact(clue(c,k,x))+'</s>')+'</span></div>'}).join('')+'</div>'}
 function shelf(c){var all=CASES.filter(function(k){return k.track===c.track});if(all.length<2)return '';var n=all.filter(closed).length;
  return '<div class="cfshelf"><div class="cfpt">CASE FILES CLOSED · '+n+' OF '+all.length+'</div><div class="cfshr">'+all.map(function(k){var b=badgeOf(k),z=closed(k);return '<button type="button" class="cfsh'+(z?' won':'')+(k===c?' cur':'')+'" data-cf="'+k.id+'" style="--bc:'+(z?GC[z.g]:'#3a5a80')+'" title="'+E(k.code+' · '+k.title+(z?' · closed, grade '+z.g:''))+'"><span>'+(z?b.icon:CFLK())+'</span><small>L'+k.level+'</small></button>'}).join('')+'</div></div>'}

 /* ---------- the mission card at the top of Learn ---------- */
 function card(c){var w=where(c),s=o(c),lv=c.level,fresh=false;
  if(w.t&&!s.unl){s.unl=today();save();fresh=!w.v&&!w.fin}
  var nl=null;try{nl=nextLesson(c.track,lv)}catch(e){}
  var pri=w.fin?' Read your case report':w.v?' Open the case file':w.t?' Watch the video, then the project opens':nl?'▶ Next lesson: '+E(lessonOf(nl).title):' Take the Level '+lv+' test';
  var el=document.createElement('div');el.className='card cflearn cfgoal'+(fresh?' cfnew':'');
  el.innerHTML=(fresh?'<div class="cfrib">UNLOCKED</div>':'')+'<div class="cfgh"><div class="cfgt"><div class="gkick">Level '+lv+' mission · Case file '+E(c.code)+'</div><h2>'+E(c.title)+'</h2><p class="note">'+c.teaser+'</p></div>'+badge(c,'cfbcard')+'</div>'+
   path(c,w)+'<p class="cfgst">'+status(c,w)+'</p>'+
   (w.fin?'':'<details class="cfgevd"><summary><span class="cfpt">EVIDENCE · '+w.dn+' OF '+w.L.length+' CLUES DECRYPTED</span><span class="cfsmall">Every lesson in this level decrypts a clue you\'ll use in the case</span></summary>'+evidence(c,w)+'</details>')+
   (w.fin?'':'<div class="cfgrw"><span class="cfpt">THE PAYOFF</span><span> '+E(badgeOf(c).name)+' badge</span><span> +'+xpTotal(c)+' XP</span><span> A case report with your proofs and sketches</span><span> A finale you\'ll want to see</span></div>')+
   '<div class="cfgbtns"><button class="wbtn pri cfgo" type="button">'+pri+'</button>'+(w.v?'':'<button class="wbtn cfpeekb" type="button"> Sneak peek at the case</button>')+'</div>'+shelf(c);
  el.querySelector('.cfgo').onclick=function(){if(w.t||w.fin)return CF.open(c);if(nl)return startLesson(nl[0],nl[1]);CF.open(c)};
  var pb=el.querySelector('.cfpeekb');if(pb)pb.onclick=function(){peek(c)};
  [].forEach.call(el.querySelectorAll('[data-cf]'),function(b){b.onclick=function(){var k=CF.byId(b.dataset.cf);if(closed(k))CF.report(k);else toast('🔒',k.code+' · '+k.title,'The Level '+k.level+' mission: close it to earn the '+badgeOf(k).name+' badge')}});
  if(fresh){try{toast('🔓','Case file '+c.code+' unlocked','Watch the video and the project begins');confetti()}catch(e){}}
  return el}
 var _rl=renderLearn;renderLearn=function(){var out=_rl.apply(this,arguments);try{var m=curMode(),lv=curLevel(m),c=CF.forLevel(m,lv),pg=$('page-learn'),ug=pg&&pg.querySelector('.units');if(!c||!ug)return out;
   var hero=pg.querySelector(':scope > .hero'),el=card(c);if(hero)hero.parentNode.insertBefore(el,hero.nextSibling);else{var bc=pg.querySelector('.bosscard');ug.parentNode.insertBefore(el,bc||ug)}}catch(e){if(window.console)console.error(e)}return out};

 /* ---------- the sneak peek: the briefing, with the Day 7 model running ---------- */
 function peek(c){var x=CF._open(),w=where(c);CF._stop();CF._head(c,' Sneak peek');var B=x.querySelector('.cfbody'),d7=c.days[c.days.length-1],m7=null;
  d7.cards.some(function(cd){if(cd.k==='sg'||cd.k==='atom'||cd.k==='bloch'||(CF.K[cd.k]&&CF.K[cd.k].demo)){m7=cd.k;return true}});
  var prom=c.promise||c.days.map(function(d){return d.t});
  B.innerHTML='<div class="cfwrap cfpeek"><div class="cfhero"><div class="cfstamp">CLASSIFIED<br><small>'+E(c.code)+'</small></div><div class="cfkick">BRIEFING · '+(w.t?'OPEN NOW':'OPENS AFTER THE LEVEL '+c.level+' TEST')+'</div><h1>'+E(c.title)+'</h1><p class="cflede">'+c.tagline+'</p></div>'+
   (m7?'<div class="cfpanel"><div class="cfpt">DAY '+c.days.length+' · THE FINALE YOU\'RE WORKING TOWARDS</div><div class="cfpk3d"></div><p class="cfsmall">A demo run. On Day '+c.days.length+' you won\'t be allowed to fire until you\'ve predicted the result with maths, and by then you\'ll be able to.</p></div>':'')+
   '<div class="cfpanel"><div class="cfpt">WHAT YOU\'LL PROVE</div><ul class="cfprom">'+prom.map(function(t){return '<li>'+t+'</li>'}).join('')+'</ul></div>'+
   '<div class="cfpanel"><div class="cfpt">THE WEEK · ABOUT '+Math.round(c.days.reduce(function(n,d){return n+d.mins},0)/60)+' HOURS</div><div class="cfgdays">'+c.days.map(function(d,i){return '<div class="'+(i===c.days.length-1?'fin':'')+'"><span>DAY '+(i+1)+(i===c.days.length-1?' · WEEKEND':'')+'</span><b>'+E(d.t)+'</b><em>'+E(d.sub)+'</em><small>about '+d.mins+' min</small></div>'}).join('')+'</div></div>'+
   '<div class="cfpanel cfgpay"><div class="cfpt">THE PAYOFF</div>'+badge(c,'cfbbig')+'<ul class="cfprom"><li>The <b>'+E(badgeOf(c).name)+'</b> badge, in the colour of your grade (A* is amber)</li><li><b>+'+xpTotal(c)+' XP</b> across the video, the seven days and closing the case</li><li>A case report with your results, proofs, sketches and written explanations, ready to print</li><li>The case-closed finale, and the next level\'s case set as your new target</li></ul></div>'+
   '<div class="cfpanel"><div class="cfpt">YOUR CLEARANCE</div>'+path(c,w)+'<p class="cfgst">'+status(c,w)+'</p></div>'+
   '<div class="cfbtnrow"><button type="button" class="cfbtn pri cfpkgo">'+(w.t?' Open the case file':'Back to the lessons')+'</button></div></div>';
  B.scrollTop=0;B.querySelector('.cfpkgo').onclick=function(){if(w.t)CF.open(c);else CF.close()};
  var box=B.querySelector('.cfpk3d');if(!box)return;
  if(m7==='sg'){var S3=CF.sg(box),runs=[[{a:0}],[{a:0,keep:'up'},{a:90}],[{a:0,keep:'up'},{a:90,keep:'up'},{a:0}],[{a:0,keep:'up'},{a:45,keep:'up'},{a:90}]],k=0;
   (function go(){if(!document.body.contains(box)||!x.classList.contains('open'))return;var r=runs[k%runs.length];k++;S3.set(r);S3.say('<b>Demo run '+k+':</b> '+r.length+' magnet'+(r.length>1?'s':'')+' at '+r.map(function(m){return m.a+'°'}).join(', ')+'. What fraction lands up? On Day '+c.days.length+' you\'ll work it out first.');S3.fire(160,function(){setTimeout(go,1800)})})()}
  else if(m7==='bloch'){var Q=CF.bloch(box),bl=[{s0:'x',B:'z',f:64,t:7.8125,m:'x'},{s0:'z',B:'x',f:1,t:500,m:'z'},{s0:'x',B:'z',f:64,t:2.6,m:'x'},{s0:'z',B:'x',f:1,t:250,m:'x'}],q=0;
   (function go(){if(!document.body.contains(box)||!x.classList.contains('open'))return;var r=bl[q%bl.length];q++;Q.set(r);Q.say('<b>Demo run '+q+':</b> a spin starts along '+r.s0+', turns round '+(r.B==='z'?'the scanner field (z)':'a radio pulse (x)')+' for '+r.t+' ns, then 120 copies are measured along '+r.m+'. On Day '+c.days.length+' you\'ll predict the counts first.');Q.fire(120,function(){setTimeout(go,1800)})})()}
  else if(CF.K[m7]&&CF.K[m7].demo){/* a newer 3D card type plays its own demo loop: CF.K.x.demo(box,c,alive) where alive() turns false once the briefing closes */
   CF.K[m7].demo(box,c,function(){return document.body.contains(box)&&x.classList.contains('open')})}
  else if(m7==='atom'){var A=CF.atom(box,{}),es=[[10.2,'photon'],[12.09,'photon'],[12.75,'photon'],[14,'photon']],j=0;
   (function go(){if(!document.body.contains(box)||!x.classList.contains('open'))return;var e=es[j%es.length];j++;A.fire(e[0],e[1],function(){setTimeout(go,1800)})})()}}

 /* ---------- each lesson decrypts a clue ---------- */
 var _fin=finish;finish=function(){var pre=null;try{if(P&&P.mode==='lesson'&&!P.finished){var ui=P.ui,l=UNITS[ui].lessons[P.li],c=CF.forLevel(trk(ui),lvOf(ui));if(c&&!S.done[l.id])pre={c:c,id:l.id}}}catch(e){}
  var out=_fin.apply(this,arguments);if(pre&&S.done[pre.id]){try{decrypted(pre)}catch(e){if(window.console)console.error(e)}}return out};
 function decrypted(pre){var c=pre.c,w=where(c),k=-1;w.L.forEach(function(x,i){if(lessonOf(x).id===pre.id)k=i});if(k<0)return;var ds=document.querySelector('#pBody .done-screen');if(!ds)return;
  var e=document.createElement('div');e.className='cfevd';
  e.innerHTML='<div class="cfpt"> EVIDENCE DECRYPTED · CASE FILE '+E(c.code)+'</div><p class="cfevt"><b>Clue '+(k+1)+' of '+w.L.length+':</b> '+clue(c,k,w.L[k])+'</p><div class="cfevb"><i style="width:'+(w.dn/w.L.length*100)+'%"></i></div><p class="cfevs">'+(w.left.length?w.left.length+' more lesson'+(w.left.length===1?'':'s')+', then the Level '+c.level+' test, and <b>'+E(c.title)+'</b> opens.':'Every clue decrypted. Pass the Level '+c.level+' test and <b>'+E(c.title)+'</b> opens.')+'</p>';
  var st=ds.querySelector('.done-stats'),an=st?st.nextSibling:ds.querySelector('.dblock');if(an)ds.insertBefore(e,an);else ds.appendChild(e)}

 /* ---------- the finale ---------- */
 function finale(c,replay){var x=CF._open(),s=o(c);CF._stop();CF._head(c,' Case closed');var B=x.querySelector('.cfbody'),r=CF.rigour(c),g=CF.grade(r);
  if(!s.closed&&CF.done(c)){s.closed={d:today(),r:r,g:g};save()}var k=s.closed||{d:today(),r:r,g:g},b=badgeOf(c),nb=Object.keys(s.V).length,t0=s.t0?CF.parseD(s.t0):null,span=t0?Math.max(1,Math.round((CF.parseD(k.d)-t0)/864e5)+1):c.days.length;
  var nxt=CF.forLevel(c.track,c.level+1),T=[],fx=null,reduce=false;try{reduce=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
  var lines=['> opening case file '+c.code+' …'].concat(c.days.map(function(d,i){return '> day '+(i+1)+' · '+d.t+' ✓'}),['> '+nb+' results in the lab notebook ✓','> rigour check: '+r+'% ✓','> verdict: SOLVED']);
  B.innerHTML='<div class="cffin"><canvas class="cffx"></canvas><div class="cffw"><pre class="cfterm"></pre><div class="cffstamp">CASE<br>CLOSED</div>'+
   '<div class="cffb">'+badge(c,'cfbbig')+'<p class="cffbt">You earned <b>'+E(b.name)+'</b></p></div>'+
   '<div class="cffst"><div><b data-to="'+r+'" data-u="%">0</b><span>rigour · grade '+E(g)+'</span></div><div><b data-to="'+nb+'">0</b><span>results proved</span></div><div><b data-to="'+span+'">0</b><span>days on the case</span></div><div><b data-to="'+xpTotal(c)+'" data-p="+">0</b><span>XP from this case</span></div></div>'+
   '<div class="cffnx"><div class="cfpt">NEXT TARGET</div>'+(nxt?'<b>Case file '+E(nxt.code)+' · '+E(nxt.title)+'</b><p>Its briefing is waiting at the top of Level '+nxt.level+'. Every lesson there decrypts a clue for it.</p>':c.level>=maxLv(c.track)?'<b>The final case</b><p>That was the last case file in '+E(modeName(c.track))+'.</p>':'<b>Level '+(c.level+1)+'\'s case file</b><p>It\'s still classified. Keep going through Level '+(c.level+1)+': it\'s on its way.</p>')+'</div>'+
   '<div class="cfbtnrow"><button type="button" class="cfbtn pri cffrep"> Read your case report</button><button type="button" class="cfbtn cffback">Back to Learn</button></div></div><button type="button" class="cfskip">Skip ▸</button></div>';
  B.scrollTop=0;var F=B.querySelector('.cffin'),term=B.querySelector('.cfterm'),sk=B.querySelector('.cfskip');
  B.querySelector('.cffrep').onclick=function(){stop();CF.report(c)};B.querySelector('.cffback').onclick=function(){stop();CF.close()};
  function at(ms,f){T.push(setTimeout(f,ms))}
  function stop(){T.forEach(clearTimeout);T=[];if(fx)fx.stop=true}
  function count(){[].forEach.call(F.querySelectorAll('[data-to]'),function(el){var to=+el.dataset.to,t0=performance.now();(function tick(){var u=Math.min(1,(performance.now()-t0)/1100),v=Math.round(to*(1-Math.pow(1-u,3)));el.textContent=(el.dataset.p||'')+v+(el.dataset.u||'');if(u<1&&document.body.contains(el))requestAnimationFrame(tick)})()})}
  function end(){stop();term.textContent=lines.join('\n');F.classList.add('s1','s2','s3','s4');sk.style.display='none';[].forEach.call(F.querySelectorAll('[data-to]'),function(el){el.textContent=(el.dataset.p||'')+el.dataset.to+(el.dataset.u||'')})}
  sk.onclick=end;if(reduce)return end();
  lines.forEach(function(l,i){at(250+i*260,function(){term.textContent+=(i?'\n':'')+l})});var t1=250+lines.length*260+300;
  at(t1,function(){F.classList.add('s1');at(260,function(){F.classList.add('shake');fx=burst(B.querySelector('.cffx'));try{confetti()}catch(e){}at(500,function(){F.classList.remove('shake')})})});
  at(t1+1500,function(){F.classList.add('s2')});
  at(t1+2500,function(){F.classList.add('s3');count()});
  at(t1+3900,function(){F.classList.add('s4');sk.style.display='none'})}
 function burst(cv){var a={stop:false},ctx=cv.getContext('2d'),r=cv.getBoundingClientRect(),W=r.width,H=r.height,dpr=window.devicePixelRatio||1,ps=[],cols=[CFK().acc,CFK().acc,'#ff5fa2',CFK().ok,'#ffffff'],t0=performance.now();
  cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  for(var i=0;i<220;i++){var an=Math.random()*6.283,sp=2+Math.random()*9;ps.push({x:W/2,y:H*0.36,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp-3,c:cols[i%cols.length],r:1.5+Math.random()*2.5,l:1})}
  (function f(){if(a.stop||!document.body.contains(cv))return;var el=(performance.now()-t0)/1000;ctx.clearRect(0,0,W,H);ps.forEach(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=0.18;p.vx*=0.985;p.l=Math.max(0,1-el/3.2);ctx.globalAlpha=p.l;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()});ctx.globalAlpha=1;if(el<3.4)requestAnimationFrame(f);else ctx.clearRect(0,0,W,H)})();return a}

 var css=document.createElement('style');css.textContent=`
.cfgoal .cfgh{display:flex;gap:16px;align-items:flex-start;justify-content:space-between}.cfgoal .cfgt{min-width:0;flex:1}
.cfgoal.cfnew{animation:cfglow 1.6s ease-in-out 3;box-shadow:0 0 0 2px var(--acc,#f0a63a)}@keyframes cfglow{50%{box-shadow:0 0 28px 4px rgba(var(--acc-rgb,240,166,58),.7)}}
.cfrib{position:absolute;right:-34px;top:16px;transform:rotate(35deg);background:var(--ok,#5fc48a);color:var(--s0,#0b0c0e);font:800 11px ui-monospace,monospace;letter-spacing:.16em;padding:4px 40px;z-index:2}
.cfbadge{--bc:var(--acc,#f0a63a);display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;flex:0 0 auto;width:120px}
.cfbr{position:relative;width:78px;height:78px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.18),transparent 55%),var(--s1,#111316);box-shadow:0 0 0 3px var(--bc),0 0 0 7px rgba(255,255,255,.06),0 0 24px -2px var(--bc)}
.cfbr:before{content:"";position:absolute;inset:-9px;border-radius:50%;background:conic-gradient(var(--bc) 0 10%,transparent 10% 15%,var(--bc) 15% 25%,transparent 25% 30%,var(--bc) 30% 40%,transparent 40% 45%,var(--bc) 45% 55%,transparent 55% 60%,var(--bc) 60% 70%,transparent 70% 75%,var(--bc) 75% 85%,transparent 85% 90%,var(--bc) 90% 100%);-webkit-mask:radial-gradient(circle,transparent 58%,#000 59%,#000 62%,transparent 63%);mask:radial-gradient(circle,transparent 58%,#000 59%,#000 62%,transparent 63%);opacity:.8}
.cfbi{font-size:38px;line-height:1}.cfbadge.lock .cfbi{filter:grayscale(1) brightness(.35) blur(1px)}.cfbadge.lock .cfbr{box-shadow:0 0 0 3px #2c4a70,0 0 0 7px rgba(255,255,255,.04)}
.cfbl,.cfbg{position:absolute;bottom:-6px;right:-6px;font:800 12px ui-monospace,monospace;font-style:normal;background:var(--s0,#0b0c0e);border:2px solid var(--bc);color:var(--bc);border-radius:var(--r3,10px);padding:2px 7px}.cfbl{border-color:#2c4a70;font-size:13px;padding:1px 5px}
.cfbn{font:700 13px system-ui,sans-serif;color:#fff}.cfbadge.lock .cfbn{color:var(--t2,#a7a9ad)}.cfbs{font-size:11px;color:var(--t2,#a7a9ad);line-height:1.3}
.cfbbig{width:180px;margin:6px auto}.cfbbig .cfbr{width:116px;height:116px}.cfbbig .cfbi{font-size:58px}.cfbbig .cfbn{font-size:17px}
.cfbrep{display:grid;grid-template-columns:auto auto;justify-content:start;align-items:center;column-gap:14px;row-gap:0;width:auto;margin:2px 0 16px;text-align:left}.cfbrep .cfbr{grid-row:span 2}.cfbrep .cfbn{align-self:end}.cfbrep .cfbs{align-self:start}.cfbrep .cfbr{width:54px;height:54px}.cfbrep .cfbi{font-size:28px}.cfbrep .cfbn{font-size:15px}.cfbrep .cfbs{display:block}
.cfgpath,.cfgpl{display:grid;grid-template-columns:1fr 44px 44px .75fr 28px;align-items:center;gap:8px}.cfgpath{margin:14px 0 4px}.cfgseg{display:flex;gap:3px}.cfgseg.one{justify-content:center}.cfgseg i{flex:1;height:8px;border-radius:var(--r1,3px);background:rgba(var(--acc-rgb,240,166,58),.15)}
.cfgseg i.d{background:var(--acc,#f0a63a)}.cfgseg i.t,.cfgseg i.v{height:14px;border-radius:var(--r1,3px);transform:rotate(45deg);flex:0 0 14px;margin:0 2px}.cfgseg i.t.d,.cfgseg i.v.d{background:var(--acc,#f0a63a)}.cfgseg i.p.o{background:rgba(95,196,138,.45)}.cfgseg i.p.d{background:var(--ok,#5fc48a)}
.cfgtro{font-size:20px;filter:grayscale(1) brightness(.5)}.cfgtro.d{filter:none;text-shadow:0 0 12px var(--acc,#f0a63a)}
.cfgpl{font:11px ui-monospace,monospace;color:var(--t2,#a7a9ad)}.cfgpl span:nth-child(2),.cfgpl span:nth-child(3){text-align:center}
.cfgst{margin:10px 0;color:var(--t1,#ecebe8);font-size:15px}
.cfgevd{border:1px solid rgba(var(--acc-rgb,240,166,58),.22);border-radius:var(--r2,6px);padding:8px 12px;margin:10px 0}.cfgevd summary{cursor:pointer;display:flex;flex-direction:column;gap:2px;list-style:none}.cfgevd summary::-webkit-details-marker{display:none}.cfgevd summary .cfpt:after{content:" ▾"}.cfgevd:not([open]) summary .cfpt:after{content:" ▸"}
.cfgev{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:6px;margin-top:8px}.cfev{border:1px dashed rgba(var(--acc-rgb,240,166,58),.25);border-radius:var(--r2,6px);padding:7px 10px;font-size:13px;line-height:1.4}.cfev b{display:block;font:600 11px ui-monospace,monospace;color:var(--t2,#a7a9ad);margin-bottom:2px}
.cfev s{text-decoration:none;color:#2f4f78;letter-spacing:-1px;word-break:break-all}.cfev.d{border-style:solid;border-color:rgba(var(--acc-rgb,240,166,58),.45);background:rgba(var(--acc-rgb,240,166,58),.06);color:var(--t1,#ecebe8)}.cfev.d b{color:var(--acc,#f0a63a)}
.cfgrw{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin:10px 0;font-size:13px;color:var(--t1,#ecebe8)}.cfgrw .cfpt{margin:0;width:100%}
.cfgbtns{display:flex;gap:8px;flex-wrap:wrap}.cfgbtns .cfgo{flex:1 1 260px}.cflearn .cfpeekb{background:transparent !important;color:var(--acc,#f0a63a) !important;border:1px solid rgba(var(--acc-rgb,240,166,58),.5) !important}
.cflearn .cfpt{font:700 11px ui-monospace,monospace;letter-spacing:.14em;color:var(--acc,#f0a63a)}.cflearn .cfsmall{font-size:12px;color:var(--t2,#a7a9ad)}
.cfshelf{margin-top:14px;border-top:1px solid rgba(var(--acc-rgb,240,166,58),.18);padding-top:10px}.cfshr{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}
.cfsh{--bc:#3a5a80;width:46px;height:46px;border-radius:50%;border:2px solid var(--bc);background:var(--s1,#111316);color:#fff;display:grid;place-items:center;cursor:pointer;position:relative;padding:0;font:inherit}.cfsh span{font-size:20px;line-height:1}.cfsh small{position:absolute;bottom:-14px;font:10px ui-monospace,monospace;color:var(--t2,#a7a9ad)}
.cfsh.won{box-shadow:0 0 14px -2px var(--bc)}.cfsh.cur{outline:2px dashed rgba(var(--acc-rgb,240,166,58),.6);outline-offset:3px}.cfsh:not(.won) span{filter:grayscale(1);opacity:.6}
.cfpeek .cfpk3d .cfsgc{display:none}.cfprom{margin:6px 0 0;padding-left:20px;line-height:1.6;color:var(--t1,#ecebe8)}
.cfgdays{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;margin-top:8px}.cfgdays div{border:1px solid rgba(var(--acc-rgb,240,166,58),.22);border-radius:var(--r2,6px);padding:10px;display:flex;flex-direction:column;gap:3px}
.cfgdays span{font:700 11px ui-monospace,monospace;color:var(--acc,#f0a63a);letter-spacing:.12em}.cfgdays b{color:#fff}.cfgdays em{font-style:normal;font-size:12px;color:var(--t2,#a7a9ad)}.cfgdays small{font-size:11px;color:var(--t3,#6e7177)}
.cfgdays .fin{border-color:var(--acc,#f0a63a);background:rgba(var(--acc-rgb,240,166,58),.08)}.cfgdays .fin span{color:var(--acc,#f0a63a)}.cfgpay{text-align:left;display:flow-root}.cfgpay .cfbbig{float:right;margin:0 0 8px 12px}
.cfevd{border:1px solid var(--acc,#f0a63a);border-radius:var(--r3,10px);padding:12px 14px;margin:6px 0 14px;background:linear-gradient(135deg,var(--s2,#171a1e),#071226);color:var(--t1,#ecebe8);text-align:left;animation:cfevin .6s ease-out}
.cfevd .cfpt{font:700 11px ui-monospace,monospace;letter-spacing:.14em;color:var(--acc,#f0a63a)}.cfevt{margin:6px 0;color:var(--t1,#ecebe8) !important}.cfevs{margin:6px 0 0;font-size:13px;color:var(--t2,#a7a9ad) !important}
.cfevb{height:6px;border-radius:var(--r2,6px);background:rgba(var(--acc-rgb,240,166,58),.15);overflow:hidden}.cfevb i{display:block;height:100%;background:var(--acc,#f0a63a);animation:cfevbar 1s ease-out}
@keyframes cfevin{from{opacity:0;transform:translateY(8px)}}@keyframes cfevbar{from{width:0 !important}}
.cffin{position:relative;min-height:calc(100vh - 70px);display:flex;justify-content:center;padding:24px 16px 40px;overflow:hidden}.cffx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}
.cffw{position:relative;width:100%;max-width:720px;display:flex;flex-direction:column;align-items:center;gap:18px;text-align:center}
.cfterm{align-self:stretch;text-align:left;margin:0;min-height:12em;white-space:pre-wrap;font:13px/1.6 ui-monospace,monospace;color:var(--acc,#f0a63a);background:rgba(2,8,20,.6);border:1px solid rgba(var(--acc-rgb,240,166,58),.2);border-radius:var(--r2,6px);padding:12px 14px;transition:opacity .6s,min-height .6s}
.cffin.s2 .cfterm{opacity:.35;min-height:0}
.cffstamp{font:900 54px/0.95 ui-monospace,monospace;letter-spacing:.12em;color:var(--err,#ef6a5b);border:6px solid var(--err,#ef6a5b);border-radius:var(--r2,6px);padding:10px 22px;transform:rotate(-8deg) scale(3);opacity:0;text-shadow:0 0 20px rgba(239,106,91,.6);box-shadow:0 0 30px -6px var(--err,#ef6a5b);margin-top:-6px}
.cffin.s1 .cffstamp{animation:cfslam .45s cubic-bezier(.2,1.6,.4,1) forwards}@keyframes cfslam{to{transform:rotate(-8deg) scale(1);opacity:1}}
.cffin.shake .cffw{animation:cfshake .5s}@keyframes cfshake{20%{transform:translate(-8px,4px)}40%{transform:translate(7px,-5px)}60%{transform:translate(-5px,3px)}80%{transform:translate(3px,-2px)}}
.cffb,.cffst,.cffnx,.cffw .cfbtnrow{opacity:0;transform:translateY(16px);transition:opacity .7s,transform .7s}
.cffin.s2 .cffb{opacity:1;transform:none}.cffin.s2 .cffb .cfbr{animation:cfflip 1.1s ease-out}@keyframes cfflip{0%{transform:rotateY(540deg) scale(.4)}100%{transform:none}}
.cffb .cfbs{display:none}.cffbt{margin:4px 0 0;font-size:18px;color:var(--t1,#ecebe8)}.cffbt b{color:var(--acc,#f0a63a)}
.cffin.s3 .cffst{opacity:1;transform:none}.cffst{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;align-self:stretch}.cffst div{border:1px solid rgba(var(--acc-rgb,240,166,58),.25);border-radius:var(--r2,6px);padding:12px 6px;background:rgba(18,48,90,.35)}
.cffst b{display:block;font:800 28px ui-monospace,monospace;color:#fff}.cffst span{font-size:12px;color:var(--t2,#a7a9ad)}
.cffin.s4 .cffnx,.cffin.s4 .cffw .cfbtnrow{opacity:1;transform:none}.cffnx{align-self:stretch;border:1px dashed var(--acc,#f0a63a);border-radius:var(--r3,10px);padding:14px;background:rgba(var(--acc-rgb,240,166,58),.06)}.cffnx b{color:var(--acc,#f0a63a);font-size:16px}.cffnx p{margin:6px 0 0;color:var(--t1,#ecebe8)}
.cfskip{position:absolute;right:16px;top:12px;z-index:4;background:rgba(255,255,255,.08);color:var(--t1,#ecebe8);border:1px solid rgba(255,255,255,.2);border-radius:var(--r3,10px);padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer}
@media (max-width:640px){.cfgoal .cfgh{flex-direction:column-reverse;align-items:center;text-align:center}.cfbcard{width:auto}.cfgpl{font-size:10px}.cfgpath,.cfgpl{grid-template-columns:1fr 34px 34px .75fr 22px;gap:5px}.cffst{grid-template-columns:repeat(2,1fr)}.cffstamp{font-size:36px}.cfgpay .cfbbig{float:none}}
@media (prefers-reduced-motion:reduce){.cfgoal.cfnew,.cfevd,.cfevb i{animation:none}}
`;document.head.appendChild(css);
 return {card:card,peek:peek,finale:finale,badge:badge,closed:closed,where:where}})();
try{window.GOAL=GOAL}catch(_){}
