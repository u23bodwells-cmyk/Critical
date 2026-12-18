// Every page of the site other than the study app's lessons, the plant simulator and the control room (which have their own tests):
// opens at phone width (390x844) and desktop width with no uncaught page error, some visible content, and, on the phone, no sideways scrolling.
// Known problems are listed in KNOWN_PROBLEMS with a reason; they print a loud WARNING every run so they are never forgotten, and
// the test fails if a listed problem has gone away (so the list cannot go stale).
const {launch,finish,HOST}=require('../helpers/harness');
const PAGES=['index','aptitude','career','practicals','homework','chain','shift-ready','paper-desk','prompter','screens','split','race','critical'];
const SIZES=[['phone',{width:390,height:844}],['desktop',{width:1280,height:800}]];
/* [page, size, what, why]: a real fault that was found by this test and is waiting for a fix. Nothing is listed unless it has been seen. */
const KNOWN_PROBLEMS=[];
(async()=>{const h=await launch({});const bad=[];const known=[];const say=(k,ok,x)=>{console.log(k+': '+(ok?'ok':'BAD')+(x?' ('+x+')':''));if(!ok)bad.push(k)};
 const t0=Date.now();
 for(const pg of PAGES)for(const [sn,vp] of SIZES){const key=pg+' @'+sn;const p=await h.newPage();await p.setViewportSize(vp);const before=h.logs.length;
  try{await p.goto(HOST+'/'+pg+'.html',{waitUntil:'load',timeout:60000});
   /* text in the page, plus same-site frames (split.html is only frames) */
   await p.waitForFunction(()=>{const txt=d=>{try{return d&&d.body?d.body.innerText.trim().length+[...d.querySelectorAll('iframe')].reduce((n,f)=>n+txt(f.contentDocument),0):0}catch(e){return 0}};return txt(document)>20},null,{timeout:30000});
   await p.evaluate(()=>document.fonts&&document.fonts.ready);
   const m=await p.evaluate(()=>{const de=document.documentElement,visIn=d=>{try{const w=d.defaultView;return [...d.body.querySelectorAll('*')].reduce((n,e)=>{const r=e.getBoundingClientRect(),s=w.getComputedStyle(e);const on=r.width>4&&r.height>4&&s.visibility!=='hidden'&&s.display!=='none'&&s.opacity!=='0';return n+(on?1:0)+(on&&e.tagName==='IFRAME'?visIn(e.contentDocument):0)},0)}catch(e){return 0}},vis=visIn(document);
    let worst=null;if(de.scrollWidth>innerWidth+1){const out=[...document.body.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>innerWidth+1&&getComputedStyle(e).position!=='fixed');worst=out.slice(0,3).map(e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.split(' ')[0]:'')+' right='+Math.round(e.getBoundingClientRect().right)).join(', ')}
    const txt=d=>{try{return d&&d.body?d.body.innerText.trim().length+[...d.querySelectorAll('iframe')].reduce((n,f)=>n+txt(f.contentDocument),0):0}catch(e){return 0}};
    return {text:txt(document),vis,sw:de.scrollWidth,iw:innerWidth,worst,title:document.title}});
   const problems=[];if(m.text<=20)problems.push('no visible text');if(m.vis<3)problems.push('almost nothing visible ('+m.vis+' elements)');
   if(sn==='phone'&&m.sw>m.iw+1)problems.push('sideways scroll: page is '+m.sw+'px wide in a '+m.iw+'px window; wide: '+m.worst);
   const errs=h.logs.slice(before);if(errs.length)problems.push(errs.join(' ; '));
   const kp=KNOWN_PROBLEMS.find(k=>k[0]===pg&&k[1]===sn);
   if(kp){if(problems.length){known.push(key+': '+kp[2]+' ['+kp[3]+']');h.logs.length=before;console.log(key+': KNOWN PROBLEM ('+kp[2]+')')}else say(key+' known problem has gone away: remove it from KNOWN_PROBLEMS',false)}
   else{say(key,!problems.length,problems.length?problems.join(' ; '):m.vis+' visible elements, "'+m.title.slice(0,30)+'"');if(problems.length)h.logs.length=before}
  }catch(e){say(key,false,'did not open: '+String(e.message).split('\n')[0]);}
  await p.close()}
 known.forEach(k=>console.log('WARNING known problem still present: '+k));
 console.log('opened '+PAGES.length*SIZES.length+' page views in '+Math.round((Date.now()-t0)/1000)+'s');
 await finish(h,bad)})();
