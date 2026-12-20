/* ===== Case files: video explain + a week-long project at the end of a level ===== */
/* After you pass a level's test (or beat its boss) you watch a video that explains the big idea, then a
   7-day project opens. Each day plays one card at a time like a lesson: think about how you'd start,
   calculate (answers go into your lab notebook), prove things by putting a derivation in order, fit
   models to data, sketch on a scribble pad (marked kindly, with a model sketch after), explain why in
   your own words, and on the last day predict and test what a 3D atom does. One day opens per calendar
   day, and the final day always lands on a weekend. Content registers itself with CASE({...}).
   Saved in S.cf (drawings are kept on this device in critical_cfdraw, so they don't bloat sync). */
var CASES=[];function CASE(d){CASES.push(d);return d}
var CASE_MEMOS={};function CASEMEMO(id,list){CASE_MEMOS[id]=list;return list}
var CASE_ARCS={};function CASEARC(id,a){CASE_ARCS[id]=a;return a}
/* canvas colours come from the design tokens, read once */
var CFK=(function(){var c=null;return function(){if(!c){var st=getComputedStyle(document.documentElement),g=function(n,f){return (st.getPropertyValue(n)||'').trim()||f};c={acc:g('--acc','#f0a63a'),ok:g('--ok','#5fc48a'),err:g('--err','#ef6a5b'),t1:g('--t1','#ecebe8'),s1:g('--s1','#111316')}}return c}})();
var CFLK=function(o){return '<svg class="cfpadlk" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" role="img" aria-label="'+(o?'unlocked':'locked')+'"><rect x="2.2" y="5.4" width="7.6" height="5" rx="1"/><path d="'+(o?'M4 5.4V3.6a2 2 0 0 1 3.9-.6':'M4 5.4V3.8a2 2 0 0 1 4 0v1.6')+'"/></svg>'};
var CF=(function(){
 var DRAWK='critical_cfdraw',R=null,RAF=[],NOWF=function(){return new Date()};
 function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]})}
 function st(c){S.cf=S.cf||{};var o=S.cf[c.id]||(S.cf[c.id]={s:{},V:{},d:{}});o.s=o.s||{};o.V=o.V||{};o.d=o.d||{};o.hy=o.hy||{};o.j=o.j||{};o.tm=o.tm||{};return o}
 function dk(d){return dstr(d)}
 function addDays(d,n){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()+n);return x}
 function parseD(s){var p=String(s).split('-');return new Date(+p[0],+p[1]-1,+p[2])}
 function weekend(d){var g=d.getDay();return g===0||g===6}
 function nice(d){return d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short'})}
 function forLevel(m,lv){for(var i=0;i<CASES.length;i++)if(CASES[i].track===m&&CASES[i].level===lv)return CASES[i];return null}
 function byId(id){for(var i=0;i<CASES.length;i++)if(CASES[i].id===id)return CASES[i];return null}
 function testDone(c){try{return lvtPassed(c.track,c.level)||(typeof BOSS!=='undefined'&&BOSS.passed(c.track,c.level))}catch(e){return false}}
 function videoDone(c){return !!st(c).vid}
 function cardKey(c,di,i){return 'd'+di+'c'+i}
 function dayDone(c,di){return !!st(c).d[di]}
 /* when each day opens: one day per calendar day, the last one on a weekend */
 function schedule(c){var o=st(c),n=c.days.length,out=[],t=NOWF(),now=new Date(t.getFullYear(),t.getMonth(),t.getDate()),prevDone=null,planned=null;
  for(var i=0;i<n;i++){var r={i:i};
   if(o.d[i]){r.done=o.d[i];prevDone=parseD(o.d[i]);out.push(r);continue}
   var d;if(planned)d=addDays(planned,1);/* a later day, after one that isn't done yet */
   else{d=i===0||!prevDone?now:addDays(prevDone,1);if(dk(d)<dk(now))d=now}/* the next day to do: the day after the last one you finished, or today */
   if(i===n-1)while(!weekend(d))d=addDays(d,1);
   r.on=d;r.open=!planned&&dk(d)<=dk(now);planned=d;out.push(r)}
  return out}
 function dayOpen(c,di){var s=schedule(c)[di];return !!(s&&(s.done||s.open))}
 function lockWhy(c,di){var s=schedule(c)[di];if(!s||s.done||s.open)return '';if(di>0&&!st(c).d[di-1])return 'Finish Day '+di+' first';
  if(di===c.days.length-1&&!weekend(NOWF()))return 'Opens '+nice(s.on)+': the final day is always on a weekend';return 'Opens '+nice(s.on)}
 function rigour(c){var o=st(c),t=0,n=0;for(var k in o.s){var x=o.s[k];if(x&&x.ok&&x.r!=null){t+=x.r;n++}}return n?Math.round(t/n*100):100}
 function grade(p){return p>=95?'A*':p>=85?'A':p>=72?'B':p>=60?'C':'D'}
 function done(c){return c.days.every(function(_,i){return dayDone(c,i)})}
 function drawGet(){try{return JSON.parse(localStorage.getItem(DRAWK)||'{}')}catch(e){return {}}}
 function drawPut(k,v){var o=drawGet();o[k]=v;try{localStorage.setItem(DRAWK,JSON.stringify(o))}catch(e){try{storageSaveFailed(e)}catch(_){}}}
 function stopAnims(){RAF.forEach(function(f){f.stop=true});RAF=[]}
 function fmtH(v){var s=fmtN(v),m=s.match(/^(.*) × 10\^([-+]?)(\d+)$/);return m?m[1]+' × 10<sup>'+(m[2]==='-'?'−':'')+m[3]+'</sup>':s}
 function fmtN(v){if(!isFinite(v))return '–';var a=Math.abs(v);return a!==0&&(a>=1e5||a<1e-3)?v.toExponential(3).replace('e',' × 10^'):String(+v.toPrecision(4))}
 /* time on the case: counted per day while you work, with any gap over 5 minutes cut to 5 (so idle time barely counts) */
 var TK=null;
 function tick(){if(!R){TK=null;return}var t=Date.now(),o=st(R.c);if(TK&&TK.id===R.c.id&&TK.di===R.di){var dt=Math.min(300,Math.max(0,(t-TK.t)/1000));o.tm[R.di]=Math.round(((o.tm[R.di]||0)+dt)*10)/10}TK={id:R.c.id,di:R.di,t:t}}
 function tickSoon(){if(R&&(!TK||Date.now()-TK.t>15000))tick()}
 function park(){tick();TK=null;R=null}
 function timeOn(c,di){var o=st(c);if(di!=null)return o.tm[di]||0;var t=0;for(var k in o.tm)t+=o.tm[k]||0;return t}
 function fmtT(v){v=Math.round(v||0);if(v<60)return v?'under a minute':'none yet';var m=Math.round(v/60);return m<60?m+' min':Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')+' min'}

 /* ---------- the overlay ---------- */
 function shell(){var x=document.getElementById('cfx');if(x)return x;x=document.createElement('div');x.id='cfx';x.className='cfx';x.setAttribute('role','dialog');x.setAttribute('aria-modal','true');
  x.innerHTML='<div class="cfgrid"></div><header class="cfh"><button type="button" class="cfclose" aria-label="Close">✕</button><div class="cfht"></div><div class="cfhr"></div></header><div class="cfbody"></div>';document.body.appendChild(x);
  x.querySelector('.cfclose').onclick=close;x.addEventListener('keydown',function(e){if(e.key==='Escape'){e.stopPropagation();var rd=x.querySelector('.cfreader');if(rd){rd.remove();return}close()}});x.addEventListener('input',tickSoon,true);x.addEventListener('pointerdown',tickSoon,true);return x}
 function open(){var x=shell();x.classList.add('open');document.body.classList.add('noscroll');return x}
 function close(){stopAnims();if(R){park();try{save()}catch(e){}}var x=document.getElementById('cfx');if(x)x.classList.remove('open');document.body.classList.remove('noscroll');R=null;try{if(PAGE==='learn')renderLearn()}catch(e){}}
 function head(c,sub){var x=shell();x.querySelector('.cfht').innerHTML='<span class="cfcode">CASE FILE '+esc(c.code)+'</span><b>'+esc(c.title)+'</b>'+(sub?'<span class="cfsub">'+sub+'</span>':'');
  x.querySelector('.cfhr').innerHTML=videoDone(c)?'<span class="cfrig" title="Rigour: how much you worked it out yourself (hints and wrong tries lower it)">RIGOUR <b>'+rigour(c)+'%</b> <i>'+grade(rigour(c))+'</i></span>':''}

 /* ---------- stage 1: video explain ---------- */
 function video(c){var x=open(),v=c.video,o=st(c);stopAnims();head(c,' Briefing video');var B=x.querySelector('.cfbody');
  B.innerHTML='<div class="cfwrap cfvid"><div class="cfkick">STAGE 2 OF 3 · BRIEFING VIDEO</div><h1>'+esc(v.title)+'</h1><p class="cflede">'+v.intro+'</p>'+
   '<div class="cfframe"><iframe src="https://www.youtube-nocookie.com/embed/'+esc(v.yt)+'?rel=0&modestbranding=1" title="'+esc(v.title)+'" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>'+
   '<p class="cfsmall">'+esc(v.by)+' · <a href="https://www.youtube.com/watch?v='+esc(v.yt)+'" target="_blank" rel="noopener">Open it on YouTube</a> if it won\'t play here.</p>'+
   '<div class="cfpanel"><div class="cfpt">WATCH FOR</div><ol class="cfwatch">'+v.watch.map(function(w){return '<li>'+w+'</li>'}).join('')+'</ol></div>'+
   '<div class="cfpanel"><div class="cfpt">AFTER WATCHING: YOUR THOUGHTS</div>'+v.reflect.map(function(q,i){return '<label class="cfq"><span>'+q+'</span><textarea rows="3" data-r="'+i+'" placeholder="A sentence or two in your own words">'+esc((o.vr||[])[i]||'')+'</textarea></label>'}).join('')+
   '<p class="cfsmall cfvmsg"></p><button type="button" class="cfbtn pri cfvgo">'+(o.vid?'Open the project →':'✓ I\'ve watched it: open the project')+'</button></div></div>';
  B.scrollTop=0;
  B.querySelector('.cfvgo').onclick=function(){var t=[].map.call(B.querySelectorAll('[data-r]'),function(a){return a.value.trim()});
   if(t.some(function(s){return resWords(s)<4})){B.querySelector('.cfvmsg').textContent='Write a short answer to each question first (a few words is fine). It makes the project much easier.';return}
   var first=!o.vid;o.vr=t;if(first){o.vid=today();addXP(40);toast('🎬','Video done: +40 XP','The big project is open')}save();hub(c)}}

 /* ---------- stage 3: the project hub ---------- */
 function hub(c){if(!videoDone(c))return video(c);var x=open(),o=st(c),sc=schedule(c);stopAnims();park();head(c,' Big project');var B=x.querySelector('.cfbody'),fin=done(c);
  if(!o.t0){o.t0=today();save()}
  var nb=Object.keys(o.V),ev=[];c.days.forEach(function(d,di){d.cards.forEach(function(cd,i){var r=o.s[cardKey(c,di,i)];if(cd.k==='T'&&r&&r.ok)ev.push([di,i,cd])})});
  B.innerHTML='<div class="cfwrap"><div class="cfhero"><div class="cfstamp">CLASSIFIED<br><small>'+esc(c.code)+'</small></div><div class="cfkick">STAGE 3 OF 3 · BIG PROJECT · '+esc(modeName(c.track))+' LEVEL '+c.level+'</div><h1>'+esc(c.title)+'</h1><p class="cflede">'+c.tagline+'</p><details class="cfintro"><summary>▸ Background</summary>'+c.intro+'</details></div>'+
   '<div class="cfcols"><div class="cfdays">'+c.days.map(function(d,i){var s=sc[i],dn=!!s.done,op=!dn&&s.open,o2=o.s,tot=d.cards.length,dd=0;d.cards.forEach(function(_,j){if(o2[cardKey(c,i,j)]&&o2[cardKey(c,i,j)].ok)dd++});
     return '<button type="button" class="cfday'+(dn?' dn':op?' op':' lk')+'" data-d="'+i+'"><span class="cfdn">DAY '+(i+1)+'</span><span class="cfdb"><b>'+esc(d.t)+'</b><span>'+esc(d.sub)+'</span><span class="cfdm">'+(dn?'✓ Solved '+nice(parseD(s.done)):op?(dd?dd+' of '+tot+' steps logged · carry on':'Open now · '+tot+' steps · about '+d.mins+' min'):esc(lockWhy(c,i)))+(timeOn(c,i)>=60?' ·  '+fmtT(timeOn(c,i)):'')+'</span></span><span class="cfdbar"><i style="width:'+(dd/tot*100)+'%"></i></span></button>'}).join('')+
    (fin?'<button type="button" class="cfbtn pri cfrep"> Read your case report</button>':'')+'</div>'+
    '<aside class="cfnb"><div class="cfpt">LAB NOTEBOOK</div>'+(nb.length?'<dl>'+nb.map(function(k){var v=o.V[k];return '<dt>'+v.l+'</dt><dd>'+fmtH(v.v)+(v.u?' <small>'+esc(v.u)+'</small>':'')+'</dd>'}).join('')+'</dl>':'<p class="cfsmall">Results you work out go here, and later days use them.</p>')+
    '<div class="cfpt">TIME ON THE CASE</div><p class="cftime"><b>'+fmtT(timeOn(c))+'</b> logged</p>'+
    '<div class="cfpt">EVIDENCE LOCKER · '+ev.length+' DOCUMENT'+(ev.length===1?'':'S')+'</div>'+(ev.length?'<ul class="cflock">'+ev.map(function(e){return '<li><button type="button" class="cflk" data-ev="'+e[0]+':'+e[1]+'"><span>'+esc(c.code)+' · D'+(e[0]+1)+'-'+String(e[1]+1).padStart(2,'0')+'</span>'+esc(stepTitle(e[2]))+'</button></li>'}).join('')+'</ul>':'<p class="cfsmall">Documents you examine are filed here, so you can re-read them at any time.</p>')+
    '<div class="cfpt">SCHEDULE</div><p class="cfsmall">One day opens each day, and Day '+c.days.length+' always lands on a weekend, so it\'s worth saving time for it: it\'s the longest.</p></aside></div></div>';
  B.scrollTop=0;
  [].forEach.call(B.querySelectorAll('[data-d]'),function(b){b.onclick=function(){var i=+b.dataset.d;if(!dayOpen(c,i)){toast('🔒','Day '+(i+1)+' is locked',lockWhy(c,i));return}if(!o.hy[i]&&!dayDone(c,i))brief(c,i);else play(c,i)}});
  [].forEach.call(B.querySelectorAll('[data-ev]'),function(b){b.onclick=function(){var p=b.dataset.ev.split(':'),di=+p[0],i=+p[1],cd=c.days[di].cards[i],old=B.querySelector('.cfreader');if(old)old.remove();
   var rd=el('div','cfreader','<div class="cfrdbox" role="document"><button type="button" class="cfbtn cfrdx">✕ Back to the case file</button><div class="cfdoc"><div class="cfdtab">DOCUMENT '+esc(c.code)+' · D'+(di+1)+'-'+String(i+1).padStart(2,'0')+' · EVIDENCE LOCKER</div><span class="cfdstamp">ON FILE</span><div class="cfprose">'+cd.h+'</div></div></div>',B);
   var xb=rd.querySelector('.cfrdx');xb.onclick=function(){rd.remove();try{b.focus()}catch(e){}};rd.onclick=function(e){if(e.target===rd)xb.onclick()};try{xb.focus()}catch(e){}}});
  var rb=B.querySelector('.cfrep');if(rb)rb.onclick=function(){report(c)}}

 /* ---------- before a day: the briefing memo and your hypothesis ---------- */
 function brief(c,di,resume){var x=open(),o=st(c),d=c.days[di],m=(CASE_MEMOS[c.id]||[])[di],hy=o.hy[di]||{};stopAnims();park();head(c,'Day '+(di+1)+' briefing');var B=x.querySelector('.cfbody');
  var cnt={},ord=[];d.cards.forEach(function(cd){var k=kindOf(cd);if(!cnt[k[0]]){cnt[k[0]]=[k[1],0];ord.push(k[0])}cnt[k[0]][1]++});var carried=Object.keys(o.V).length;
  B.innerHTML='<div class="cfwrap cfbrief"><div class="cfkick">DAY '+(di+1)+' OF '+c.days.length+' · BRIEFING · CASE FILE '+esc(c.code)+'</div><h1>'+esc(d.t)+'</h1><p class="cflede">'+esc(d.sub)+'</p>'+
   (m?'<div class="cfmemo"><div class="cfmh"><span class="cfmt"> INCOMING MEMO</span><dl><dt>From</dt><dd>'+esc(m.from)+'</dd><dt>To</dt><dd>You, lead investigator</dd><dt>Subject</dt><dd><b>'+esc(m.subj)+'</b></dd><dt>Date</dt><dd>'+esc(nice(NOWF()))+'</dd></dl></div><div class="cfmb">'+m.body+'</div></div>':'')+
   '<div class="cfpanel cftoday"><div class="cfpt">TODAY · '+d.cards.length+' STEPS · ~'+d.mins+' MIN'+(carried?' · '+carried+' RESULT'+(carried===1?'':'S')+' IN YOUR NOTEBOOK':'')+'</div><div class="cfkinds">'+ord.map(function(k){return '<span><i>'+cnt[k][0]+'</i>'+cnt[k][1]+'× '+k+'</span>'}).join('')+'</div>'+
   '<label class="cfhypl"><span>Your prediction for today <em>(optional, checked at the end)</em></span><input type="text" class="cfhyp" maxlength="200" placeholder="I expect that…" value="'+esc(hy.h||'')+'"></label></div>'+
   '<div class="cfbtnrow"><button type="button" class="cfbtn cfbhub">Back to the case file</button><button type="button" class="cfbtn pri cfbgo">'+(resume!=null?'Back to the bench ▸':'Start Day '+(di+1)+' ▸')+'</button></div></div>';
  B.scrollTop=0;var ta=B.querySelector('.cfhyp');
  function keep(){var r=o.hy[di]||(o.hy[di]={});r.h=ta.value.trim();if(!r.at)r.at=today();save()}
  B.querySelector('.cfbhub').onclick=function(){if(ta.value.trim()||o.hy[di])keep();hub(c)};B.querySelector('.cfbgo').onclick=function(){keep();play(c,di,resume)}}

 /* ---------- after a day: the debrief ---------- */
 function dayKeys(d){var ks=[];d.cards.forEach(function(cd){var v=cd.save;if(!v)return;if(typeof v[0]==='string')ks.push(v[0]);else v.forEach(function(w){if(w&&typeof w[0]==='string')ks.push(w[0])})});return ks}
 function debrief(c,di){var x=open(),o=st(c),d=c.days[di],hy=o.hy[di]||(o.hy[di]={});stopAnims();park();head(c,'Day '+(di+1)+' debrief');var B=x.querySelector('.cfbody');
  var t=0,n=0,dn=0;d.cards.forEach(function(_,j){var r=o.s[cardKey(c,di,j)];if(r&&r.ok){dn++;if(r.r!=null){t+=r.r;n++}}});var rg=n?Math.round(t/n*100):100;
  var ks=dayKeys(d).filter(function(k,j,a){return o.V[k]&&a.indexOf(k)===j}),last=di===c.days.length-1,nOpen=!last&&dayOpen(c,di+1),nd=last?null:c.days[di+1];
  var VV=[['y','✓ Supported'],['p','≈ Partly'],['n','✗ Not supported']];
  B.innerHTML='<div class="cfwrap cfdeb"><div class="cfhero"><div class="cfstamp ok">FILED<br><small>'+esc(c.code)+' · D'+(di+1)+'</small></div><div class="cfkick">DAY '+(di+1)+' DEBRIEF · LOG FILED</div><h1>'+esc(d.t)+'</h1>'+
   '<div class="cfdst"><div><b>'+dn+'/'+d.cards.length+'</b><span>steps logged</span></div><div><b>'+rg+'%</b><span>rigour today</span></div><div><b>'+ks.length+'</b><span>new result'+(ks.length===1?'':'s')+'</span></div><div><b>'+(timeOn(c,di)>=60?fmtT(timeOn(c,di)):'&lt;1 min')+'</b><span>time on the bench</span></div></div></div>'+
   '<div class="cfbcols"><div class="cfpanel"><div class="cfpt">ADDED TO THE LAB NOTEBOOK</div>'+(ks.length?'<dl class="cfrdl">'+ks.map(function(k){var v=o.V[k];return '<dt>'+v.l+'</dt><dd>'+fmtH(v.v)+' '+esc(v.u||'')+'</dd>'}).join('')+'</dl>':'<p class="cfsmall">No numbers today.</p>')+'</div>'+
   '<div class="cfpanel"><div class="cfpt">YOUR HYPOTHESIS</div>'+(hy.h?'<blockquote class="cfhq">'+esc(hy.h)+'</blockquote><p class="cfsmall">Did today\'s results back it up?</p><div class="cfhv">'+VV.map(function(v){return '<button type="button" class="cfbtn '+v[0]+(hy.v===v[0]?' on':'')+'" data-v="'+v[0]+'">'+v[1]+'</button>'}).join('')+'</div>':'<p class="cfsmall">No prediction today.</p>')+
   '<label class="cfq"><span>One line for the record (optional):</span><input type="text" class="cfhn2" maxlength="200" value="'+esc(hy.n||'')+'" placeholder="Today showed that…"></label></div></div>'+
   '<div class="cfpanel cfnext"><div class="cfpt">'+(last?'THE CASE':'NEXT UP · DAY '+(di+2))+'</div>'+(last?'<p>That was the final day of the investigation.</p>':'<p><b>'+esc(nd.t)+'</b> · '+esc(nd.sub)+'</p><p class="cfsmall">'+(nOpen?'It\'s open now.':esc(lockWhy(c,di+1)))+'</p>')+'</div>'+
   '<div class="cfbtnrow"><button type="button" class="cfbtn cfdhub">Back to the case file</button>'+(nOpen?'<button type="button" class="cfbtn pri cfdnx">Day '+(di+2)+' briefing ▸</button>':last&&done(c)?'<button type="button" class="cfbtn pri cfdrp"> Read your case report</button>':'')+'</div></div>';
  B.scrollTop=0;
  [].forEach.call(B.querySelectorAll('[data-v]'),function(b){b.onclick=function(){hy.v=b.dataset.v;save();[].forEach.call(B.querySelectorAll('[data-v]'),function(z){z.classList.toggle('on',z===b)})}});
  var ni=B.querySelector('.cfhn2');ni.oninput=function(){hy.n=ni.value.trim();clearTimeout(ni._t);ni._t=setTimeout(save,600)};
  B.querySelector('.cfdhub').onclick=function(){save();hub(c)};var nx=B.querySelector('.cfdnx');if(nx)nx.onclick=function(){save();if(o.hy[di+1]||dayDone(c,di+1))play(c,di+1);else brief(c,di+1)};var rp=B.querySelector('.cfdrp');if(rp)rp.onclick=function(){report(c)}}

 /* ---------- a day, one card at a time ---------- */
 function play(c,di,at){var x=open(),o=st(c),d=c.days[di];stopAnims();
  var i=at!=null?at:0;if(at==null){while(i<d.cards.length&&o.s[cardKey(c,di,i)]&&o.s[cardKey(c,di,i)].ok)i++;if(i>=d.cards.length)i=0}
  R={c:c,di:di,i:i};head(c,'Day '+(di+1)+': '+esc(d.t));
  var B=x.querySelector('.cfbody');B.innerHTML='<div class="cfws"><button type="button" class="cfpstrip" aria-expanded="false"></button><aside class="cfproc" aria-label="Today\'s procedure"></aside><div class="cfplay"><div class="cfbar"><i></i></div><div class="cfcard"></div><div class="cfhint"></div></div><aside class="cfside" aria-label="Objective and lab notebook"></aside></div><footer class="cffoot"><div class="cffb"></div><div class="cfbtns"><button type="button" class="cfbtn cfback" aria-label="Previous step">←</button><button type="button" class="cfbtn cfhb"> Manual</button><button type="button" class="cfbtn pri cfmain">Next step ▸</button></div></footer>';
  var ws=B.querySelector('.cfws'),pst=B.querySelector('.cfpstrip');pst.onclick=function(){var on=ws.classList.toggle('open');pst.setAttribute('aria-expanded',on?'true':'false')};
  show()}
 function show(){stopAnims();tick();var x=shell(),c=R.c,d=c.days[R.di],card=d.cards[R.i],o=st(c),key=cardKey(c,R.di,R.i),rec=o.s[key]||(o.s[key]={}),B=x.querySelector('.cfcard'),F=x.querySelector('.cffb'),M=x.querySelector('.cfmain'),H=x.querySelector('.cfhb'),HB=x.querySelector('.cfhint');
  x.querySelector('.cfbar i').style.width=(R.i/d.cards.length*100)+'%';x.querySelector('.cfbody').scrollTop=0;
  F.innerHTML='';HB.innerHTML='';rec.h=rec.h||0;rec.w=rec.w||0;
  B.innerHTML='<div class="cfkick">DAY '+(R.di+1)+' · STEP '+(R.i+1)+' OF '+d.cards.length+' · '+kindOf(card)[0]+'</div>';
  var inst=(K[card.k]||K.T)(card,B,rec,c)||{};bench();
  var hints=(card.hints||[]).slice();if(inst.autoHints)hints=inst.autoHints(hints);
  function hintOut(){HB.innerHTML=hints.slice(0,rec.h).map(function(h,j){return '<div class="cfhn"><b>Lab manual, note '+(j+1)+'</b> '+(typeof h==='function'?h():h)+'</div>'}).join('')}
  H.style.display=hints.length&&!rec.ok?'':'none';H.textContent=' Manual '+(Math.min(rec.h,hints.length))+'/'+hints.length;if(rec.h)hintOut();
  H.onclick=function(){if(rec.h>=hints.length)return;rec.h++;save();H.textContent=' Manual '+rec.h+'/'+hints.length;hintOut();try{HB.lastChild.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(e){}if(inst.onHint)inst.onHint(rec.h)};
  x.querySelector('.cfback').onclick=function(){if(R.i>0){R.i--;show()}else hub(c)};
  function cont(){M.textContent=R.i===d.cards.length-1?'File today\'s log ▸':'Next step ▸';M.disabled=false;M.onclick=next}
  function solved(fb){var first=!rec.ok;rec.ok=1;if(rec.r==null||first)rec.r=card.k==='draw'||card.k==='T'?1:Math.max(0.25,1-0.2*rec.h-0.1*Math.min(rec.w,3));save();
   if(first&&inst.scored!==false&&card.k!=='T'){var xp=Math.round(card.k==='draw'?25:15*rec.r+5);addXP(xp);fb=(fb||'')+'<span class="cfxp">+'+xp+' XP</span>'}
   F.innerHTML=fb||'';F.className='cffb ok';H.style.display='none';head(c,'Day '+(R.di+1)+': '+esc(d.t));bench();cont()}
  function wrong(fb){rec.w++;save();F.innerHTML=fb||'';F.className='cffb no'}
  if(inst.check&&!rec.ok){F.className='cffb';M.textContent=inst.label||'Log result';M.disabled=false;M.onclick=function(){var r=inst.check()||{};if(r.ok)solved(r.msg);else if(r.soft){F.innerHTML=r.msg||'';F.className='cffb'}else wrong(r.msg)}}
  else{if(inst.check&&rec.ok&&inst.review)inst.review();if(!inst.check&&!inst.manual&&!rec.ok){rec.ok=1;rec.r=1;save()}/* reading, exploring and the free-play lab count as done once you've seen them */if(!inst.check&&!rec.ok&&inst.manual){M.textContent='Next step ▸';M.disabled=true;inst.manual(function(fb){solved(fb)})}else cont()}
  inst._solve=solved}
 function next(){tick();var c=R.c,d=c.days[R.di],o=st(c);if(R.i<d.cards.length-1){R.i++;show();return}
  var all=d.cards.every(function(_,j){var r=o.s[cardKey(c,R.di,j)];return r&&r.ok});
  if(!all){var j=0;while(o.s[cardKey(c,R.di,j)]&&o.s[cardKey(c,R.di,j)].ok)j++;toast('📝','A step still needs doing','Step '+(j+1)+' of Day '+(R.di+1));R.i=j;show();return}
  var first=!o.d[R.di];if(first){o.d[R.di]=today();save();addXP(60);try{confetti()}catch(e){}}
  var last=R.di===c.days.length-1;if(last&&first){addXP(300);TK=null;save();if(typeof GOAL!=='undefined'&&GOAL.finale)return GOAL.finale(c);toast('🏆','Case closed! +300 XP',c.title);return report(c)}
  if(first)toast('🗂','Day '+(R.di+1)+' solved: +60 XP','Your log is filed');save();debrief(c,R.di)}

 /* ---------- the bench around a step: today's procedure, the objective and the live notebook ---------- */
 var KN={T:['EVIDENCE','▤'],think:['PLAN','◇'],calc:['ANALYSIS','∑'],choice:['DECISION','⇄'],derive:['PROOF','∴'],fit:['DATA FIT','⌇'],plot:['SIMULATION','∿'],draw:['SKETCH','✎'],explain:['REPORT','¶'],shoot:['SOLVER','◎']};
 function kindOf(cd){return KN[cd.k]||(cd.mode==='lab'?['LAB','◉']:['EXPERIMENT',''])}
 function plain(h){var d=document.createElement('div');d.innerHTML=plainR(String(h||'').replace(/<\/?(p|h2|h3|li|div|table|tr)[^>]*>/g,' '));return d.textContent.replace(/\s+/g,' ').trim()}
 function stepTitle(cd){if(cd.k==='T'){var m=String(cd.h).match(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/);if(m)return plain(m[1])}if(cd.title)return cd.title;var t=plain(cd.p||cd.h||'');return t.length>70?t.slice(0,68).replace(/\s+\S*$/,'')+'…':t}
 function frontier(c,di){var o=st(c),d=c.days[di],j=0;while(j<d.cards.length&&o.s[cardKey(c,di,j)]&&o.s[cardKey(c,di,j)].ok)j++;return Math.min(j,d.cards.length-1)}
 function bench(){var x=shell(),P=x.querySelector('.cfproc'),S=x.querySelector('.cfside'),T=x.querySelector('.cfpstrip');if(!P||!R)return;var c=R.c,d=c.days[R.di],o=st(c),fr=frontier(c,R.di),n=0;
  P.innerHTML='<div class="cfpt">PROCEDURE · DAY '+(R.di+1)+'</div><ol>'+d.cards.map(function(cd,j){var r=o.s[cardKey(c,R.di,j)],ok=!!(r&&r.ok),k=kindOf(cd),cls=j===R.i?'cur':ok?'dn':j<=Math.max(fr,R.i)?'op':'lk';if(ok)n++;
   return '<li><button type="button" class="cfps '+cls+'" data-i="'+j+'"'+(cls==='lk'?' disabled':'')+'><i>'+k[1]+'</i><span><b>'+String(j+1).padStart(2,'0')+' · '+k[0]+'</b><em>'+esc(stepTitle(cd))+'</em></span><s>'+(ok?'✓':j===R.i?'▸':'')+'</s></button></li>'}).join('')+'</ol>';
  [].forEach.call(P.querySelectorAll('[data-i]'),function(b){b.onclick=function(){var j=+b.dataset.i;if(b.disabled||j===R.i)return;R.i=j;var w=x.querySelector('.cfws');if(w)w.classList.remove('open');show()}});
  var cur=P.querySelector('.cfps.cur');if(cur&&P.scrollHeight>P.clientHeight){try{P.scrollTop=Math.max(0,cur.offsetTop-P.clientHeight/2)}catch(e){}}
  var nb=Object.keys(o.V);
  if(!S.querySelector('.cfsidei')){S.innerHTML='<div class="cfsidei"></div><div class="cfjw"><div class="cfpt">FIELD JOURNAL · DAY '+(R.di+1)+'</div><textarea class="cfjr" rows="6" aria-label="Field journal for Day '+(R.di+1)+'" placeholder="Rough notes for yourself: ideas, doubts, things to check later. Saved as you type."></textarea><p class="cfsmall cfjs"></p></div>';
   var J=S.querySelector('.cfjr'),dj=R.di;J.value=o.j[dj]||'';J.oninput=function(){o.j[dj]=J.value;clearTimeout(J._t);J._t=setTimeout(function(){save();var q=S.querySelector('.cfjs');if(q)q.textContent='Saved at '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})},700)}}
  S.querySelector('.cfsidei').innerHTML='<div class="cfpt">OBJECTIVE</div><p class="cfobj"><b>'+esc(d.t)+'</b>'+esc(d.sub)+'</p><button type="button" class="cfbtn cfrb"> Re-read the briefing</button><div class="cfpt">LAB NOTEBOOK · '+nb.length+' RESULT'+(nb.length===1?'':'S')+'</div>'+(nb.length?'<dl>'+nb.map(function(k){var v=o.V[k];return '<dt>'+v.l+'</dt><dd>'+fmtH(v.v)+(v.u?' <small>'+esc(v.u)+'</small>':'')+'</dd>'}).join('')+'</dl>':'<p class="cfsmall">Nothing logged yet. Results you work out are saved here, and later steps use them.</p>')+
   '<div class="cfpt">TODAY\'S LOG</div><div class="cfprog"><i style="width:'+(n/d.cards.length*100)+'%"></i></div><p class="cfsmall">'+n+' of '+d.cards.length+' steps logged'+(timeOn(c,R.di)>=60?' ·  '+fmtT(timeOn(c,R.di)):'')+'</p>';
  var rbb=S.querySelector('.cfrb');if(rbb)rbb.onclick=function(){brief(c,R.di,R.i)};
  if(T)T.innerHTML='<span>▤ PROCEDURE · STEP '+(R.i+1)+'/'+d.cards.length+'</span><span> '+nb.length+' result'+(nb.length===1?'':'s')+' ▾</span>'}

 /* ---------- card types ---------- */
 var K={};
 K.T=function(card,B,rec,c){var dc=el('div','cfdoc','<div class="cfdtab">DOCUMENT '+esc(c?c.code:'')+(R?' · D'+(R.di+1)+'-'+String(R.i+1).padStart(2,'0'):'')+'</div><span class="cfdstamp">ON FILE</span>',B);el('div','cfprose',card.h,dc);return {}};
 /* how would you go about it? find a productive approach */
 K.think=function(card,B,rec){el('div','cfthinkh','<span class="cfbrain">◇</span> <b>Plan the approach.</b> How would you tackle this?',B);el('div','cfprompt',card.p,B);var box=el('div','cfopts',null,B),fb=el('div','cfthinkfb',null,B),got=!!rec.ok;
  shuffle(card.o.slice()).forEach(function(op){var b=el('button','cfopt',op[0],box);b.type='button';if(got&&op[1])b.classList.add('good');b.onclick=function(){if(got||b.disabled)return;if(op[1]){got=true;b.classList.add('good');fb.innerHTML='<b>Yes.</b> '+op[2];inst._go('<b>Good thinking.</b>')}else{b.disabled=true;b.classList.add('meh');rec.w=(rec.w||0)+0.5;save();fb.innerHTML='<b>Hmm, think about it:</b> '+op[2]}}});
  if(got){var g=card.o.filter(function(o){return o[1]})[0];fb.innerHTML='<b>Yes.</b> '+g[2]}
  var inst={manual:function(go){inst._go=go}};return inst};
 K.calc=function(card,B,rec,c){var o=st(c),a=typeof card.a==='function'?card.a(o.V):card.a,tol=card.tol==null?0.02:card.tol;el('div','cfprompt',card.p,B);
  var r=el('div','cfnum','<input inputmode="decimal" autocomplete="off" placeholder="Your answer"><span>'+(card.u||'')+'</span>',B),inp=r.querySelector('input');el('p','cfsmall','Type a number. Powers of ten can go in as 3e-5 or 3×10^-5.',B);
  var ex=el('div','cfexp',null,B);if(rec.ok){inp.value=rec.v!=null?rec.v:'';inp.disabled=true;ex.innerHTML=card.e?'<b>Working:</b> '+card.e:''}
  inp.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();var m=document.querySelector('#cfx .cfmain');if(m&&!m.disabled)m.click()}};setTimeout(function(){try{if(!rec.ok)inp.focus({preventScroll:true})}catch(e){}},60);
  function okv(v){return a===0?Math.abs(v)<=tol:Math.abs(v-a)<=Math.abs(a)*(tol+1e-9)}
  return {check:function(){var v=parseNum(inp.value);if(isNaN(v))return {soft:1,msg:'Type a number, like 0.25, 420 or 3e-5.'};
   if(okv(v)){rec.v=inp.value.trim();inp.disabled=true;if(card.save){o.V[card.save[0]]={v:a,l:card.save[1],u:card.save[2]||card.u||''}}ex.innerHTML=card.e?'<b>Working:</b> '+card.e:'';return {ok:1,msg:'<b>'+(['Spot on.','Exactly right.','Nailed it.','That\'s it.'][Math.floor(Math.random()*4)])+'</b>'+(card.save?' Saved to your notebook.':'')}}
   var s='';try{s=numSlip(v,a)}catch(e){}if(!s&&a!==0&&v!==0){var q=Math.log10(Math.abs(v/a));if(Math.abs(q-Math.round(q))<0.03&&Math.round(q)!==0)s='Check your powers of ten.'}
   if(rec.w>=2&&!B.querySelector('.cfreveal')){var rv=el('button','cfbtn cfreveal','Show me the working',B);rv.type='button';rv.onclick=function(){rec.h=Math.max(rec.h,3);rv.remove();ex.innerHTML='<b>Working:</b> '+(card.e||'')+'<br>Now type the answer.'}}
   return {msg:'<b>Doesn\'t check out yet.</b> '+(s||card.nudge||'Check each step of your working.')}}}};
 K.choice=function(card,B,rec){el('div','cfprompt',card.p,B);var box=el('div','cfopts',null,B),sel=-1,ex=el('div','cfexp',null,B),order=shuffle(card.o.map(function(_,i){return i}));
  order.forEach(function(k){var b=el('button','cfopt',card.o[k],box);b.type='button';b.dataset.k=k;if(rec.ok&&k===card.a)b.classList.add('good');b.onclick=function(){if(rec.ok||b.disabled)return;sel=k;[].forEach.call(box.children,function(x){x.classList.toggle('sel',x===b)})}});
  if(rec.ok&&card.e)ex.innerHTML=card.e;
  return {check:function(){if(sel<0)return {soft:1,msg:'Pick one first.'};var b=box.querySelector('[data-k="'+sel+'"]');if(sel===card.a){b.classList.remove('sel');b.classList.add('good');ex.innerHTML=card.e||'';return {ok:1,msg:'<b>Right.</b>'}}b.disabled=true;b.classList.remove('sel');b.classList.add('meh');sel=-1;return {msg:'<b>Not that one.</b> '+(card.why&&card.why[+b.dataset.k]||'Think it through again.')}}}};
 /* prove it: put the lines in order and justify each one */
 K.derive=function(card,B,rec){el('div','cfprompt',card.p,B);el('p','cfsmall','Put the lines in order with ▲▼ (the first line is fixed), then pick the reason each line follows from the one above.',B);
  var L=card.lines,J=shuffle(L.slice(1).map(function(l){return l[1]}).concat(card.extra||[])).filter(function(v,i,a){return a.indexOf(v)===i}),ord=[0].concat(shuffle(L.slice(1).map(function(_,i){return i+1}))),pick={},ol=el('ol','cfder',null,B),ex=el('div','cfexp',null,B),lock=!!rec.ok;
  if(lock){ord=L.map(function(_,i){return i});L.forEach(function(l,i){pick[i]=l[1]})}
  function draw(){ol.innerHTML='';ord.forEach(function(k,p){var li=el('li',k===0?'fixed':'','<span class="cfdl">'+L[k][0]+'</span>',ol);
    if(k===0){el('span','cfjust fixed','Starting point',li);return}
    var sel=document.createElement('select');sel.className='cfjust';sel.innerHTML='<option value="">Why? Pick a reason…</option>'+J.map(function(j){return '<option value="'+esc(j)+'"'+(pick[k]===j?' selected':'')+'>'+esc(plainR(j))+'</option>'}).join('');sel.disabled=lock;sel.onchange=function(){pick[k]=sel.value};li.appendChild(sel);
    if(!lock){var mv=el('span','cfmv','<button type="button" aria-label="Move up">▲</button><button type="button" aria-label="Move down">▼</button>',li),bs=mv.querySelectorAll('button');bs[0].onclick=function(){if(p<=1)return;var t=ord[p-1];ord[p-1]=k;ord[p]=t;draw()};bs[1].onclick=function(){if(p>=ord.length-1)return;var t=ord[p+1];ord[p+1]=k;ord[p]=t;draw()}}})}
  draw();if(lock&&card.e)ex.innerHTML=card.e;
  return {autoHints:function(h){return h.concat([function(){var p=1;while(p<ord.length&&ord[p]===p)p++;return p<ord.length?'This line comes next: <span class="cfdl">'+L[p][0]+'</span>':'Your order is right: it\'s the reasons that need another look.'},function(){var bad=[];ord.forEach(function(k){if(k&&pick[k]!==L[k][1])bad.push(k)});[].forEach.call(ol.children,function(li,p){li.classList.toggle('badj',bad.indexOf(ord[p])>=0)});return bad.length?'The lines outlined in amber have the wrong reason (or none yet).':'Every reason is right: check the order.'}])},
   check:function(){var oo=ord.every(function(k,i){return k===i}),jj=L.every(function(l,i){return i===0||pick[i]===l[1]});
    [].forEach.call(ol.children,function(li,p){li.classList.toggle('okl',ord[p]===p);li.classList.remove('badj')});
    if(oo&&jj){lock=true;draw();[].forEach.call(ol.children,function(li){li.classList.add('okl')});ex.innerHTML=card.e||'';return {ok:1,msg:'<b>Proof complete.</b> Every line follows from the one before.'}}
    var no=ord.filter(function(k,i){return k===i}).length,nj=L.filter(function(l,i){return i>0&&pick[i]===l[1]}).length;return {msg:'<b>'+no+' of '+L.length+'</b> lines are in the right place (green) and <b>'+nj+' of '+(L.length-1)+'</b> reasons are right. Keep going.'}}}};
 /* a dropdown can't show HTML, so a reason's superscripts and subscripts are written out as ^(…) and _… */
 function plainR(t){return String(t).replace(/<sup>([^<]*)<\/sup>/g,function(_,x){return x.length>1?'^('+x+')':'^'+x}).replace(/<sub>([^<]*)<\/sub>/g,'_$1').replace(/<[^>]+>/g,'')}
 /* explain it in your own words */
 function norm(t){return ' '+String(t).toLowerCase().replace(/[−–]/g,'-').replace(/[^a-z0-9.\/²³⁴⁻₀₁ψλφħδ√()=\-]+/g,' ')+' '}
 /* key-idea marking that forgives typos, US spellings, word endings and a word or two in between:
    a keyword word of 4+ letters also matches as a word stem ("tunnel" ~ "tunnelling"), words of 5+ letters may
    have one slip (8+ letters: two), and the words of a phrase may have up to 2 other words between them. */
 function uk(t){return String(t).toLowerCase().replace(/([a-z])iz(e|ed|es|ing|ation|ations)\b/g,'$1is$2').replace(/([a-z])yz(e|ed|es|ing)\b/g,'$1ys$2').replace(/\bcolor/g,'colour').replace(/\bbehavior/g,'behaviour')}
 function lev(a,b,mx){if(Math.abs(a.length-b.length)>mx)return mx+1;var pp=null,p=[],i,j;for(j=0;j<=b.length;j++)p[j]=j;
  for(i=1;i<=a.length;i++){var c=[i],lo=i;for(j=1;j<=b.length;j++){var v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(pp&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,pp[j-2]+1);c[j]=v;if(v<lo)lo=v}if(lo>mx)return mx+1;pp=p;p=c}return p[b.length]}
 /* real words that look alike are never taken as slips for each other (proton is not a typo of photon) */
 var DISTW={};'proton photon phonon neutron neutrino positron electron element oxygen nitrogen hydrogen helium muon gluon boson fermion nucleus'.split(' ').forEach(function(w){DISTW[w]=1});
 function wordOk(k,w){if(k===w)return true;if(!/^[a-z]+$/.test(k))return false;if(k.length>=4&&w.indexOf(k)===0)return true;if(w.length>=4&&k.indexOf(w)===0&&k.length-w.length<=2)return true;if(k.length<5||DISTW[w])return false;var mx=k.length>=8?2:1;return lev(k,w,mx)<=mx||(k.length>=6&&w.length>k.length&&lev(k,w.slice(0,k.length),mx)<=mx)}
 function phraseIn(kt,tt){for(var s=0;s<tt.length;s++){if(!wordOk(kt[0],tt[s]))continue;var at=s,ok=true;for(var q=1;q<kt.length&&ok;q++){ok=false;for(var g=at+1;g<=at+3&&g<tt.length;g++)if(wordOk(kt[q],tt[g])){at=g;ok=true;break}}if(ok)return true}return false}
 /* marking: begin */
 /* meaning, not keywords: an idea may carry a concept spec after its phrase list ({…} or a list of them):
    {all:[group,…], neg, any, opp, not, near}. A group is a list of alternatives or one 'a|b|c' string; the spec matches when
    ONE sentence has an alternative from every group, in any order, within `near` words (default 16; 0 = anywhere).
    Words are fuzzy (stems, slips, US/UK). A negator (not, no, never, n't, …) shortly before a matched word in the same clause
    flips the claim: by default the claim must be positive, neg:true needs it negative, any:true takes either.
    opp:true marks a wording that states the opposite: it never counts, and it flags the idea as contradicted.
    not:[…] blocks the spec in a sentence that has any of those. keyFound(...).x[i] is true when idea i was contradicted. */
 var NEGW={not:1,no:1,never:1,nothing:1,none:1,cannot:1,neither:1,nor:1,nobody:1,nowhere:1},
  CLB={qqc:1,but:1,and:1,because:1,so:1,although:1,though:1,while:1,whereas:1,yet:1,since:1,until:1,unless:1,when:1,if:1,then:1,which:1,who:1,where:1,than:1,however:1,instead:1},
  CSYN=[[/\[?\bo\s*(?:\^?\{?2\+\}?|\+\+|²⁺|iii)(?![a-z0-9])\]?/gi,' doubly ionised oxygen '],[/\boiii\b/gi,' doubly ionised oxygen '],[/>\s*2(?![.\d])/g,' above 2 '],[/(?:≤|<=)/g,' at most '],[/(?:≥|>=)/g,' at least '],[/\bqm\b/gi,' quantum mechanics ']];
 function ctok(s){s=String(s).replace(/[’‘`´]/g,"'").replace(/\bcan'?t\b/gi,'cannot').replace(/\bwon'?t\b/gi,'will not').replace(/n't\b/gi,' not').replace(/\b(is|was|are|were|do|does|did|has|have|had|could|would|should|need|must)nt\b/gi,'$1 not');
  CSYN.forEach(function(r){s=s.replace(r[0],r[1])});s=s.replace(/[,:;—–]+|\s-\s/g,' qqc ').replace(/[()\[\]{}"]/g,' ').replace(/([a-z])-(?=[a-z])/gi,'$1 ');
  try{s=s.normalize('NFD').replace(/[̀-ͯ]/g,'')}catch(e){}return norm(uk(s)).replace(/(\S)\.(?=\s)/g,'$1').trim().split(/\s+/)}
 function sents(t){return String(t||'').replace(/([.!?])(?=\s|$)/g,'$1\n').split(/\n+/).map(function(s){return s.trim()}).filter(Boolean)}
 var ALTC={};function alts(g){return (typeof g==='string'?g.split('|'):g).map(function(a){return ALTC[a]||(ALTC[a]=ctok(a))}).filter(function(a){return a.length&&a[0]})}
 function occ(kt,tt){var r=[];for(var s=0;s<tt.length;s++){if(!wordOk(kt[0],tt[s]))continue;var at=s,ok=true;for(var q=1;q<kt.length&&ok;q++){ok=false;for(var g=at+1;g<=at+3&&g<tt.length;g++)if(wordOk(kt[q],tt[g])){at=g;ok=true;break}}if(ok)r.push([s,at])}return r}
 function negAt(tt,s){for(var i=s-1;i>=0&&i>=s-8;i--){if(CLB[tt[i]])return -1;if(NEGW[tt[i]])return i}return -1}
 /* 1: matched with the wanted polarity, -1: only the other way round, 0: not there */
 function cspec(sp,tt){if(sp.not&&alts(sp.not).some(function(a){return occ(a,tt).length}))return 0;
  var G=[],i;for(i=0;i<sp.all.length;i++){var r=[];alts(sp.all[i]).forEach(function(a){occ(a,tt).forEach(function(o){r.push([o[0],o[1],negAt(tt,o[0])])})});if(!r.length)return 0;G.push(r.slice(0,12))}
  var want=sp.any?null:!!sp.neg,near=sp.near==null?16:sp.near,hit=0,opp=0,n=0;
  (function rec(i,lo,hi,neg){if(hit||n>3000)return;if(i===G.length){n++;if(near&&hi-lo>near)return;var k=Object.keys(neg).length%2===1;if(want===null||k===want)hit=1;else opp=1;return}
   G[i].forEach(function(o){var nn=neg;if(o[2]>=0&&!neg[o[2]]){nn={};for(var z in neg)nn[z]=1;nn[o[2]]=1}rec(i+1,Math.min(lo,o[0]),Math.max(hi,o[1]),nn)})})(0,1e9,-1,{});
  return hit?1:opp?-1:0}
 function concept(cc){var sp=cc[3]||(cc[2]&&typeof cc[2]==='object'?cc[2]:null);return sp?(sp.length!=null?sp:[sp]):null}
 function keyFound(txt,cs){var t=norm(uk(txt)),tt=t.trim().split(/\s+/),S=null,X=[];
  var f=cs.map(function(cc,i){if((cc[1]||[]).some(function(k){var kk=norm(uk(k)).replace(/^ | $/g,'');if(kk.length<2)return false;if(t.indexOf(kk)>=0)return true;return phraseIn(kk.split(/\s+/),tt)}))return true;
   var sp=concept(cc);if(!sp)return false;S=S||sents(txt).map(ctok);var got=false;
   S.forEach(function(st){var pos=false,bad=false;sp.forEach(function(p){var r=cspec(p,st);if(p.opp){if(r>0)bad=true}else if(r>0)pos=true;else if(r<0)bad=true});if(bad&&!pos)X[i]=true;if(pos&&!sp.some(function(p){return p.opp&&cspec(p,st)>0}))got=true});
   if(got)X[i]=false;return got});f.x=X;return f}
 /* marking: end */
 K.explain=function(card,B,rec){el('div','cfprompt',card.p,B);var ta=el('textarea','cfta',null,B);ta.rows=card.rows||8;ta.placeholder='Write this section of your report for a colleague who wasn\'t in the lab. Use the numbers and equations from your notebook.';ta.value=rec.txt||'';
  var wc=el('p','cfsmall','',B),res=el('div','cfexp',null,B),min=card.min||60;function cnt(){wc.textContent=resWords(ta.value)+' words (aim for at least '+min+')'}cnt();ta.oninput=function(){rec.txt=ta.value;cnt();clearTimeout(ta._t);ta._t=setTimeout(save,600)};
  /* rec.cov: ideas the student says they made in their own words ({idea: sentence}), counted as covered */
  function found(){var f=keyFound(ta.value,card.c),cv=rec.cov||{};return f.map(function(v,i){return v||cv[i]!=null})}
  function list(f,showMissing,canCover){var cv=rec.cov||{};return '<ul class="cfcon">'+card.c.map(function(cc,i){return f[i]?'<li class="y">✓ '+cc[0]+(cv[i]!=null?' <small>(you showed where)</small>':'')+'</li>':showMissing||canCover?'<li class="n">○ '+cc[0]+(canCover?' <button type="button" class="cfvcov" data-i="'+i+'">I covered this</button>':'')+'</li>':''}).join('')+'</ul>'+(canCover?'<div class="cfvpick"></div>':'')}
  function coverable(){[].forEach.call(res.querySelectorAll('.cfvcov'),function(bt){bt.onclick=function(){var i=+bt.dataset.i,pk=res.querySelector('.cfvpick');
   pk.innerHTML='<p class="cfsmall">Tap the sentence where you explained: <b>'+card.c[i][0]+'</b></p>'+sents(ta.value).map(function(t,n){return '<button type="button" class="cfvsen" data-n="'+n+'">'+esc(t)+'</button>'}).join('');
   [].forEach.call(pk.querySelectorAll('.cfvsen'),function(sb){sb.onclick=function(){rec.cov=rec.cov||{};rec.cov[i]=+sb.dataset.n;save();var r=api.check();if(r.ok&&api._solve)api._solve(r.msg);else if(r.msg)res.insertAdjacentHTML('afterbegin','<p class="cfsmall">'+r.msg+'</p>')}})}})}
  if(rec.ok){ta.readOnly=true;res.innerHTML=list(found(),true)+'<div class="cfmodel"><div class="cfpt">THEORY FILE</div>'+card.model+'</div>'}
  var api={label:'Submit this report section',autoHints:function(h){var a=h.slice();a.splice(Math.min(1,a.length),0,function(){var f=found(),miss=card.c.filter(function(_,i){return !f[i]}).map(function(cc){return cc[0]});return miss.length?'Ideas you haven\'t mentioned yet: '+miss.join('; ')+'.':'You\'ve covered every idea: check the length.'});return a},
   check:function(){var n=resWords(ta.value),f=found(),k=f.filter(Boolean).length,need=card.need||Math.ceil(card.c.length*0.6);
    if(n<min)return {soft:1,msg:'Keep writing: '+n+' of '+min+' words so far. '+(k?'You\'ve already got '+k+' key idea'+(k===1?'':'s')+' in there.':'')};
    if(k>=need){ta.readOnly=true;res.innerHTML=list(f,true)+'<div class="cfmodel"><div class="cfpt">THEORY FILE</div>'+card.model+'</div>';return {ok:1,msg:'<b>Strong explanation: '+k+' of '+card.c.length+' key ideas.</b> Compare it with the theory file below.'}}
    res.innerHTML=list(f,false,true);coverable();return {msg:'<b>Good start: '+k+' of the '+need+' key ideas needed.</b> The ticks show what you\'ve nailed. Said one of the others in your own words? Tap “I covered this” and show where.'}}};
  return api};
 /* ---------- graphs ---------- */
 function ticks(a,b,log){var t=[];if(log){for(var e=Math.ceil(Math.log10(a)-1e-9);e<=Math.floor(Math.log10(b)+1e-9);e++)t.push(Math.pow(10,e));return t}var s=Math.pow(10,Math.floor(Math.log10((b-a)/5))),m=(b-a)/s/5;s*=m>5?10:m>2?5:m>1?2:1;for(var v=Math.ceil(a/s)*s;v<=b+1e-9;v+=s)t.push(+v.toPrecision(6));return t}
 function plot(o){var W=640,Hh=300,l=58,r=16,tp=14,bt=44,X=function(x){var u=o.logx?(Math.log10(x)-Math.log10(o.x0))/(Math.log10(o.x1)-Math.log10(o.x0)):(x-o.x0)/(o.x1-o.x0);return l+u*(W-l-r)},Y=function(y){var u=o.logy?(Math.log10(y)-Math.log10(o.y0))/(Math.log10(o.y1)-Math.log10(o.y0)):(y-o.y0)/(o.y1-o.y0);return Hh-bt-u*(Hh-tp-bt)};
  var s='<svg class="cfplot" viewBox="0 0 '+W+' '+Hh+'" preserveAspectRatio="xMidYMid meet"><rect x="'+l+'" y="'+tp+'" width="'+(W-l-r)+'" height="'+(Hh-tp-bt)+'" class="cfpbg"/>';
  ticks(o.x0,o.x1,o.logx).forEach(function(t){var x=X(t);s+='<line x1="'+x+'" x2="'+x+'" y1="'+tp+'" y2="'+(Hh-bt)+'" class="cfpg"/><text x="'+x+'" y="'+(Hh-bt+16)+'" class="cfpt2" text-anchor="middle">'+fmtN(t)+'</text>'});
  ticks(o.y0,o.y1,o.logy).forEach(function(t){var y=Y(t);s+='<line x1="'+l+'" x2="'+(W-r)+'" y1="'+y+'" y2="'+y+'" class="cfpg"/><text x="'+(l-6)+'" y="'+(y+4)+'" class="cfpt2" text-anchor="end">'+fmtN(t)+'</text>'});
  s+='<text x="'+((W+l)/2)+'" y="'+(Hh-6)+'" class="cfpl" text-anchor="middle">'+esc(o.xl||'')+'</text><text transform="translate(14 '+((Hh-bt+tp)/2)+') rotate(-90)" class="cfpl" text-anchor="middle">'+esc(o.yl||'')+'</text>';
  if(o.f){var d='',n=160;for(var i=0;i<=n;i++){var xv=o.logx?Math.pow(10,Math.log10(o.x0)+(Math.log10(o.x1)-Math.log10(o.x0))*i/n):o.x0+(o.x1-o.x0)*i/n,yv=o.f(xv);if(!isFinite(yv)||(o.logy&&yv<=0))continue;var yy=Math.max(tp-40,Math.min(Hh+40,Y(yv)));d+=(d?'L':'M')+X(xv).toFixed(1)+' '+yy.toFixed(1)}s+='<clipPath id="cfclip"><rect x="'+l+'" y="'+tp+'" width="'+(W-l-r)+'" height="'+(Hh-tp-bt)+'"/></clipPath><path d="'+d+'" class="cfpc" clip-path="url(#cfclip)"/>'}
  if(o.f2){var d2='';for(var j=0;j<=160;j++){var xv2=o.x0+(o.x1-o.x0)*j/160,yv2=o.f2(xv2);if(!isFinite(yv2))continue;var yy2=Math.max(tp-40,Math.min(Hh+40,Y(yv2)));d2+=(d2?'L':'M')+X(xv2).toFixed(1)+' '+yy2.toFixed(1)}s+='<path d="'+d2+'" class="cfpc2" clip-path="url(#cfclip)"/>'}
  if(o.hl!=null){var yh=Y(o.hl);s+='<line x1="'+l+'" x2="'+(W-r)+'" y1="'+yh+'" y2="'+yh+'" class="cfphl"/>'}
  if(o.shade&&o.f){var a=Math.max(o.x0,Math.min(o.shade[0],o.shade[1])),b=Math.min(o.x1,Math.max(o.shade[0],o.shade[1])),base=Y(Math.max(o.y0,0)),ds='M'+X(a).toFixed(1)+' '+base;for(var k=0;k<=80;k++){var xs=a+(b-a)*k/80;ds+='L'+X(xs).toFixed(1)+' '+Math.max(tp,Math.min(Hh-bt,Y(o.f(xs)))).toFixed(1)}ds+='L'+X(b).toFixed(1)+' '+base+'Z';s+='<path d="'+ds+'" class="cfpsh"/>'}
  (o.data||[]).forEach(function(p){s+='<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="5" class="cfpd"/>'});
  if(o.mark)s+='<circle cx="'+X(o.mark[0])+'" cy="'+Y(o.mark[1])+'" r="7" class="cfpm"/><text x="'+(X(o.mark[0])+10)+'" y="'+(Y(o.mark[1])-10)+'" class="cfpmt">'+esc(o.markl||'')+'</text>';
  return s+'</svg>'}
 function sliders(box,par,P,cb){par.forEach(function(p){var r=el('div','cfsl','<label><span>'+p[1]+'</span><b></b></label><input type="range" min="'+p[2]+'" max="'+p[3]+'" step="'+p[4]+'" value="'+P[p[0]]+'">',box),inp=r.querySelector('input'),b=r.querySelector('b');function upd(){P[p[0]]=+inp.value;b.textContent=(+inp.value).toFixed(p[6]==null?2:p[6])+(p[7]?' '+p[7]:'');cb()}inp.oninput=upd;upd()})}
 K.fit=function(card,B,rec,c){var o=st(c);el('div','cfprompt',card.p,B);var P={};card.par.forEach(function(p){P[p[0]]=rec.P&&rec.P[p[0]]!=null?rec.P[p[0]]:p[5]});var g=el('div','cfgraph',null,B),q=el('div','cffitq','',B),sb=el('div','cfsls',null,B),ex=el('div','cfexp',null,B);
  function rms(){var t=0;card.data.forEach(function(d){var m=card.f(d[0],P),dv=card.logy?Math.log10(Math.max(m,1e-30))-Math.log10(d[1]):(m-d[1])/((card.y1-card.y0)||1);t+=dv*dv});return Math.sqrt(t/card.data.length)}
  function draw(){g.innerHTML=plot({x0:card.x0,x1:card.x1,y0:card.y0,y1:card.y1,logx:card.logx,logy:card.logy,xl:card.xl,yl:card.yl,data:card.data,f:function(x){return card.f(x,P)}});var e=rms(),qq=Math.max(0,Math.min(1,1-e/(card.tol*4)));q.innerHTML='<span>FIT QUALITY</span><i><b style="width:'+(qq*100)+'%;background:'+(e<=card.tol?CFK().ok:qq>0.5?CFK().acc:CFK().err)+'"></b></i><em>'+(e<=card.tol?'Locked on':qq>0.6?'Close':'Keep adjusting')+'</em>';rec.P=P}
  sliders(sb,card.par,P,draw);if(rec.ok&&card.e)ex.innerHTML=card.e;
  return {label:'Lock in my fit',check:function(){if(rms()<=card.tol){if(card.save)card.save.forEach(function(sv){o.V[sv[0]]={v:sv[3]?sv[3](P):P[sv[0]],l:sv[1],u:sv[2]}});ex.innerHTML=card.e||'';save();return {ok:1,msg:'<b>Locked on.</b> Your model goes through the data'+(card.save?', and the values are in your notebook.':'.')}}return {msg:'<b>Close, but not through the data yet.</b> Look at where the gap between the curve and the dots is biggest, and think about which slider moves that part.'}}}};
 K.plot=function(card,B){el('div','cfprompt',card.p,B);var P={};card.par.forEach(function(p){P[p[0]]=p[5]});var g=el('div','cfgraph',null,B),rd=el('div','cfread',null,B),sb=el('div','cfsls',null,B);
  function draw(){var mx=card.markX?card.markX(P):null;g.innerHTML=plot({x0:card.x0,x1:card.x1,y0:card.y0,y1:card.y1,logx:card.logx,logy:card.logy,xl:card.xl,yl:card.yl,f:function(x){return card.f(x,P)},mark:mx!=null?[mx,card.f(mx,P)]:null,markl:card.markl,f2:card.f2?function(x){return card.f2(x,P)}:null,hl:card.hl?card.hl(P):null,shade:card.shade?card.shade(P):null});rd.innerHTML=card.read?card.read(P):''}
  sliders(sb,card.par,P,draw);return {}};
 /* ---------- scribble pad ---------- */
 var PRAISE=['This is a genuinely impressive sketch.','Brilliant work: you clearly thought hard about this.','Really strong effort. This is how physicists think: on paper first.','Excellent: this is the kind of sketch that wins marks.','Great sketch. You\'ve put real thought into this.'];
 function feats(strokes){var f={ink:0,strokes:0,h:0,v:0,up:0,down:0,curve:0,loop:0,dots:0,dip:0,flat:0};strokes.forEach(function(s){var p=s.p;if(!p||!p.length)return;f.strokes++;var len=0;for(var i=1;i<p.length;i++)len+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);f.ink+=len;
   if(len<0.025){f.dots++;return}var a=p[0],b=p[p.length-1],dx=b[0]-a[0],dy=b[1]-a[1],ch=Math.hypot(dx,dy),xs=p.map(function(q){return q[0]}),ys=p.map(function(q){return q[1]}),w=Math.max.apply(null,xs)-Math.min.apply(null,xs),hh=Math.max.apply(null,ys)-Math.min.apply(null,ys);
   if(w>0.18&&hh<0.06)f.h++;if(hh>0.18&&w<0.07)f.v++;if(dx>0.12&&dy<-0.1)f.up++;if(dy>0.07&&Math.abs(dx)<dy*1.2)f.down++;if(ch>0.05&&len/ch>1.35)f.curve++;if(len>0.35&&ch<0.08)f.loop++;if(w>0.25&&hh<0.04)f.flat++;
   var mi=ys.indexOf(Math.max.apply(null,ys));if(mi>p.length*0.15&&mi<p.length*0.85&&Math.max.apply(null,ys)-Math.min(ys[0],ys[ys.length-1])>0.08)f.dip++});return f}
 K.draw=function(card,B,rec,c){var key=c.id+':'+cardKey(c,R.di,R.i);el('div','cfprompt',card.p,B);
  var tools=el('div','cftools','<span class="cfpens"></span><button type="button" data-t="erase">Eraser</button><button type="button" data-t="undo">↶ Undo</button><button type="button" data-t="clear">Clear</button>',B),wrap=el('div','cfpad',null,B),cv=document.createElement('canvas');wrap.appendChild(cv);
  var out=el('div','cfexp',null,B),strokes=(rec.strokes||[]).slice(),col=CFK().t1,erase=false,cur=null,ctx=cv.getContext('2d'),W=0,Hh=0;
  [CFK().t1,CFK().acc,CFK().acc,'#ff5fa2',CFK().ok].forEach(function(cl,i){var b=document.createElement('button');b.type='button';b.className='cfpen'+(i===0?' on':'');b.style.background=cl;b.setAttribute('aria-label','Pen colour');b.onclick=function(){col=cl;erase=false;[].forEach.call(tools.querySelectorAll('.cfpen,[data-t=erase]'),function(x){x.classList.remove('on')});b.classList.add('on')};tools.querySelector('.cfpens').appendChild(b)});
  tools.querySelector('[data-t=erase]').onclick=function(){erase=true;[].forEach.call(tools.querySelectorAll('.cfpen'),function(x){x.classList.remove('on')});this.classList.add('on')};
  tools.querySelector('[data-t=undo]').onclick=function(){if(rec.ok)return;strokes.pop();redraw()};tools.querySelector('[data-t=clear]').onclick=function(){if(rec.ok)return;strokes=[];redraw()};
  function guide(){ctx.save();ctx.strokeStyle='rgba(95,212,255,.18)';ctx.lineWidth=1;var g=card.guide||'grid';
   if(g==='grid'||g==='axes'){for(var x=0;x<W;x+=24){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,Hh);ctx.stroke()}for(var y=0;y<Hh;y+=24){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}}
   if(g==='axes'){ctx.strokeStyle='rgba(95,212,255,.55)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(40,12);ctx.lineTo(40,Hh-30);ctx.lineTo(W-12,Hh-30);ctx.stroke();ctx.fillStyle='rgba(180,220,255,.7)';ctx.font='12px ui-monospace,monospace';if(card.ax){ctx.fillText(card.ax[0],W-12-ctx.measureText(card.ax[0]).width,Hh-12);ctx.save();ctx.translate(16,Hh/2);ctx.rotate(-Math.PI/2);ctx.fillText(card.ax[1],-ctx.measureText(card.ax[1]).width/2,0);ctx.restore()}}
   if(g==='circle'){ctx.setLineDash([6,6]);ctx.strokeStyle='rgba(95,212,255,.4)';ctx.beginPath();ctx.arc(W/2,Hh/2,Math.min(W,Hh)*0.3,0,7);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='rgba(255,181,71,.9)';ctx.beginPath();ctx.arc(W/2,Hh/2,5,0,7);ctx.fill()}
   ctx.restore()}
  function redraw(){ctx.clearRect(0,0,W,Hh);guide();strokes.forEach(function(s){if(!s.p.length)return;ctx.strokeStyle=s.e?CFK().s1:s.c;ctx.lineWidth=s.e?18:3;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();s.p.forEach(function(q,i){var x=q[0]*W,y=q[1]*Hh;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)});if(s.p.length===1)ctx.lineTo(s.p[0][0]*W+0.1,s.p[0][1]*Hh);ctx.stroke()})}
  function size(){var r=wrap.getBoundingClientRect(),dpr=window.devicePixelRatio||1;W=Math.max(280,r.width);Hh=card.h||320;cv.width=W*dpr;cv.height=Hh*dpr;cv.style.height=Hh+'px';ctx.setTransform(dpr,0,0,dpr,0,0);redraw()}
  function pt(e){var r=cv.getBoundingClientRect();return [Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))]}
  cv.addEventListener('pointerdown',function(e){if(rec.ok)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}cur={c:col,e:erase,p:[pt(e)]};strokes.push(cur);redraw()});
  cv.addEventListener('pointermove',function(e){if(!cur)return;e.preventDefault();cur.p.push(pt(e));redraw()});
  function up(){if(cur){cur.p=cur.p.filter(function(q,i){return i%1===0});cur=null;rec.strokes=strokes.filter(function(s){return !s.e});clearTimeout(cv._t);cv._t=setTimeout(save,500)}}
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.style.touchAction='none';
  setTimeout(size,0);var ro=null;try{ro=new ResizeObserver(function(){size()});ro.observe(wrap)}catch(e){}
  function verdict(){var f=feats(strokes.filter(function(s){return !s.e})),spot=[];(card.look||[]).forEach(function(l){if((f[l[0]]||0)>=l[1])spot.push(l[2])});
   var stars=Math.min(5,4+(f.strokes>=3||f.ink>1.5?1:0)),miss=(card.look||[]).filter(function(l){return (f[l[0]]||0)<l[1]}).map(function(l){return l[2]});
   return '<div class="cfdv"><div class="cfstars">'+'★★★★★'.slice(0,stars)+'<s>'+'★★★★★'.slice(stars)+'</s> <span>Effort</span></div><b>'+PRAISE[(strokes.length+R.i)%PRAISE.length]+'</b>'+
    (spot.length?'<ul class="cfcon">'+spot.map(function(s){return '<li class="y">✓ '+s+'</li>'}).join('')+'</ul>':'<p>You\'ve got your ideas down on paper, which is the hardest part.</p>')+(miss.length?'<p class="cfnext">To take it even further next time:</p><ul class="cfcon">'+miss.map(function(s){return '<li class="n">○ '+s+'</li>'}).join('')+'</ul>':'')+'</div>'+
    '<div class="cfmodel"><div class="cfpt">HOW AN EXPERT WOULD SKETCH IT</div><div class="cfmsvg">'+card.model+'</div>'+(card.tips?'<ul class="cftips">'+card.tips.map(function(t){return '<li>'+t+'</li>'}).join('')+'</ul>':'')+'</div>'}
  if(rec.ok)out.innerHTML=verdict();
  return {label:'Log my sketch',check:function(){var f=feats(strokes.filter(function(s){return !s.e}));if(f.strokes<2&&f.ink<0.4)return {soft:1,msg:'Have a go first: sketch what you think. There\'s no wrong answer at this stage.'};
   rec.strokes=strokes.filter(function(s){return !s.e});try{var t=document.createElement('canvas');t.width=360;t.height=Math.round(360*Hh/W);var tc=t.getContext('2d');tc.fillStyle=CFK().s1;tc.fillRect(0,0,t.width,t.height);tc.drawImage(cv,0,0,t.width,t.height);drawPut(key,t.toDataURL('image/jpeg',0.7))}catch(e){}
   out.innerHTML=verdict();return {ok:1,msg:'<b>Sketch marked.</b> Have a look at the expert version below.'}}}};

 /* ---------- the 3D atom ---------- */
 var EV=function(n){return -13.6/(n*n)},NMAX=6;
 function wlCol(nm){if(nm<380)return '#b48cff';if(nm>750)return '#ff4040';var r=0,g=0,b=0;if(nm<440){r=(440-nm)/60;b=1}else if(nm<490){g=(nm-440)/50;b=1}else if(nm<510){g=1;b=(510-nm)/20}else if(nm<580){r=(nm-510)/70;g=1}else if(nm<645){r=1;g=(645-nm)/65}else r=1;return 'rgb('+Math.round(r*255)+','+Math.round(g*255)+','+Math.round(b*255)+')'}
 function atom(box,opt){var cv=document.createElement('canvas'),wrap=el('div','cf3d',null,box);wrap.appendChild(cv);var info=el('div','cf3dinfo',null,box),spec=el('div','cfspec','<div class="cfspl">EMITTED LIGHT · 90 nm (UV) → 700 nm (red)</div><div class="cfsps"></div>',box),sps=spec.querySelector('.cfsps');
  var ctx=cv.getContext('2d'),W=0,Hh=420,SC=1,trail=[],stars=[],yaw=0.6,pitch=0.35,drag=null,n=1,rad=1,phase=0,ev=[],labels=true,anim={stop:false},lastT=0,free=null,emitted=[];RAF.push(anim);
  function size(){var r=wrap.getBoundingClientRect(),dpr=window.devicePixelRatio||1;W=Math.max(280,r.width);cv.width=W*dpr;cv.height=Hh*dpr;cv.style.height=Hh+'px';ctx.setTransform(dpr,0,0,dpr,0,0);SC=Math.max(0.8,Math.min(W*0.4,Hh*0.42)/150);stars=[];for(var i=0;i<90;i++)stars.push([Math.random()*W,Math.random()*Hh,Math.random()*1.2+0.2,Math.random()*6.3])}
  function R0(k){return SC*(30+24*(k-1))}
  function plane(k){return {a:k*0.42,b:k*0.73}}
  function rot(p){var x=p[0],y=p[1],z=p[2],cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);var x1=x*cy-z*sy,z1=x*sy+z*cy;var y1=y*cp-z1*sp,z2=y*sp+z1*cp;var f=520/(520+z2);return [W/2+x1*f,Hh/2+y1*f,z2,f]}
  function orb(k,t){var pl=plane(k),r=R0(k),x=r*Math.cos(t),y=r*Math.sin(t),z=0;var y2=y*Math.cos(pl.a)-z*Math.sin(pl.a),z2=y*Math.sin(pl.a)+z*Math.cos(pl.a);var x3=x*Math.cos(pl.b)-z2*Math.sin(pl.b),z3=x*Math.sin(pl.b)+z2*Math.cos(pl.b);return [x3,y2,z3]}
  function drawFrame(ts){if(anim.stop)return;var dt=lastT?Math.min(0.05,(ts-lastT)/1000):0.016;lastT=ts;phase+=dt*(2.2/Math.pow(rad,1.2));ctx.clearRect(0,0,W,Hh);
   var g=ctx.createRadialGradient(W/2,Hh/2,10,W/2,Hh/2,Math.max(W,Hh)/1.4);g.addColorStop(0,'rgba(40,90,160,.25)');g.addColorStop(1,'rgba(5,12,28,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,Hh);stars.forEach(function(s){ctx.fillStyle='rgba(200,230,255,'+(0.25+0.25*Math.sin(ts/900+s[3]))+')';ctx.fillRect(s[0],s[1],s[2],s[2])});
   for(var k=1;k<=NMAX;k++){ctx.beginPath();for(var i=0;i<=72;i++){var q=rot(orb(k,i/72*Math.PI*2));if(i)ctx.lineTo(q[0],q[1]);else ctx.moveTo(q[0],q[1])}ctx.strokeStyle=k===n&&!free?'rgba(95,212,255,.95)':'rgba(95,212,255,'+(0.18+0.04*(NMAX-k))+')';ctx.lineWidth=k===n?2:1;ctx.stroke();
    if(labels){var lp=rot(orb(k,-0.6+k*1.05));ctx.fillStyle='rgba(190,225,255,.75)';ctx.font='11px ui-monospace,monospace';ctx.fillText('n='+k+'  '+EV(k).toFixed(2)+' eV',lp[0]+6,lp[1])}}
   var c0=rot([0,0,0]),ng=ctx.createRadialGradient(c0[0]-3,c0[1]-3,1,c0[0],c0[1],12*c0[3]);ng.addColorStop(0,'#ffe2a8');ng.addColorStop(1,'#d9772b');ctx.fillStyle=ng;ctx.beginPath();ctx.arc(c0[0],c0[1],10*c0[3],0,7);ctx.fill();
   if(free){trail=[];free.d+=dt*(40+60*Math.sqrt(free.ke));var fp=rot([free.d*free.dir[0],free.d*free.dir[1],free.d*free.dir[2]]);glow(fp[0],fp[1],CFK().acc,6);ctx.fillStyle=CFK().acc;ctx.font='12px ui-monospace,monospace';ctx.fillText('free electron · KE '+free.ke.toFixed(2)+' eV',fp[0]+10,fp[1]-8)}
   else{var ep=rot(orb(rad,phase));trail.push([ep[0],ep[1]]);if(trail.length>18)trail.shift();for(var j=1;j<trail.length;j++){ctx.strokeStyle='rgba(126,249,255,'+(j/trail.length*0.6)+')';ctx.lineWidth=2*j/trail.length+0.5;ctx.beginPath();ctx.moveTo(trail[j-1][0],trail[j-1][1]);ctx.lineTo(trail[j][0],trail[j][1]);ctx.stroke()}glow(ep[0],ep[1],CFK().acc,5)}
   var t=ts/1000;ev=ev.filter(function(e){var u=(t-e.t0)/e.dur;if(u>1){if(e.done&&!e.fired){e.fired=1;e.done()}return false}
    if(e.k==='jump'){rad=e.from+(e.to-e.from)*ease(u)}
    if(e.k==='photon'){var a=e.a,b=e.b,px=a[0]+(b[0]-a[0])*u,py=a[1]+(b[1]-a[1])*u,pz=a[2]+(b[2]-a[2])*u;wave(a,[px,py,pz],e.col,u);if(e.label){var lp=rot([px,py,pz]);ctx.fillStyle=e.col;ctx.font='bold 12px ui-monospace,monospace';ctx.fillText(e.label,lp[0]+8,lp[1]-10)}}
    if(e.k==='flash'){var c=rot([0,0,0]);ctx.strokeStyle='rgba(126,249,255,'+(1-u)+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(c[0],c[1],20+u*R0(NMAX),0,7);ctx.stroke()}
    return true});
   requestAnimationFrame(drawFrame)}
  function ease(u){return u<0.5?2*u*u:1-Math.pow(-2*u+2,2)/2}
  function glow(x,y,c,r){ctx.save();ctx.shadowColor=c;ctx.shadowBlur=14;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.restore()}
  function wave(a,b,col,u){var steps=40,dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz)||1,nx=-dy/L,ny=dx/L;ctx.save();ctx.strokeStyle=col;ctx.lineWidth=2;ctx.shadowColor=col;ctx.shadowBlur=10;ctx.beginPath();var tail=Math.max(0,1-60/L);for(var i=0;i<=steps;i++){var s=tail+(1-tail)*i/steps,w=Math.sin(s*L/7-phase*6)*6,p=rot([a[0]+dx*s+nx*w,a[1]+dy*s+ny*w,a[2]+dz*s]);if(i)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1])}ctx.stroke();ctx.restore()}
  function now(){return performance.now()/1000}
  function push(e){e.t0=e.t0||now();ev.push(e);return e}
  function addLine(nm){emitted.push(nm);var x=Math.max(0,Math.min(1,(nm-90)/(700-90)));var s=document.createElement('i');s.style.left=(x*100)+'%';s.style.background=wlCol(nm);s.title=nm.toFixed(1)+' nm';s.innerHTML='<b>'+Math.round(nm)+'</b>';sps.appendChild(s)}
  function say(h){info.innerHTML=h}
  function cascade(done){if(n<=1){say('<b>Back in the ground state (n = 1).</b> Emitted: '+(emitted.length?emitted.map(function(v){return v.toFixed(1)+' nm'}).join(', '):'nothing')+'.');if(done)done();return}
   var m=Math.floor(Math.random()*(n-1))+1,dE=EV(n)-EV(m),nm=1240/dE,dir=[Math.cos(Math.random()*6.3),Math.sin(Math.random()*6.3)*0.6,Math.sin(Math.random()*6.3)],L=Math.hypot(dir[0],dir[1],dir[2]);dir=dir.map(function(v){return v/L});
   var from=n;setTimeout(function(){if(anim.stop)return;n=m;push({k:'jump',from:from,to:m,dur:0.5});var st=orb(from,phase);push({k:'photon',a:st,b:[dir[0]*420,dir[1]*420,dir[2]*420],col:wlCol(nm),dur:1.6,label:nm.toFixed(1)+' nm'+(nm<380?' (UV)':nm>750?' (infrared)':'')});addLine(nm);say('<b>Drop n = '+from+' → '+m+'</b>: ΔE = '+dE.toFixed(2)+' eV, λ = 1240 ÷ '+dE.toFixed(2)+' = <b>'+nm.toFixed(1)+' nm</b>');setTimeout(function(){cascade(done)},1500)},900)}
  function fire(E,kind,done){if(free){free=null;n=1;rad=1}emitted.length=0;sps.innerHTML='';var a=[-460,-40,60],b=[0,0,0];
   push({k:'photon',a:a,b:b,col:kind==='electron'?CFK().acc:(E>3.26?'#b48cff':wlCol(1240/E)),dur:1.2,label:(kind==='electron'?'electron ':'photon ')+E.toFixed(2)+' eV',done:function(){
    var ion=-EV(n),hit=0;for(var k=NMAX;k>n;k--){var d=EV(k)-EV(n);if(kind==='photon'?Math.abs(d-E)<=0.03:d<=E+1e-9){hit=k;break}}
    if(E>=ion){var ke=E-ion;free={d:R0(n),ke:ke,dir:[0.8,-0.3,0.5]};push({k:'flash',dur:0.8});say('<b>Ionised!</b> '+E.toFixed(2)+' eV ≥ '+ion.toFixed(2)+' eV needed to free the electron. It leaves with KE = '+E.toFixed(2)+' − '+ion.toFixed(2)+' = <b>'+ke.toFixed(2)+' eV</b>.');setTimeout(function(){if(done)done({ion:1,ke:ke})},2200);return}
    if(hit){var left=E-(EV(hit)-EV(n)),from=n;n=hit;push({k:'jump',from:from,to:hit,dur:0.6});push({k:'flash',dur:0.6});
     if(kind==='electron')push({k:'photon',a:[0,0,0],b:[460,40,-60],col:CFK().acc,dur:1.4,label:'electron leaves · '+left.toFixed(2)+' eV'});
     say('<b>Absorbed: n = '+from+' → '+hit+'</b> (needs '+(EV(hit)-EV(from)).toFixed(2)+' eV)'+(kind==='electron'?'. The electron keeps the rest: '+E.toFixed(2)+' − '+(EV(hit)-EV(from)).toFixed(2)+' = <b>'+left.toFixed(2)+' eV</b>':'')+'.');setTimeout(function(){cascade(function(){if(done)done({to:hit,left:left})})},1200);return}
    push({k:'photon',a:[0,0,0],b:[460,40,-60],col:kind==='electron'?CFK().acc:wlCol(1240/E),dur:1.4,label:kind==='electron'?'bounces off':'passes straight through'});say('<b>Nothing happens to the atom.</b> '+E.toFixed(2)+' eV doesn\'t match any gap from n = '+n+(kind==='electron'?', and isn\'t enough to reach n = '+(n+1):'')+'.');setTimeout(function(){if(done)done({none:1})},1600)}})}
  cv.addEventListener('pointerdown',function(e){drag=[e.clientX,e.clientY,yaw,pitch];try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  cv.addEventListener('pointermove',function(e){if(!drag)return;yaw=drag[2]+(e.clientX-drag[0])*0.01;pitch=Math.max(-1.3,Math.min(1.3,drag[3]+(e.clientY-drag[1])*0.01))});
  cv.addEventListener('pointerup',function(){drag=null});cv.style.touchAction='none';
  setTimeout(function(){size();requestAnimationFrame(drawFrame)},0);try{new ResizeObserver(size).observe(wrap)}catch(e){}
  say('<b>Drag to rotate.</b> Orbits are drawn bigger for higher n (the real sizes grow as n², which wouldn\'t fit). The glowing dot is the electron, now in n = 1.');
  return {fire:fire,reset:function(){free=null;n=1;rad=1;emitted.length=0;sps.innerHTML='';say('Reset: the electron is back in n = 1.')},labels:function(v){labels=v},busy:function(){return ev.length>0}}}
 K.atom=function(card,B,rec){el('div','cfprompt',card.p,B);var A=atom(B,{}),ctl=el('div','cf3dctl',null,B);
  if(card.mode==='lab'){ctl.innerHTML='<label class="cfsl"><span>Energy</span><b></b><input type="range" min="1" max="16" step="0.01" value="10.2"></label><div class="cf3dbtns"><button type="button" class="cfbtn" data-p="photon">Fire a photon</button><button type="button" class="cfbtn" data-p="electron">Fire an electron</button><button type="button" class="cfbtn" data-p="reset">Reset</button></div>';
   var rg=ctl.querySelector('input'),bb=ctl.querySelector('b');function up(){bb.textContent=(+rg.value).toFixed(2)+' eV'}rg.oninput=up;up();
   [].forEach.call(ctl.querySelectorAll('[data-p]'),function(b){b.onclick=function(){if(b.dataset.p==='reset')return A.reset();if(A.busy())return;A.fire(+rg.value,b.dataset.p)}});return {}}
  /* predict, then fire */
  var s=card.shot,box=el('div','cfopts',null,ctl),sel=-1,fired=!!rec.ok,fb=el('div','cfexp',null,ctl),fb2=el('div','cf3dbtns','<button type="button" class="cfbtn pri cffire" disabled>'+CFLK()+' Commit your prediction first</button>',ctl),fbtn=fb2.querySelector('button');
  el('div','cfpt','YOUR PREDICTION',box);s.o.forEach(function(t,i){var b=el('button','cfopt',t,box);b.type='button';b.onclick=function(){if(fired)return;sel=i;[].forEach.call(box.querySelectorAll('.cfopt'),function(x){x.classList.toggle('sel',x===b)});fbtn.disabled=false;fbtn.textContent=' Fire the '+s.kind+' ('+s.E+' eV)'}});
  if(fired){fbtn.disabled=false;fbtn.textContent=' Fire it again';box.querySelectorAll('.cfopt')[s.a].classList.add('good');fb.innerHTML=s.why}
  var inst={scored:true,manual:function(go){inst._go=go}};
  fbtn.onclick=function(){if(A.busy())return;if(sel<0&&!fired)return;fbtn.disabled=true;A.fire(s.E,s.kind,function(){fbtn.disabled=false;fbtn.textContent=' Fire it again';if(fired)return;fired=true;var ok=sel===s.a;if(!ok){rec.w=(rec.w||0)+1;save()}[].forEach.call(box.querySelectorAll('.cfopt'),function(x,i){if(i===s.a)x.classList.add('good');else if(i===sel)x.classList.add('meh')});
    fb.innerHTML=(ok?'<b>Your prediction was spot on.</b> ':'<b>Not what you predicted, and that\'s exactly why physicists run experiments.</b> ')+s.why;if(inst._go)inst._go(ok?'<b>Prediction confirmed.</b>':'<b>Experiment done.</b> Now you know.')})};
  return inst};

 /* ---------- shooting: tune the energy until the Schrödinger equation's solution settles ---------- */
 /* Solves −½ψ″ + V(x)ψ = Eψ (in the card's own units) from the left edge. Only special energies make ψ die away at the right edge too. */
 function shootSolve(card,E){var n=600,x0=card.x0,x1=card.x1,h=(x1-x0)/n,y=0,v=1e-4,ps=[0],i;function acc(x,yy){return 2*(card.V(x)-E)*yy}
  for(i=0;i<n;i++){var x=x0+i*h,k1y=v,k1v=acc(x,y),k2y=v+h/2*k1v,k2v=acc(x+h/2,y+h/2*k1y),k3y=v+h/2*k2v,k3v=acc(x+h/2,y+h/2*k2y),k4y=v+h*k3v,k4v=acc(x+h,y+h*k3y);y+=h/6*(k1y+2*k2y+2*k3y+k4y);v+=h/6*(k1v+2*k2v+2*k3v+k4v);ps.push(y)}
  var mid=Math.floor(n*(card.normTo||0.62)),mx=0;for(i=0;i<=mid;i++)mx=Math.max(mx,Math.abs(ps[i]));mx=mx||1;return {ps:ps.map(function(q){return q/mx}),h:h,n:n}}
 K.shoot=function(card,B,rec,c){var o=st(c);el('div','cfprompt',card.p,B);var P={E:rec.E!=null?rec.E:card.E[3]},found=(rec.found||[]).slice(),g=el('div','cfgraph',null,B),rd=el('div','cfread',null,B),sb=el('div','cfsls',null,B),nd=el('div','cfnudge',null,B),ex=el('div','cfexp',null,B),sol=null,amp=card.amp||0.45;
  function psi(x){var t=(x-card.x0)/sol.h,i=Math.max(0,Math.min(sol.n-1,Math.floor(t))),f=t-i;return sol.ps[i]*(1-f)+sol.ps[i+1]*f}
  function tail(){return sol.ps[sol.n]}
  function draw(){sol=shootSolve(card,P.E);rec.E=P.E;g.innerHTML=plot({x0:card.x0,x1:card.x1,y0:card.y0,y1:card.y1,xl:card.xl,yl:card.yl,f:function(x){return P.E+amp*psi(x)},f2:card.V,hl:P.E});
   var tl=tail(),s=Math.abs(tl)<0.2?'<b class="cfgood">settles to zero</b>':tl>0?'<b>shoots up ↑</b>':'<b>dives down ↓</b>';
   rd.innerHTML='<div class="cfreadg"><span>Energy <b>'+P.E.toFixed(3)+(card.eu?' '+card.eu:'')+'</b></span><span>Right-hand tail '+s+'</span><span>Found <b>'+found.length+' of '+card.need+'</b></span></div>'+(found.length?'<div class="cfchips">'+found.slice().sort(function(a,b){return a-b}).map(function(v){return '<i>E = '+(+v.toFixed(3))+'</i>'}).join('')+'</div>':'')}
  var sl=null;sliders(sb,[['E',card.El||'Energy E',card.E[0],card.E[1],card.E[2],P.E,3,card.eu||'']],P,draw);sl=sb.querySelector('input');
  [-0.1,-0.01,0.01,0.1].forEach(function(d){var b=el('button','cfbtn',(d>0?'+':'−')+Math.abs(d),nd);b.type='button';b.onclick=function(){P.E=Math.max(card.E[0],Math.min(card.E[1],+(P.E+d).toFixed(4)));sl.value=P.E;sl.dispatchEvent(new Event('input'))}});
  if(rec.ok&&card.e)ex.innerHTML=card.e;
  return {label:'Lock in this energy',check:function(){var hit=null;card.targets.forEach(function(t){if(Math.abs(P.E-t)<=card.tol&&found.every(function(f){return Math.abs(f-t)>card.tol}))hit=t});
   if(hit!=null){found.push(hit);rec.found=found;save();draw();if(found.length>=card.need){if(card.save)card.save.forEach(function(sv){o.V[sv[0]]={v:sv[3](found),l:sv[1],u:sv[2]}});ex.innerHTML=card.e||'';return {ok:1,msg:'<b>All '+card.need+' found.</b> Only these energies give a wavefunction that behaves at both edges.'}}
    return {soft:1,msg:'<b> Allowed energy found: E = '+(+hit.toFixed(3))+'.</b> '+(card.need-found.length)+' more to find. Try somewhere else on the slider.'}}
   if(found.some(function(f){return Math.abs(f-P.E)<=card.tol}))return {soft:1,msg:'You\'ve already found that one. Look for another energy where the tail settles.'};
   var tl=tail();return {soft:1,msg:'<b>Not an allowed energy.</b> The tail '+(tl>0?'shoots up':'dives down')+' at the right edge, so this ψ can\'t be normalised. Watch which way the tail flips as you move E: an allowed energy sits exactly where it changes direction.'}}}};

 /* ---------- the 3D Stern–Gerlach beamline ---------- */
 function sg(box){var cv=document.createElement('canvas'),wrap=el('div','cf3d',null,box);wrap.appendChild(cv);var info=el('div','cf3dinfo',null,box),cnt=el('div','cfsgc',null,box);
  var ctx=cv.getContext('2d'),W=0,Hh=400,SC=1,yaw=-0.38,pitch=0.3,drag=null,anim={stop:false},mags=[],atoms=[],hits=[],stars=[],run=null,lastFrame=0;RAF.push(anim);
  var OVEN=-330,SCREEN=300,SPEED=300,D2R=Math.PI/180;
  function size(){var r=wrap.getBoundingClientRect(),dpr=window.devicePixelRatio||1;W=Math.max(280,r.width);cv.width=W*dpr;cv.height=Hh*dpr;cv.style.height=Hh+'px';ctx.setTransform(dpr,0,0,dpr,0,0);SC=Math.max(0.5,Math.min(1.2,W/840));stars=[];for(var i=0;i<80;i++)stars.push([Math.random()*W,Math.random()*Hh,Math.random()*1.2+0.2,Math.random()*6.3])}
  function rot(p){var x=(p[0]-15)*SC,y=p[1]*SC,z=p[2]*SC,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);var x1=x*cy-z*sy,z1=x*sy+z*cy;var y1=y*cp-z1*sp,z2=y*sp+z1*cp;var f=900/(900+z2);return [W/2+x1*f,Hh/2+y1*f,z2,f]}
  function tp(x,a,du,dp){var c=Math.cos(a*D2R),s=Math.sin(a*D2R),up=du*c-dp*s,sd=du*s+dp*c;return [x,-up,sd]}
  function layout(list){var k=list.length,xs=k===1?[-40]:k===2?[-150,60]:[-200,-30,140];mags=list.map(function(m,i){return {a:m.a,keep:m.keep||'up',x:xs[i]}})}
  function where(at,x){var off=0,a=mags.length?mags[0].a:0;for(var i=0;i<mags.length;i++){var m=mags[i],s=m.x-35,e=m.x+35,last=i===mags.length-1,sg=at.o[i]?1:-1;if(x<s)break;a=m.a;
    if(last){off=sg*(x<e?22*(x-s)/70:22+(x-e)*0.17);break}
    if(x<e){off=sg*22*(x-s)/70;break}
    if(x<e+35){off=sg*(22+(x-e)*0.35);break}
    if(at.blk===i){off=sg*34;break}
    if(x<e+85){off=sg*34*(1-(x-e-35)/50);break}off=0}
   return tp(x,a,off,0)}
  function spawn(){var at={x:OVEN,o:[],blk:-1,t:0},s=null;for(var i=0;i<mags.length;i++){var m=mags[i],p=s==null?0.5:Math.pow(Math.cos((m.a-s)/2*D2R),2),up=Math.random()<p;at.o.push(up);s=up?m.a:m.a+180;if(i<mags.length-1&&up!==(m.keep==='up')){at.blk=i;at.stop=m.x+70;break}}return at}
  function step(){if(!run||anim.stop)return;var now=performance.now(),dt=Math.min(0.5,(now-run.last)/1000);run.last=now;run.el+=dt;
   var want=Math.min(run.N,Math.floor(run.el/run.spawnT*run.N));while(run.made<want){atoms.push(spawn());run.made++}
   atoms=atoms.filter(function(at){at.x+=SPEED*dt;if(at.blk>=0){if(at.x>=at.stop){run.blocked++;if(at.blk===0)run.b0++;return false}return true}
    if(at.x>=SCREEN){var last=at.o[at.o.length-1],p=where(at,SCREEN);hits.push([p[1]+(Math.random()-0.5)*9,p[2]+(Math.random()-0.5)*9,last]);if(hits.length>900)hits.shift();if(last)run.U++;else run.D++;return false}return true});
   tally();if(run.made>=run.N&&!atoms.length){var r=run;run=null;if(r.done)r.done(res(r));return}setTimeout(step,30)}
  function res(r){var n1=mags.length>1?r.N-r.b0:r.N;return {N:r.N,n1:n1,U:r.U,D:r.D,pu:n1?r.U/n1:0,pd:n1?r.D/n1:0}}
  function tally(){if(!run&&!cnt._r)return;var r=run||cnt._r;cnt._r=r;var q=res(r),pc=function(v){return Math.round(v*100)+'%'};
   cnt.innerHTML='<div><span>Fired</span><b>'+r.made+'</b></div>'+(mags.length>1?'<div><span>Through magnet 1</span><b>'+(r.made-r.b0)+'</b></div>':'')+'<div class="u"><span>Screen ↑ (up along the last magnet)</span><b>'+r.U+' · '+pc(q.pu)+'</b></div><div class="d"><span>Screen ↓</span><b>'+r.D+' · '+pc(q.pd)+'</b></div>'}
  function poly(pts,fill,stroke){ctx.beginPath();pts.forEach(function(p,i){var q=rot(p);if(i)ctx.lineTo(q[0],q[1]);else ctx.moveTo(q[0],q[1])});ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.2;ctx.stroke()}}
  function label(p,t,col,font){var q=rot(p);ctx.fillStyle=col;ctx.font=font||'11px ui-monospace,monospace';ctx.fillText(t,q[0],q[1])}
  function glow(x,y,c,r){ctx.save();ctx.shadowColor=c;ctx.shadowBlur=10;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.restore()}
  function frame(ts){if(anim.stop)return;ctx.clearRect(0,0,W,Hh);var g=ctx.createRadialGradient(W/2,Hh/2,10,W/2,Hh/2,Math.max(W,Hh)/1.3);g.addColorStop(0,'rgba(40,90,160,.22)');g.addColorStop(1,'rgba(5,12,28,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,Hh);
   stars.forEach(function(s){ctx.fillStyle='rgba(200,230,255,'+(0.2+0.2*Math.sin(ts/900+s[3]))+')';ctx.fillRect(s[0],s[1],s[2],s[2])});
   var a0=rot([OVEN-20,0,0]),a1=rot([SCREEN,0,0]);ctx.strokeStyle='rgba(95,212,255,.18)';ctx.setLineDash([4,6]);ctx.beginPath();ctx.moveTo(a0[0],a0[1]);ctx.lineTo(a1[0],a1[1]);ctx.stroke();ctx.setLineDash([]);
   /* oven */
   poly([[OVEN-40,-18,-18],[OVEN,-18,-18],[OVEN,18,-18],[OVEN-40,18,-18]],'rgba(255,140,60,.25)','rgba(255,170,90,.8)');poly([[OVEN-40,-18,18],[OVEN,-18,18],[OVEN,18,18],[OVEN-40,18,18]],'rgba(255,140,60,.18)','rgba(255,170,90,.6)');
   var ov=rot([OVEN,0,0]);glow(ov[0],ov[1],CFK().acc,4);label([OVEN-48,34,0],'silver oven','rgba(255,200,140,.85)');
   /* screen */
   poly([[SCREEN,-62,-62],[SCREEN,62,-62],[SCREEN,62,62],[SCREEN,-62,62]],'rgba(95,212,255,.06)','rgba(95,212,255,.5)');label([SCREEN,78,-50],'detector screen','rgba(190,225,255,.8)');
   hits.forEach(function(h){var q=rot([SCREEN,h[0],h[1]]);ctx.fillStyle=h[2]?'rgba(126,249,255,.85)':'rgba(255,95,162,.85)';ctx.fillRect(q[0]-1.2,q[1]-1.2,2.4,2.4)});
   /* magnets */
   mags.forEach(function(m,i){var s=m.x-35,e=m.x+35,last=i===mags.length-1,H=30,D=20;
    var top=[[s,H,-D],[e,H,-D],[e,H,D],[s,H,D]].map(function(p){return tp(p[0],m.a,p[1],p[2])}),bot=[[s,-H,-D],[e,-H,-D],[e,-H,D],[s,-H,D]].map(function(p){return tp(p[0],m.a,p[1],p[2])});
    poly(bot,'rgba(80,120,255,.22)','rgba(140,170,255,.7)');poly([bot[0],bot[1],top[1],top[0]],'rgba(60,100,200,.10)','rgba(140,170,255,.45)');poly([bot[3],bot[2],top[2],top[3]],'rgba(60,100,200,.10)','rgba(140,170,255,.45)');poly(top,'rgba(255,90,120,.22)','rgba(255,140,160,.75)');
    var c0=rot(tp(m.x,m.a,0,0)),c1=rot(tp(m.x,m.a,52,0));ctx.strokeStyle=CFK().acc;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(c0[0],c0[1]);ctx.lineTo(c1[0],c1[1]);ctx.stroke();glow(c1[0],c1[1],CFK().acc,3.5);
    label(tp(m.x-30,m.a,64,0),'M'+(i+1)+' · '+m.a+'°',CFK().t1,'bold 12px ui-monospace,monospace');label(tp(m.x-30,m.a,-52,0),last?'both → screen':'keeps '+(m.keep==='up'?'↑':'↓'),last?'rgba(190,225,255,.8)':CFK().acc);
    if(!last){var sgn=m.keep==='up'?-1:1,sp=tp(e+35,m.a,sgn*34,0);poly([[sp[0],sp[1]-8,sp[2]-8],[sp[0],sp[1]+8,sp[2]-8],[sp[0],sp[1]+8,sp[2]+8],[sp[0],sp[1]-8,sp[2]+8]],'rgba(255,70,90,.55)',CFK().err)}});
   atoms.forEach(function(at){var q=rot(where(at,at.x)),k=at.x<(mags.length?mags[0].x-35:SCREEN)?null:null;var lastO=null;for(var i=0;i<mags.length;i++)if(at.x>=mags[i].x-35)lastO=at.o[i];glow(q[0],q[1],lastO==null?'#ffd9a8':lastO?CFK().acc:'#ff5fa2',2.6)});
   requestAnimationFrame(frame)}
  cv.addEventListener('pointerdown',function(e){drag=[e.clientX,e.clientY,yaw,pitch];try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  cv.addEventListener('pointermove',function(e){if(!drag)return;yaw=drag[2]+(e.clientX-drag[0])*0.008;pitch=Math.max(-1.2,Math.min(1.2,drag[3]+(e.clientY-drag[1])*0.008))});
  cv.addEventListener('pointerup',function(){drag=null});cv.style.touchAction='none';
  setTimeout(function(){size();requestAnimationFrame(frame)},0);try{new ResizeObserver(size).observe(wrap)}catch(e){}
  info.innerHTML='<b>Drag to rotate.</b> Each magnet measures spin along its amber arrow and splits the beam in two. A red block stops the branch that magnet doesn\'t keep. The last magnet sends both branches to the screen.';
  return {set:function(list){if(run)return;layout(list);hits=[];atoms=[];cnt._r=null;cnt.innerHTML=''},fire:function(N,done){if(run)return;hits=[];atoms=[];run={N:N||400,made:0,el:0,spawnT:2.2,last:performance.now(),U:0,D:0,blocked:0,b0:0,done:done};cnt._r=null;step()},busy:function(){return !!run},say:function(h){info.innerHTML=h}}}
 K.sg=function(card,B,rec){el('div','cfprompt',card.p,B);var S=sg(B),ctl=el('div','cf3dctl',null,B);
  if(card.mode==='lab'){var L=[{a:0,keep:'up'},{a:90,keep:'up'},{a:0,keep:'up'}],k=2;
   function ui(){ctl.innerHTML='<label class="cfsl"><span>Number of magnets</span><select class="cfsgn"><option>1</option><option>2</option><option>3</option></select></label><div class="cfsgm"></div><div class="cf3dbtns"><button type="button" class="cfbtn pri cfsgf"> Fire 400 atoms</button></div>';
    var sel=ctl.querySelector('.cfsgn');sel.value=k;sel.onchange=function(){k=+sel.value;ui()};var box=ctl.querySelector('.cfsgm');
    L.slice(0,k).forEach(function(m,i){var r=el('div','cfsgrow','<label class="cfsl"><span>Magnet '+(i+1)+' angle</span><b></b><input type="range" min="0" max="180" step="15" value="'+m.a+'"></label>'+(i<k-1?'<select><option value="up">keep ↑</option><option value="down">keep ↓</option></select>':'<em>both go to the screen</em>'),box),inp=r.querySelector('input'),b=r.querySelector('b'),ks=r.querySelector('select');
     function up(){m.a=+inp.value;b.textContent=m.a+'°';S.set(L.slice(0,k))}inp.oninput=up;if(ks){ks.value=m.keep;ks.onchange=function(){m.keep=ks.value;S.set(L.slice(0,k))}}up()});
    ctl.querySelector('.cfsgf').onclick=function(){if(S.busy())return;S.set(L.slice(0,k));S.fire(400,function(r){S.say('<b>Done.</b> '+r.U+' up and '+r.D+' down on the screen'+(L.slice(0,k).length>1?', out of '+r.n1+' atoms that got through magnet 1':'')+'.')})}}
   ui();return {}}
  var s=card.shot,box=el('div','cfopts',null,ctl),sel=-1,fired=!!rec.ok,fb=el('div','cfexp',null,ctl),fb2=el('div','cf3dbtns','<button type="button" class="cfbtn pri cffire" disabled>'+CFLK()+' Commit your prediction first</button>',ctl),fbtn=fb2.querySelector('button');S.set(s.mags);
  el('div','cfpt','YOUR PREDICTION',box);s.o.forEach(function(t,i){var b=el('button','cfopt',t,box);b.type='button';b.onclick=function(){if(fired)return;sel=i;[].forEach.call(box.querySelectorAll('.cfopt'),function(x){x.classList.toggle('sel',x===b)});fbtn.disabled=false;fbtn.textContent=' Fire 400 atoms'}});
  if(fired){fbtn.disabled=false;fbtn.textContent=' Fire again';box.querySelectorAll('.cfopt')[s.a].classList.add('good');fb.innerHTML=s.why}
  var inst={manual:function(go){inst._go=go}};
  fbtn.onclick=function(){if(S.busy()||(sel<0&&!fired))return;fbtn.disabled=true;S.set(s.mags);S.fire(400,function(){fbtn.disabled=false;fbtn.textContent=' Fire again';if(fired)return;fired=true;var ok=sel===s.a;if(!ok){rec.w=(rec.w||0)+1;save()}
    [].forEach.call(box.querySelectorAll('.cfopt'),function(x,i){if(i===s.a)x.classList.add('good');else if(i===sel)x.classList.add('meh')});
    fb.innerHTML=(ok?'<b>Your prediction was spot on.</b> ':'<b>Not what you predicted, and that\'s exactly why physicists run experiments.</b> ')+s.why+'<p class="cfsmall">With 400 atoms the counts wobble by a few percent each run, just like a real experiment.</p>';if(inst._go)inst._go(ok?'<b>Prediction confirmed.</b>':'<b>Experiment done.</b> Now you know.')})};
  return inst};

 /* ---------- the report ---------- */
 function report(c){var x=open(),o=st(c),dr=drawGet();stopAnims();park();head(c,' Case report');var B=x.querySelector('.cfbody'),ex=[],dl=[],steps=0,tot=0;
  c.days.forEach(function(d,di){d.cards.forEach(function(cd,i){var r=o.s[cardKey(c,di,i)]||{};tot++;if(r.ok)steps++;if(cd.k==='explain'&&r.txt)ex.push([d.t,cd.title||'Explanation',r.txt,di]);if(cd.k==='draw'){var im=dr[c.id+':'+cardKey(c,di,i)];if(im)dl.push([d.t,im,stepTitle(cd),di])}})});
  var dates=Object.keys(o.d).map(function(k){return o.d[k]}).filter(Boolean).sort(),t0=o.t0||dates[0],t1=dates[dates.length-1],rg=rigour(c),G=grade(rg),tm=timeOn(c),nV=Object.keys(o.V).length,sec=0,fig=0,fin=done(c);
  function H(t){sec++;return '<h2><span>'+sec+'.</span> '+t+'</h2>'}
  function para(t){return esc(t).replace(/\n+/g,'</p><p>')}
  var VN={y:'Supported',p:'Partly supported',n:'Not supported'};
  var hyRows=c.days.map(function(d,di){var h=o.hy[di];return h&&(h.h||h.n)?'<tr><td>'+(di+1)+'</td><td>'+(h.h?esc(h.h):'<i>none recorded</i>')+'</td><td>'+(h.v?VN[h.v]:'–')+'</td><td>'+esc(h.n||'')+'</td></tr>':''}).join('');
  var jr=c.days.map(function(d,di){var j=String(o.j[di]||'').trim();return j?'<h3>Day '+(di+1)+': '+esc(d.t)+'</h3><p>'+para(j)+'</p>':''}).join('');
  var concl=fin?'The investigation was closed'+(t1?' on '+esc(nice(parseD(t1))):'')+' after all '+tot+' steps, with '+nV+' result'+(nV===1?'':'s')+' derived'+(tm>=60?' in '+fmtT(tm)+' of logged work':'')+'. Overall rigour was '+rg+'% (grade '+G+'): '+(rg>=85?'nearly all of it was worked out without the lab manual.':rg>=60?'a solid piece of work, with some help from the lab manual along the way.':'the lab manual did a lot of the lifting this time, so a replay of the hardest days would sharpen it.')
   :'The investigation is still open: '+steps+' of '+tot+' steps are logged so far, with '+nV+' result'+(nV===1?'':'s')+' in the notebook.';
  var paper='<article class="cfpaper"><header><div class="cfpj">CASE FILE '+esc(c.code)+' · '+esc(modeName(c.track)).toUpperCase()+' LEVEL '+c.level+' · INVESTIGATION REPORT</div><h1>'+esc(c.title)+'</h1><p class="cfpau">Lead investigator: you'+(t0?' · '+esc(nice(parseD(t0)))+(t1&&t1!==t0?' to '+esc(nice(parseD(t1))):''):'')+'</p></header>'+
   '<section class="cfabs"><h2>Abstract</h2><p>'+c.tagline+'</p></section>'+
   '<section>'+H('Method')+'<ol class="cfpm">'+c.days.map(function(d,di){return '<li><b>'+esc(d.t)+'</b> <span>('+d.cards.length+' steps'+(timeOn(c,di)>=60?', '+fmtT(timeOn(c,di)):'')+')</span></li>'}).join('')+'</ol></section>'+
   (hyRows?'<section>'+H('Hypotheses')+'<table class="cfptab"><thead><tr><th>Day</th><th>Hypothesis</th><th>Verdict</th><th>Note</th></tr></thead><tbody>'+hyRows+'</tbody></table></section>':'')+
   '<section>'+H('Results')+(nV?'<p class="cfcap"><b>Table 1.</b> Values derived during the investigation, as recorded in the lab notebook.</p><table class="cfptab"><thead><tr><th>Quantity</th><th>Value</th></tr></thead><tbody>'+Object.keys(o.V).map(function(k){var v=o.V[k];return '<tr><td>'+v.l+'</td><td>'+fmtH(v.v)+' '+esc(v.u||'')+'</td></tr>'}).join('')+'</tbody></table>':'<p>No numerical results were recorded.</p>')+
    (dl.length?'<div class="cfgal">'+dl.map(function(d){fig++;return '<figure><img src="'+d[1]+'" alt="Sketch: '+esc(d[2])+'"><figcaption><b>Fig. '+fig+'.</b> '+esc(d[2])+' (Day '+(d[3]+1)+')</figcaption></figure>'}).join('')+'</div>':'')+'</section>'+
   (ex.length?'<section>'+H('Discussion')+ex.map(function(e,k){return '<h3>'+sec+'.'+(k+1)+' '+esc(e[1])+'</h3><p class="cfrtxt">'+para(e[2])+'</p><p class="cfpsrc">Day '+(e[3]+1)+': '+esc(e[0])+'</p>'}).join('')+'</section>':'')+
   (jr?'<section>'+H('Field notes')+jr+'</section>':'')+
   '<section>'+H('Conclusion')+'<p>'+concl+'</p></section></article>';
  B.innerHTML='<div class="cfwrap cfrepw"><div class="cfhero"><div class="cfstamp ok">'+(fin?'SOLVED':'OPEN')+'<br><small>'+esc(c.code)+'</small></div><div class="cfkick">CASE REPORT · '+esc(modeName(c.track))+' LEVEL '+c.level+'</div><h1>'+esc(c.title)+'</h1>'+(typeof GOAL!=='undefined'?GOAL.badge(c,'cfbrep'):'')+
   '<div class="cfrstats"><div><b>'+rg+'%</b><span>rigour ('+G+')</span></div><div><b>'+nV+'</b><span>results derived</span></div><div><b>'+dl.length+'</b><span>figures</span></div><div><b>'+(tm>=60?fmtT(tm):ex.length)+'</b><span>'+(tm>=60?'time logged':'written sections')+'</span></div></div></div>'+paper+
   '<div class="cfbtnrow"><button type="button" class="cfbtn" onclick="window.print()"> Print or save as PDF</button>'+(typeof GOAL!=='undefined'?'<button type="button" class="cfbtn cfreplay">▶ Replay the ending</button>':'')+'<button type="button" class="cfbtn pri cfhubb">Back to the case file</button></div></div>';
  B.scrollTop=0;B.querySelector('.cfhubb').onclick=function(){hub(c)};var rp=B.querySelector('.cfreplay');if(rp)rp.onclick=function(){GOAL.finale(c,true)}}

 /* ---------- the Learn page: lessons → test → video → project ---------- */
 function openStage(c){if(!testDone(c)){toast('📝','Pass the Level '+c.level+' test first','Then the video and the project open');return}if(!videoDone(c))video(c);else hub(c)}
 try{KEEP_FIELDS.push('cf')}catch(_){}
 /* ---------- the look: a dark, blueprint-grid lab that ignores the app theme ---------- */
 var css=document.createElement('style');css.textContent=`
.cfx{position:fixed;inset:0;z-index:9000;display:none;flex-direction:column;background:var(--s0,#0b0c0e);color:var(--t1,#ecebe8);font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
.cfpadlk{vertical-align:-1px;margin-right:3px}.cfx.open{display:flex}body.noscroll{overflow:hidden}
.cfgrid{position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(rgba(var(--acc-rgb,240,166,58),.06) 1px,transparent 1px),linear-gradient(90deg,rgba(var(--acc-rgb,240,166,58),.06) 1px,transparent 1px);background-size:28px 28px;mask-image:linear-gradient(#000,rgba(0,0,0,.35))}
.cfh{position:relative;display:flex;align-items:center;gap:12px;padding:10px 16px;padding-top:max(10px,env(safe-area-inset-top));border-bottom:1px solid rgba(var(--acc-rgb,240,166,58),.22);background:rgba(4,10,24,.7);backdrop-filter:blur(8px)}
.cfclose{background:none;border:1px solid rgba(var(--acc-rgb,240,166,58),.35);color:var(--t1,#ecebe8);width:36px;height:36px;border-radius:var(--r2,6px);font-size:16px;cursor:pointer;flex:none}
.cfht{flex:1;min-width:0;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;font-size:15px}.cfht b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cfcode,.cfkick,.cfpt,.cfdn,.cfrig{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.12em;text-transform:uppercase}
.cfcode{font-size:11px;color:var(--acc,#f0a63a)}.cfsub{font-size:13px;color:var(--t2,#a7a9ad)}
.cfrig{font-size:11px;color:var(--t2,#a7a9ad);border:1px solid rgba(var(--acc-rgb,240,166,58),.3);border-radius:var(--r3,10px);padding:4px 10px;white-space:nowrap}.cfrig b{color:var(--acc,#f0a63a);font-size:13px}.cfrig i{font-style:normal;color:var(--acc,#f0a63a);font-weight:800;margin-left:4px}
.cfbody{position:relative;flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch}
.cfwrap{max-width:1040px;margin:0 auto;padding:22px 18px 60px}
.cfkick{font-size:11px;color:var(--acc,#f0a63a);margin-bottom:6px}
.cfwrap h1{font-size:clamp(26px,4.6vw,42px);line-height:1.08;margin:4px 0 10px;letter-spacing:-.02em;background:linear-gradient(90deg,#fff,var(--acc,#f0a63a));-webkit-background-clip:text;background-clip:text;color:transparent}
.cflede{font-size:17px;color:var(--t1,#ecebe8);max-width:720px}.cfsmall{font-size:13px;color:var(--t2,#a7a9ad)}.cfsmall a{color:var(--acc,#f0a63a)}
.cfhero{position:relative;border:1px solid rgba(var(--acc-rgb,240,166,58),.25);border-radius:var(--r3,10px);padding:22px;background:linear-gradient(135deg,rgba(18,48,90,.55),rgba(7,18,38,.4));overflow:hidden;margin-bottom:18px}
.cfhero p{color:var(--t1,#ecebe8)}
.cfstamp{position:absolute;right:18px;top:16px;transform:rotate(8deg);border:3px solid var(--err,#ef6a5b);color:var(--err,#ef6a5b);font:800 18px/1.05 ui-monospace,monospace;letter-spacing:.18em;padding:6px 12px;border-radius:var(--r2,6px);opacity:.75;text-align:center}.cfstamp small{font-size:10px;letter-spacing:.1em}.cfstamp.ok{border-color:var(--ok,#5fc48a);color:var(--ok,#5fc48a)}
.cfpanel{border:1px solid rgba(var(--acc-rgb,240,166,58),.2);border-radius:var(--r3,10px);padding:16px;background:rgba(7,18,38,.6);margin:16px 0}
.cfpt{font-size:11px;color:var(--acc,#f0a63a);margin:0 0 10px}
.cfwatch{margin:0;padding-left:20px;color:var(--t1,#ecebe8)}.cfwatch li{margin:6px 0}
.cfq{display:block;margin:10px 0}.cfq span{display:block;margin-bottom:6px;color:var(--t1,#ecebe8)}
.cfx textarea{width:100%;box-sizing:border-box;background:var(--s0,#0b0c0e);color:var(--t1,#ecebe8);border:1px solid rgba(var(--acc-rgb,240,166,58),.3);border-radius:var(--r2,6px);padding:10px;font:inherit;font-size:15px;line-height:1.5;resize:vertical}
.cfx textarea:focus,.cfx input:focus,.cfx select:focus{outline:2px solid var(--acc,#f0a63a);outline-offset:1px}
.cfframe{position:relative;aspect-ratio:16/9;border-radius:var(--r3,10px);overflow:hidden;border:1px solid rgba(var(--acc-rgb,240,166,58),.35);box-shadow:0 0 40px rgba(var(--acc-rgb,240,166,58),.15);background:#000;margin:14px 0 6px}.cfframe iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.cfbtn{appearance:none;border:1px solid rgba(var(--acc-rgb,240,166,58),.4);background:rgba(var(--acc-rgb,240,166,58),.08);color:var(--t1,#ecebe8);border-radius:var(--r2,6px);padding:10px 16px;font:600 15px system-ui,sans-serif;cursor:pointer;min-height:44px}
.cfbtn:hover:not(:disabled){background:rgba(var(--acc-rgb,240,166,58),.16)}.cfbtn:disabled{opacity:.45;cursor:default}
.cfbtn.pri{background:linear-gradient(135deg,#1fb6ff,#7c5cff);border-color:transparent;color:#fff;box-shadow:0 4px 20px rgba(60,140,255,.35)}
.cfcols{display:grid;grid-template-columns:1fr 290px;gap:18px;align-items:start}
.cfdays{display:flex;flex-direction:column;gap:10px}
.cfday{display:grid;grid-template-columns:64px 1fr;gap:4px 12px;text-align:left;border:1px solid rgba(var(--acc-rgb,240,166,58),.2);background:rgba(7,18,38,.65);color:var(--t1,#ecebe8);border-radius:var(--r3,10px);padding:14px;cursor:pointer;position:relative;overflow:hidden;font:inherit}
.cfday.op{border-color:var(--acc,#f0a63a);box-shadow:0 0 0 1px rgba(var(--acc-rgb,240,166,58),.25),0 0 24px rgba(var(--acc-rgb,240,166,58),.15)}.cfday.dn{border-color:rgba(95,196,138,.45)}.cfday.lk{opacity:.6}
.cfdn{font-size:11px;color:var(--acc,#f0a63a);padding-top:3px}.cfday.dn .cfdn{color:var(--ok,#5fc48a)}
.cfdb{display:flex;flex-direction:column;gap:2px}.cfdb b{font-size:16px}.cfdb span{font-size:13px;color:var(--t2,#a7a9ad)}.cfdb .cfdm{color:var(--acc,#f0a63a);font-size:12px;margin-top:3px}.cfday.lk .cfdm{color:var(--t2,#a7a9ad)}
.cfdbar{grid-column:1/-1;height:3px;background:rgba(var(--acc-rgb,240,166,58),.12);border-radius:var(--r1,3px);overflow:hidden}.cfdbar i{display:block;height:100%;background:linear-gradient(90deg,var(--acc,#f0a63a),var(--ok,#5fc48a))}
.cfnb{border:1px solid rgba(var(--acc-rgb,240,166,58),.2);border-radius:var(--r3,10px);padding:16px;background:rgba(4,10,24,.7);position:sticky;top:12px}
.cfnb dl,.cfrdl{margin:0 0 14px;display:grid;grid-template-columns:1fr auto;gap:6px 10px;font-size:13px}.cfnb dt,.cfrdl dt{color:var(--t2,#a7a9ad)}.cfnb dd,.cfrdl dd{margin:0;font-family:ui-monospace,monospace;color:var(--acc,#f0a63a);text-align:right}.cfnb dd small{color:var(--t2,#a7a9ad)}
.cfplay{max-width:820px;margin:0 auto;padding:14px 18px 150px}
.cfws{display:grid;grid-template-columns:minmax(0,1fr);max-width:820px;margin:0 auto}.cfws>.cfplay{order:3;width:100%;box-sizing:border-box}.cfws .cfbar{display:none}
.cfpstrip{order:0;display:flex;justify-content:space-between;gap:10px;margin:12px 18px 0;padding:9px 12px;border:1px solid rgba(var(--acc-rgb,240,166,58),.32);border-radius:var(--r2,6px);background:rgba(4,10,24,.82);color:var(--t1,#ecebe8);font:600 11px ui-monospace,monospace;letter-spacing:.1em;cursor:pointer;text-align:left}
.cfproc,.cfside{display:none;margin:10px 18px 0;border:1px solid rgba(var(--acc-rgb,240,166,58),.2);border-radius:var(--r3,10px);padding:12px;background:rgba(4,10,24,.78)}.cfproc{order:1}.cfside{order:2}
.cfws.open .cfproc,.cfws.open .cfside{display:block}
.cfproc ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:3px}
.cfps{width:100%;display:grid;grid-template-columns:22px 1fr 14px;gap:8px;align-items:center;text-align:left;background:none;border:1px solid transparent;border-radius:var(--r2,6px);padding:6px 8px;color:var(--t1,#ecebe8);font:inherit;cursor:pointer}
.cfps i{font:normal 15px ui-monospace,monospace;color:var(--acc,#f0a63a);text-align:center}.cfps b{display:block;font:600 10px ui-monospace,monospace;letter-spacing:.12em;color:var(--t2,#a7a9ad)}
.cfps em{font-style:normal;font-size:13px;line-height:1.3;color:var(--t1,#ecebe8);overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.cfps s{text-decoration:none;color:var(--ok,#5fc48a);font-weight:700}.cfps.cur{border-color:var(--acc,#f0a63a);background:rgba(var(--acc-rgb,240,166,58),.1)}.cfps.cur s{color:var(--acc,#f0a63a)}.cfps.dn i{color:var(--ok,#5fc48a)}.cfps.lk{opacity:.38;cursor:default}.cfps:hover:not(:disabled):not(.cur){background:rgba(var(--acc-rgb,240,166,58),.06)}
.cfobj{margin:0 0 14px;font-size:13px;color:var(--t1,#ecebe8);line-height:1.45}.cfobj b{display:block;font-size:15px;color:#fff;margin-bottom:4px}
.cfside dl{display:grid;grid-template-columns:1fr auto;gap:6px 10px;font-size:12px;margin:0 0 14px}.cfside dt{color:var(--t2,#a7a9ad)}.cfside dd{margin:0;font-family:ui-monospace,monospace;color:var(--acc,#f0a63a);text-align:right}.cfside dd small{color:var(--t2,#a7a9ad)}
.cfprog{height:6px;border-radius:var(--r2,6px);background:rgba(var(--acc-rgb,240,166,58),.12);overflow:hidden;margin-bottom:6px}.cfprog i{display:block;height:100%;background:linear-gradient(90deg,var(--acc,#f0a63a),var(--ok,#5fc48a))}
@media (min-width:1180px){.cfws{grid-template-columns:250px minmax(0,820px) 250px;max-width:1420px;gap:22px;padding:0 16px}.cfws>.cfplay{order:2;padding:14px 0 150px}.cfpstrip,.cfws .cfbar{display:none}
 .cfproc,.cfside{display:block;position:sticky;top:14px;align-self:start;margin:14px 0 0;max-height:calc(100vh - 220px);overflow:auto}.cfproc{order:1}.cfside{order:3}}
.cfdoc{position:relative;margin-top:30px;border:1px solid rgba(255,214,150,.3);border-radius:0 14px 14px 14px;padding:22px 20px 14px;background:linear-gradient(180deg,rgba(48,38,20,.38),rgba(10,16,30,.62)),repeating-linear-gradient(0deg,rgba(255,230,180,.04) 0 1px,transparent 1px 28px)}
.cfdtab{position:absolute;left:-1px;top:-23px;height:22px;padding:0 12px;border:1px solid rgba(255,214,150,.3);border-bottom:none;border-radius:var(--r2,6px) 8px 0 0;background:rgba(48,38,20,.7);font:600 10px/22px ui-monospace,monospace;letter-spacing:.14em;color:#ffd79a;white-space:nowrap}
.cfdstamp{position:absolute;right:14px;top:12px;transform:rotate(-6deg);border:2px solid rgba(255,140,120,.55);color:rgba(255,160,140,.85);font:800 10px ui-monospace,monospace;letter-spacing:.2em;padding:2px 8px;border-radius:var(--r1,3px);pointer-events:none}
.cfdoc .cfprose h2,.cfdoc .cfprose h3{color:#ffe7c2;margin-top:2px;padding-right:80px}.cfdoc .cftab th{background:rgba(255,214,150,.06)}
.cfbar{height:4px;background:rgba(var(--acc-rgb,240,166,58),.12);border-radius:var(--r1,3px);overflow:hidden;margin-bottom:16px}.cfbar i{display:block;height:100%;background:linear-gradient(90deg,#1fb6ff,#7c5cff);transition:width .3s}
.cfcard{font-size:16px;line-height:1.6}.cfcard h2{font-size:24px;margin:6px 0 10px}
.cfprose p,.cfprose li{color:var(--t1,#ecebe8)}
.cftab{border-collapse:collapse;margin:12px 0;font-size:14px;display:block;overflow-x:auto}.cftab th,.cftab td{border:1px solid rgba(var(--acc-rgb,240,166,58),.25);padding:6px 10px;text-align:center;white-space:nowrap}.cftab th{text-align:left;color:var(--t2,#a7a9ad);font-weight:600;background:rgba(var(--acc-rgb,240,166,58),.06)}.cftab td{font-family:ui-monospace,monospace;color:var(--acc,#f0a63a)}
.cflines{position:relative;height:46px;border-radius:var(--r2,6px);background:#000;margin:12px 0;border:1px solid rgba(var(--acc-rgb,240,166,58),.25)}.cflines i{position:absolute;top:0;bottom:0;left:var(--x);width:4px;box-shadow:0 0 12px currentColor}
.cfprompt{font-size:17px;margin:4px 0 14px}
.cfthinkh{font-size:14px;color:var(--acc,#f0a63a);margin-bottom:6px}.cfbrain{font-size:18px}
.cfopts{display:flex;flex-direction:column;gap:8px;margin:10px 0}
.cfopt{text-align:left;border:1px solid rgba(var(--acc-rgb,240,166,58),.25);background:rgba(7,18,38,.7);color:var(--t1,#ecebe8);border-radius:var(--r2,6px);padding:12px 14px;font:inherit;font-size:15px;cursor:pointer;line-height:1.45}
.cfopt:hover:not(:disabled){border-color:var(--acc,#f0a63a)}.cfopt.sel{border-color:#7c5cff;background:rgba(124,92,255,.16)}.cfopt.good{border-color:var(--ok,#5fc48a);background:rgba(95,196,138,.12)}.cfopt.meh{border-color:rgba(var(--acc-rgb,240,166,58),.5);opacity:.65}
.cfthinkfb,.cfexp{margin-top:10px;color:var(--t1,#ecebe8)}.cfexp:empty{display:none}.cfexp>b:first-child{color:var(--acc,#f0a63a)}
.cfnum{display:flex;align-items:center;gap:10px;margin:6px 0}.cfnum input{flex:1;max-width:280px;background:var(--s0,#0b0c0e);color:#fff;border:1px solid rgba(var(--acc-rgb,240,166,58),.4);border-radius:var(--r2,6px);padding:10px 12px;font:600 18px ui-monospace,monospace}.cfnum span{color:var(--t2,#a7a9ad)}
.cfreveal{margin-top:8px}
.cfder{list-style:none;counter-reset:d;padding:0;margin:8px 0;display:flex;flex-direction:column;gap:8px}
.cfder li{counter-increment:d;display:grid;grid-template-columns:28px 1fr auto;grid-template-areas:"n l m" "n j j";gap:6px 10px;align-items:center;border:1px solid rgba(var(--acc-rgb,240,166,58),.22);border-radius:var(--r2,6px);padding:10px;background:rgba(7,18,38,.7)}
.cfder li:before{content:counter(d);grid-area:n;font:700 12px ui-monospace,monospace;color:var(--acc,#f0a63a);align-self:start;padding-top:4px}
.cfder li.okl{border-color:var(--ok,#5fc48a)}.cfder li.badj{border-color:var(--acc,#f0a63a)}.cfder li.fixed{background:rgba(var(--acc-rgb,240,166,58),.06)}
.cfdl{grid-area:l;font:600 16px "Cambria Math",Cambria,var(--sans);color:#fff}.cfjust{grid-area:j;font-size:13px}.cfjust.fixed{color:var(--t2,#a7a9ad);font-style:italic}
select.cfjust{width:100%;background:var(--s0,#0b0c0e);color:var(--t1,#ecebe8);border:1px solid rgba(var(--acc-rgb,240,166,58),.3);border-radius:var(--r2,6px);padding:7px}
.cfmv{grid-area:m;display:flex;gap:4px}.cfmv button{width:36px;height:36px;border-radius:var(--r2,6px);border:1px solid rgba(var(--acc-rgb,240,166,58),.35);background:rgba(var(--acc-rgb,240,166,58),.08);color:var(--t1,#ecebe8);cursor:pointer}
.cfcon{list-style:none;padding:0;margin:8px 0}.cfcon li{margin:4px 0}.cfcon li.y{color:var(--ok,#5fc48a)}.cfcon li.n{color:var(--t2,#a7a9ad)}
.cfmodel{border:1px dashed rgba(var(--acc-rgb,240,166,58),.4);border-radius:var(--r2,6px);padding:14px;margin-top:12px;background:rgba(var(--acc-rgb,240,166,58),.05)}.cfmodel p{margin:6px 0;color:var(--t1,#ecebe8)}
.cfgraph{border:1px solid rgba(var(--acc-rgb,240,166,58),.25);border-radius:var(--r2,6px);background:var(--s0,#0b0c0e);padding:4px}.cfplot{width:100%;height:auto;display:block}
.cfpbg{fill:rgba(var(--acc-rgb,240,166,58),.03)}.cfpg{stroke:rgba(var(--acc-rgb,240,166,58),.13);stroke-width:1}.cfpt2{fill:var(--t2,#a7a9ad);font:11px ui-monospace,monospace}.cfpl{fill:var(--t1,#ecebe8);font:12px system-ui,sans-serif}
.cfpc{fill:none;stroke:var(--acc,#f0a63a);stroke-width:2.5}.cfpc2{fill:none;stroke:var(--acc,#f0a63a);stroke-width:1.5;stroke-dasharray:5 4;opacity:.8}.cfphl{stroke:#ff5fa2;stroke-width:1.2;stroke-dasharray:3 3}.cfpsh{fill:rgba(var(--acc-rgb,240,166,58),.28);stroke:none}.cfpd{fill:var(--acc,#f0a63a);stroke:var(--s0,#0b0c0e);stroke-width:1.5}.cfpm{fill:#ff5fa2}.cfpmt{fill:#ff5fa2;font:700 12px ui-monospace,monospace}
.cffitq{display:flex;align-items:center;gap:10px;margin:10px 0;font:11px ui-monospace,monospace;letter-spacing:.1em;color:var(--t2,#a7a9ad)}.cffitq i{flex:1;height:8px;border-radius:var(--r2,6px);background:rgba(var(--acc-rgb,240,166,58),.12);overflow:hidden}.cffitq b{display:block;height:100%;transition:width .2s}.cffitq em{font-style:normal;min-width:110px;text-align:right}
.cfsls{display:flex;flex-direction:column;gap:10px;margin:10px 0}.cfsl label{display:flex;justify-content:space-between;font-size:14px;color:var(--t1,#ecebe8)}.cfsl b{font-family:ui-monospace,monospace;color:var(--acc,#f0a63a)}.cfsl input{width:100%;accent-color:var(--acc,#f0a63a)}
.cfreadg{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.cfreadg span{border:1px solid rgba(var(--acc-rgb,240,166,58),.25);border-radius:var(--r2,6px);padding:6px 10px;font-size:13px;color:var(--t2,#a7a9ad)}.cfreadg b{color:var(--acc,#f0a63a);font-family:ui-monospace,monospace}
.cftools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px}.cfpens{display:flex;gap:6px}.cfpen{width:30px;height:30px;border-radius:50%;border:2px solid transparent;cursor:pointer}.cfpen.on{border-color:#fff;box-shadow:0 0 0 2px #1fb6ff}
.cftools [data-t]{border:1px solid rgba(var(--acc-rgb,240,166,58),.35);background:rgba(var(--acc-rgb,240,166,58),.08);color:var(--t1,#ecebe8);border-radius:var(--r2,6px);padding:6px 10px;cursor:pointer;font:inherit;font-size:13px}.cftools [data-t].on{background:var(--acc,#f0a63a);color:var(--s0,#0b0c0e)}
.cfpad{border:1px solid rgba(var(--acc-rgb,240,166,58),.35);border-radius:var(--r2,6px);overflow:hidden;background:var(--s1,#111316)}.cfpad canvas{display:block;width:100%;cursor:crosshair}
.cfdv{margin-top:12px;border:1px solid rgba(95,196,138,.4);border-radius:var(--r2,6px);padding:14px;background:rgba(95,196,138,.07)}.cfdv>b{display:block;font-size:17px;margin:4px 0;color:#eafff0}
.cfnext{margin:10px 0 0;color:var(--t1,#ecebe8);font-size:14px}.cfstars{font-size:22px;color:var(--acc,#f0a63a);letter-spacing:2px}.cfstars s{color:rgba(255,209,102,.25);text-decoration:none}.cfstars span{font:11px ui-monospace,monospace;letter-spacing:.12em;color:var(--t2,#a7a9ad);text-transform:uppercase;margin-left:6px}
.cfmsvg svg{width:100%;max-width:520px;height:auto;display:block;background:var(--s0,#0b0c0e);border-radius:var(--r2,6px)}.cftips{margin:10px 0 0;padding-left:20px;color:var(--t1,#ecebe8)}.cftips li{margin:4px 0}
.cf3d{border:1px solid rgba(var(--acc-rgb,240,166,58),.35);border-radius:var(--r3,10px);overflow:hidden;background:radial-gradient(circle at 50% 50%,#0d2244,#030814);box-shadow:inset 0 0 60px rgba(0,0,0,.6),0 0 30px rgba(var(--acc-rgb,240,166,58),.12)}.cf3d canvas{display:block;width:100%;cursor:grab}.cf3d canvas:active{cursor:grabbing}
.cf3dinfo{min-height:48px;margin:10px 0;padding:10px 12px;border-left:3px solid var(--acc,#f0a63a);background:rgba(var(--acc-rgb,240,166,58),.06);border-radius:0 10px 10px 0;font-size:15px;color:var(--t1,#ecebe8)}
.cfspec{margin:8px 0}.cfspl{font:10px ui-monospace,monospace;letter-spacing:.12em;color:var(--t2,#a7a9ad);margin-bottom:4px}
.cfnudge{display:flex;gap:6px;flex-wrap:wrap;margin:-2px 0 8px}.cfnudge .cfbtn{min-height:36px;padding:6px 12px;font:600 13px ui-monospace,monospace}.cfgood{color:var(--ok,#5fc48a)}.cfchips{display:flex;flex-wrap:wrap;gap:6px}.cfchips i{font:normal 600 13px ui-monospace,monospace;color:var(--s0,#0b0c0e);background:var(--ok,#5fc48a);border-radius:var(--r3,10px);padding:3px 10px}
.cfsgc{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:8px 0}.cfsgc:empty{display:none}.cfsgc div{border:1px solid rgba(var(--acc-rgb,240,166,58),.25);border-radius:var(--r2,6px);padding:8px 10px}.cfsgc span{display:block;font-size:11px;color:var(--t2,#a7a9ad)}.cfsgc b{font:700 16px ui-monospace,monospace;color:var(--t1,#ecebe8)}.cfsgc .u b{color:var(--acc,#f0a63a)}.cfsgc .d b{color:#ff5fa2}
.cfsgrow{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:end;margin:8px 0}.cfsgrow select,.cfsgn{background:var(--s0,#0b0c0e);color:var(--t1,#ecebe8);border:1px solid rgba(var(--acc-rgb,240,166,58),.35);border-radius:var(--r2,6px);padding:7px}.cfsgrow em{font-size:12px;color:var(--t2,#a7a9ad);font-style:normal}
.cfsps{position:relative;height:40px;border-radius:var(--r2,6px);background:linear-gradient(90deg,#1a0a2e 0%,#1a0a2e 47%,#2a0a4a 47%,#1f2a8a 55%,#0a6a6a 65%,#2a6a10 75%,#6a5a00 82%,#6a2000 91%,#3a0000 100%);border:1px solid rgba(var(--acc-rgb,240,166,58),.25)}
.cfsps i{position:absolute;top:0;bottom:0;width:3px;margin-left:-1px;box-shadow:0 0 10px currentColor}.cfsps i b{position:absolute;top:100%;left:50%;transform:translateX(-50%);font:10px ui-monospace,monospace;color:var(--t1,#ecebe8);margin-top:2px}
.cf3dctl{margin-top:22px}.cf3dbtns{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.cffoot{position:fixed;z-index:2;left:0;right:0;bottom:0;padding:10px 16px;padding-bottom:max(10px,env(safe-area-inset-bottom));background:rgba(4,10,24,.92);border-top:1px solid rgba(var(--acc-rgb,240,166,58),.22);backdrop-filter:blur(8px);display:flex;flex-direction:column;gap:8px}
.cffb{max-width:820px;margin:0 auto;width:100%;font-size:15px;color:var(--t1,#ecebe8)}.cffb:empty{display:none}.cffb.ok b:first-child{color:var(--ok,#5fc48a)}.cffb.no b:first-child{color:var(--acc,#f0a63a)}
.cfxp{display:inline-block;margin-left:8px;padding:2px 8px;border-radius:var(--r3,10px);background:rgba(255,209,102,.15);color:var(--acc,#f0a63a);font:700 12px ui-monospace,monospace}
.cfbtns{max-width:820px;margin:0 auto;width:100%;display:flex;gap:8px}.cfbtns .cfmain{flex:1}
.cfhint:empty{display:none}.cfhint{margin-top:14px;display:flex;flex-direction:column;gap:8px}.cfhn{border:1px solid rgba(var(--acc-rgb,240,166,58),.35);background:rgba(var(--acc-rgb,240,166,58),.07);border-radius:var(--r2,6px);padding:10px 12px;font-size:15px;color:#ffe8c2}.cfhn b{color:var(--acc,#f0a63a);margin-right:6px}
.cfrstats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:14px}.cfrstats div{border:1px solid rgba(var(--acc-rgb,240,166,58),.25);border-radius:var(--r2,6px);padding:12px;text-align:center}.cfrstats b{display:block;font-size:26px;color:var(--acc,#f0a63a)}.cfrstats span{font-size:12px;color:var(--t2,#a7a9ad)}
.cfgal{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}.cfgal figure{margin:0}.cfgal img{width:100%;border-radius:var(--r2,6px);border:1px solid rgba(var(--acc-rgb,240,166,58),.25)}.cfgal figcaption{font-size:12px;color:var(--t2,#a7a9ad);margin-top:4px}
.cfrtxt{white-space:normal;color:var(--t1,#ecebe8);line-height:1.6}.cfbtnrow{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
.card.cflearn{border:1px solid var(--acc,#f0a63a) !important;background:linear-gradient(135deg,var(--s2,#171a1e),#071226) !important;color:var(--t1,#ecebe8) !important;position:relative;overflow:hidden}
.card.cflearn:after{content:"";position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(rgba(var(--acc-rgb,240,166,58),.07) 1px,transparent 1px),linear-gradient(90deg,rgba(var(--acc-rgb,240,166,58),.07) 1px,transparent 1px);background-size:22px 22px}
.cflearn>*{position:relative;z-index:1}.cflearn .note{color:var(--t1,#ecebe8) !important}.cflearn h2{margin:2px 0;color:#fff !important}.cflearn .gkick{color:var(--acc,#f0a63a) !important;font:11px ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase}
.cflh{display:flex;gap:12px;align-items:center}.cfli{font-size:30px}
.cfsteps{list-style:none;padding:0;margin:12px 0;display:flex;flex-direction:column;gap:6px}.cfsteps li{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;border:1px solid rgba(var(--acc-rgb,240,166,58),.2);border-radius:var(--r2,6px);padding:8px 12px;opacity:.55}.cfsteps li.n{opacity:1;border-color:var(--acc,#f0a63a)}.cfsteps li.d{opacity:1;border-color:rgba(95,196,138,.5)}.cfsteps span{font-size:13px;color:var(--t2,#a7a9ad)}.cfsteps li.d span{color:var(--ok,#5fc48a)}
.cfpips{display:flex;gap:6px;margin:4px 0 12px}.cfpips i{flex:1;height:6px;border-radius:var(--r2,6px);background:rgba(var(--acc-rgb,240,166,58),.15)}.cfpips i.o{background:var(--acc,#f0a63a)}.cfpips i.d{background:var(--ok,#5fc48a)}
.cflearn .cfgo{width:100%}
.cfmemo{border:1px solid rgba(var(--acc-rgb,240,166,58),.35);border-radius:var(--r2,6px);background:rgba(4,10,24,.65);margin:16px 0;overflow:hidden;position:relative;z-index:1}.cfmh{padding:12px 16px;border-bottom:1px dashed rgba(var(--acc-rgb,240,166,58),.3);background:rgba(31,182,255,.07)}.cfmt{font:700 10px ui-monospace,monospace;letter-spacing:.18em;color:var(--acc,#f0a63a)}.cfmh dl{display:grid;grid-template-columns:76px 1fr;gap:3px 10px;margin:8px 0 0;font-size:14px}.cfmh dt{font:10px ui-monospace,monospace;letter-spacing:.12em;color:var(--t2,#a7a9ad);text-transform:uppercase;padding-top:3px}.cfmh dd{margin:0;color:var(--t1,#ecebe8)}.cfmb{padding:14px 16px;font-size:16px;line-height:1.6;color:#dbe8ff}
.cfbcols{display:grid;grid-template-columns:1fr 1fr;gap:14px;position:relative;z-index:1}.cfbcols>.cfpanel{margin:0}.cfnext{margin-top:14px}
.cfkinds{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 14px}.cfkinds span{font:12px ui-monospace,monospace;color:var(--t1,#ecebe8);letter-spacing:.04em;border:1px solid rgba(var(--acc-rgb,240,166,58),.3);border-radius:var(--r3,10px);padding:4px 10px;background:rgba(31,182,255,.06)}.cfkinds i{color:var(--acc,#f0a63a);font-style:normal;margin-right:6px}.cfhypl{display:block}.cfhypl span{font-size:14px;color:var(--t1,#ecebe8)}.cfhypl em{color:var(--t2,#a7a9ad);font-size:12px}.cftoday{position:relative;z-index:1}.cfintro{margin-top:4px}.cfintro summary{cursor:pointer;font:600 11px ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--t2,#a7a9ad);display:inline-block;padding:4px 0}.cfintro summary:hover{color:var(--acc,#f0a63a)}.cfintro[open] summary{margin-bottom:6px}.cfprose ul.cfdata{list-style:none;padding:0;margin:10px 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:6px}.cfprose .cfdata li{margin:0;border:1px solid rgba(var(--acc-rgb,240,166,58),.28);border-radius:var(--r2,6px);padding:6px 10px;background:rgba(2,8,20,.45);font:600 15px ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--t1,#ecebe8)}.cfprose .cfdata li:before{display:none}.cfprose .cfdata li>b:first-child{display:block;font:600 11px ui-monospace,monospace;letter-spacing:.06em;color:var(--t2,#a7a9ad);margin-bottom:2px}
.cfhyp,.cfjr,.cfhn2{display:block;width:100%;box-sizing:border-box;background:rgba(2,8,20,.75);color:var(--t1,#ecebe8);border:1px solid rgba(var(--acc-rgb,240,166,58),.35);border-radius:var(--r2,6px);padding:10px;font:15px/1.45 system-ui,sans-serif;margin-top:6px}.cfhyp:focus,.cfjr:focus,.cfhn2:focus{outline:2px solid var(--acc,#f0a63a);outline-offset:1px}
.cfjr{font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;resize:vertical;min-height:120px;background:repeating-linear-gradient(180deg,rgba(2,8,20,.8) 0 19px,rgba(var(--acc-rgb,240,166,58),.12) 19px 20px);line-height:20px}.cfjw{margin-top:6px}.cfjs{min-height:1em}
.cfrb{display:block;width:100%;margin:0 0 14px;font-size:13px;padding:7px 10px}
.cfhq{margin:8px 0 10px;padding:8px 14px;border-left:3px solid var(--acc,#f0a63a);color:#f3e2c4;font-style:italic;background:rgba(var(--acc-rgb,240,166,58),.06)}
.cfhv{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 14px}.cfhv .cfbtn{font-size:13px;padding:7px 12px}.cfhv .on.y{background:#14532d;border-color:var(--ok,#5fc48a);color:#dcfce7}.cfhv .on.p{background:#5b3a07;border-color:var(--acc,#f0a63a);color:#fff1d6}.cfhv .on.n{background:#5c1324;border-color:var(--err,#ef6a5b);color:#ffe1e7}
.cfdst{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:14px}.cfdst div{border:1px solid rgba(var(--acc-rgb,240,166,58),.25);border-radius:var(--r2,6px);padding:12px;text-align:center}.cfdst b{display:block;font:700 24px ui-monospace,monospace;color:var(--acc,#f0a63a)}.cfdst span{font-size:12px;color:var(--t2,#a7a9ad)}
.cftime{margin:4px 0 12px;color:var(--t1,#ecebe8)}.cftime b{font:700 18px ui-monospace,monospace;color:var(--acc,#f0a63a)}
.cflock{list-style:none;padding:0;margin:6px 0 14px;display:grid;gap:6px}.cflk{display:block;width:100%;text-align:left;background:rgba(var(--acc-rgb,240,166,58),.06);border:1px solid rgba(var(--acc-rgb,240,166,58),.3);border-radius:var(--r2,6px);color:#f3e2c4;padding:7px 10px;font-size:13px;line-height:1.35;cursor:pointer}.cflk:hover{background:rgba(var(--acc-rgb,240,166,58),.14)}.cflk span{display:block;font:9px ui-monospace,monospace;letter-spacing:.14em;color:var(--acc,#f0a63a);margin-bottom:2px}
.cfreader{position:fixed;inset:0;z-index:60;background:rgba(1,4,12,.82);display:flex;align-items:flex-start;justify-content:center;padding:70px 16px 40px;overflow:auto}.cfrdbox{max-width:780px;width:100%}.cfreader .cfdoc{background:#0a1730;box-shadow:0 24px 70px rgba(0,0,0,.6)}.cfdeb .cfq span{font-size:13px;color:var(--t2,#a7a9ad)}.cfrdx{margin-bottom:10px}
.cfpaper{position:relative;z-index:1;max-width:820px;margin:20px auto 0;background:#f6f3ea;color:#1d2130;border-radius:var(--r1,3px);padding:44px 54px;box-shadow:0 20px 60px rgba(0,0,0,.55);font:16px/1.65 var(--sans);text-align:left}
.cfpaper header{text-align:center;border-bottom:1px solid #c9c2ad;padding-bottom:14px;margin-bottom:18px}.cfpj{font:600 10px ui-monospace,monospace;letter-spacing:.16em;color:#6b6450}
.cfx .cfpaper h1{color:#111;font:700 30px/1.2 var(--sans);margin:8px 0 6px;letter-spacing:0;text-shadow:none;background:none;-webkit-text-fill-color:#111}
.cfpau{font-style:italic;color:#555;margin:0}
.cfx .cfpaper h2{font:700 19px var(--sans);color:#111;margin:26px 0 8px;letter-spacing:0;text-transform:none;text-shadow:none}.cfpaper h2 span{color:#8a7f60;margin-right:6px}
.cfx .cfpaper h3{font:italic 700 16px var(--sans);color:#222;margin:16px 0 4px}
.cfx .cfpaper p,.cfx .cfpaper li,.cfx .cfpaper td,.cfx .cfpaper th,.cfx .cfpaper div{color:#1d2130}.cfx .cfpaper b,.cfx .cfpaper strong{color:#111}.cfpaper p{margin:0 0 10px}
.cfabs{background:#ece6d6;border-left:3px solid #8a7f60;padding:4px 18px 8px;margin:0 0 6px}.cfx .cfabs h2{font-size:13px;font-family:ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;margin:8px 0 4px}
.cfpm{padding-left:22px}.cfpm li{margin:5px 0}.cfx .cfpm span{color:#6b6450;font-size:13px}
.cfptab{width:100%;border-collapse:collapse;font-size:14px;margin:6px 0 14px}.cfptab th{text-align:left;border-top:1.5px solid #222;border-bottom:1px solid #222;padding:6px 8px;font-weight:700}.cfptab td{border-bottom:1px solid #d8d1bd;padding:6px 8px;vertical-align:top}.cfptab tbody tr:last-child td{border-bottom:1.5px solid #222}
.cfx .cfcap{font-size:13px;color:#444;margin:12px 0 2px}.cfx .cfpsrc{font-size:12px;color:#6b6450;font-style:italic;margin-top:-6px}
.cfpaper .cfgal{margin-top:10px}.cfpaper .cfgal img{background:var(--s1,#111316);border:1px solid #c9c2ad;border-radius:var(--r1,3px)}.cfx .cfpaper figcaption{font-size:13px;color:#444;margin-top:4px;text-align:left}
.cfpintro p{margin:0 0 10px}
@media (max-width:900px){.cfbcols{grid-template-columns:1fr}}
@media (max-width:640px){.cfpaper{padding:24px 18px;font-size:15px}.cfx .cfpaper h1{font-size:24px}.cfdst{grid-template-columns:repeat(2,1fr)}.cfmh dl{grid-template-columns:62px 1fr}}
@media print{.cfpaper{box-shadow:none;max-width:none;padding:0;margin:0}.cfreader{display:none}}
@media (max-width:760px){.cfcols{grid-template-columns:1fr}.cfnb{position:static}.cfrstats{grid-template-columns:repeat(2,1fr)}.cfstamp{font-size:13px;right:10px;top:10px}.cfhero{padding:16px}.cfder li{grid-template-columns:22px 1fr auto}.cfdl{font-size:15px}.cfsub{display:none}}
@media print{body>*:not(#cfx){display:none !important}.cfx{position:static;display:block;background:#fff;color:#000}.cfh,.cfbtnrow,.cfgrid{display:none}.cfbody{overflow:visible}.cfwrap h1{color:#000;background:none}.cfpanel,.cfhero{background:#fff;border-color:#999}.cfx *{color:#000 !important}}
`;document.head.appendChild(css);
 return {memos:function(id){return CASE_MEMOS[id]||null},kindOf:kindOf,stepTitle:stepTitle,fmtT:fmtT,timeOn:timeOn,brief:brief,debrief:debrief,CASES:CASES,forLevel:forLevel,byId:byId,video:video,hub:hub,play:play,report:report,open:openStage,close:close,schedule:schedule,dayOpen:dayOpen,lockWhy:lockWhy,testDone:testDone,rigour:rigour,feats:feats,_st:st,_R:function(){return R},_now:function(f){NOWF=f||function(){return new Date()}},_open:open,_head:head,K:K,_raf:function(a){RAF.push(a)},_stop:stopAnims,done:done,grade:grade,videoDone:videoDone,dayDone:dayDone,atom:atom,sg:sg,esc:esc,fmtH:fmtH,nice:nice,parseD:parseD,_show:function(){show()},keyFound:keyFound,sents:sents,_next:function(){next()}}})();
try{window.CF=CF}catch(_){}
