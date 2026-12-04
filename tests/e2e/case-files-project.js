// Case files feel like a project: the day briefing (memo + hypothesis), the field journal, time on the case,
// the day debrief (hypothesis verdict), the evidence locker, the deliverables tracker and the report written as a paper.
const {chromium}=require('playwright');const SP=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.goto('file://'+SP+'/smart_copy.html');await p.waitForTimeout(2500);
for(let k=0;k<4;k++){await p.evaluate(()=>{const m=document.querySelector('#modal.open');if(m){const bs=m.querySelectorAll('button');if(bs.length)bs[bs.length-1].click()}});await p.waitForTimeout(150)}
await p.evaluate(()=>document.querySelectorAll('.plban').forEach(x=>x.remove()));
// every case has a memo for every day
console.log('memos:',await p.evaluate(()=>{const bad=CF.CASES.filter(c=>c.track==='qm').filter(c=>{const m=CF.memos(c.id);return !m||m.length!==c.days.length||m.some(x=>!x.from||!x.subj||!x.body)}).map(c=>c.id);return bad.length?'missing for '+bad.join(', ')+' BAD':'all 7 cases × 7 days'}));
// the hub opens a fresh day with its briefing; the hypothesis is kept and Start opens the bench
console.log('briefing:',await p.evaluate(async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms)),c=CF.byId('qm2'),o=CF._st(c);o.vid='2026-01-01';o.s={};o.d={};o.V={};o.hy={};o.j={};o.tm={};CF._now(()=>new Date(2026,11,2,9));
 CF.hub(c);await sleep(150);document.querySelector('#cfx .cfday[data-d="0"]').click();await sleep(150);const B=document.querySelector('#cfx .cfbody'),memo=!!B.querySelector('.cfmemo .cfmb')&&B.querySelector('.cfmh').textContent.includes(CF.memos("qm2")[0].subj),kinds=B.querySelectorAll('.cfkinds span').length;
 const ta=B.querySelector('.cfhyp');ta.value='The vials glow in different colours because the dots are different sizes.';B.querySelector('.cfbgo').click();await sleep(150);const bench=!!document.querySelector('#cfx .cfcard')&&!!document.querySelector('#cfx .cfmain'),kept=(o.hy[0]||{}).h===ta.value;
 CF.hub(c);await sleep(100);document.querySelector('#cfx .cfday[data-d="0"]').click();await sleep(100);const direct=!!document.querySelector('#cfx .cfcard');
 return 'memo '+memo+', procedure kinds '+kinds+', bench opens '+bench+', hypothesis kept '+kept+', second visit goes straight to the bench '+direct+(!memo||!kinds||!bench||!kept||!direct?' BAD':'')}));
// the field journal saves per day and sits after the step (so the step's own inputs come first)
console.log('journal:',await p.evaluate(async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms)),c=CF.byId('qm2'),o=CF._st(c);CF.play(c,0,1);await sleep(150);const J=document.querySelector('#cfx .cfside .cfjr'),side=document.querySelector('#cfx .cfplay').compareDocumentPosition(J)&Node.DOCUMENT_POSITION_FOLLOWING;
 J.value='Check the band gap units tomorrow.';J.dispatchEvent(new Event('input',{bubbles:true}));await sleep(900);const saved=o.j[0]===J.value;CF.play(c,0,2);await sleep(150);const back=document.querySelector('#cfx .cfjr').value===J.value;
 return 'saved '+saved+', still there on the next step '+back+', after the step '+!!side+(!saved||!back||!side?' BAD':'')}));
// time is counted per day, and long idle gaps count as at most 5 minutes
console.log('time:',await p.evaluate(async()=>{const c=CF.byId('qm2'),o=CF._st(c);o.tm={};const real=Date.now,t0=real();let fake=t0;Date.now=()=>fake;try{CF.play(c,0,1);fake+=40000;CF.play(c,0,2);fake+=3600000;CF.play(c,0,3);CF.close()}finally{Date.now=real}
 const t=o.tm[0]||0;return 'logged '+t+' s (expect 340), shown as "'+CF.fmtT(t)+'"'+(Math.abs(t-340)>2?' BAD':'')}));
// finishing a day opens the debrief: the hypothesis gets a verdict and a note, and the next day's briefing is one tap away
console.log('debrief:',await p.evaluate(async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms)),c=CF.byId('qm2'),o=CF._st(c),d=c.days[0];d.cards.forEach((_,i)=>{o.s['d0c'+i]={ok:1,r:1,h:0,w:0}});
 CF.play(c,0,d.cards.length-1);await sleep(150);document.querySelector('#cfx .cfmain').click();await sleep(200);const B=document.querySelector('#cfx .cfbody'),deb=!!B.querySelector('.cfdeb'),filed=!!o.d[0],hq=!!B.querySelector('.cfhq');
 B.querySelector('.cfhv [data-v="p"]').click();const ni=B.querySelector('.cfhn2');ni.value='Size sets the colour, but the shell matters too.';ni.dispatchEvent(new Event('input'));await sleep(700);const v=o.hy[0].v==='p'&&/Size sets/.test(o.hy[0].n);
 const T=new Date();CF._now(()=>new Date(T.getFullYear(),T.getMonth(),T.getDate()+1,10));/* finished days carry the real date */CF.debrief(c,0);await sleep(100);const nx=document.querySelector('#cfx .cfdnx');if(nx)nx.click();await sleep(150);const br=!!document.querySelector('#cfx .cfbrief');
 return 'debrief shown '+deb+', day filed '+filed+', hypothesis shown '+hq+', verdict and note saved '+v+', next briefing opens '+br+(!deb||!filed||!hq||!v||!br?' BAD':'')}));
// the hub: deliverables done/total, time logged and the evidence locker re-opens exhibits
console.log('hub:',await p.evaluate(async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms)),c=CF.byId('qm2');CF.hub(c);await sleep(300);const B=document.querySelector('#cfx .cfbody'),tr=B.querySelector('.cfstats.live'),steps=tr&&tr.querySelector('.cfsg div b').textContent;
 const lk=B.querySelectorAll('.cflk').length;B.querySelector('.cflk').click();await sleep(100);const rd=B.querySelector('.cfreader .cfprose'),txt=!!rd&&rd.textContent.length>40;B.querySelector('.cfrdx').click();const gone=!B.querySelector('.cfreader');
 return 'tracker '+steps+', locker documents '+lk+', reader opens '+txt+', closes '+gone+(!tr||!/^\d+\/\d+$/.test(steps)||!lk||!txt||!gone?' BAD':'')}));
// one investigation: the question bar and the board on the hub (findings, open questions, verdict pending), the bench says which finding a step builds, the verdict once the case is done
console.log('arc:',await p.evaluate(async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms)),c=CF.byId('qm2'),o=CF._st(c),N=c.days.length;CF.hub(c);await sleep(200);const B=document.querySelector('#cfx .cfbody'),bar=!!B.querySelector('.cfhero .cfinv .cfinq')&&B.querySelectorAll('.cfhero .cfinv .cfch i').length===N;
 const cards=B.querySelectorAll('.cfboard .cffd').length,pin=B.querySelectorAll('.cfboard .cffd.dn').length,pend=/Verdict pending · 1 of 7/.test((B.querySelector('.cfboard .cfvd')||{}).textContent||'');B.querySelector('.cfboard .cffd[data-fd="0"]').click();await sleep(150);
 const feed=/Building finding 1/.test((document.querySelector('#cfx .cfplay .cffeed')||{}).textContent||''),kick=/^DAY 1 · STEP \d+ OF \d+ · \S+.* · CASE STEP \d+ OF \d+/.test(document.querySelector('#cfx .cfcard .cfkick').textContent);
 const keep=Object.assign({},o.d);c.days.forEach((_,i)=>{o.d[i]=o.d[i]||'2026-12-01'});CF.hub(c);await sleep(200);const vd=document.querySelector('#cfx .cfboard .cfvd.dn'),ver=!!vd&&!/pending/.test(vd.textContent);CF.report(c);await sleep(150);const ans=/Answer to the question/.test(document.querySelector('#cfx .cfpaper').textContent)&&document.querySelectorAll('#cfx .cfpch li').length===N;o.d=keep;
 return 'bar '+bar+', board '+cards+' findings ('+pin+' pinned), verdict pending '+pend+', bench feed '+feed+', case step in kicker '+kick+', verdict shown '+ver+', report answer '+ans+(!bar||cards!==N||pin!==1||!pend||!feed||!kick||!ver||!ans?' BAD':'')}));
// the report reads like a paper: abstract, numbered sections, the hypothesis table, field notes, a conclusion
console.log('paper:',await p.evaluate(async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms)),c=CF.byId('qm2'),o=CF._st(c);CF.report(c);await sleep(150);const P=document.querySelector('#cfx .cfpaper'),h=P?[...P.querySelectorAll('h2')].map(x=>x.textContent.replace(/^\d+\.\s*/,'')):[];
 const want=['Abstract','Method','Hypotheses','Results','Field notes','Conclusion'],miss=want.filter(w=>!h.includes(w)),stats=!!document.querySelector('#cfx .cfrstats'),hyp=!!P&&/Partly supported/.test(P.textContent),jr=!!P&&/band gap units/.test(P.textContent);CF._now(null);CF.close();
 return 'sections '+h.join(' · ')+', hypotheses '+hyp+', journal '+jr+', stats '+stats+(miss.length||!stats||!hyp||!jr?' missing '+miss.join(',')+' BAD':'')}));
console.log('errs',errs);await b.close()})();
