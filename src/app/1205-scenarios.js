/* ===== simulator experiments start ===== */
/* Simulator experiments: the shared scenarios (shared/scenarios/*.json) run on the reference reactor model (core/plant-model.js,
   copied from Critical Point's plant.js) right here in the browser. Five steps: predict, watch it run, notice what happened,
   explain it in your own words, then go to the lesson. Attempts are kept in localStorage 'critical_scenarios' and travel with
   save/sync (EXTRA_KEYS.scn). Opens from the card on Learn, or from a link ending #scn or #scn=<id>. */
var SCN=(function(){
 var KEY='critical_scenarios',LIB=null,SIG=null,CON=null,LIST=null,SC={},sh=null,box=null,run=null,raf=0;
 function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function store(){var s=null;try{s=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}return s&&Array.isArray(s.attempts)?s:{v:1,attempts:[]}}
 function keep(a){var s=store();s.attempts=s.attempts.concat([a]).slice(-200);s.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
 function best(id){var b=null;store().attempts.forEach(function(a){if(a.id===id&&(b===null||a.pts>b))b=a.pts});return b}
 function ver(){try{return String(APPV).split(' ')[0]}catch(e){return ''}}
 function script(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src+'?v='+encodeURIComponent(ver());s.onload=res;s.onerror=function(){s.remove();rej(new Error(src))};document.head.appendChild(s)})}
 function json(u){return fetch(u+'?v='+encodeURIComponent(ver())).then(function(r){if(!r.ok)throw new Error(u);return r.json()})}
 var LOCAL=location.protocol==='file:'; /* a page opened from a file cannot fetch the shared files: the experiments need the website or the installed app */
 function load(){if(LOCAL)return Promise.reject(new Error('file'));if(LIB)return LIB;
  LIB=Promise.all([window.CRIT_MODEL?0:script('core/plant-model.js'),window.CritRunner?0:script('shared/runner.js'),json('shared/signals.json'),json('shared/concepts.json'),json('shared/scenarios/index.json')])
   .then(function(r){SIG=r[2];CON=r[3];LIST=r[4].scenarios;return Promise.all(LIST.map(function(id){return json('shared/scenarios/'+id+'.json').then(function(s){SC[id]=s})}))})
   .catch(function(e){LIB=null;throw e});return LIB}
 function sig(id){return SIG.signals.filter(function(s){return s.id===id})[0]||{name:id,unit:''}}
 function cname(id){var c=CON.concepts.filter(function(k){return k.id===id})[0];return c?c.name:id}
 function fmt(v){if(!isFinite(v))return '–';var a=Math.abs(v);return a!==0&&(a<0.01||a>=1e5)?v.toExponential(2):a>=100?Math.round(v).toLocaleString('en-GB'):(+v.toPrecision(3)).toString()}
 /* a panel's values: the reading itself, or for invm 1/M = (count rate just before the first event) ÷ (count rate now) */
 function vals(s,pn,o){var ys=o.series[pn.signals[0]];if(!pn.invm)return ys;var t1=s.events.length?s.events[0].at:0,k=0;o.times.forEach(function(t,j){if(t<t1)k=j});var ref=ys[k];return ys.map(function(v){return v>0?ref/v:NaN})}
 function ptitle(pn){var g=sig(pn.signals[0]);return pn.invm?{name:'1/M (counts before the first pull ÷ counts now)',unit:'ratio'}:g}
 function hms(t){t=Math.round(t);return t<120?t+' s':t<7200?Math.round(t/60)+' min':(t/3600).toFixed(1)+' h'}

 /* ---------- the sheet ---------- */
 var css=document.createElement('style');css.textContent=
  '.scnsheet{position:fixed;inset:0;z-index:3001;display:none;background:rgba(0,0,0,.45);align-items:flex-end;justify-content:center}.scnsheet.open{display:flex}'+
  '.scnbox{width:min(720px,100%);max-height:min(94vh,100%);overflow:auto;background:var(--panel);color:var(--text);border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));box-sizing:border-box}'+
  '@media(min-width:760px){.scnsheet{align-items:center}.scnbox{border-radius:18px}}'+
  '.scnhd{display:flex;align-items:center;gap:8px;margin-bottom:6px}.scnhd b{flex:1;font-size:17px}.scnx{font:inherit;border:1px solid var(--line);background:none;color:var(--text);border-radius:10px;padding:6px 10px;cursor:pointer}'+
  '.scnmut{color:var(--muted);font-size:13px}.scnlist{display:flex;flex-direction:column;gap:8px}.scnit{all:unset;box-sizing:border-box;cursor:pointer;display:block;border:1px solid var(--line);border-radius:14px;padding:12px}.scnit:focus-visible,.scnit:hover{border-color:var(--accent)}'+
  '.scnit b{display:block}.scnit span{display:block;font-size:13px;color:var(--muted);margin-top:2px}.scnit em{font-style:normal;font-size:12px;font-weight:800;color:var(--accent)}'+
  '.scnstep{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:14px 0 6px}'+
  '.scnopt{display:block;width:100%;text-align:left;font:inherit;border:1px solid var(--line);background:none;color:var(--text);border-radius:12px;padding:10px 12px;margin:6px 0;cursor:pointer}.scnopt[aria-pressed=true]{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}'+
  '.scngo{font:inherit;font-weight:800;border:0;border-radius:12px;padding:10px 16px;margin:8px 8px 0 0;cursor:pointer;background:var(--accent);color:var(--on-accent,#fff)}.scngo.alt{background:none;color:var(--text);border:1px solid var(--line)}.scngo:disabled{opacity:.5;cursor:default}'+
  '.scnpanel{margin:8px 0}.scnpanel h4{margin:0 0 2px;font-size:13px}.scnpanel canvas{display:block;width:100%;height:110px;touch-action:none}'+
  '.scnread{font-family:var(--mono,ui-monospace,monospace);font-size:12px;color:var(--muted);min-height:1.4em}'+
  '.scnchk{list-style:none;padding:0;margin:0}.scnchk li{padding:6px 0;border-top:1px solid var(--line);font-size:14px;display:flex;gap:8px}.scnchk li b{font-family:var(--mono,monospace);font-weight:700;margin-left:auto;white-space:nowrap}'+
  '.scnok{color:var(--good,#1a7f37);font-weight:800}.scnno{color:var(--bad,#c33);font-weight:800}'+
  '.scnta{width:100%;box-sizing:border-box;font:inherit;border:1px solid var(--line);border-radius:12px;padding:10px;background:var(--bg);color:var(--text)}'+
  '.scntab{width:100%;border-collapse:collapse;font-size:12px;font-family:var(--mono,monospace)}.scntab td,.scntab th{border-top:1px solid var(--line);padding:3px 6px;text-align:right}';
 document.head.appendChild(css);
 function ensure(){if(sh)return;sh=el('div','scnsheet');sh.innerHTML='<div class="scnbox" role="dialog" aria-modal="true" aria-label="Simulator experiments"><div class="scnhd"><b>🔬 Simulator experiments</b><button class="scnx" type="button" aria-label="Close">✕</button></div><div class="scnbody"></div></div>';
  document.body.appendChild(sh);box=sh.querySelector('.scnbody');sh.querySelector('.scnx').onclick=close;sh.addEventListener('click',function(e){if(e.target===sh)close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&sh.classList.contains('open')){e.stopPropagation();close()}},true)}
 function close(){stop();if(sh)sh.classList.remove('open')}
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;run=null}
 function open(id){ensure();sh.classList.add('open');box.innerHTML='<p class="scnmut">Loading the reactor model…</p>';
  load().then(function(){if(id&&SC[id])show(id);else list()}).catch(function(){box.innerHTML='<p>'+(LOCAL?'The experiments need Critical opened from the website or the installed app, not from a saved file.':'The simulator files could not be loaded. Check your connection, then try again.')+'</p><button class="scngo" type="button">Try again</button>';box.querySelector('button').onclick=function(){open(id)}})}

 /* ---------- the list ---------- */
 function list(){stop();
  box.innerHTML='<p class="scnmut">Each one runs the same reactor model as Critical Point. Predict first, watch it run, then explain what happened.</p><div class="scnlist">'+LIST.map(function(id){var s=SC[id],b=best(id);
   return '<button class="scnit" type="button" data-id="'+E(id)+'"><b>'+E(s.title)+'</b><span>'+E(s.concepts.map(cname).join(' · '))+'</span>'+(b!==null?'<em>Best explanation '+b+'/3</em>':'')+'</button>'}).join('')+'</div>';
  [].forEach.call(box.querySelectorAll('.scnit'),function(b){b.onclick=function(){show(b.dataset.id)}})}

 /* ---------- one scenario: predict ---------- */
 function show(id){stop();var s=SC[id],pick=null;box.scrollTop=0;
  box.innerHTML='<h3 style="margin:4px 0">'+E(s.title)+'</h3><p>'+E(s.intro)+'</p><div class="scnstep">1 · Predict</div><p><b>'+E(s.predict.question)+'</b></p>'+
   s.predict.options.map(function(o,i){return '<button class="scnopt" type="button" aria-pressed="false" data-i="'+i+'">'+E(o)+'</button>'}).join('')+
   '<button class="scngo" type="button" data-a="run" disabled>Run it</button><button class="scngo alt" type="button" data-a="back">All experiments</button>';
  [].forEach.call(box.querySelectorAll('.scnopt'),function(b){b.onclick=function(){pick=+b.dataset.i;[].forEach.call(box.querySelectorAll('.scnopt'),function(o){o.setAttribute('aria-pressed',String(o===b))});box.querySelector('[data-a=run]').disabled=false}});
  box.querySelector('[data-a=back]').onclick=list;box.querySelector('[data-a=run]').onclick=function(){watch(id,pick)}}

 /* ---------- watch it run: small multiples, one reading per panel, drawn as the model runs ---------- */
 function watch(id,pick){var s=SC[id];
  box.innerHTML='<h3 style="margin:4px 0">'+E(s.title)+'</h3><div class="scnstep">2 · Watch</div><p class="scnmut scnclock">Starting…</p>'+
   s.chart.map(function(pn,i){var g=ptitle(pn);return '<div class="scnpanel"><h4>'+E(g.name)+' <span class="scnmut">('+E(g.unit)+(pn.log?', log scale':'')+')</span></h4><canvas data-p="'+i+'" role="img" aria-label="'+E(g.name)+' against time"></canvas></div>'}).join('')+
   '<div class="scnread" aria-live="off"></div><div class="scnafter"></div>';
  run=CritRunner.start(CRIT_MODEL,s,SIG);var R=run,per=Math.max(1,Math.ceil(R.steps/360)) /* about six seconds whatever the scenario's length */,hover=null;
  var cvs=[].slice.call(box.querySelectorAll('canvas'));
  function draw(){var o=R.out,n=o.times.length;if(!n)return;var T=s.duration,st=getComputedStyle(document.body),ink=st.getPropertyValue('--muted')||'#888',line=st.getPropertyValue('--line')||'#ccc',dark=document.documentElement.getAttribute('data-theme')==='dark'||(!document.documentElement.getAttribute('data-theme')&&matchMedia('(prefers-color-scheme: dark)').matches),col=dark?'#3987e5':'#2a78d6';
   cvs.forEach(function(c){var pn=s.chart[+c.dataset.p],ys=vals(s,pn,o),dpr=window.devicePixelRatio||1,W=c.clientWidth,H=c.clientHeight;if(!W)return;c.width=W*dpr;c.height=H*dpr;var g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
    var tf=function(v){return pn.log?Math.log10(Math.max(v,1e-12)):v},lo=Infinity,hi=-Infinity;ys.forEach(function(v){if(isFinite(v)){lo=Math.min(lo,tf(v));hi=Math.max(hi,tf(v))}});if(!isFinite(lo))return;if(hi-lo<1e-9){hi+=0.5;lo-=0.5}var pad=(hi-lo)*0.08;lo-=pad;hi+=pad;
    var L=46,R2=8,Tp=6,B=16,X=function(t){return L+(W-L-R2)*t/T},Y=function(v){return Tp+(H-Tp-B)*(1-(tf(v)-lo)/(hi-lo))};
    g.strokeStyle=line;g.lineWidth=1;g.beginPath();g.moveTo(L,H-B+0.5);g.lineTo(W-R2,H-B+0.5);g.stroke();
    g.fillStyle=ink;g.font='11px system-ui,sans-serif';g.textAlign='right';var lab=function(v){return fmt(pn.log?Math.pow(10,v):v)};g.fillText(lab(hi-pad),L-4,Tp+9);g.fillText(lab(lo+pad),L-4,H-B-2);
    g.textAlign='left';g.fillText('0',L,H-3);g.textAlign='right';g.fillText(hms(T),W-R2,H-3);
    s.events.forEach(function(e){var x=X(e.at);g.strokeStyle=ink;g.setLineDash([3,3]);g.beginPath();g.moveTo(x+0.5,Tp);g.lineTo(x+0.5,H-B);g.stroke();g.setLineDash([])});
    g.strokeStyle=col;g.lineWidth=2;g.lineJoin='round';g.beginPath();var on=false;for(var i=0;i<n;i++){var v=ys[i];if(!isFinite(v)||(pn.log&&v<=0)){on=false;continue}var x=X(o.times[i]),y=Y(v);if(on)g.lineTo(x,y);else g.moveTo(x,y);on=true}g.stroke();
    if(hover!==null&&hover<n){var hx=X(o.times[hover]);g.strokeStyle=ink;g.lineWidth=1;g.beginPath();g.moveTo(hx+0.5,Tp);g.lineTo(hx+0.5,H-B);g.stroke();var hv=ys[hover];if(isFinite(hv)&&!(pn.log&&hv<=0)){g.fillStyle=col;g.beginPath();g.arc(hx,Y(hv),4,0,7);g.fill()}}});
   box.querySelector('.scnclock').textContent=R.result?'Finished: '+hms(T)+' of plant time.':'Plant time '+hms(o.times[n-1])+' of '+hms(T)}
  function readout(){var rd=box.querySelector('.scnread');if(hover===null){rd.textContent='';return}var o=R.out;rd.textContent='at '+hms(o.times[hover])+': '+s.chart.map(function(pn){var g=sig(pn.signals[0]);var g2=ptitle(pn);return g2.name.split(' (')[0]+' '+fmt(vals(s,pn,o)[hover])+' '+g2.unit}).join(' · ')}
  cvs.forEach(function(c){c.addEventListener('pointermove',function(e){var o=R.out;if(!o.times.length)return;var r=c.getBoundingClientRect(),t=(e.clientX-r.left-46)/(r.width-54)*s.duration,k=0;o.times.forEach(function(x,j){if(Math.abs(x-t)<Math.abs(o.times[k]-t))k=j});hover=k;draw();readout()});c.addEventListener('pointerleave',function(){hover=null;draw();readout()})});
  /* paced by the clock, not by frames (browsers slow frames down in the background): catch up to where ~6 s of real time
     should have got to, within a 40 ms budget per frame so the page stays responsive */
  var t0=performance.now();
  function frame(){if(run!==R)return;var now=performance.now(),want=Math.min(1,(now-t0)/6000),done=!!R.result;while(!done&&R.done()<want&&performance.now()-now<40)done=R.step(per);draw();if(done){raf=0;notice(id,pick,R.result)}else raf=requestAnimationFrame(frame)}
  raf=requestAnimationFrame(frame)}

 /* ---------- notice, explain, link ---------- */
 function notice(id,pick,res){var s=SC[id],ok=pick===s.predict.answer,a=box.querySelector('.scnafter');
  a.innerHTML='<details><summary class="scnmut">Show the numbers as a table</summary>'+table(s,res)+'</details>'+
   '<div class="scnstep">3 · Notice</div><p><span class="'+(ok?'scnok">✓ Your prediction was right.':'scnno">✗ Not what you predicted.')+'</span> You chose “'+E(s.predict.options[pick])+'”.</p><p>'+E(s.predict.why)+'</p>'+
   '<ul class="scnchk">'+res.checks.map(function(c){var spec=s.success.filter(function(k){return k.id===c.id})[0],g=sig(spec.signal);return '<li><span class="'+(c.pass?'scnok">✓':'scnno">✗')+'</span><span>'+E(c.label)+'</span><b>'+fmt(c.value)+' '+E(spec.stat==='ratio'?'×':spec.stat==='timeOfMax'||spec.stat==='timeOfMin'||spec.stat==='period'?'s':g.unit)+'</b></li>'}).join('')+
   (s.measured||[]).map(function(m){return '<li><span>·</span><span>'+E(m.label)+'</span><b>'+fmt(CritRunner.evalSpec(res,m))+'</b></li>'}).join('')+'</ul>'+
   '<div class="scnstep">4 · Explain</div><p><b>'+E(s.debrief.question)+'</b></p><textarea class="scnta" rows="4" aria-label="Your explanation"></textarea><button class="scngo" type="button" data-a="chk">Check my explanation</button><div class="scnrub"></div>';
  a.querySelector('[data-a=chk]').onclick=function(){var tx=a.querySelector('textarea').value.trim();this.disabled=true;
   a.querySelector('.scnrub').innerHTML='<p>Which of these is closest to what you wrote?</p>'+s.debrief.rubric.map(function(r){return '<button class="scnopt" type="button" data-p="'+r.points+'"><b>'+r.points+'/3</b> · '+E(r.answer)+'</button>'}).join('');
   [].forEach.call(a.querySelectorAll('.scnrub .scnopt'),function(b){b.onclick=function(){var pts=+b.dataset.p;[].forEach.call(a.querySelectorAll('.scnrub .scnopt'),function(o){o.disabled=true;o.setAttribute('aria-pressed',String(o===b))});
    keep({id:id,at:new Date().toISOString(),model:'plant.js '+ver(),seed:s.seed,pred:pick,predOk:ok,checks:res.checks.filter(function(c){return c.pass}).length+'/'+res.checks.length,text:tx.slice(0,2000),pts:pts});
    try{addXP(5+pts*5)}catch(e){}link(id,pts)}})};
  a.scrollIntoView({block:'nearest'})}
 function table(s,res){var cols=s.chart.map(function(pn){return vals(s,pn,res)}),n=res.times.length,stp=Math.max(1,Math.ceil(n/40)),rows='';
  for(var i=0;i<n;i+=stp)rows+='<tr><td>'+hms(res.times[i])+'</td>'+cols.map(function(c){return '<td>'+fmt(c[i])+'</td>'}).join('')+'</tr>';
  return '<table class="scntab"><tr><th>time</th>'+s.chart.map(function(pn){var q=ptitle(pn);return '<th>'+E(q.name)+' ('+E(q.unit)+')</th>'}).join('')+'</tr>'+rows+'</table>'}
 function link(id,pts){var s=SC[id],a=box.querySelector('.scnafter'),d=el('div');
  d.innerHTML='<p>'+(pts>=2?'Good explanation. ':'')+'Saved. </p><div class="scnstep">5 · Learn more</div>'+s.lessons.map(function(l){var ui=-1;UNITS.forEach(function(u,i){if(u.id===l.unit)ui=i});return ui<0?'':'<button class="scngo alt" type="button" data-u="'+ui+'">📘 '+E(UNITS[ui].title)+'</button>'}).join('')+
   '<div><button class="scngo" type="button" data-a="again">Try again</button><button class="scngo alt" type="button" data-a="list">All experiments</button></div>';
  a.appendChild(d);d.querySelector('[data-a=again]').onclick=function(){show(id)};d.querySelector('[data-a=list]').onclick=list;
  [].forEach.call(d.querySelectorAll('[data-u]'),function(b){b.onclick=function(){var ui=+b.dataset.u,u=UNITS[ui],li=0;u.lessons.some(function(l,k){if(!S.done[l.id]){li=k;return true}return false});close();try{startLesson(ui,li)}catch(e){}}});
  d.scrollIntoView({block:'nearest'})}

 /* ---------- the card on Learn, and #scn links ---------- */
 function card(){var pg=$('page-learn');if(!pg)return;var p=$('player');if(p&&p.classList.contains('open'))return;var old=$('scnCard');if(old)old.remove();
  var n=0,s=store();var seen={};s.attempts.forEach(function(a){seen[a.id]=1});n=Object.keys(seen).length;
  var c=el('section','card arncard');c.id='scnCard';c.innerHTML='<div class="arnrow"><span class="arnic" aria-hidden="true">🔬</span><div class="arntx"><b>Simulator experiments'+(n?' <small class="arncoin">'+n+' tried</small>':'')+'</b><span>Eight short experiments on the real reactor model: going critical, a small push, decay heat, xenon, feedback, the biggest pipe break. Predict, watch, explain.</span></div><button type="button" class="xbtn arngo" id="scnGo">Open</button></div>';
  var at=$('cpnCard')||$('arnCard')||pg.querySelector('.hero');if(at&&at.parentNode)at.parentNode.insertBefore(c,at.nextSibling);else pg.insertBefore(c,pg.firstChild);
  c.querySelector('#scnGo').onclick=function(){open()}}
 /* a lesson's done screen offers the experiments for its unit */
 function doneLink(uid){if(LOCAL)return;load().then(function(){var ids=LIST.filter(function(id){return SC[id].lessons.some(function(l){return l.unit===uid})});var ds=document.querySelector('#pBody .done-screen');
  if(!ids.length||!ds||ds.querySelector('.scndone'))return;var d=el('div','scndone');d.style.cssText='margin-top:14px;display:flex;flex-direction:column;gap:8px;align-items:center';
  d.innerHTML=ids.map(function(id){return '<button class="scngo" type="button" data-id="'+E(id)+'">🔬 Try it in the simulator: '+E(SC[id].title)+'</button>'}).join('');ds.appendChild(d);
  [].forEach.call(d.querySelectorAll('button'),function(b){b.onclick=function(){var c=$('pClose');try{if(typeof closePlayer==='function')closePlayer();else if(c)c.click()}catch(e){if(c)c.click()}open(b.dataset.id)}})}).catch(function(){})}
 var finish_scn=finish;finish=function(){var ui=null;try{if(P&&P.mode==='lesson'&&UNITS[P.ui])ui=P.ui}catch(e){}var r=finish_scn.apply(this,arguments);if(ui!==null)try{doneLink(UNITS[ui].id)}catch(e){}return r};
 var rl=renderLearn;renderLearn=function(){var o=rl.apply(this,arguments);try{card()}catch(e){}return o};
 var hm=/^#scn(?:=([a-z0-9-]+))?$/.exec(location.hash);if(hm){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}setTimeout(function(){open(hm[1])},700)}
 return {open:open,close:close,_store:store}})();
try{window.SCN_OPEN=SCN.open}catch(e){}
/* ===== simulator experiments end ===== */
