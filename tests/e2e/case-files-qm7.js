// Case file QM-07 (Quantum Level 7, the last case): the mission card, a clue, the briefing with the live Bell test demo, the video, the 3D CHSH lab, and a full play-through to the finale, badge and report.
const {chromium}=require('playwright');const SP=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.goto('file://'+SP+'/smart_copy.html');await p.waitForTimeout(2500);
for(let k=0;k<4;k++){await p.evaluate(()=>{const m=document.querySelector('#modal.open');if(m){const bs=m.querySelectorAll('button');if(bs.length)bs[bs.length-1].click()}});await p.waitForTimeout(150)}
await p.evaluate(()=>document.querySelectorAll('.plban').forEach(x=>x.remove()));
// the Learn page shows the case as the Level 7 mission: 7 days, one clue per lesson, badge locked, locked before the test
console.log('learn card:',await p.evaluate(async()=>{const t=__T();t.S.mode='qm';t.S.lvl=Object.assign({},t.S.lvl,{qm:7});t.showPage('learn');await new Promise(r=>setTimeout(r,300));const cd=document.querySelector('.cflearn');if(!cd)return 'no card BAD';
 const c=CF.byId('qm7'),n=t.UNITS.filter(u=>u.track==='qm'&&u.level===7).reduce((s,u)=>s+u.lessons.length,0),ev=cd.querySelectorAll('.cfev').length,lockB=!!cd.querySelector('.cfbadge.lock'),title=/Not Locally Real/.test(cd.textContent),locked=!CF.testDone(c)&&!/Open the case|Watch the video/.test(cd.querySelector('.cfgo').textContent);
 return c.days.length+' days, '+c.days.reduce((s,d)=>s+d.cards.length,0)+' cards, about '+c.days.reduce((s,d)=>s+d.mins,0)+' min, lessons '+n+', clues '+ev+' (case has '+c.clues.length+'), title shown '+title+', badge locked '+lockB+', locked before the test '+locked+(c.days.length!==7||ev!==n||c.clues.length!==n||!lockB||!title||!locked?' BAD':'')}));
// finishing the first Level 7 lesson decrypts clue 1
console.log('clue:',await p.evaluate(async()=>{const t=__T(),id='qm7-1-1',ui=t.UNITS.findIndex(u=>u.lessons[0].id===id),was=t.S.done[id];delete t.S.done[id];t.startLesson(ui,0);await new Promise(r=>setTimeout(r,400));t.finish();await new Promise(r=>setTimeout(r,500));
 const e=document.querySelector('#pBody .cfevd'),ok=!!e&&/Clue 1 of 12/.test(e.textContent)&&/source atoms glow/i.test(e.textContent);try{t.showPage('learn')}catch(_){}if(!was)delete t.S.done[id];return 'clue shown after the lesson '+ok+(ok?'':' BAD')}));
// the briefing: the week, the badge, and the Day 7 Bell test running its own demo
console.log('peek:',await p.evaluate(async()=>{const c=CF.byId('qm7'),hook=/\.demo/.test(String(GOAL.peek));GOAL.peek(c);await new Promise(r=>setTimeout(r,700));const B=document.querySelector('#cfx .cfbody'),days=B.querySelectorAll('.cfgdays > div').length,badge=!!B.querySelector('.cfbadge'),cv=!!B.querySelector('.cfpk3d canvas'),cap=(B.querySelector('.cfpk3d .cf3dinfo')||{}).textContent||'';CF.close();
 /* the demo itself, run directly (works whether or not this build's briefing knows about .demo) */
 const box=document.createElement('div');box.style.width='360px';document.body.appendChild(box);let live=true;CF.K.chsh.demo(box,c,()=>live);await new Promise(r=>setTimeout(r,2600));const dcv=box.querySelector('canvas'),dw=dcv?dcv.width:0,dcap=(box.querySelector('.cf3dinfo')||{}).textContent;live=false;CF._stop();box.remove();
 const ok=days===7&&badge&&(hook?cv&&/Demo run 1/.test(cap):true)&&dw>0&&/Demo run/.test(dcap);
 return 'days '+days+', badge '+badge+', briefing hook '+hook+(hook?', 3D '+cv+', demo caption '+/Demo run 1/.test(cap):' (NOTE: this build\'s briefing has no .demo hook)')+', demo runs directly '+(dw>0&&/Demo run/.test(dcap))+(ok?'':' BAD')}));
// the video is the Veritasium path-integral video, and needs a reflection first
console.log('video:',await p.evaluate(async()=>{const c=CF.byId('qm7'),o0=CF._st(c);delete o0.vid;o0.vr=[];CF.video(c);await new Promise(r=>setTimeout(r,200));const B=document.querySelector('#cfx .cfbody'),fr=B.querySelector('iframe'),yt=fr&&/youtube-nocookie\.com\/embed\/qJZ1Ez28C-A/.test(fr.src);B.querySelector('.cfvgo').click();const blocked=!CF._st(c).vid;
 B.querySelectorAll('[data-r]').forEach(a=>a.value='only the paths near the classical one add up');B.querySelector('.cfvgo').click();await new Promise(r=>setTimeout(r,200));const hub=!!document.querySelector('#cfx .cfday');CF.close();
 return 'embed '+yt+', blocked without answers '+blocked+', hub opens '+hub+(!yt||!blocked||!hub?' BAD':'')}));
// the 3D lab: fire pairs, check the counts follow −cos θ, then a CHSH run beats 2
console.log('lab:',await p.evaluate(async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms)),c=CF.byId('qm7'),o=CF._st(c);o.vid=o.vid||'2026-01-01';CF._now(()=>new Date(2026,11,12,10));const keep=JSON.stringify(o.d);o.d={0:'2026-12-02',1:'2026-12-03',2:'2026-12-04',3:'2026-12-05',4:'2026-12-06',5:'2026-12-07'};
 CF.play(c,6,1);await sleep(300);const card=document.querySelector('#cfx .cfcard'),cv=card.querySelector('.cf3d canvas'),touch=cv&&cv.style.touchAction==='none',ins=card.querySelectorAll('.cfchsl input');
 const set=(i,v)=>{ins[i].value=v;ins[i].dispatchEvent(new Event('input'))};set(0,0);set(2,60);card.querySelector('.cfchf').click();for(let g=0;g<40;g++){await sleep(200);if(/Done\./.test(card.querySelector('.cf3dinfo').textContent))break}
 const info=card.querySelector('.cf3dinfo').textContent,m=info.match(/(\d+) of (\d+) pairs came out the same/),fr=m?(+m[1])/(+m[2]):-1;
 set(0,0);set(1,90);set(2,45);set(3,135);card.querySelector('.cf3dinfo').textContent='';card.querySelector('.cfchc').click();for(let g=0;g<80;g++){await sleep(250);if(/CHSH done/.test(card.querySelector('.cf3dinfo').textContent))break}
 const i2=card.querySelector('.cf3dinfo').textContent,mS=i2.match(/\|S\| = ([\d.]+)/),S=mS?+mS[1]:0,tab=card.querySelectorAll('.cfcht td').length;
 const sel=card.querySelector('.cfchsrc select');sel.value='h';sel.dispatchEvent(new Event('change'));card.querySelector('.cf3dinfo').textContent='';card.querySelector('.cfchc').click();for(let g=0;g<80;g++){await sleep(250);if(/CHSH done/.test(card.querySelector('.cf3dinfo').textContent))break}
 const i3=card.querySelector('.cf3dinfo').textContent,mH=i3.match(/\|S\| = ([\d.]+)/),SH=mH?+mH[1]:9;
 CF.close();o.d=JSON.parse(keep);CF._now(null);const ok=touch&&Math.abs(fr-0.25)<0.04&&S>2.7&&S<2.95&&tab===12&&SH<=2.05;
 return 'touch-ready '+touch+', P(same) at 60° '+fr.toFixed(3)+' (expect 0.25), entangled |S| '+S+', table cells '+tab+', hidden-instruction |S| '+SH+(ok?'':' BAD')}));
// play the whole case: every card solved, all six live predictions confirmed, then the finale, badge and report
const FITS={'0:4':{N0:1000,tau:26.2},'1:9':{E0:6.67,G:0.15},'5:4':{m:139.6},'6:13':{V:0.92,d:4}};
console.log('full case qm7:',await p.evaluate(async FITS=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms)),c=CF.byId('qm7'),o=CF._st(c),txt=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent};o.s={};o.d={};o.V={};delete o.closed;o.vid=o.vid||'2026-01-01';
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
   else if(k==='fit'){const F=FITS[di+':'+i];if(!F){bad.push('no FITS entry for '+di+':'+i);break}const ins=qa('.cfsl input');card.par.forEach((pr,j)=>{ins[j].value=F[pr[0]];ins[j].dispatchEvent(new Event('input'))});M().click()}
   else if(k==='draw'){const cv=q('.cfpad canvas'),r=cv.getBoundingClientRect(),st=pts=>{const ev=(t,pt)=>cv.dispatchEvent(new PointerEvent(t,{clientX:r.left+pt[0]*r.width,clientY:r.top+pt[1]*r.height,pointerId:1,bubbles:true}));ev('pointerdown',pts[0]);pts.slice(1).forEach(pt=>ev('pointermove',pt));ev('pointerup',pts[pts.length-1])},a=[];for(let j=0;j<=20;j++)a.push([0.1+j*0.03,0.8-j*0.03]);st(a);st([[0.1,0.9],[0.9,0.9]]);M().click()}
   else if(k==='chsh'&&card.shot){shots++;qa('.cfopt')[card.shot.a].click();q('.cffire').click();for(let g=0;g<120&&M().disabled;g++)await sleep(250);if(/Prediction confirmed/.test(document.querySelector('#cfx .cffb').textContent))ok++;
    const inf=q('.cf3dinfo').textContent;if(card.shot.cfg.chsh){const mS=inf.match(/\|S\| = ([\d.]+)/),S=mS?+mS[1]:-1,want=Math.abs(CF.chshS(card.shot.cfg.src,card.shot.cfg.vis,card.shot.cfg.chsh));if(Math.abs(S-want)>0.12)bad.push('shot '+shots+' |S| '+S+' vs '+want.toFixed(2))}}
   await sleep(40);const rec=o.s['d'+di+'c'+i];if(!rec||!rec.ok){bad.push('day '+(di+1)+' card '+(i+1)+' ('+k+')');break}M().click();await sleep(120)}
  if(bad.length)break}
 await sleep(200);const F=document.querySelector('#cfx .cffin'),stamp=!!F&&!!F.querySelector('.cffstamp'),won=!!(F&&F.querySelector('.cfbadge.won')),dr=!!(F&&/Dr\. Quantum/.test(F.textContent));if(F){F.querySelector('.cfskip').click();await sleep(100);F.querySelector('.cffrep').click();await sleep(200)}
 const rep=document.querySelector('#cfx .cfrstats'),fin=Object.keys(o.d).length===7,closed=!!o.closed,nb=Object.keys(o.V).length;CF._now(null);CF.close();
 return c.days.reduce((n,d)=>n+d.cards.length,0)+' cards, days solved '+Object.keys(o.d).length+'/7, notebook results '+nb+', live predictions confirmed '+ok+'/'+shots+', finale '+stamp+', badge won '+won+' (Dr. Quantum '+dr+'), report shown '+!!rep+(bad.length?' stuck at '+bad.join(', ')+' BAD':'')+(!fin||ok!==shots||shots!==5||!rep||!stamp||!won||!dr||!closed?' BAD':'')},FITS));
console.log('errs',errs);await b.close()})();
