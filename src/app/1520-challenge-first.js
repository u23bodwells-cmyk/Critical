/* ===== Challenge first: a new lesson opens with its hardest question ===== */
/* The challenge takes the place of the "Already know this?" check. Crack it and you can skip the reading:
   the rest of the lesson becomes questions only (the explanations still show when you get one wrong).
   Can't do it yet? The challenge lists what the lesson will teach you on the way, then the same question
   comes back later with a "you've got the tools now" banner and a bonus for cracking it. */
var CHAL=(function(){
 var XP=15,
  BAD=/\babove\b|\bbelow\b|\bshown\b|\bprevious\b|\bearlier\b|\bremember\b|\bjust (saw|did|met|read)\b|\b(this|the) (diagram|graph|picture|table|simulation|slider|animation|chart)\b|fromb/i,
  KP=/<h3[^>]*>\s*(key points|recap|summary)/i;
 /* the challenge card is cached with the lesson, so on a replay of a finished lesson it must not pay out again */
 function fresh(){try{return !!(P&&P.mode==='lesson'&&UNITS[P.ui]&&!S.done[UNITS[P.ui].lessons[P.li].id])}catch(e){return false}}
 function esc(s){return String(s).replace(/[&<>"]/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]})}
 function txt(h){var d=document.createElement('div');d.innerHTML=h||'';return (d.textContent||'').replace(/\s+/g,' ').trim()}
 function fits(c){if(!c||c._auto||c._pre||c._mis||c._est||c._symk||c.again)return false;var p=String(c.p||'');if(BAD.test(p)||txt(p).length>500)return false;
  if(c.t==='N')return typeof c.a==='number'&&isFinite(c.a);
  return c.t==='Q'&&!!c.o&&c.o.length>=3&&typeof c.a==='number'&&c.o[c.a]!=null}
 /* the hardest question: the last calculation before the key points, or failing that the last multiple choice */
 function pick(out){var kp=lxKP(out),ft=-1,n=-1,q=-1;for(var i=0;i<kp&&i<out.length;i++){var c=out[i];if(c.t==='T'){if(ft<0)ft=i;continue}if(ft<0||!fits(c))continue;if(c.t==='N')n=i;else q=i}return n>=0?n:q}
 /* what the lesson teaches between the challenge and the question itself */
 function topics(){var a=[];if(!P||!P.cards)return a;for(var i=P.i+1;i<P.cards.length;i++){var c=P.cards[i];if(c._chalOrig)break;if(c.t!=='T')continue;var m=(c.h||'').match(/<h3[^>]*>([\s\S]*?)<\/h3>/i),t=m?txt(m[1]).replace(/^[^A-Za-z0-9"'(]+/,''):'';if(t&&!KP.test('<h3>'+t)&&!/^(quick check|practice|try it|your turn)/i.test(t)&&a.indexOf(t)<0)a.push(t)}return a.slice(0,5)}
 /* skip the reading: keep the questions, drop the explanations (but not the key points) */
 function skip(){var at=P.i,rest=P.cards.slice(at+1).filter(function(c){if(c._chalOrig)return false;if(c.t==='X')return false;if(c.t==='T')return KP.test(c.h||'');return true});
  P.cards=P.cards.slice(0,at+1).concat(rest);P._pcCopy=1;P.chalSkip=1;foot('','','');nextCard()}
 WIDGETS.chalFirst=function(box,par){var c=par.c,w=el('div','chw','',box),done=false;
  w.innerHTML='<p class="chint">This is the <b>hardest question in the lesson</b>. Crack it now and you can skip the explanations. Can\'t do it yet? That\'s the point: the lesson is the toolkit for exactly this.</p><div class="qprompt">'+c.p+'</div><div class="chans"></div><div class="chres"></div>';
  var A=w.querySelector('.chans'),R=w.querySelector('.chres');
  if(c.t==='Q'){var O=el('div','opts','',A);shuffle(c.o.map(function(_,i){return i})).forEach(function(k){var b=el('button','opt',c.o[k],O);b.type='button';b.onclick=function(){if(done)return;[].forEach.call(O.children,function(x){x.disabled=true});var ok=k===c.a;b.classList.add(ok?'right':'wrong');end(ok)}})}
  else{A.innerHTML='<div class="numrow"><input class="numin" inputmode="decimal" autocomplete="off" placeholder="Your answer"><span class="numunit">'+(c.u||'')+'</span></div><button type="button" class="wbtn pri chgo">Check</button>';var inp=A.querySelector('input'),go=A.querySelector('.chgo');
   var chk=function(){if(done)return;var v=parseNum(inp.value);if(isNaN(v)){R.innerHTML='<p class="small">Type a number, like 0.25, 420 or 3e-5.</p>';return}inp.disabled=true;go.remove();var ok=numOK(c,v);inp.style.borderColor=ok?'var(--good-line)':'var(--amber)';end(ok)};
   go.onclick=chk;inp.onkeydown=function(e){if(e.key==='Enter'&&inp.value.trim()){e.preventDefault();e.stopPropagation();chk()}}}
  var dk=el('button','linkbtn chdk','I don\'t know this yet',A);dk.type='button';dk.onclick=function(){if(done)return;[].forEach.call(A.querySelectorAll('button,input'),function(x){x.disabled=true});end(false,true)};
  function end(ok,idk){done=true;if(dk.parentNode)dk.remove();R.innerHTML='';
   if(ok){P.chalWon=1;try{sfx('combo')}catch(e){}if(fresh())award(XP);
    R.innerHTML='<p class="chwin">🔥 You cracked it!'+(fresh()?' +'+XP+' XP':'')+'</p><p>You clearly know this. Skip the reading and just answer the rest of the lesson\'s questions? If one trips you up, its explanation shows up right there.</p><button type="button" class="wbtn pri chskip">⏩ Skip the explanations</button><p class="small">Or press Continue to go through the lesson anyway.</p>';
    R.querySelector('.chskip').onclick=skip}
   else{P.chalMiss=1;if(!idk)try{sfx('wrong')}catch(e){}var t=topics();
    R.innerHTML='<p class="chlose">'+(idk?'Fair enough.':'Not yet, and that\'s fine.')+' This question is where the lesson is heading.'+(t.length?' On the way you\'ll pick up:':'')+'</p>'+(t.length?'<ul class="chlist">'+t.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>':'')+'<p class="small">🎯 You\'ll get another shot at this exact question later on, with a +'+XP+' XP bonus if you crack it. Press Continue to start.</p>'}}
  return {}};
 /* put the challenge at the front of every lesson you haven't done yet */
 var _pc=playCards;playCards=function(l){var out=_pc.apply(this,arguments);if(out._ch)return out;out._ch=1;
  try{if(S.done[l.id]||out.length<8)return out;var ci=pick(out);if(ci<0)return out;
   out[ci]=Object.assign({},out[ci],{_chalOrig:1});
   var card=Object.assign(W('chalFirst',{c:out[ci]},'🧗 Challenge first',''),{_auto:1,_key:null}),i,ti=-1,front=0;
   for(i=0;i<out.length;i++)if(out[i].t==='W'&&out[i].w==='testOut'){ti=i;break}
   if(ti>=0)out[ti]=card;else{for(i=0;i<out.length;i++)if(out[i].t==='S'){front=i+1;break}out.splice(front,0,card)}
   /* the challenge already asks you to try before you're taught, so the "predict first" guess isn't needed as well */
   for(i=out.length-1;i>=0;i--)if(out[i]._pre)out.splice(i,1)}catch(e){if(window.console)console.error(e)}return out};
 /* when the question comes back, remind you it's the challenge */
 var _sc=showCard;showCard=function(){var r=_sc.apply(this,arguments);try{var c=P&&P.cards[P.i];if(c&&c._chalOrig&&P.chalMiss&&P.mode==='lesson'){var k=document.querySelector('#pBody .pkick'),d=document.createElement('div');d.className='chback';d.innerHTML='🎯 <b>The challenge from the start.</b> You\'ve got the tools now. Go for it.';if(k)k.insertAdjacentElement('afterend',d);else $('pBody').insertBefore(d,$('pBody').firstChild)}}catch(e){if(window.console)console.error(e)}return r};
 var _gr=gotRight;gotRight=function(c){var won=c&&c._chalOrig&&P&&P.chalMiss&&!P.chalBack&&!P.st.tries;var r=_gr.apply(this,arguments);
  if(won&&!fresh())P.chalBack=1;else if(won){P.chalBack=1;award(XP);try{toast('🎯','Challenge cracked! +'+XP+' XP','You couldn\'t do it at the start of the lesson. Now you can.','quest')}catch(e){}}return r};
 var css=document.createElement('style');css.textContent='.chint{margin:0 0 10px}.chwin{font-weight:800;font-size:18px;color:var(--good-line);margin:12px 0 4px}.chlose{font-weight:700;margin:12px 0 4px}.chlist{margin:6px 0;padding-left:22px}.chlist li{margin:3px 0}.chdk{display:block;margin-top:10px}.chgo{margin-top:8px}.chskip{margin-top:4px}.chback{background:var(--soft);border-left:4px solid var(--accent);padding:8px 12px;border-radius:8px;margin:4px 0 12px;font-size:15px}';document.head.appendChild(css);
 return {pick:pick,fits:fits,skip:skip,XP:XP}})();
try{window.CHAL=CHAL}catch(_){}
