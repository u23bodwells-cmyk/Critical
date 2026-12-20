/* ===== Console look: Exams, Reference and On the go tabs, plus the glossary overlay ===== */
(function(){
 if(document.getElementById('ctlPages'))return;
 var E='html.ctl.ctl #page-exam ',F='html.ctl.ctl #page-ref ',G='html.ctl.ctl #page-go ',O='html.ctl.ctl .tlov ';
 var MONO='var(--mono,"IBM Plex Mono",monospace)',HL='1px solid var(--hl,rgba(255,255,255,.07))',HL2='1px solid var(--hl2,rgba(255,255,255,.12))';
 var S1='var(--s1,#111316)',S2='var(--s2,#171a1e)',S3='var(--s3,#1e2227)',S0='var(--s0,#0b0c0e)',R1='var(--r1,3px)',R2='var(--r2,6px)';
 var T1='var(--t1,#ecebe8)',T2='var(--t2,#a7a9ad)',T3='var(--t3,#6e7177)',ACC='var(--acc,#f0a63a)',ACL='var(--acc-line,rgba(var(--acc-rgb,240,166,58),.45))',ACD='var(--acc-dim,rgba(var(--acc-rgb,240,166,58),.14))',ERR='var(--err,#ef6a5b)',OK='var(--ok,#5fc48a)';
 var EYE='font:500 11px/1.2 '+MONO+';letter-spacing:.08em;text-transform:uppercase;color:'+T3;
 var PANEL='background:'+S1+';border:'+HL+';border-radius:'+R2+';box-shadow:inset 0 1px 0 rgba(255,255,255,.04)';
 var BTN='font:500 13px var(--sans,"IBM Plex Sans",sans-serif);background:transparent;color:'+T1+';border:'+HL2+';border-radius:'+R2+';box-shadow:none;cursor:pointer;transition:background var(--d1,120ms) var(--e-out,ease),transform var(--d1,120ms)';
 var PRI='background:'+ACC+';border-color:'+ACC+';color:#1a1206;font-weight:600';
 var css=[
 /* panels and headings */
 E+'.card,'+F+':is(.card,.fcard),'+G+':is(.golv,.golast){'+PANEL+';position:relative}',
 E+'.exw{gap:12px;max-width:820px;margin:0}',
 E+'.exw h1,'+F+'h1,'+G+'.gohead h1{font-size:var(--fs-xl,26px);letter-spacing:-.02em;font-weight:600;margin:4px 0}',
 E+'.exw .lead,'+G+'.gohead p{color:'+T2+';font-size:var(--fs-md,15px);line-height:1.5}',
 E+'.card h2,'+F+'.card h2{'+EYE+';margin:0 0 10px}',
 E+'.card h2:not(:first-child){margin-top:18px}',
 E+'.exnote{color:'+T2+';font-size:var(--fs-sm,13px)}',
 /* classes that replaced inline styles in 0330 */
 E+'.mt8{margin-top:8px}',E+'.mt10{margin-top:10px}',E+'.mt12{margin-top:12px}',E+'.my10{margin:10px 0}',
 E+'.exgrow{flex:1 1 220px}',E+'.exsm{padding:6px 10px;font-size:13px}',E+'.exw110{width:110px}',E+'.exw84{width:84px}',
 /* buttons */
 E+'.exbtn{'+BTN+';padding:9px 14px;min-height:38px}',
 E+'.exbtn:hover{background:'+S3+'}',
 E+'.exbtn:active{transform:translateY(1px)}',
 E+'.exbtn:not(.alt):not(.bad){'+PRI+'}',
 E+'.exbtn:not(.alt):not(.bad):hover{background:#f5b65a}',
 E+'.exbtn.bad{background:'+ERR+';border-color:'+ERR+';color:#1a0806}',
 /* chips */
 E+'.exchip,'+E+'.exser button{background:'+S2+';border:'+HL+';border-radius:'+R2+';color:'+T1+';font:500 14px var(--sans,sans-serif);padding:9px 12px;box-shadow:none;transition:background var(--d1,120ms) var(--e-out,ease)}',
 E+'.exchip span,'+E+'.exser button span{font:400 11px '+MONO+';letter-spacing:.04em;color:'+T3+';margin-top:2px}',
 E+'.exchip:hover,'+E+'.exser button:hover{background:'+S3+'}',
 E+'.exchip.on{border-color:'+ACL+';background:'+ACD+'}',
 E+'.exser button.did{border-color:rgba(95,196,138,.4)}',E+'.exser button.did span{color:'+OK+'}',
 E+'.exnow{background:'+ACD+';color:'+ACC+';border:1px solid '+ACL+';border-radius:'+R1+';font:500 10px '+MONO+';letter-spacing:.08em;padding:1px 5px}',
 /* clock and meter */
 E+'.exclock{font:500 56px/1.05 '+MONO+';font-variant-numeric:tabular-nums;letter-spacing:-.02em;text-align:left;color:'+T1+'}',
 E+'.exclock.warn{color:'+ACC+'}',E+'.exclock.over{color:'+ERR+'}',
 E+'.exsub{text-align:left;'+EYE+';margin:6px 0 0}',
 E+'.exbar{height:2px;background:var(--hl2,rgba(255,255,255,.12));border-radius:0;overflow:hidden;margin:14px 0 8px}',
 E+'.exbar i,'+E+'.exbar i.warn{background:'+ACC+';border-radius:0;transition:width .5s linear}',
 E+'.exbar i.over{background:'+ERR+'}',
 /* inputs */
 E+'.exin,'+E+'.exa input,'+E+'.exa textarea{background:'+S0+';border:'+HL2+';border-radius:'+R1+';color:'+T1+'}',
 E+'.exa button{background:transparent;border:'+HL+';border-radius:'+R1+';color:'+T2+'}',
 E+'.exhist div{border-top:'+HL+'}',E+'.exhist b,'+E+'.extag{font-family:'+MONO+';font-variant-numeric:tabular-nums}',
 E+'a:not(.exbtn){color:'+ACC+'}',
 /* Reference: CSS only */
 F+'.card h2{margin-top:0}',F+'.note{color:'+T2+'}',
 F+'.fgrid{gap:12px}',F+'.fcard h3{'+EYE+';margin:0 0 10px}',
 F+'.f{font-variant-numeric:tabular-nums}',F+'.d{color:'+T2+'}',
 F+'.search{background:'+S0+';border:'+HL2+';border-radius:'+R1+';color:'+T1+'}',
 F+'dl.gl dt{color:'+T1+';font-weight:600}',F+'dl.gl dd{color:'+T2+'}',
 /* On the go */
 G+'.goeye{'+EYE+';margin-top:4px}',
 G+'.goic{width:16px;height:16px;flex:none;display:inline-block;vertical-align:-3px;margin-right:6px}',
 G+'.gosub .goic{margin:0}',G+'.gosub span{font-size:0;display:inline-flex}',
 G+'.goopt,'+G+'.gosub,'+G+'.wbtn,'+G+'.gol{'+BTN+';background:'+S1+'}',
 G+'.goopt{padding:11px 12px}',
 G+'.goopt.on{background:'+ACD+';border-color:'+ACL+'}',
 G+'.gosub{border-radius:'+R2+';padding:9px 12px;gap:8px}',
 G+'.gosub.on{'+PRI+'}',
 G+'.gosub.lock{opacity:.6}',
 G+'.wbtn.pri{'+PRI+'}',
 G+'.golast{border-left:2px solid '+ACC+'}',
 G+'.gobar b{'+EYE+';color:'+T1+'}',G+'.gobar span{font:400 12px '+MONO+';font-variant-numeric:tabular-nums;color:'+T3+'}',
 G+'.golv{padding:4px 14px}',G+'.golv summary{font:500 13px '+MONO+';letter-spacing:.04em}',
 G+'.gou{border-top:'+HL+'}',G+'.gout{'+EYE+'}',
 G+'.gol{background:'+S0+';padding:12px;min-height:48px;text-align:left}',
 G+'.gol:hover,'+G+'.goopt:hover,'+G+'.gosub:not(.on):hover{background:'+S3+'}',
 G+'.golt{font-weight:500}',G+'.golm{font:400 11px '+MONO+';color:'+T3+';font-variant-numeric:tabular-nums}',
 G+'.gol.done{border-color:rgba(95,196,138,.35)}',G+'.gol.done .golm{color:'+OK+';font-weight:500}',
 G+'.gol:active,'+G+'.goopt:active{transform:translateY(1px)}',
 /* glossary overlay */
 O.trim()+'{background:'+S0+';color:'+T1+'}',
 O+'.tlbar{background:'+S0+';border-bottom:'+HL+';padding:6px 0 10px}',
 O+'.tlbar b{'+EYE+';color:'+T1+'}',
 O+'.wbtn{'+BTN+';padding:7px 12px}',O+'.wbtn:hover{background:'+S3+'}',
 O+'.tlnote,'+O+'.tlck{color:'+T2+'}',
 O+'.tlq{background:'+S1+';border:'+HL2+';border-radius:'+R1+';color:'+T1+'}',
 O+'.tlitem,'+O+'.tlf{'+PANEL+'}',
 O+'.tlletter{font:500 11px '+MONO+';letter-spacing:.08em;color:'+ACC+'}',
 O+'.tltag{font:500 10px '+MONO+';letter-spacing:.06em;text-transform:uppercase;border-radius:'+R1+';color:'+T3+'}',
 O+'.tlsrc{font:400 11px '+MONO+';color:'+T3+'}',
 O+'.tlu{'+EYE+';color:'+T1+';margin:18px 0 4px}',O+'.tlu small{color:'+T3+'}',
 O+'.tlfh{font:500 11px '+MONO+';color:'+T2+'}',
 O+'.tlok{color:'+OK+';font:500 11px '+MONO+'}',O+'.tlpr{color:'+ACC+';font:500 11px '+MONO+'}',
 O+'.tlkey{border-top:'+HL+'}',
 'html.ctl.ctl .tlbtn span:empty{display:none}',
 'html.ctl.ctl .tlbtn{background:'+S1+';border:'+HL2+';border-radius:'+R2+';font-weight:500;font-size:13px}',
 '@media (max-width:899px){'+E+'.exclock{font-size:44px}}',
 '@media (prefers-reduced-motion:reduce){'+E+'.exbar i{transition:none}}'
 ].join('\n');
 var st=document.createElement('style');st.id='ctlPages';st.textContent=css;document.head.appendChild(st);
})();
