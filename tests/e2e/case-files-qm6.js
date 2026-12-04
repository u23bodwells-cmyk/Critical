// Case file QM-06 (Quantum Level 6): the mission card, a clue, the sneak peek with the live 3D wave-packet model, then the whole week played through to the finale and the report.
const {chromium}=require('playwright');const SP=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.goto('file://'+SP+'/smart_copy.html');await p.waitForTimeout(2500);
for(let k=0;k<4;k++){await p.evaluate(()=>{const m=document.querySelector('#modal.open');if(m){const bs=m.querySelectorAll('button');if(bs.length)bs[bs.length-1].click()}});await p.waitForTimeout(150)}
await p.evaluate(()=>document.querySelectorAll('.plban').forEach(x=>x.remove()));
// the Learn page shows the case as the Level 6 goal: 7 days, one clue per lesson, the badge still locked
console.log('learn card:',await p.evaluate(async()=>{const t=__T();t.S.mode='qm';t.S.lvl=Object.assign({},t.S.lvl,{qm:6});t.showPage('learn');await new Promise(r=>setTimeout(r,300));const cd=document.querySelector('.cflearn');if(!cd)return 'no card BAD';const c=CF.byId('qm6');if(!c)return 'no case BAD';
 const nL=t.UNITS.filter(u=>u.lessons.some(l=>/^qm6-/.test(l.id))).reduce((n,u)=>n+u.lessons.filter(l=>/^qm6-/.test(l.id)).length,0),ev=cd.querySelectorAll('.cfev').length,lockB=!!cd.querySelector('.cfbadge.lock'),title=/Missing Pages/.test(cd.textContent);
 return c.days.length+' days, '+c.days.reduce((n,d)=>n+d.cards.length,0)+' cards, about '+c.days.reduce((n,d)=>n+d.mins,0)+' min, lessons '+nL+', clues '+ev+' ('+c.clues.length+' written), badge locked '+lockB+', title shown '+title+(c.days.length!==7||ev!==nL||c.clues.length!==nL||nL!==12||!lockB||!title?' BAD':'')}));
// finishing the first Level 6 lesson decrypts clue 1
console.log('clue:',await p.evaluate(async()=>{const t=__T(),ui=t.UNITS.findIndex(u=>u.lessons[0].id==='qm6-1-1'),id='qm6-1-1',was=t.S.done[id];if(ui<0)return 'no lesson BAD';delete t.S.done[id];t.startLesson(ui,0);await new Promise(r=>setTimeout(r,400));t.finish();await new Promise(r=>setTimeout(r,500));const e=document.querySelector('#pBody .cfevd'),ok=!!e&&/Clue 1 of 12/.test(e.textContent)&&/split the notebook/i.test(e.textContent);
 try{t.showPage('learn')}catch(_){}if(!was)delete t.S.done[id];return 'clue shown after the lesson '+ok+(ok?'':' BAD')}));
// the sneak peek: the briefing with the Day 7 3D model running its demo, the week and the badge
console.log('peek:',await p.evaluate(async()=>{const c=CF.byId('qm6');GOAL.peek(c);await new Promise(r=>setTimeout(r,900));const B=document.querySelector('#cfx .cfbody'),days=B.querySelectorAll('.cfgdays > div').length,cv=B.querySelector('.cfpk3d canvas'),badge=!!B.querySelector('.cfbadge'),demo=/Demo run/.test(B.textContent);let ink=false;
 if(cv){const x=cv.getContext('2d'),d=x.getImageData(0,0,cv.width,cv.height).data;for(let i=3;i<d.length;i+=40)if(d[i]>0){ink=true;break}}CF.close();
 return 'days '+days+', 3D '+!!cv+', drawn '+ink+', demo running '+demo+', badge '+badge+(days!==7||!cv||!ink||!demo||!badge?' BAD':'')}));
// the video is the 3Blue1Brown one and asks for a reflection first
console.log('video:',await p.evaluate(async()=>{const c=CF.byId('qm6'),o0=CF._st(c);delete o0.vid;o0.vr=[];CF.video(c);await new Promise(r=>setTimeout(r,200));const B=document.querySelector('#cfx .cfbody'),fr=B.querySelector('iframe'),yt=!!fr&&/embed\/MBnnXbOM5S4/.test(fr.src);B.querySelector('.cfvgo').click();const blocked=!CF._st(c).vid;
 B.querySelectorAll('[data-r]').forEach(a=>a.value='a short packet needs many different wavenumbers to cancel everywhere else');B.querySelector('.cfvgo').click();await new Promise(r=>setTimeout(r,200));const hub=!!document.querySelector('#cfx .cfday');CF.close();
 return 'embed '+yt+', blocked without answers '+blocked+', hub opens '+hub+(!yt||!blocked||!hub?' BAD':'')}));
// play the whole case: every card solved, every 3D prediction comes true, then the finale and the report
const FITS={'0:4':{E1:0.376,p:2},'2:8':{V0:6,a:0.25},'3:8':{A:140.5,B:-54.4},'4:4':{p0:5.4,dp:1.06},'5:5':{nu:3,l:2}};
console.log('full case qm6:',await p.evaluate(async(FITS)=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms)),c=CF.byId('qm6'),o=CF._st(c),txt=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent};o.s={};o.d={};o.V={};delete o.closed;o.vid=o.vid||'2026-01-01';
 const M=()=>document.querySelector('#cfx .cfmain'),q=s=>document.querySelector('#cfx .cfcard '+s),qa=s=>[...document.querySelectorAll('#cfx .cfcard '+s)],bad=[];let shots=0,ok=0,lab=false;
 const T0=new Date(),nx=new Date(T0.getFullYear(),T0.getMonth(),T0.getDate()+1,10),wk=new Date(nx);while(wk.getDay()%6)wk.setDate(wk.getDate()+1);
 for(let di=0;di<7;di++){const fake=di===0?T0:di===6?wk:nx;CF._now(()=>fake);if(!CF.dayOpen(c,di)){bad.push('day '+(di+1)+' locked');break}CF.play(c,di,0);await sleep(120);
  for(let i=0;i<c.days[di].cards.length;i++){const card=c.days[di].cards[i],k=card.k;
   if(k==='think'){const g=txt(card.o.find(x=>x[1])[0]);qa('.cfopt').find(b=>b.textContent===g).click()}
   else if(k==='calc'){const a=typeof card.a==='function'?card.a(o.V):card.a;q('.cfnum input').value=String(+a.toPrecision(5));M().click()}
   else if(k==='choice'){q('.cfopt[data-k="'+card.a+'"]').click();M().click()}
   else if(k==='derive'){const L=card.lines;for(let pp=1;pp<L.length;pp++){for(let g=0;g<20;g++){const lis=qa('.cfder li'),at=lis.findIndex(li=>li.querySelector('.cfdl').textContent===txt(L[pp][0]));if(at===pp)break;lis[at].querySelector('.cfmv button').click()}}
    qa('.cfder li').forEach((li,pp)=>{if(!pp)return;const s=li.querySelector('select');s.value=[...s.options].find(op=>op.textContent===L[pp][1]).value;s.dispatchEvent(new Event('change'))});M().click()}
   else if(k==='explain'){let t=txt(card.model);while(t.split(/\s+/).length<(card.min||60))t+=' '+t;const ta=q('textarea');ta.value=t;ta.dispatchEvent(new Event('input'));M().click()}
   else if(k==='fit'){const F=FITS[di+':'+i],ins=qa('.cfsl input');if(!F){bad.push('no FITS for '+di+':'+i);break}card.par.forEach((pr,j)=>{ins[j].value=F[pr[0]];ins[j].dispatchEvent(new Event('input'))});M().click()}
   else if(k==='draw'){const cv=q('.cfpad canvas'),r=cv.getBoundingClientRect(),st=pts=>{const ev=(t,pt)=>cv.dispatchEvent(new PointerEvent(t,{clientX:r.left+pt[0]*r.width,clientY:r.top+pt[1]*r.height,pointerId:1,bubbles:true}));ev('pointerdown',pts[0]);pts.slice(1).forEach(pt=>ev('pointermove',pt));ev('pointerup',pts[pts.length-1])},a=[];for(let j=0;j<=20;j++)a.push([0.1+j*0.03,0.8-j*0.03]);st(a);st([[0.1,0.9],[0.9,0.9]]);M().click()}
   else if(k==='shoot'){const inp=q('.cfsl input');for(const t of card.targets){inp.value=t;inp.dispatchEvent(new Event('input'));M().click()}}
   else if(k==='scatter'&&card.mode==='lab'){const sel=q('.cfsc select');lab=!!sel&&!!q('.cfscgo')&&!!q('.cf3d canvas');sel.value='step';sel.dispatchEvent(new Event('change'));await sleep(150);lab=lab&&/T = /.test(q('.cfscf').textContent)}
   else if(k==='scatter'&&card.shot){shots++;qa('.cfopt')[card.shot.a].click();q('.cffire').click();for(let g=0;g<80&&M().disabled;g++)await sleep(250);if(/Prediction confirmed/.test(document.querySelector('#cfx .cffb').textContent))ok++}
   await sleep(40);const rec=o.s['d'+di+'c'+i];if(!rec||!rec.ok){bad.push('day '+(di+1)+' card '+(i+1)+' ('+k+')');break}M().click();await sleep(120)}
  if(bad.length)break}
 await sleep(200);const F=document.querySelector('#cfx .cffin'),stamp=!!F&&!!F.querySelector('.cffstamp'),won=!!(F&&F.querySelector('.cfbadge.won'));if(F){F.querySelector('.cfskip').click();await sleep(100);F.querySelector('.cffrep').click();await sleep(200)}
 const rep=document.querySelector('#cfx .cfrstats'),fin=Object.keys(o.d).length===7,closed=!!o.closed,nb=['E1','L','V0','a','A','B','dp','nH','lH','Es'].filter(k=>!o.V[k]);CF._now(null);CF.close();
 return c.days.reduce((n,d)=>n+d.cards.length,0)+' cards, days solved '+Object.keys(o.d).length+'/7, notebook results '+Object.keys(o.V).length+(nb.length?' (missing '+nb.join(',')+')':'')+', lab works '+lab+', 3D predictions confirmed '+ok+'/'+shots+', finale '+stamp+', badge won '+won+', report shown '+!!rep+(bad.length?' stuck at '+bad.join(', ')+' BAD':'')+(!fin||ok!==shots||shots!==6||!lab||nb.length||!rep||!stamp||!won||!closed?' BAD':'')},FITS));
console.log('errs',errs);if(errs.length)console.log('page errors BAD');await b.close()})();
