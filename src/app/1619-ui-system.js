/* ===== UI system: tokens and base elements ===== */
/* One design system for every console layer (see the shared UI direction). Scoped to html.ctl; loads after 1610-1618 so its base rules win. */
(function(){
 if(document.getElementById('uiSystem'))return;
 var X='html.ctl.ctl ',K='html.ctl';
 var css=[
 /* ---- tokens ---- */
 K+','+K+'[data-theme]{--s0:#0b0c0e;--s1:#111316;--s2:#171a1e;--s3:#1e2227;'+
  '--hl:rgba(255,255,255,.07);--hl2:rgba(255,255,255,.12);--hl-strong:rgba(255,255,255,.2);'+
  '--t1:#ecebe8;--t2:#a7a9ad;--t3:#80838a;'+
  '--acc:#f0a63a;--acc-dim:rgba(240,166,58,.14);--acc-line:rgba(240,166,58,.45);--ok:#5fc48a;--err:#ef6a5b;'+
  '--r1:3px;--r2:6px;--r3:10px;'+
  '--fs-xs:11px;--fs-sm:13px;--fs-md:15px;--fs-lg:19px;--fs-xl:26px;--fs-2xl:40px;'+
  '--sp1:4px;--sp2:8px;--sp3:12px;--sp4:16px;--sp5:20px;--sp6:24px;--sp7:28px;--sp8:32px;--sp12:48px;'+
  '--e-out:cubic-bezier(.2,.7,.2,1);--d1:120ms;--d2:200ms;--d3:320ms;'+
  '--ring:0 0 0 2px var(--s0),0 0 0 4px var(--acc-line);--lift:inset 0 1px 0 rgba(255,255,255,.04)}',
 /* ---- page ---- */
 X+'body{background-color:var(--s0);color:var(--t1);-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility}',
 X+'::selection{background:rgba(240,166,58,.28);color:var(--t1)}',
 X+':is(h1,h2,h3){color:var(--t1)}',
 X+'h1{letter-spacing:-.02em}',
 X+':is(.num,time,.stat b,.dstat b,.msp,[data-k]){font-variant-numeric:tabular-nums}',
 /* ---- focus ring: one ring everywhere ---- */
 X+':focus-visible{outline:none!important;box-shadow:var(--ring);transition:box-shadow var(--d1) var(--e-out)}',
 X+':is(input,textarea,select):focus-visible{box-shadow:0 0 0 1px var(--acc-line),0 0 0 4px var(--acc-dim)!important}',
 /* ---- buttons: primary ---- */
 X+':is(.big,.cfm .y){background:var(--acc);color:#1a1206;font-weight:600;letter-spacing:-.005em;border:1px solid var(--acc);border-radius:var(--r2);min-height:40px;box-shadow:inset 0 1px 0 rgba(255,255,255,.22)!important;transition:background-color var(--d1) var(--e-out),border-color var(--d1) var(--e-out),transform 60ms var(--e-out),box-shadow var(--d2) var(--e-out)}',
 X+':is(.big,.cfm .y):not([disabled]):hover{background:#f5b65a;border-color:#f5b65a;box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 0 0 4px var(--acc-dim)!important}',
 X+':is(.big,.cfm .y):not([disabled]):active{transform:translateY(1px);background:#e39a30;border-color:#e39a30;box-shadow:inset 0 1px 2px rgba(0,0,0,.25)!important;filter:none}',
 X+'.big[disabled]{background:var(--s2);border-color:var(--hl);color:var(--t3);box-shadow:none!important;cursor:not-allowed}',
 /* ---- buttons: secondary ---- */
 X+':is(.ghost,.wbtn,.stbtn,.skip,.cfm button:not(.y)){background:transparent;border:1px solid var(--hl2);color:var(--t1);border-radius:var(--r2);font-weight:500;transition:background-color var(--d1) var(--e-out),border-color var(--d1) var(--e-out),transform 60ms var(--e-out)}',
 X+':is(.ghost,.wbtn,.stbtn,.skip,.cfm button:not(.y)):hover{background:var(--s3);border-color:var(--hl-strong)}',
 X+':is(.ghost,.wbtn,.stbtn,.skip,.cfm button:not(.y)):active{transform:translateY(1px);background:var(--s2)}',
 X+'.pill{border-radius:var(--r1);transition:background-color var(--d1) var(--e-out),border-color var(--d1) var(--e-out),color var(--d1)}',
 /* ---- inputs ---- */
 X+':is(input[type=text],input[type=number],input[type=search],input[type=email],textarea,select){background:var(--s0);border:1px solid var(--hl2);border-radius:var(--r1);color:var(--t1);transition:border-color var(--d1) var(--e-out)}',
 X+':is(input[type=text],input[type=number],input[type=search],input[type=email],textarea,select):hover{border-color:var(--hl-strong)}',
 X+':is(input,textarea)::placeholder{color:var(--t3);opacity:1}',
 X+':is(input[type=range],input[type=checkbox],input[type=radio]){accent-color:var(--acc)}',
 /* ---- surfaces: hairline + inset top highlight ---- */
 X+':is(.card,.unit,.fcard,.hero,.mvcard,.dstat,.neorank,.mcard){background-color:var(--s1);border-color:var(--hl2);box-shadow:var(--lift)!important}',
 X+':is(.modal>div,.cfm>div){background-color:var(--s2);border:1px solid var(--hl2);border-radius:var(--r3);box-shadow:var(--lift),0 24px 48px -12px rgba(0,0,0,.6)!important}',
 X+'.toast{background:var(--s2);border:1px solid var(--hl2);border-radius:var(--r2);color:var(--t1)}',
 /* ---- eyebrows ---- */
 X+'.ui-eyebrow{font:500 var(--fs-xs)/16px var(--mono);text-transform:uppercase;letter-spacing:.08em;color:var(--t2);font-variant-numeric:tabular-nums}',
 X+':is(.sec-h,.mkick,.stlab,.stat p){color:var(--t2)}',
 /* ---- LEDs ---- */
 X+'.ui-led{display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--t3);flex:none;vertical-align:1px}',
 X+'.ui-led.ok{background:var(--ok);box-shadow:0 0 0 3px rgba(95,196,138,.14)}',
 X+'.ui-led.acc{background:var(--acc);box-shadow:0 0 0 3px var(--acc-dim)}',
 X+'.ui-led.err{background:var(--err)}',
 X+'.ui-led.live{animation:uiPulse 2.4s ease-in-out infinite}',
 '@keyframes uiPulse{50%{opacity:.4}}',
 /* ---- meters: thin rails ---- */
 X+'.ui-meter{height:2px;background:var(--hl2);overflow:hidden}',
 X+'.ui-meter>i{display:block;height:100%;background:var(--acc);transition:width var(--d3) var(--e-out)}',
 X+':is(.lvlbar,.stbar,.bbar,.qbar,.nrbar,.mbar,.memmeter,.pbar,.uprog){background-color:var(--hl2)}',
 X+':is(.lvlbar,.pbar,.uprog,.stbar,.bbar,.qbar)>div{transition:width var(--d3) var(--e-out)}',
 /* ---- corner ticks (registration marks) ---- */
 X+'.ui-ticks{position:relative}',
 X+'.ui-ticks::before,'+X+'.ui-ticks::after{content:"";position:absolute;width:6px;height:6px;pointer-events:none;border:0 solid var(--hl-strong)}',
 X+'.ui-ticks::before{top:-1px;left:-1px;border-top-width:1px;border-left-width:1px}',
 X+'.ui-ticks::after{bottom:-1px;right:-1px;border-bottom-width:1px;border-right-width:1px}',
 /* ---- empty state: one mono line + one action ---- */
 X+'.ui-empty{display:flex;align-items:center;justify-content:space-between;gap:var(--sp4);padding:var(--sp4);border:1px dashed var(--hl2);border-radius:var(--r2);font:400 var(--fs-sm)/20px var(--mono);color:var(--t2)}',
 /* ---- links ---- */
 X+'a{text-underline-offset:3px;text-decoration-thickness:1px}',
 /* ---- scrollbars ---- */
 K+'{scrollbar-color:#33363c var(--s0)}',
 X+'::-webkit-scrollbar{width:10px;height:10px}',
 X+'::-webkit-scrollbar-track{background:transparent}',
 X+'::-webkit-scrollbar-thumb{background:#2a2d32;border:3px solid var(--s0);border-radius:6px}',
 X+'::-webkit-scrollbar-thumb:hover{background:#3d4148}',
 X+'::-webkit-scrollbar-corner{background:transparent}',
 /* ---- touch: no sticky hover halo ---- */
 '@media (hover:none){'+X+':is(.big,.cfm .y):not([disabled]):hover{background:var(--acc);box-shadow:inset 0 1px 0 rgba(255,255,255,.22)!important}}',
 /* ---- reduced motion ---- */
 '@media (prefers-reduced-motion:reduce){'+X+'*,'+X+'*::before,'+X+'*::after{animation-duration:1ms!important;animation-iteration-count:1!important;transition-duration:1ms!important}}'
 ].join('\n');
 var s=document.createElement('style');s.id='uiSystem';s.textContent=css;document.head.appendChild(s);
})();
