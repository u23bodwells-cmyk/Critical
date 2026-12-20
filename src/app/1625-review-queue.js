/* ===== Review queue: everything due, on Learn and in the status bar ===== */
(function(){
 if(document.getElementById('rqStyle'))return;
 var X='html.ctl.ctl ';
 var css=[
 X+'#rqCard{grid-column:1/-1;position:relative;background:var(--s1,#111316);border:1px solid var(--hl,rgba(255,255,255,.07));border-radius:var(--r2,6px);padding:14px 16px;margin:0 0 12px;box-shadow:inset 0 1px 0 rgba(255,255,255,.04);font-variant-numeric:tabular-nums;min-width:0;box-sizing:border-box}',
 X+'#rqCard .rq-h{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 10px}',
 X+'#rqCard .rq-eb{font:500 var(--fs-xs,11px)/16px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--t2,#a7a9ad);flex:1;min-width:0}',
 X+'#rqCard .rq-eb b{color:var(--acc,#f0a63a);font-weight:500}',
 X+'#rqCard .rq-seg{display:flex;gap:2px;height:2px;margin:0 0 10px}',
 X+'#rqCard .rq-seg i{flex:1;background:var(--hl2,rgba(255,255,255,.12))}',
 X+'#rqCard .rq-seg i.on{background:var(--acc,#f0a63a)}',
 X+'#rqCard .rq-row{display:flex;align-items:center;gap:10px;padding:6px 0;border-top:1px solid var(--hl,rgba(255,255,255,.07));font-size:var(--fs-sm,13px);color:var(--t1,#ecebe8);min-width:0}',
 X+'#rqCard .rq-n{font:500 13px/16px var(--mono);width:28px;text-align:right;color:var(--t1,#ecebe8);flex:none}',
 X+'#rqCard .rq-row.z .rq-n,'+X+'#rqCard .rq-row.z .rq-l{color:var(--t3,#6e7177)}',
 X+'#rqCard .rq-l{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
 X+'#rqCard .rq-b{font:500 12px/16px var(--sans);min-height:32px;padding:0 12px;border-radius:var(--r2,6px);border:1px solid var(--hl2,rgba(255,255,255,.12));background:transparent;color:var(--t1,#ecebe8);cursor:pointer;flex:none}',
 X+'#rqCard .rq-b:hover{background:var(--s3,#1e2227)}',
 X+'#rqCard .rq-b:active{transform:translateY(1px)}',
 X+'#rqCard .rq-b.p{background:var(--acc,#f0a63a);border-color:var(--acc,#f0a63a);color:#1a1206}',
 X+'#rqCard .rq-b:focus-visible{outline:0;box-shadow:0 0 0 2px var(--s0,#0b0c0e),0 0 0 4px var(--acc-line,rgba(var(--acc-rgb,240,166,58),.45))}',
 X+'#ctlStatus .si.rqs b.am{color:var(--acc,#f0a63a)}',
 '@media (max-width:899px){'+X+'#rqCard{padding:12px}'+X+'#rqCard .rq-h .rq-b{width:100%}}'
 ].join('\n');
 var st=document.createElement('style');st.id='rqStyle';st.textContent=css;document.head.appendChild(st);

 function safe(f,d){try{return f()}catch(e){return d}}
 function queues(){
  return [
   {k:'idea',l:'Ideas',n:safe(function(){return ideasDue().length},0),go:function(){ideaReview()}},
   {k:'sym',l:'Symbols',n:safe(function(){return symDue().length},0),go:function(){symReview()}},
   {k:'fx',l:'Equations',n:safe(function(){return fxDue().length},0),go:function(){fxReview()}},
   {k:'weak',l:'Weak skills',n:safe(function(){return lxDue().length},0),go:function(){startWeak()}},
   {k:'mem',l:'Memory',n:safe(function(){return MEM.counts().due},0),go:function(){MEM.start()}}]}
 function total(Q){return Q.reduce(function(a,q){return a+q.n},0)}
 function nextDue(){
  var t=safe(today,''),best=null;
  function scan(o){if(!o)return;Object.keys(o).forEach(function(k){var d=o[k]&&o[k].due;if(typeof d==='string'&&d>t&&(!best||d<best))best=d})}
  scan(safe(function(){return ideaMem().ideas}));
  scan(safe(function(){return symMem().syms}));
  scan(safe(function(){return fxMem().eqs}));
  scan(safe(function(){return lxGet().weak}));
  return best}
 function fmt(d){var m=/^(\d+)-(\d+)-(\d+)$/.exec(d||'');if(!m)return d||'';var mo=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];return (+m[3])+' '+mo[+m[2]-1]}

 function build(){
  var pg=document.getElementById('page-learn'),ro=pg&&pg.querySelector(':scope>.cl-ro');if(!ro)return;
  var old=document.getElementById('rqCard');if(old)old.remove();
  if(safe(function(){return !Object.keys(S.done||{}).length&&!S.xp},false))return;/* first run: the checklist replaces this card */
  var Q=queues(),n=total(Q),c=document.createElement('section');c.id='rqCard';c.setAttribute('aria-label','Review queue');
  var first=null;Q.forEach(function(q){if(!first&&q.n)first=q});
  var h='<div class="rq-h"><span class="rq-eb">';
  if(n){h+='Review &middot; <b>'+n+' due</b>'}
  else{var nd=nextDue();h+='Nothing due'+(nd?' &mdash; next on '+fmt(nd):'')}
  h+='</span>';
  if(n)h+='<button type="button" class="rq-b p" data-rq="'+first.k+'">Start '+first.l.toLowerCase()+'</button>';
  else h+='<button type="button" class="rq-b" data-rq="more">Refresh memory</button>';
  h+='</div><div class="rq-seg" aria-hidden="true">'+Q.map(function(q){return '<i'+(q.n?' class="on"':'')+'></i>'}).join('')+'</div>';
  Q.forEach(function(q){h+='<div class="rq-row'+(q.n?'':' z')+'"><span class="rq-n">'+q.n+'</span><span class="rq-l">'+q.l+'</span>'+(q.n?'<button type="button" class="rq-b" data-rq="'+q.k+'">Start</button>':'')+'</div>'});
  c.innerHTML=h;
  [].forEach.call(c.querySelectorAll('[data-rq]'),function(b){b.onclick=function(){
   var k=b.getAttribute('data-rq');
   if(k==='more'){try{MEM.start()}catch(e){}return}
   Q.forEach(function(q){if(q.k===k)q.go()})}});
  ro.insertBefore(c,ro.firstChild)}

 /* status bar item */
 var bar=document.getElementById('ctlStatus'),sp=null;
 function sbar(){
  if(!bar)return;
  if(!sp){sp=document.createElement('span');sp.className='si rqs';sp.innerHTML='<span class="k">Due</span><b data-k="due">0</b>';bar.insertBefore(sp,bar.querySelector('.grow'))}
  if(document.hidden||getComputedStyle(bar).display==='none')return;
  var n=total(queues()),b=sp.querySelector('b'),s=String(n);if(b.textContent!==s)b.textContent=s;b.className=n?'am':''}
 window.CTL_RQ={n:function(){return total(queues())},next:function(){var f=null;queues().forEach(function(q){if(!f&&q.n)f=q});return f},go:function(){var Q=queues(),f=null;Q.forEach(function(q){if(!f&&q.n)f=q});if(f)f.go()}};
 try{sbar()}catch(e){}
 setInterval(function(){try{sbar()}catch(e){}},5000);

 try{var _rl=renderLearn;renderLearn=function(){var o=_rl.apply(this,arguments);try{build();sbar()}catch(e){if(window.console)console.error(e)}return o}}catch(e){}
})();
