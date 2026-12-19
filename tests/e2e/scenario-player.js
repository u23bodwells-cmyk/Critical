// Simulator experiments in the study app (src/app/1205-scenarios.js), on a phone:
// the Learn card opens the list of seven; "A small push" can be predicted, run, noticed, explained and marked;
// the attempt is saved and merges across devices; the lesson link opens a lesson; the big break runs and passes; no page errors.
// Served over http (the test copy is routed in), because the player fetches the shared JSON files.
const {launch,finish,HOST}=require('../helpers/harness');const fs=require('fs'),path=require('path');
const OUT=process.argv[2];
(async()=>{const h=await launch({virtual:{'/smart_copy.html':fs.readFileSync(path.join(OUT,'smart_copy.html'),'utf8')}});const bad=[];
 const say=(k,ok,x)=>{console.log(k+': '+(ok?'ok':'BAD')+(x?' ('+x+')':''));if(!ok)bad.push(k)};
 const p=await h.newPage();await p.setViewportSize({width:390,height:844});
 await p.goto(HOST+'/smart_copy.html');await p.waitForTimeout(2500);
 for(let k=0;k<4;k++){await p.evaluate(()=>{const m=document.querySelector('#modal.open');if(m){const bs=m.querySelectorAll('button');if(bs.length)bs[bs.length-1].click()}});await p.waitForTimeout(150)}
 await p.evaluate(()=>{document.querySelectorAll('.plban').forEach(x=>x.remove());__T().showPage('learn')});await p.waitForTimeout(300);
 say('the Learn page has the experiments card',await p.evaluate(()=>!!document.querySelector('#scnCard #scnGo')));
 await p.click('#scnGo');await p.waitForSelector('.scnit',{timeout:30000});
 const items=await p.evaluate(()=>[...document.querySelectorAll('.scnit b')].map(b=>b.textContent));
 say('eight experiments are listed',items.length===8,items.join(' | '));
 await p.click('.scnit[data-id="step-100"]');
 say('Run waits for a prediction',await p.evaluate(()=>document.querySelector('[data-a=run]').disabled));
 await p.click('.scnopt[data-i="1"]');await p.click('[data-a=run]');
 await p.waitForSelector('.scnafter .scnchk',{timeout:60000});
 const r=await p.evaluate(()=>({right:!!document.querySelector('.scnafter .scnok'),checks:[...document.querySelectorAll('.scnchk li')].map(li=>li.textContent),clock:document.querySelector('.scnclock').textContent,canvases:[...document.querySelectorAll('.scnpanel canvas')].map(c=>c.width>0)}));
 say('the run finishes and draws every panel',/Finished/.test(r.clock)&&r.canvases.length===2&&r.canvases.every(Boolean),r.clock);
 say('the prediction is marked right',r.right);
 say('every check passes',r.checks.length>=4&&r.checks.slice(0,4).every(t=>t.startsWith('✓')),r.checks.slice(0,4).join(' / ').slice(0,200));
 const hv=await p.evaluate(()=>{const c=document.querySelector('.scnpanel canvas'),b=c.getBoundingClientRect();c.dispatchEvent(new PointerEvent('pointermove',{clientX:b.left+b.width*0.6,clientY:b.top+20,bubbles:true}));return document.querySelector('.scnread').textContent});
 say('hovering a chart reads out the values',/^at /.test(hv)&&/Reactor power/.test(hv),hv.slice(0,90));
 say('the numbers are also available as a table',await p.evaluate(()=>document.querySelectorAll('.scntab tr').length>10));
 await p.fill('.scnta','Delayed neutrons arrive seconds later, so the chain grows slowly');await p.click('[data-a=chk]');
 await p.click('.scnrub .scnopt[data-p="2"]');await p.waitForSelector('.scnafter [data-u]',{timeout:5000}).catch(()=>{});
 const sv=await p.evaluate(()=>JSON.parse(localStorage.getItem('critical_scenarios')||'null'));
 const a=sv&&sv.attempts&&sv.attempts[0];
 say('the attempt is saved',!!a&&a.id==='step-100'&&a.pts===2&&a.predOk===true&&/Delayed neutrons/.test(a.text)&&/^4\/4$/.test(a.checks),JSON.stringify(a||null).slice(0,160));
 const m=await p.evaluate(a=>{const T=__T(),b={id:'trip-watch',at:'2026-12-01T10:00:00.000Z',pts:3};const x=T.mergeExtras({scn:{v:1,attempts:[a]}},{scn:{v:1,attempts:[b,a]}});return x.scn.attempts.map(q=>q.id)},a);
 say('attempts from two devices merge without duplicates',m.length===2&&m.includes('trip-watch')&&m.includes('step-100'),m.join(','));
 const lessons=await p.evaluate(()=>[...document.querySelectorAll('.scnafter [data-u]')].map(b=>b.textContent));
 say('links to the lessons',lessons.length>=2,lessons.join(' | '));
 await p.click('.scnafter [data-u]');await p.waitForTimeout(800);
 say('a lesson opens and the sheet closes',await p.evaluate(()=>!!document.querySelector('#player.open')&&!document.querySelector('.scnsheet.open')));
 /* the big break runs in the browser too */
 await p.evaluate(()=>{const pl=document.querySelector('#player.open');if(pl)pl.classList.remove('open');SCN_OPEN('big-break')});
 await p.waitForSelector('.scnopt[data-i="1"]',{timeout:30000});await p.click('.scnopt[data-i="1"]');await p.click('[data-a=run]');
 await p.waitForSelector('.scnafter .scnchk',{timeout:90000});
 const bb=await p.evaluate(()=>[...document.querySelectorAll('.scnchk li')].slice(0,5).map(li=>li.textContent));
 say('the big break passes every check in the browser',bb.length===5&&bb.every(t=>t.startsWith('✓')),bb.join(' / ').slice(0,220));
 /* going critical: 1/M falls towards zero */
 await p.evaluate(()=>SCN_OPEN('first-critical'));await p.waitForSelector('.scnopt[data-i="1"]',{timeout:30000});await p.click('.scnopt[data-i="1"]');await p.click('[data-a=run]');
 await p.waitForSelector('.scnafter .scnchk',{timeout:90000});
 const fc=await p.evaluate(()=>{const li=[...document.querySelectorAll('.scnchk li')].slice(0,3).map(l=>l.textContent);const rows=[...document.querySelectorAll('.scntab tr')].slice(1).map(r=>[...r.children].map(td=>td.textContent));const inv=rows.map(r=>parseFloat(r[2])).filter(isFinite);return {li,first:inv[1],last:inv[inv.length-1],h:[...document.querySelectorAll('.scnpanel h4')].map(h=>h.textContent)}});
 say('going critical passes every check',fc.li.length===3&&fc.li.every(t=>t.startsWith('✓')),fc.li.join(' / ').slice(0,200));
 say('the 1/M panel falls from 1 towards zero',fc.h[1].indexOf('1/M')>=0&&fc.first>0.9&&fc.first<1.1&&fc.last<0.35,'1/M '+fc.first+' -> '+fc.last);
 /* a lesson's done screen offers its experiment */
 await p.evaluate(()=>{const sh=document.querySelector('.scnsheet');if(sh)sh.classList.remove('open');const T=__T(),ui=T.UNITS.findIndex(u=>u.id==='statics');T.startLesson(ui,0)});await p.waitForTimeout(600);
 await p.evaluate(()=>__T().finish());await p.waitForSelector('#pBody .done-screen .scndone button',{timeout:20000}).catch(()=>{});
 const db=await p.evaluate(()=>[...document.querySelectorAll('#pBody .done-screen .scndone button')].map(b=>b.textContent));
 say('a finished lesson offers its experiment',db.some(t=>/Creeping up on critical/.test(t)),db.join(' | '));
 if(db.length){await p.evaluate(()=>document.querySelector('#pBody .done-screen .scndone button').click());await p.waitForSelector('.scnsheet.open .scnopt',{timeout:30000}).catch(()=>{});
  say('the button closes the lesson and opens the experiment',await p.evaluate(()=>!document.querySelector('#player.open')&&/Creeping up on critical/.test(document.querySelector('.scnsheet.open h3')?document.querySelector('.scnsheet.open h3').textContent:'')))}
 const sw=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.querySelector('.scnbox').scrollWidth<=document.querySelector('.scnbox').clientWidth+1);
 say('no sideways scrolling on a phone',sw);
 await finish(h,bad)})();
