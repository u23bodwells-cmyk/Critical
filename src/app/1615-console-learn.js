/* ===== Console layout: Learn page ===== */
(function(){
 var R=document.documentElement;
 function ctl(){return R.classList.contains('ctl')}
 var P='html.ctl.ctl #page-learn',M='@media (min-width:900px){',E='}';
 var SEG='mask-image:linear-gradient(90deg,#000 calc(100% - 2px),transparent 0);-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 2px),transparent 0);mask-size:2% 100%;-webkit-mask-size:2% 100%;mask-repeat:repeat-x;-webkit-mask-repeat:repeat-x;';
 var LAB='font:500 12px/16px var(--mono);text-transform:none;letter-spacing:0;color:var(--muted);';
 var PANE='background:var(--panel);border:0!important;border-radius:0;box-shadow:none;margin:0;';
 var css=[
 /* grid frame */
 P+'.show{display:grid;grid-template-columns:minmax(0,1fr);gap:0;padding:0;margin:0;max-width:none;width:auto;background:var(--bg);border-bottom:1px solid var(--line);grid-template-areas:"resume" "hero" "lv" "ro" "today" "subj"}',
 M+P+'.show{grid-template-columns:minmax(0,1fr) 400px;grid-template-areas:"resume resume" "hero ro" "lv ro" "subj today"}'+E,
 '@media (min-width:900px) and (max-width:1199px){'+P+'.show{grid-template-columns:minmax(0,1fr) minmax(300px,36%)}}',
 P+' > *{min-width:0}',
 P+' > .resumebar{grid-area:resume}',
 P+'::before{content:"";grid-area:resume;display:block}',
 P+' > .hero{grid-area:hero}',
 P+' > .lvpick{grid-area:lv}',
 P+' > .cl-ro{grid-area:ro}',
 P+' > .modesw{grid-area:subj}',
 P+' > #motCard{grid-area:today}',
 P+' > :is(.card,.row2,.tlrow,.units,#saveCard):not(#motCard){grid-column:1/-1}',
 P+' > :not(.resumebar):not(.hero):not(.lvpick):not(.cl-ro):not(.modesw):not(#motCard){grid-column:1/-1}',
 P+' :is(.hero,.card,.mcard,.unit)::before,'+P+' :is(.hero,.card,.mcard,.unit)::after{display:none!important;animation:none}',
 /* panes */
 P+' > .hero{'+PANE+'padding:20px 24px 24px;border-bottom:0;overflow:hidden}',
 M+P+' > :is(.hero,.lvpick,.modesw){border-right:1px solid var(--line)}'+E,
 P+' > :is(.modesw,.cl-ro,#motCard){border-top:1px solid var(--line)}',
 P+' > .hero > div{display:block}',
 P+' .hero h1{font:600 15px/20px var(--sans);letter-spacing:0;margin:0}',
 P+' .hero > div > p{color:var(--muted);font-size:13px;line-height:20px;max-width:68ch;margin:4px 0 0}',
 P+' .nextup{display:block;margin:28px 0 24px;padding:0 0 0 16px;border:0;border-left:2px solid var(--accent);border-radius:0;background:none;box-shadow:none}',
 P+' .nextup .nk{display:block;font:400 12px/16px var(--sans);text-transform:none;letter-spacing:0;color:var(--accent)}',
 P+' .nextup>b{display:block;font:600 36px/44px var(--sans);letter-spacing:-.015em;color:var(--text);margin-top:4px}',
 P+' .nextup>b::after{content:"";display:inline-block;width:3px;height:30px;background:var(--accent);margin-left:8px;vertical-align:-3px;animation:clcur 1.1s steps(2) infinite}',
 P+' .nextup .nh{display:block;color:var(--muted);max-width:60ch;margin-top:8px;font-size:14px;line-height:20px}',
 P+' .nextup.warn{border-left-color:var(--bad)}',
 P+' .hero :is(.big,.ghost){display:inline-flex;align-items:center;justify-content:center;height:40px;padding:0 16px;margin:0 8px 8px 0;border-radius:2px;font:500 14px var(--sans);width:auto;box-shadow:none}',
 P+' .hero .big{background:var(--accent);border:1px solid var(--accent);color:var(--on-accent);font-weight:600}',
 P+' .hero .big:hover{background:var(--accent-h)}',
 P+' .hero .ghost{background:none;border:1px solid var(--line2);color:var(--text)}',
 P+' .hero .ghost:hover{border-color:var(--muted)}',
 P+' .hero .ctlm-fx{display:none}',
 /* levels */
 P+' > .lvpick{'+PANE+'border-top:0;position:relative;display:flex;flex-wrap:nowrap;gap:0;padding:44px 24px 20px;overflow-x:auto;scrollbar-width:none;counter-reset:cl}',
 P+' > .lvpick::before{content:"Levels";position:absolute;left:24px;top:16px;font:600 13px/16px var(--sans);color:var(--text)}',
 P+' .lvb{flex:1 1 0;min-width:112px;display:block;text-align:left;background:none;border:0;border-top:2px solid var(--line2);border-radius:0;box-shadow:none;padding:12px 12px 0 0;margin:0;position:relative;counter-increment:cl}',
 P+' .lvb.on{border-top-color:var(--accent)}',
 P+' .lvb>b{font-size:0;line-height:0;display:block;color:var(--faint)}',
 P+' .lvb>b::before{content:counter(cl);font:500 12px/16px var(--mono);color:var(--faint)}',
 P+' .lvb.on>b::before{color:var(--accent)}',
 P+' .lvb>span:not(.lvn){display:block;font:500 13px/18px var(--sans);color:var(--muted);margin-top:4px;white-space:normal}',
 P+' .lvb.on>span:not(.lvn){color:var(--text)}',
 P+' .lvb .lvn{display:block;font:400 12px/16px var(--mono);color:var(--faint);margin-top:2px}',
 P+' .lvb>i,'+P+' .lvb>b::after,'+P+' .lvb::after,'+P+' .lvb *::after{display:none!important}',
 P+' .lvb.lk{opacity:.5}',
 /* subjects */
 P+' > .modesw{'+PANE+'display:block;padding:44px 24px 12px;position:relative;overflow:hidden}',
 P+' > .modesw::before{content:"Subjects";position:absolute;left:24px;top:16px;font:600 13px/16px var(--sans);color:var(--text)}',
 P+' .msb{display:grid;grid-template-columns:minmax(160px,264px) minmax(0,1fr) 64px;align-items:center;column-gap:16px;width:100%;text-align:left;background:none;border:0;border-top:1px solid var(--line);border-radius:0;box-shadow:none;padding:10px 0 10px 12px;margin:0;position:relative;color:var(--text);min-height:56px}',
 P+' .msb:first-child{border-top:0}',
 P+' .msb:hover{background:#171a1d}',
 P+' .msb.on::before{display:block!important;content:"";position:absolute;left:0;top:12px;bottom:12px;width:2px;height:auto;background:var(--accent);border:0}',
 P+' .msb.on::after{display:none!important}',
 P+' .msb .msi{display:none}',
 P+' .msb .mst{display:block;grid-column:1;text-align:left}',
 P+' .msb .mst b{display:block;font:600 14px/20px var(--sans);color:var(--text)}',
 P+' .msb .mst span{display:block;font:400 12px/16px var(--sans);color:var(--muted)}',
 P+' .msb .cl-cells{grid-column:2;display:grid;grid-template-columns:repeat(auto-fill,6px);gap:2px;align-content:center}',
 P+' .msb .cl-cells i{width:6px;height:6px;background:var(--faint);opacity:.5;display:block}',
 P+' .msb .cl-cells i.d{background:var(--accent);opacity:1}',
 P+' .msb .cl-cells i.nx{background:transparent;outline:1px solid var(--accent);outline-offset:-1px;opacity:1;animation:clblink 1.2s steps(2) infinite}',
 P+' .msb .msp{grid-column:3;grid-row:1;text-align:right;font:400 12px var(--mono);color:var(--muted);background:none;border:0;padding:0}',
 P+' .msb.mslk .mst b,'+P+' .msb.mslk .mst span,'+P+' .msb.mslk .msp{color:var(--faint)}',
 P+' .msb.mslk .mst b::after{content:"locked";font:400 11px var(--mono);margin-left:8px;color:var(--faint)}',
 P+' .msb.mslk .cl-cells i{opacity:.22}',
 /* readouts */
 P+' > .cl-ro{background:var(--panel);display:flex;flex-direction:column;border-top:0;border-bottom:0}',
 P+' .cl-ro > *{padding:16px 24px;border-top:1px solid var(--line);margin:0}',
 P+' .cl-ro > :first-child{border-top:0}',
 P+' .neocore{display:flex;flex-direction:column;align-items:stretch;text-align:left;background:none;border:0;border-radius:0;box-shadow:none;min-height:0;width:auto;height:auto}',
 P+' .neocore .lbl{order:-1;display:flex;justify-content:space-between;'+LAB+'}',
 P+' .neocore .lbl b{flex:1;font:400 12px/16px var(--sans);color:var(--muted);letter-spacing:0;text-transform:none}',
 P+' .neocore .lbl span{display:none}',
 P+' .neocore .lbl::after{content:"0\\2013 100";font:400 12px/16px var(--mono);color:var(--faint)}',
 P+' .neocore.full .lbl b{color:var(--accent)}',
 P+' .neocore .ncw{position:relative;width:100%;height:auto;display:block;margin-top:8px;padding-bottom:36px}',
 P+' .neocore .ncw canvas{display:none}',
 P+' .neocore .ncv{position:static;display:block;transform:none;text-align:left}',
 P+' .neocore .ncv b{display:block;font:500 56px/56px var(--mono);letter-spacing:-.03em;color:var(--text)}',
 P+' .neocore .ncv span{display:none}',
 P+' .neocore .ncw::before{content:"";position:absolute;left:0;right:0;bottom:12px;height:18px;background:repeating-linear-gradient(90deg,var(--line2) 0 1px,transparent 1px 10%) 0 0/100% 100% no-repeat,repeating-linear-gradient(90deg,var(--faint) 0 1px,transparent 1px 2%) 0 100%/100% 6px no-repeat}',
 P+' .neocore .ncw::after{content:"0   25   50   75   100";white-space:pre;position:absolute;left:0;right:0;bottom:-4px;display:flex;justify-content:space-between;font:400 10px/12px var(--mono);color:var(--faint);word-spacing:0}',
 P+' .neocore .cl-nd{position:absolute;left:var(--p,0%);bottom:24px;width:2px;height:24px;background:var(--accent);margin-left:-1px}',
 P+' .cl-xp .cl-h,'+P+' .lvl .lvltxt{display:flex;justify-content:space-between;align-items:baseline;gap:12px}',
 P+' .cl-xp .cl-h{'+LAB+'}',
 P+' .cl-xp .cl-h span:first-child{font:400 12px/16px var(--sans)}',
 P+' .cl-xp .cl-v{font:500 24px/28px var(--mono);margin:8px 0 12px;color:var(--text)}',
 P+' .cl-xp .cl-v small{font:400 13px var(--mono);color:var(--muted)}',
 P+' .cl-seg,'+P+' .lvlbar{display:block;height:8px;border-radius:0;'+SEG+'background:linear-gradient(90deg,var(--accent) var(--f,0%),rgba(106,105,100,.45) 0)}',
 P+' .lvlbar{background:rgba(106,105,100,.45)!important;overflow:hidden;position:relative;margin-top:12px}',
 P+' .lvlbar>div{height:100%;border-radius:0}',
 P+' .lvl{display:flex;flex-direction:column;background:none;border:0;border-top:1px solid var(--line)}',
 P+' .lvl .lvlrow{display:block}',
 P+' .lvl .lvlrow svg{display:none}',
 P+' .lvl .lvlrow>div{display:flex;flex-direction:column}',
 P+' .lvl .lvltxt{order:-1;font:400 12px/24px var(--mono);color:var(--muted)}',
 P+' .lvl .lvltxt span:first-child{font:400 12px/24px var(--sans)}',
 P+' .lvl .lvltxt b{font:600 18px/24px var(--sans);color:var(--text);margin-left:2px}',
 /* today */
 P+' > #motCard{'+PANE+'padding:44px 24px 16px!important;position:relative;border-top:1px solid var(--line)}',
 P+' > #motCard::before{display:block!important;content:"Today";position:absolute;left:24px;top:16px;right:auto;bottom:auto;width:auto;height:auto;border:0;font:600 13px/16px var(--sans);color:var(--text);opacity:1}',
 P+' #motCard .mgrid{display:block}',
 P+' #motCard .mt{display:grid;grid-template-columns:56px minmax(0,1fr);column-gap:12px;align-items:baseline;width:100%;text-align:left;background:none;border:0;border-top:1px solid var(--line);border-radius:0;box-shadow:none;padding:10px 0;margin:0;color:var(--text);position:relative}',
 P+' #motCard .mt:first-child{border-top:0;padding-top:0}',
 P+' #motCard .mt::before,'+P+' #motCard .mt::after{display:none!important}',
 P+' #motCard .mt[data-k]::before{display:block!important;content:attr(data-k);grid-row:1/3;font:400 12px/20px var(--mono);color:var(--faint);position:static;border:0;width:auto;height:auto;opacity:1}',
 P+' #motCard .mt.mgo[data-k]::before{color:var(--accent)}',
 P+' #motCard .mt>b{grid-column:2;font:500 14px/20px var(--sans);color:var(--text)}',
 P+' #motCard .mt>span{grid-column:2;font:400 12px/16px var(--sans);color:var(--muted)}',
 P+' #motCard .mt>span.mbar{display:none}',
 P+' #motCard .mt:hover>b{color:var(--accent)}',
 P+' #motCard .mt.new{background:none}',
 P+' #motCard .mt .nbadge,'+P+' #motCard .mt .newb{display:none}',
 /* extras table */
 P+' > :is(#arnCard,#raceCard,#bedCard,.bedcardl,#cpnCard,#memCard){'+PANE+'padding:14px 24px;border-bottom:1px solid var(--line)!important}',
 P+' > :is(#arnCard,#raceCard,#bedCard,.bedcardl,#cpnCard,#memCard,.mycard,.cflearn){border-top:0}',
 P+' > #motCard + :is(#arnCard,#raceCard,#bedCard,.bedcardl,#cpnCard,#memCard,.mycard,.cflearn){border-top:0}',
 P+' :is(.arnrow,.rcrow){display:grid;grid-template-columns:minmax(160px,264px) minmax(0,1fr) auto;column-gap:32px;align-items:baseline;background:none;border:0;padding:0}',
 P+' :is(.arnic,.rcic,.cpnic2){display:none}',
 P+' :is(.arntx,.rctx){display:contents}',
 P+' :is(.arntx,.rctx)>b{grid-column:1;font:600 14px/20px var(--sans);color:var(--text);display:block}',
 P+' :is(.arntx,.rctx)>span{grid-column:2;font:400 13px/20px var(--sans);color:var(--muted);display:block;max-width:72ch}',
 P+' :is(.arnrow,.rcrow) :is(.xbtn,.wbtn,.arngo,.cpngo2){grid-column:3;grid-row:1;background:none!important;border:0!important;box-shadow:none!important;padding:0!important;height:auto;min-height:0;width:auto;margin:0;font:500 13px/20px var(--sans);color:var(--text)!important;white-space:nowrap;border-radius:0}',
 P+' .rcbtns{grid-column:3;grid-row:1;display:flex;gap:16px;justify-content:flex-end}',
 P+' .rcbtns .wbtn{grid-column:auto;grid-row:auto}',
 P+' :is(.arnrow,.rcrow) :is(.xbtn,.wbtn):hover{color:var(--accent)!important;text-decoration:underline;text-underline-offset:3px}',
 /* remaining sections */
 P+' > :is(.card,.row2,.tlrow,.units,#saveCard,.mycard):not(#motCard):not(#arnCard):not(#raceCard):not(#bedCard):not(#cpnCard):not(#memCard){'+PANE+'margin:0!important;padding:20px 24px;border-top:1px solid var(--line)!important}',
 P+' > .units,'+P+' > .tlrow{padding:0}',
 P+' > .row2{padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:1px;background:var(--line);border-top:1px solid var(--line)}',
 P+' > .row2 > .card{'+PANE+'padding:20px 24px}',
 P+' .tlrow{display:flex;flex-wrap:wrap;gap:1px;background:var(--line)}',
 P+' .tlrow .tlbtn{flex:1 1 140px;background:var(--panel);border:0;border-radius:0;padding:14px 16px;box-shadow:none}',
 P+' .units{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:1px;background:var(--line);border-top:1px solid var(--line)}',
 P+' .units>.unit{'+PANE+'padding:20px 24px;margin:0}',
 P+' > .bosscard{border-top:1px solid var(--line)}',
 P+' .card h2{'+LAB+'padding-bottom:8px;border-bottom:1px solid var(--line)}',
 '@keyframes clcur{50%{opacity:.15}}@keyframes clblink{50%{opacity:.2}}',
 '@media (prefers-reduced-motion:reduce){'+P+' *{animation:none!important}}',
 /* phone */
 '@media (max-width:899px){',
 P+' > .hero{padding:16px 16px 20px}',
 P+' .nextup{margin:20px 0 16px}',
 P+' .nextup>b{font-size:26px;line-height:32px}',
 P+' .nextup>b::after{height:22px}',
 P+' .hero .big{width:100%}',
 P+' .hero .ghost{flex:1;margin-right:8px}',
 P+' .hero .ghost:last-of-type{margin-right:0}',
 P+' > .lvpick{padding:40px 16px 16px}',
 P+' > .lvpick::before,'+P+' > .modesw::before,'+P+' > #motCard::before{left:16px}',
 P+' > .modesw{padding:40px 16px 8px}',
 P+' > #motCard{padding:40px 16px 12px!important}',
 P+' > :is(#arnCard,#raceCard,#bedCard,.bedcardl,#cpnCard,#memCard){padding:14px 16px}',
 P+' :is(.arnrow,.rcrow){grid-template-columns:1fr;row-gap:4px}',
 P+' :is(.arntx,.rctx)>b,'+P+' :is(.arntx,.rctx)>span{grid-column:1}',
 P+' :is(.arnrow,.rcrow) :is(.xbtn,.wbtn,.arngo,.cpngo2),'+P+' .rcbtns{grid-column:1;grid-row:auto;justify-content:flex-start;margin-top:4px;color:var(--accent)!important}',
 P+' .cl-ro > *{padding:14px 16px}',
 P+' .neocore .ncv b{font-size:40px;line-height:40px}',
 P+' .msb{grid-template-columns:minmax(0,1fr) 56px;row-gap:6px}',
 P+' .msb .cl-cells{grid-column:1/-1;grid-row:2}',
 P+' .msb .mst{grid-row:1}',
 P+' > :is(.card,.row2,.units,#saveCard,.mycard){padding-left:16px;padding-right:16px}',
 P+' .units>.unit,'+P+' .row2>.card{padding:16px}',
 '}'
 ].join('\n');
 var st=document.createElement('style');st.id='clStyle';st.textContent=css;document.head.appendChild(st);
 /* polish: second block, loads after the first so it wins */
 var P2='html.ctl.ctl #page-learn',M2='@media (min-width:900px){',E2='}';
 var css2=[
 P2+'.show{grid-template-areas:"resume" "hero" "lv" "ro" "subj"}',
 M2+P2+'.show{grid-template-areas:"resume resume" "hero ro" "lv ro" "subj ro"}'+E2,
 P2+' > .cl-ro{grid-area:ro}',
 P2+' > .cl-ro > #motCard{position:relative;grid-area:auto;margin:0!important;border-left:0!important;border-right:0!important;border-bottom:0!important;border-top:1px solid var(--line);padding:44px 24px 16px!important;box-shadow:none}',
 P2+' .cl-ro > #motCard::before{display:block!important;content:"Today";position:absolute;left:24px;top:16px;font:600 13px/16px var(--sans);color:var(--text);opacity:1}',
 P2+' .msb .newb{font-size:0;line-height:0;border:0;padding:0;margin-left:8px;background:none;vertical-align:middle}',
 P2+' .msb .newb::before{content:"";display:inline-block;width:5px;height:5px;background:var(--accent)}',
 P2+' .lvb svg{display:none!important}',
 P2+' .neocore .lbl{display:flex;flex-direction:row;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:nowrap}',
 P2+' .neocore .lbl b{flex:0 1 auto;white-space:nowrap;align-self:flex-start}',
 P2+' .neocore .lbl::after{display:block;align-self:flex-start;margin:0 0 0 auto;white-space:nowrap;font:400 12px/16px var(--mono);color:var(--faint)}',
 'html.ctl.ctl body,html.ctl.ctl #player,html.ctl.ctl #page-learn{background-image:none!important}',
 '@media (max-width:899px){'+P2+' > .cl-ro > #motCard{padding:40px 16px 12px!important}'+P2+' .cl-ro > #motCard::before{left:16px}}'
 ].join('\n');
 var st2=document.createElement('style');st2.id='clStyle2';st2.textContent=css2;document.head.appendChild(st2);

 /* course index: units as dense tables (markup untouched) */
 var P3='html.ctl.ctl #page-learn';
 var H='var(--hl,rgba(255,255,255,.07))',H2='var(--hl2,rgba(255,255,255,.12))',T1='var(--t1,#ecebe8)',T2='var(--t2,#a7a9ad)',T3='var(--t3,#80838a)',ACC='var(--acc,#f0a63a)',OK='var(--ok,#5fc48a)',S3='var(--s3,#1e2227)';
 var css3=[
 P3+' .units{display:block;background:var(--s0,#0b0c0e);border-top:1px solid '+H+';counter-reset:cu}',
 P3+' .units>.unit{display:block;padding:0;border-bottom:1px solid '+H+';background:var(--s1,#111316);position:relative;counter-increment:cu}',
 P3+' .uhead{position:sticky;top:0;z-index:3;display:block;padding:10px 24px;background:var(--s2,#171a1e);border-bottom:1px solid '+H+';box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}',
 P3+' .uicon{display:none}',
 P3+' .uhead h2{display:flex;gap:12px;align-items:baseline;font:600 15px/20px var(--sans);text-transform:none;letter-spacing:-.005em;color:'+T1+';margin:0}',
 P3+' .uhead h2::before{content:"U" counter(cu,decimal-leading-zero);font:500 11px/16px var(--mono);letter-spacing:.08em;color:'+ACC+';width:44px;flex:none;font-variant-numeric:tabular-nums}',
 P3+' .uhead p{margin:2px 0 0 56px;font:400 13px/18px var(--sans);color:'+T2+';max-width:80ch}',
 P3+' .uhead p.builds{font:500 11px/16px var(--mono);letter-spacing:.06em;text-transform:uppercase;color:'+T3+';margin-top:4px;font-variant-numeric:tabular-nums}',
 P3+' .unit.full .uhead p.builds{color:'+OK+'}',
 P3+' .uprog{height:2px;background:'+H2+';margin:0}',
 P3+' .uprog>div{height:100%;background:'+ACC+'!important}',
 P3+' .unit.full .uprog>div{background:'+OK+'!important}',
 P3+' .path{padding:0;margin:0;list-style:none}',
 P3+' .path li{display:flex;align-items:stretch;border-top:1px solid '+H+';position:relative}',
 P3+' .path li:first-child{border-top:0}',
 P3+' .path li::after{display:none!important}',
 P3+' .lnode{display:grid;grid-template-columns:56px minmax(0,1fr) auto;align-items:center;column-gap:12px;flex:1;min-width:0;min-height:44px;padding:8px 24px;border-radius:0;background:none;border:0;position:relative;transition:background var(--d1,120ms) var(--e-out,ease)}',
 P3+' .lnode:hover:not(.locked){background:'+S3+'}',
 P3+' .lnode .dot{width:auto;height:auto;border:0;background:none!important;border-radius:0;font:500 12px/16px var(--mono);color:'+T3+';justify-content:flex-start;font-variant-numeric:tabular-nums;box-shadow:none}',
 P3+' .lnode .dot svg{width:12px;height:12px}',
 P3+' .lnode>span:last-child{display:contents}',
 P3+' .lnode>span:last-child br{display:none}',
 P3+' .lnode .lt{grid-column:2;grid-row:1;font:500 14px/20px var(--sans);color:'+T1+'}',
 P3+' .lnode .lm{grid-column:3;grid-row:1;font:400 11px/16px var(--mono);letter-spacing:.04em;color:'+T3+';white-space:nowrap;font-variant-numeric:tabular-nums}',
 P3+' .lnode.done .dot{color:'+OK+'}',
 P3+' .lnode.done .lt{color:'+T2+'}',
 P3+' .lnode.locked{opacity:1}',
 P3+' .lnode.locked .lt{color:'+T3+';font-weight:400}',
 P3+' .lnode.next{background:var(--acc-dim,rgba(var(--acc-rgb,240,166,58),.14));box-shadow:inset 2px 0 0 '+ACC+'}',
 P3+' .lnode.next .dot{color:'+ACC+'}',
 P3+' .lnode.next .lt{font-weight:600}',
 P3+' .lnode.next .lm::before{content:"NEXT  ";color:'+ACC+';letter-spacing:.08em}',
 P3+' .lnode:focus-visible,'+P3+' .fuchip:focus-visible{outline:0;box-shadow:0 0 0 2px var(--s0,#0b0c0e),0 0 0 4px var(--acc-line,rgba(var(--acc-rgb,240,166,58),.45))}',
 P3+' .fuchip{align-self:center;margin:0 24px 0 0;border-radius:var(--r1,3px);border:1px solid '+H2+';background:none;color:'+T2+';font:500 11px/16px var(--mono);letter-spacing:.04em;padding:2px 8px;white-space:nowrap}',
 P3+' .fuchip:hover{background:'+S3+'}',
 P3+' .fuchip.need{border-color:var(--acc-line,rgba(var(--acc-rgb,240,166,58),.45));color:'+ACC+'}',
 '@keyframes clin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
 P3+' .unit .path li{animation:clin var(--d3,320ms) var(--e-out,ease) both}'
 ].concat([1,2,3,4,5,6,7,8,9,10,11,12].map(function(n){return P3+' .unit .path li:nth-child('+n+'){animation-delay:'+(n*20)+'ms}'})).concat([
 P3+' .unit .path li:nth-child(n+13){animation-delay:240ms}',
 '@media (prefers-reduced-motion:reduce){'+P3+' .unit .path li{animation:none!important}}',
 '@media (max-width:899px){',
 P3+' .uhead{padding:10px 16px}',
 P3+' .uhead p{margin-left:0}',
 P3+' .uhead h2::before{width:32px}',
 P3+' .lnode{grid-template-columns:32px minmax(0,1fr);padding:8px 16px}',
 P3+' .lnode .lm{grid-column:2;grid-row:2}',
 P3+' .fuchip{margin-right:12px}',
 '}'
 ]).join('\n');
 var st3=document.createElement('style');st3.id='clStyle3';st3.textContent=css3;document.head.appendChild(st3);
 function $q(s,r){return (r||document).querySelector(s)}
 function annotMot(){
  var c=document.getElementById('motCard');if(!c)return;
  [].forEach.call(c.querySelectorAll('.mt'),function(t,i){
   var b=t.querySelector('b'),s=t.querySelector('span'),bt=b?b.textContent:'',st=s?s.textContent:'';
   if(b&&b.firstChild&&b.firstChild.nodeType===3){var n=b.firstChild.nodeValue.replace(/^[^A-Za-z0-9]+/,'');if(n!==b.firstChild.nodeValue)b.firstChild.nodeValue=n}
   var k='',h=t.dataset.h,m;
   if(t.id==='motGo'){m=/(\d+)\s*min/i.exec(st);k=m?m[1]+' min':'now'}
   else if(h==='hh'){m=/\d{1,2}:\d{2}/.exec(st);k=m?m[0]:'\u2014'}
   else if(h==='story'){m=/(\d+)/.exec(bt);k=m?'Ep '+m[1]:'Ep'}
   else if(h==='passes'){m=/(\d[\d,]*)/.exec(bt);k=m?m[1]:'0'}
   else if(h==='crates'){m=/(\d+)/.exec(bt+' '+st);k=m?m[1]:'0'}
   if(!k)k=String(i+1);
   if(t.getAttribute('data-k')!==k)t.setAttribute('data-k',k)})}
 function cells(pg){
  [].forEach.call(pg.querySelectorAll('.modesw .msb'),function(b){
   if(b.querySelector('.cl-cells'))return;var p=b.querySelector('.msp'),m=p&&/(\d+)\s*\/\s*(\d+)/.exec(p.textContent);if(!m)return;
   var a=+m[1],n=+m[2],cap=Math.min(n,240),h='',i;
   for(i=0;i<cap;i++)h+='<i'+(i<a?' class="d"':(i===a&&b.classList.contains('on')&&!b.classList.contains('mslk')?' class="nx"':''))+'></i>';
   var c=document.createElement('span');c.className='cl-cells';c.setAttribute('aria-hidden','true');c.innerHTML=h;b.insertBefore(c,p)})}
 function strip(pg){
  [].forEach.call(pg.querySelectorAll('.arngo,.cpngo2'),function(b){if(b.firstChild&&b.firstChild.nodeType===3)b.firstChild.nodeValue=b.firstChild.nodeValue.replace(/^[^A-Za-z0-9]+/,'')})}
 function layout(){
  if(!ctl())return;var pg=document.getElementById('page-learn'),hero=pg&&pg.querySelector(':scope>.hero');if(!hero)return;
  if(!pg.querySelector(':scope>.cl-ro')){
   var nc=hero.querySelector('.neocore'),lvl=hero.querySelector('.lvl'),ro=document.createElement('div');ro.className='cl-ro';
   if(nc){ro.appendChild(nc);var nd=document.createElement('i');nd.className='cl-nd';nd.setAttribute('aria-hidden','true');var w=nc.querySelector('.ncw');if(w)w.appendChild(nd);
    var sp=nc.querySelector('.lbl span'),m=sp&&/(\d[\d,]*)\s*of\s*(\d[\d,]*)/.exec(sp.textContent);
    if(m){var d=+m[1].replace(/,/g,''),g=+m[2].replace(/,/g,'')||50,x=document.createElement('div');x.className='cl-xp';
     x.innerHTML='<p class="cl-h"><span>Today</span><span>'+m[1]+' of '+m[2]+' XP</span></p><p class="cl-v">'+m[1]+'<small> / '+m[2]+' XP</small></p><span class="cl-seg" aria-hidden="true" style="--f:'+Math.min(100,d/g*100)+'%"></span>';ro.appendChild(x)}}
   if(lvl)ro.appendChild(lvl);
   hero.parentNode.insertBefore(ro,hero.nextSibling)}
  var ro0=pg.querySelector(':scope>.cl-ro'),mc=document.getElementById('motCard');if(ro0&&mc&&mc.parentNode===pg)ro0.appendChild(mc);
  cells(pg);annotMot();strip(pg);pointer(pg);
  if(!pg._clObs&&window.MutationObserver){pg._clObs=new MutationObserver(function(){annotMot();strip(pg)});pg._clObs.observe(pg,{childList:true})}}
 function pointer(pg){
  var b=document.getElementById('ncPct'),nd=pg.querySelector('.cl-nd');if(!b||!nd)return;
  function up(){var v=parseFloat(b.textContent)||0;nd.style.setProperty('--p',Math.max(0,Math.min(100,v))+'%')}
  up();if(window.MutationObserver)new MutationObserver(up).observe(b,{childList:true,characterData:true,subtree:true})}
 var _rl=renderLearn;renderLearn=function(){var out=_rl.apply(this,arguments);try{layout()}catch(e){if(window.console)console.error(e)}return out};
})();
