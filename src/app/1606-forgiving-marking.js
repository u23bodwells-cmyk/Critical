/* ---------- forgiving marking and flow ----------
   Number answers: "n = 5", "5.0", "5 eV", "1/4", "3×10⁻⁵", "3e-5", "1,500" all read as numbers. Too many digits is
   never wrong (with a tip on rounding). A sign slip, a power of ten, or a rounding slip gets "Nearly!" and doesn't
   count on the first go. Also: tap anywhere to continue after a right answer, long explanations folded behind
   "Why?" once you've got it right, and "3 quick cards" at the end of a lesson. */
var NUM_SUP={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-','⁺':'+'};
/* the number part of what was typed, tidied: no "n =", no unit, plain e-notation */
function numClean(s){var t=String(s==null?'':s).trim().replace(/[−–]/g,'-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g,function(m){return '^'+m.split('').map(function(c){return NUM_SUP[c]}).join('')});
 if(/=/.test(t))t=t.replace(/^[^=]{0,15}=\s*/,'');t=t.replace(/^(about|around|roughly|approx\.?|≈|~)\s*/i,'');
 if(/^[-+]?\d{1,3}(,\d{3})+(\.\d+)?/.test(t))t=t.replace(/,(?=\d{3})/g,'');else if(/^[-+]?\d+,\d+$/.test(t))t=t.replace(',','.');
 var fr=t.match(/^([-+]?\d*\.?\d+)\s*\/\s*(\d*\.?\d+)\s*$/);if(fr)return {frac:+fr[2]?(+fr[1])/(+fr[2]):NaN,m:''};
 var m=t.match(/^([-+]?(?:\d+\.?\d*|\.\d+))(?:\s*(?:[x×*·]\s*10\s*(?:\^|\*\*)?\s*\(?([-+]?\d+)\)?|[eE]([-+]?\d+)))?(.*)$/);if(!m)return null;
 var rest=m[4].trim();if(rest&&/^[-+*\/^.\d]/.test(rest))return null;var ex=m[2]!=null?m[2]:m[3]!=null?m[3]:null;return {m:m[1],ex:ex,v:Number(m[1])*(ex!=null?Math.pow(10,+ex):1)}}
function numLoose(s){var c=numClean(s);if(!c)return NaN;return c.frac!=null?c.frac:c.v}
var parseNum_fm=parseNum;parseNum=function(s){var r=parseNum_fm(s);if(!isNaN(r))return r;return numLoose(s)};
/* how precise the question asks for: "(3 s.f.)", "2 decimal places", "nearest penny" ... */
function numPrec(p){var t=String(p||'').replace(/<[^>]+>/g,' '),m=t.match(/(\d+)\s*(?:s\.\s?f\.?|sf\b|sig\.?\s*figs?|significant\s+fig)/i);if(m)return {sf:+m[1],stated:1};
 m=t.match(/(\d+)\s*(?:d\.\s?p\.?|dp\b|decimal\s+places?)/i);if(m)return {dp:+m[1],stated:1};if(/nearest (penny|cent|pence)/i.test(t))return {dp:2,stated:1};if(/nearest (whole number|integer)/i.test(t))return {dp:0,stated:1};return null}
function numSig(x){if(!x||!isFinite(x))return 0;var s=Math.abs(x).toPrecision(12).replace(/e.*$/,'').replace('.','').replace(/^0+/,'').replace(/0+$/,'');return s.length}
function numTyped(raw){var c=numClean(raw);if(!c||c.frac!=null)return null;var m=c.m.replace(/^[-+]/,''),parts=m.split('.'),ip=parts[0]||'',fp=parts[1]||'',all=(ip+fp).replace(/^0+/,'');if(!fp)all=all.replace(/0+$/,'');return {sf:all.length||1,dp:fp.length}}
function numRnd(v,pr){if(pr.sf)return Number(Number(v).toPrecision(pr.sf));var f=Math.pow(10,pr.dp);return Math.round(v*f)/f}
function numShow(v,pr){var s=pr.sf?Number(v).toPrecision(pr.sf):Number(v).toFixed(pr.dp);if(/e/.test(s))s=String(numRnd(v,pr));return s.replace(/^-/,'−')}
function numPrecTxt(pr){return pr.sf?pr.sf+' significant figure'+(pr.sf===1?'':'s'):pr.dp===0?'a whole number':pr.dp+' decimal place'+(pr.dp===1?'':'s')}
function numSfWhat(pr){return pr.sf?'Count '+pr.sf+' digit'+(pr.sf===1?'':'s')+' from the first non-zero digit, then look at the next digit: 5 or more rounds up.':pr.dp===0?'Look at the first digit after the point: 5 or more rounds up.':'Keep '+pr.dp+' digit'+(pr.dp===1?'':'s')+' after the point, then look at the next digit: 5 or more rounds up.'}
/* judge a typed number. o.prompt: the question (for the precision asked); o.nearUsed: a "Nearly!" was already given.
   Returns {ok, v, tip} or {ok:false, near:'message'} or {nan:true}. */
function numJudge(raw,a,tol,o){o=o||{};var v=parseNum(raw);if(isNaN(v)||!isFinite(a))return {nan:isNaN(v),ok:false,v:v};tol=tol==null?0.01:tol;
 var eq=function(x,y){return Math.abs(x-y)<=Math.max(Math.abs(y)*1e-9,1e-12)},within=a===0?Math.abs(v)<=(tol||1e-9):Math.abs(v-a)<=Math.abs(a)*(tol+1e-9);
 var st=numPrec(o.prompt),pr=st||(Math.abs(a-Math.round(a))>1e-9&&numSig(a)>=3?{sf:numSig(a)}:null),ty=numTyped(raw);
 var more=pr&&ty&&(pr.sf?ty.sf>pr.sf:ty.dp>pr.dp),fewer=pr&&ty&&(pr.sf?ty.sf<pr.sf:ty.dp<pr.dp),rOK=pr&&a!==0&&eq(numRnd(v,pr),numRnd(a,pr));
 var tipMore=pr?'Next time round it to '+(pr.sf?pr.sf+' s.f.':pr.dp===0?'a whole number':pr.dp+' d.p.')+': '+numShow(v,pr):'';
 if(eq(v,a))return {ok:true,v:v};
 if(rOK)return {ok:true,v:v,tip:more?tipMore:''};
 if(within){if(st&&!o.nearUsed&&(fewer||(ty&&!more)))return {ok:false,v:v,near:'Round to '+numPrecTxt(pr)+'. '+numSfWhat(pr)};
  return {ok:true,v:v,tip:more?tipMore:pr?'The full answer is '+numShow(a,pr)+(pr.sf?' ('+pr.sf+' s.f.)':'')+'.':''}}
 if(!o.nearUsed&&a!==0&&v!==0){var t2=Math.max(tol,0.005),nr=function(x){return Math.abs(x-a)<=Math.abs(a)*(t2+1e-9)||(pr&&eq(numRnd(x,pr),numRnd(a,pr)))};
  if(nr(-v))return {ok:false,v:v,near:'Check the sign: should the answer be positive or negative?'};
  for(var k=1;k<=12;k++)if(nr(v*Math.pow(10,k))||nr(v/Math.pow(10,k)))return {ok:false,v:v,near:'Your digits look right. Check the power of ten'+(/[x×]\s*10|e[-+]?\d/i.test(String(raw))?'':' (or the units)')+'.'};
  if(st&&Math.abs(v-a)<=Math.max(Math.abs(a)*0.03,1.01*(pr.sf?Math.pow(10,Math.floor(Math.log10(Math.abs(a)))-pr.sf+1):Math.pow(10,-pr.dp))))return {ok:false,v:v,near:'Round to '+numPrecTxt(pr)+'. '+numSfWhat(pr)}}
 return {ok:false,v:v}}
/* other checkers that only have the number: accept a value that rounds to the answer */
var numOK_fm=numOK;numOK=function(c,v){return numOK_fm(c,v)||numJudge(String(v),c.a,c.tol==null?0.02:c.tol,{prompt:c.p,nearUsed:1}).ok};
/* ---- flow in the lesson player ---- */
(function(){var css=document.createElement('style');css.textContent='.pfoot.ok{cursor:pointer}.fmtip{margin-top:4px;font-size:14.5px;color:var(--muted)}.fmnear{color:var(--warn,#b26b00)}details.gdx.fmwhy summary{font-size:14px}'+
 '.cdcard.mdc.cdwait{animation:fmWait .32s ease-in-out}.cdcard.mdc.cdwait .cdbox,.cdcard.mdc.cdwait .opt.sel{box-shadow:0 0 0 4px color-mix(in srgb,var(--glow,#0a9fd0) 35%,transparent)}@keyframes fmWait{30%{transform:scale(1.012)}100%{transform:none}}'+
 '.mdchip.mdauto{cursor:pointer;border:0;font:inherit}.mdchip.mdauto:not(.on){opacity:.6}.cdsur{animation:cdPop .5s ease-out}'+
 '.qk3{margin-top:14px;text-align:center}.qk3 .wbtn{font-size:16px;padding:12px 18px}.qk3 p{margin:0 0 8px;color:var(--muted);font-size:14.5px}';document.head.appendChild(css)})();
/* long explanations after a right answer fold away behind "Why?" (still one tap away) */
var foot_fm=foot;foot=function(st,head,body){try{if(st==='ok'&&body&&body.indexOf('<details')<0){var d=document.createElement('div');d.innerHTML=body;if(d.textContent.length>170)body='<details class="gdx fmwhy"><summary>Why?</summary>'+body+'</details>'}}catch(e){}return foot_fm.apply(this,arguments.length>2?[st,head,body].concat([].slice.call(arguments,3)):[st,head,body])};
/* after a right answer, tap anywhere on the feedback bar (or press Enter) to go on */
(function(){var f=$('pFoot');if(!f)return;f.addEventListener('click',function(e){if(!P||!f.classList.contains('ok'))return;if(e.target.closest('button,a,input,details,summary,select,textarea,label'))return;var b=$('pBtn');if(b&&!b.disabled&&P.onMain)P.onMain()})})();
/* the end of a lesson: "Keep going? 3 quick cards" from lessons you've already done (easy wins) */
function qk3Cards(){var cs=[];try{UNITS.forEach(function(u,ui){u.lessons.forEach(function(l){if(!S.done[l.id])return;l.cards.forEach(function(x,ci){if(x.t==='Q'&&x.o&&typeof x.a==='number'&&!S.wrong[l.id+'#'+ci])cs.push(Object.assign({},x,{_key:l.id+'#'+ci,_src:u.title+' · '+l.title}))})})})}catch(e){}return shuffle(cs).slice(0,3)}
function qk3Start(){var cs=qk3Cards();if(cs.length<3)return false;if(document.querySelector('#player.open'))closePlayer();
 P={mode:'one',qk3:1,cards:cs,i:0,xp:0,right:0,asked:0,title:'3 quick cards',color:'#534AB7',unit:'3 quick cards',combo:0,best:0,cbonus:0,mistakes:0,fixed:0,newBadges:[],levelUp:null};openPlayer();return true}
function qk3Offer(more){var b=$('pBody');if(!b||b.querySelector('.qk3')||qk3Cards().length<3)return;var d=el('div','qk3',(more?'<p>Nice run. Another 3? About a minute.</p>':'<p>On a roll? Keep going: 3 quick cards, about 1 min.</p>')+'<button type="button" class="wbtn pri" id="qk3Go">'+(more?'3 more →':'Keep going →')+'</button>',b);d.querySelector('button').onclick=function(){qk3Start()}}
var finish_fm=finish;finish=function(){var was=typeof P!=='undefined'&&P&&P.mode==='lesson'&&!P.finished,r=finish_fm.apply(this,arguments);if(was)try{if(P&&P.finished&&P.mode==='lesson')qk3Offer(false)}catch(e){}return r};
(function(){if(typeof ONE==='undefined'||!ONE.finish)return;var f=ONE.finish;ONE.finish=function(){var q=typeof P!=='undefined'&&P&&P.qk3,r=f.apply(this,arguments);if(q)try{var h=document.querySelector('#pBody .done-screen h2');if(h)h.textContent=P.right>=P.cards.length?'3 for 3! 🎉':'3 more done 🎉';var om=$('oneMore');if(om)om.closest('.dblock').remove();qk3Offer(true)}catch(e){}return r}})();
