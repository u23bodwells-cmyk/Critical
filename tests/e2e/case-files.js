// Case files: the Quantum Level 1 video + week-long project (schedule, every card type, marking, the 3D atom, the report).
const {chromium}=require('playwright');const SP=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.goto('file://'+SP+'/smart_copy.html');await p.waitForTimeout(2500);
for(let k=0;k<4;k++){await p.evaluate(()=>{const m=document.querySelector('#modal.open');if(m){const bs=m.querySelectorAll('button');if(bs.length)bs[bs.length-1].click()}});await p.waitForTimeout(150)}
await p.evaluate(()=>document.querySelectorAll('.plban').forEach(x=>x.remove()));
// the Learn page shows the project as the level goal, locked until the level test is passed
console.log('learn card:',await p.evaluate(async()=>{const t=__T();t.S.mode='qm';t.S.lvl=Object.assign({},t.S.lvl,{qm:1});t.showPage('learn');await new Promise(r=>setTimeout(r,300));const cd=document.querySelector('.cflearn');if(!cd)return 'no card BAD';const c=CF.byId('qm1'),locked=!CF.testDone(c)&&/Unlocks after/.test(cd.querySelector('.cfgo').textContent);
 return c.days.length+' days, '+c.days.reduce((n,d)=>n+d.cards.length,0)+' cards, about '+c.days.reduce((n,d)=>n+d.mins,0)+' min, locked before the test '+locked+(c.days.length!==7||!locked?' BAD':'')}));
// the video asks for a short reflection before the project opens
console.log('video:',await p.evaluate(async()=>{const c=CF.byId('qm1'),o0=CF._st(c);delete o0.vid;o0.vr=[];CF.video(c);await new Promise(r=>setTimeout(r,200));const B=document.querySelector('#cfx .cfbody'),fr=B.querySelector('iframe'),yt=fr&&/youtube-nocookie\.com\/embed\/Iuv6hY6zsd0/.test(fr.src);B.querySelector('.cfvgo').click();const blocked=!CF._st(c).vid;
 B.querySelectorAll('[data-r]').forEach(a=>a.value='the two waves cancel where they meet out of step');B.querySelector('.cfvgo').click();await new Promise(r=>setTimeout(r,200));const hub=!!document.querySelector('#cfx .cfday');
 return 'Veritasium embed '+yt+', blocked without answers '+blocked+', hub opens '+hub+(!yt||!blocked||!hub?' BAD':'')}));
// one day a day, and the final day waits for a weekend
console.log('schedule:',await p.evaluate(()=>{const c=CF.byId('qm1'),o=CF._st(c),keep=JSON.stringify(o.d),out=[];
 CF._now(()=>new Date(2026,11,2,9));o.d={};let s=CF.schedule(c);out.push(s[0].open&&!s[1].open&&CF.lockWhy(c,1)==='Finish Day 1 first');
 o.d={0:'2026-12-02',1:'2026-12-03',2:'2026-12-04',3:'2026-12-05',4:'2026-12-06',5:'2026-12-07'};CF._now(()=>new Date(2026,11,8,9));s=CF.schedule(c);const wk=s[6].on.getDay();out.push(!s[6].open&&(wk===0||wk===6)&&/weekend/.test(CF.lockWhy(c,6)));
 CF._now(()=>new Date(2026,11,12,9));out.push(CF.dayOpen(c,6));
 o.d={0:'2026-12-02'};CF._now(()=>new Date(2026,11,2,20));out.push(!CF.dayOpen(c,1)&&/Opens/.test(CF.lockWhy(c,1)));
 o.d=JSON.parse(keep);CF._now(null);return 'day 2 waits for day 1 '+out[0]+', day 7 on a weekend '+out[1]+', open on Saturday '+out[2]+', next day opens tomorrow '+out[3]+(out.includes(false)?' BAD':'')}));
// marking: explanations need the key ideas, sketches always get a kind verdict and the expert version
console.log('marking:',await p.evaluate(async()=>{const c=CF.byId('qm1'),o=CF._st(c);CF._now(()=>new Date(2026,11,2,9));o.d={};o.s={};CF.play(c,0,9);await new Promise(r=>setTimeout(r,150));const ta=document.querySelector('#cfx textarea'),M=document.querySelector('#cfx .cfmain');
 ta.value='light is just very bright here and it hits the plate and nothing happens because it is red and red light is not very good at all for this kind of thing so nothing comes out of the plate ever at all. '.repeat(2);ta.dispatchEvent(new Event('input'));M.click();const weak=!o.s.d0c9.ok&&/key ideas needed/.test(document.querySelector('#cfx .cffb').textContent);
 ta.value='Light comes in photons with E = hf. One photon is absorbed by one electron, so below the threshold frequency no electrons escape, because hf is less than the work function. Brighter light only means more photons, so a bigger current, but the same maximum kinetic energy. A wave would build up energy over time, which never happens, so the wave model fails completely here. '.repeat(2);ta.dispatchEvent(new Event('input'));M.click();const strong=!!o.s.d0c9.ok&&!!document.querySelector('#cfx .cfmodel');
 CF.play(c,0,2);await new Promise(r=>setTimeout(r,200));const cv=document.querySelector('#cfx .cfpad canvas'),r=cv.getBoundingClientRect();const st=pts=>{const ev=(t,q)=>cv.dispatchEvent(new PointerEvent(t,{clientX:r.left+q[0]*r.width,clientY:r.top+q[1]*r.height,pointerId:1,bubbles:true}));ev('pointerdown',pts[0]);pts.slice(1).forEach(q=>ev('pointermove',q));ev('pointerup',pts[pts.length-1])};
 const sq=[];for(let i=0;i<30;i++)sq.push([0.5+0.2*Math.cos(i/4.6),0.5+0.2*Math.sin(i/4.6)]);st(sq);st([[0.2,0.2],[0.25,0.3]]);document.querySelector('#cfx .cfmain').click();const v=document.querySelector('#cfx .cfdv'),kind=!!v&&(v.querySelector('.cfstars').textContent.match(/★/g)||[]).length>=4&&!!document.querySelector('#cfx .cfmsvg svg'),further=!!v&&/further/.test(v.textContent);
 CF._now(null);return 'weak explanation sent back '+weak+', strong one passes '+strong+', off-target sketch still praised with the expert version '+kind+', told what to add '+further+(!weak||!strong||!kind||!further?' BAD':'')}));
// play each whole case: every card can be solved, the 3D predictions come true, then the report
const FITS={qm1:{'0:3':{h:6.63,phi:2.14},'2:4':{r:33,n:-0.5},'3:6':{k:2,A:13.6}},qm2:{'0:2':{n:2,A:200},'2:6':{E01:0.1823,p:-2},'3:3':{Eg:1.74,C:3.73},'4:6':{kappa:10.91,I0:1},'5:1':{k:0.5}}};
for(const id of ['qm1','qm2'])console.log('full case '+id+':',await p.evaluate(async([id,FITS])=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms)),c=CF.byId(id),o=CF._st(c),txt=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent};o.s={};o.d={};o.V={};o.vid=o.vid||'2026-01-01';
 const M=()=>document.querySelector('#cfx .cfmain'),q=s=>document.querySelector('#cfx .cfcard '+s),qa=s=>[...document.querySelectorAll('#cfx .cfcard '+s)],bad=[];let shots=0,ok=0;
 const T0=new Date(),nx=new Date(T0.getFullYear(),T0.getMonth(),T0.getDate()+1,10),wk=new Date(nx);while(wk.getDay()%6)wk.setDate(wk.getDate()+1);/* finished days are stamped with the real date, so the fake clock runs from it */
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
   else if(k==='shoot'){const inp=q('.cfsl input');for(const t of card.targets){inp.value=t;inp.dispatchEvent(new Event('input'));M().click()}}
   else if((k==='atom'||k==='sg')&&card.shot){shots++;qa('.cfopt')[card.shot.a].click();q('.cffire').click();for(let g=0;g<80&&M().disabled;g++)await sleep(250);if(/Prediction confirmed/.test(document.querySelector('#cfx .cffb').textContent))ok++}
   await sleep(40);const rec=o.s['d'+di+'c'+i];if(!rec||!rec.ok){bad.push('day '+(di+1)+' card '+(i+1)+' ('+k+')');break}M().click();await sleep(120)}}
 await sleep(200);const rep=document.querySelector('#cfx .cfrstats'),fin=Object.keys(o.d).length===7;CF._now(null);CF.close();
 return c.days.reduce((n,d)=>n+d.cards.length,0)+' cards, days solved '+Object.keys(o.d).length+'/7, notebook results '+Object.keys(o.V).length+', 3D predictions confirmed '+ok+'/'+shots+', report shown '+!!rep+(bad.length?' stuck at '+bad.join(', ')+' BAD':'')+(!fin||ok!==shots||!rep?' BAD':'')},[id,FITS]));
console.log('errs',errs);await b.close()})();
