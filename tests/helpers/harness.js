/* Shared set-up for the page-opening tests (not itself a test: run.js only runs tests/e2e/*.js).
   - serves the repo from http://critical.test/ through a Playwright route (no server to start)
   - blocks every other host, and counts what was blocked
   - marks the throwaway browser as unlocked for the owner's private gate (gate.js)
   - fixes the clock at a Sunday morning (the study-reminder banner appears 4:45-5:45 pm and at 6 and 8)
   - collects page errors, console errors, failed requests to our own files and 404s */
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..','..');
const TYPES={'.html':'text/html; charset=utf-8','.js':'application/javascript','.txt':'text/plain','.json':'application/json','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.glb':'model/gltf-binary','.mp3':'audio/mpeg','.mp4':'video/mp4','.woff2':'font/woff2'};
const HOST='http://critical.test';
const FIXED_TIME=new Date(2026,0,11,10,0,0); // Sunday 11 Jan 2026, 10:00
async function launch(o){o=o||{};
 const args=o.gl?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']:[];
 const b=await chromium.launch({args});
 const ctx=await b.newContext({viewport:o.viewport||{width:1280,height:800},serviceWorkers:'block',deviceScaleFactor:1});
 await ctx.addInitScript(()=>{try{localStorage.setItem('critical_gate',JSON.stringify({ok:true,at:Date.now()}))}catch(e){}});
 if(o.clock!==false)await ctx.clock.install({time:FIXED_TIME});
 const blocked=[];
 await ctx.route(HOST+'/**',r=>{const u=new URL(r.request().url());let f=path.join(ROOT,decodeURIComponent(u.pathname));
  if(o.virtual&&o.virtual[u.pathname])return r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:o.virtual[u.pathname]});
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});
  r.fulfill({status:200,contentType:TYPES[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
 await ctx.route(/^https?:\/\/(?!critical\.test)/,r=>{blocked.push(r.request().url());r.abort()});
 const logs=[];
 async function newPage(){const p=await ctx.newPage();
  p.on('pageerror',e=>logs.push('pageerror '+String(e&&e.stack||e).split('\n').slice(0,3).join(' | ').slice(0,300)));
  p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))logs.push('console.error '+m.text().slice(0,200))});
  p.on('requestfailed',q=>{if(q.url().startsWith(HOST))logs.push('requestfailed '+q.url().replace(HOST,'')+' '+(q.failure()||{}).errorText)});
  p.on('response',r=>{if(r.url().startsWith(HOST)&&r.status()>=400)logs.push('HTTP '+r.status()+' '+r.url().replace(HOST,''))});
  return p}
 return {b,ctx,newPage,logs,blocked,close:()=>b.close()}}
/* print the result in the form tests/run.js reads: a line "errs [...]" and exit code 1 if anything was BAD */
function finish(h,bad,extra){const errs=h.logs.slice();console.log('blocked outside requests (expected, not errors): '+new Set(h.blocked.map(u=>new URL(u).host)).size+' host(s)');
 if(extra)console.log(extra);console.log('errs '+JSON.stringify(errs,null,1));
 const n=bad.length+errs.length;console.log(n?('RESULT: FAILED, '+bad.length+' check(s) BAD, '+errs.length+' error(s)'):'RESULT: all ok');
 return h.close().then(()=>process.exit(n?1:0))}
module.exports={launch,finish,HOST,ROOT,FIXED_TIME};
