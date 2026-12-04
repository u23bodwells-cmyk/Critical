/* forgiving marking in the practice drill: equivalent answers count, too many digits is never wrong (with a
   rounding tip), and a sign / power-of-ten / rounding slip gets "Nearly!" first instead of a miss.
   Also the flow after a right answer (auto-next) and the end-of-lesson "3 quick cards". */
const {chromium}=require('playwright');const SP=process.argv[2];const SHOT='/tmp/claude-0/s/300895180441/scratchpad/flow/';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
const bad=m=>console.log('BAD '+m);
await p.goto('file://'+SP+'/smart_copy.html');await p.waitForTimeout(2500);
for(let k=0;k<4;k++){await p.evaluate(()=>{const m=document.querySelector('#modal.open');if(m){const bs=m.querySelectorAll('button');if(bs.length)bs[bs.length-1].click()}});await p.waitForTimeout(150)}
await p.evaluate(()=>{localStorage.setItem('critical_autonext','0');const t=__T();let ui,li;t.UNITS.forEach((u,a)=>u.lessons.forEach((l,b)=>{if(l.id==='qm1-3-1'){ui=a;li=b}}));t.startLesson(ui,li)});
const drill=async(item)=>p.evaluate(item=>{const t=__T(),P=t.P();P.cards=P.cards.slice();P.cards[P.i]={t:'W',w:'calcDrill',par:{bank:[item,item,item]}};t.showCard()},item);
const ans=async v=>p.evaluate(async v=>{const i=document.querySelector('#pBody .cdin input');i.disabled=false;i.value=v;[...document.querySelectorAll('#pBody button')].find(b=>/Submit answer/.test(b.textContent)&&b.offsetParent).click();await new Promise(r=>setTimeout(r,500));
 const m=document.querySelector('#pBody .wmsg');return {msg:m?m.innerText.replace(/\n+/g,' '):'',right:/\+\d+ XP/.test(m?m.innerText:''),open:!i.disabled}},v);
const N=(a,pr,tol)=>({p:'Work it out. ('+pr+')',b:[{a:a,pre:'n = ',post:'',label:'n',tol:tol}],e:'Divide, then square-root. So n = '+a+'.'});
const cases=[[N(5,'3 s.f.',0.02),'n = 5',1],[N(5,'3 s.f.',0.02),'5.0',1],[N(5,'3 s.f.',0.02),'5.00',1],[N(5,'3 s.f.',0.02),'5 eV',1],
 [N(0.25,'2 d.p.',0.005),'1/4',1],[N(3e-5,'1 s.f.',0.01),'3×10^-5',1],[N(3e-5,'1 s.f.',0.01),'3e-5',1],[N(1500,'2 s.f.',0.01),'1,500',1],
 [N(0.1511,'4 decimal places',0.00005),'0.15111111111111111',1],[N(0.1511,'4 s.f.',0.0001),'0.15111111111111111',1],[N(0.151,'3 s.f.',0.005),'0.15111',1]];
for(const [it,v,want] of cases){await drill(it);const r=await ans(v);console.log(JSON.stringify(v).padEnd(24),r.right?'RIGHT':'not', r.msg.slice(0,110));if(want&&!r.right)bad(v+' should be accepted');
 if(/0\.1511111/.test(v)&&!/round it to 4 (d\.p\.|s\.f\.): 0\.1511/.test(r.msg))bad('no rounding tip for '+v)}
/* slips: "Nearly!" first, doesn't count, and the box stays open */
for(const [it,v,re] of [[N(5,'3 s.f.',0.02),'-5',/sign/],[N(0.151,'3 s.f.',0.005),'0.15',/Round to 3 significant figures/],[N(0.151,'3 s.f.',0.005),'0.152',/Round to 3/],[N(0.0042,'2 s.f.',0.01),'0.42',/power of ten/]]){
 await drill(it);const r=await ans(v);console.log(JSON.stringify(v).padEnd(24),r.msg.slice(0,140));if(!/Nearly!/.test(r.msg)||!re.test(r.msg))bad(v+' should get a "nearly"');if(!r.open)bad('box closed after a nearly');
 const s=await p.evaluate(()=>__T().P().combo);const r2=await ans(String(it.b[0].a));if(!r2.right)bad('right answer after nearly not accepted: '+r2.msg)}
/* flow: with auto-next on, a right answer moves on by itself; the explanation is folded behind "Why?" */
await p.evaluate(()=>localStorage.setItem('critical_autonext','1'));await drill(N(5,'3 s.f.',0.02));const r=await ans('5');
const fold=await p.evaluate(()=>!!document.querySelector('#pBody details.fmwhy'));if(!fold)bad('explanation not folded behind Why?');
try{require('fs').mkdirSync(SHOT,{recursive:true});await p.screenshot({path:SHOT+'next-card-flow.png'})}catch(e){}
const c0=await p.evaluate(()=>document.querySelectorAll('#pBody .cdhd,#pBody .mdseg i.on').length);await p.waitForTimeout(1800);
const moved=await p.evaluate(()=>{const i=document.querySelector('#pBody .cdin input');return i&&!i.disabled&&i.value===''});console.log('auto-next moved on:',moved);if(!moved)bad('auto-next did not move on');
/* end of a lesson: offer 3 quick cards */
const q3=await p.evaluate(async()=>{const t=__T(),S=t.S;t.UNITS.forEach(u=>u.lessons.slice(0,3).forEach(l=>S.done[l.id]=1));const P=t.P();P.i=P.cards.length;t.finish();await new Promise(r=>setTimeout(r,600));const g=document.getElementById('qk3Go');if(!g)return 'no offer';const tx=g.parentNode.innerText;g.click();await new Promise(r=>setTimeout(r,500));const P2=t.P();return tx.replace(/\n/g,' ')+' | mode '+(P2&&P2.mode)+' cards '+(P2&&P2.cards.length)});
console.log('quick 3:',q3);if(!/3 quick cards/.test(q3)||!/cards 3/.test(q3))bad('no 3 quick cards at the end');
console.log('errs',errs);await b.close()})();
