/* ===== Console look: line glyphs for badges, ladders, encouragement, toasts and small status marks ===== */
/* the map lives in a function so glyph() also works for files that render before this one loads */
function glyphMap(){return {
 /* badges */
 first:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 ten:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM6 19h13"/>',
 half:'<rect x="3" y="13" width="8" height="8"/><rect x="13" y="13" width="8" height="8"/><rect x="8" y="3" width="8" height="8"/>',
 all:'<path d="M3 21h18M5 21V9l5 3V9l5 3V5h4v16"/>',
 perfect1:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 perfect10:'<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>',
 combo5:'<path d="M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-10z"/>',
 combo10:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
 combo20:'<circle cx="12" cy="12" r="1.5"/><ellipse cx="12" cy="12" rx="9" ry="4"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(120 12 12)"/>',
 streak3:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 streak7:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 15h2M11 15h2M15 15h2"/>',
 streak30:'<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>',
 xp1000:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
 xp5000:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
 review5:'<path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>',
 fix10:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
 chest1:'<rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8c-2-5-6-4-5-1 .5 1.5 3 1 5 1zM12 8c2-5 6-4 5-1-.5 1.5-3 1-5 1z"/>',
 chest7:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
 fu1:'<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
 fu10:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
 test1:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6"/>',
 test100:'<circle cx="12" cy="15" r="6"/><path d="M8.5 3 11 10M15.5 3 13 10"/>',
 testall:'<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
 m1:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
 m2:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
 m3:'<path d="M9 3h6M10 3v6l-5 10a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-10V3M7.5 15h9"/>',
 m4:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 /* ladders */
 ops:'m1', eng:'combo20', sci:'<path d="M4 20V4l16 16zM8 16v-4M8 16h4"/>', gcse:'m3', app:'half', hab:'combo5',
 cno:'<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>',
 /* encouragement, toasts, small marks */
 goal:'perfect1', combo:'combo5', streak:'combo5', pace:'fu1', gift:'chest1', award:'streak30', lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 q_check:'<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16 9.5"/>',
 q_dial:'<path d="M4 15a8 8 0 0 1 16 0M4 19h16M12 15l3-4"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>', check:'<path d="m5 12 5 5 9-10"/>', done:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 ghost:'<path d="M5 21V11a7 7 0 0 1 14 0v10l-3-2-2 2-2-2-2 2-2-2z"/><path d="M9.5 11h.01M14.5 11h.01"/>',
 moon:'<path d="M20 14a8 8 0 1 1-10-10 6 6 0 0 0 10 10z"/>', eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 bulb:'xp1000', note:'test1', mix:'<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>',
 chat:'<path d="M4 5h16v11H9l-5 4z"/>', help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17v.5"/>',
 steps:'<path d="M3 20h5v-5h5v-5h5V5h3"/>', back:'<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>', sun:'xp5000', bolt:'combo10', flag:'first', medal:'test100'
}}
/* glyph(key) returns a 24px line SVG for a badge, ladder or message key; label adds an accessible name.
   Unknown keys return '' so callers can fall back to the old text. */
function glyph(key,label){var M=glyph.M||(glyph.M=glyphMap()),d=M[key],n=0;while(d&&d.charAt(0)!=='<'&&n++<4)d=M[d];if(!d)return '';
 return '<svg class="gl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"'+(label?' role="img" aria-label="'+label+'"':' aria-hidden="true"')+'>'+d+'</svg>'}
window.glyph=glyph;
/* daily quest icons: line glyphs instead of the coloured SVGs from 0080 */
try{var _qg={xp:'combo10',book:'ten',fire:'combo5',star:'perfect10',loop:'review5',check:'q_check',dial:'q_dial',tool:'fix10'};
 for(var _qk in _qg)if(glyph(_qg[_qk]))QICON[_qk]=glyph(_qg[_qk]);
 if(glyph('chest1'))CHEST=glyph('chest1')}catch(e){}
(function(){
 if(document.getElementById('ctlGlyphs'))return;
 var X='html.ctl.ctl ',P=X+'#page-review ',MONO='var(--mono,"IBM Plex Mono",monospace)',ACC='var(--acc,#f0a63a)';
 var css=[
 'svg.gl{width:1em;height:1em;flex:none;vertical-align:-.14em}',
 /* badges and ladder tabs on Progress (1617 hides the old emoji tiles; bring them back as small line glyphs) */
 P+'.badge{grid-template-columns:16px minmax(0,1fr) auto;column-gap:8px}',
 P+'.badge .bic{display:flex;align-items:center;grid-column:1;grid-row:1;width:16px;height:16px;padding:0;margin:0;font-size:16px;background:none!important;color:var(--faint,#6e7177);border:0}',
 P+'.badge.got .bic{color:'+ACC+'}',
 P+'.badge .bic svg{width:16px;height:16px}',
 P+'.badge .bn{grid-column:2}',
 P+'.badge .bdate{grid-column:3}',
 P+'.ladtab .li{display:inline-flex;align-self:center;font-size:14px;margin-right:2px}',
 P+'.ladtab .li svg{width:14px;height:14px}',
 /* badge chips in toasts and done screens */
 X+'.tb{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:var(--r1,3px);background:var(--acc-dim,rgba(var(--acc-rgb,240,166,58),.14))!important;color:'+ACC+';font-size:0}',
 X+'.tb svg{width:16px;height:16px}',
 /* encouragement lines: a mono tag instead of an emoji */
 X+'.enchi>span.enctag{font:500 var(--fs-xs,11px) '+MONO+';letter-spacing:.08em;text-transform:uppercase;color:'+ACC+';min-width:74px}',
 X+'.encb span{font-family:'+MONO+';letter-spacing:.04em}',
 /* lock, close and status marks */
 X+'.rwit b svg.gl{width:12px;height:12px;margin-right:6px;vertical-align:-1px}',
 X+'.stx svg,'+X+'.stdismiss svg{width:14px;height:14px}',
 X+'.ghfb svg,'+X+'.ghrr svg{width:12px;height:12px}',
 /* big marks in the ghost game, bedtime review, mixed practice and the stuck helper */
 X+'.ghlane b svg{width:26px;height:26px}',
 X+'.ghcheese svg{width:18px;height:18px}',
 X+'.ghbig svg,'+X+'.bedmoon svg,'+X+'.gdbig svg,'+X+'.lxbig svg{width:44px;height:44px;color:'+ACC+'}',
 X+'.lmed svg{width:20px;height:20px}',
 X+'.lmed.m1{color:var(--t3,#6e7177)}'+X+'.lmed.m2{color:var(--t2,#a7a9ad)}'+X+'.lmed.m3{color:'+ACC+'}',
 X+'.quest .qi{color:var(--t2,#a7a9ad)}',X+'.quest.done .qi{color:'+ACC+'}',X+'.quest .qi svg{width:16px;height:16px;fill:none!important}',
 X+'.qckick svg,'+X+'.gdwhy svg,'+X+'.ghtop svg,'+X+'.bedtop svg{width:14px;height:14px;margin-right:4px}'
 ];
 var st=document.createElement('style');st.id='ctlGlyphs';st.textContent=css.join('\n');document.head.appendChild(st);
})();
