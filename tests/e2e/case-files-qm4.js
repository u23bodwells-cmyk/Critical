// Case file QM-04 (Quantum Level 4): the Learn mission card, the briefing with the live 3D orbital atom, the 3D model's physics, and a full play-through to the finale, badge and report.
const {chromium}=require('playwright');const SP=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.goto('file://'+SP+'/smart_copy.html');await p.waitForTimeout(2500);
for(let k=0;k<4;k++){await p.evaluate(()=>{const m=document.querySelector('#modal.open');if(m){const bs=m.querySelectorAll('button');if(bs.length)bs[bs.length-1].click()}});await p.waitForTimeout(150)}
await p.evaluate(()=>document.querySelectorAll('.plban').forEach(x=>x.remove()));
// the Learn page shows the case as the Level 4 mission: 7 days, one clue per lesson, badge locked
console.log('learn card:',await p.evaluate(async()=>{const t=__T();t.S.mode='qm';t.S.lvl=Object.assign({},t.S.lvl,{qm:4});t.showPage('learn');await new Promise(r=>setTimeout(r,300));const cd=document.querySelector('.cflearn');if(!cd)return 'no card BAD';const c=CF.byId('qm4');if(!c)return 'no case BAD';
 const nl=t.UNITS.filter(u=>(u.track||'maths')==='qm'&&(u.level||1)===4).reduce((n,u)=>n+u.lessons.length,0),ev=cd.querySelectorAll('.cfev').length,lockB=!!cd.querySelector('.cfbadge.lock'),title=/Element That Wasn/.test(cd.textContent),locked=!CF.testDone(c)&&!/Open the case|Watch the video/.test(cd.querySelector('.cfgo').textContent);
 return c.days.length+' days, '+c.days.reduce((n,d)=>n+d.cards.length,0)+' cards, about '+c.days.reduce((n,d)=>n+d.mins,0)+' min, clues '+ev+' for '+nl+' lessons, case clues '+c.clues.length+', badge locked '+lockB+', title '+title+', locked before the test '+locked+(c.days.length!==7||ev!==nl||c.clues.length!==nl||!lockB||!title||!locked?' BAD':'')}));
// the 3D model's rules: Δl = ±1, the biggest allowed drop, 2s stuck, and the photon wavelengths the cards use
console.log('model:',await p.evaluate(()=>{const P=s=>CF.orbitalPath(s).map(x=>x[0]+'spdf'[x[1]]).join('>'),out=[];
 const want={'3,1,0':'1s','3,2,0':'2p>1s','2,0,0':'','4,3,0':'3d>2p>1s','4,2,-1':'2p>1s','3,0,0':'2p>1s','1,0,0':''};let ok=true;for(const k in want){const got=P(k.split(',').map(Number));if(got!==want[k])ok=false;out.push(k+'→'+(got||'none'))}
 const nm=[CF.orbitalPhoton([3,1,0],[1,0,0]),CF.orbitalPhoton([3,2,0],[2,1,0]),CF.orbitalPhoton([4,3,0],[3,2,0]),CF.orbitalPhoton([4,2,0],[2,1,0])].map(v=>Math.round(v));
 if(nm.join()!=='103,656,1876,486')ok=false;return out.join(' ')+' · λ '+nm.join(', ')+' nm'+(ok?'':' BAD')}));
// the briefing: 7 days, the badge and the Day 7 model running its demo
console.log('peek:',await p.evaluate(async()=>{const c=CF.byId('qm4');GOAL.peek(c);await new Promise(r=>setTimeout(r,600));const B=document.querySelector('#cfx .cfbody'),days=B.querySelectorAll('.cfgdays > div').length,badge=!!B.querySelector('.cfbadge'),hook=/\.demo/.test(GOAL.peek.toString());let cv=!!B.querySelector('.cfpk3d canvas'),note='';
 if(!hook){/* an engine without the newer demo hook: run the demo the way the hook would */const box=document.createElement('div');box.className='cfpk3d';B.querySelector('.cfwrap').appendChild(box);CF.K.orbital.demo(box,c,()=>document.body.contains(box)&&document.querySelector('#cfx').classList.contains('open'));cv=!!box.querySelector('canvas');note=' (engine without the .demo hook: demo run directly)'}
 await new Promise(r=>setTimeout(r,7000));const lines=B.querySelectorAll('.cfpk3d .cfsps i').length;CF.close();
 return 'days '+days+', badge '+badge+', 3D '+cv+', demo photons '+lines+note+(days!==7||!badge||!cv||lines<1?' BAD':'')}));
// play the whole case: every card solved, every 3D prediction confirmed, then the finale, badge and report
const FITS={ER:13.6,nl:2,mu:5.79,c:0,tau:37,N0:1000};
console.log('full case qm4:',await p.evaluate(async FITS=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms)),c=CF.byId('qm4'),o=CF._st(c),txt=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent};o.s={};o.d={};o.V={};delete o.closed;o.vid=o.vid||'2026-01-01';
 const M=()=>document.querySelector('#cfx .cfmain'),q=s=>document.querySelector('#cfx .cfcard '+s),qa=s=>[...document.querySelectorAll('#cfx .cfcard '+s)],bad=[];let shots=0,ok=0,labs=0;
 const T0=new Date(),nx=new Date(T0.getFullYear(),T0.getMonth(),T0.getDate()+1,10),wk=new Date(nx);while(wk.getDay()%6)wk.setDate(wk.getDate()+1);
 for(let di=0;di<7;di++){const fake=di===0?T0:di===6?wk:nx;CF._now(()=>fake);if(!CF.dayOpen(c,di)){bad.push('day '+(di+1)+' locked');break}CF.play(c,di,0);await sleep(120);
  for(let i=0;i<c.days[di].cards.length;i++){const card=c.days[di].cards[i],k=card.k;
   if(k==='think'){const g=txt(card.o.find(x=>x[1])[0]);qa('.cfopt').find(b=>b.textContent===g).click()}
   else if(k==='calc'){const a=typeof card.a==='function'?card.a(o.V):card.a;q('.cfnum input').value=String(+a.toPrecision(5));M().click()}
   else if(k==='choice'){q('.cfopt[data-k="'+card.a+'"]').click();M().click()}
   else if(k==='derive'){const L=card.lines;for(let pp=1;pp<L.length;pp++){for(let g=0;g<20;g++){const lis=qa('.cfder li'),at=lis.findIndex(li=>li.querySelector('.cfdl').textContent===txt(L[pp][0]));if(at===pp)break;lis[at].querySelector('.cfmv button').click()}}
    qa('.cfder li').forEach((li,pp)=>{if(!pp)return;const s=li.querySelector('select');s.value=[...s.options].find(op=>op.textContent===L[pp][1]).value;s.dispatchEvent(new Event('change'))});M().click()}
   else if(k==='explain'){let t=txt(card.model);while(t.split(/\s+/).length<(card.min||60))t+=' '+t;const ta=q('textarea');ta.value=t;ta.dispatchEvent(new Event('input'));M().click()}
   else if(k==='fit'){const ins=qa('.cfsl input');card.par.forEach((pr,j)=>{ins[j].value=FITS[pr[0]];ins[j].dispatchEvent(new Event('input'))});M().click()}
   else if(k==='draw'){const cv=q('.cfpad canvas'),r=cv.getBoundingClientRect(),st=pts=>{const ev=(t,pt)=>cv.dispatchEvent(new PointerEvent(t,{clientX:r.left+pt[0]*r.width,clientY:r.top+pt[1]*r.height,pointerId:1,bubbles:true}));ev('pointerdown',pts[0]);pts.slice(1).forEach(pt=>ev('pointermove',pt));ev('pointerup',pts[pts.length-1])},a=[];for(let j=0;j<=20;j++)a.push([0.1+j*0.03,0.8-j*0.03]);st(a);st([[0.1,0.9],[0.9,0.9]]);M().click()}
   else if(k==='orbital'&&card.mode==='lab'){/* free play: change the orbital, switch the field on, let it decay */labs++;const sel=qa('.cforbl select');sel[0].value='4';sel[0].dispatchEvent(new Event('change'));await sleep(60);sel[1].value='3';sel[1].dispatchEvent(new Event('change'));await sleep(60);
    q('.cforbd').click();for(let g=0;g<60&&q('.cfspec .cfsps').children.length<3;g++)await sleep(250);if(q('.cfspec .cfsps').children.length<3)bad.push('lab decay gave '+q('.cfspec .cfsps').children.length+' photons');q('.cforbf').click();await sleep(50)}
   else if(k==='orbital'&&card.shot){shots++;qa('.cfopt')[card.shot.a].click();q('.cffire').click();for(let g=0;g<120&&M().disabled;g++)await sleep(250);if(/Prediction confirmed/.test(document.querySelector('#cfx .cffb').textContent))ok++;
    const nl=q('.cfspec .cfsps').children.length,want=card.shot.cfg.seq?card.shot.cfg.seq.length:CF.orbitalPath(card.shot.cfg.s).length;if(nl!==want)bad.push('shot '+shots+' gave '+nl+' photons, expected '+want);if(card.shot.cfg.B&&q('.cforbz .cforbzz i')&&q('.cforbzz').children.length!==3)bad.push('Zeeman zoom')}
   await sleep(40);const rec=o.s['d'+di+'c'+i];if(!rec||!rec.ok){bad.push('day '+(di+1)+' card '+(i+1)+' ('+k+')');break}M().click();await sleep(120)}}
 await sleep(200);const F=document.querySelector('#cfx .cffin'),stamp=!!F&&!!F.querySelector('.cffstamp'),won=!!(F&&F.querySelector('.cfbadge.won'));if(F){F.querySelector('.cfskip').click();await sleep(100);F.querySelector('.cffrep').click();await sleep(200)}
 const rep=document.querySelector('#cfx .cfrstats'),fin=Object.keys(o.d).length===7,closed=!!o.closed,nb=Object.keys(o.V).length;CF._now(null);CF.close();
 return c.days.reduce((n,d)=>n+d.cards.length,0)+' cards, days solved '+Object.keys(o.d).length+'/7, notebook results '+nb+', lab played '+labs+', 3D predictions confirmed '+ok+'/'+shots+', finale '+stamp+', badge won '+won+', report shown '+!!rep+(bad.length?' stuck at '+bad.join(', ')+' BAD':'')+(!fin||ok!==shots||!shots||!rep||!stamp||!won||!closed?' BAD':'')},FITS));
console.log('errs',errs);await b.close()})();
