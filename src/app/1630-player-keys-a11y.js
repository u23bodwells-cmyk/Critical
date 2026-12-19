/* ===== Player keys and accessibility: Esc, ? help, focus return ===== */
(function(){
var fb=$('pFb');if(fb){fb.setAttribute('aria-live','polite');fb.setAttribute('role','status')}
var lastFocus=null;
var startLesson_k=startLesson;
startLesson=function(){lastFocus=document.activeElement;var r=startLesson_k.apply(this,arguments);setTimeout(function(){var c=$('pClose');if(c)c.focus()},50);return r};
var closePlayer_k=closePlayer;
closePlayer=function(){var r=closePlayer_k.apply(this,arguments);var f=lastFocus;lastFocus=null;if(f&&f!==document.body&&document.body.contains(f)&&f.focus)f.focus();return r};
var st=document.createElement('style');
st.textContent='.pkov{position:fixed;inset:0;z-index:5000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(20,18,40,.5)}'+
'.pkbox{background:var(--card,#fff);color:var(--ink,#222);border:1px solid var(--line,rgba(128,128,128,.35));border-radius:12px;padding:16px 18px;max-width:340px;width:100%}'+
'.pkbox h3{margin:0 0 10px;font-size:16px}.pkrow{display:flex;justify-content:space-between;gap:12px;padding:5px 0;border-top:1px solid var(--line,rgba(128,128,128,.25));font-size:14px}'+
'.pkrow:first-of-type{border-top:0}.pkbox kbd{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;padding:1px 6px;border:1px solid var(--line,rgba(128,128,128,.4));border-radius:5px;background:var(--bg,transparent)}'+
'html.ctl.ctl .pkov{background:rgba(0,0,0,.6)}html.ctl.ctl .pkbox{background:var(--s2,#171a1e);color:var(--t1,#ecebe8);border:1px solid var(--hl2,rgba(255,255,255,.12));border-radius:var(--r3,10px)}html.ctl.ctl .pkrow{border-top-color:var(--hl,rgba(255,255,255,.07))}html.ctl.ctl .pkbox kbd{border-color:var(--hl2,rgba(255,255,255,.12));background:var(--s1,#111316);color:var(--t1,#ecebe8);border-radius:var(--r1,4px)}';
document.head.appendChild(st);
function helpOpen(){return document.getElementById('pkHelp')}
function helpClose(){var h=helpOpen();if(h)h.remove()}
function helpShow(){if(helpOpen())return;var rows=[['Enter','Check / continue'],['1 - 9','Pick an answer'],['Esc','Leave the lesson'],['T','Calculator'],['?','This list']];
var o=document.createElement('div');o.id='pkHelp';o.className='pkov';
o.innerHTML='<div class="pkbox" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts"><h3>Keyboard shortcuts</h3>'+rows.map(function(r){return '<div class="pkrow"><span>'+r[1]+'</span><kbd>'+r[0]+'</kbd></div>'}).join('')+'</div>';
o.addEventListener('click',function(e){if(e.target===o)helpClose()});document.body.appendChild(o)}
document.addEventListener('keydown',function(e){
if(e.ctrlKey||e.metaKey||e.altKey)return;
var t=e.target,tag=t&&t.tagName;if(tag==='INPUT'||tag==='TEXTAREA'||(t&&t.isContentEditable))return;
if(helpOpen()){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();helpClose()}return}
var md=$('modal');if((md&&md.classList.contains('open'))||document.querySelector('.shmod')||document.querySelector('.calcsheet.open'))return;
if(e.key==='Escape'){var p=$('player');if(p&&p.classList.contains('open')){e.preventDefault();$('pClose').click()}}
else if(e.key==='?'){e.preventDefault();helpShow()}
});
})();
