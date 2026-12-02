// Boss tests (skip a level by beating one hard test) and challenge-first lessons.
const {chromium}=require('playwright');const SP=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.goto('file://'+SP+'/smart_copy.html');await p.waitForTimeout(2500);
for(let k=0;k<4;k++){await p.evaluate(()=>{const m=document.querySelector('#modal.open');if(m){const bs=m.querySelectorAll('button');if(bs.length)bs[bs.length-1].click()}});await p.waitForTimeout(150)}
await p.evaluate(()=>document.querySelectorAll('.plban').forEach(x=>x.remove()));
// every new lesson with a hard enough question opens with the challenge, and the old test out is gone
console.log('coverage:',await p.evaluate(()=>{const t=__T(),U=t.UNITS;let n=0,c=0,to=0;for(let ui=0;ui<U.length&&n<60;ui+=3){const l=U[ui].lessons[0];if(t.S.done[l.id])continue;n++;t.startLesson(ui,0);const P=t.P();if(P.cards.some(x=>x.w==='chalFirst'))c++;if(P.cards.some(x=>x.w==='testOut'))to++;closePlayer()}return c+'/'+n+' lessons have a challenge, '+to+' still have a test out'+(c<n*0.7||to?' BAD':'')}));
// miss the challenge: topics listed, the question comes back with a banner and a bonus
console.log('challenge miss:',await p.evaluate(async()=>{const t=__T(),U=t.UNITS;let ui,li;U.forEach((u,a)=>u.lessons.forEach((l,b)=>{if(l.id==='m2-1-3'){ui=a;li=b}}));t.startLesson(ui,li);const P=t.P();P.i=P.cards.findIndex(c=>c.w==='chalFirst');t.showCard();
 const inp=document.querySelector('.chw input.numin');inp.value='12';inp.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));await new Promise(r=>setTimeout(r,150));
 const topics=document.querySelectorAll('.chlist li').length,stay=P.i;P.i=P.cards.findIndex(c=>c._chalOrig);t.showCard();const ban=!!document.querySelector('.chback'),c=P.cards[P.i],xp0=P.xp;
 const i2=document.querySelector('#pBody input.numin');i2.value=String(c.a);i2.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('pBtn').click();await new Promise(r=>setTimeout(r,200));
 const gain=P.xp-xp0;closePlayer();return 'missed='+P.chalMiss+' stayed on card '+stay+', '+topics+' topics, banner '+ban+', +'+gain+' XP'+(P.chalMiss!==1||stay!==1||!topics||!ban||gain<25?' BAD':'')}));
// crack the challenge and skip: the reading goes, the questions and key points stay
console.log('challenge skip:',await p.evaluate(async()=>{const t=__T(),U=t.UNITS;let ui,li;U.forEach((u,a)=>u.lessons.forEach((l,b)=>{if(l.id==='tf1'){ui=a;li=b}}));t.startLesson(ui,li);const P=t.P();P.i=P.cards.findIndex(c=>c.w==='chalFirst');t.showCard();const c=P.cards[P.i].par.c;
 [...document.querySelectorAll('.chw .opt')].find(b=>b.innerHTML===c.o[c.a]).click();await new Promise(r=>setTimeout(r,150));const q0=P.cards.filter(x=>'QNO'.includes(x.t)&&!x._chalOrig).length;document.querySelector('.chskip').click();await new Promise(r=>setTimeout(r,150));
 const T=P.cards.filter(x=>x.t==='T').length,q1=P.cards.filter(x=>'QNO'.includes(x.t)).length,orig=P.cards.some(x=>x._chalOrig);closePlayer();return T+' teach card(s) left, questions '+q0+' -> '+q1+', original gone '+!orig+(T>1||q1!==q0||orig?' BAD':'')}));
// boss card on the map, questions work in the player
console.log('boss start:',await p.evaluate(async()=>{const t=__T();t.S.mode='maths';t.S.lvl={maths:1};t.showPage('learn');await new Promise(r=>setTimeout(r,200));const bc=document.querySelector('.bosscard');if(!bc)return 'no boss card BAD';bc.querySelector('.bossgo').click();await new Promise(r=>setTimeout(r,200));
 const P=t.P();for(let k=0;k<2;k++){const c=P.cards[P.i];if(c.t==='Q')[...document.querySelectorAll('#pBody .opt')].find(b=>b.innerHTML===c.o[c.a]).click();else if(c.t==='N'){const i=document.querySelector('#pBody input.numin');i.value=String(c.a);i.dispatchEvent(new Event('input',{bubbles:true}))}else document.getElementById('pBtn').disabled=false;document.getElementById('pBtn').click();await new Promise(r=>setTimeout(r,120))}
 return P.cards.length+' questions, '+P.answers.length+' answered, '+P.answers.filter(a=>a.ok).length+' right, kicker "'+document.querySelector('#pBody .pkick').innerText+'"'+(P.cards.length<10||P.answers.length!==2?' BAD':'')}));
// beat the boss: every Level 1 lesson ticked off, level test passed, Level 2 open
console.log('boss pass:',await p.evaluate(async()=>{const t=__T(),U=t.UNITS,P=t.P();P.answers=P.cards.map((c,i)=>({c,ok:i>1,given:'x',correct:'y'}));P.i=P.cards.length;t.finish();await new Promise(r=>setTimeout(r,200));
 const us=[...new Set(P.cards.map(c=>c._u))],left=[];us.forEach(ui=>U[ui].lessons.forEach(l=>{if(!t.S.done[l.id])left.push(l.id)}));
 const btn=document.getElementById('pBtn').innerText;document.getElementById('pBtn').click();await new Promise(r=>setTimeout(r,300));
 return 'passed '+t.S.boss.maths1.passed+', level test '+t.S.lvtests.maths1.passed+', Level 2 open '+!!t.S.lvlOpen.maths2+', '+left.length+' lessons left, tested out '+Object.keys(t.S.tout).length+', button "'+btn+'", now on Level '+t.S.lvl.maths+(!t.S.boss.maths1.passed||!t.S.lvtests.maths1.passed||!t.S.lvlOpen.maths2||left.length||t.S.lvl.maths!==2?' BAD':'')}));
// miss the mark but ace one unit: only that unit is ticked off
console.log('boss partial:',await p.evaluate(async()=>{const t=__T(),U=t.UNITS;BOSS.start('maths',2);const P=t.P(),u0=P.cards[0]._u;P.answers=P.cards.map(c=>({c,ok:c._u===u0,given:'x',correct:'y'}));P.i=P.cards.length;t.finish();await new Promise(r=>setTimeout(r,200));
 const mine=U[u0].lessons.every(l=>t.S.done[l.id]&&t.S.tout[l.id]),others=P.cards.filter(c=>c._u!==u0).some(c=>U[c._u].lessons.some(l=>t.S.done[l.id]));closePlayer();
 return 'aced unit ticked '+mine+', other units untouched '+!others+', passed '+t.S.boss.maths2.passed+(!mine||others||t.S.boss.maths2.passed?' BAD':'')}));
// tested-out lessons are marked on the map and there's no boss card once the level is cleared
console.log('map:',await p.evaluate(async()=>{const t=__T();t.S.lvl.maths=1;t.renderLearn();await new Promise(r=>setTimeout(r,200));const n=document.querySelectorAll('.lnode.tout').length,bc=!!document.querySelector('.bosscard');return n+' tested-out lessons shown, boss card '+bc+(!n||bc?' BAD':'')}));
// unit boss: partway through a unit, beat its boss and only the lessons you haven't done get ticked off
console.log('unit boss:',await p.evaluate(async()=>{const t=__T(),U=t.UNITS;t.S.mode='theory';t.S.lvl={theory:1};let ui=-1;U.forEach((u,i)=>{if(ui<0&&t.trk(i)==='theory'&&(u.level||1)===1&&u.lessons.length>=2&&!u.lessons.some(l=>t.S.done[l.id])&&BOSS.ucan(i))ui=i});if(ui<0)return 'no unit BAD';
 t.S.done[U[ui].lessons[0].id]=1;t.showPage('learn');await new Promise(r=>setTimeout(r,200));const un=[...document.querySelectorAll('.unit')].find(x=>+x.querySelector('.lnode[data-u]').dataset.u===ui),bt=un&&un.querySelector('.ubossb');if(!bt)return 'no unit boss button BAD';bt.click();await new Promise(r=>setTimeout(r,200));
 const P=t.P(),only=P.cards.every(c=>c._u===ui);P.answers=P.cards.map((c,i)=>({c,ok:i>0,given:'x',correct:'y'}));P.i=P.cards.length;t.finish();await new Promise(r=>setTimeout(r,200));
 const first=!t.S.tout[U[ui].lessons[0].id],rest=U[ui].lessons.slice(1).every(l=>t.S.done[l.id]&&t.S.tout[l.id]),test=!t.TESTS[U[ui].id]||(t.S.tests[U[ui].id]&&t.S.tests[U[ui].id].passed);closePlayer();
 return P.cards.length+' questions all on this unit '+only+', lesson already done left alone '+first+', rest tested out '+rest+', unit test passed '+!!test+(!only||!first||!rest||!test?' BAD':'')}));
console.log('errs',errs);await b.close()})();
