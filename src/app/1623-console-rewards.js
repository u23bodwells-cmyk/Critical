/* ===== Console look: rewards, crates and collection hub ===== */
(function(){
 if(document.getElementById('ctlRewards'))return;
 var H='html.ctl.ctl ',HL='1px solid var(--hl,rgba(255,255,255,.07))',MONO='var(--mono,"IBM Plex Mono",monospace)';
 var S1='var(--s1,#111316)',S2='var(--s2,#171a1e)',S3='var(--s3,#1e2227)',R2='var(--r2,6px)',R1='var(--r1,3px)',ACL='var(--acc-line,rgba(var(--acc-rgb,240,166,58),.45))';
 var css=[
 /* rarity: mono tag with a 2px rule, no glow */
 H+'.mrar{font:500 11px '+MONO+';letter-spacing:.08em;text-transform:uppercase;color:var(--t2,#a7a9ad);display:flex;align-items:center;gap:6px}',
 H+'.mrar::before{content:"";width:2px;height:11px;background:var(--rc)}',
 H+'.mtier{font:500 11px '+MONO+';letter-spacing:.08em;text-transform:uppercase;text-shadow:none;color:var(--t1,#ecebe8);border-left:2px solid var(--rc);padding-left:8px}',
 /* crate: flat, quick, no bounce, no particles */
 H+'.mmotes,'+H+'.mrays,'+H+'.mring,'+H+'.mshadow,'+H+'.mflash,'+H+'.mstage::before{display:none!important}',
 H+'.mcrate,'+H+'.mcrate *,'+H+'.mlbq,'+H+'.mlb,'+H+'.mstage,'+H+'.mic{animation:none!important}',
 H+'.mcrate svg,'+H+'.mcrate .mlid,'+H+'.mlin,'+H+'.mstage{transition-duration:.2s!important;transition-delay:0s!important;transition-timing-function:cubic-bezier(.2,.7,.2,1)!important}',
 H+'.mcrate.open .mlid{transform:translate(0,-26px);opacity:0}',
 H+'.mcrate.open .mbeam{animation:none;opacity:.25}',
 H+'.mloot{animation:ctlIn .2s cubic-bezier(.2,.7,.2,1) both!important;animation-delay:calc(var(--i)*20ms)!important}',
 '@keyframes ctlIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
 H+'.mlf,'+H+'.mci,'+H+'.mcta{border:'+HL+';border-left:2px solid var(--rc);border-radius:'+R2+';box-shadow:none;background:'+S1+'}',
 H+'.mlb{border:'+HL+';border-left:2px solid var(--rc);border-radius:'+R2+';box-shadow:none;background:'+S2+';animation:none!important}',
 H+'.mlb::before{display:none}',
 H+'.mlbq{font:500 22px '+MONO+';text-shadow:none;color:var(--t3,#6e7177)}',
 H+'.mloot.flip.rL .mlf{background:'+S1+';animation:none}',
 H+'.mloot.flip.rE .mlf::after,'+H+'.mloot.flip.rL .mlf::after{display:none}',
 H+'.mic{font-size:inherit;line-height:1;color:var(--t1,#ecebe8);display:flex;height:22px;align-items:center}',
 H+'.mic .lsv,'+H+'.mric .lsv,'+H+'.mpic .lsv,'+H+'.mcic .lsv{width:20px;height:20px}',
 H+'.mswatch{width:22px;height:22px;border-radius:'+R1+';border:1px solid var(--hl2,rgba(255,255,255,.12));background:linear-gradient(90deg,var(--c1) 50%,var(--c2) 50%)!important}',
 H+'.mbar i,'+H+'.mrfill{background:var(--acc,#f0a63a);box-shadow:none}',
 H+'.mbar{height:2px;border-radius:0}',
 H+'.mrknob,'+H+'.mryou b{box-shadow:none}',
 H+'.mbadge{box-shadow:none;background:'+S2+';border-color:var(--rc)}',
 H+'.mt,'+H+'.mpw>div,'+H+'.mch,'+H+'.mtn,'+H+'.mep,'+H+'.mpc,'+H+'.mtabs button,'+H+'.mseg button{border-width:1px;border-radius:'+R2+';box-shadow:none}',
 H+'.mtabs button[aria-selected=true],'+H+'.mseg button[aria-selected=true],'+H+'.mpc[aria-selected=true]{border-color:'+ACL+';background:var(--acc-dim,rgba(var(--acc-rgb,240,166,58),.14))}',
 H+'.mgo.hot,'+H+'.mtn.can,'+H+'.mrn.can .mrc{animation:none}',
 H+'.mrc{border-radius:'+R2+';background:'+S1+';box-shadow:none}',
 H+'.mrc:hover{transform:none;box-shadow:none;background:'+S3+'}',
 H+'.mrn.pre .mrc{background:'+S1+'}',
 H+'.mrn.pre .mrc::before{background:var(--rc)}',
 H+'.mlv,'+H+'.mdet,'+H+'.mlvup,'+H+'.mnext{border-radius:'+R2+';box-shadow:none;background:'+S1+'}',
 H+'.mpic{border-radius:'+R1+'}',
 /* collection: dense list with columns instead of a card grid */
 H+'.mcol{display:block;border-top:'+HL+'}',
 H+'.mci{display:grid;grid-template-columns:96px 24px minmax(120px,220px) minmax(0,1fr) auto auto;align-items:center;gap:12px;border:0;border-bottom:'+HL+';border-radius:0;background:none;padding:8px 4px}',
 H+'.mci>*{margin:0}',
 H+'.mci .mrar{grid-column:1}'+H+'.mci .mic{grid-column:2}',
 H+'.mci>b{grid-column:3;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
 H+'.mci>p{grid-column:4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
 H+'.mci>.xbtn{padding:4px 10px;min-height:0;font-size:13px}',
 H+'.mci.lock{opacity:1}'+H+'.mci.lock b,'+H+'.mci.lock .mic{color:var(--t3,#6e7177)}',
 H+'.mcol .mci:hover{background:'+S2+'}',
 '@media (max-width:700px){'+H+'.mci{grid-template-columns:22px minmax(0,1fr) auto}'+H+'.mci .mrar{grid-column:2}'+H+'.mci .mic{grid-column:1;grid-row:1/3}'+H+'.mci>b{grid-column:2}'+H+'.mci>p{display:none}'+H+'.mci>.xbtn{grid-column:3;grid-row:1/3}}',
 H+'.mcrates{gap:6px}'+H+'.mcr{border:'+HL+';border-left:2px solid var(--rc);border-radius:'+R1+';font:500 12px '+MONO+';text-transform:uppercase;letter-spacing:.06em;padding:4px 10px;font-variant-numeric:tabular-nums}',
 H+'.mpw{display:flex;border:'+HL+';border-radius:'+R2+'}'+H+'.mpw>div{flex:1;border:0;border-right:'+HL+';border-radius:0;padding:10px 12px}'+H+'.mpw>div:last-child{border-right:0}'+H+'.mpw b{font-weight:500;font-variant-numeric:tabular-nums}',
 '@media (max-width:700px){'+H+'.mpw{flex-wrap:wrap}'+H+'.mpw>div{flex:1 1 40%}}',
 H+'.mdot{border-radius:'+R1+';background:var(--acc,#f0a63a);color:#1a1206}',
 H+'#motPill.mx2{box-shadow:none;border-color:'+ACL+'}',
 '@media (prefers-reduced-motion:reduce){'+H+'.mloot{animation:none!important}}'
 ].join('\n');
 var st=document.createElement('style');st.id='ctlRewards';st.textContent=css;document.head.appendChild(st);
 /* skin swatches: two flat halves. Read the two colours out of the inline gradient into variables. */
 function fix(){[].forEach.call(document.querySelectorAll('.mswatch:not([data-f])'),function(e){var c=(e.getAttribute('style')||'').match(/#[0-9a-f]{3,8}/gi);if(c&&c.length>1){e.style.setProperty('--c1',c[0]);e.style.setProperty('--c2',c[1])}e.setAttribute('data-f','1')})}
 new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true});
})();
