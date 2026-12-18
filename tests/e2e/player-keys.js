// Player keys: Esc leaves (with the prompt), ? shows shortcuts, focus returns, #pFb is a live region.
const {chromium}=require('playwright');const SP=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.goto('file://'+SP+'/smart_copy.html');await p.waitForTimeout(2500);
for(let k=0;k<4;k++){await p.evaluate(()=>{const m=document.querySelector('#modal.open');if(m){const bs=m.querySelectorAll('button');if(bs.length)bs[bs.length-1].click()}});await p.waitForTimeout(150)}
await p.evaluate(()=>document.querySelectorAll('.plban').forEach(x=>x.remove()));
let bad=0;const chk=(n,ok)=>{console.log((ok?'ok  ':'BAD ')+n);if(!ok)bad++};
chk('pFb live region',await p.evaluate(()=>{const f=document.getElementById('pFb');return f.getAttribute('aria-live')==='polite'&&f.getAttribute('role')==='status'}));
await p.evaluate(()=>{const a=document.createElement('button');a.id='pkOpener';a.textContent='x';document.body.appendChild(a);a.focus()});
await p.evaluate(()=>__T().startLesson(0,0));await p.waitForTimeout(200);
chk('player open, close focused',await p.evaluate(()=>document.getElementById('player').classList.contains('open')&&document.activeElement.id==='pClose'));
await p.keyboard.press('?');await p.waitForTimeout(100);
chk('? shows dialog',await p.evaluate(()=>{const d=document.querySelector('#pkHelp [role=dialog]');return !!d&&/Esc/.test(d.textContent)&&[...d.querySelectorAll('kbd')].some(k=>k.textContent==='T')}));
await p.keyboard.press('Escape');await p.waitForTimeout(100);
chk('Esc closes overlay only',await p.evaluate(()=>!document.getElementById('pkHelp')&&document.getElementById('player').classList.contains('open')&&!document.querySelector('#modal.open')));
await p.keyboard.press('Escape');await p.waitForTimeout(250);
chk('Esc closes or prompts',await p.evaluate(()=>!document.getElementById('player').classList.contains('open')||!!document.querySelector('#modal.open, .shmod, [role=dialog]')));
await p.evaluate(()=>{const m=document.querySelector('#modal.open');if(m){const bs=[...m.querySelectorAll('button')];const l=bs.find(x=>/leave|quit|yes|exit/i.test(x.textContent))||bs[0];if(l)l.click()}else if(document.getElementById('player').classList.contains('open'))document.getElementById("pClose").click()});
await p.waitForTimeout(400);
chk('player closed',await p.evaluate(()=>!document.getElementById('player').classList.contains('open')));
chk('focus returned',await p.evaluate(()=>document.activeElement.id==='pkOpener'));
if(errs.length){console.log('page errors',errs);bad++}
await b.close();process.exit(bad?1:0)})();
