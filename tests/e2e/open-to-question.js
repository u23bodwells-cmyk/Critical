// Open to a question: launching the app (index.html) goes straight to one question in Critical; coming back to
// the menu, ?menu, the setting turned off, or no lessons done yet all show the menu as before.
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');const ROOT=path.resolve(__dirname,'..','..');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
await ctx.route('http://critical.test/**',r=>{const u=new URL(r.request().url());let f=path.join(ROOT,decodeURIComponent(u.pathname));if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});const ext=path.extname(f),ct={'.html':'text/html','.js':'application/javascript','.txt':'text/plain','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'}[ext]||'application/octet-stream';r.fulfill({status:200,contentType:ct,body:fs.readFileSync(f)})});
await ctx.route(/^https?:\/\/(?!critical\.test)/,r=>r.abort());
// the private lock (gate.js) covers the real pages: mark this throwaway browser as already unlocked
await ctx.addInitScript(()=>{try{localStorage.setItem('critical_gate',JSON.stringify({ok:true,at:Date.now()}))}catch(e){}});
const log=[];const page=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>log.push('pageerror '+e.message.slice(0,150)));return p};
const ready=p=>p.waitForFunction(()=>typeof window.OPENQ==='object'&&typeof window.showPage==='function',null,{timeout:20000});
const say=(k,ok,x)=>console.log(k+': '+(ok?'ok':'BAD')+(x?' ('+x+')':''));

// no lessons done yet: the menu shows as normal
let p=await page();await p.goto('http://critical.test/index.html');await p.waitForTimeout(800);
say('new user sees the menu',/index\.html$/.test(p.url()),p.url().replace(/.*\//,''));await p.close();

// do a few lessons (through the test copy, which shares localStorage with the real app here)
p=await page();await p.goto('http://critical.test/tests/.out/smart_copy.html');await p.waitForFunction(()=>typeof window.__T==='function',null,{timeout:20000});
await p.evaluate(()=>{const t=__T();t.UNITS[0].lessons.slice(0,3).forEach(l=>{t.S.done[l.id]=1});t.save();localStorage.setItem('critical_neo_seen','1')});await p.close();

// opening the app: straight into one question, with the #q taken off the address
p=await page();await p.goto('http://critical.test/index.html');await p.waitForURL(/critical\.html/,{timeout:5000}).catch(()=>{});await ready(p);await p.waitForTimeout(400);
let st=await p.evaluate(()=>({url:location.href.replace(/.*\//,''),open:!!document.querySelector('#player.open'),body:(document.querySelector('#pBody')||{}).innerText||'',bar:!!document.getElementById('oqPlan')&&!!document.getElementById('oqMenu')}));
say('launch opens a question',st.open&&st.url==='critical.html'&&st.body.length>10,st.url+' open='+st.open);
say('plan and menu buttons above it',st.bar);

// back to the menu from Critical: the menu stays
// the real app keeps closePlayer to itself, so use the buttons a person would
await p.click('#pClose');await p.evaluate(()=>document.getElementById('appsBtn').click());await p.waitForTimeout(1500);
say('back to the menu stays on the menu',/index\.html$|\/$/.test(p.url()),p.url().replace(/.*\//,''));await p.close();

// ?menu always shows the menu
p=await page();await p.goto('http://critical.test/index.html?menu');await p.waitForTimeout(800);say('?menu shows the menu',/index\.html\?menu$/.test(p.url()));await p.close();

// the finish screen counts the times you started by opening the app
p=await page();await p.goto('http://critical.test/tests/.out/smart_copy.html#q');await ready(p);await p.waitForTimeout(300);
st=await p.evaluate(()=>{const P=__T().P();if(!P||P.mode!=='one'||!P.launch)return {err:'no launch question: '+(P&&P.mode)};ONE.finish();const n=document.querySelector('#pBody .oqn');return {txt:n?n.textContent:'',c:localStorage.getItem('critical_open_q_count')}});
say('finish screen line',!st.err&&/opening Critical/.test(st.txt)&&st.c==='1',st.err||st.txt);

// the setting in Progress turns it off, and then opening the app shows the menu
await p.evaluate(()=>{closePlayer();showPage('review')});await p.waitForTimeout(300);
st=await p.evaluate(()=>{const s=document.getElementById('oqSel');if(!s)return 'no setting';s.value='off';s.onchange.call(s);return localStorage.getItem('critical_open_q')});
say('setting turns it off',st==='off',st);await p.close();
p=await page();await p.goto('http://critical.test/index.html');await p.waitForTimeout(1000);say('off: launch shows the menu',/index\.html$/.test(p.url()),p.url().replace(/.*\//,''));await p.close();

// a lesson part-way through is never interrupted by #q
p=await page();await p.goto('http://critical.test/tests/.out/smart_copy.html');await ready(p);
st=await p.evaluate(()=>{localStorage.removeItem('critical_open_q');const t=__T();t.startLesson(1,0);location.hash='q';return new Promise(r=>setTimeout(()=>r(t.P()&&t.P().mode!=='one'?'kept':'replaced '+(t.P()&&t.P().mode)),400))});
say('lesson in progress is kept',st==='kept',st);await p.close();

console.log(log.length?log.slice(0,6).join('\n'):'no page errors');await b.close()})();
