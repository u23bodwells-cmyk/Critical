/* ---------- the stuck helper: guided mode after two misses on the same kind of question ----------
   When a question type keeps beating you, it gets broken into small steps, each with one small answer, a hint
   that gives the reason for that step, and kind feedback. You always finish by getting it right. Used by the
   practice drills (WIDGETS.calcDrill) and the lesson's own question cards. Being stuck never costs the combo. */
(function(){var css=document.createElement('style');css.textContent=
 '.gd{margin-top:6px;border:1.5px dashed var(--line);border-radius:14px;padding:12px 14px;background:color-mix(in srgb,var(--panel) 92%,var(--glow,#0a9fd0) 8%)}'+
 '.gdhd{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted);font-weight:600}.gdhd .gddots{display:flex;gap:4px;margin-left:auto}.gddots i{width:18px;height:6px;border-radius:4px;background:var(--line)}.gddots i.on{background:var(--good-line)}.gddots i.now{background:var(--amber)}'+
 '.gddone{margin:8px 0 0;padding:0;list-style:none;font-size:15px}.gddone li{padding:3px 0;color:var(--muted)}.gddone li b{color:var(--good)}'+
 '.gdask{font-size:17px;margin:10px 0 6px;line-height:1.5}.gdline{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:20px}.gdline input{width:110px;font-size:20px;padding:9px 10px;border-radius:12px;border:2px solid var(--line)}'+
 '.gdline input.ok{border-color:var(--good-line)}.gdline input.meh{border-color:var(--amber)}.gdopts{display:flex;flex-direction:column;gap:8px}.gdopts .opt{text-align:left}'+
 '.gdbtns{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.gdfb{min-height:1.4em;margin:8px 0 0;font-size:15px}.gdfb.ok{color:var(--good)}.gdfb.meh{color:var(--warn,#b26b00)}'+
 '.gdwhy{margin-top:8px;padding:8px 10px;border-radius:10px;background:var(--warn-bg,#fff6e0);font-size:14.5px;line-height:1.5}.gdwhy .eq{margin:6px 0}'+
 '.gdwin{text-align:center;padding:14px 6px 6px}.gdwin .gdbig{font-size:40px;line-height:1}.gdwin b{display:block;font-size:20px;margin:6px 0 2px}.gdwin span{color:var(--muted);font-size:14.5px}'+
 '.gdoffer{margin-top:8px;padding:10px 12px;border-radius:12px;background:var(--warn-bg,#fff6e0);border:1.5px solid var(--amber);font-size:15px;line-height:1.5}'+
 '.opt.gdpick{outline:3px solid var(--good-line);outline-offset:2px}'+
 '.opt.gdout{opacity:.35}details.gdx{margin-top:6px}details.gdx summary{cursor:pointer;font-weight:600;color:var(--muted)}'+
 '@media (prefers-reduced-motion:no-preference){.gdwin .gdbig{animation:cdPop .5s ease-out}.gdstep{animation:gdIn .25s ease-out}}@keyframes gdIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}';
 document.head.appendChild(css)})();
/* what "kind" a question is, so similar ones count together */
function gdKind(q){if(!q)return '';if(q._k)return q._k;if(q.kind)return q.kind;var d=document.createElement('div');d.innerHTML=q.p||'';return 'p|'+d.textContent.replace(/[−\-]?\d[\d.,]*(e[−\-]?\d+)?/g,'#').replace(/\s+/g,' ').slice(0,120)}
function gdOK(raw,a,tol){var v=parseNum(raw);if(isNaN(v))return {nan:true};tol=tol==null?0.01:tol;return {ok:a===0?Math.abs(v)<1e-9:Math.abs(v-a)<=Math.abs(a)*(tol+1e-9),v:v}}
function gdSents(e){var d=String(e||'');return d.split(/\.\s+(?=[A-Z(<])/).map(function(x,i,a){return x+(i<a.length-1?'.':'')}).filter(function(x){return x.replace(/<[^>]+>/g,'').trim()})}
/* the steps for a question: from the formula (q.gd), or built from the options / the worked explanation */
function gdPlan(q){if(q.gd&&q.gd.length)return q.gd;
 var st=gdSents(q.e),hint=st.length>1?st[0]:(st[0]||'Take it one small step at a time.');
 if(q.o){var w=q.o.length>1?1+Math.floor(Math.random()*(q.o.length-1)):-1,o=[q.o[0]];if(w>0)o.push(q.o[w]);return [{ask:'Let\'s narrow it down to two. One of these is right.',opts:o,a:0,why:hint}]}
 var out=[],half=Math.max(1,Math.floor(st.length/2));
 if(st.length>=2)out.push({ask:'<b>Here\'s how to start:</b><ol class="cdsteps">'+st.slice(0,half).map(function(x){return '<li>'+x+'</li>'}).join('')+'</ol>',info:true});
 (q.b||[]).forEach(function(bb,i){out.push({ask:i===0?(st.length>=2?'Now you finish it off.':'Have a go, one box at a time.'):'And the next part.',pre:bb.pre||'',post:bb.post||'',a:bb.a,tol:bb.tol==null?0.01:Math.max(bb.tol,0.005),why:st.length>=2?st.slice(half).join(' '):hint})});
 return out}
/* run guided mode inside host. o.onDone() is called once the last step is right. */
function gdRun(host,q,o){o=o||{};var plan=gdPlan(q),i=0,tries=0,total=plan.length;host.innerHTML='';
 var box=el('div','gd',null,host),hd=el('div','gdhd',null,box),dn=el('ol','gddone',null,box),stp=el('div','gdstep',null,box);
 function head(){hd.innerHTML=glyph('steps')+' Step by step <span class="gdn">'+Math.min(i+1,total)+' of '+total+'</span><span class="gddots">'+plan.map(function(_,k){return '<i class="'+(k<i?'on':k===i?'now':'')+'"></i>'}).join('')+'</span>'}
 function T(f){try{f()}catch(e){}}
 function why(s){return s.why?'<div class="gdwhy"><b>'+glyph('bulb')+' Why:</b> '+s.why+'</div>':''}
 function ok(s,shown){T(function(){sfx('right')});dn.insertAdjacentHTML('beforeend','<li>✓ '+(shown||'')+'</li>');i++;tries=0;if(i>=total)win();else setTimeout(step,450)}
 function step(){var s=plan[i];head();stp.innerHTML='';stp.className='gdstep';void stp.offsetWidth;
  T(function(){stp.scrollIntoView({block:'nearest',behavior:'smooth'})});
  el('div','gdask',s.ask,stp);var fb=el('p','gdfb',null,stp),wb=el('div','',null,stp);
  if(s.info){var bb=el('div','gdbtns',null,stp);var g=btn(bb,'Got it →',function(){ok(s,'Plan')},'pri');stp.insertBefore(bb,fb);T(function(){g.focus({preventScroll:true})});return}
  if(s.opts){var oc=el('div','gdopts',null,stp);stp.insertBefore(oc,fb);var bs=[];shuffle(s.opts.map(function(_,k){return k})).forEach(function(k){var b=el('button','opt',s.opts[k],oc);bs.push(b);b.onclick=function(){if(b.disabled)return;
    if(k===s.a){b.classList.add('right');bs.forEach(function(x){x.disabled=true});fb.className='gdfb ok';fb.innerHTML='Yes, that\'s the one.';ok(s,'Picked the right one')}
    else{tries++;b.disabled=true;b.classList.add('wrong');fb.className='gdfb meh';fb.innerHTML='Not that one. That\'s fine: now you know which it is.';wb.innerHTML=why(s);var left=bs.filter(function(x){return !x.disabled});if(left.length===1)left[0].classList.add('gdpick')}}});return}
  var ln=el('div','gdline',null,stp);stp.insertBefore(ln,fb);if(s.pre)el('span','',s.pre,ln);var inp=el('input','numin',null,ln);inp.type='text';inp.setAttribute('inputmode','decimal');inp.setAttribute('autocomplete','off');inp.setAttribute('aria-label','Step '+(i+1)+' answer');if(s.post)el('span','',s.post,ln);
  var bb2=el('div','gdbtns',null,stp);stp.insertBefore(bb2,fb);var cb=btn(bb2,'Check',chk,'pri'),hb=btn(bb2,'Hint',function(){wb.innerHTML=why(s);hb.style.display='none'});if(!s.why)hb.style.display='none';
  inp.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();e.stopPropagation();chk()}};T(function(){inp.focus({preventScroll:true})});
  function chk(){var r=gdOK(inp.value,s.a,s.tol);if(r.nan){fb.className='gdfb meh';fb.innerHTML='Type a number here, like 25 or 0.5.';return}
   if(r.ok){inp.disabled=true;inp.className='numin ok';cb.disabled=true;hb.style.display='none';fb.className='gdfb ok';fb.innerHTML='✓ '+(r.tip||'Yes!');ok(s,(s.pre||'')+'<b>'+(typeof fxN==='function'?fxN(s.a):s.a)+'</b>'+(s.post||''));return}
   tries++;inp.className='numin meh';var sl='';T(function(){sl=r.near||numSlip(r.v,s.a)});
   if(tries>=3){fb.className='gdfb meh';fb.innerHTML='Here it is: <b>'+(typeof fxN==='function'?fxN(s.a):s.a)+'</b>. Type it in and carry on. Seeing it worked out is how this sticks.';wb.innerHTML=why(s);hb.style.display='none'}
   else if(tries===2){fb.className='gdfb meh';fb.innerHTML=(sl?sl+' ':'Not yet. ')+'Here\'s the reason for this step: have another go with it.';wb.innerHTML=why(s);hb.style.display='none'}
   else{fb.className='gdfb meh';fb.innerHTML=sl||'Not quite yet. Tap <b>Hint</b> for the reason behind this step.'}
   T(function(){inp.select()})}}
 function win(){head();stp.innerHTML='<div class="gdwin"><div class="gdbig">'+glyph('done')+'</div><b>You did it!</b><span>'+(o.winMsg||'Every step, done by you. That\'s exactly how it works.')+'</span></div>';T(function(){sfx('done')});T(function(){stp.scrollIntoView({block:'center',behavior:'smooth'})});
  T(function(){var r=box.getBoundingClientRect();if(window.NEO&&NEO.burst)NEO.burst(r.left+r.width/2,r.top+30,{n:24})});if(o.onDone)T(o.onDone)}
 step();return {plan:plan}}
