/* ===== Case verdict: your first guess, the suspects the case rules out, and the verdict you deliver ===== */
/* Reads three optional fields of a CASEARC: suspects:[{t, day, why}] (rival explanations, ruled out when Day `day`,
   0-based, is done), vk:[[label,[keywords],finding]] with vneed and vmin (the key ideas a verdict is judged on).
   st(c).gut = {t, at}: a one-line first guess, asked on the Day 1 briefing and on the empty board.
   st(c).vd = {t, res, found, at}: the student's verdict. Once submitted it is THE case verdict, then it is judged
   right / partly / wrong against vk and the official verdict is shown for comparison. 1595 calls these helpers
   for the board, the briefing, the debrief and the report; cases without an arc show nothing new. */
var CASEV=(function(){
 function E(s){return CF.esc(s)}
 function arc(c){var a=c&&CASE_ARCS[c.id];return a&&a.findings&&a.findings.length?a:null}
 function strip(h){var d=document.createElement('div');d.innerHTML=h||'';return d.textContent}
 function words(t){return (String(t||'').trim().match(/\S+/g)||[]).length}
 var RES={right:['r','✓ RIGHT','Right'],partly:['p','◐ PARTLY RIGHT','Partly right'],wrong:['w','✗ WRONG','Wrong']},XP={right:50,partly:30,wrong:10};
 function badge(res){var r=RES[res]||RES.wrong;return '<span class="cfvbadge '+r[0]+'">'+r[1]+'</span>'}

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
 function judge(c,t){var a=arc(c),vk=a.vk||[],f=CF.keyFound(t,vk),k=f.filter(Boolean).length,need=a.vneed||Math.ceil(vk.length*0.6);
  return {res:k>=need?'right':k>=Math.max(1,Math.ceil(need/2))?'partly':'wrong',found:vk.filter(function(_,i){return f[i]}).map(function(v){return v[0]}),f:f,k:k,need:need}}

 /* the verdict card on the board (only once the case is done) */
 function vcard(c){var a=arc(c),vd=CF._st(c).vd;
  return '<button type="button" class="cfvd dn cfvgo'+(vd?' has':'')+'"><span class="cffh"><span class="cffn">V</span><span class="cffs">⚖ VERDICT</span></span>'+
   (vd?'<b>“'+E(vd.t.length>140?vd.t.slice(0,137)+'…':vd.t)+'”</b>'+badge(vd.res)+'<span class="cfafx">Your verdict · tap to compare</span>':'<b>✍ Write your verdict</b><span class="cfafx">All 7 findings are in. Answer the question in your own words.</span>')+'</button>'}

 /* the report's conclusion */
 function repHTML(c){var a=arc(c),o=CF._st(c),vd=o.vd,g=gutT(c);
  return (vd?'<p class="cfpans cfpyou"><b>Your verdict.</b> '+badge(vd.res)+' “'+E(vd.t)+'”</p><p class="cfpans cfpoff"><b>What the evidence shows.</b> '+a.verdict+'</p>':
   '<p class="cfpans cfpyou"><b>Your verdict</b> hasn\'t been delivered yet. <button type="button" class="cfbtn cfpvgo">✍ Deliver your verdict</button></p>')+
   (g?'<p class="cfpgut"><b>Your first guess</b>, before any evidence: “'+E(g)+'”</p>':'')}

 /* the verdict screen */
 function open(c){var a=arc(c);if(!a)return;var x=CF._open(),o=CF._st(c);CF._stop();CF._head(c,'⚖ Verdict');var B=x.querySelector('.cfbody'),vd=o.vd,g=gutT(c),S=sus(c)||[];
  var ref='<div class="cfvref"><div><div class="cfpt">YOUR FIRST GUESS</div><p>'+(g?'“'+E(g)+'”':'<i>none recorded</i>')+'</p></div>'+
   '<div><div class="cfpt">PINNED FINDINGS</div><ol>'+a.findings.map(function(f,i){return '<li'+(CF.dayDone(c,i)?'':' class="op"')+'>'+(CF.dayDone(c,i)?'✓ ':'? ')+E(f.t)+'</li>'}).join('')+'</ol></div>'+
   (S.length?'<div><div class="cfpt">RULED OUT</div><ul>'+S.map(function(s){return out(c,s)?'<li>✗ <s>'+E(s.t)+'</s></li>':'<li class="op">? '+E(s.t)+'</li>'}).join('')+'</ul></div>':'')+'</div>';
  var q='<div class="cfvq"><span>THE QUESTION</span>'+E(a.q)+'</div>';
  if(vd){var j=judge(c,vd.t),vk=a.vk||[],r=RES[vd.res]||RES.wrong;
   B.innerHTML='<div class="cfwrap cfvdw"><div class="cfkick">VERDICT · CASE FILE '+E(c.code)+'</div><h1>The case verdict</h1>'+q+
    '<div class="cfvcase '+r[0]+'"><div class="cfpt">⚖ CASE VERDICT · DELIVERED BY YOU</div><blockquote>“'+E(vd.t)+'”</blockquote><div class="cfvstamp '+r[0]+'">'+r[1]+'</div></div>'+
    '<div class="cfpanel cfvjudge"><div class="cfpt">HOW IT WAS JUDGED · '+j.k+' OF '+vk.length+' KEY IDEAS ('+j.need+' NEEDED)</div><ul class="cfcon">'+vk.map(function(v,i){return j.f[i]?'<li class="y">✓ '+E(v[0])+'</li>':'<li class="n">○ Missed: '+E(v[0])+(v[2]!=null?' <small>· see Finding '+(v[2]+1)+'</small>':'')+'</li>'}).join('')+'</ul></div>'+
    '<div class="cfpanel cfvoff"><div class="cfpt">WHAT THE EVIDENCE ACTUALLY SHOWS</div><p>'+a.verdict+'</p></div>'+
    '<div class="cfpanel cfvchg"><div class="cfpt">HOW YOUR THINKING CHANGED</div><div class="cfvtwo"><div><span>YOUR FIRST GUESS</span>'+(g?'“'+E(g)+'”':'<i>none recorded</i>')+'</div><div class="now"><span>YOUR VERDICT</span>“'+E(vd.t)+'”</div></div></div>'+
    '<div class="cfbtnrow"><button type="button" class="cfbtn cfvback">Back to the case file</button><button type="button" class="cfbtn pri cfvrep">📄 Read your case report</button></div></div>';
   B.querySelector('.cfvrep').onclick=function(){CF.report(c)}}
  else{var min=a.vmin||25;
   B.innerHTML='<div class="cfwrap cfvdw"><div class="cfkick">VERDICT · CASE FILE '+E(c.code)+'</div><h1>Deliver your verdict</h1>'+q+ref+
    '<label class="cfvl" for="cfvta">Answer the question in your own words, using your findings</label><textarea id="cfvta" class="cfvta" rows="5" placeholder="My verdict is…"></textarea><p class="cfsmall cfvwc"></p><div class="cfvmsg" role="status"></div>'+
    '<p class="cfsmall">Once delivered, it\'s locked in as the case verdict. Then you\'ll see how it compares with the evidence.</p>'+
    '<div class="cfbtnrow"><button type="button" class="cfbtn cfvback">Back to the case file</button><button type="button" class="cfbtn pri cfvsub">⚖ Deliver verdict</button></div></div>';
   var ta=B.querySelector('.cfvta'),wc=B.querySelector('.cfvwc'),msg=B.querySelector('.cfvmsg');ta.value=o.vdraft||'';
   function cnt(){wc.textContent=words(ta.value)+' words (at least '+min+')'}cnt();
   ta.oninput=function(){cnt();o.vdraft=ta.value;clearTimeout(ta._t);ta._t=setTimeout(save,600)};
   B.querySelector('.cfvsub').onclick=function(){var t=ta.value.trim(),n=words(t);if(n<min){msg.innerHTML='Keep writing: '+n+' of '+min+' words. Say what the answer is and which findings show it.';return}
    if(o.vd)return open(c);var j=judge(c,t);o.vd={t:t,res:j.res,found:j.found,at:today()};delete o.vdraft;save();var xp=XP[j.res];try{addXP(xp)}catch(e){}
    try{toast('⚖','Verdict delivered: +'+xp+' XP',RES[j.res][2])}catch(e){}open(c)}}
  B.querySelector('.cfvback').onclick=function(){CF.hub(c)};B.scrollTop=0}

 var css=document.createElement('style');css.textContent=`
.cfgut{display:block;margin:10px 0 12px;font-size:13.5px;color:#cfe6ff}.cfgut span{display:block;margin-bottom:5px}.cfgut em{color:#8aa0c0;font-style:normal}
.cfguti{display:block;width:100%;box-sizing:border-box;background:rgba(2,8,20,.75);color:#e6f1ff;border:1px dashed rgba(255,181,71,.55);border-radius:8px;padding:9px 10px;font:15px/1.4 system-ui,sans-serif}.cfguti:focus{outline:none;border-style:solid;border-color:#ffb547}
.cfbrief .cfgut{padding:10px 12px;border-radius:10px;background:rgba(255,181,71,.05);border:1px solid rgba(255,181,71,.2)}
.cfgutv{margin:-4px 0 10px;font-size:14px;color:#ffe1b0;font-style:italic}.cfgutv span,.cfsul,.cfvq span,.cfvtwo span,.cfvstamp{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.1em;font-style:normal}
.cfgutv span{font-size:10px;color:#ffb547;margin-right:8px}
.cfsus{margin:0 0 12px;padding:8px 10px;border-radius:10px;background:rgba(255,95,95,.04);border:1px solid rgba(255,120,120,.22)}
.cfsul{display:block;font-size:10px;color:#ff9d9d;margin-bottom:5px}
.cfsus ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}
.cfsus li{font-size:12.5px;line-height:1.35;padding:4px 9px;border-radius:999px;border:1px dashed rgba(255,181,71,.5);color:#ffe1b0}
.cfsus li.out{border:1px solid rgba(255,120,120,.3);border-radius:8px;color:#8aa0c0;background:rgba(0,0,0,.18)}
.cfsus li.out b{color:#ff9d9d;font-weight:600}.cfsus li.out s{text-decoration-thickness:2px;text-decoration-color:rgba(255,120,120,.85)}
.cfvd.cfvgo{cursor:pointer;animation:cfvglow 2.2s ease-in-out infinite}.cfvd.cfvgo.has{animation:none}.cfvd.cfvgo:hover{filter:brightness(1.15)}
@keyframes cfvglow{50%{box-shadow:0 0 30px rgba(255,181,71,.45)}}
.cfvbadge{align-self:flex-start;display:inline-block;padding:2px 8px;border-radius:6px;font:700 10.5px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.08em;vertical-align:middle}
.cfvbadge.r{background:rgba(74,222,128,.18);color:#4ade80;border:1px solid rgba(74,222,128,.5)}.cfvbadge.p{background:rgba(255,181,71,.16);color:#ffb547;border:1px solid rgba(255,181,71,.5)}.cfvbadge.w{background:rgba(255,95,95,.16);color:#ff7a7a;border:1px solid rgba(255,95,95,.5)}
.cfvdw{max-width:860px}.cfvdw h1{margin:4px 0 10px}
.cfvq{margin:0 0 12px;padding:10px 12px;border-left:3px solid #7ef9ff;border-radius:8px;background:rgba(4,14,32,.72);font-size:17px;font-weight:700;color:#fff;line-height:1.3}.cfvq span{display:block;font-size:10px;font-weight:400;color:#ffb547;margin-bottom:3px}
.cfvref{display:grid;grid-template-columns:1fr 1.4fr 1fr;gap:10px;margin:0 0 14px;font-size:12.5px;color:#b8cce6}.cfvref>div{padding:8px 10px;border:1px solid rgba(95,212,255,.18);border-radius:10px;background:rgba(7,18,38,.6)}
.cfvref .cfpt{margin:0 0 4px;font-size:10px}.cfvref p{margin:0;color:#ffe1b0}.cfvref ol,.cfvref ul{list-style:none;margin:0;padding:0}.cfvref li{margin:2px 0;line-height:1.3}.cfvref ol li{color:#b8f5cf}.cfvref ul li{color:#ff9d9d}.cfvref li.op{color:#8aa0c0;opacity:.7}
.cfvl{display:block;font-weight:700;color:#e8f4ff;margin:0 0 6px}
.cfvta{display:block;width:100%;box-sizing:border-box;background:rgba(2,8,20,.75);color:#e6f1ff;border:1px solid rgba(255,181,71,.5);border-radius:10px;padding:12px;font:16px/1.5 system-ui,sans-serif;resize:vertical}.cfvta:focus{outline:none;border-color:#ffb547;box-shadow:0 0 0 2px rgba(255,181,71,.2)}
.cfvmsg{color:#ffb547;font-size:14px;min-height:1px}
.cfvcase{position:relative;margin:0 0 14px;padding:16px 16px 14px;border-radius:14px;border:2px solid;background:rgba(7,18,38,.75)}
.cfvcase.r{border-color:#4ade80;box-shadow:0 0 24px rgba(74,222,128,.18)}.cfvcase.p{border-color:#ffb547;box-shadow:0 0 24px rgba(255,181,71,.18)}.cfvcase.w{border-color:#ff6b6b;box-shadow:0 0 24px rgba(255,95,95,.18)}
.cfvcase .cfpt{color:#cfe6ff}.cfvcase blockquote{margin:0;padding-right:150px;font-size:17px;line-height:1.45;color:#fff}
.cfvstamp{position:absolute;right:14px;top:14px;padding:6px 10px;border:3px solid;border-radius:8px;font-size:15px;font-weight:800;transform:rotate(-6deg);animation:cfvslam .45s cubic-bezier(.2,1.6,.4,1) both .1s}
.cfvstamp.r{color:#4ade80}.cfvstamp.p{color:#ffb547}.cfvstamp.w{color:#ff6b6b}
@keyframes cfvslam{0%{opacity:0;transform:rotate(-6deg) scale(2.2)}100%{opacity:1;transform:rotate(-6deg)}}
@media (prefers-reduced-motion:reduce){.cfvstamp,.cfvd.cfvgo{animation:none}}
.cfvjudge,.cfvoff,.cfvchg{margin:0 0 12px}.cfvjudge .cfcon{display:flex;flex-wrap:wrap;gap:6px;margin:0}.cfvjudge .cfcon li{margin:0;padding:3px 9px;border-radius:999px;font-size:13.5px;border:1px solid rgba(74,222,128,.4);background:rgba(74,222,128,.07)}.cfvjudge .cfcon li.n{border:1px dashed rgba(255,120,120,.45);background:rgba(255,95,95,.05);color:#ffb0b0}.cfvjudge small{color:#8aa0c0}.cfvoff p{margin:0;font-size:15px;line-height:1.45;color:#e8f4ff}.cfvoff .cfpt{color:#ffb547}
.cfvtwo{display:grid;grid-template-columns:1fr 1fr;gap:10px}.cfvtwo>div{padding:10px;border-radius:10px;border:1px dashed rgba(138,160,192,.5);color:#b8cce6;font-size:14px;line-height:1.4}.cfvtwo>div.now{border:1px solid rgba(126,249,255,.5);color:#fff}
.cfvtwo span{display:block;font-size:10px;color:#8aa0c0;margin-bottom:4px}.cfvtwo .now span{color:#7ef9ff}
.cfpyou .cfvbadge{margin:0 4px}.cfpaper .cfvbadge.r{color:#11632f;background:#dff3e5;border-color:#11632f}.cfpaper .cfvbadge.p{color:#7a4a00;background:#fbecd2;border-color:#7a4a00}.cfpaper .cfvbadge.w{color:#8a1c1c;background:#f8dede;border-color:#8a1c1c}.cfpgut{font-style:italic;opacity:.85}
@media (max-width:640px){.cfvref{grid-template-columns:1fr}.cfvtwo{grid-template-columns:1fr}.cfvcase blockquote{padding-right:0;font-size:16px}.cfvstamp{position:static;display:inline-block;margin-top:10px}.cfvq{font-size:15px}}
@media print{.cfpvgo{display:none}.cfvbadge{border:1px solid #000;color:#000;background:none}}
`;document.head.appendChild(css);
 return {arc:arc,gutBox:gutBox,gutShow:gutShow,gutT:gutT,bindGut:bindGut,susHTML:susHTML,vcard:vcard,repHTML:repHTML,open:open,judge:judge,strip:strip};
})();
try{window.CASEV=CASEV}catch(_){}
/* the finale gets a way straight to the verdict */
if(typeof GOAL!=='undefined'&&GOAL.finale){var finale_v=GOAL.finale;GOAL.finale=function(c){var r=finale_v.apply(this,arguments);try{var a=CASEV.arc(c),row=a&&document.querySelector('#cfx .cffin .cffw .cfbtnrow');
 if(row&&!row.querySelector('.cffvd')){var b=document.createElement('button');b.type='button';b.className='cfbtn pri cffvd';b.textContent=CF._st(c).vd?'⚖ See your verdict':'✍ Deliver your verdict';row.insertBefore(b,row.firstChild);
  var rp=row.querySelector('.cffrep');if(rp)rp.classList.remove('pri');
  b.onclick=function(){var sk=document.querySelector('#cfx .cfskip');if(sk&&sk.style.display!=='none')sk.click();CASEV.open(c)}}}catch(e){}return r}}
