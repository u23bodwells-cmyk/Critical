/* ===== Control-room look: tokens, header, learn page ===== */
/* Dark-only, flat, one amber accent. Everything is scoped to html.ctl, so Report, Legacy and Classic are untouched. */
(function(){
 var R=document.documentElement;
 function ctl(){return R.classList.contains('ctl')}
 var FF=function(f,w,file){return '@font-face{font-family:"'+f+'";font-weight:'+w+';font-style:normal;font-display:swap;src:url(vendor/fonts/'+file+'-'+w+'-normal.woff2) format("woff2")}'};
 var fonts=[400,500,600,700].map(function(w){return FF('IBM Plex Sans',w,'ibm-plex-sans-latin')}).join('')+[400,500,600].map(function(w){return FF('IBM Plex Mono',w,'ibm-plex-mono-latin')}).join('');
 var K='html.ctl';
 var css=fonts+
 /* ---- tokens ---- */
 K+'[data-theme]{color-scheme:dark;--bg:#0b0c0e;--panel:#111316;--soft:#171a1e;--soft2:#1e2227;--line:#212328;--line2:#33363c;--text:#ecebe8;--muted:#a7a9ad;--faint:#7a7d83;'+
 '--accent:#f0a63a;--amber:#f0a63a;--gold:#f0a63a;--glow:#f0a63a;--glow2:#f0a63a;--eyebrow:#f0a63a;--accent-h:#f5b65a;--accent-bg:#2a2010;--accent-text:#f5c27c;--on-accent:#1a1206;'+
 '--good:#5fc48a;--good-bg:#0f2219;--good-line:#2b6646;--green:#5fc48a;--bad:#ef6a5b;--bad-bg:#2a1412;--bad-line:#7a2f28;--red:#ef6a5b;--hot:#ef6a5b;'+
 '--warn:#d8c06a;--warn-bg:#252110;--warn-line:#5e5320;--teal:#5aa49c;--teal-bg:#11211f;--blue:#7aa2d6;--coral:#d08a6a;'+
 '--shadow:none;--nsh:none;--np:var(--panel);--nglass:var(--panel);--rtile:var(--panel);--rtile2:var(--panel);--nedge:transparent;--gridc:transparent;--rbg:var(--bg);--cfc:#f0a63a;'+
 '--sans:"IBM Plex Sans",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;--display:var(--sans);--mono:"IBM Plex Mono",ui-monospace,"SFMono-Regular",Consolas,"Liberation Mono",monospace;--ease:cubic-bezier(.2,.7,.2,1);--spring:var(--ease)}'+
 /* ---- global ---- */
 K+' body{background:var(--bg);background-image:none;font-family:var(--sans)}'+
 K+' body::before{display:none}'+
 K+' #neoBg{display:none!important}'+
 K+' ::selection{background:rgba(240,166,58,.28);color:var(--text)}'+
 K+' :focus-visible{outline:2px solid rgba(240,166,58,.7);outline-offset:2px}'+
 K+' :is(.big,.ghost,.pill,.tab,.msb,.lvb,.gsb,.unit,.lnode){transition:color 120ms var(--ease),border-color 120ms var(--ease),background-color 120ms var(--ease),transform 120ms var(--ease)}'+
 K+' :is(h1,h2,h3,.brand>span,.mcard h2,.done-screen h2){font-family:var(--sans);letter-spacing:-.015em;text-wrap:balance}'+
 K+' :is(.stat b,.dstat b){font-family:var(--mono);font-weight:500;font-variant-numeric:tabular-nums}'+
 K+' :is(.nextup .nk,.mkick,.sec-h,.pkick){font-family:var(--mono);font-weight:500;font-size:11px;text-transform:uppercase;letter-spacing:.1em;color:var(--faint)}'+
 K+' #themeBtn,'+K+' .wrow:has(#themeSel){display:none!important}'+
 /* ---- header ---- */
 K+' .hdr{background:var(--bg);-webkit-backdrop-filter:none;backdrop-filter:none;border-bottom:1px solid var(--line)}'+
 K+' .hdr-in{min-height:52px;padding-top:0;padding-bottom:0;gap:12px}'+
 K+' .brand{font-weight:600;font-size:16px;letter-spacing:-.01em}'+
 K+' .brand .logo{animation:none;filter:none;width:28px;height:28px;flex-basis:28px}'+
 K+' .brand .logo circle:first-child{fill:transparent;stroke:var(--accent);stroke-width:1.4}'+
 K+' .brand .logo ellipse{stroke:var(--muted);stroke-width:1.3}'+
 K+' .brand .logo circle:last-child{fill:var(--accent)}'+
 K+' .tabs{gap:0;align-self:stretch;align-items:stretch}'+
 K+' .tab{padding:6px 10px;border-radius:0;font-size:14px;font-weight:500;color:var(--muted);align-self:stretch;transition:color .15s}'+
 K+' .tab:hover{background:none;color:var(--text)}'+
 K+' .tab.on{background:none;color:var(--text)}'+
 K+' .ntind{background:none;box-shadow:none;border-bottom:2px solid var(--accent);border-radius:0;transition:none}'+
 K+' .pills{gap:4px}'+
 K+' .pill{height:32px;min-width:32px;padding:0 8px;justify-content:center;background:transparent;border:1px solid var(--line);border-radius:6px;color:var(--muted);box-shadow:none;transform:none;font-size:13px;font-weight:500}'+
 K+' .pill svg{width:16px;height:16px}'+
 K+' .pill:hover{transform:none;box-shadow:none;background:transparent;border-color:var(--line2);color:var(--text)}'+
 K+' .pill.stpill.live,'+K+' .pill.plpill.run{background:transparent;border-color:var(--accent);color:var(--accent)}'+
 K+' .pill.stpill.live:hover,'+K+' .pill.plpill.run:hover{background:transparent}'+
 K+' #streakPill,'+K+' #xpPill{border:0;background:none;font-family:var(--mono);font-size:13px;font-weight:500;color:var(--text);font-variant-numeric:tabular-nums;padding:0 6px}'+
 K+' #streakPill{margin-left:8px;position:relative;padding-left:12px}'+
 K+' #streakPill::before{content:"";position:absolute;left:-2px;top:6px;bottom:6px;width:1px;background:var(--line)}'+
 K+' #streakPill:hover,'+K+' #xpPill:hover{border:0;color:var(--text)}'+
 K+' #streakPill svg,'+K+' #xpPill svg{animation:none;color:var(--faint)}'+
 K+' #streakPill svg *,'+K+' #xpPill svg *{fill:var(--faint)!important}'+
 K+' .pill .mdot,'+K+' .pill .pldot{min-width:6px;width:6px;height:6px;padding:0;border-radius:0;background:var(--accent);border:0;font-size:0;color:transparent;overflow:hidden;position:absolute;top:4px;right:4px}'+
 K+' #motPill{position:relative}'+
 K+' .pill .ctlic{display:inline-flex}'+
 K+' .whatif{background:transparent;background-image:none;box-shadow:none;border:1px solid var(--line);border-radius:6px;color:var(--muted);font-weight:500;padding:5px 10px}'+
 K+' .whatif svg{animation:none}'+
 K+' .whatif:hover{background:transparent;border-color:var(--line2);color:var(--text)}'+
 '@media (max-width:700px){'+K+' .hdr-in{padding-top:8px;padding-bottom:8px}'+K+' .pill{padding:0 7px}'+K+' #streakPill{margin-left:4px}}'+
 /* ---- phone bottom bar ---- */
 '@media (max-width:700px){'+K+' #neoNav{background:var(--bg);-webkit-backdrop-filter:none;backdrop-filter:none;border-top:1px solid var(--line);box-shadow:none;gap:0}'+
 K+' #neoNav button{font-family:var(--sans);font-size:10px;font-weight:500;text-transform:none;letter-spacing:-.015em;white-space:nowrap;padding-left:1px;padding-right:1px;min-width:0;overflow:visible;text-overflow:clip;color:var(--faint)}'+
 K+' #neoNav button.on{color:var(--accent)}'+K+' #neoNav button.on svg{transform:none}'+K+' #neoNav button svg{width:20px;height:20px}'+
 K+' #neoNav .nnind{height:2px!important;top:0;background:var(--accent);border-radius:0;box-shadow:none}}'+
 /* ---- surfaces ---- */
 K+' :is(.card,.unit,.fcard,.hero,.mvcard,.dstat,.neorank){background:var(--panel);border:1px solid var(--line);border-radius:8px;box-shadow:none}'+
 K+' :is(.card,.unit,.fcard,.hero,.mvcard)::before,'+K+' :is(.card,.unit,.fcard,.mvcard)::after{display:none}'+
 K+' .unit:hover{border-color:var(--line2)}'+
 K+' .unit.full{border-color:var(--good-line)}'+
 K+' .uhead{border-bottom:1px solid var(--line)}'+
 K+' .uhead h2{font-size:16px;font-weight:600}'+
 K+' .uicon{background:transparent!important;color:var(--accent)!important;border:1px solid var(--line2);border-radius:6px;font-family:var(--mono);font-weight:500}'+
 K+' .uprog{height:2px;background:var(--soft2)}'+
 /* ---- hero ---- */
 K+' .hero{padding:24px;border-radius:8px;overflow:visible}'+
 K+' .hero::before,'+K+' .hero::after{display:none;animation:none}'+
 K+' .hero h1{font-size:28px;font-weight:600;letter-spacing:-.01em;line-height:1.2}'+
 '@media (max-width:700px){'+K+' .hero{padding:16px}'+K+' .hero h1{font-size:24px}}'+
 K+' .nextup{background:var(--bg);border:1px solid var(--line);border-left:2px solid var(--accent);border-radius:6px}'+
 K+' .nextup .nk{color:var(--accent)}'+
 K+' .nextup.warn{background:var(--warn-bg)}'+
 K+' .nextup.warn .nk{color:var(--warn)}'+
 /* reactor ring text */
 K+' .neocore .ncv{color:var(--text);text-shadow:none}'+
 K+' .neocore .ncv b{font-family:var(--mono);font-size:28px;font-weight:500}'+
 K+' .neocore .ncv span{font-family:var(--mono);font-size:10px;color:var(--faint);opacity:1;letter-spacing:.14em}'+
 K+' .neocore .lbl b{font-family:var(--sans);font-weight:600}'+
 K+' .neocore.full .lbl b{color:var(--good)}'+
 '@media (max-width:700px){'+K+' .neocore .ncv b{font-size:20px}'+K+' .neocore .ncv span{font-size:8px}}'+
 /* ---- subject/level selectors ---- */
 K+' :is(.msb,.lvb,.gsb){background:var(--panel);border:1px solid var(--line);border-radius:6px;box-shadow:none;transform:none;background-image:none}'+
 K+' :is(.msb,.lvb,.gsb):hover{transform:none;border-color:var(--line2)}'+
 K+' :is(.msb,.lvb,.gsb).on{border-color:var(--accent);background:var(--panel);background-image:none;box-shadow:inset 3px 0 0 var(--accent)}'+
 K+' :is(.msb,.lvb,.gsb) b{color:var(--text);font-weight:600}'+
 K+' .msi{width:32px;height:32px;border-radius:4px;border:1px solid var(--line);background:transparent;box-shadow:none;font:500 15px var(--mono);color:var(--accent)}'+
 K+' .msb.on .msi{background:transparent;color:var(--accent)}'+
 K+' .msi svg{width:16px;height:16px;stroke:var(--accent)}'+
 K+' :is(.msp,.lvb i){font:500 12px var(--mono);color:var(--faint);font-variant-numeric:tabular-nums}'+
 K+' .msb.on .msp{color:var(--faint)}'+
 K+' .lvb i{background:var(--accent)}'+
 K+' .lvb.lk b,'+K+' .msb.mslk,'+K+' .msb.mslk b{color:var(--faint)}'+
 K+' .msb.mslk{opacity:1;border-style:solid}'+
 K+' .newb{background:none;border:1px solid var(--accent);color:var(--accent);font:500 10px/1 var(--mono);text-transform:uppercase;letter-spacing:.08em;padding:3px 5px;border-radius:3px;margin-left:6px;vertical-align:2px}'+
 /* ---- buttons ---- */
 K+' .big,'+K+' .cfm .y{background:var(--accent);background-image:none;color:var(--on-accent);font-weight:600;border:0;border-radius:6px;padding:11px 18px;box-shadow:none;transform:none;overflow:visible}'+
 K+' .big::after{display:none}'+
 K+' .big:not([disabled]):hover{background:var(--accent-h);transform:none;filter:none;box-shadow:none}'+
 K+' .big:not([disabled]):active{transform:none;filter:brightness(.92);box-shadow:none}'+
 K+' .big[disabled]{background:var(--soft2);color:var(--faint);opacity:1}'+
 K+' :is(.ghost,.wbtn,.cfm button:not(.y)){background:transparent;border:1px solid var(--line2);color:var(--text);border-radius:6px;transform:none}'+
 K+' :is(.ghost,.wbtn):hover{background:var(--soft);border-color:var(--line2);transform:none}'+
 K+' :is(.ghost,.wbtn):active{transform:none}'+
 K+' .mt.mgo{background:var(--panel);background-image:none;border:1px solid var(--accent);box-shadow:none}'+
 K+' .mt.mgo b{color:var(--accent)}'+
 /* ---- path ---- */
 K+' .lnode{border-radius:6px}'+
 K+' .lnode:hover:not(.locked){background:var(--soft);transform:none}'+
 K+' .dot{width:28px;height:28px;flex-basis:28px;border:1px solid var(--line2);font:500 12px var(--mono);color:var(--muted);background:var(--panel)}'+
 K+' .lnode.done .dot{background:var(--good-bg)!important;background-image:none!important;border-color:var(--good-line);color:var(--good);box-shadow:none}'+
 K+' .lnode.next .dot{border-color:var(--accent);color:var(--accent);animation:none;box-shadow:none}'+
 K+' .lnode.locked{opacity:.55}'+
 K+' .path li:not(:last-child)::after{width:1px;background:var(--line);background-image:none;left:28px}'+
 /* ---- bars ---- */
 K+' :is(.lvlbar,.stbar,.bbar,.qbar,.nrbar,.mbar,.memmeter){background:var(--soft2);border-radius:2px;height:4px;overflow:hidden}'+
 K+' .pbar{background:var(--soft2);border-radius:2px;height:6px;overflow:hidden}'+
 K+' :is(.lvlbar,.pbar,.uprog,.stbar,.bbar,.qbar)>div,'+K+' :is(.mbar,.memmeter) i,'+K+' .nrbar b,'+K+' .lvlbar.gold div{background:var(--accent)!important;background-image:none!important;box-shadow:none;border-radius:2px}'+
 K+' :is(.lvlbar,.pbar,.uprog,.stbar,.bbar,.qbar)>div::after,'+K+' .mrfill::after,'+K+' .bar i::after{display:none}'+
 K+' :is(.mrfill,.bar i){background:var(--accent);background-image:none;box-shadow:none}'+
 K+' .neorank .nrbar i{background:var(--accent);opacity:.4}'+
 K+' .neorank .nrx{color:var(--accent)}'+
 /* ---- misc chrome ---- */
 K+' .stat{background:var(--soft);border-radius:6px}'+
 K+' .stat p{font-family:var(--mono);font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--faint)}'+
 K+' .neofp{background:var(--panel);background-image:none;color:var(--text);box-shadow:none;border:1px solid var(--good-line);border-radius:8px}'+
 K+' .neofp::after{display:none}'+
 K+' .neofp .nfi{background:transparent;box-shadow:none;border:1px solid var(--good-line)}'+
 K+' .pcombo.super{background:transparent;background-image:none;color:var(--accent)}'+
 K+' .hdr .tabs::-webkit-scrollbar{display:none}'+
 /* lazily injected feature sheets win on order, so double the class */
 K+'.ctl .arncard{background:var(--panel)!important;background-image:none!important;border:1px solid var(--line)!important;box-shadow:none!important}'+
 K+'.ctl .arnic{background:transparent!important;border:1px solid var(--line2);border-radius:6px;box-shadow:none!important;filter:grayscale(1)}'+
 K+'.ctl :is(.racecard,.bedcardl,.cpcard,.cpncard){background:var(--panel)!important;background-image:none!important;border:1px solid var(--line)!important;box-shadow:none!important}'+
 K+'.ctl .xbtn.arngo{background:var(--accent)!important;background-image:none!important;color:var(--on-accent)!important;box-shadow:none!important}'+
 K+'.ctl .mt{background:var(--panel);background-image:none;border:1px solid var(--line);border-radius:6px;box-shadow:none}'+
 K+'.ctl .mt.new{border-color:var(--accent)}'+
 K+'.ctl .mt.mgo{background:var(--panel);border-color:var(--accent);color:var(--text)}'+
 K+'.ctl .mt.mgo b{color:var(--accent)}'+K+'.ctl .mt.mgo span{color:var(--muted);opacity:1}'+
 '';
 function inject(){if(document.getElementById('ctlLook'))return;var s=document.createElement('style');s.id='ctlLook';s.textContent=css;document.head.appendChild(s)}
 inject();

 /* ---- dark only ---- */
 var _isD=isDark;isDark=function(){return ctl()||_isD.apply(this,arguments)};
 var _aT=applyTheme;applyTheme=function(){var r=_aT.apply(this,arguments);if(ctl())R.setAttribute('data-theme','dark');return r};
 if(ctl())R.setAttribute('data-theme','dark');
 try{themeUI()}catch(_){}

 /* ---- emoji used as icons -> 16px stroke SVGs ---- */
 var SV=function(p){return '<svg class="ctlic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'};
 var BULB=SV('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>');
 var ICONS={'🎁':SV('<rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13"/><path d="M12 8c-1-3-5-4-5-1.5C7 8 9 8 12 8zM12 8c1-3 5-4 5-1.5C17 8 15 8 12 8z"/>')};
 function swap(){
  if(!ctl())return;
  var i,e,els=document.querySelectorAll('#page-learn .msi');
  for(i=0;i<els.length;i++){e=els[i];if(e.textContent.trim()==='💡')e.innerHTML=BULB}
  els=document.querySelectorAll('.hdr .pills .pill');
  for(i=0;i<els.length;i++){e=els[i];var t=e.firstChild;if(t&&t.nodeType===3){var ch=t.nodeValue.trim().slice(0,2);if(ICONS[ch]){var sp=document.createElement('span');sp.innerHTML=ICONS[ch];e.replaceChild(sp.firstChild,t)}}}
 }
 var _rL=renderLearn;renderLearn=function(){var r=_rL.apply(this,arguments);try{swap()}catch(e){if(window.console)console.error(e)}return r};
 var _uH=updHeader;updHeader=function(){var r=_uH.apply(this,arguments);try{swap()}catch(e){if(window.console)console.error(e)}return r};
 try{var pl=document.querySelector('.hdr .pills');if(pl)new MutationObserver(function(){swap()}).observe(pl,{childList:true,subtree:true,characterData:true})}catch(_){}
 try{swap()}catch(_){}
})();
