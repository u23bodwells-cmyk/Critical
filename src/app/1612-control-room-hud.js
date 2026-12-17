/* ===== Control-room look 3: HUD details ===== */
/* Instrument-panel details on top of the control-room look: hairline panels, corner brackets, mono labels, segmented meters, faint grid. CSS only, scoped to html.ctl, never touches #page-sim. */
(function(){
 if(document.getElementById('ctlHud'))return;
 var X='html.ctl.ctl ';
 var BR='content:"";background:none!important;box-shadow:none!important;filter:none;margin:0;transform:none;display:block;position:absolute;width:9px;height:9px;pointer-events:none;border:0 solid var(--line2);transition:border-color .15s;';
 var SEG='-webkit-mask-image:repeating-linear-gradient(90deg,#000 0,#000 6px,transparent 6px,transparent 8px);mask-image:repeating-linear-gradient(90deg,#000 0,#000 6px,transparent 6px,transparent 8px);';
 var css=[
 /* radius tokens */
 X+':is(.card,.unit,.fcard,.hero,.mvcard,.dstat,.neorank){border-radius:2px}',
 X+':is(.modal>div,.mcard,.cfm>div,.stbox,.plbox,.calcbox){border-radius:2px}',
 X+':is(.big,.ghost,.xbtn,.stbtn,.wbtn,.skip,.cfm button,.pill,.opt,.nextup,.mt,.toast,.prose .eq){border-radius:2px}',
 X+':is(.msb,.lvb,.gsb){border-radius:2px}',
 X+':is(.msi,.uicon,.dot){border-radius:2px}',
 /* faint static grid (pure 1px lines) */
 X+'body{background-image:linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px);background-size:24px 24px;background-position:-1px -1px}',
 X+'#player{background-image:linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px);background-size:24px 24px}',
 /* corner brackets */
 X+':is(.hero,.card,.msb.on,.mcard){position:relative}',
 X+':is(.hero,.card,.msb.on,.mcard)::before{'+BR+'top:-1px;left:-1px;right:auto;bottom:auto;border-top-width:1px;border-left-width:1px}',
 X+':is(.hero,.card,.msb.on,.mcard)::after{'+BR+'bottom:-1px;right:-1px;top:auto;left:auto;border-bottom-width:1px;border-right-width:1px}',
 X+':is(.hero,.card,.mcard)::before,'+X+':is(.hero,.card,.mcard)::after{display:block;animation:none;opacity:1}',
 X+':is(.card,.unit):hover::before,'+X+':is(.card,.unit):hover::after,'+X+'.msb.on::before,'+X+'.msb.on::after,'+X+'.hero::before,'+X+'.hero::after{border-color:var(--accent)}',
 X+'.unit{position:relative}',
 X+'.unit::before{'+BR+'top:-1px;left:-1px;right:auto;bottom:auto;border-top-width:1px;border-left-width:1px;display:block}',
 X+'.unit::after{'+BR+'bottom:-1px;right:-1px;top:auto;left:auto;border-bottom-width:1px;border-right-width:1px;display:block}',
 X+'.msb.on::before{width:7px;height:7px}',X+'.msb.on::after{width:7px;height:7px}',
 /* labels on a hairline strip */
 X+':is(.sec-h,.mkick,.nextup .nk,.pkick,.eyebrow,.stlab){font:500 11px var(--mono);text-transform:uppercase;letter-spacing:.12em;color:var(--faint)}',
 X+'.sec-h{padding-bottom:8px;border-bottom:1px solid var(--line);margin:28px 0 14px}',
 X+'.nextup .nk{color:var(--accent);display:flex;align-items:center;gap:6px}',
 X+'.nextup .nk::before{content:"";width:5px;height:5px;background:var(--accent);flex:none}',
 X+'.uhead h2{font:500 12px var(--mono);text-transform:uppercase;letter-spacing:.12em}',
 X+'.card h2{font:500 12px var(--mono);text-transform:uppercase;letter-spacing:.12em;color:var(--muted);padding-bottom:8px;border-bottom:1px solid var(--line)}',
 /* readouts */
 X+':is(.stat b,.dstat b,.ro b){font-family:var(--mono);font-weight:500;font-variant-numeric:tabular-nums;letter-spacing:0}',
 X+'.dstat b{font-size:24px}',
 X+':is(.msp,.lvb i,.uprog+*){font-variant-numeric:tabular-nums}',
 X+'#streakPill,'+X+'#xpPill{text-align:right;letter-spacing:0;gap:6px}',
 X+'#xpPill::after{content:"";width:5px;height:5px;background:var(--accent);margin-left:2px;flex:none}',
 X+'#streakPill::after{content:"";width:5px;height:5px;border-radius:50%;background:var(--good);box-shadow:0 0 4px var(--good);margin-left:2px;flex:none}',
 /* segmented meters */
 X+':is(.lvlbar,.pbar,.uprog,.stbar,.bbar,.qbar,.nrbar,.mbar,.memmeter){'+SEG+'border-radius:0}',
 X+':is(.lvlbar,.pbar,.uprog,.stbar,.bbar,.qbar)>div,'+X+':is(.mbar,.memmeter) i,'+X+'.nrbar b{border-radius:0}',
 X+'.lvlbar{height:6px}',X+'.uprog{height:3px}',
 /* reactor ring labels */
 X+'.neocore .lbl{font:500 11px var(--mono);text-transform:uppercase;letter-spacing:.1em;color:var(--faint)}',
 X+'.neocore .lbl b{font:600 13px var(--mono);letter-spacing:.04em;color:var(--text)}',
 /* player */
 X+'.pkick,'+X+'.qckick{font:500 11px var(--mono);text-transform:uppercase;letter-spacing:.12em}',
 X+'.ptop{border-bottom:1px solid var(--line)}',
 X+'.pfoot{border-top:1px solid var(--line)}',
 X+'#pBody .opts .opt::before{width:22px;height:22px;display:grid;place-items:center;border:1px solid var(--line2);border-radius:2px;font:500 11px var(--mono);color:var(--muted);background:var(--bg)}',
 X+'#pBody .opts .opt:hover::before,'+X+'#pBody .opts .opt.sel::before{border-color:var(--accent);color:var(--accent)}',
 X+'#pBody .opts .opt.right::before{border-color:var(--good-line);color:var(--good)}',
 X+'#pBody .opts .opt.wrong::before{border-color:var(--bad-line);color:var(--bad)}',
 X+'.qprompt{padding-bottom:12px;border-bottom:1px solid var(--line)}'
 ].join('\n');
 var s=document.createElement('style');s.id='ctlHud';s.textContent=css;document.head.appendChild(s);
})();
