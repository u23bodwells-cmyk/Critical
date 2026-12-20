/* ===== Console look: toasts, full-screen overlays, sync sheet and data safety ===== */
(function(){
 if(document.getElementById('ctlOverlays'))return;
 var H='html.ctl.ctl ',HL='1px solid var(--hl,rgba(255,255,255,.07))',MONO='var(--mono,"IBM Plex Mono",monospace)';
 var S1='var(--s1,#111316)',S2='var(--s2,#171a1e)',R1='var(--r1,3px)',R2='var(--r2,6px)',R3='var(--r3,10px)',ACC='var(--acc,#f0a63a)',T2='var(--t2,#a7a9ad)',T3='var(--t3,#6e7177)',HS='var(--hl-strong,rgba(255,255,255,.2))';
 var css=[
 /* toasts */
 H+'.toast{display:flex;align-items:center;gap:10px;background:'+S2+';border:'+HL+';border-left:2px solid '+ACC+';border-radius:'+R2+';box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}',
 H+'.toast .ti{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;font-size:0;flex:none;color:'+ACC+'}',
 H+'.toast .ti svg{width:16px;height:16px;display:block}',
 H+'.toast .ti i{width:7px;height:7px;border-radius:50%;background:'+ACC+';box-shadow:0 0 0 3px var(--acc-dim,rgba(var(--acc-rgb,240,166,58),.14))}',
 H+'.toast b{font:600 var(--fs-sm,13px) var(--sans,"IBM Plex Sans",sans-serif);color:var(--t1,#ecebe8)}',
 H+'.toast span:not(.ti){font:var(--fs-xs,11px) '+MONO+';color:'+T2+'}',
 /* full-screen overlays */
 H+'.xov{background:var(--s0,#0b0c0e);padding-top:0}',
 H+'.xov .xin{max-width:760px;width:100%;margin:0;gap:var(--sp4,16px)}',
 H+'.xov .xin.xin-narrow{max-width:620px}',
 H+'.xov .xin.xin-wide{max-width:1100px}',
 H+'.xov .xtop{position:sticky;top:0;z-index:5;height:48px;margin:0 calc(-1*max(16px,env(safe-area-inset-right,0px)));padding:0 max(16px,env(safe-area-inset-right,0px));background:var(--s0,#0b0c0e);border-bottom:'+HL+';flex:none}',
 H+'.xov .xtop b{font:600 var(--fs-md,15px) var(--sans,"IBM Plex Sans",sans-serif);letter-spacing:-.01em;display:flex;flex-direction:column;justify-content:center;gap:1px;line-height:1.15}',
 H+'.xov .xtop b::before{content:"CRITICAL / OVERLAY";font:500 var(--fs-xs,11px) '+MONO+';letter-spacing:.08em;color:'+T3+'}',
 H+'.xov .xclose{border:'+HL+';background:'+S1+';border-radius:'+R2+';font:500 var(--fs-xs,11px) '+MONO+';letter-spacing:.08em;text-transform:uppercase;padding:6px 10px}',
 H+'.xov .xclose:hover{border-color:'+HS+'}',
 /* sync sheet */
 H+'.shmod .shcard{border:'+HL+';border-radius:'+R3+';background:'+S1+';box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}',
 H+'.shmod .shk{display:flex;align-items:center;gap:8px;font:500 var(--fs-xs,11px) '+MONO+';letter-spacing:.08em;text-transform:uppercase;color:'+T3+'}',
 H+'.shmod .shk::before{content:"";width:7px;height:7px;border-radius:50%;flex:none;background:var(--ok,#5fc48a);box-shadow:0 0 0 3px rgba(95,196,138,.14)}',
 H+'.shmod:has(.wmsg.no:not(:empty)) .shk::before{background:var(--err,#ef6a5b);box-shadow:0 0 0 3px rgba(239,106,91,.14)}',
 H+'.shmod .synckey,'+H+'.shmod code{font-family:'+MONO+';letter-spacing:.04em;border:'+HL+';border-radius:'+R1+';background:var(--s0,#0b0c0e)}',
 H+'.shmod .syncopt{border:'+HL+';border-radius:'+R2+';background:'+S2+'}',
 H+'.shmod .syncopt:hover{border-color:'+HS+'}',
 H+'.syncqr{position:relative;border:1px solid '+HS+';border-radius:'+R1+';padding:18px}',
 H+'.syncqr::before,'+H+'.syncqr::after{content:"";position:absolute;width:6px;height:6px;pointer-events:none}',
 H+'.syncqr::before{top:-1px;left:-1px;border-top:2px solid '+ACC+';border-left:2px solid '+ACC+'}',
 H+'.syncqr::after{bottom:-1px;right:-1px;border-bottom:2px solid '+ACC+';border-right:2px solid '+ACC+'}',
 H+'.syncbox{border:'+HL+';border-radius:'+R2+';background:'+S1+'}',
 /* data safety */
 H+'.bkrow{font-size:var(--fs-sm,13px)}.bkrow b{font-family:'+MONO+';font-variant-numeric:tabular-nums}',
 H+'.bki{border:'+HL+';border-radius:'+R2+';background:'+S1+'}',
 H+'.bki .tlsrc{font-family:'+MONO+';font-variant-numeric:tabular-nums}',
 H+'#bkRev{border:'+HL+';border-radius:'+R2+';background:'+S1+'}',
 '@media (prefers-reduced-motion:reduce){'+H+'.toast{transition:none!important;animation:none!important}}'
 ].join('\n');
 var st=document.createElement('style');st.id='ctlOverlays';st.textContent=css;document.head.appendChild(st);
 /* toast icons: emoji -> 16px line SVG, LED dot when unknown. Callers are untouched. */
 function sv(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'}
 var IC={
  award:sv('<circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 22l5-3 5 3-1.5-8"/>'),
  gift:sv('<rect x="3" y="8" width="18" height="13" rx="1"/><path d="M12 8v13M3 12h18M12 8c-2-4-6-3-5 0M12 8c2-4 6-3 5 0"/>'),
  lock:sv('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  warn:sv('<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>'),
  bolt:sv('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
  note:sv('<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7"/>'),
  star:sv('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),
  target:sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>'),
  clock:sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  chart:sv('<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>'),
  sound:sv('<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6"/>'),
  flame:sv('<path d="M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-10z"/>'),
  device:sv('<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>'),
  help:sv('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17v.5"/>')
 };
 var MAP=[[/🏆|🎖|👑|🏁|🥇/,'award'],[/🎁|🎉|🎆|🎊/,'gift'],[/🔒|🔓|🛡/,'lock'],[/🛟|✦/,'award'],[/⚠|❗|☢|👻/,'warn'],[/⚡|🚀/,'bolt'],[/📝|🗂|🖍|🔤|🧮|🔢|⚖/,'note'],[/✨|💡|🧠|🎨|🎬|🎮|⚔/,'star'],[/🎯|🔀/,'target'],[/⏱|⏰/,'clock'],[/📊/,'chart'],[/🔊|🔇/,'sound'],[/🔥/,'flame'],[/📱|🖥/,'device'],[/❓/,'help']];
 function svg(i){if(typeof i!=='string')return '<i></i>';if(/^\s*</.test(i))return i;for(var k=0;k<MAP.length;k++)if(MAP[k][0].test(i))return IC[MAP[k][1]];return '<i></i>'}
 try{var _t=toast;toast=function(icon,title,sub,snd){return _t.call(this,svg(icon),title,sub,snd)}}catch(e){if(window.console)console.error(e)}
})();
