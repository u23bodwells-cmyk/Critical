/* ===== Case arc: each case file is one investigation, one question, seven findings and a verdict ===== */
/* Uses CASE_ARCS (filled by CASEARC in the content files): {q, goal, findings:[{t, pending, s}] one per day, verdict}.
   The question sits in a slim INVESTIGATION bar on the hub, briefing, bench and debrief, with a chain of
   7 nodes (one per finding) and the verdict. The hub gets the investigation board: findings pinned as
   evidence cards, open questions for days still to do, the verdict at the end. The bench says which
   finding each step builds and numbers steps across the whole case; the debrief pins the day's finding;
   the report's conclusion opens with the verdict and the chain of reasoning. Nothing changes for a case
   without an arc. Everything is added by watching #cfx, so 1530's own calls are untouched. */
(function(){
 var X=null,busy=false;
 function E(s){return CF.esc(s)}
 function arc(c){var a=c&&CASE_ARCS[c.id];return a&&a.findings&&a.findings.length?a:null}
 function F(a,i){return a.findings[i]||{}}
 function caseNow(){var t=X&&X.querySelector('.cfcode'),m=t&&t.textContent.match(/CASE FILE (\S+)/);if(!m)return null;for(var i=0;i<CF.CASES.length;i++)if(CF.CASES[i].code===m[1])return CF.CASES[i];return null}
 function nDone(c){var n=0;c.days.forEach(function(_,i){if(CF.dayDone(c,i))n++});return n}
 function firstOpen(c){for(var i=0;i<c.days.length;i++)if(!CF.dayDone(c,i))return i;return -1}
 function steps(c){var o=CF._st(c),t=0,d=0;c.days.forEach(function(dd,di){dd.cards.forEach(function(_,j){t++;var r=o.s['d'+di+'c'+j];if(r&&r.ok)d++})});return {t:t,d:d}}
 function caseStep(c,di,i){var n=0;for(var k=0;k<di;k++)n+=c.days[k].cards.length;return n+i+1}
 function locked(c,i){return !CF.dayDone(c,i)&&!CF.dayOpen(c,i)}
 function chain(c,hi){var a=arc(c),fin=CF.done(c);return '<span class="cfch" aria-hidden="true">'+c.days.map(function(_,i){return '<i class="'+(CF.dayDone(c,i)?'dn':locked(c,i)?'lk':'op')+(i===hi?' cur':'')+'">'+(i+1)+'</i>'}).join('')+'<b class="'+(fin?'dn':'')+'">V</b></span>'}
 function bar(c,hi,extra){var a=arc(c),n=nDone(c);return '<div class="cfinv" role="note" aria-label="The investigation: '+E(a.q)+'. '+n+' of '+c.days.length+' findings."><span class="cfinl">◎ INVESTIGATION</span><span class="cfinq">'+E(a.q)+'</span>'+chain(c,hi)+(extra||'')+'</div>'}
 function feedTxt(c,di){var a=arc(c),f=F(a,di);return CF.dayDone(c,di)?(f.t||''):(f.pending||f.t||'')}
 function feed(c,di){return '<div class="cffeed">▸ Building finding '+(di+1)+': <b>'+E(feedTxt(c,di))+'</b></div>'}
 function el(html){var d=document.createElement('div');d.innerHTML=html;return d.firstChild}
 function after(ref,node){ref.parentNode.insertBefore(node,ref.nextSibling);return node}

 /* the investigation board on the hub */
 function board(c){var a=arc(c),n=nDone(c),N=c.days.length,fin=CF.done(c),sp=steps(c),o=CF._st(c),cur=firstOpen(c);
  var cards=c.days.map(function(d,i){var f=F(a,i),dn=CF.dayDone(c,i),lk=locked(c,i),t=d.cards.length,k=0;d.cards.forEach(function(_,j){var r=o.s['d'+i+'c'+j];if(r&&r.ok)k++});
   return '<li><button type="button" class="cffd '+(dn?'dn':lk?'lk':'op')+(i===cur?' cur':'')+'" data-fd="'+i+'"><span class="cffh"><span class="cffn">'+String(i+1).padStart(2,'0')+'</span><span class="cffs">'+(dn?'✓ FINDING':lk?''+CFLK()+' DAY '+(i+1):'? OPEN · DAY '+(i+1))+'</span></span>'+
    (dn?'<b>'+E(f.t)+'</b><span class="cfafx">'+E(f.s)+'</span>':'<b class="cffq">'+E(f.pending||'')+'</b>')+(dn?'':'<span class="cffp"><i style="width:'+(k/t*100)+'%"></i></span>')+'</button></li>'}).join('');
  var vd=fin?'<li>'+CASEV.vcard(c)+'</li>':'<li><div class="cfvd'+(fin?' dn':'')+'"><span class="cffh"><span class="cffn">V</span><span class="cffs">'+(fin?' VERDICT':'VERDICT')+'</span></span>'+(fin?'<b>'+E(a.verdict)+'</b><span class="cfafx">'+E(a.goal)+'</span>':'<b class="cffq">Verdict pending · '+n+' of '+N+' findings</b><span class="cfafx">'+E(a.goal)+'</span>')+'</div></li>';
  return '<section class="cfboard" aria-label="Investigation board"><div class="cfbh"><span class="cfpt">INVESTIGATION BOARD</span><span class="cfabn">'+n+'/'+N+' FINDINGS · STEP '+sp.d+' OF '+sp.t+'</span></div><div class="cfbq"><span>THE QUESTION</span>'+E(a.q)+'</div>'+(CASEV.gutT(c)?CASEV.gutShow(c):n?'':CASEV.gutBox(c,'cfbgut'))+CASEV.susHTML(c)+'<div class="cfbpr"><i style="width:'+(sp.t?sp.d/sp.t*100:0)+'%"></i></div><ol class="cfabl">'+cards+vd+'</ol></section>'}

 /* the chain so far, compact: done findings and what's still open */
 function sofar(c,upto){var a=arc(c),dn=[],op=0;c.days.forEach(function(_,i){if(CF.dayDone(c,i))dn.push('<span class="dn">✓ '+E(F(a,i).t)+'</span>');else if(i!==upto)op++});
  return '<p class="cfsof"><span class="cfsl">CHAIN SO FAR</span>'+(dn.length?dn.join('<s>→</s>'):'<span>nothing pinned yet</span>')+'<s>→</s><span class="cur">▸ today</span>'+(op?'<s>→</s><span>'+op+' more open</span>':'')+'<s>→</s><span>verdict</span></p>'}

 function decorate(){if(busy||!X||!X.classList.contains('open'))return;busy=true;try{run()}catch(e){}busy=false}
 function run(){var c=caseNow(),a=arc(c);if(!a)return;var B=X.querySelector('.cfbody');if(!B)return;var m;
  /* hub */
  var days=B.querySelector('.cfdays'),hero=B.querySelector('.cfhero');
  if(days&&hero&&!B.querySelector('.cfdeb')&&!B.querySelector('.cfrepw')){
   if(!hero.querySelector('.cfinv')){var h1=hero.querySelector('h1');var bn=el(bar(c,firstOpen(c)));if(h1)after(h1,bn);else hero.appendChild(bn)}
   if(!B.querySelector('.cfboard')){var bd=el(board(c));after(hero,bd);[].forEach.call(bd.querySelectorAll('[data-fd]'),function(b){b.onclick=function(){var d=B.querySelector('.cfday[data-d="'+b.dataset.fd+'"]');if(d)d.click()}});CASEV.bindGut(bd,c);var vg=bd.querySelector('.cfvgo');if(vg)vg.onclick=function(){CASEV.open(c)}}}
  /* briefing */
  var br=B.querySelector('.cfbrief'),k;
  if(br&&!br.querySelector('.cfinv')&&(k=br.querySelector('.cfkick'))&&(m=k.textContent.match(/DAY (\d+) OF/))){var di=+m[1]-1,f=F(a,di),dn=CF.dayDone(c,di);after(k,el(bar(c,di)));
   var ld=br.querySelector('.cflede')||k;after(ld,el('<div class="cfpanel cfbuild"><div class="cfpt">TODAY BUILDS FINDING '+(di+1)+' OF '+c.days.length+'</div><p class="cfbq2">'+(dn?'✓ '+E(f.t):'? '+E(f.pending||f.t||''))+'</p>'+sofar(c,di)+'</div>'));if(di===0&&!dn){var gb=after(br.querySelector('.cfbuild'),el(CASEV.gutBox(c)));CASEV.bindGut(gb,c)}}
  /* debrief */
  var db=B.querySelector('.cfdeb');
  if(db&&!db.querySelector('.cfinv')&&(k=db.querySelector('.cfkick'))&&(m=k.textContent.match(/DAY (\d+) DEBRIEF/))){var di2=+m[1]-1,f2=F(a,di2),h=db.querySelector('.cfhero'),hh=h&&h.querySelector('h1');
   if(hh)after(hh,el(bar(c,di2)));
   if(h&&CF.dayDone(c,di2)){var n=nDone(c),N=c.days.length,nx=firstOpen(c);
    after(h,el('<div class="cfpanel cfpin"><div class="cfpt"> FINDING '+(di2+1)+' PINNED TO THE BOARD · '+n+' OF '+N+'</div><div class="cfapc"><span class="cfpp" aria-hidden="true"></span><span class="cffn">'+String(di2+1).padStart(2,'0')+'</span><b>'+E(f2.t)+'</b><span class="cfafx">'+E(f2.s)+'</span></div>'+
     '<div class="cfpst">'+chain(c,di2)+'<span>'+(nx<0?'All findings in. <b>Your turn:</b> deliver the verdict.':'Still open: '+(N-n)+' · next: <b>'+E(F(a,nx).pending||'')+'</b>')+'</span></div></div>'))}}
  /* bench */
  var R=CF._R(),pl=B.querySelector('.cfplay');
  if(pl&&R&&R.c===c){var di3=R.di;
   var ib=pl.querySelector('.cfinv');if(ib&&+ib.dataset.d!==di3){ib.remove();ib=null}
   if(!ib){ib=el(bar(c,di3,feed(c,di3)));ib.classList.add('fd');ib.dataset.d=di3;pl.insertBefore(ib,pl.firstChild)}
   var kk=pl.querySelector('.cfcard .cfkick');if(kk&&!kk.querySelector('.cfgstep')){var s=document.createElement('span'),gn=caseStep(c,di3,R.i),gt=steps(c).t;s.className='cfgstep';s.innerHTML='<span class="cfgl"> · CASE STEP '+gn+' OF '+gt+'</span><span class="cfgs"> · '+gn+'/'+gt+'</span>';var rf=kk.querySelector('.cfref');kk.insertBefore(s,rf||null)}
   var pt=B.querySelector('.cfproc > .cfpt');if(pt&&!B.querySelector('.cfproc .cfpfind'))after(pt,el('<div class="cfpfind"><span>FINDING '+(di3+1)+' OF '+c.days.length+'</span>'+E(feedTxt(c,di3))+'</div>'))}
  /* report */
  var P=B.querySelector('.cfpaper');
  if(P&&!P.querySelector('.cfpverd')){var hc=[].filter.call(P.querySelectorAll('h2'),function(x){return /Conclusion$/.test(x.textContent)})[0];
   if(hc){var fin=CF.done(c);after(hc,el('<div class="cfpverd">'+(fin?CASEV.repHTML(c):'<p class="cfpans"><b>Verdict pending</b> · '+nDone(c)+' of '+c.days.length+' findings.</p>')+'<p><b>Answer to the question</b> “'+E(a.q)+'” '+(fin?'Answered by the seven findings below. <span class="cfpgoal">'+E(a.goal)+'</span>':'<i>Still open.</i>')+'</p>'+
    '<p class="cfcap"><b>Chain of reasoning.</b></p><ol class="cfpch">'+c.days.map(function(_,i){var f=F(a,i);return CF.dayDone(c,i)?'<li><b>'+E(f.t)+'.</b> '+E(f.s)+'</li>':'<li class="op"><i>Open: '+E(f.pending||'')+'</i></li>'}).join('')+'</ol></div>'));var pv=P.querySelector('.cfpvgo');if(pv)pv.onclick=function(){CASEV.open(c)}}}}

 function attach(x){X=x;new MutationObserver(decorate).observe(x,{childList:true,subtree:true});new MutationObserver(decorate).observe(x,{attributes:true,attributeFilter:['class']});decorate()}
 function find(){var x=document.getElementById('cfx');if(x&&x!==X)attach(x)}
 new MutationObserver(find).observe(document.body,{childList:true});find();

 var css=document.createElement('style');css.textContent=`
.cfinv{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin:10px 0 12px;padding:7px 12px;border:1px solid rgba(var(--acc-rgb,240,166,58),.28);border-left:3px solid var(--acc,#f0a63a);border-radius:var(--r2,6px);background:rgba(4,14,32,.72);font-size:14px;line-height:1.35}
.cfinl,.cfch,.cffeed,.cfbh,.cfbq span,.cffh,.cfpfind span,.cfgstep{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.1em}
.cfinl{font-size:10.5px;color:var(--acc,#f0a63a);white-space:nowrap}
.cfinq{flex:1 1 260px;min-width:0;color:var(--t1,#ecebe8);font-weight:600}
.cfch{display:inline-flex;align-items:center;gap:3px;flex:none}
.cfch i,.cfch b{display:inline-grid;place-items:center;width:17px;height:17px;border-radius:50%;font-size:9.5px;font-style:normal;font-weight:700;border:1px solid rgba(var(--acc-rgb,240,166,58),.6);color:var(--acc,#f0a63a);position:relative}
.cfch i+i::before,.cfch i+b::before{content:"";position:absolute;right:100%;top:50%;width:3px;height:1px;background:rgba(var(--acc-rgb,240,166,58),.35)}
.cfch i.dn{background:var(--ok,#5fc48a);border-color:var(--ok,#5fc48a);color:#04120a}
.cfch i.lk{opacity:.38;border-color:var(--t3,#6e7177);color:var(--t3,#6e7177)}
.cfch i.cur{box-shadow:0 0 0 2px var(--acc,#f0a63a),0 0 10px rgba(var(--acc-rgb,240,166,58),.7);border-color:var(--acc,#f0a63a);color:var(--acc,#f0a63a)}
.cfch i.dn.cur{color:#04120a}
.cfch b{border-radius:var(--r1,3px);transform:rotate(45deg) scale(.82);border-color:var(--t3,#6e7177);color:var(--t3,#6e7177)}
.cfch b.dn{background:var(--acc,#f0a63a);border-color:var(--acc,#f0a63a);color:#1a0f00}
.cffeed{flex-basis:100%;font-size:11.5px;color:var(--acc,#f0a63a);letter-spacing:.04em}
.cffeed b{color:var(--acc,#f0a63a);font-weight:600}
.cfplay>.cfinv{margin-top:0}
.cfgstep{color:var(--acc,#f0a63a)}.cfgs{display:none}
.cfpfind{margin:-2px 0 10px;padding:6px 8px;border-radius:var(--r2,6px);background:rgba(var(--acc-rgb,240,166,58),.08);border:1px solid rgba(var(--acc-rgb,240,166,58),.25);font-size:12.5px;line-height:1.35;color:var(--acc,#f0a63a)}
.cfpfind span{display:block;font-size:10px;color:var(--acc,#f0a63a);margin-bottom:2px}
.cfboard{margin:0 0 18px;padding:16px;border:1px solid rgba(var(--acc-rgb,240,166,58),.32);border-radius:var(--r3,10px);background:radial-gradient(600px 220px at 50% 0%,rgba(var(--acc-rgb,240,166,58),.07),transparent),rgba(6,16,36,.82);box-shadow:inset 0 0 60px rgba(var(--acc-rgb,240,166,58),.04)}
.cfbh{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:baseline}
.cfbh .cfpt{margin:0;color:var(--acc,#f0a63a)}
.cfabn{font-size:11px;color:var(--ok,#5fc48a)}
.cfbq{margin:8px 0 10px;font-size:19px;font-weight:700;line-height:1.3;color:#fff}
.cfbq span{display:block;font-size:10px;font-weight:400;color:var(--acc,#f0a63a);margin-bottom:3px}
.cfbpr{height:4px;border-radius:var(--r1,3px);background:rgba(var(--acc-rgb,240,166,58),.12);overflow:hidden;margin-bottom:14px}
.cfbpr i{display:block;height:100%;background:linear-gradient(90deg,var(--ok,#5fc48a),var(--acc,#f0a63a))}
.cfabl{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px 22px}
.cfabl li{position:relative;display:flex}
.cfabl li:not(:last-child)::after{content:"▸";position:absolute;right:-17px;top:50%;transform:translateY(-50%);color:rgba(var(--acc-rgb,240,166,58),.55);font-size:13px}
.cfabl li:nth-child(4n)::after{content:none}
.cffd,.cfvd{flex:1;display:flex;flex-direction:column;gap:5px;text-align:left;font:inherit;color:var(--t1,#ecebe8);padding:10px 11px 11px;border-radius:var(--r2,6px);border:1px dashed rgba(var(--acc-rgb,240,166,58),.45);background:rgba(var(--acc-rgb,240,166,58),.04);cursor:pointer;min-height:96px;box-sizing:border-box}
.cffd b{font-size:14px;line-height:1.3}
.cffq{font-weight:600;color:var(--acc,#f0a63a)}
.cfafx{font-size:12.5px;line-height:1.35;color:var(--t2,#a7a9ad)}
.cffh{display:flex;align-items:center;gap:7px;font-size:10px;color:var(--acc,#f0a63a)}
.cffn{display:inline-grid;place-items:center;min-width:22px;height:18px;padding:0 3px;border-radius:var(--r1,3px);background:rgba(var(--acc-rgb,240,166,58),.15);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;font-weight:700;color:var(--acc,#f0a63a)}
.cffd.dn{border:1px solid rgba(95,196,138,.5);background:linear-gradient(180deg,rgba(95,196,138,.10),rgba(8,24,40,.9));box-shadow:0 4px 14px rgba(0,0,0,.35);transform:rotate(-.6deg)}
.cfabl li:nth-child(even) .cffd.dn{transform:rotate(.6deg)}
.cffd.dn::before,.cfapc .cfpp{content:"";position:absolute;top:-5px;left:50%;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:radial-gradient(circle at 35% 35%,var(--err,#ef6a5b),#d63a3a);box-shadow:0 1px 2px rgba(0,0,0,.6)}
.cffd.dn .cffh{color:var(--ok,#5fc48a)}.cffd.dn .cffn{background:rgba(95,196,138,.18);color:var(--ok,#5fc48a)}
.cffd.cur{border:1px solid var(--acc,#f0a63a);box-shadow:0 0 0 1px rgba(var(--acc-rgb,240,166,58),.35),0 0 18px rgba(var(--acc-rgb,240,166,58),.18)}
.cffd.cur .cffh{color:var(--acc,#f0a63a)}
.cffd.lk{opacity:.42;cursor:default}
.cffd:hover:not(.lk){filter:brightness(1.15)}
.cffp{margin-top:auto;height:3px;border-radius:var(--r1,3px);background:rgba(255,255,255,.08);overflow:hidden}
.cffp i{display:block;height:100%;background:var(--acc,#f0a63a)}
.cfvd{cursor:default;border:1px dashed rgba(138,160,192,.5);background:repeating-linear-gradient(135deg,rgba(255,255,255,.02) 0 8px,transparent 8px 16px)}
.cfvd .cffh,.cfvd .cffn{color:var(--t3,#6e7177)}.cfvd .cffq{color:var(--t2,#a7a9ad)}
.cfvd.dn{border:1px solid var(--acc,#f0a63a);background:linear-gradient(160deg,rgba(var(--acc-rgb,240,166,58),.18),rgba(20,14,4,.85));box-shadow:0 0 22px rgba(var(--acc-rgb,240,166,58),.22)}
.cfvd.dn .cffh,.cfvd.dn .cffn{color:var(--acc,#f0a63a)}.cfvd b{font-size:14px;line-height:1.3}.cfvd.dn b{font-size:14.5px;color:#fff}
.cfbuild .cfpt{color:var(--acc,#f0a63a)}
.cfbq2{margin:4px 0 8px;font-size:16px;font-weight:700;color:#fff}
.cfsof{margin:0;display:flex;flex-wrap:wrap;align-items:center;gap:3px 6px;font-size:12.5px;color:var(--t3,#6e7177)}
.cfsof s{text-decoration:none;color:rgba(var(--acc-rgb,240,166,58),.45)}
.cfsof .cfsl{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10px;letter-spacing:.1em;color:var(--t3,#6e7177);margin-right:4px}
.cfsof .dn{color:#b8f5cf}.cfsof .cur{color:var(--acc,#f0a63a);font-weight:600}
.cfpin{border-color:rgba(95,196,138,.4)}
.cfpin .cfpt{color:var(--ok,#5fc48a)}
.cfapc{position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:12px 0;padding:14px 14px 12px;border-radius:var(--r2,6px);border:1px solid rgba(95,196,138,.55);background:linear-gradient(180deg,rgba(95,196,138,.12),rgba(8,24,40,.92));box-shadow:0 8px 22px rgba(0,0,0,.4);transform:rotate(-.4deg);animation:cfpinin .7s cubic-bezier(.2,1.4,.4,1) both .15s}
.cfapc .cfpp{animation:cfpinpp .35s ease-out both .8s}
.cfapc .cffn{background:rgba(95,196,138,.18);color:var(--ok,#5fc48a)}
.cfapc b{font-size:16px}.cfapc .cfafx{flex-basis:100%}
.cfpst{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;font-size:13px;color:var(--t2,#a7a9ad)}
.cfpst .cfch i.cur{animation:cfpinpulse 1.2s ease-out 2 .9s}
@keyframes cfpinin{0%{opacity:0;transform:translateY(-30px) rotate(-7deg) scale(1.06)}100%{opacity:1;transform:rotate(-.4deg)}}
@keyframes cfpinpp{0%{transform:scale(2.4);opacity:0}100%{transform:none;opacity:1}}
@keyframes cfpinpulse{0%{box-shadow:0 0 0 2px var(--acc,#f0a63a),0 0 0 0 rgba(95,196,138,.8)}100%{box-shadow:0 0 0 2px var(--acc,#f0a63a),0 0 0 10px rgba(95,196,138,0)}}
@media (prefers-reduced-motion:reduce){.cfapc,.cfapc .cfpp,.cfpst .cfch i.cur{animation:none}}
.cfpverd{margin:0 0 12px}
.cfpans{padding:8px 10px;border-left:3px solid currentColor;background:rgba(0,0,0,.04)}
.cfpgoal{opacity:.8}
.cfpch li{margin:3px 0}.cfpch li.op{opacity:.65}
@media (max-width:900px){.cfabl{grid-template-columns:repeat(2,minmax(0,1fr))}.cfabl li:nth-child(4n)::after{content:"▸"}.cfabl li:nth-child(2n)::after{content:none}}
@media (max-width:560px){.cfinv{flex-wrap:nowrap;flex-direction:row;padding:6px 9px;gap:4px 8px;font-size:13px}.cfinv.fd{flex-wrap:wrap}
 .cfinl{display:none}.cfinq{flex:1 1 0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.cfinv.fd .cfinq{display:block;white-space:nowrap;text-overflow:ellipsis}.cfgl{display:none}.cfgs{display:inline}
 .cfch{gap:2px}.cfch i,.cfch b{width:13px;height:13px;font-size:0}.cfch i+i::before,.cfch i+b::before{width:2px}
 .cffeed{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11px}
 .cfboard{padding:12px}.cfbq{font-size:16px}.cfabl{grid-template-columns:1fr;gap:8px}.cfabl li::after,.cfabl li:nth-child(4n)::after{content:none !important}
 .cffd .cfafx{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
 .cffd,.cfvd{min-height:0;padding:8px 10px}.cffd.dn{transform:none !important}}
@media print{.cfinv,.cfboard{display:none}}
`;document.head.appendChild(css);
})();
