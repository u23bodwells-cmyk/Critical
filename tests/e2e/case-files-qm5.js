// Case file QM-05 (Quantum Level 5): the mission card and its clues, the briefing with the live processor demo, the 3D two-qubit processor itself, and a full play-through to the finale and the report.
const {chromium}=require('playwright');const SP=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.goto('file://'+SP+'/smart_copy.html');await p.waitForTimeout(2500);
for(let k=0;k<4;k++){await p.evaluate(()=>{const m=document.querySelector('#modal.open');if(m){const bs=m.querySelectorAll('button');if(bs.length)bs[bs.length-1].click()}});await p.waitForTimeout(150)}
await p.evaluate(()=>document.querySelectorAll('.plban').forEach(x=>x.remove()));
// the Learn page shows the Level 5 case as the mission: 7 days, one clue per lesson, the badge locked
console.log('learn card:',await p.evaluate(async()=>{const t=__T();t.S.mode='qm';t.S.lvl=Object.assign({},t.S.lvl,{qm:5});t.showPage('learn');await new Promise(r=>setTimeout(r,300));const cd=document.querySelector('.cflearn');if(!cd)return 'no card BAD';
 const c=CF.byId('qm5'),n=t.UNITS.filter(u=>u.track==='qm'&&u.level===5).reduce((k,u)=>k+u.lessons.length,0),ev=cd.querySelectorAll('.cfev').length,lockB=!!cd.querySelector('.cfbadge.lock'),title=/Frontier Proposal/.test(cd.textContent),locked=!CF.testDone(c)&&!/Open the case|Watch the video/.test(cd.querySelector('.cfgo').textContent);
 return c.days.length+' days, '+c.days.reduce((k,d)=>k+d.cards.length,0)+' cards, about '+c.days.reduce((k,d)=>k+d.mins,0)+' min, lessons '+n+', clues '+c.clues.length+' (shown '+ev+'), badge locked '+lockB+', title '+title+', locked before the test '+locked+(c.days.length!==7||c.clues.length!==n||ev!==n||!lockB||!title||!locked?' BAD':'')}));
// finishing the first Level 5 lesson decrypts clue 1 on the done screen
console.log('clue:',await p.evaluate(async()=>{const t=__T(),id='qm5-1-1',ui=t.UNITS.findIndex(u=>u.lessons[0].id===id),was=t.S.done[id];delete t.S.done[id];t.startLesson(ui,0);await new Promise(r=>setTimeout(r,400));t.finish();await new Promise(r=>setTimeout(r,500));
 const e=document.querySelector('#pBody .cfevd'),ok=!!e&&/Clue 1 of 12/.test(e.textContent)&&/Coherences/.test(e.textContent);try{t.showPage('learn')}catch(_){}if(!was)delete t.S.done[id];return 'clue shown after the lesson '+ok+(ok?'':' BAD')}));
// the sneak peek: the week, the badge, and the Day 7 processor running its own demo
console.log('peek:',await p.evaluate(async()=>{const c=CF.byId('qm5');GOAL.peek(c);await new Promise(r=>setTimeout(r,700));const B=document.querySelector('#cfx .cfbody'),days=B.querySelectorAll('.cfgdays > div').length,badge=!!B.querySelector('.cfbadge'),hook=/\.demo/.test(String(GOAL.peek)),cv=!!B.querySelector('.cfpk3d canvas'),info=(B.querySelector('.cfpk3d .cf3dinfo')||{}).textContent||'';CF.close();
 /* the demo itself, run directly, so it's checked even where the briefing predates the demo hook */
 const box=document.createElement('div');box.style.width='360px';document.body.appendChild(box);let alive=true;CF.K.qpu.demo(box,c,()=>alive);await new Promise(r=>setTimeout(r,600));const dcv=box.querySelector('canvas'),dsay=/Demo run 1/.test(box.textContent);alive=false;CF._stop();box.remove();
 return 'days '+days+', badge '+badge+', briefing demo hook '+hook+(hook?', 3D in the briefing '+cv+' ('+/Demo run/.test(info)+')':' (not in this build: briefing 3D skipped)')+', demo runs on its own '+(!!dcv&&dsay)+(days!==7||!badge||(hook&&!cv)||!dcv||!dsay?' BAD':'')}));
// the processor's physics: the rule it samples from
console.log('physics:',await p.evaluate(()=>{const P=g=>CF.qpuP(g).map(v=>Math.round(v*1000)/1000).join(' '),S=c=>{const s=CF.qpuStates(c);return s[s.length-1]};const out=[],chk=[];
 const bell=S({g:['H0','CX']}),a0=CF.qpuArrow(bell,0);out.push('Bell '+P({g:['H0','CX']})+' arrow '+Math.hypot(a0[0],a0[2]).toFixed(2)+' ent '+CF.qpuEnt(bell).toFixed(2));chk.push(P({g:['H0','CX']})==='0.5 0 0 0.5'&&Math.hypot(a0[0],a0[2])<1e-9&&Math.abs(CF.qpuEnt(bell)-1)<1e-6);
 out.push('HZH '+P({g:['H0','Z0','H0']}));chk.push(P({g:['H0','Z0','H0']})==='0 0 1 0');
 out.push('H wait H '+P({g:['H0','W','H0'],t:20*Math.LN2}));chk.push(P({g:['H0','W','H0'],t:20*Math.LN2})==='0.75 0 0.25 0');
 const x1=S({g:['X0','W'],t:50*Math.LN2});out.push('T1 half-life P(1) '+(x1[2][2]+x1[3][3]).toFixed(3));chk.push(Math.abs(x1[2][2]+x1[3][3]-0.5)<1e-9);
 const dp=S({g:['H0','W'],t:20}),ad=CF.qpuArrow(dp,0);out.push('coherence after T2 '+ad[0].toFixed(3));chk.push(Math.abs(ad[0]-Math.exp(-1))<1e-9);
 return out.join('; ')+(chk.includes(false)?' BAD':'')}));
// the free-play lab: build a Bell pair, run 200 shots, and they never disagree
console.log('lab:',await p.evaluate(async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms)),c=CF.byId('qm5'),o=CF._st(c);o.vid=o.vid||'2026-01-01';CF.play(c,6,1);await sleep(300);const B=document.querySelector('#cfx .cfcard'),cv=B.querySelector('.cf3d canvas'),r=cv.getBoundingClientRect();
 B.querySelector('[data-q=clear]').click();B.querySelector('[data-g=H0]').click();B.querySelector('[data-g=CX]').click();
 cv.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.left+100,clientY:r.top+200,pointerId:1,bubbles:true}));cv.dispatchEvent(new PointerEvent('pointermove',{clientX:r.left+160,clientY:r.top+220,pointerId:1,bubbles:true}));cv.dispatchEvent(new PointerEvent('pointerup',{pointerId:1,bubbles:true}));
 B.querySelector('.cfqf').click();for(let g=0;g<60&&!/Done\./.test(B.querySelector('.cf3dinfo').textContent);g++)await sleep(250);const info=B.querySelector('.cf3dinfo').textContent,m=info.match(/(\d+) × \|00⟩, (\d+) × \|01⟩, (\d+) × \|10⟩, (\d+) × \|11⟩/);
 const ok=!!m&&+m[2]===0&&+m[3]===0&&(+m[1])+(+m[4])===200&&+m[1]>60&&+m[4]>60,touch=cv.style.touchAction==='none';CF.close();return 'Bell pair counts '+(m?m.slice(1).join('/'):'none')+', never disagree '+ok+', touch dragging '+touch+(ok&&touch?'':' BAD')}));
// play the whole case: every card solved, every prediction comes true, then the finale, the badge and the report
const FITS={qm5:{'0:6':{r:0.8,ph:0},'1:3':{C0:1,T2:20},'3:6':{nC:2,AC:3},'4:3':{m0:0.511},'5:6':{nK:4,P10:130}}};
console.log('full case qm5:',await p.evaluate(async([id,FITS])=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms)),c=CF.byId(id),o=CF._st(c),txt=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent};o.s={};o.d={};o.V={};delete o.closed;o.vid=o.vid||'2026-01-01';
 const M=()=>document.querySelector('#cfx .cfmain'),q=s=>document.querySelector('#cfx .cfcard '+s),qa=s=>[...document.querySelectorAll('#cfx .cfcard '+s)],bad=[];let shots=0,ok=0;
 const T0=new Date(),nx=new Date(T0.getFullYear(),T0.getMonth(),T0.getDate()+1,10),wk=new Date(nx);while(wk.getDay()%6)wk.setDate(wk.getDate()+1);
 for(let di=0;di<7;di++){const fake=di===0?T0:di===6?wk:nx;CF._now(()=>fake);if(!CF.dayOpen(c,di)){bad.push('day '+(di+1)+' locked');break}CF.play(c,di,0);await sleep(120);
  for(let i=0;i<c.days[di].cards.length;i++){const card=c.days[di].cards[i],k=card.k;
   if(k==='think'){const g=txt(card.o.find(x=>x[1])[0]);qa('.cfopt').find(b=>b.textContent===g).click()}
   else if(k==='calc'){const a=typeof card.a==='function'?card.a(o.V):card.a;q('.cfnum input').value=String(+a.toPrecision(5));M().click()}
   else if(k==='choice'){q('.cfopt[data-k="'+card.a+'"]').click();M().click()}
   else if(k==='derive'){const L=card.lines;for(let pp=1;pp<L.length;pp++){for(let g=0;g<20;g++){const lis=qa('.cfder li'),at=lis.findIndex(li=>li.querySelector('.cfdl').textContent===txt(L[pp][0]));if(at===pp)break;lis[at].querySelector('.cfmv button').click()}}
    qa('.cfder li').forEach((li,pp)=>{if(!pp)return;const s=li.querySelector('select');s.value=[...s.options].find(op=>op.textContent===L[pp][1]).value;s.dispatchEvent(new Event('change'))});M().click()}
   else if(k==='explain'){let t=txt(card.model);while(t.split(/\s+/).length<(card.min||60))t+=' '+t;const ta=q('textarea');ta.value=t;ta.dispatchEvent(new Event('input'));M().click()}
   else if(k==='fit'){const F=FITS[id][di+':'+i],ins=qa('.cfsl input');card.par.forEach((pr,j)=>{ins[j].value=F[pr[0]];ins[j].dispatchEvent(new Event('input'))});M().click()}
   else if(k==='draw'){const cv=q('.cfpad canvas'),r=cv.getBoundingClientRect(),st=pts=>{const ev=(t,pt)=>cv.dispatchEvent(new PointerEvent(t,{clientX:r.left+pt[0]*r.width,clientY:r.top+pt[1]*r.height,pointerId:1,bubbles:true}));ev('pointerdown',pts[0]);pts.slice(1).forEach(pt=>ev('pointermove',pt));ev('pointerup',pts[pts.length-1])},a=[];for(let j=0;j<=20;j++)a.push([0.1+j*0.03,0.8-j*0.03]);st(a);st([[0.1,0.9],[0.9,0.9]]);M().click()}
   else if(k==='qpu'&&card.shot){shots++;qa('.cfopt')[card.shot.a].click();q('.cffire').click();for(let g=0;g<100&&M().disabled;g++)await sleep(250);if(/Prediction confirmed/.test(document.querySelector('#cfx .cffb').textContent))ok++}
   await sleep(40);const rec=o.s['d'+di+'c'+i];if(!rec||!rec.ok){bad.push('day '+(di+1)+' card '+(i+1)+' ('+k+')');break}M().click();await sleep(120)}}
 await sleep(200);const F=document.querySelector('#cfx .cffin'),stamp=!!F&&!!F.querySelector('.cffstamp'),won=!!(F&&F.querySelector('.cfbadge.won')),name=!!F&&/Frontier Physicist/.test(F.textContent);if(F){F.querySelector('.cfskip').click();await sleep(100);F.querySelector('.cffrep').click();await sleep(200)}
 const rep=document.querySelector('#cfx .cfrstats'),sk=document.querySelectorAll('#cfx .cfgal img').length,fin=Object.keys(o.d).length===7,closed=!!o.closed,nb=Object.keys(o.V).length;CF._now(null);CF.close();
 return c.days.reduce((n,d)=>n+d.cards.length,0)+' cards, days solved '+Object.keys(o.d).length+'/7, notebook results '+nb+', 3D predictions confirmed '+ok+'/'+shots+', finale '+stamp+', badge won '+won+' ('+name+'), report shown '+!!rep+' with '+sk+' sketches'+(bad.length?' stuck at '+bad.join(', ')+' BAD':'')+(!fin||ok!==shots||shots<6||!rep||!stamp||!won||!name||!closed?' BAD':'')},['qm5',FITS]));
console.log('errs',errs);await b.close()})();
