/* Calculator: the evaluator (exact fractions, surds, precedence, DEG/RAD) and the natural-display keys.
   CALC_SHOTS=/some/dir also saves screenshots at phone and laptop sizes. */
const {chromium}=require('playwright');const SP=process.argv[2];const SHOTS=process.env.CALC_SHOTS;
const CASES=[ // [typed, mode, expected text]  (mode: frac default, dec, mixed; 'num' = compare numbers)
 ['1/3+1/4','frac','7/12'],['1/3+1/4','dec','0.5833333333'],['2/4','frac','1/2'],['0.75','frac','3/4'],['1/3+1/6','frac','1/2'],
 ['7/3','mixed','2 1/3'],['-7/3','mixed','-2 1/3'],['-7/3','frac','-7/3'],['(1/2)/(3/4)','frac','2/3'],['1/(1+1/(1+1/2))','frac','3/5'],
 ['2+3*4','frac','14'],['(2+3)*4','frac','20'],['10-4-3','frac','3'],['2^3^2','frac','512'],['-2^2','frac','-4'],['(-2)^2','frac','4'],
 ['2^-1','frac','1/2'],['2²','frac','4'],['3(4+1)','frac','15'],['2π','num',2*Math.PI],['1/2π','num',1/(2*Math.PI)],['2(3)(4)','frac','24'],
 ['√(16)','frac','4'],['√(8)','frac','2√2'],['√(8)','dec','2.828427125'],['√(1/2)','frac','√2/2'],['√(2)*√(2)','frac','2'],['8^(1/3)','frac','2'],['(-8)^(1/3)','frac','-2'],
 ['sin(30)','frac','1/2'],['cos(60)','frac','1/2'],['tan(45)','frac','1'],['sin(45)','frac','√2/2'],['asin(0.5)','frac','30'],['sin(90)','frac','1'],
 ['3E2','frac','300'],['1.6E-19','frac','1.6e-19'],['6.63E-34','dec','6.63e-34'],['6.63E-34*2','num',1.326e-33],['1.5E-3','frac','3/2000'],['1.5E-3','dec','0.0015'],['6.02E23*2','num',1.204e24],['5!','frac','120'],['3!+2','frac','8'],['0!','frac','1'],
 ['ln(e)','frac','1'],['log(1000)','frac','3'],['exp(0)','frac','1'],['0.1+0.2','frac','3/10'],['0.1+0.2','dec','0.3'],['1/3','dec','0.3333333333'],['π','dec','3.141592654'],
 ['22/7-π','num',22/7-Math.PI],['12/8','mixed','1 1/2'],['2-5','frac','-3'],['1÷2÷2','frac','1/4']];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
// a Sunday morning: between 4:45 and 5:45 pm (and at 6 and 8) the study reminder banner covers the bottom keys and blocks the clicks
await p.clock.install({time:new Date(2026,0,11,10,0)});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.goto('file://'+SP+'/smart_copy.html');await p.waitForTimeout(2500);
for(let k=0;k<4;k++){await p.evaluate(()=>{const m=document.querySelector('#modal.open');if(m){const bs=m.querySelectorAll('button');if(bs.length)bs[bs.length-1].click()}});await p.waitForTimeout(150)}
const res=await p.evaluate((C)=>{CALC.deg(true);const out=[];for(const [s,m,x] of C){let got;try{got=m==='num'?CALC.parse(s):CALC.show(s,m)}catch(e){got='ERR '+(e.m||e)}
  const ok=m==='num'?Math.abs(got-x)<=1e-9*Math.max(1,Math.abs(x)):got===x;out.push((ok?'ok  ':'BAD ')+s+' ['+m+'] -> '+got+(ok?'':' (want '+x+')'))}
 CALC.deg(false);for(const [s,x] of [['sin(π/6)','1/2'],['cos(π)','-1'],['sin(30)','dec']]){let got=CALC.show(s,'frac');const ok=x==='dec'?/^-0\.98803/.test(got):got===x;out.push((ok?'ok  ':'BAD ')+'RAD '+s+' -> '+got)}
 CALC.deg(true);for(const s of ['1/0','√(-4)','tan(90)','(-1)!','2+','(2+3']){let got;try{got='= '+CALC.show(s)}catch(e){got=e.m}out.push(((s==='(2+3'?got==='= 5':got!==undefined&&got[0]!=='=')?'ok  ':'BAD ')+s+' -> '+got)}
 return out},CASES);
console.log(res.join('\n'));console.log('checked',res.length,'expressions,',res.filter(r=>r.startsWith('BAD')).length,'wrong');
// natural display through real keys
await p.keyboard.press('t');await p.waitForTimeout(200);
const scr=()=>p.evaluate(()=>CALC.screen());
await p.keyboard.type('1/3');await p.keyboard.press('ArrowRight');await p.keyboard.type('+1/4');
let s=await scr();console.log('typed:',s.expr,'| preview',s.res);if(s.expr!=='(1)/(3)+(1)/(4)')console.log('BAD typed fraction');
if(SHOTS)await p.screenshot({path:SHOTS+'/typing-390.png'});
await p.keyboard.press('Enter');s=await scr();console.log('result:',s.res);if(s.res.replace(/\s/g,'')!=='712')console.log('BAD result '+s.res);
if(!/class="cf"/.test(s.html))console.log('BAD result not stacked');
if(SHOTS)await p.screenshot({path:SHOTS+'/result-390.png'});
await p.click('.calcgrid [data-k=SD]');s=await scr();console.log('S<>D:',s.res);if(s.res!=='0.5833333333')console.log('BAD S<>D');
// on-screen keys: fraction template, arrows, DEL inside templates, sqrt, power, brackets auto-close
const k=async(...ks)=>{for(const x of ks)await p.click('.calcgrid [data-k="'+x+'"]')};
await k('AC','FRAC','2','D','3','R','+','SQRT','8','R','×','(','2','POW','3','R','−','1');s=await scr();console.log('keys:',s.expr,'|',s.res);
if(s.expr!=='(2)/(3)+√(8)×(2^(3)−1')console.log('BAD keys expr');
await k('=');s=await scr();console.log('= ',s.res);
await k('AC','FRAC','5','D','6','DEL','DEL');s=await scr();console.log('del in frac:',s.expr);if(s.expr!=='(5)/()')console.log('BAD del');
await k('DEL','DEL','DEL');s=await scr();console.log('del out:',JSON.stringify(s.expr));if(s.expr!=='')console.log('BAD del out');
// Ans and history reuse
await k('AC','FRAC','1','D','2','R','×','4','=');await k('+','1','=');s=await scr();console.log('ans chain:',s.expr,'=',s.res);if(s.res!=='3')console.log('BAD Ans');
await p.click('.calchist .che');s=await scr();console.log('history expr reused:',s.expr);if(s.expr!=='(1)/(2)×4')console.log('BAD history expr '+s.expr);
// SHIFT gives inverses, DEG/RAD
await k('AC','SHIFT','sin(','0','.','5','=');s=await scr();console.log('sin⁻¹0.5 =',s.res);if(s.res!=='30')console.log('BAD shift');
await k('AC','SHIFT','SD');
// keys are at least 44px and nothing is wider than the screen at 360px
await p.setViewportSize({width:360,height:740});await p.waitForTimeout(100);
const lay=await p.evaluate(()=>{const bs=[...document.querySelectorAll('.calcsheet .calcgrid button')];const box=document.querySelector('.calcbox');
 return {minH:Math.min(...bs.map(x=>x.getBoundingClientRect().height)),minW:Math.min(...bs.map(x=>x.getBoundingClientRect().width)),over:box.scrollWidth>box.clientWidth||box.getBoundingClientRect().right>360,inputs:document.querySelectorAll('.calcsheet input').length}});
console.log('layout 360:',JSON.stringify(lay));if(lay.minH<44||lay.minW<44||lay.over||lay.inputs)console.log('BAD layout');
if(SHOTS){await p.setViewportSize({width:1280,height:800});await k('AC');await p.keyboard.type('3/4');await p.keyboard.press('ArrowRight');await p.keyboard.type('+');await k('FRAC','FRAC','1','D','2','R','R','D','5');
 await p.screenshot({path:SHOTS+'/typing-1280.png'});await k('=');await p.screenshot({path:SHOTS+'/result-1280.png'});await k('AC');await p.keyboard.type('2/3');await p.keyboard.press('ArrowRight');await p.keyboard.type('+5/4');await p.keyboard.press('Enter');await k('SHIFT','SD');await p.screenshot({path:SHOTS+'/mixed-1280.png'})}
// Use answer into a question
await p.keyboard.press('Escape');console.log('closed:',await p.evaluate(()=>!document.querySelector('.calcsheet.open')));
console.log('errs',errs);await b.close()})();
