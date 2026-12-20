/* ===== Console look: weekly plan sheet, study timer and plan banners ===== */
(function(){
 var H='html.ctl.ctl ';
 var EY='font:500 var(--fs-xs,11px)/16px var(--mono);text-transform:uppercase;letter-spacing:.08em;color:var(--t3,#6e7177);';
 var CARD='background:var(--s2,#171a1e);border:1px solid var(--hl,rgba(255,255,255,.07));border-radius:var(--r2,6px);';
 var HL2='var(--hl2,rgba(255,255,255,.12))',HL='var(--hl,rgba(255,255,255,.07))',ACC='var(--acc,#f0a63a)',DIM='var(--acc-dim,rgba(var(--acc-rgb,240,166,58),.14))',OK='var(--ok,#5fc48a)',T1='var(--t1,#ecebe8)',T2='var(--t2,#a7a9ad)',T3='var(--t3,#6e7177)',S3='var(--s3,#1e2227)',R1='var(--r1,3px)',R2='var(--r2,6px)',R3='var(--r3,10px)';
 var css=[
 /* sheets */
 H+':is(.plbox,.stbox){background:var(--s1,#111316);border:1px solid '+HL2+';border-radius:'+R3+';box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}',
 '@media (max-width:699px){'+H+':is(.plbox,.stbox){border-radius:'+R3+' '+R3+' 0 0}}',
 H+'.plsheet,'+H+'.stsheet{background:rgba(0,0,0,.6)}',
 H+'.plhd b,'+H+'.sthd b{font:600 var(--fs-lg,19px)/24px var(--sans);letter-spacing:-.01em}',
 H+'.plx,'+H+'.sthd .stx{border-radius:'+R2+';font-size:16px;width:32px;height:32px}',
 /* eyebrows */
 H+'.plgt{'+EY+'margin:0 0 var(--sp2,8px)}',
 H+'.plgt::before{content:"";display:inline-block;width:6px;height:1px;background:'+ACC+';vertical-align:middle;margin-right:6px}',
 /* cards */
 H+':is(.plwk,.plblk,.plh1,.pldr,.plx2r,.strem,.plauto,.smnow,.smq){'+CARD+'}',
 H+':is(.plpath,.plrun){background:var(--s2,#171a1e);border:1px solid '+HL2+';border-left:2px solid '+ACC+';border-radius:'+R2+'}',
 H+'.plx2o{background:transparent;border:1px dashed '+HL2+';border-radius:'+R2+'}',
 H+'.plblk.done,'+H+'.plh1.done,'+H+'.plh1.half{background:var(--s2,#171a1e);border-color:'+HL+'}',
 H+'.plblk.done .plt>span:first-child{text-decoration:none;color:'+T2+'}',
 H+'.plt,'+H+'.plhn,'+H+'.pldh b{font-weight:600;letter-spacing:-.005em}',
 H+'.plh,'+H+'.plht,'+H+'.plnote{color:'+T2+'}',
 /* chips */
 H+'.plm,'+H+'.plauto-t{border-radius:'+R1+';background:'+DIM+';color:'+ACC+';font:500 11px/16px var(--mono);letter-spacing:.04em;padding:1px 6px;font-variant-numeric:tabular-nums}',
 H+'.pldr .nowb{border-radius:'+R1+';background:'+ACC+';color:#1a1206;font:600 10px/14px var(--mono);letter-spacing:.06em;padding:1px 6px}',
 /* segments */
 H+'.plseg{background:transparent;border:1px solid '+HL+';border-radius:'+R2+';padding:2px;gap:2px}',
 H+'.plseg button{border-radius:'+R1+';font:500 var(--fs-sm,13px)/18px var(--sans);color:'+T2+'}',
 H+'.plseg button.on{background:'+S3+';color:'+T1+';box-shadow:inset 0 0 0 1px '+HL2+'}',
 /* week meter */
 H+'.plwkt{'+EY+'}',
 H+'.plwkt b{font:600 var(--fs-md,15px)/20px var(--mono);letter-spacing:0;text-transform:none;color:'+T1+'}',
 H+'.plbar,'+H+'.plhbar{height:2px;border-radius:0;background:'+HL2+'}',
 H+'.plbar i,'+H+'.plhbar i{border-radius:0;background:'+ACC+'}',
 /* day strip as a hairline table */
 H+'.pldays{gap:0;border:1px solid '+HL2+';border-radius:'+R2+';overflow:hidden}',
 H+'.pldays button{border:0;border-radius:0;border-left:1px solid '+HL+';background:var(--s1,#111316);color:'+T2+';font:500 var(--fs-xs,11px)/16px var(--mono);text-transform:uppercase;letter-spacing:.08em;padding:10px 0 12px;font-variant-numeric:tabular-nums}',
 H+'.pldays button:first-child{border-left:0}',
 H+'.pldays button:hover{background:'+S3+'}',
 H+'.pldays button.on{background:'+DIM+';color:'+ACC+';box-shadow:inset 0 -2px 0 '+ACC+'}',
 H+'.pldays button.td::after{height:2px;width:10px;margin-left:-5px;bottom:4px;border-radius:0}',
 H+'.pldays button.on.td::after{display:none}',
 H+'.pldays button.full::before,'+H+'.pldays button.quick::before{content:"";top:5px;right:5px;width:6px;height:6px;border-radius:50%;background:'+OK+'}',
 H+'.pldays button.quick::before{background:'+ACC+'}',
 H+'.pldh b{font:600 var(--fs-lg,19px)/24px var(--sans)}',
 H+'.pldh span{font:400 var(--fs-xs,11px)/16px var(--mono);letter-spacing:.06em;text-transform:uppercase;font-variant-numeric:tabular-nums;color:'+T3+'}',
 /* three-week grid */
 H+'.plgrid{background:var(--s1,#111316);border:1px solid '+HL2+';border-radius:'+R2+';font-variant-numeric:tabular-nums}',
 H+'.plgr{gap:0;margin:0;border-top:1px solid '+HL+'}',
 H+'.plgr span{font:400 var(--fs-xs,11px)/16px var(--mono);color:'+T3+';padding:4px 0}',
 H+'.plgr .gl{font:400 var(--fs-sm,13px)/18px var(--sans);color:'+T1+'}',
 H+'.plgc{aspect-ratio:auto;height:22px;border-radius:0;border:0;border-left:1px solid '+HL+';background:transparent;position:relative}',
 H+'.plgc.d1,'+H+'.plgc.d2,'+H+'.plgc.miss{background:transparent;border-color:'+HL+'}',
 H+'.plgc.d1::after,'+H+'.plgc.d2::after{content:"";position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:'+OK+'}',
 H+'.plgc.d2::after{background:transparent;box-shadow:inset 0 0 0 1px '+OK+'}',
 H+'.plgc.miss::after{content:"";position:absolute;left:50%;top:50%;width:6px;height:1px;margin-left:-3px;background:'+T3+'}',
 H+'.plgc.td{outline:0;box-shadow:inset 0 -2px 0 '+ACC+'}',
 /* done LED */
 H+'.pltick,'+H+'.plhk{width:24px;height:24px;border-radius:'+R1+';border:1px solid var(--hl-strong,rgba(255,255,255,.2));background:transparent;font-size:0;position:relative;margin-top:2px}',
 H+'.pltick:hover,'+H+'.plhk:hover{background:'+S3+'}',
 H+'.plblk.done .pltick,'+H+'.plh1.done .plhk,'+H+'.plh1.half .plhk{background:transparent;border-color:'+HL2+'}',
 H+'.plblk.done .pltick::after,'+H+'.plh1.done .plhk::after,'+H+'.plh1.half .plhk::after{content:"";position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:'+OK+';box-shadow:0 0 6px rgba(95,196,138,.5)}',
 H+'.plh1.half .plhk::after{background:transparent;box-shadow:inset 0 0 0 1px '+OK+'}',
 H+'.pldone{color:'+OK+';font:500 var(--fs-xs,11px)/16px var(--mono);text-transform:uppercase;letter-spacing:.08em}',
 H+'.pldr .dot{width:6px;height:6px}',
 H+'.pldr.now{background:'+DIM+';border-color:var(--acc-line,rgba(var(--acc-rgb,240,166,58),.45))}',
 H+'.pldr .tm{font-family:var(--mono);color:'+T3+'}',
 /* buttons and inputs */
 H+':is(.plgo,.plbig,.stbtn){border-radius:'+R2+';font-weight:600;transition:background var(--d1,120ms),transform var(--d1,120ms)}',
 H+':is(.plgo,.plbig,.stbtn):active{transform:translateY(1px)}',
 H+':is(.plgo,.plbig,.stbtn):focus-visible{outline:0;box-shadow:0 0 0 2px var(--s0,#0b0c0e),0 0 0 4px var(--acc-line,rgba(var(--acc-rgb,240,166,58),.45))}',
 H+':is(.plgo,.stbtn).alt{background:transparent;border:1px solid '+HL2+';color:'+T1+'}',
 H+':is(.plgo,.stbtn).alt:hover{background:'+S3+'}',
 H+':is(.plsheet,.stsheet) :is(input,select,textarea){border-radius:'+R1+';border:1px solid '+HL2+';background:var(--s0,#0b0c0e)}',
 H+':is(.plsheet,.stsheet) :is(input,select,textarea):focus-visible{outline:0;border-color:var(--acc-line,rgba(var(--acc-rgb,240,166,58),.45));box-shadow:0 0 0 2px '+DIM+'}',
 /* path card, others, smart */
 H+'.pplist li{border-radius:'+R1+'}',
 H+'.pp-next{background:'+DIM+'}',
 H+'.pplist .ppd{font-variant-numeric:tabular-nums}',
 H+'.plx2f label,'+H+'.plpgf label,'+H+'.plcopy label{font:500 var(--fs-xs,11px)/16px var(--mono);text-transform:uppercase;letter-spacing:.08em;color:'+T3+'}',
 H+'.smnow .placts button{font:500 var(--fs-sm,13px)/18px var(--sans);border:1px solid '+HL2+';border-radius:'+R2+';background:transparent;color:'+T1+';padding:7px 12px;cursor:pointer}',
 H+'.smnow .placts button:hover{background:'+S3+'}',
 H+'.sme{font:500 11px/20px var(--mono);color:'+ACC+';letter-spacing:.08em;width:22px;text-align:left}',
 H+'.smnight{background:var(--s2,#171a1e);border-radius:'+R2+'}',
 H+'.smmoon{width:6px;height:6px;border-radius:50%;background:'+ACC+';margin-top:8px;font-size:0}',
 H+'.plcarry{background:'+DIM+';border-radius:'+R1+'}',
 /* banners */
 H+':is(.plban,.stbanner){background:var(--s2,#171a1e);border:1px solid '+HL2+';border-left:2px solid '+ACC+';border-radius:'+R2+';box-shadow:inset 0 1px 0 rgba(255,255,255,.04);padding:12px 14px}',
 H+':is(.plban,.stbanner) p{font:400 var(--fs-sm,13px)/19px var(--sans);color:'+T1+'}',
 H+':is(.plban,.stbanner) .stx{border-radius:'+R1+'}',
 H+'.plban .plcd{font-family:var(--mono);font-variant-numeric:tabular-nums;color:'+ACC+'}',
 H+'.plcdm{height:2px;background:'+HL2+';overflow:hidden}',
 H+'.plcdm i{display:block;height:100%;width:100%;background:'+ACC+';transition:width 1s linear}',
 '.plban-toast,'+H+'body .plban.plban-toast{bottom:calc(96px + env(safe-area-inset-bottom))}',
 '@media (prefers-reduced-motion:reduce){'+H+'.plcdm i{transition:none}'+H+':is(.plgo,.plbig,.stbtn){transition:none}}'
 ].join('\n');
 var st=document.createElement('style');st.id='ctl-plan-css';st.textContent=css;document.head.appendChild(st);
})();
