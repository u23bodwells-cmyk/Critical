// Open all crates in one go; habits you turn off or untick stay that way after sync merges; Critical Guard: the 2-minute start unlocks from 6pm
const {chromium}=require('playwright');const SP=process.argv[2];const fs=require('fs'),path=require('path');
let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+SP+'/smart_copy.html');await p.waitForTimeout(2500);
for(let k=0;k<4;k++){await p.evaluate(()=>{const m=document.querySelector('#modal.open');if(m){const bs=m.querySelectorAll('button');if(bs.length)bs[bs.length-1].click()}});await p.waitForTimeout(200)}
// --- open all crates
const n0=await p.evaluate(()=>{['C','C','R','E','C'].forEach(t=>MOT.earn(t,'test'));return MOT._C().pending.length});
ok(n0===5,'5 crates waiting');
const xp0=await p.evaluate(()=>__T().S.xp);
await p.evaluate(()=>MOT.openAll(()=>{window.__closed=1}));await p.waitForTimeout(200);
ok(await p.evaluate(()=>/Opening all 5 crates/.test(document.querySelector('.mcov .mtier').textContent)),'one overlay for all 5');
ok(await p.evaluate(()=>MOT._C().pending.length)===0,'all crates used up');
await p.evaluate(()=>document.querySelector('.mcov .mcrate').click());
/* cards flip one after another (up to 0.42 s apart, after the charge-up), so 7 or 8 cards can take longer than a fixed wait */
await p.waitForFunction(()=>{const c=document.querySelectorAll('.mcov .mloot');return c.length>=2&&document.querySelectorAll('.mcov .mloot.flip').length===c.length},null,{timeout:15000}).catch(()=>{});
const cards=await p.evaluate(()=>document.querySelectorAll('.mcov .mloot').length),flipped=await p.evaluate(()=>document.querySelectorAll('.mcov .mloot.flip').length);
ok(cards>=2&&flipped===cards,'all loot dealt and flipped together ('+cards+' cards)');
ok(await p.evaluate(()=>[...document.querySelectorAll('.mcov .mloot')].filter(e=>/All the XP from 5 crates/.test(e.textContent)).length)===1,'XP added up into one card');
ok(await p.evaluate(()=>__T().S.xp)>xp0,'XP granted');
await p.screenshot({path:SP+'/openall.png'});
await p.evaluate(()=>document.querySelector('.mcov [data-a=done]').click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.querySelector('.mcov')&&window.__closed===1),'Done closes it');
// --- habits merge
const r=await p.evaluate(()=>{const M=__T().mergeState,base={xp:0,hist:{}};
 const A=Object.assign({},base,{habits:{on:['hw'],onAt:2000,since:{hw:'2026-11-01',scr:'2026-11-01'},log:{'2026-12-01':{hw:1}},man:{'2026-12-01:scr':2000}}});
 const B=Object.assign({},base,{habits:{on:['hw','scr'],since:{hw:'2026-11-01',scr:'2026-11-01'},log:{'2026-12-01':{hw:1,scr:1}},man:{},autoSlp:1}});
 const o1=M(A,B).habits,o2=M(B,A).habits;
 const C=Object.assign({},base,{habits:{on:['hw'],since:{},log:{}}}),D=Object.assign({},base,{habits:{on:['scr'],since:{},log:{}}});
 return {on1:o1.on,on2:o2.on,scr1:o1.log['2026-12-01'].scr,scr2:o2.log['2026-12-01'].scr,hw:o1.log['2026-12-01'].hw,auto:o1.autoSlp,old:M(C,D).habits.on}});
ok(JSON.stringify(r.on1)==='["hw"]'&&JSON.stringify(r.on2)==='["hw"]','a habit turned off stays off after a sync merge (either order)');
ok(r.scr1===undefined&&r.scr2===undefined,'a day unticked by hand stays unticked');
ok(r.hw===1&&r.auto===1,'other ticks and settings kept');
ok(r.old.length===2,'old saves without times still combine');
// the What to track box saves the change
await p.evaluate(()=>PLAN.open('hab'));await p.waitForTimeout(300);
const tick=await p.evaluate(()=>{const l=[...document.querySelectorAll('.plpk')].find(x=>/Screens off/.test(x.textContent));const c=l.querySelector('input');const was=c.checked;c.click();return {was,on:__T().S.habits.on.slice(),at:__T().S.habits.onAt}});
ok(tick.was&&tick.on.indexOf('scr')<0&&tick.at>0,'unticking Screens off saves it with a time');
// --- Critical Guard: shared.js logic
const sh=fs.readFileSync(path.join(__dirname,'../../guard/shared.js'),'utf8');const G=new Function(sh+';return {planDone,isActive,why,today}')();
const d5=new Date(2026,11,7,17,0),d6=new Date(2026,11,7,18,1),six=new Date(2026,11,7,18,0).getTime();
const s={mode:'plan',start:'16:45',end:'21:30',days:[1,2,3,4,5],plan:{day:G.today(d5),done:false,quick:six}};
ok(G.isActive(s,d5)&&/6pm/.test(G.why(s,d5)),'2-minute start only: still closed at 5pm, says 6pm');
ok(!G.isActive(s,d6),'2-minute start only: open after 6pm');
ok(!G.isActive({...s,plan:{...s.plan,done:true}},d5),'whole plan done: open straight away');
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();console.log(fail?fail+' FAILED':'ALL PASS');process.exit(fail?1:0)})();
