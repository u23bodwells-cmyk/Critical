/* ===== Control-room look 3: HUD details ===== */
/* Instrument-panel details on top of the control-room look: hairline panels, corner brackets, mono labels, segmented meters, faint grid. CSS only, scoped to html.ctl, never touches #page-sim. */
(function(){
 if(document.getElementById('ctlHud'))return;
 var X='html.ctl.ctl ';
 var BR='content:"";background:none!important;box-shadow:none!important;filter:none;margin:0;transform:none;display:block;position:absolute;width:6px;height:6px;pointer-events:none;border:0 solid var(--hl-strong,rgba(255,255,255,.2));transition:border-color var(--d2,200ms) var(--e-out,ease);';
 var SEG='-webkit-mask-image:repeating-linear-gradient(90deg,#000 0,#000 6px,transparent 6px,transparent 8px);mask-image:repeating-linear-gradient(90deg,#000 0,#000 6px,transparent 6px,transparent 8px);';
 var css=[
 /* radius tokens */
 X+':is(.card,.unit,.fcard,.hero,.mvcard,.dstat,.neorank){border-radius:var(--r2,6px)}',
 X+':is(.modal>div,.mcard,.cfm>div,.stbox,.plbox,.calcbox){border-radius:var(--r3,10px)}',
 X+':is(.big,.ghost,.xbtn,.stbtn,.wbtn,.skip,.cfm button,.opt,.nextup,.mt,.toast){border-radius:var(--r2,6px)}',
 X+':is(.pill,.prose .eq){border-radius:var(--r1,3px)}',
 X+':is(.msb,.lvb,.gsb){border-radius:var(--r2,6px)}',
 X+':is(.msi,.uicon,.dot){border-radius:var(--r1,3px)}',
 /* faint static grid (pure 1px lines) */
 /* no backdrop grid: flat --s0 reads calmer; depth comes from hairlines */
 X+'body{background-image:none}',
 /* corner brackets */
 X+':is(.hero,.card,.msb.on,.mcard){position:relative}',
 X+':is(.hero,.card,.msb.on,.mcard)::before{'+BR+'top:-1px;left:-1px;right:auto;bottom:auto;border-top-width:1px;border-left-width:1px}',
 X+':is(.hero,.card,.msb.on,.mcard)::after{'+BR+'bottom:-1px;right:-1px;top:auto;left:auto;border-bottom-width:1px;border-right-width:1px}',
 X+':is(.hero,.card,.mcard)::before,'+X+':is(.hero,.card,.mcard)::after{display:block;animation:none;opacity:1}',
 X+':is(.card,.unit):hover::before,'+X+':is(.card,.unit):hover::after,'+X+'.msb.on::before,'+X+'.msb.on::after,'+X+'.hero::before,'+X+'.hero::after{border-color:var(--accent)}',
 X+'.unit{position:relative}',
 X+'.unit::before{'+BR+'top:-1px;left:-1px;right:auto;bottom:auto;border-top-width:1px;border-left-width:1px;display:block}',
 X+'.unit::after{'+BR+'bottom:-1px;right:-1px;top:auto;left:auto;border-bottom-width:1px;border-right-width:1px;display:block}',
 /* labels on a hairline strip */
 X+':is(.sec-h,.mkick,.nextup .nk,.pkick,.eyebrow,.stlab){font:500 var(--fs-xs,11px)/16px var(--mono);text-transform:uppercase;letter-spacing:.08em;color:var(--t3,#7a7d83);font-variant-numeric:tabular-nums}',
 X+'.sec-h{padding-bottom:var(--sp2,8px);border-bottom:1px solid var(--hl,var(--line));margin:var(--sp8,32px) 0 var(--sp4,16px)}',
 X+'.nextup .nk{color:var(--accent);display:flex;align-items:center;gap:6px}',
 X+'.nextup .nk::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--accent);flex:none}',
 X+'.uhead h2{font:500 var(--fs-xs,11px)/16px var(--mono);text-transform:uppercase;letter-spacing:.08em}',
 X+'.card h2{font:500 var(--fs-xs,11px)/16px var(--mono);text-transform:uppercase;letter-spacing:.08em;color:var(--t2,var(--muted));padding-bottom:var(--sp2,8px);border-bottom:1px solid var(--hl,var(--line))}',
 /* readouts */
 X+':is(.stat b,.dstat b,.ro b){font-family:var(--mono);font-weight:500;font-variant-numeric:tabular-nums;letter-spacing:0}',
 X+'.dstat b{font-size:24px}',
 X+':is(.msp,.lvb i,.uprog+*){font-variant-numeric:tabular-nums}',
 X+'#streakPill,'+X+'#xpPill{text-align:right;letter-spacing:0;gap:6px}',
 X+'#xpPill::after{content:"";width:6px;height:6px;border-radius:50%;background:var(--accent);margin-left:2px;flex:none}',
 X+'#streakPill::after{content:"";width:6px;height:6px;border-radius:50%;background:var(--ok,var(--good));margin-left:2px;flex:none}',
 /* segmented meters */
 X+':is(.lvlbar,.pbar,.uprog,.stbar,.bbar,.qbar,.nrbar,.mbar,.memmeter){'+SEG+'border-radius:0}',
 X+':is(.lvlbar,.pbar,.uprog,.stbar,.bbar,.qbar)>div,'+X+':is(.mbar,.memmeter) i,'+X+'.nrbar b{border-radius:0}',
 X+'.lvlbar{height:4px}',X+'.uprog{height:2px}',
 /* reactor ring labels */
 X+'.neocore .lbl{font:500 11px var(--mono);text-transform:uppercase;letter-spacing:.1em;color:var(--faint)}',
 X+'.neocore .lbl b{font:600 13px var(--mono);letter-spacing:.04em;color:var(--text)}',
 /* player */
 X+'.pkick,'+X+'.qckick{font:500 var(--fs-xs,11px)/16px var(--mono);text-transform:uppercase;letter-spacing:.08em}',
 X+'.ptop{border-bottom:1px solid var(--line)}',
 X+'.pfoot{border-top:1px solid var(--line)}',
 X+'#pBody .opts .opt::before{width:22px;height:22px;display:grid;place-items:center;border:1px solid var(--line2);border-radius:var(--r1,3px);font:500 11px var(--mono);color:var(--muted);background:var(--bg)}',
 X+'#pBody .opts .opt:hover::before,'+X+'#pBody .opts .opt.sel::before{border-color:var(--accent);color:var(--accent)}',
 X+'#pBody .opts .opt.right::before{border-color:var(--good-line);color:var(--good)}',
 X+'#pBody .opts .opt.wrong::before{border-color:var(--bad-line);color:var(--bad)}',
 X+'.qprompt{padding-bottom:12px;border-bottom:1px solid var(--line)}'
 ].join('\n');
 var s=document.createElement('style');s.id='ctlHud';s.textContent=css;document.head.appendChild(s);
})();
