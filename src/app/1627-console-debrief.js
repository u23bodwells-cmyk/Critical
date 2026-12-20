/* ===== Console look: lesson debrief, first-run checklist and empty states ===== */
(function(){
 if(document.getElementById('dbStyle'))return;
 var X='html.ctl.ctl ';
 var css=[
 X+'#pBody .done-screen .db-eb{font:500 var(--fs-xs,11px)/16px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--acc,#f0a63a);text-align:left;margin:0 0 10px}',
 X+'#pBody .done-screen .db-strip{display:flex;gap:2px;height:2px;margin:12px 0 14px}',
 X+'#pBody .done-screen .db-strip i{flex:1;background:var(--ok,#5fc48a)}',
 X+'#pBody .done-screen .db-strip i.x{background:var(--err,#ef6a5b)}',
 X+'#pBody .done-screen .encbar,'+X+'#pBody .done-screen .encbar.big{height:3px;min-height:0;padding:0;border:0;box-sizing:border-box;border-radius:2px;background:var(--line,#2a2c31);margin:8px 0 6px;overflow:hidden}',
 X+'#pBody .done-screen .encbar i{height:100%;min-height:0;background:var(--acc,#f0a63a);border-radius:2px;display:block}',
 X+'#pBody .done-screen .db-next.sec{background:transparent;color:var(--t1,#e8e9ea);border:1px solid var(--line,#2a2c31);min-height:36px;font-weight:500}',
 X+'#pBody .done-screen .done-stats{font-variant-numeric:tabular-nums}',
 X+'#pBody .done-screen .done-stats b{font-family:var(--mono)}',
 X+'#pBody .done-screen .db-streak{font:500 var(--fs-xs,11px)/16px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--t2,#a7a9ad);margin:10px 0 14px;text-align:left}',
 X+'#pBody .done-screen .db-next{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:44px;margin:0 0 14px;padding:0 16px;border-radius:var(--r2,6px);border:1px solid var(--acc,#f0a63a);background:var(--acc,#f0a63a);color:#1a1206;font:600 13px/16px var(--mono);letter-spacing:.08em;text-transform:uppercase;cursor:pointer}',
 X+'#pBody .done-screen .db-next span{font-weight:500;opacity:.75;text-transform:none;letter-spacing:0;font-family:var(--sans)}',
 X+'#pBody .done-screen .db-next[hidden]{display:none}',
 X+'#pBody .done-screen .db-next:active{transform:translateY(1px)}',
 X+'#pBody .done-screen .db-next:focus-visible{outline:0;box-shadow:0 0 0 2px var(--s0,#0b0c0e),0 0 0 4px var(--acc-line,rgba(var(--acc-rgb,240,166,58),.45))}',
 X+'#pBody .done-screen details.db-more{margin:14px 0 0;border-top:1px solid var(--hl,rgba(255,255,255,.07));text-align:left}',
 X+'#pBody .done-screen details.db-more>summary{cursor:pointer;list-style:none;padding:12px 0;font:500 var(--fs-xs,11px)/16px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--t2,#a7a9ad)}',
 X+'#pBody .done-screen details.db-more>summary::-webkit-details-marker{display:none}',
 X+'#pBody .done-screen details.db-more>summary::after{content:" +"}',
 X+'#pBody .done-screen details.db-more[open]>summary::after{content:" \\2212"}',
 X+'#pBody .done-screen details.db-more>summary:focus-visible{outline:0;box-shadow:0 0 0 2px var(--acc-line,rgba(var(--acc-rgb,240,166,58),.45))}',
 X+'.ft-card{background:var(--s1,#111316);border:1px solid var(--hl,rgba(255,255,255,.07));border-radius:var(--r2,6px);padding:14px 16px;margin:0 0 12px;font-variant-numeric:tabular-nums;box-sizing:border-box;min-width:0}',
 X+'.ft-card .ft-eb{font:500 var(--fs-xs,11px)/16px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--t2,#a7a9ad);margin:0 0 8px}',
 X+'.ft-card ol{list-style:none;margin:0 0 12px;padding:0}',
 X+'.ft-card li{display:flex;gap:12px;padding:6px 0;border-top:1px solid var(--hl,rgba(255,255,255,.07));font:500 12px/16px var(--mono);letter-spacing:.04em;text-transform:uppercase;color:var(--t1,#ecebe8)}',
 X+'.ft-card li b{color:var(--acc,#f0a63a);font-weight:500;flex:none}',
 X+'.ft-empty{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 12px;padding:10px 14px;border:1px dashed var(--hl2,rgba(255,255,255,.12));border-radius:var(--r2,6px);font:500 var(--fs-xs,11px)/16px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--t2,#a7a9ad)}',
 X+'.ft-empty span{flex:1;min-width:0}',
 X+'.ft-b{font:500 12px/16px var(--sans);min-height:32px;padding:0 12px;border-radius:var(--r2,6px);border:1px solid var(--acc,#f0a63a);background:var(--acc,#f0a63a);color:#1a1206;cursor:pointer;text-transform:none;letter-spacing:0}',
 X+'.ft-b:focus-visible{outline:0;box-shadow:0 0 0 2px var(--s0,#0b0c0e),0 0 0 4px var(--acc-line,rgba(var(--acc-rgb,240,166,58),.45))}',
 '@media (max-width:899px){'+X+'.ft-b{min-height:44px}'+X+'.ft-empty .ft-b{width:100%}}'
 ].join('\n');
 var st=document.createElement('style');st.id='dbStyle';st.textContent=css;document.head.appendChild(st);

 function safe(f,d){try{return f()}catch(e){return d}}
 function firstRun(){return safe(function(){return !Object.keys(S.done||{}).length&&!S.xp},false)}
 function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}

 /* per-question results, kept on the current player object */
 function rec(ok){try{if(P){(P._dbRes=P._dbRes||[]).push(ok)}}catch(e){}}
 try{var _gr=gotRight;gotRight=function(c){var first=false;try{first=!P.st.tries}catch(e){}var o=_gr.apply(this,arguments);if(first)rec(true);return o}}catch(e){}
 try{var _gw=gotWrong;gotWrong=function(){var o=_gw.apply(this,arguments);rec(false);return o}}catch(e){}

 function debrief(){
  if(!document.documentElement.classList.contains('ctl'))return;
  var b=document.getElementById('pBody'),ds=b&&b.querySelector('.done-screen');
  if(!ds||ds.getAttribute('data-db')||!ds.querySelector('#dsXP'))return;
  ds.setAttribute('data-db','1');
  var lesson=P.mode==='lesson',n=lesson?(P.li+1):0;
  ds.insertBefore(el('div','db-eb','Debrief &middot; '+(lesson?'Lesson '+n:'Review')),ds.firstChild);
  var res=P._dbRes||[],stats=ds.querySelector('.done-stats');
  if(res.length&&stats){var s=el('div','db-strip');s.setAttribute('role','img');s.setAttribute('aria-label',res.filter(Boolean).length+' of '+res.length+' right first time');
   s.innerHTML=res.map(function(r){return '<i'+(r?'':' class="x"')+'></i>'}).join('');ds.insertBefore(s,stats)}
  var sk=safe(streakNow,0),counted=S.last===safe(today,''),after=stats||ds.firstChild,line;
  line=el('p','db-streak',sk>0&&counted?'Streak '+sk+' day'+(sk===1?'':'s')+' &middot; today counted':'Do one lesson today to keep it');
  after.parentNode.insertBefore(line,after.nextSibling);
  /* one primary NEXT button */
  var same=false,pb=document.getElementById('pBtn'),lbl=pb?pb.textContent.trim():'',rq=window.CTL_RQ,act;
  var btn=el('button','db-next','Next');btn.type='button';btn.id='dbNext';
  if(P.mode==='lesson'&&lbl&&!/^(Back to map|Done)$/i.test(lbl)){same=true;btn.innerHTML='Next <span>'+lbl+'</span>';act=function(){pb.click()}}
  else if(rq&&safe(rq.n,0)>0){btn.innerHTML='Next <span>Review queue, '+rq.n()+' due</span>';act=function(){closePlayer();setTimeout(function(){safe(rq.go)},50)}}
  else{btn.innerHTML='Next <span>Back to map</span>';act=function(){closePlayer()}}
  btn.onclick=act;if(same)btn.hidden=true;else btn.className+=' sec';line.parentNode.insertBefore(btn,line.nextSibling);
  /* quests and badges tuck into More */
  var mv=[].filter.call(ds.querySelectorAll(':scope>.dblock'),function(d){var t=d.querySelector('.dbt');return t&&/^(Daily quests|Badges earned)/.test(t.textContent.trim())});
  if(mv.length){var det=el('details','db-more','<summary>More</summary>');mv.forEach(function(d){det.appendChild(d)});ds.appendChild(det)}
 }
 try{var _fin=finish;finish=function(){var o=_fin.apply(this,arguments);try{debrief()}catch(e){if(window.console)console.error(e)}return o}}catch(e){}

 /* first run: Learn shows a 3-step checklist */
 function checklist(){
  if(!document.documentElement.classList.contains('ctl'))return;
  var pg=document.getElementById('page-learn'),ro=pg&&pg.querySelector(':scope>.cl-ro'),old=document.getElementById('ftCard');
  if(old)old.remove();
  if(!ro||!firstRun())return;
  var c=el('section','ft-card','<div class="ft-eb">First run &middot; 3 steps</div><ol><li><b>01</b>Open lesson 1</li><li><b>02</b>Answer the questions, mistakes are fine</li><li><b>03</b>Finish it to start your streak</li></ol><button type="button" class="ft-b">Start lesson 1</button>');
  c.id='ftCard';c.setAttribute('aria-label','First run checklist');
  c.querySelector('button').onclick=function(){safe(function(){runAction(nextAction())})};
  ro.insertBefore(c,ro.firstChild)}
 try{var _rl=renderLearn;renderLearn=function(){var o=_rl.apply(this,arguments);try{checklist()}catch(e){if(window.console)console.error(e)}return o}}catch(e){}

 /* empty Progress */
 try{var _rr=renderReview;renderReview=function(){var o=_rr.apply(this,arguments);try{
  var pg=document.getElementById('page-review'),old=document.getElementById('ftProg');if(old)old.remove();
  if(pg&&firstRun()&&document.documentElement.classList.contains('ctl')){var e=el('div','ft-empty','<span>No activity yet. Progress fills in after your first lesson.</span><button type="button" class="ft-b">Go to Learn</button>');e.id='ftProg';
   e.querySelector('button').onclick=function(){safe(function(){showPage('learn')})};pg.insertBefore(e,pg.firstChild)}}catch(e){if(window.console)console.error(e)}return o}}catch(e){}

 /* empty Exams: no papers logged */
 function examEmpty(){
  if(!document.documentElement.classList.contains('ctl')){var o=document.getElementById('ftExam');if(o)o.remove();return}
  var pg=document.getElementById('page-exam');if(!pg)return;
  var has=pg.querySelector('.exhist'),ser=pg.querySelector('.exser'),old=document.getElementById('ftExam');
  if(!ser||has){if(old)old.remove();return}
  if(old)return;
  var e=el('div','ft-empty','<span>No papers logged yet.</span><button type="button" class="ft-b">Pick a paper</button>');e.id='ftExam';
  e.querySelector('button').onclick=function(){ser.scrollIntoView({block:'center'});var f=ser.querySelector('button');if(f)f.focus()};
  var w=pg.querySelector('.exw');(w||pg).appendChild(e)}
 try{var pg=document.getElementById('page-exam'),busy=false;if(pg)new MutationObserver(function(){if(busy)return;busy=true;try{examEmpty()}catch(e){}busy=false}).observe(pg,{childList:true,subtree:true})}catch(e){}
 try{examEmpty()}catch(e){}
})();
