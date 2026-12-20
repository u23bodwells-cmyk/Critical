/* ===== Case verdict: your first guess, the suspects the case rules out, and the verdict you deliver ===== */
/* Reads three optional fields of a CASEARC: suspects:[{t, day, why}] (rival explanations, ruled out when Day `day`,
   0-based, is done), vk:[[label,[keywords],finding]] with vneed and vmin (the key ideas a verdict is judged on).
   st(c).gut = {t, at}: a one-line first guess, asked on the Day 1 briefing and on the empty board.
   st(c).vd = {t, res, found, at}: the student's verdict. Once submitted it is THE case verdict, then it is judged
   right / partly / wrong against vk and the official verdict is shown for comparison. 1595 calls these helpers
   for the board, the briefing, the debrief and the report; cases without an arc show nothing new. */
/* Claude as examiner: the verdict goes to the marker page by copy and paste, and its sealed CFV1: code comes back the same way */
var CASEV_MARKER='https://claude.ai/artifact/KvNnYq3gxSCWwYGkU4jmfv';
var CASEV=(function(){
 function E(s){return CF.esc(s)}
 function arc(c){var a=c&&CASE_ARCS[c.id];return a&&a.findings&&a.findings.length?a:null}
 function strip(h){var d=document.createElement('div');d.innerHTML=h||'';return d.textContent}
 function words(t){return (String(t||'').trim().match(/\S+/g)||[]).length}
 var RES={right:['r','✓ RIGHT','Right'],partly:['p','≈ PARTLY RIGHT','Partly right'],wrong:['w','✗ WRONG','Wrong']},XP={right:50,partly:30,wrong:10};
 function badge(res,vd){if(vd&&vd.wait)return '<span class="cfvbadge a"> AWAITING THE EXAMINER</span>';var r=RES[res]||RES.wrong;return '<span class="cfvbadge '+r[0]+'">'+r[1]+'</span>'}
 function byTag(vd){return vd&&vd.by==='claude'?' <span class="cfvby"> Marked by Claude</span>':''}

 /* your first guess */
 function gutT(c){var g=CF._st(c).gut;return g&&g.t?g.t:''}
 function gutBox(c,cls){return '<label class="cfgut '+(cls||'')+'"><span>Your first answer to the question: <em>just a guess, before any evidence</em></span><input type="text" class="cfguti" maxlength="160" placeholder="My guess is…" value="'+E(gutT(c))+'"></label>'}
 function gutShow(c){var t=gutT(c);return t?'<div class="cfgutv"><span>YOUR FIRST GUESS</span>“'+E(t)+'”</div>':''}
 function bindGut(root,c){var i=root&&root.querySelector('.cfguti');if(!i||i._b)return;i._b=1;
  function keep(){var o=CF._st(c),v=i.value.trim();if(v){o.gut={t:v,at:(o.gut&&o.gut.at)||today()}}else delete o.gut;save()}
  i.addEventListener('input',function(){clearTimeout(i._t);i._t=setTimeout(keep,500)});i.addEventListener('change',keep);i.addEventListener('blur',keep)}

 /* suspects */
 function sus(c){var a=arc(c);return a&&a.suspects&&a.suspects.length?a.suspects:null}
 function out(c,s){return CF.dayDone(c,s.day)}
 function susHTML(c){var S=sus(c);if(!S)return '';var n=S.filter(function(s){return out(c,s)}).length;
  return '<div class="cfsus"><span class="cfsul">SUSPECTS · '+n+' OF '+S.length+' RULED OUT</span><ul>'+S.map(function(s){return out(c,s)?'<li class="out"><b><s>✗ '+E(s.t)+'</s></b><span> · ruled out Day '+(s.day+1)+': '+E(s.why)+'</span></li>':'<li class="op"><b>? '+E(s.t)+'</b></li>'}).join('')+'</ul></div>'}

 /* marking */
 /* an idea counts if the text makes the point (CF.keyFound reads meaning, not keywords) or the student showed which sentence does
    (cov: {idea: sentence}); a verdict that states the opposite of a main idea is wrong whatever else it gets */
 function isMain(v){var sp=v[3];return !!sp&&(sp.length!=null?sp:[sp]).some(function(p){return p.main})}
 function judge(c,t,cov){var a=arc(c),vk=a.vk||[],f0=CF.keyFound(t,vk),need=a.vneed||Math.ceil(vk.length*0.6);cov=cov||{};
  var f=vk.map(function(_,i){return !!f0[i]||cov[i]!=null}),k=f.filter(Boolean).length,bad=vk.some(function(v,i){return !f[i]&&f0.x&&f0.x[i]&&isMain(v)});
  return {res:bad?'wrong':k>=need?'right':k>=Math.max(1,Math.ceil(need/2))?'partly':'wrong',found:vk.filter(function(_,i){return f[i]}).map(function(v){return v[0]}),f:f,k:k,need:need,bad:bad}}
 /* XP tops up to the grade's amount and is never given twice */
 function topUp(vd){if(vd.xp==null)vd.xp=vd.wait?XP.wrong:XP[vd.res]||0;var add=(XP[vd.res]||0)-vd.xp;if(add>0){vd.xp+=add;try{addXP(add)}catch(e){}return add}return 0}
 function hash(s){s=String(s).trim().replace(/\s+/g,' ');var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(36)}
 function payload(c){var a=arc(c),vd=CF._st(c).vd;return 'CRITICAL-VERDICT v1\n'+JSON.stringify({id:c.id,code:c.code,title:c.title,q:a.q,official:strip(a.verdict),ideas:(a.vk||[]).map(function(v){return v[0]}),need:a.vneed,findings:a.findings.map(function(f){return f.s}),v:vd.t})}
 function decode(code){var m=/^CFV1:([A-Za-z0-9_\-]+)=*$/.exec(String(code||'').replace(/\s+/g,''));if(!m)return null;var b=m[1].replace(/-/g,'+').replace(/_/g,'/');while(b.length%4)b+='=';
  try{var d=JSON.parse(decodeURIComponent(escape(atob(b))));return d&&typeof d==='object'?d:null}catch(e){return null}}
 /* returns '' when Claude's marking was applied, else why not */
 function applyCode(c,code){var o=CF._st(c),vd=o.vd,a=arc(c),d=decode(code);if(!vd)return 'Deliver your verdict first.';
  if(!d||!RES[d.r]||!Array.isArray(d.k))return 'That isn\'t a complete marking code: copy the whole line, starting CFV1:';
  if(d.id!==c.id)return 'That code is for a different case.';if(d.h!==hash(vd.t))return 'That code was made for a different verdict, not the one you delivered.';
  vd.res=d.r;vd.k=(a.vk||[]).map(function(_,i){return !!d.k[i]});vd.found=(a.vk||[]).filter(function(_,i){return vd.k[i]}).map(function(v){return v[0]});vd.ai={r:d.r,f:String(d.f||''),at:today()};vd.by='claude';
  var add=topUp(vd);delete vd.wait;save();if(add)try{toast('✦','Marked by Claude: +'+add+' XP',RES[d.r][2])}catch(e){}return ''}
 /* copy the verdict and open the marker, inside the tap */
 function send(c,box){var txt=payload(c),st=box.querySelector('.cfvst'),line='Paste it into the marker, then paste the code it gives you back here.';
  function fall(){st.innerHTML='Copy this, then open the marker. '+line+'<textarea class="cfvpay" readonly rows="3"></textarea><button type="button" class="cfbtn cfvcopy">Copy</button>';var ta=st.querySelector('.cfvpay');ta.value=txt;
   st.querySelector('.cfvcopy').onclick=function(){ta.focus();ta.select();try{document.execCommand('copy')}catch(e){}try{navigator.clipboard.writeText(txt).catch(function(){})}catch(e){}}}
  st.innerHTML='Copying your verdict… '+line;
  try{navigator.clipboard.writeText(txt).then(function(){st.innerHTML='<b>Copied.</b> '+line},fall)}catch(e){fall()}
  try{window.open(CASEV_MARKER,'_blank')}catch(e){}}
 function aiBox(sendLabel){return '<div class="cfpanel cfvai"><div class="cfpt"> CLAUDE AS EXAMINER</div><div class="cfvsend"><button type="button" class="cfbtn cfvask">'+sendLabel+'</button><a class="cfvlink" href="'+CASEV_MARKER+'" target="_blank" rel="noopener">Open the marker ↗</a></div><div class="cfvst cfsmall" role="status"></div>'+
  '<label class="cfvpl"><span>Paste Claude\'s marking code</span><span class="cfvprow"><input type="text" class="cfvcode" placeholder="CFV1:…" autocomplete="off" spellcheck="false"><button type="button" class="cfbtn cfvapply">Apply</button></span></label><div class="cfvperr" role="status"></div></div>'}
 function bindAi(B,c){var box=B.querySelector('.cfvai');if(!box)return;box.querySelector('.cfvask').onclick=function(){send(c,box)};
  box.querySelector('.cfvapply').onclick=function(){var why=applyCode(c,box.querySelector('.cfvcode').value);if(why){box.querySelector('.cfvperr').textContent=why;return}open(c,{reveal:1})}}

 /* the verdict card on the board (only once the case is done) */
 function vcard(c){var a=arc(c),vd=CF._st(c).vd;
  return '<button type="button" class="cfvd dn cfvgo'+(vd?' has':'')+'"><span class="cffh"><span class="cffn">V</span><span class="cffs"> VERDICT</span></span>'+
   (vd?'<b>“'+E(vd.t.length>140?vd.t.slice(0,137)+'…':vd.t)+'”</b>'+badge(vd.res,vd)+'<span class="cfafx">Your verdict · tap to compare</span>':'<b> Write your verdict</b><span class="cfafx">All 7 findings are in. Answer the question in your own words.</span>')+'</button>'}

 /* the report's conclusion */
 function repHTML(c){var a=arc(c),o=CF._st(c),vd=o.vd,g=gutT(c);
  return (vd?'<p class="cfpans cfpyou"><b>Your verdict.</b> '+badge(vd.res)+byTag(vd)+' “'+E(vd.t)+'”</p><p class="cfpans cfpoff"><b>What the evidence shows.</b> '+a.verdict+'</p>':
   '<p class="cfpans cfpyou"><b>Your verdict</b> hasn\'t been delivered yet. <button type="button" class="cfbtn cfpvgo"> Deliver your verdict</button></p>')+
   (g?'<p class="cfpgut"><b>Your first guess</b>, before any evidence: “'+E(g)+'”</p>':'')}

 /* the verdict screen */
 function open(c,opt){var a=arc(c);if(!a)return;var x=CF._open(),o=CF._st(c);CF._stop();CF._head(c,' Verdict');var B=x.querySelector('.cfbody'),vd=o.vd,g=gutT(c),S=sus(c)||[];
  var ref='<div class="cfvref"><div><div class="cfpt">YOUR FIRST GUESS</div><p>'+(g?'“'+E(g)+'”':'<i>none recorded</i>')+'</p></div>'+
   '<div><div class="cfpt">PINNED FINDINGS</div><ol>'+a.findings.map(function(f,i){return '<li'+(CF.dayDone(c,i)?'':' class="op"')+'>'+(CF.dayDone(c,i)?'✓ ':'? ')+E(f.t)+'</li>'}).join('')+'</ol></div>'+
   (S.length?'<div><div class="cfpt">RULED OUT</div><ul>'+S.map(function(s){return out(c,s)?'<li>✗ <s>'+E(s.t)+'</s></li>':'<li class="op">? '+E(s.t)+'</li>'}).join('')+'</ul></div>':'')+'</div>';
  var q='<div class="cfvq"><span>THE QUESTION</span>'+E(a.q)+'</div>';
  var vh='<div class="cfkick">VERDICT · CASE FILE '+E(c.code)+'</div><h1>The case verdict</h1>'+q,back='<div class="cfbtnrow"><button type="button" class="cfbtn cfvback">Back to the case file</button><button type="button" class="cfbtn pri cfvrep"> Read your case report</button></div>';
  if(vd&&vd.wait){
   B.innerHTML='<div class="cfwrap cfvdw">'+vh+'<div class="cfvcase a"><div class="cfpt"> CASE VERDICT · DELIVERED BY YOU</div><blockquote>“'+E(vd.t)+'”</blockquote><div class="cfvawait"> Awaiting the examiner</div></div>'+
    aiBox(' Copy it and open the marker again')+'<p class="cfsmall cfvor">Or <button type="button" class="cfvinst">mark it here instead (instant)</button></p>'+back+'</div>';
   bindAi(B,c);B.querySelector('.cfvinst').onclick=function(){delete vd.wait;var add=topUp(vd);save();try{toast('⚖','Verdict marked'+(add?': +'+add+' XP':''),RES[vd.res][2])}catch(e){}open(c)};
   B.querySelector('.cfvrep').onclick=function(){CF.report(c)};
   if(opt&&opt.send)send(c,B.querySelector('.cfvai'))}
  else if(vd){var ai=vd.by==='claude',vk=a.vk||[],j=ai?{f:vk.map(function(_,i){return !!(vd.k&&vd.k[i])}),need:a.vneed||Math.ceil(vk.length*0.6)}:judge(c,vd.t,vd.cov),r=RES[vd.res]||RES.wrong,cov=vd.cov||{},rv=opt&&opt.reveal;j.k=j.f.filter(Boolean).length;
   B.innerHTML='<div class="cfwrap cfvdw">'+vh+
    '<div class="cfvcase '+r[0]+'"><div class="cfpt"> CASE VERDICT · DELIVERED BY YOU</div><blockquote>“'+E(vd.t)+'”</blockquote>'+(rv?'<div class="cfvawait cfvpause">The examiner\'s verdict…</div>':'')+'<div class="cfvstamp '+r[0]+(ai?' big':'')+(rv?' hid':'')+'">'+r[1]+(ai?'<small> Marked by Claude</small>':'')+'</div></div>'+
    '<div class="cfvrest"'+(rv?' style="display:none"':'')+'>'+(ai?'<div class="cfpanel cfvfb"><div class="cfpt"> CLAUDE\'S FEEDBACK</div><p></p></div>':'')+
    '<div class="cfpanel cfvjudge"><div class="cfpt">HOW IT WAS JUDGED · '+j.k+' OF '+vk.length+' KEY IDEAS ('+j.need+' NEEDED)</div><ul class="cfcon">'+vk.map(function(v,i){return j.f[i]?'<li class="y">✓ '+E(v[0])+(!ai&&cov[i]!=null?' <small>(you showed where)</small>':'')+'</li>':'<li class="n">○ Missed: '+E(v[0])+(v[2]!=null?' <small>· see Finding '+(v[2]+1)+'</small>':'')+(ai?'':' <button type="button" class="cfvcov" data-i="'+i+'">I covered this</button>')+'</li>'}).join('')+'</ul><div class="cfvpick"></div></div>'+
    '<div class="cfpanel cfvoff"><div class="cfpt">WHAT THE EVIDENCE ACTUALLY SHOWS</div><p>'+a.verdict+'</p></div>'+
    '<div class="cfpanel cfvchg"><div class="cfpt">HOW YOUR THINKING CHANGED</div><div class="cfvtwo"><div><span>YOUR FIRST GUESS</span>'+(g?'“'+E(g)+'”':'<i>none recorded</i>')+'</div><div class="now"><span>YOUR VERDICT</span>“'+E(vd.t)+'”</div></div></div>'+
    (ai?'':aiBox(' Get Claude to mark it'))+back+'</div></div>';
   if(ai)B.querySelector('.cfvfb p').textContent=vd.ai&&vd.ai.f||'';
   bindAi(B,c);
   /* "I covered this": tap the idea, then the sentence of your verdict that makes the point */
   [].forEach.call(B.querySelectorAll('.cfvcov'),function(bt){bt.onclick=function(){var i=+bt.dataset.i,pk=B.querySelector('.cfvpick');pk.innerHTML='<p class="cfsmall">Tap the sentence where you made the point: <b>'+E(vk[i][0])+'</b></p>'+CF.sents(vd.t).map(function(t,n){return '<button type="button" class="cfvsen" data-n="'+n+'">'+E(t)+'</button>'}).join('');
    [].forEach.call(pk.querySelectorAll('.cfvsen'),function(sb){sb.onclick=function(){vd.cov=vd.cov||{};vd.cov[i]=+sb.dataset.n;var jj=judge(c,vd.t,vd.cov);vd.res=jj.res;vd.found=jj.found;vd.k=jj.f;topUp(vd);save();open(c)}})}});
   if(rv){var go=function(){var st=B.querySelector('.cfvstamp'),ps=B.querySelector('.cfvpause'),re=B.querySelector('.cfvrest');if(ps)ps.remove();if(st)st.classList.remove('hid');if(re)re.style.display=''},rm=false;try{rm=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}if(rm)go();else setTimeout(go,1000)}
   B.querySelector('.cfvrep').onclick=function(){CF.report(c)}}
  else{var min=a.vmin||25;
   B.innerHTML='<div class="cfwrap cfvdw"><div class="cfkick">VERDICT · CASE FILE '+E(c.code)+'</div><h1>Deliver your verdict</h1>'+q+ref+
    '<label class="cfvl" for="cfvta">Answer the question in your own words, using your findings</label><textarea id="cfvta" class="cfvta" rows="5" placeholder="My verdict is…"></textarea><p class="cfsmall cfvwc"></p><div class="cfvmsg" role="status"></div>'+
    '<p class="cfsmall">Once delivered, it\'s locked in as the case verdict and copied for Claude to mark. <a class="cfvlink" href="'+CASEV_MARKER+'" target="_blank" rel="noopener">Open the marker ↗</a></p>'+
    '<div class="cfbtnrow"><button type="button" class="cfbtn cfvback">Back to the case file</button><button type="button" class="cfbtn pri cfvsub"> Deliver verdict</button></div></div>';
   var ta=B.querySelector('.cfvta'),wc=B.querySelector('.cfvwc'),msg=B.querySelector('.cfvmsg');ta.value=o.vdraft||'';
   function cnt(){wc.textContent=words(ta.value)+' words (at least '+min+')'}cnt();
   ta.oninput=function(){cnt();o.vdraft=ta.value;clearTimeout(ta._t);ta._t=setTimeout(save,600)};
   B.querySelector('.cfvsub').onclick=function(){var t=ta.value.trim(),n=words(t);if(n<min){msg.innerHTML='Keep writing: '+n+' of '+min+' words. Say what the answer is and which findings show it.';return}
    if(o.vd)return open(c);var j=judge(c,t);o.vd={t:t,res:j.res,found:j.found,k:j.f,at:today(),wait:1,xp:XP.wrong};delete o.vdraft;save();try{addXP(XP.wrong)}catch(e){}
    try{toast('⚖','Verdict delivered: +'+XP.wrong+' XP','Locked in')}catch(e){}open(c,{send:1})}}
  B.querySelector('.cfvback').onclick=function(){CF.hub(c)};B.scrollTop=0}

 var css=document.createElement('style');css.textContent=`
.cfgut{display:block;margin:10px 0 12px;font-size:13.5px;color:var(--t1,#ecebe8)}.cfgut span{display:block;margin-bottom:5px}.cfgut em{color:var(--t3,#6e7177);font-style:normal}
.cfguti{display:block;width:100%;box-sizing:border-box;background:rgba(2,8,20,.75);color:var(--t1,#ecebe8);border:1px dashed rgba(var(--acc-rgb,240,166,58),.55);border-radius:var(--r2,6px);padding:9px 10px;font:15px/1.4 system-ui,sans-serif}.cfguti:focus{outline:none;border-style:solid;border-color:var(--acc,#f0a63a)}
.cfbrief .cfgut{padding:10px 12px;border-radius:var(--r2,6px);background:rgba(var(--acc-rgb,240,166,58),.05);border:1px solid rgba(var(--acc-rgb,240,166,58),.2)}
.cfgutv{margin:-4px 0 10px;font-size:14px;color:var(--acc,#f0a63a);font-style:italic}.cfgutv span,.cfsul,.cfvq span,.cfvtwo span,.cfvstamp{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.1em;font-style:normal}
.cfgutv span{font-size:10px;color:var(--acc,#f0a63a);margin-right:8px}
.cfsus{margin:0 0 12px;padding:8px 10px;border-radius:var(--r2,6px);background:rgba(255,95,95,.04);border:1px solid rgba(255,120,120,.22)}
.cfsul{display:block;font-size:10px;color:var(--err,#ef6a5b);margin-bottom:5px}
.cfsus ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}
.cfsus li{font-size:12.5px;line-height:1.35;padding:4px 9px;border-radius:var(--r3,10px);border:1px dashed rgba(var(--acc-rgb,240,166,58),.5);color:var(--acc,#f0a63a)}
.cfsus li.out{border:1px solid rgba(255,120,120,.3);border-radius:var(--r2,6px);color:var(--t3,#6e7177);background:rgba(0,0,0,.18)}
.cfsus li.out b{color:var(--err,#ef6a5b);font-weight:600}.cfsus li.out s{text-decoration-thickness:2px;text-decoration-color:rgba(255,120,120,.85)}
.cfvd.cfvgo{cursor:pointer;animation:cfvglow 2.2s ease-in-out infinite}.cfvd.cfvgo.has{animation:none}.cfvd.cfvgo:hover{filter:brightness(1.15)}
@keyframes cfvglow{50%{box-shadow:0 0 30px rgba(var(--acc-rgb,240,166,58),.45)}}
.cfvbadge{align-self:flex-start;display:inline-block;padding:2px 8px;border-radius:var(--r2,6px);font:700 10.5px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.08em;vertical-align:middle}
.cfvbadge.r{background:rgba(95,196,138,.18);color:var(--ok,#5fc48a);border:1px solid rgba(95,196,138,.5)}.cfvbadge.p{background:rgba(var(--acc-rgb,240,166,58),.16);color:var(--acc,#f0a63a);border:1px solid rgba(var(--acc-rgb,240,166,58),.5)}.cfvbadge.w{background:rgba(255,95,95,.16);color:var(--err,#ef6a5b);border:1px solid rgba(255,95,95,.5)}
.cfvdw{max-width:860px}.cfvdw h1{margin:4px 0 10px}
.cfvq{margin:0 0 12px;padding:10px 12px;border-left:3px solid var(--acc,#f0a63a);border-radius:var(--r2,6px);background:rgba(4,14,32,.72);font-size:17px;font-weight:700;color:#fff;line-height:1.3}.cfvq span{display:block;font-size:10px;font-weight:400;color:var(--acc,#f0a63a);margin-bottom:3px}
.cfvref{display:grid;grid-template-columns:1fr 1.4fr 1fr;gap:10px;margin:0 0 14px;font-size:12.5px;color:var(--t2,#a7a9ad)}.cfvref>div{padding:8px 10px;border:1px solid rgba(var(--acc-rgb,240,166,58),.18);border-radius:var(--r2,6px);background:rgba(7,18,38,.6)}
.cfvref .cfpt{margin:0 0 4px;font-size:10px}.cfvref p{margin:0;color:var(--acc,#f0a63a)}.cfvref ol,.cfvref ul{list-style:none;margin:0;padding:0}.cfvref li{margin:2px 0;line-height:1.3}.cfvref ol li{color:#b8f5cf}.cfvref ul li{color:var(--err,#ef6a5b)}.cfvref li.op{color:var(--t3,#6e7177);opacity:.7}
.cfvl{display:block;font-weight:700;color:var(--t1,#ecebe8);margin:0 0 6px}
.cfvta{display:block;width:100%;box-sizing:border-box;background:rgba(2,8,20,.75);color:var(--t1,#ecebe8);border:1px solid rgba(var(--acc-rgb,240,166,58),.5);border-radius:var(--r2,6px);padding:12px;font:16px/1.5 system-ui,sans-serif;resize:vertical}.cfvta:focus{outline:none;border-color:var(--acc,#f0a63a);box-shadow:0 0 0 2px rgba(var(--acc-rgb,240,166,58),.2)}
.cfvmsg{color:var(--acc,#f0a63a);font-size:14px;min-height:1px}
.cfvcase{position:relative;margin:0 0 14px;padding:16px 16px 14px;border-radius:var(--r3,10px);border:2px solid;background:rgba(7,18,38,.75)}
.cfvcase.r{border-color:var(--ok,#5fc48a);box-shadow:0 0 24px rgba(95,196,138,.18)}.cfvcase.p{border-color:var(--acc,#f0a63a);box-shadow:0 0 24px rgba(var(--acc-rgb,240,166,58),.18)}.cfvcase.w{border-color:var(--err,#ef6a5b);box-shadow:0 0 24px rgba(255,95,95,.18)}
.cfvcase .cfpt{color:var(--t1,#ecebe8)}.cfvcase blockquote{margin:0;padding-right:150px;font-size:17px;line-height:1.45;color:#fff}
.cfvstamp{position:absolute;right:14px;top:14px;padding:6px 10px;border:3px solid;border-radius:var(--r2,6px);font-size:15px;font-weight:800;transform:rotate(-6deg);animation:cfvslam .45s cubic-bezier(.2,1.6,.4,1) both .1s}
.cfvstamp.r{color:var(--ok,#5fc48a)}.cfvstamp.p{color:var(--acc,#f0a63a)}.cfvstamp.w{color:var(--err,#ef6a5b)}
@keyframes cfvslam{0%{opacity:0;transform:rotate(-6deg) scale(2.2)}100%{opacity:1;transform:rotate(-6deg)}}
@media (prefers-reduced-motion:reduce){.cfvstamp,.cfvd.cfvgo{animation:none}}
.cfvjudge,.cfvoff,.cfvchg{margin:0 0 12px}.cfvjudge .cfcon{display:flex;flex-wrap:wrap;gap:6px;margin:0}.cfvjudge .cfcon li{margin:0;padding:3px 9px;border-radius:var(--r3,10px);font-size:13.5px;border:1px solid rgba(95,196,138,.4);background:rgba(95,196,138,.07)}.cfvjudge .cfcon li.n{border:1px dashed rgba(255,120,120,.45);background:rgba(255,95,95,.05);color:var(--err,#ef6a5b)}.cfvjudge small{color:var(--t3,#6e7177)}.cfvoff p{margin:0;font-size:15px;line-height:1.45;color:var(--t1,#ecebe8)}.cfvoff .cfpt{color:var(--acc,#f0a63a)}
.cfvtwo{display:grid;grid-template-columns:1fr 1fr;gap:10px}.cfvtwo>div{padding:10px;border-radius:var(--r2,6px);border:1px dashed rgba(138,160,192,.5);color:var(--t2,#a7a9ad);font-size:14px;line-height:1.4}.cfvtwo>div.now{border:1px solid rgba(var(--acc-rgb,240,166,58),.5);color:#fff}
.cfvtwo span{display:block;font-size:10px;color:var(--t3,#6e7177);margin-bottom:4px}.cfvtwo .now span{color:var(--acc,#f0a63a)}
.cfpyou .cfvbadge{margin:0 4px}.cfpaper .cfvbadge.r{color:#11632f;background:#dff3e5;border-color:#11632f}.cfpaper .cfvbadge.p{color:#7a4a00;background:#fbecd2;border-color:#7a4a00}.cfpaper .cfvbadge.w{color:#8a1c1c;background:#f8dede;border-color:#8a1c1c}.cfpgut{font-style:italic;opacity:.85}
.cfvbadge.a{background:rgba(var(--acc-rgb,240,166,58),.1);color:var(--acc,#f0a63a);border:1px solid rgba(var(--acc-rgb,240,166,58),.45)}
.cfvby{display:inline-block;padding:1px 7px;border-radius:var(--r2,6px);font:700 10.5px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#d8b4fe;border:1px solid rgba(216,180,254,.5);vertical-align:middle}
.cfvcase.a{border-color:var(--acc,#f0a63a);border-style:dashed}.cfvawait{margin-top:10px;font:700 13px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.1em;color:var(--acc,#f0a63a);animation:cfvpulse 1.4s ease-in-out infinite}
@keyframes cfvpulse{50%{opacity:.45}}
.cfvstamp.hid{visibility:hidden;animation:none}.cfvstamp.big{font-size:22px;padding:8px 14px;animation:cfvdrop .55s cubic-bezier(.2,1.6,.4,1) both}.cfvstamp small{display:block;font-size:10px;letter-spacing:.06em;color:#d8b4fe;margin-top:2px}
@keyframes cfvdrop{0%{opacity:0;transform:translateY(-60px) rotate(-14deg) scale(1.8)}100%{opacity:1;transform:rotate(-6deg)}}
.cfvai,.cfvfb{margin:0 0 12px}.cfvai .cfpt,.cfvfb .cfpt{color:#d8b4fe}.cfvfb p{margin:0;font-size:15px;line-height:1.45;color:#f3e8ff;white-space:pre-wrap}
.cfvsend{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:0 0 6px}.cfvlink{font-size:13px;color:var(--t1,#ecebe8);text-decoration:underline;text-underline-offset:3px}.cfvlink:hover{color:#fff}
.cfvst{margin:0 0 8px}.cfvpay{display:block;width:100%;box-sizing:border-box;margin:6px 0;background:rgba(2,8,20,.75);color:var(--t1,#ecebe8);border:1px solid rgba(216,180,254,.4);border-radius:var(--r2,6px);padding:6px;font:12px ui-monospace,Menlo,monospace}
.cfvpl span:first-child{display:block;font-size:13px;color:var(--t1,#ecebe8);margin:4px 0}.cfvprow{display:flex;gap:8px}.cfvcode{flex:1;min-width:0;background:rgba(2,8,20,.75);color:var(--t1,#ecebe8);border:1px solid rgba(216,180,254,.45);border-radius:var(--r2,6px);padding:8px;font:13px ui-monospace,Menlo,monospace}
.cfvperr{color:var(--err,#ef6a5b);font-size:13px;min-height:1px;margin-top:4px}.cfvor{margin:-4px 0 12px}.cfvinst{background:none;border:0;padding:0;color:var(--t1,#ecebe8);text-decoration:underline;font:inherit;cursor:pointer}
.cfvcov{margin-left:6px;padding:1px 8px;border-radius:var(--r3,10px);border:1px solid rgba(var(--acc-rgb,240,166,58),.5);background:rgba(var(--acc-rgb,240,166,58),.08);color:var(--acc,#f0a63a);font:12px system-ui,sans-serif;cursor:pointer}
.cfvpick{display:flex;flex-direction:column;gap:5px;margin-top:8px}.cfvpick p{margin:0}.cfvsen{text-align:left;padding:7px 10px;border-radius:var(--r2,6px);border:1px solid rgba(var(--acc-rgb,240,166,58),.35);background:rgba(4,14,32,.7);color:var(--t1,#ecebe8);font:14px/1.4 system-ui,sans-serif;cursor:pointer}.cfvsen:hover{border-color:var(--acc,#f0a63a)}
@media (prefers-reduced-motion:reduce){.cfvstamp.big,.cfvawait{animation:none}}
@media (max-width:640px){.cfvref{grid-template-columns:1fr}.cfvtwo{grid-template-columns:1fr}.cfvcase blockquote{padding-right:0;font-size:16px}.cfvstamp{position:static;display:inline-block;margin-top:10px}.cfvq{font-size:15px}}
@media print{.cfpvgo{display:none}.cfvbadge{border:1px solid #000;color:#000;background:none}}
`;document.head.appendChild(css);
 return {hash:hash,decode:decode,applyCode:applyCode,payload:payload,MARKER:CASEV_MARKER,arc:arc,gutBox:gutBox,gutShow:gutShow,gutT:gutT,bindGut:bindGut,susHTML:susHTML,vcard:vcard,repHTML:repHTML,open:open,judge:judge,strip:strip};
})();
try{window.CASEV=CASEV}catch(_){}
/* the finale gets a way straight to the verdict */
if(typeof GOAL!=='undefined'&&GOAL.finale){var finale_v=GOAL.finale;GOAL.finale=function(c){var r=finale_v.apply(this,arguments);try{var a=CASEV.arc(c),row=a&&document.querySelector('#cfx .cffin .cffw .cfbtnrow');
 if(row&&!row.querySelector('.cffvd')){var b=document.createElement('button');b.type='button';b.className='cfbtn pri cffvd';b.textContent=CF._st(c).vd?' See your verdict':' Deliver your verdict';row.insertBefore(b,row.firstChild);
  var rp=row.querySelector('.cffrep');if(rp)rp.classList.remove('pri');
  b.onclick=function(){var sk=document.querySelector('#cfx .cfskip');if(sk&&sk.style.display!=='none')sk.click();CASEV.open(c)}}}catch(e){}return r}}
