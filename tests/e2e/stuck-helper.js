/* the stuck helper: after two misses on a rearrange question, guided mode breaks it into small steps
   (n² = 25, then n = 5) and ends on a success; skipping a type for now never costs anything */
const {chromium}=require('playwright');const SP=process.argv[2];const SHOT='/tmp/claude-0/s/300895180441/scratchpad/flow/';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
const bad=m=>console.log('BAD '+m);const shot=async n=>{try{require('fs').mkdirSync(SHOT,{recursive:true});await p.screenshot({path:SHOT+n})}catch(e){}};
await p.goto('file://'+SP+'/smart_copy.html');await p.waitForTimeout(2500);
for(let k=0;k<4;k++){await p.evaluate(()=>{const m=document.querySelector('#modal.open');if(m){const bs=m.querySelectorAll('button');if(bs.length)bs[bs.length-1].click()}});await p.waitForTimeout(150)}
/* a drill made only of "rearrange to find n" from E = −13.6 / n² */
const setup=async()=>p.evaluate(()=>{const t=__T();let ui,li;t.UNITS.forEach((u,a)=>u.lessons.forEach((l,b)=>{if(l.id==='qm1-3-1'){ui=a;li=b}}));t.startLesson(ui,li);let P=t.P(),dr=P.cards.find(c=>c.w==='calcDrill'&&typeof c.par.bank==='function'),q=null,any=null;
 for(let k=0;k<80&&!q;k++)dr.par.bank().forEach(x=>{if(/Rearrange/.test(x.p)&&x.gd&&x.kind&&/13\.6/.test(x.kind)){any=any||x;if(x.b[0].a===5)q=x}});q=q||any;if(!q)return null;
 P.cards[P.i]={t:'W',w:'calcDrill',par:{bank:function(){return [q,q,q,q,q]}}};t.showCard();P.combo=4;return {a:q.b[0].a,inner:q.gd[0].a}});
const ans=async v=>p.evaluate(v=>{const i=document.querySelector('#pBody .cdin input');i.value=v;const s=[...document.querySelectorAll('#pBody button')].find(b=>/Submit answer/.test(b.textContent)&&b.offsetParent);s.click()},v);
const next=async()=>p.evaluate(()=>{const s=[...document.querySelectorAll('#pBody button')].find(b=>/Next question/.test(b.textContent)&&b.offsetParent);if(s)s.click()});
const vis=async re=>p.evaluate(re=>!![...document.querySelectorAll('#pBody button')].find(b=>new RegExp(re).test(b.textContent)&&b.offsetParent),re);
let q=await setup();if(!q){bad('no rearrange question found');await b.close();return}console.log('question answer',q.a,'first step',q.inner);
await ans('3');await p.waitForTimeout(600);console.log('after 1 miss: guide offered?',await vis('Guide me'));if(await vis('Guide me'))bad('guide offered after one miss');
await next();await p.waitForTimeout(200);await ans('2');await p.waitForTimeout(600);
const st=await p.evaluate(()=>({g:!![...document.querySelectorAll('#pBody button')].find(b=>/Guide me through it/.test(b.textContent)&&b.offsetParent),sk:!![...document.querySelectorAll('#pBody button')].find(b=>/Skip this type/.test(b.textContent)&&b.offsetParent),combo:__T().P().combo,txt:document.querySelector('#pBody').innerText.replace(/\n+/g,' / ').slice(0,300)}));
console.log('after 2 misses:',JSON.stringify(st));if(!st.g)bad('guided mode not offered after 2 misses');if(!st.sk)bad('skip this type not offered');if(st.combo!==4)bad('combo lost while stuck: '+st.combo);if(/Not quite/.test(st.txt))bad('stuck looks like a fail');
await p.evaluate(()=>[...document.querySelectorAll('#pBody button')].find(b=>/Guide me through it/.test(b.textContent)).click());await p.waitForTimeout(300);
const s1=await p.evaluate(()=>document.querySelector('#pBody .gd').innerText.replace(/\n+/g,' / '));console.log('step 1:',s1.slice(0,160));if(!/on its own/.test(s1))bad('step 1 is not "get n² on its own"');
const step=async v=>p.evaluate(v=>{const i=document.querySelector('#pBody .gd .gdstep input');if(!i)return 'no input';i.value=v;[...document.querySelectorAll('#pBody .gd button')].find(b=>/^Check$/.test(b.textContent)).click();const f=document.querySelector('#pBody .gd .gdfb');return f?f.textContent:'(finished)'},v);
console.log('wrong step:',await step('12'));await p.evaluate(()=>{const h=[...document.querySelectorAll('#pBody .gd button')].find(b=>/Hint/.test(b.textContent));if(h)h.click()});await p.waitForTimeout(150);
const hint=await p.evaluate(()=>{const w=document.querySelector('#pBody .gd .gdwhy');return w?w.innerText:''});console.log('hint:',hint.slice(0,120));if(!/multiply both sides|divide both sides/.test(hint))bad('hint has no reason');
await p.evaluate(()=>{const i=document.querySelector('#pBody .gd .gdstep input');i.value=''});await shot('guided-mid-step.png');
console.log('step 1 answer:',await step(String(Math.round(q.inner))));await p.waitForTimeout(700);
const s2=await p.evaluate(()=>document.querySelector('#pBody .gd .gdstep').innerText.replace(/\n+/g,' / '));console.log('step 2:',s2.slice(0,120));if(!/undo the square/.test(s2))bad('step 2 is not "undo the square"');
console.log('step 2 answer:',await step(String(q.a)));await p.waitForTimeout(700);
const w=await p.evaluate(()=>({win:!!document.querySelector('#pBody .gdwin'),txt:document.querySelector('#pBody').innerText.replace(/\n+/g,' / ').slice(-260),more:!![...document.querySelectorAll('#pBody button')].find(b=>/Try one more like it/.test(b.textContent)&&b.offsetParent),on:!![...document.querySelectorAll('#pBody button')].find(b=>/^Move on$/.test(b.textContent)&&b.offsetParent),combo:__T().P().combo}));
console.log('end:',JSON.stringify(w));if(!w.win)bad('guided mode did not end on a success');if(!w.more||!w.on)bad('no "one more" / "move on" choice');if(w.combo<4)bad('combo dropped');
await shot('guided-success.png');
/* "Try one more like it" gives the same kind again, as a normal question */
await p.evaluate(()=>[...document.querySelectorAll('#pBody button')].find(b=>/Try one more like it/.test(b.textContent)).click());await p.waitForTimeout(300);
const again=await p.evaluate(()=>({q:document.querySelector('#pBody .qprompt').innerText.slice(0,200),skip:!![...document.querySelectorAll('#pBody button')].find(b=>/Skip this type/.test(b.textContent)&&b.offsetParent)}));console.log('one more:',JSON.stringify(again));if(!/Rearrange/.test(again.q))bad('one more is not the same kind');if(!again.skip)bad('skip this type should stay available once stuck');
/* skip this type for now */
q=await setup();await ans('3');await p.waitForTimeout(600);await next();await p.waitForTimeout(150);await ans('2');await p.waitForTimeout(600);
const xp0=await p.evaluate(()=>__T().P().xp);await p.evaluate(()=>[...document.querySelectorAll('#pBody button')].find(b=>/Skip this type/.test(b.textContent)).click());await p.waitForTimeout(400);
const sk=await p.evaluate(()=>({txt:document.querySelector('#pBody').innerText.replace(/\n+/g,' / ').slice(-300),foot:document.getElementById('pFoot').className,btn:document.getElementById('pBtn').textContent,xp:__T().P().xp,combo:__T().P().combo}));
console.log('skip:',JSON.stringify(sk));if(!/Skipped for now/.test(sk.txt))bad('skip message missing');if(!/ok/.test(sk.foot))bad('lesson cannot carry on after skipping');if(sk.xp<xp0)bad('skipping cost XP');if(sk.combo<4)bad('skipping cost the combo');
console.log('errs',errs);await b.close()})();
