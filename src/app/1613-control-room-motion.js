/* ===== Control-room look 4: motion ===== */
/* Fast, busy instrument-panel motion on top of the control-room look. Everything is scoped to html.ctl.ctlm (set only when motion is allowed:
   not html.neocalm, critical_motion != 'less', no prefers-reduced-motion). Purely visual: never changes text, DOM order or behaviour; scrambled labels
   are drawn by an aria-hidden-style ::after overlay so textContent is always the real text. #page-sim and the 3D sim are never touched. */
(function(){
 if(document.getElementById('ctlMotion'))return;
 var R=document.documentElement,MQ=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;
 function ctl(){return R.classList.contains('ctl')}
 function ok(){if(!ctl()||R.classList.contains('neocalm'))return false;try{if(localStorage.getItem('critical_motion')==='less')return false}catch(_){}return !(MQ&&MQ.matches)}
 function sync(){var o=ok();if(R.classList.contains('ctlm')!==o)R.classList.toggle('ctlm',o);if(o)kick()}
 var X='html.ctl.ctlm ',E='cubic-bezier(.2,.8,.2,1)';
 var SEL='.hero,.nextup,.card,.unit,.fcard,.mvcard,.dstat,.sec-h,.neorank';
 var LAB='.sec-h,.mkick,.pkick,.qckick,.eyebrow,.stlab,.card h2,.uhead h2';
 var BARS=X+'.ctl-in :is(.lvlbar,.pbar,.uprog,.stbar,.bbar,.qbar)>div,'+X+'.ctl-in .nrbar b,'+X+'.ctl-in :is(.mbar,.memmeter) i';
 var css=[
 '@keyframes ctlmIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
 '@keyframes ctlmSweep{from{background-position-x:-60%}to{background-position-x:160%}}',
 '@keyframes ctlmBr{from{width:0;height:0}}',
 '@keyframes ctlmSeg{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}',
 '@keyframes ctlmBlink{0%,100%{opacity:1}50%{opacity:.15}}',
 '@keyframes ctlmTick{to{transform:translateX(-24px)}}',
 '@keyframes ctlmScan{from{transform:translateY(-100%)}to{transform:translateY(100%)}}',
 '@keyframes ctlmShake{25%{transform:translateX(-2px)}75%{transform:translateX(2px)}}',
 '@keyframes ctlmFlick{0%{opacity:.15}35%{opacity:.9}60%{opacity:.4}100%{opacity:1}}',
 /* the older slow page-enter is replaced */
 X+'.neoEnter>*,'+X+'.neoEnter .units>.unit{animation:none}',
 /* boot-in stagger */
 X+'.ctl-in :is('+SEL+'){animation:ctlmIn .2s '+E+' backwards;animation-delay:calc(var(--mi,0)*28ms)}',
 /* corner brackets draw in */
 X+'.ctl-in :is(.hero,.card,.mcard)::before,'+X+'.ctl-in :is(.hero,.card,.mcard)::after{animation:ctlmBr .3s '+E+' backwards;animation-delay:calc(var(--mi,0)*28ms)}',
 /* hairline wipe across panel headers */
 X+'.ctl-in :is(.sec-h,.card h2){background-image:linear-gradient(90deg,transparent,var(--accent),transparent)!important;background-repeat:no-repeat;background-position:160% 100%;background-size:40% 1px;animation:ctlmSweep .35s '+E+' both;animation-delay:calc(var(--mi,0)*28ms)}',
 /* meters fill segment by segment */
 BARS+'{animation:ctlmSeg .3s steps(8) backwards;animation-delay:.06s}',
 X+'.ctl-in .dstat b{animation:ctlmFlick .28s steps(4) backwards;animation-delay:.1s}',
 /* scrambled label overlay */
 X+'.ctl-scr{color:transparent!important}',
 X+'.ctl-scr.ctl-st{position:relative}',
 X+'.ctl-scr::after{content:attr(data-scr);content:attr(data-scr)/"";position:absolute;inset:0;padding:inherit;box-sizing:border-box;color:var(--scc);background:none!important;border:0;width:auto;height:auto;margin:0;transform:none;opacity:1;pointer-events:none;overflow:hidden;white-space:inherit}',
 /* live details */
 X+'.nextup .nk::after{content:"";width:6px;height:11px;background:var(--accent);flex:none;animation:ctlmBlink 1.05s steps(1) infinite}',
 X+'#streakPill::after{animation:ctlmBlink 2.4s steps(1) infinite}',
 X+'#xpPill::after{animation:ctlmBlink 1.6s steps(1) infinite}',
 X+'.ctlm-tick{position:absolute;left:0;right:0;bottom:0;height:4px;overflow:hidden;pointer-events:none}',
 X+'.ctlm-tick i{position:absolute;left:0;top:0;bottom:0;width:calc(100% + 24px);background:repeating-linear-gradient(90deg,rgba(232,163,61,.6) 0 1px,transparent 1px 24px) 0 100%/100% 4px no-repeat,repeating-linear-gradient(90deg,var(--line2) 0 1px,transparent 1px 6px) 0 100%/100% 2px no-repeat!important;animation:ctlmTick 1.6s linear infinite}',
 'html.ctl:has(#page-sim.show) .ctlm-tick{display:none}',
 'body.noscroll .ctlm-tick i,body.noscroll .ctlm-fx *{animation-play-state:paused}',
 X+'.ctlm-fx{position:absolute;inset:0;overflow:hidden;pointer-events:none}',
 X+'.ctlm-fx b{position:absolute;inset:0;border-top:1px solid rgba(232,163,61,.35);animation:ctlmScan 7s linear infinite}',
 X+'.ctlm-fx canvas{position:absolute;right:14px;top:10px;width:132px;height:30px;opacity:.6}',
 '@media (max-width:700px){'+X+'.ctlm-fx canvas{display:none}}',
 /* buttons */
 X+':is(.big,.ghost,.xbtn,.stbtn,.wbtn,.skip,.pill,.tab,.cfm button):active{transform:scale(.98);transition:transform 80ms}',
 X+':is(.ghost,.xbtn,.stbtn,.wbtn,.skip):hover{background-image:linear-gradient(90deg,transparent,rgba(232,163,61,.3),transparent)!important;background-repeat:no-repeat;background-position:0 0;background-size:40% 100%;animation:ctlmSweep .35s '+E+' forwards}',
 /* player */
 X+'#pBody>*{animation:ctlmIn .2s '+E+' backwards}',
 X+'#pBody>:nth-child(2){animation-delay:30ms}'+X+'#pBody>:nth-child(3){animation-delay:60ms}'+X+'#pBody>:nth-child(n+4){animation-delay:90ms}',
 X+'#pBody .opts .opt{animation:ctlmIn .2s '+E+' backwards}',
 [1,2,3,4,5,6,7,8].map(function(n){return X+'#pBody .opts .opt:nth-child('+n+'){animation-delay:'+(60+n*32)+'ms}'}).join('\n'),
 X+'#pBody .opts .opt.right{background-image:linear-gradient(90deg,transparent,rgba(92,192,116,.4),transparent)!important;background-repeat:no-repeat;background-position:0 0;background-size:40% 100%;animation:ctlmSweep .45s '+E+' forwards}',
 X+'#pBody .opts .opt.wrong{background-image:linear-gradient(90deg,transparent,rgba(236,106,94,.4),transparent)!important;background-repeat:no-repeat;background-position:0 0;background-size:40% 100%;animation:ctlmSweep .45s '+E+' forwards,ctlmShake .2s linear}',
 X+'#player.ctlm-card .pbar>div{animation:ctlmSeg .3s steps(6) backwards}',
 /* modals, confirms, toasts */
 X+'.modal.open>div,'+X+'.cfm>div,'+X+'.toast{animation:ctlmIn .2s '+E+' backwards}',
 /* main menu: handled in index.html */
 ''].join('\n');
 var st=document.createElement('style');st.id='ctlMotion';st.textContent=css;document.head.appendChild(st);

 /* ---------- label decode (overlay only: textContent is never changed) ---------- */
 var G='01<>/\\|+-=#%*:;',items=[],last=0;
 function skip(el){return !el||el.closest('input,textarea,select,.prose,.opts,#page-sim,[contenteditable]')}
 function scr(el,delay){
  if(!ok()||skip(el)||el.children.length||el._scr)return;var t=el.textContent;if(t.length<2||t.length>44)return;
  var cs=getComputedStyle(el);if(cs.display==='inline')return;var c=getComputedStyle(el,'::after').content;if(c!=='none'&&c!=='normal')return;
  el.style.setProperty('--scc',cs.color);el.classList.add('ctl-scr');if(cs.position==='static')el.classList.add('ctl-st');el._scr={s:performance.now()+(delay||0),d:260+Math.min(t.length,30)*4};el.setAttribute('data-scr',t);items.push(el);kick()}
 function scrIn(root,max){if(!ok())return;var l=root.querySelectorAll(LAB),n=0;for(var i=0;i<l.length&&n<(max||14);i++){if(l[i].offsetParent){scr(l[i],n*22);n++}}}
 function done(el){el.classList.remove('ctl-scr','ctl-st');el.removeAttribute('data-scr');el.style.removeProperty('--scc');el._scr=null}
 function stepScr(now){
  for(var i=items.length-1;i>=0;i--){var el=items[i],o=el._scr;if(!o||!ok()||!el.isConnected){if(o)done(el);items.splice(i,1);continue}
   var p=(now-o.s)/o.d;if(p<0){el.setAttribute('data-scr',el.textContent.replace(/\S/g,function(){return G.charAt(Math.random()*G.length|0)}));continue}
   if(p>=1){done(el);items.splice(i,1);continue}
   var t=el.textContent,k=Math.floor(p*t.length),s='';for(var j=0;j<t.length;j++){var ch=t.charAt(j);s+=(j<k||/\s/.test(ch))?ch:G.charAt(Math.random()*G.length|0)}el.setAttribute('data-scr',s)}}

 /* ---------- hero scope + scan (one rAF loop for everything) ---------- */
 var DPR=Math.min(window.devicePixelRatio||1,1.5),tmr=0,raf=0,cv=null;
 function fx(){var h=document.querySelector('#page-learn.show .hero');if(!h)return null;var f=h.querySelector('.ctlm-fx');if(!f){f=document.createElement('div');f.className='ctlm-fx';f.setAttribute('aria-hidden','true');f.innerHTML='<b></b><canvas width="'+Math.round(132*DPR)+'" height="'+Math.round(30*DPR)+'"></canvas>';h.appendChild(f)}return f}
 function scope(now){var c=cv;if(!c||!c.isConnected)return;var x=c.getContext('2d'),w=c.width,h=c.height,t=now/1000;x.clearRect(0,0,w,h);
  x.fillStyle='rgba(232,163,61,.18)';for(var g=0;g<w;g+=12*DPR)x.fillRect(g,h-2*DPR,1,2*DPR);
  x.strokeStyle='#e8a33d';x.lineWidth=1.2*DPR;x.beginPath();for(var i=0;i<=w;i+=2){var u=i/w,y=h/2+Math.sin(u*14+t*5)*h*.18*Math.sin(u*3+t)+Math.sin(u*41-t*9)*h*.1+((Math.sin(i*12.9+Math.floor(t*20)*7.7)*43758.5)%1)*h*.06;if(Math.abs(Math.sin(u*9-t*1.7))>.985)y-=h*.3;i?x.lineTo(i,y):x.moveTo(i,y)}x.stroke()}
 function wantRaf(){if(items.length)return true;if(document.hidden||!ok())return false;var pl=document.getElementById('player');if(pl&&pl.classList.contains('open'))return false;var f=fx();cv=f?f.querySelector('canvas'):null;return !!cv}
 function loop(now){raf=0;if(!ok()){stepScr(now);return}
  if(now-last>=33){last=now;stepScr(now);if(cv&&cv.isConnected&&!document.hidden)scope(now)}
  if(wantRaf())raf=requestAnimationFrame(loop);else tmr=setTimeout(kick,600)}
 function kick(){clearTimeout(tmr);if(raf||!ok())return;if(document.hidden){tmr=setTimeout(kick,800);return}raf=requestAnimationFrame(loop)}
 document.addEventListener('visibilitychange',function(){if(!document.hidden)kick()});

 /* ---------- page entrance ---------- */
 function enterPage(pg){
  if(!pg||pg.id==='page-sim'||!ok())return;
  var l=pg.querySelectorAll(SEL),i=0;for(;i<l.length;i++)l[i].style.setProperty('--mi',Math.min(i,5));
  pg.classList.remove('ctl-in');void pg.offsetWidth;pg.classList.add('ctl-in');clearTimeout(pg._ci);pg._ci=setTimeout(function(){pg.classList.remove('ctl-in')},700);
  scrIn(pg,14);kick()}
 function tickStrip(){var h=document.querySelector('.hdr');if(h&&!h.querySelector('.ctlm-tick')){var d=document.createElement('div');d.className='ctlm-tick';d.setAttribute('aria-hidden','true');d.innerHTML='<i></i>';h.appendChild(d)}}

 /* hover decode on mono labels (pointer devices only) */
 var HOV=window.matchMedia&&matchMedia('(hover:hover)').matches;
 if(HOV)document.addEventListener('mouseover',function(e){if(!ok())return;var c=e.target.closest&&e.target.closest('.card,.unit,.fcard,.mvcard,.mcard');if(!c||skip(c)||c._hv&&performance.now()-c._hv<1500)return;c._hv=performance.now();var l=c.querySelectorAll(LAB);for(var i=0;i<l.length&&i<3;i++)scr(l[i],i*20)},true);

 /* ---------- hooks ---------- */
 try{var showPage_m=showPage;showPage=function(p){var r=showPage_m.apply(this,arguments);try{enterPage(document.getElementById('page-'+p))}catch(e){if(window.console)console.error(e)}return r};window.showPage=showPage}catch(e){}
 try{var openPlayer_m=openPlayer;openPlayer=function(){var r=openPlayer_m.apply(this,arguments);try{retrig()}catch(e){}return r}}catch(e){}
 try{var showCard_m=showCard;showCard=function(){var r=showCard_m.apply(this,arguments);try{retrig()}catch(e){}return r}}catch(e){}
 function retrig(){if(!ok())return;var pl=document.getElementById('player');if(!pl)return;pl.classList.remove('ctlm-card');void pl.offsetWidth;pl.classList.add('ctlm-card');clearTimeout(pl._cc);pl._cc=setTimeout(function(){pl.classList.remove('ctlm-card')},500);scrIn(pl,3)}

 new MutationObserver(sync).observe(R,{attributes:true,attributeFilter:['class']});
 if(MQ&&MQ.addEventListener)MQ.addEventListener('change',sync);
 sync();tickStrip();
 setTimeout(function(){tickStrip();enterPage(document.getElementById('page-'+(typeof PAGE!=='undefined'?PAGE:'learn')))},0);
})();
