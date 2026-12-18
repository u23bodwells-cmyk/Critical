/* The lesson ID lists in index.html (var LVL, between the LESSON_IDS markers) must match the app's UNITS.
   Regenerate with: python3 tools/build.py */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const SP=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.goto('file://'+SP+'/smart_copy.html');await p.waitForTimeout(2500);
const app=await p.evaluate(()=>{const o={};__T().UNITS.forEach(u=>{const k=u.track||'maths',l=u.level||1;((o[k]=o[k]||{})[l]=o[k][l]||[]).push(...u.lessons.map(x=>x.id))});return o});
const s=fs.readFileSync(path.join(__dirname,'..','..','index.html'),'utf8');
const m=s.match(/LESSON_IDS:BEGIN[^\n]*\n[\s\S]*?var LVL=(\{[^\n]*?\});\s*\n\/\*LESSON_IDS:END\*\//);
const res=[];
if(!m)res.push('no LVL between LESSON_IDS markers in index.html');
else{const menu=JSON.parse(m[1]);
 const tracks=new Set([...Object.keys(app),...Object.keys(menu)]);
 tracks.forEach(k=>{const a=new Set();Object.values(app[k]||{}).forEach(v=>v.forEach(x=>a.add(x)));
  const mn=new Set((menu[k]||'').split(/[;,]/).filter(Boolean));
  const miss=[...a].filter(x=>!mn.has(x)),extra=[...mn].filter(x=>!a.has(x));
  if(miss.length||extra.length)res.push(k+': missing from menu '+miss.join(',')+' | extra in menu '+extra.join(','));
  const ml=(menu[k]||'').split(';').map(x=>x.split(',').filter(Boolean).join(','));
  const al=Object.keys(app[k]||{}).map(Number).sort((x,y)=>x-y).map(l=>app[k][l].join(','));
  if(!miss.length&&!extra.length&&JSON.stringify(ml)!==JSON.stringify(al))res.push(k+': same IDs but different level split or order')})}
console.log('problems:',res.length?res.join('\n'):'none');
console.log('errs',errs);await b.close()})();
