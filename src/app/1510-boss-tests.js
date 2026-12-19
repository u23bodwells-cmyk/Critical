/* ===== Boss tests: skip a level you already know by beating one hard test ===== */
/* Each level gets a boss test: the hardest questions from every unit in it (calculations and orderings first,
   from the later lessons and the unit test pools). Score BOSS.PASS% and every lesson in the level is ticked off
   (marked in S.tout as "tested out"), the unit tests and the level test count as passed and the next level opens.
   Miss the mark but get every question on a unit right? That unit is ticked off anyway.
   Every unfinished unit also gets its own boss (8 hard questions), so you can skip the rest of a unit
   you're partway through. Beat it and that unit's lessons are ticked off and its unit test counts as passed. */
var BOSS=(function(){
 var PASS=80,COL='#B3261E',CNT={},
  BAD=/\babove\b|\bbelow\b|\bshown\b|\bprevious\b|\bearlier\b|\bjust (saw|did|met|read)\b|\b(this|the) (diagram|graph|picture|table|simulation|slider|animation|chart)\b/i;
 function key(m,lv){return m+lv}
 function rec(m,lv){return (S.boss||{})[key(m,lv)]||null}
 function passed(m,lv){var r=rec(m,lv);return !!(r&&r.passed)}
 function fits(c){if(!c||!(c.t==='Q'||c.t==='N'||c.t==='O'))return false;if(BAD.test(String(c.p||'')))return false;
  if(c.t==='Q')return !!(c.o&&c.o.length>=3&&typeof c.a==='number'&&c.o[c.a]!=null);
  if(c.t==='N')return typeof c.a==='number'&&isFinite(c.a);
  return !!(c.items&&c.items.length>=3)}
 function per(n){return n===1?8:n===2?6:n<=4?4:n<=8?3:2}
 /* calculations and orderings first, then multiple choice */
 function hardFirst(a){return shuffle(a).sort(function(x,y){return (x.t==='Q')-(y.t==='Q')})}
 /* k of the hardest questions on one unit: half from its later lessons, the rest from its unit test pool */
 function unitPick(ui,k){var u=UNITS[ui],half=Math.floor(u.lessons.length/2),late=[],pool=(TESTS[u.id]||[]).filter(fits),seen={},got=[];
  u.lessons.forEach(function(l,li){if(li<half)return;l.cards.forEach(function(c){if(fits(c)){var cc=Object.assign({},c);cc._lid=l.id;late.push(cc)}})});
  function add(c){var t=String(c.p);if(got.length>=k||seen[t])return;seen[t]=1;got.push(c)}
  hardFirst(late).slice(0,Math.ceil(k/2)).forEach(add);hardFirst(pool).forEach(add);hardFirst(late).forEach(add);
  return got.map(function(c){var cc=Object.assign({},c);cc._u=ui;return cc})}
 function cards(m,lv){var us=goalUnits(m,lv),k=per(us.length),out=[];us.forEach(function(ui){out=out.concat(unitPick(ui,k))});return shuffle(out)}
 function count(m,lv){var k=key(m,lv);if(CNT[k]==null)CNT[k]=cards(m,lv).length;return CNT[k]}
 /* unit bosses */
 var UNIT_N=8;
 function ukey(ui){return 'u:'+UNITS[ui].id}
 function urec(ui){return (S.boss||{})[ukey(ui)]||null}
 function ucount(ui){var k=ukey(ui);if(CNT[k]==null)CNT[k]=unitPick(ui,UNIT_N).length;return CNT[k]}
 function ucan(ui){return !unitDone(ui)&&lvOpen(trk(ui),lvOf(ui))&&ucount(ui)>=5}
 function startUnit(ui){var cs=shuffle(unitPick(ui,UNIT_N));if(cs.length<5){toast((window.glyph?glyph('testall'):''),'No boss for this unit','It doesn\'t have enough questions for one yet.');return}
  P={mode:'test',boss:{m:trk(ui),lv:lvOf(ui),ui:ui,mins:Math.max(5,Math.round(cs.length*1.2))},ui:ui,cards:cs,i:0,xp:0,right:0,asked:0,title:uLabel(ui)+' boss',color:COL,unit:''+uLabel(ui)+' boss · '+UNITS[ui].title,answers:[],t0:Date.now(),combo:0,best:0,cbonus:0,mistakes:0,fixed:0,newBadges:[],levelUp:null};openPlayer();startTimer()}
 function mins(n){return Math.max(10,Math.round(n/5)*5)}
 function lessonsLeft(m,lv){var n=0;goalUnits(m,lv).forEach(function(ui){UNITS[ui].lessons.forEach(function(l){if(!S.done[l.id])n++})});return n}
 function can(m,lv){return goalUnits(m,lv).length>0&&!passed(m,lv)&&lessonsLeft(m,lv)>0&&lvOpen(m,lv)&&count(m,lv)>=5}
 function start(m,lv){var cs=cards(m,lv);if(cs.length<5){toast((window.glyph?glyph('testall'):''),'No boss test here','This level doesn\'t have enough questions for one yet.');return}
  P={mode:'test',boss:{m:m,lv:lv,mins:mins(cs.length)},ui:goalUnits(m,lv)[0],cards:cs,i:0,xp:0,right:0,asked:0,title:'Level '+lv+' boss test',color:COL,unit:'⚔️ Level '+lv+' boss · '+modeName(m),answers:[],t0:Date.now(),combo:0,best:0,cbonus:0,mistakes:0,fixed:0,newBadges:[],levelUp:null};openPlayer();startTimer()}
 /* tick off every lesson in a unit you've proved you know, and count its unit test as passed */
 function tick(ui,pct){var u=UNITS[ui],n=0;S.tout=S.tout||{};
  u.lessons.forEach(function(l){if(!S.done[l.id]){S.done[l.id]=1;S.tout[l.id]=1;n++}});
  var pr=S.tests[u.id];if(TESTS[u.id]&&!(pr&&pr.passed))S.tests[u.id]={best:Math.max((pr&&pr.best)||0,pct),passed:true,n:(pr&&pr.n)||0,last:today(),lastPct:pct};
  return n}
 function firstOpen(ui){var ls=UNITS[ui].lessons;for(var i=0;i<ls.length;i++)if(!S.done[ls[i].id])return i;return 0}
 var _ut=updTimer;updTimer=function(){if(P&&P.boss&&P.mode==='test'){var s=Math.floor((Date.now()-P.t0)/1000);$('pXP').innerHTML='<span class="ttime'+(s>P.boss.mins*60?' over':'')+'">'+fmtClock(s)+' / '+P.boss.mins+':00</span>';return}return _ut.apply(this,arguments)};
 function ring(pct,col){var r=48,C=2*Math.PI*r;return '<svg width="120" height="120" viewBox="0 0 120 120" class="dicon"><circle cx="60" cy="60" r="'+r+'" fill="none" stroke="var(--soft2)" stroke-width="11"/><circle cx="60" cy="60" r="'+r+'" fill="none" stroke="'+col+'" stroke-width="11" stroke-linecap="round" stroke-dasharray="'+(C*pct/100)+' '+C+'" transform="rotate(-90 60 60)"/><text x="60" y="60" text-anchor="middle" dy=".35em" font-size="26" font-weight="800" fill="var(--text)" font-family="system-ui">'+pct+'%</text></svg>'}
 function review(){return '<div class="treview"><div class="dbt">Your answers</div>'+P.answers.map(function(a,i){return '<details class="tq '+(a.ok?'ok':'no')+'"'+(a.ok?'':' open')+'><summary><span class="tqn">'+(i+1)+'</span><span class="tqm">'+(a.ok?'✓':'✗')+'</span><span class="tqp">'+a.c.p+'</span></summary><div class="tqb"><p><b>Your answer:</b> '+a.given+'</p>'+(a.ok?'':'<p><b>Correct answer:</b> '+a.correct+'</p>')+(a.c.e?'<p class="note">'+a.c.e+'</p>':'')+'</div></details>'}).join('')+'</div>'}
 function finishUnit(){var ui=P.boss.ui,u=UNITS[ui],m=P.boss.m,lv=P.boss.lv,n=P.answers.length,nr=P.answers.filter(function(a){return a.ok}).length,pct=n?Math.round(nr/n*100):0,secs=Math.round((Date.now()-P.t0)/1000),
   pass=pct>=PASS,prev=urec(ui)||{},alWas=alOpen(),ticked=0,lines=[];
  S.boss=S.boss||{};S.boss[ukey(ui)]={best:Math.max(prev.best||0,pct),passed:!!prev.passed||pass,n:(prev.n||0)+1,last:today(),lastPct:pct};
  if(pass)ticked=tick(ui,pct);save();
  if(nr){lines.push(['Correct answers ('+nr+' × 5)',nr*5]);bonusXP(nr*5)}
  if(pass&&!prev.passed){lines.push(['Unit boss beaten',30]);bonusXP(30)}
  if(ticked){lines.push(['Lessons tested out ('+ticked+' × 5)',ticked*5]);bonusXP(ticked*5)}
  save();try{checkBadges(true)}catch(_){}
  var lvDoneNow=pass&&goalUnits(m,lv).every(unitDone);
  var h='<div class="done-screen">'+ring(pct,pass?'var(--good-line)':COL)+'<h2>'+(pass?'Boss beaten! '+uLabel(ui)+' cleared':'The boss wins this time')+'</h2><p class="note" style="font-size:16px">'+uLabel(ui)+' boss · '+u.title+' · pass mark '+PASS+'%</p>';
  h+=pass?'<div class="dblock qual bossok"><div class="dbt">⏩ You skipped '+(ticked?ticked+' lesson'+(ticked===1?'':'s'):'the rest of the unit')+'</div><p class="note">'+(ticked?'They\'re ticked off on the map (marked "tested out"), so you can still open them any time. ':'')+'The '+uLabel(ui)+' test counts as passed.'+(lvDoneNow?' Every lesson in Level '+lv+' is done, so <b>the Level '+lv+' test is open</b>.':'')+(isG(m)&&!alWas&&alOpen()?' <b>A-level is unlocked too!</b>':'')+'</p></div>':
   '<div class="dblock"><div class="dbt">You need '+PASS+'% to skip the unit</div><p class="note">Have another go whenever you like: the questions change each time. Or carry on from where you got to.</p></div>';
  h+='<div class="done-stats"><div class="dstat"><b>'+nr+'/'+n+'</b><span>correct</span></div><div class="dstat"><b>'+fmtClock(secs)+'</b><span>time (target '+P.boss.mins+':00)</span></div><div class="dstat"><b>'+S.boss[ukey(ui)].best+'%</b><span>best score</span></div></div>';
  if(lines.length)h+='<div class="xpbreak">'+lines.map(function(l){return '<div><span>'+l[0]+'</span><b>+'+l[1]+'</b></div>'}).join('')+'<div><span>Total</span><b id="dsXP">+0</b></div></div>';
  $('pBody').innerHTML=h+review()+'</div>';$('pScroll').scrollTop=0;$('pXP').innerHTML='<span class="ttime">'+fmtClock(secs)+'</span>';if($('dsXP'))countUp($('dsXP'),0,P.xp,'+');
  foot('','','');skipBtn(null);
  if(pass){var a=nextAction(m);$('pFb').innerHTML=actionFoot(a);mainBtn(actionLabel(a),goAction(a));try{sfx('level')}catch(_){}try{confetti()}catch(_){}}
  else{mainBtn('Carry on with the unit',function(){closePlayer();startLesson(ui,firstOpen(ui))});skipBtn(function(){closePlayer();startUnit(ui)},'Fight again')}}
 var _ft=finishTest;finishTest=function(){if(!P||!P.boss)return _ft.apply(this,arguments);
  if(P.boss.ui!=null){P.finished=true;P.quiet=true;stopTimer();try{lcount()}catch(e){}$('pBar').style.width='100%';return finishUnit()}
  P.finished=true;P.quiet=true;stopTimer();try{lcount()}catch(e){}$('pBar').style.width='100%';
  var m=P.boss.m,lv=P.boss.lv,us=goalUnits(m,lv),n=P.answers.length,nr=P.answers.filter(function(a){return a.ok}).length,pct=n?Math.round(nr/n*100):0,secs=Math.round((Date.now()-P.t0)/1000),
   pass=pct>=PASS,prev=rec(m,lv)||{},alWas=alOpen(),top=lv>=maxLv(m),byU={},ticked=0,aced=[],lines=[];
  S.boss=S.boss||{};S.boss[key(m,lv)]={best:Math.max(prev.best||0,pct),passed:!!prev.passed||pass,n:(prev.n||0)+1,last:today(),lastPct:pct};
  P.answers.forEach(function(a){var k=a.c._u;if(k==null)return;byU[k]=byU[k]||[0,0];byU[k][1]++;if(a.ok)byU[k][0]++});
  if(pass){us.forEach(function(ui){var s=byU[ui]||[0,0];ticked+=tick(ui,s[1]?Math.round(s[0]/s[1]*100):pct)});
   var lp=lvtRec(m,lv)||{};S.lvtests=S.lvtests||{};S.lvtests[lvtKey(m,lv)]={best:Math.max(lp.best||0,pct),passed:true,n:lp.n||0,last:today(),lastPct:pct};
   if(!top){S.lvlOpen=S.lvlOpen||{};S.lvlOpen[m+(lv+1)]=1}}
  else us.forEach(function(ui){var s=byU[ui]||[0,0];if(s[1]>=Math.min(3,per(us.length))&&s[0]===s[1]&&!unitDone(ui)){ticked+=tick(ui,100);aced.push(ui)}});
  save();
  if(nr){lines.push(['Correct answers ('+nr+' × 5)',nr*5]);bonusXP(nr*5)}
  if(pass&&!prev.passed){lines.push(['Boss beaten',100]);bonusXP(100)}
  if(ticked){lines.push(['Lessons tested out ('+ticked+' × 5)',ticked*5]);bonusXP(ticked*5)}
  save();try{checkBadges(true)}catch(_){}
  var r=48,C=2*Math.PI*r,col=pass?'var(--good-line)':COL;
  var h='<div class="done-screen"><svg width="120" height="120" viewBox="0 0 120 120" class="dicon"><circle cx="60" cy="60" r="'+r+'" fill="none" stroke="var(--soft2)" stroke-width="11"/><circle cx="60" cy="60" r="'+r+'" fill="none" stroke="'+col+'" stroke-width="11" stroke-linecap="round" stroke-dasharray="'+(C*pct/100)+' '+C+'" transform="rotate(-90 60 60)"/><text x="60" y="60" text-anchor="middle" dy=".35em" font-size="26" font-weight="800" fill="var(--text)" font-family="system-ui">'+pct+'%</text></svg>'+
   '<h2>'+(pass?'Boss beaten! Level '+lv+' cleared':'The boss wins this time')+'</h2><p class="note" style="font-size:16px">Level '+lv+' boss test · '+modeName(m)+' · pass mark '+PASS+'%</p>';
  if(pass)h+='<div class="dblock qual bossok"><div class="dbt">⏩ You skipped '+(ticked?ticked+' lesson'+(ticked===1?'':'s'):'the rest of the level')+'</div><p class="note">'+(ticked?'They\'re ticked off on the map (marked "tested out"), so you can still open them any time. ':'')+'The Level '+lv+' test counts as passed'+(top?'. That\'s the whole '+modeName(m)+' track!':' and <b>Level '+(lv+1)+' is open</b>.')+(isG(m)&&!alWas&&alOpen()?' <b>A-level is unlocked too!</b>':'')+'</p></div>';
  else h+='<div class="dblock"><div class="dbt">You need '+PASS+'% to skip the level</div><p class="note">'+(aced.length?'You aced '+aced.map(function(ui){return '<b>'+UNITS[ui].title+'</b>'}).join(', ')+', so '+(aced.length===1?'that unit is':'those units are')+' ticked off ('+ticked+' lesson'+(ticked===1?'':'s')+'). ':'')+'Have another go whenever you like: the questions change each time. Or start with your weakest unit below.</p></div>';
  h+='<div class="done-stats"><div class="dstat"><b>'+nr+'/'+n+'</b><span>correct</span></div><div class="dstat"><b>'+fmtClock(secs)+'</b><span>time (target '+P.boss.mins+':00)</span></div><div class="dstat"><b>'+S.boss[key(m,lv)].best+'%</b><span>best score</span></div></div>';
  if(lines.length)h+='<div class="xpbreak">'+lines.map(function(l){return '<div><span>'+l[0]+'</span><b>+'+l[1]+'</b></div>'}).join('')+'<div><span>Total</span><b id="dsXP">+0</b></div></div>';
  h+='<div class="dblock"><div class="dbt">How you did in each unit</div>'+us.map(function(ui){var s=byU[ui]||[0,0],f=s[1]?s[0]/s[1]:0,u=UNITS[ui],weak=!pass&&f<0.6&&!unitDone(ui);
   return '<div class="lvtu"><span class="lvtn">'+uNum(ui)+'</span><div class="lvtb"><b>'+u.title+'</b><div class="gbar"><div style="width:'+(f*100)+'%;background:'+(weak?COL:u.color)+'"></div></div></div><span class="lvts">'+s[0]+'/'+s[1]+'</span>'+(weak?'<button class="ghost sm" data-bsu="'+ui+'">Start here</button>':'')+'</div>'}).join('')+'</div>';
  h+='<div class="treview"><div class="dbt">Your answers</div>'+P.answers.map(function(a,i){return '<details class="tq '+(a.ok?'ok':'no')+'"'+(a.ok?'':' open')+'><summary><span class="tqn">'+(i+1)+'</span><span class="tqm">'+(a.ok?'✓':'✗')+'</span><span class="tqp">'+a.c.p+'</span></summary><div class="tqb"><p><b>Your answer:</b> '+a.given+'</p>'+(a.ok?'':'<p><b>Correct answer:</b> '+a.correct+'</p>')+(a.c.e?'<p class="note">'+a.c.e+'</p>':'')+'</div></details>'}).join('')+'</div>';
  $('pBody').innerHTML=h+'</div>';$('pScroll').scrollTop=0;$('pXP').innerHTML='<span class="ttime">'+fmtClock(secs)+'</span>';if($('dsXP'))countUp($('dsXP'),0,P.xp,'+');
  [].forEach.call(document.querySelectorAll('[data-bsu]'),function(b){b.onclick=function(){var ui=+b.dataset.bsu;closePlayer();startLesson(ui,firstOpen(ui))}});
  foot('','','');skipBtn(null);
  if(pass&&!top)mainBtn('Go to Level '+(lv+1)+' →',function(){S.lvl=S.lvl||{};S.lvl[m]=lv+1;S.mode=m;JUST_BUILT=null;save();closePlayer()});
  else mainBtn(pass?'Done':'Back to map',function(){closePlayer()});
  if(!pass)skipBtn(function(){closePlayer();start(m,lv)},'Fight again');
  if(pass){try{sfx('level')}catch(_){}try{confetti()}catch(_){}}};
 /* the boss card on the Learn page, and "tested out" on lessons you skipped */
 var _rl=renderLearn;renderLearn=function(){var out=_rl.apply(this,arguments);try{var m=curMode(),lv=curLevel(m),pg=$('page-learn'),ug=pg&&pg.querySelector('.units');if(!ug)return out;
   if(S.tout)[].forEach.call(pg.querySelectorAll('.lnode[data-u][data-l]'),function(b){var u=UNITS[+b.dataset.u],l=u&&u.lessons[+b.dataset.l];if(l&&S.tout[l.id]){b.classList.add('tout');var lm=b.querySelector('.lm');if(lm&&!/tested out/.test(lm.textContent))lm.textContent+=' · ⏩ tested out'}});
   var al=pg.querySelector('.mslk .mst > span');if(al&&!/boss/.test(al.textContent))al.textContent+=' (GCSE boss tests count)';
   /* a boss button on every unit you haven't finished, even halfway through */
   [].forEach.call(pg.querySelectorAll('.unit'),function(un){var f=un.querySelector('.lnode[data-u]');if(!f||un.querySelector('.ubossb'))return;var ui=+f.dataset.u;if(!UNITS[ui]||!ucan(ui))return;
    var row=un.querySelector('.umix');if(!row){row=document.createElement('div');row.className='umix';var up=un.querySelector('.uprog');(up||un.querySelector('.uhead')).insertAdjacentElement('afterend',row)}
    var r0=urec(ui),b=document.createElement('button');b.type='button';b.className='wbtn ubossb';b.textContent='Unit boss'+(r0?' · best '+r0.best+'%':'');b.title='Already know the rest of this unit? Get '+PASS+'% on '+ucount(ui)+' hard questions to skip it';b.onclick=function(){startUnit(ui)};row.insertBefore(b,row.firstChild)});
   if(!can(m,lv))return out;
   var n=count(m,lv),r=rec(m,lv),top=lv>=maxLv(m),left=lessonsLeft(m,lv),c=document.createElement('div');c.className='card bosscard';
   c.innerHTML='<div class="bossh"><span class="bossi">'+(window.glyph?glyph('testall'):'')+'</span><div><div class="gkick">Boss test · '+modeName(m)+'</div><h2>Already know Level '+lv+'? Beat the boss</h2></div></div>'+
    '<p class="note">'+n+' of the hardest questions from every unit in this level, about '+mins(n)+' minutes. Score '+PASS+'% and you skip the '+left+' lesson'+(left===1?'':'s')+' you haven\'t done: they\'re ticked off, the level test counts as passed'+(top?'':' and Level '+(lv+1)+' opens')+'. Ace a whole unit but miss the mark? That unit still gets ticked off. Partway through a unit? Each one has its own <b>Unit boss</b> button too.</p>'+
    (r?'<p class="note">Best so far: <b>'+r.best+'%</b> · '+r.n+' tr'+(r.n===1?'y':'ies')+'</p>':'')+
    '<button class="wbtn pri bossgo" type="button">'+(r?'Fight again':'Fight the boss')+'</button>';
   ug.parentNode.insertBefore(c,ug);c.querySelector('.bossgo').onclick=function(){start(m,lv)}}catch(e){if(window.console)console.error(e)}return out};
 var css=document.createElement('style');css.textContent='.card.bosscard{margin-top:18px;border:2px solid '+COL+' !important}.bossh{display:flex;gap:12px;align-items:center}.bossi{font-size:32px}.bosscard h2{margin:2px 0 0}.wbtn.bossgo{margin-top:6px;background:'+COL+' !important;border-color:'+COL+' !important;color:#fff !important}.lnode.tout .lm{color:var(--muted)}.wbtn.ubossb{border-color:'+COL+' !important;font-weight:700}';document.head.appendChild(css);
 try{KEEP_FIELDS.push('boss','tout')}catch(_){}
 return {PASS:PASS,cards:cards,count:count,can:can,start:start,passed:passed,rec:rec,tick:tick,unitCards:function(ui){return unitPick(ui,UNIT_N)},ucan:ucan,startUnit:startUnit,urec:urec}})();
try{window.BOSS=BOSS}catch(_){}
