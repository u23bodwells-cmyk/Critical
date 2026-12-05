// Calculator: paste numbers in (Ctrl+V and the Paste button), copy the answer out
const {chromium}=require('playwright');const SP=process.argv[2];
let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.grantPermissions(['clipboard-read','clipboard-write']);
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+SP+'/smart_copy.html');await p.waitForTimeout(2500);
for(let k=0;k<4;k++){await p.evaluate(()=>{const m=document.querySelector('#modal.open');if(m){const bs=m.querySelectorAll('button');if(bs.length)bs[bs.length-1].click()}});await p.waitForTimeout(150)}
await p.keyboard.press('t');await p.waitForTimeout(200);
const paste=async t=>{await p.keyboard.press('Escape');await p.keyboard.press('t');await p.waitForTimeout(80);await p.evaluate(()=>document.querySelector('.calcbox [data-k=AC]')&&document.querySelector('.calcbox [data-k=AC]').click());
 await p.evaluate(t=>{const d=new DataTransfer();d.setData('text/plain',t);document.activeElement.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}))},t);await p.keyboard.press('Enter');await p.waitForTimeout(50);return (await p.evaluate(()=>CALC.screen())).res.replace(/\s/g,'')};
for(const [t,want] of [['0.1511','151110000'],['1,234.5','24692'],['−5','−5'],[' 42 ','42'],['3/4+2','114'],['2×3','6']]){const got=await paste(t);ok(got===want,'paste "'+t+'" -> '+got)}
const sci=await paste('6.63×10⁻³⁴');ok(/6\.63/.test(sci)&&/34/.test(sci),'paste 6.63×10⁻³⁴ -> '+sci);
const sci2=await paste('1.6e-19');ok(/1\.6/.test(sci2)&&/19/.test(sci2),'paste 1.6e-19 -> '+sci2);
// Paste button reads the clipboard
await p.evaluate(()=>navigator.clipboard.writeText('13.6'));await p.evaluate(()=>document.querySelector('.calcbox [data-k=AC]').click());
await p.evaluate(()=>document.querySelector('.calcpc[data-pc=paste]').click());await p.waitForTimeout(300);
ok((await p.evaluate(()=>CALC.screen())).expr.indexOf('13.6')>=0,'Paste button puts 13.6 in');
// Copy button copies the answer as a decimal
await p.keyboard.press('Enter');await p.evaluate(()=>document.querySelector('.calcpc[data-pc=copy]').click());await p.waitForTimeout(300);
ok(await p.evaluate(()=>navigator.clipboard.readText())==='13.6','Copy gives 13.6');
await paste('1/3');await p.evaluate(()=>document.querySelector('.calcpc[data-pc=copy]').click());await p.waitForTimeout(300);
ok(await p.evaluate(()=>navigator.clipboard.readText())==='0.3333333333','Copy of 1/3 gives the decimal');
await p.screenshot({path:SP+'/calc-paste.png'});
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();console.log(fail?fail+' FAILED':'ALL PASS');process.exit(fail?1:0)})();
