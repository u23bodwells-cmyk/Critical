// Both simulators open and run, with no page errors.
//  Control Room (control-room.html), at phone and desktop width: the reactor model runs on its own, a minute of plant time
//    gives sensible readings, and on a phone the page does not scroll sideways.
//  Critical Point (plant.js, opened from the study app with #plant), at desktop width with software WebGL: the start screen
//    appears, Quick play starts a shift, a 3D canvas is drawn and plant time moves on.
// Critical Point is slow to build in software WebGL, so its waits are long. Run it with the machine otherwise idle.
const {launch,finish,HOST}=require('../helpers/harness');
const SIZES=[['phone',{width:390,height:844}],['desktop',{width:1280,height:800}]];
(async()=>{const h=await launch({gl:true});const bad=[];const say=(k,ok,x)=>{console.log(k+': '+(ok?'ok':'BAD')+(x?' ('+x+')':''));if(!ok)bad.push(k)};
 const fin=v=>typeof v==='number'&&isFinite(v);
 /* ---- Control Room ---- */
 for(const [sn,vp] of SIZES){const p=await h.newPage();await p.setViewportSize(vp);const k='control room @'+sn;
  try{await p.goto(HOST+'/control-room.html',{waitUntil:'load',timeout:60000});
   await p.waitForFunction(()=>window.__cr&&__cr.S(),null,{timeout:30000});
   const t0=await p.evaluate(()=>__cr.S().t);await p.waitForTimeout(2000);const t1=await p.evaluate(()=>__cr.S().t);
   say(k+' runs by itself',t1>t0,'plant time '+t0.toFixed(1)+' -> '+t1.toFixed(1)+' s');
   const r=await p.evaluate(()=>{__cr.step(60);const S=__cr.S();return {P:S.P,T:S.T,Pp:S.Pp,trip:S.trip}});
   say(k+' a minute of plant time gives sensible readings',fin(r.P)&&r.P>0.9&&r.P<1.1&&fin(r.T)&&r.T>280&&r.T<330&&fin(r.Pp)&&r.Pp>140&&r.Pp<170&&!r.trip,JSON.stringify(r));
   const m=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth,canv:document.querySelectorAll('canvas,svg').length,txt:document.body.innerText.length}));
   say(k+' shows something',m.txt>50||m.canv>0,m.canv+' drawings, '+m.txt+' characters of text');
   if(sn==='phone')say(k+' no sideways scroll',m.sw<=m.iw+1,m.sw+'px wide in a '+m.iw+'px window');
  }catch(e){say(k,false,'did not open: '+String(e.message).split('\n')[0])}
  await p.close()}
 /* ---- Critical Point ---- */
 {const p=await h.newPage();await p.setViewportSize({width:1280,height:800});const k='critical point';const t=Date.now();
  /* lightest graphics, no crew or motion blur: software WebGL is very slow */
  await p.addInitScript(()=>{try{localStorage.setItem('critical_plant',JSON.stringify({cfg:{gfx:'lite',crew:false,mblur:false,bob:false}}))}catch(e){}});
  try{await p.goto(HOST+'/critical.html#plant',{waitUntil:'load',timeout:60000});
   await p.waitForSelector('.cpnhub .cd[data-a="quick"]',{timeout:300000});
   say(k+' start screen',true,'after '+Math.round((Date.now()-t)/1000)+' s');
   await p.evaluate(()=>document.querySelector('.cpnhub .cd[data-a="quick"]').click()); // a real click waits for a quiet frame, which software WebGL rarely gives
   await p.waitForFunction(()=>{const S=window.CRIT_PLANT&&CRIT_PLANT._dbg.S();return S&&S.p&&!S.menu},null,{timeout:120000}).catch(()=>{});
   const a=await p.evaluate(()=>{const S=CRIT_PLANT._dbg.S();return {t:S.p.t,n:S.p.n,menu:!!(S.menu&&S.menu.isConnected),canvas:document.querySelectorAll('.cpn canvas').length}});
   await p.waitForTimeout(8000);
   const b=await p.evaluate(()=>{const S=CRIT_PLANT._dbg.S();return {t:S.p.t,n:S.p.n,Tavg:S.p.Tavg}});
   say(k+' a 3D canvas is drawn',a.canvas>0,a.canvas+' canvas');
   say(k+' plant time moves on after Quick play',b.t>a.t,'plant time '+(+a.t).toFixed(1)+' -> '+(+b.t).toFixed(1)+' s'+(a.menu?' (a menu is still open)':''));
   say(k+' readings are sensible',fin(b.n)&&b.n>=0&&fin(b.Tavg)&&b.Tavg>20&&b.Tavg<350,JSON.stringify(b));
  }catch(e){say(k,false,'did not open: '+String(e.message).split('\n')[0])}
  await p.close()}
 await finish(h,bad)})();
