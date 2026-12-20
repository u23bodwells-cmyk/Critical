/* ===== Console layout: shell, rail, status bar ===== */
/* Desktop: the header becomes a left rail, the tabs a top bar, plus a live status bar. Phone: compact top rows. All under html.ctl; no controls are cloned. */
(function(){
 if(document.getElementById('ctlShell'))return;
 var R=document.documentElement;
 function ctl(){return R.classList.contains('ctl')}
 var X='html.ctl.ctl ',D='@media (min-width:900px){',P='@media (max-width:899px){';
 var LB={askpill:'Help',calcpill:'Calculator',stpill:'Timer',plpill:'Calendar',whatIf:'What if?',motPill:'Crates',scrPill:'Screens',syncPill:'Sync'};
 var css=[
 /* ---------- shared: labels, order ---------- */
 X+'.hdr-in>.brand{order:0}',
 X+'.hdr .pills{display:contents}',
 X+'#appsBtn{order:1}',X+'.hdr-in>.rl-h.t{order:10}',X+'.hdr-in>.rl-h.p{order:20}',
 X+'.askpill{order:11}',X+'.calcpill{order:12}',X+'.stpill{order:13}',X+'.plpill{order:14}',X+'#whatIf{order:15}',
 X+'#motPill{order:21}',X+'#scrPill{order:22}',X+'#syncPill{order:90}',
 X+'#themeBtn{display:none!important}',
 X+'#ctlStatus .si{cursor:default}',
 /* ---------- desktop ---------- */
 D+':root{--rail:200px;--sbar:32px;--tbar:56px}',
 '@media (min-width:900px) and (max-width:1199px){:root{--rail:168px}}',
 D+X+'.hdr{position:fixed;left:0;top:0;bottom:var(--sbar);width:var(--rail);z-index:30;background:var(--bg);border:0;border-right:1px solid var(--line);transform:none!important;transition:none;-webkit-backdrop-filter:none;backdrop-filter:none;overflow:visible}',
 D+X+'.hdr-in{max-width:none;margin:0;padding:0;gap:0;height:100%;min-height:0;flex-direction:column;flex-wrap:nowrap;align-items:stretch;overflow-y:auto;overflow-x:hidden;scrollbar-width:none}',
 D+X+'.hdr-in::-webkit-scrollbar{display:none}',
 D+X+'.hdr-in>.brand{height:var(--tbar);flex:none;padding:0 16px;gap:10px;align-items:center;border-bottom:1px solid var(--line);font-size:15px}',
 D+X+'.hdr-in>.brand .logo{width:22px;height:22px;flex:0 0 22px}',
 D+X+'.hdr-in>.brand span{display:inline}',
 D+X+'.rl-h{display:block;flex:none;margin-top:8px;padding:12px 16px 4px;border-top:1px solid var(--line);font:500 11px/16px var(--sans);letter-spacing:.01em;text-transform:none;color:var(--faint)}',
 D+X+'.rl-brk,'+X+'.ctlm-tick{display:none}',
 X+'#ctlStatus [hidden]{display:none!important}',
 D+X+'#streakPill,'+X+'#xpPill{display:none}',
 D+X+'.hdr :is(#appsBtn,.askpill,.calcpill,.stpill,.plpill,#whatIf,#motPill,#scrPill,#syncPill){display:flex;flex:none;width:100%;height:32px;min-width:0;padding:0 16px;gap:12px;align-items:center;justify-content:flex-start;border:0;border-radius:0;background:transparent;color:var(--muted);font:400 14px/20px var(--sans);text-align:left;position:relative;box-shadow:none;margin:0}',
 D+X+'#appsBtn{margin-top:8px}',
 D+X+'.hdr :is(#appsBtn,.askpill,.calcpill,.stpill,.plpill,#whatIf,#motPill,#scrPill,#syncPill):hover{background:#15181b;color:var(--text);border:0}',
 D+X+'.hdr :is(.askpill,.calcpill,.stpill,.plpill,#whatIf,#motPill,#scrPill,#syncPill)>svg,'+X+'#appsBtn>svg{width:16px;height:16px;flex:none;order:0}',
 X+'.askpill{font-size:0!important;gap:0!important}',
 X+'.askpill::before{margin-right:12px;content:"?";font:500 11px/14px var(--mono);width:16px;height:16px;flex:none;border:1.5px solid currentColor;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:inherit;box-sizing:border-box;font-size:10px}',
 D+X+'.hdr :is(.askpill,.calcpill,.stpill,.plpill,#whatIf,#motPill,#scrPill,#syncPill)::after{content:attr(data-rl);flex:1;order:1;font:400 14px/20px var(--sans);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
 D+X+'#whatIf>span{display:none}',
 '@media (min-width:900px) and (max-width:1199px){'+X+'#appsBtn .pl{display:inline!important;font-size:12px!important;white-space:nowrap}'+X+'.hdr :is(#appsBtn,.askpill,.calcpill,.stpill,.plpill,#whatIf,#motPill,#scrPill,#syncPill){padding:0 12px;gap:10px}'+X+'.hdr :is(.askpill,.calcpill,.stpill,.plpill,#whatIf,#motPill,#scrPill,#syncPill)::after{font-size:12px!important}}',
 D+X+'#appsBtn .pl{font:400 14px/20px var(--sans)}',
 D+X+'.stpill .stt,'+X+'.plpill .plc{order:2;font:400 12px/16px var(--mono);color:var(--muted)}',
 D+X+'.stpill .stt:empty,'+X+'.plpill .plc:empty{display:none}',
 D+X+'#motPill .mdot{position:static;order:2;width:auto;height:auto;min-width:0;padding:0;background:none;font:400 12px/16px var(--mono);color:var(--amber);overflow:visible}',
 D+X+'.plpill .pldot{position:static;order:2;width:6px;height:6px;background:var(--amber);font-size:0}',
 D+X+'#syncPill{margin-top:auto!important;height:40px;border-top:1px solid var(--line)}',
 D+X+'#syncPill::before{content:"";order:3;width:6px;height:6px;border-radius:50%;background:var(--faint);flex:none}',
 D+X+'#syncPill[data-st=on]::before{background:#86a877}',
 D+X+'#syncPill[data-st=busy]::before{background:var(--amber)}',
 D+X+'#syncPill[data-st=err]::before{background:var(--bad)}',
 D+X+'#syncPill::before{position:absolute;right:16px;top:17px}',
 /* tabs: top bar across the main area */
 D+X+'.hdr .tabs{position:fixed;left:var(--rail);right:0;top:0;height:var(--tbar);z-index:29;background:var(--bg);border-bottom:1px solid var(--line);padding:0 24px;gap:24px;flex:none;align-items:stretch;overflow:visible;flex-wrap:nowrap}',
 D+X+'.hdr .tab{padding:0 2px;font-size:14px;display:flex;align-items:center;color:var(--muted);height:100%;background:none;border:0;border-radius:0}',
 D+X+'.hdr .tab.on,'+X+'.hdr .tab:hover{color:var(--text)}',
 D+X+'.hdr .ntind{top:auto!important;bottom:-1px;height:2px!important;border-bottom:0;background:var(--amber)}',
 D+X+'main{max-width:none;margin:0;margin-left:var(--rail);padding:calc(var(--tbar) + 20px) 24px calc(var(--sbar) + 48px)}',
 D+X+'body:not(.noscroll) :is(.plban,.stbanner){bottom:calc(var(--sbar) + 12px)}',
 /* status bar */
 X+'#ctlStatus{display:none}',
 D+X+'#ctlStatus{display:flex;position:fixed;left:0;right:0;bottom:0;height:var(--sbar);z-index:31;background:var(--bg);border-top:1px solid var(--line);font:400 12px/16px var(--mono);color:var(--muted);align-items:stretch;overflow:hidden}',
 D+X+'#ctlStatus .si{display:flex;align-items:center;gap:8px;padding:0 16px;border-right:1px solid var(--line);white-space:nowrap;background:none;border-top:0;border-bottom:0;border-left:0;border-radius:0;font:inherit;color:inherit;height:100%;min-width:0}',
 D+X+'#ctlStatus button.si{cursor:pointer}',
 D+X+'#ctlStatus button.si:hover{background:#15181b;color:var(--text)}',
 D+X+'#ctlStatus .si b{font-weight:500;color:var(--text)}',
 D+X+'#ctlStatus .si .am{color:var(--amber)}',
 D+X+'#ctlStatus .si .k{color:var(--muted)}',
 D+X+'#ctlStatus .grow{flex:1;border-right:1px solid var(--line)}',
 D+X+'#ctlStatus .si:last-child{border-right:0}',
 D+X+'#ctlStatus .sdot{width:6px;height:6px;border-radius:50%;background:var(--faint);flex:none}',
 D+X+'#ctlStatus [data-st=on] .sdot{background:#86a877;animation:ctlPulse 2.4s ease-in-out infinite}',
 D+X+'#ctlStatus [data-st=busy] .sdot{background:var(--amber)}',
 D+X+'#ctlStatus [data-st=err] .sdot{background:var(--bad)}',
 '@keyframes ctlPulse{50%{opacity:.35}}',
 '@media (prefers-reduced-motion:reduce){'+X+'#ctlStatus .sdot{animation:none!important}}',
 /* ---------- phone / tablet: rail hidden, compact top rows ---------- */
 P+X+'.hdr{position:sticky;top:0;transform:none!important}',
 P+X+'.hdr-in{max-width:none;flex-direction:row;flex-wrap:wrap;align-items:center;gap:4px;padding:8px 16px 6px;row-gap:4px}',
 P+X+'.hdr-in>.brand{order:0;margin-right:auto;border:0;height:32px;padding:0;gap:8px}',
 P+X+'.hdr-in>.brand span{display:inline}',
 P+X+'.hdr .tabs{display:none}',
 P+X+'.rl-h{display:none}',
 P+X+'#whatIf{position:static!important;margin:0!important;inset:auto!important;transform:none!important}',
 P+X+'.askpill::before{margin-right:0}',
 P+X+'.rl-brk{display:block;order:5;flex:0 0 100%;height:0}',
 P+X+'#streakPill{order:1}',P+X+'#xpPill{order:2}',P+X+'#syncPill{order:3}',P+X+'.askpill{order:4}',
 P+X+'#appsBtn{order:6}',P+X+'.calcpill{order:7}',P+X+'.stpill{order:8}',P+X+'.plpill{order:9}',P+X+'#motPill{order:10}',P+X+'#scrPill{order:11}',P+X+'#whatIf{order:12}',
 P+X+'.hdr .pill,'+X+'#whatIf{height:32px;min-width:32px;padding:0 8px;border-color:transparent;background:transparent;gap:6px;font-size:12px}',
 P+X+'#streakPill,'+X+'#xpPill{font:400 12px var(--mono);padding:0 4px;min-width:0;gap:5px}',
 P+X+'#streakPill svg,'+X+'#xpPill svg{width:12px;height:12px}',
 P+X+'#appsBtn .pl,'+X+'#whatIf>span{display:none}',
 P+X+'#syncPill{padding:0 6px}',
 P+X+'.hdr .pills>.pill:not(#streakPill):not(#xpPill):not(#syncPill),'+X+'#whatIf{border-color:transparent}',
 P+X+'main{padding-bottom:calc(100px + env(safe-area-inset-bottom))}',
 /* bottom nav on 701-899 too (head.html only styles it up to 700) */
 '@media (min-width:701px) and (max-width:899px){html.ctl.ctl #neoNav{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:40;gap:0;padding:6px 8px calc(6px + env(safe-area-inset-bottom));background:var(--bg);border-top:1px solid var(--line)}'+
 'html.ctl.ctl #neoNav button{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:0;padding:7px 2px 6px;font-size:10px;font-weight:500;color:var(--faint);position:relative;white-space:nowrap}'+
 'html.ctl.ctl #neoNav button.on{color:var(--accent)}html.ctl.ctl #neoNav button svg{width:20px;height:20px}'+
 'html.ctl.ctl #neoNav .nnind{position:absolute;top:0;left:0;height:2px;background:var(--accent);border-radius:0;box-shadow:none;transition:transform .3s,width .3s}}',
 P+X+'#neoNav{background:var(--bg);border-top:1px solid var(--line)}',
 P+X+'#neoNav button.on{color:var(--text)}',
 P+X+'#neoNav button.on svg{color:var(--accent)}',
 /* ---------- refinement: rail, tab bar and status bar on the 1619 system tokens ---------- */
 D+X+'.hdr{background:var(--s0,#0b0c0e);border-right-color:var(--hl,rgba(255,255,255,.07))}',
 D+X+'.hdr-in{counter-reset:rl}',
 D+X+'.hdr-in>.brand{font:600 var(--fs-md,15px)/1 var(--sans);letter-spacing:-.015em;border-bottom-color:var(--hl,rgba(255,255,255,.07))}',
 D+X+'.hdr-in>.brand::after{content:"OPS";margin-left:auto;font:500 10px/1 var(--mono);letter-spacing:.08em;color:var(--t3,#7a7d83);padding:3px 5px;border:1px solid var(--hl2,rgba(255,255,255,.12));border-radius:var(--r1,3px)}',
 D+X+'.rl-h{counter-increment:rl;margin-top:var(--sp2,8px);padding:var(--sp4,16px) 16px var(--sp2,8px);border-top-color:var(--hl,rgba(255,255,255,.07));font:500 var(--fs-xs,11px)/16px var(--mono);text-transform:uppercase;letter-spacing:.08em;color:var(--t3,#7a7d83)}',
 D+X+'.rl-h::before{content:counter(rl,decimal-leading-zero) " —  ";color:var(--t3,#7a7d83);opacity:.7}',
 D+X+'.hdr :is(#appsBtn,.askpill,.calcpill,.stpill,.plpill,#whatIf,#motPill,#scrPill,#syncPill){position:relative;color:var(--t2,#a7a9ad);transition:color var(--d1,120ms) var(--e-out,ease),background-color var(--d1,120ms) var(--e-out,ease)}',
 D+X+'.hdr :is(.askpill,.calcpill,.stpill,.plpill,#whatIf,#motPill,#scrPill,#syncPill)::after,'+X+'#appsBtn .pl{font-size:var(--fs-sm,13px)!important;letter-spacing:-.005em}',
 D+X+'.hdr :is(#appsBtn,.askpill,.calcpill,.stpill,.plpill,#whatIf,#motPill,#scrPill,#syncPill):hover{background:var(--s3,#1e2227);color:var(--t1,#ecebe8)}',
 D+X+'.hdr :is(#appsBtn,.askpill,.calcpill,.stpill,.plpill,#whatIf,#motPill,#scrPill):hover>svg{color:var(--acc,#f0a63a)}',
 D+X+'.hdr :is(#appsBtn,.askpill,.calcpill,.stpill,.plpill,#whatIf,#motPill,#scrPill,#syncPill):active{background:var(--s2,#171a1e)}',
 D+X+'.hdr :is(#appsBtn,.askpill,.calcpill,.stpill,.plpill,#whatIf,#motPill,#scrPill,#syncPill):focus-visible{outline:0;box-shadow:inset 2px 0 0 var(--acc,#f0a63a),inset 0 0 0 1px var(--acc-line,rgba(var(--acc-rgb,240,166,58),.45))}',
 D+X+'.hdr .pill.stpill.live,'+X+'.hdr .pill.plpill.run{color:var(--acc,#f0a63a);box-shadow:inset 2px 0 0 var(--acc,#f0a63a)}',
 D+X+'#syncPill{border-top-color:var(--hl,rgba(255,255,255,.07))}',
 D+X+'.hdr .tabs{background:var(--s0,#0b0c0e);border-bottom-color:var(--hl,rgba(255,255,255,.07));counter-reset:tb;gap:var(--sp6,24px)}',
 D+X+'.hdr .tab{font:500 var(--fs-sm,13px)/1 var(--sans);letter-spacing:-.005em;color:var(--t2,#a7a9ad);gap:var(--sp2,8px);transition:color var(--d1,120ms) var(--e-out,ease)}',
 D+X+'.hdr .tab::before{counter-increment:tb;content:counter(tb,decimal-leading-zero);font:500 10px/1 var(--mono);letter-spacing:.04em;color:var(--t3,#7a7d83);font-variant-numeric:tabular-nums;transition:color var(--d1,120ms)}',
 D+X+'.hdr .tab.on::before{color:var(--acc,#f0a63a)}',
 D+X+'.hdr .tab:focus-visible{outline:0;box-shadow:inset 0 -2px 0 var(--acc-line,rgba(var(--acc-rgb,240,166,58),.45))}',
 D+X+'.hdr .ntind{transition:transform var(--d2,200ms) var(--e-out,ease),width var(--d2,200ms) var(--e-out,ease)!important}',
 D+X+'#ctlStatus{background:var(--s0,#0b0c0e);border-top-color:var(--hl,rgba(255,255,255,.07));font:400 var(--fs-xs,11px)/16px var(--mono);letter-spacing:.02em;color:var(--t3,#7a7d83);font-variant-numeric:tabular-nums}',
 D+X+'#ctlStatus .si{border-right-color:var(--hl,rgba(255,255,255,.07));transition:background-color var(--d1,120ms),color var(--d1,120ms)}',
 D+X+'#ctlStatus .si .k{color:var(--t3,#7a7d83);text-transform:uppercase;letter-spacing:.08em;font-size:10px}',
 D+X+'#ctlStatus .si b{color:var(--t1,#ecebe8)}',
 D+X+'#ctlStatus button.si:hover{background:var(--s3,#1e2227);color:var(--t1,#ecebe8)}',
 D+X+'#ctlStatus button.si:focus-visible{outline:0;box-shadow:inset 0 0 0 1px var(--acc-line,rgba(var(--acc-rgb,240,166,58),.45))}',
 D+X+'#ctlStatus .grow{border-right-color:var(--hl,rgba(255,255,255,.07))}',
 D+X+'#ctlStatus [data-st=on] .sdot{background:var(--ok,#5fc48a);box-shadow:0 0 0 3px rgba(95,196,138,.14)!important}',
 D+X+'#ctlStatus [data-st=err] .sdot{background:var(--err,#ef6a5b)}',
 D+X+'#ctlStatus [data-k=clock]{color:var(--t2,#a7a9ad);font-weight:400;letter-spacing:.04em}',
 D+X+'main{padding-top:calc(var(--tbar) + var(--sp6,24px))}',
 P+X+'.hdr{background:var(--s0,#0b0c0e);border-bottom:1px solid var(--hl,rgba(255,255,255,.07))}',
 P+X+'.hdr .pill:active,'+X+'#whatIf:active{background:var(--s3,#1e2227)}',
 P+X+'#neoNav{background:var(--s0,#0b0c0e);border-top-color:var(--hl,rgba(255,255,255,.07))}',
 P+X+'#neoNav button{color:var(--t3,#7a7d83);transition:color var(--d1,120ms)}',
 ''].map(function(r){return (r.indexOf(D)===0||r.indexOf(P)===0)?r+'}':r}).join('\n');
 var st=document.createElement('style');st.id='ctlShell';st.textContent=css;document.head.appendChild(st);

 /* ---------- rail structure: labels, group headings (existing elements stay where they are) ---------- */
 var hin=document.querySelector('.hdr-in');
 function lab(){for(var k in LB){var e=document.getElementById(k)||document.querySelector('.'+k);if(e)e.setAttribute('data-rl',LB[k])}}
 if(hin){
  var h1=document.createElement('div');h1.className='rl-h t';h1.textContent='Tools';h1.setAttribute('aria-hidden','true');
  var h2=document.createElement('div');h2.className='rl-h p';h2.textContent='Play';h2.setAttribute('aria-hidden','true');
  var bk=document.createElement('div');bk.className='rl-brk';bk.setAttribute('aria-hidden','true');
  hin.appendChild(h1);hin.appendChild(h2);hin.appendChild(bk);
  lab();
 }

 /* ---------- status bar (display only; streak and XP forward clicks to the real pills) ---------- */
 var bar=document.createElement('div');bar.id='ctlStatus';bar.setAttribute('role','status');
 bar.innerHTML='<span class="si" id="csSync" data-st="off"><i class="sdot"></i><b>Sync</b><span class="k" data-k="sync"></span></span>'+
  '<button type="button" class="si" id="csStreak"><span class="k">Streak</span><b data-k="streak">0 days</b></button>'+
  '<button type="button" class="si" id="csXp"><b data-k="xp">0 XP</b></button>'+
  '<span class="si"><span class="k">Today</span><b data-k="today">0/50</b></span>'+
  '<span class="si"><span class="k">Rank</span><b data-k="rank"></b></span>'+
  '<span class="si" id="csHh" hidden><span class="k">Happy hour</span><b class="am" data-k="hh"></b></span>'+
  '<span class="si grow"></span>'+
  '<span class="si"><b data-k="clock">00:00:00</b></span>';
 document.body.appendChild(bar);
 function q(k){return bar.querySelector('[data-k='+k+']')}
 function set(el,v){if(el&&el.textContent!==v)el.textContent=v}
 function pad(n){return (n<10?'0':'')+n}
 function fwd(id){return function(){var e=document.getElementById(id);if(e)e.click()}}
 bar.querySelector('#csStreak').onclick=fwd('streakPill');
 bar.querySelector('#csXp').onclick=fwd('xpPill');
 function txt(id){var e=document.getElementById(id);return e?e.textContent.replace(/\s+/g,' ').trim():''}
 function hhText(){
  var e=document.querySelector('#motCard [data-h=hh]');if(!e)return '';
  var s=(e.innerText||e.textContent).replace(/\s+/g,' ').replace(/^\W*Happy hour\s*/i,'').trim();return s;
 }
 function upd(){
  if(!ctl()||document.hidden||getComputedStyle(bar).display==='none')return;
  try{
   var sp=document.getElementById('syncPill'),stt=sp?sp.dataset.st||'off':'off',cs=document.getElementById('csSync');
   if(cs.getAttribute('data-st')!==stt)cs.setAttribute('data-st',stt);
   set(q('sync'),stt==='on'?'on':stt==='busy'?'syncing':stt==='err'?'error':'off');
   set(q('streak'),txt('streakPill')||'0 days');
   set(q('xp'),txt('xpPill')||'0 XP');
   var g=(S&&S.goal)||50;set(q('today'),((S.daily&&S.daily.d===today())?S.daily.xp:0)+'/'+g);
   var li=0;while(li<LEVELS.length-1&&S.xp>=LEVELS[li+1][0])li++;set(q('rank'),(li+1)+' '+LEVELS[li][1]);
   var hh=hhText(),hs=document.getElementById('csHh');hs.hidden=!hh;set(q('hh'),hh);
  }catch(e){if(window.console)console.error(e)}
  var t=new Date();set(q('clock'),pad(t.getHours())+':'+pad(t.getMinutes())+':'+pad(t.getSeconds()));
 }
 upd();setInterval(upd,1000);
 try{var mo=new MutationObserver(function(){upd()});['streakPill','xpPill','syncPill'].forEach(function(i){var e=document.getElementById(i);if(e)mo.observe(e,{childList:true,subtree:true,characterData:true,attributes:true})})}catch(_){}
 try{var _uh=updHeader;updHeader=function(){var r=_uh.apply(this,arguments);try{lab();upd()}catch(_){}return r}}catch(_){}
 try{var _sp=showPage;showPage=function(){var r=_sp.apply(this,arguments);try{upd()}catch(_){}return r}}catch(_){}
})();
