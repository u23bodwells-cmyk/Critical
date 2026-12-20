/* ===== Console look: study tools (gym, session end screen), calculator keypad and lesson widgets ===== */
(function(){
 var H='html.ctl.ctl ';
 var HL='var(--hl,rgba(255,255,255,.07))',HL2='var(--hl2,rgba(255,255,255,.12))',ACC='var(--acc,#f0a63a)',DIM='var(--acc-dim,rgba(var(--acc-rgb,240,166,58),.14))',OK='var(--ok,#5fc48a)',ERR='var(--err,#ef6a5b)',T1='var(--t1,#ecebe8)',T2='var(--t2,#a7a9ad)',T3='var(--t3,#6e7177)',S1='var(--s1,#111316)',S2='var(--s2,#171a1e)',S3='var(--s3,#1e2227)',R1='var(--r1,3px)',R2='var(--r2,6px)',R3='var(--r3,10px)';
 var EY='font:500 var(--fs-xs,11px)/16px var(--mono);text-transform:uppercase;letter-spacing:.08em;color:'+T3+';';
 var css=[
 /* glyphs */
 H+'.gly{display:inline-block;vertical-align:-2px;flex:none}',
 /* session end screen: mono eyebrow above the title */
 H+'.done-screen .sess-eyebrow{'+EY+'margin:0 0 8px}',
 H+'.done-screen .sess-eyebrow::before{content:"";display:inline-block;width:6px;height:1px;background:'+ACC+';vertical-align:middle;margin-right:6px}',
 /* maths gym tiles: hairline panels, left aligned */
 H+'.gymgrid{gap:8px}',
 H+'.gymt{background:'+S2+';border:1px solid '+HL+';border-radius:'+R2+';box-shadow:inset 0 1px 0 rgba(255,255,255,.04);text-align:left;padding:14px;transition:background var(--d1,120ms),border-color var(--d1,120ms)}',
 H+'.gymt:hover{background:'+S3+';border-color:'+HL2+'}',
 H+'.gymt:active{transform:translateY(1px)}',
 H+'.gymt .gymi{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;font-size:0;color:'+ACC+';border:1px solid '+HL2+';border-radius:'+R1+';background:'+DIM+'}',
 H+'.gymt .gymi .gly{width:14px;height:14px;vertical-align:0}',
 H+'.gymt em{font:500 var(--fs-xs,11px)/16px var(--mono);font-style:normal;text-transform:uppercase;letter-spacing:.06em;color:'+T2+';font-variant-numeric:tabular-nums}',
 /* goal icons */
 H+'.gico .gly,'+H+'.gdot .gly{width:14px;height:14px;vertical-align:-2px}',
 /* calculator keypad on a hairline grid */
 H+'.calcgrid{gap:1px;background:'+HL2+';border:1px solid '+HL2+';border-radius:'+R2+';overflow:hidden}',
 H+'.calcgrid.cfn{gap:1px;margin-bottom:8px}',
 H+'.calcgrid button{border:0;border-radius:0}',
 H+'.calcgrid button:active{transform:none;background:'+S3+'}',
 H+'.calcbox{border:1px solid '+HL2+';box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}',
 H+'.calcgrid,'+H+'.calcgrid button{font-variant-numeric:tabular-nums}',
 /* widgets (0150, 0170, 0180): hairline panels, token colours */
 H+'.w{background:'+S1+';border:1px solid '+HL2+';border-radius:'+R2+';box-shadow:inset 0 1px 0 rgba(255,255,255,.04);padding:14px}',
 H+'.w canvas{border-radius:'+R1+'}',
 H+'.w .wrow output{font-variant-numeric:tabular-nums;color:'+T1+'}',
 H+'.w .wrow label{'+EY+'}',
 H+'.w .wbtn{border-radius:'+R2+'}',
 H+'.w .wbtn.on{background:'+DIM+';border-color:var(--acc-line,rgba(var(--acc-rgb,240,166,58),.45));color:'+ACC+'}',
 H+'.w .wmsg{font-size:var(--fs-sm,13px);line-height:19px}',
 H+'.w .wmsg.ok{color:'+OK+'}',H+'.w .wmsg.no{color:'+ERR+'}',
 H+'.w .wtable{font-variant-numeric:tabular-nums}',
 H+'.w .wtable th{'+EY+'font-weight:500}',
 H+'.w .wtable td,'+H+'.w .wtable th{border-bottom:1px solid '+HL+'}',
 H+'.w :is(input[type=range]){accent-color:'+ACC+';height:20px;background:transparent}',
 H+'.w input[type=range]::-webkit-slider-runnable-track{height:2px;background:'+HL2+';border-radius:0}',
 H+'.w input[type=range]::-moz-range-track{height:2px;background:'+HL2+';border-radius:0}',
 H+'.w input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:12px;height:12px;margin-top:-5px;border-radius:'+R1+';background:'+ACC+';border:0}',
 H+'.w input[type=range]::-moz-range-thumb{width:12px;height:12px;border-radius:'+R1+';background:'+ACC+';border:0}',
 H+'.w input[type=range]:focus-visible{outline:0}',
 H+'.w input[type=range]:focus-visible::-webkit-slider-thumb{box-shadow:0 0 0 2px var(--s0,#0b0c0e),0 0 0 4px var(--acc-line,rgba(var(--acc-rgb,240,166,58),.45))}',
 H+'.atom{background:'+T3+'}',H+'.atom.pop{background:'+ACC+'}',H+'.atom.gone{background:'+S3+'}',
 H+'.w svg [fill="#f4c76b"]{fill:'+ACC+'}',
 '@media (prefers-reduced-motion:reduce){'+H+'.gymt{transition:none}}'
 ].join('\n');
 var st=document.createElement('style');st.id='ctl-tools-css';st.textContent=css;document.head.appendChild(st);
})();
