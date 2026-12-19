/* The study reminder (4:45-5:45 pm, 6 pm, 8 pm) must never cover the calculator keys or the lesson player's footer buttons,
   in every look. Clock: a Monday at 4:50 pm on a 390x844 phone. */
const {chromium}=require('playwright');const SP=process.argv[2];let bad=0;const no=m=>{bad++;console.log('BAD '+m)};
(async()=>{const b=await chromium.launch();
for(const look of ['ctl','report','legacy','classic']){
 const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.clock.install({time:new Date(2026,0,12,16,50)});
 await p.addInitScript(l=>{try{localStorage.setItem('critical_neo_seen','1');localStorage.setItem('critical_rpt_seen','1');if(l!=='ctl')localStorage.setItem('critical_look',l)}catch(_){}},look);
 await p.goto('file://'+SP+'/smart_copy.html');await p.waitForTimeout(2500);
 for(let k=0;k<4;k++){await p.evaluate(()=>{const m=document.querySelector('#modal.open');if(m){const bs=m.querySelectorAll('button');if(bs.length)bs[bs.length-1].click();else m.classList.remove('open')}});await p.waitForTimeout(200)}
 console.log(look,'look classes:',await p.evaluate(()=>document.documentElement.className));
 await p.evaluate(()=>STUDY.check());await p.waitForTimeout(200);
 console.log(look,'banner showing:',await p.evaluate(()=>!!document.querySelector('.stbanner')));
 if(!await p.evaluate(()=>!!document.querySelector('.stbanner')))no(look+' banner did not appear (test not meaningful)');
 // calculator
 await p.keyboard.press('t');await p.waitForTimeout(300);
 const r=await p.evaluate(()=>{const bn=document.querySelector('.stbanner'),g=document.querySelector('.calcbox');const bb=bn.getBoundingClientRect();const bad=[];
  document.querySelectorAll('.calcsheet button').forEach(k=>{const q=k.getBoundingClientRect(),e=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);if(!(e&&k.contains(e)))bad.push(k.dataset.k)});
  return {bad,bn:[bb.top,bb.bottom],grid:[g.getBoundingClientRect().top,g.getBoundingClientRect().bottom],vis:getComputedStyle(bn).display}});
 console.log(look,'calc: keys blocked',JSON.stringify(r.bad),'banner y',r.bn.map(Math.round),'grid y',r.grid.map(Math.round));
 if(r.bad.length)no(look+' banner blocks calculator keys '+r.bad);
 await p.click('.calcgrid [data-k="1"]');await p.click('.calcgrid [data-k="="]',{timeout:3000}).catch(()=>no(look+' real click on = failed'));
 const sc=await p.evaluate(()=>CALC.screen());if(!/1/.test(sc.expr+sc.res))no(look+' key press did not register '+JSON.stringify(sc));
 await p.keyboard.press('Escape');await p.waitForTimeout(200);
 const back=await p.evaluate(()=>{const o=document.querySelector('.stbanner');return o?getComputedStyle(o).bottom+'/'+getComputedStyle(o).top:'gone'});console.log(look,'after calc closed banner bottom/top:',back);
 // player footer
 const info=await p.evaluate(()=>{const T=__T();T.UNITS[0].lessons.forEach(()=>{});T.startLesson(0,0);return !!document.querySelector('#player.open')});
 await p.waitForTimeout(600);
 const f=await p.evaluate(()=>{const bn=document.querySelector('.stbanner');const out={banner:bn?getComputedStyle(bn).display:'none'};
  for(const id of ['pBtn']){const k=document.getElementById(id),q=k.getBoundingClientRect(),e=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);out[id]=!!(e&&k.contains(e))}
  return out});
 console.log(look,'player open:',info,'footer:',JSON.stringify(f));
 if(!info)no(look+' player did not open');if(!f.pBtn)no(look+' player Continue/Check button covered');
 if(errs.length)no(look+' errors '+errs.join(' | '));
 await p.close()}
console.log(bad?bad+' PROBLEMS':'all clear');await b.close();process.exit(bad?1:0)})();
