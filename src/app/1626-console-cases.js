/* ===== Console look: case files (the investigation overlay, project, verdict and report) ===== */
(function(){
 var H='html.ctl.ctl #cfx ';
 var ACC='var(--acc,#f0a63a)',HL='var(--hl,rgba(255,255,255,.07))',HL2='var(--hl2,rgba(255,255,255,.12))',S1='var(--s1,#111316)',S2='var(--s2,#171a1e)',S3='var(--s3,#1e2227)',T1='var(--t1,#ecebe8)',T2='var(--t2,#a7a9ad)',T3='var(--t3,#6e7177)',R1='var(--r1,3px)',R2='var(--r2,6px)',R3='var(--r3,10px)';
 var EY='font:500 var(--fs-xs,11px)/16px var(--mono,ui-monospace,monospace);text-transform:uppercase;letter-spacing:.08em;';
 var PAN='background:'+S1+';border:1px solid '+HL+';border-radius:'+R2+';box-shadow:inset 0 1px 0 rgba(255,255,255,.04);';
 var css=[
  /* the overlay itself: flat console surface, sans type, no glow */
  H+'{background:var(--s0,#0b0c0e);font-family:var(--sans,system-ui,sans-serif);font-variant-numeric:tabular-nums;border-radius:0}',
  H+'.cfbgfx{display:none}',
  H+'.cfh{background:'+S1+';border-bottom:1px solid '+HL+';backdrop-filter:none}',
  H+'.cftel{background:var(--s0,#0b0c0e);border-bottom:1px solid '+HL+';color:'+T3+'}',
  H+'.cftel .tk>div,'+H+'.cfvbar .fp{display:none}',
  H+'.cftel .ss,'+H+'.cftel .lc,'+H+'.cftel .ck{color:'+T2+'}',
  /* panels: hairline surfaces on --r2, mono eyebrows */
  H+'.cfpanel,'+H+'.cfcard,'+H+'.cfgpay,'+H+'.cfvcase,'+H+'.cfvref>div,'+H+'.cfvq,'+H+'.cfsb,'+H+'.cfside{'+PAN+'}',
  H+'.cfpt,'+H+'.cfkick,'+H+'.cfmt,'+H+'.cfinl,'+H+'.cffs,'+H+'.cfvl{'+EY+'color:'+T3+'}',
  H+'.cfkick{color:'+ACC+'}',
  H+'h1,'+H+'.cfwrap h1{font-family:var(--sans);font-weight:600;letter-spacing:-.02em}',
  H+'.cfwrap h1{font-size:var(--fs-2xl,40px)}',
  /* buttons: filled accent primary, hairline secondary */
  H+'.cfbtn{background:transparent;border:1px solid '+HL2+';color:'+T1+';border-radius:'+R2+';font-family:var(--sans);font-weight:500;box-shadow:none;transition:background var(--d1,120ms) var(--e-out,ease)}',
  H+'.cfbtn:hover:not(:disabled){background:'+S3+'}',
  H+'.cfbtn:active:not(:disabled){transform:translateY(1px)}',
  H+'.cfbtn.pri{background:'+ACC+';border-color:'+ACC+';color:#1a1206;box-shadow:none;font-weight:600}',
  H+'.cfbtn.pri:hover:not(:disabled){background:'+ACC+';filter:brightness(1.08)}',
  H+'.cfbtn:focus-visible,'+H+'textarea:focus-visible,'+H+'input:focus-visible{outline:none;box-shadow:0 0 0 2px var(--s0,#0b0c0e),0 0 0 4px var(--acc-line,rgba(var(--acc-rgb,240,166,58),.45))}',
  H+'textarea,'+H+'input[type=text],'+H+'input[type=number],'+H+'input:not([type]){background:var(--s0,#0b0c0e);border:1px solid '+HL2+';border-radius:'+R1+';color:'+T1+'}',
  /* corner ticks stay, in hairline-strong */
  H+'.cfhud i{border-color:var(--hl-strong,rgba(255,255,255,.2))}',
  /* markers that used to be emoji */
  H+'.cfgtro:empty:before{content:"FINAL";'+EY+'color:'+T3+'}',
  H+'.cfgtro.d:before{color:'+ACC+'}',
  H+'.cfvbadge,'+H+'.cfstamp{border-radius:'+R1+'}',
  /* case widgets: controls and readouts on the tokens */
  H+'.cfsl select,'+H+'.cfsgrow select,'+H+'.cfchsrc select{background:var(--s0,#0b0c0e);color:'+T1+';border:1px solid '+HL2+';border-radius:'+R1+';font-family:var(--mono,ui-monospace,monospace)}',
  H+'.cfsl input[type=range],'+H+'.cfchsl input[type=range]{accent-color:'+ACC+'}',
  H+'.cfsl b,'+H+'.cfchs b{font-family:var(--mono,ui-monospace,monospace);font-variant-numeric:tabular-nums;color:'+T1+'}',
  '@media (prefers-reduced-motion:reduce){'+H+'*{animation:none!important;transition:none!important}}'
 ].join('\n');
 var st=document.createElement('style');st.id='cf-console-css';st.textContent=css;document.head.appendChild(st);
})();
