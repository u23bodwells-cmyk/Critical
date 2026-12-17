/* ===== Console layout: lesson player and progress ===== */
(function(){
 if(document.getElementById('ctlPlayer'))return;
 var X='html.ctl.ctl #player ';
 var NC='html.ctl.neocalm #player ';
 var css=[
 /* ---------- top bar ---------- */
 X+'.ptop{display:flex;align-items:center;gap:16px;height:56px;padding:0 clamp(16px,4vw,48px);border-bottom:1px solid var(--line);max-width:none}',
 X+'.ptop .pclose{order:0;width:32px;height:32px;min-width:32px;border:0;background:none;color:var(--muted);font-size:18px;margin-left:-8px;border-radius:2px}',
 X+'.ptop .pclose:hover{color:var(--text);border:0}',
 X+'.ptop .pstep{order:1;font:500 12px var(--mono);font-variant-numeric:tabular-nums;color:var(--faint);white-space:nowrap}',
 X+'.ptop .pstep b{color:var(--text);font-weight:500}',
 X+'.ptop .pbar{order:2;position:relative;flex:1;min-width:40px;height:12px;border-radius:0;overflow:visible;background:linear-gradient(90deg,var(--faint) 0 1px,transparent 1px) 0 0/10% 100% repeat-x,repeating-linear-gradient(90deg,var(--line2) 0 2px,transparent 2px 6px) 0 3px/100% 6px no-repeat}',
 X+'.ptop .pbar>div{position:absolute;top:3px;bottom:3px;left:0;height:auto;border-radius:0;box-shadow:none;background:repeating-linear-gradient(90deg,var(--accent) 0 2px,transparent 2px 6px);transition:width .45s cubic-bezier(.2,.7,.2,1)}',
 X+'.ptop .pbar>div::after{content:"";display:block;position:absolute;right:-1px;top:-3px;bottom:-3px;width:2px;background:var(--accent);animation:none;border-radius:0}',
 X+'.ptop .pcombo{order:3}',
 X+'.ptop .pxp{order:4}',
 X+'.ptop .psnd{order:5}',
 X+'#pCombo,'+X+'#pCombo.show,'+X+'#pCombo.hot,'+X+'#pCombo.super{font:500 13px var(--mono);font-variant-numeric:tabular-nums;color:var(--accent);background:none;border:0;border-radius:0;padding:0;white-space:nowrap;box-shadow:none}',
 X+'#pCombo svg{display:none}',
 X+'#pXP{font:500 13px var(--mono);font-variant-numeric:tabular-nums;color:var(--text);white-space:nowrap;min-width:0}',
 X+'#pCombo.pop{animation:none}',
 X+'#pCombo.pop b,'+X+'#pCombo.pop span{display:inline-block;animation:cpPop .25s cubic-bezier(.2,1.4,.4,1)}',
 X+'.ptop .psnd{width:auto;min-width:32px;height:32px;padding:0 8px;border:0;border-radius:2px;background:none;color:var(--faint);font:500 12px var(--mono);letter-spacing:0;text-transform:none}',
 X+'.ptop .psnd:hover{border:0;color:var(--text);background:none}',
 X+'.ptop .psnd svg{width:15px;height:15px}',
 X+'.ptop #pUnits{margin-left:4px;padding-left:16px;border-left:1px solid var(--line);border-radius:0}',
 /* ---------- body column ---------- */
 X+'.pscroll{padding:48px clamp(20px,4vw,56px) 72px}',
 X+'.pbody{max-width:520px;margin:0 auto}',
 X+'.pbody .pkick{font:500 12px var(--mono);letter-spacing:.04em;text-transform:none;color:var(--faint)!important;margin-bottom:16px}',
 X+'.prose h3{font:600 22px/1.25 var(--sans);letter-spacing:-.01em;margin-bottom:16px;text-wrap:balance}',
 X+'.prose p,'+X+'.prose li{font-size:16px;line-height:1.6;color:var(--muted)}',
 X+'.prose p b,'+X+'.prose li b{color:var(--text);font-weight:600}',
 X+'.prose .eq{margin:28px 0;padding:20px 0;background:none;border:0;border-top:1px solid var(--line2);border-bottom:1px solid var(--line2);border-radius:0;box-shadow:none;font:500 22px/1.35 var(--mono);color:var(--text);letter-spacing:-.01em;text-align:left;overflow-x:auto}',
 X+'.prose .key{margin:24px 0 28px;padding:0;background:none;border:0;border-radius:0}',
 X+'.prose .key .kt{font:500 12px var(--mono);letter-spacing:.04em;text-transform:none;color:var(--faint);padding:0 0 8px}',
 X+'.prose .key .krow{display:grid;grid-template-columns:64px 1fr auto;gap:16px;align-items:baseline;padding:10px 0;border:0;border-top:1px solid var(--line);background:none;font-size:15px}',
 X+'.prose .key .krow:last-child{border-bottom:1px solid var(--line)}',
 X+'.prose .key .ks{font:600 15px var(--mono);color:var(--accent)}',
 X+'.prose .key .km{color:var(--muted)}',
 X+'.prose .key .ku{font:400 12px var(--mono);color:var(--faint);text-align:right}',
 X+'.prose table{background:none;border:0;border-radius:0;border-collapse:collapse;width:100%}',
 X+'.prose th{background:none;font:500 11px var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--faint);text-align:left;padding:8px 8px 8px 0;border-bottom:1px solid var(--line2)}',
 X+'.prose td{padding:10px 8px 10px 0;border-top:1px solid var(--line);font-size:15px}',
 X+'.prose .callout{margin-top:24px;padding:2px 0 2px 16px;background:none;border:0;border-left:2px solid var(--accent);border-radius:0;color:var(--text);font-size:15px}',
 X+'.prose .callout b{color:var(--text)}',
 /* ---------- questions ---------- */
 X+'.qprompt{font:500 20px/1.4 var(--sans);letter-spacing:-.01em;margin-bottom:28px;max-width:none;color:var(--text)}',
 X+'.qprompt sup{font-size:.62em}',
 X+'.pbody{counter-reset:o}',
 X+'#pBody .opts .opt,'+X+'#pBody .opts .opt:not([disabled]):hover{counter-increment:o;position:relative;display:block;width:100%;min-height:56px;padding:16px 12px 16px 44px;margin:0;text-align:left;font-size:17px;line-height:1.4;color:var(--text);background:none;background-image:none;border:0;border-bottom:1px solid var(--line);border-radius:0;box-shadow:none;transform:none;overflow:hidden}',
 X+'#pBody .opts{border-top:1px solid var(--line)}',
 X+'#pBody .opts .opt:not([disabled]):hover{background:var(--panel)}',
 X+'#pBody .opts .opt::before{content:counter(o);display:block;position:absolute;left:14px;top:50%;margin:0;transform:translateY(-50%);width:20px;height:auto;padding:0;background:none;border:0;border-radius:0;box-shadow:none;font:500 12px/1 var(--mono);color:var(--faint);text-align:left}',
 X+'#pBody .opts .opt::after{content:"";display:block;position:absolute;left:0;top:0;bottom:0;width:2px;height:auto;background:transparent;border:0;border-radius:0;box-shadow:none;opacity:1;transform:none;animation:none}',
 X+'#pBody .opts .opt.sel{background:var(--panel);border-color:var(--line);box-shadow:none}',
 X+'#pBody .opts .opt.sel::after{background:var(--accent)}',
 X+'#pBody .opts .opt.sel::before{color:var(--accent)}',
 X+'#pBody .opts .opt.right{background:var(--good-bg)!important;background-image:none!important;color:var(--good);border-color:var(--line);box-shadow:none}',
 X+'#pBody .opts .opt.right::after{background:var(--good)}',
 X+'#pBody .opts .opt.right::before{color:var(--good)}',
 X+'#pBody .opts .opt.wrong{background:none!important;background-image:none!important;color:var(--bad);border-color:var(--line);box-shadow:none;opacity:1;text-decoration:none}',
 X+'#pBody .opts .opt.wrong::after{background:var(--bad)}',
 X+'#pBody .opts .opt.wrong::before{content:"\\2715";color:var(--bad);font-size:13px}',
 X+'#pBody .opts .opt:is(:hover,.sel,.right,.wrong)::before{border:0;background:none}',
 X+'#pBody .opts .opt.xout{opacity:.4}',
 /* numeric */
 X+'.numrow{display:flex;align-items:baseline;gap:16px;max-width:420px;padding:0 0 8px;background:none;border:0;border-bottom:1px solid var(--faint);border-radius:0}',
 X+'.numrow:focus-within{border-bottom-color:var(--accent)}',
 X+'.numrow .sgnb{align-self:center;width:32px;height:32px;padding:0;background:none;border:1px solid var(--line2);border-radius:2px;font:500 16px var(--mono);color:var(--muted)}',
 X+'.numrow :is(.numin,.tyin){flex:1;min-width:0;width:100%;padding:0;background:none;border:0;border-radius:0;outline:0;box-shadow:none;font:500 36px/1.1 var(--mono);letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:var(--text);caret-color:var(--accent)}',
 X+'.numrow :is(.numin,.tyin):focus{border:0;box-shadow:none;outline:0}',
 X+'.numrow .tyin.tyw{font:500 22px/1.2 var(--mono)}',
 X+'.numrow :is(.numin,.tyin)::placeholder{color:var(--faint);font-size:20px}',
 X+'.numunit{font:400 14px var(--mono);color:var(--muted);white-space:nowrap}',
 X+'.numhint{margin-top:12px;font-size:13px;color:var(--faint)}',
 /* ---------- feedback bar ---------- */
 X+'.pfoot{position:relative;background:var(--bg);background-image:none;border-top:1px solid var(--line);box-shadow:none}',
 X+'.pfoot::before{content:"";position:absolute;left:0;right:0;top:-1px;height:2px;background:transparent;transform-origin:0 50%}',
 X+'.pfoot.ok{background:var(--bg);border-top:1px solid var(--line)}',
 X+'.pfoot.no{background:var(--bg);border-top:1px solid var(--line)}',
 X+'.pfoot.ok::before{background:var(--good);animation:cpDraw .3s cubic-bezier(.2,.7,.2,1) both}',
 X+'.pfoot.no::before{background:var(--bad);animation:cpDraw .3s cubic-bezier(.2,.7,.2,1) both}',
 X+'.pfoot-in{max-width:calc(520px + 2*clamp(20px,4vw,56px));margin:0 auto;padding:16px clamp(20px,4vw,56px);display:flex;align-items:center;gap:16px;min-height:84px}',
 X+':is(.pfoot.ok,.pfoot.no) .pfoot-in{animation:cpRise .22s cubic-bezier(.2,.7,.2,1) both}',
 X+'.fbtxt{flex:1;min-width:0;font-size:15px;line-height:1.45;color:var(--muted)}',
 X+'.pfoot.ok .fbtxt,'+X+'.pfoot.no .fbtxt{color:var(--muted)}',
 X+'.fbtxt .h,'+X+'.fbtxt b.h{display:block;font-size:21px;font-weight:600;letter-spacing:-.01em;margin-bottom:2px}',
 X+'.pfoot.ok .fbtxt .h,'+X+'.pfoot.ok .fbtxt b.h{color:var(--good)}',
 X+'.pfoot.no .fbtxt .h,'+X+'.pfoot.no .fbtxt b.h{color:var(--bad)}',
 X+'.pfoot .big{height:48px;padding:0 24px;background:var(--accent);color:var(--on-accent);border:0;border-radius:2px;font-weight:600;white-space:nowrap;box-shadow:none}',
 X+'.pfoot .big:hover{background:var(--accent-h)}',
 X+'.pfoot .big:disabled,'+X+'.pfoot .big[disabled]{background:var(--panel);color:var(--faint);box-shadow:inset 0 0 0 1px var(--line2);border:0}',
 X+'.pfoot .skip{height:48px;padding:0 12px;background:none;border:0;border-radius:2px;color:var(--muted);font-size:14px;white-space:nowrap}',
 X+'.pfoot .skip:hover{background:none;color:var(--text)}',
 /* ---------- done screen ---------- */
 X+'.done-screen{max-width:520px;margin:0 auto;padding:0;text-align:left}',
 X+'.done-screen .dicon{display:none}',
 X+'.done-screen h2{font:600 40px/1.05 var(--sans);letter-spacing:-.025em;text-align:left}',
 X+'.done-screen .note{color:var(--muted);margin-top:8px;text-align:left}',
 X+'.done-stats{display:grid;grid-template-columns:2fr 1fr 1fr;align-items:end;gap:0;margin-top:24px;border-bottom:1px solid var(--line)}',
 X+'.dstat{padding:16px 0 16px 16px;background:none;border:0;border-left:1px solid var(--line);border-radius:0;text-align:left;box-shadow:none}',
 X+'.dstat:first-child{border-left:0;padding-left:0}',
 X+'.dstat b{display:block;font:500 28px/1.1 var(--mono);font-variant-numeric:tabular-nums;color:var(--text)}',
 X+'.dstat:first-child b{font:600 60px/1 var(--mono);letter-spacing:-.03em;color:var(--accent);animation:cpRise .35s .1s ease-out both}',
 X+'.dstat span{display:block;margin-top:4px;font:400 13px var(--sans);letter-spacing:0;text-transform:none;color:var(--faint)}',
 X+'.xpbreak{margin:24px 0 32px;padding:0;width:auto;max-width:none;background:none;border:0;border-radius:0;box-shadow:none}',
 X+'.done-screen .dblock{padding:16px 0;margin:0;width:auto;max-width:none;background:none;border:0;border-top:1px solid var(--line);border-radius:0;box-shadow:none}',
 X+'.xpbreak>div{border-radius:0;box-shadow:none;display:flex;justify-content:space-between;padding:8px 0;background:none;border:0;border-bottom:1px dashed var(--line);font-size:15px;color:var(--muted)}',
 X+'.xpbreak b{font:500 14px var(--mono);color:var(--text)}',
 X+'.xpbreak>div:last-child{border-bottom:1px solid var(--line2);color:var(--text)}',
 X+'.done-screen .stbar{height:12px;border-radius:0;background:repeating-linear-gradient(90deg,var(--line2) 0 2px,transparent 2px 8px);overflow:hidden;position:relative}',
 X+'.done-screen .stbar>div{position:absolute;top:0;bottom:0;left:0;border-radius:0;background:repeating-linear-gradient(90deg,var(--accent) 0 2px,transparent 2px 8px);box-shadow:none}',
 /* ---------- motion ---------- */
 X+'#pBody .opts .opt{animation:cpIn .25s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(var(--i,0)*40ms)}',
 X+'#pBody .opts .opt.right{animation:cpIn .2s both}',
 X+'#pBody .opts .opt.wrong{animation:cpShake .25s ease-out}',
 '@keyframes cpIn{from{opacity:0;transform:translateX(-6px)}}',
 '@keyframes cpRise{from{opacity:0;transform:translateY(6px)}}',
 '@keyframes cpDraw{from{transform:scaleX(0)}}',
 '@keyframes cpPop{40%{transform:translateY(-3px)}}',
 '@keyframes cpShake{30%{transform:translateX(4px)}60%{transform:translateX(-3px)}}',
 NC+'*,'+NC+'*::before,'+NC+'*::after{animation:none!important}',
 '@media (prefers-reduced-motion:reduce){'+X+'*,'+X+'*::before,'+X+'*::after{animation:none!important}}',
 '@media (max-width:600px){',
 X+'.ptop{height:52px;gap:12px}',
 X+'.ptop .psnd{display:none}',
 X+'.pscroll{padding-top:28px}',
 X+'.prose h3{font-size:22px}',
 X+'.prose .eq{font-size:18px}',
 X+'.prose .key .krow{grid-template-columns:56px 1fr;row-gap:2px}',
 X+'.prose .key .ku{grid-column:2;text-align:left}',
 X+'.qprompt{font-size:19px}',
 X+'.numrow :is(.numin,.tyin){font-size:30px}',
 X+'.pfoot-in{flex-wrap:wrap;gap:12px}',
 X+'.fbtxt{flex-basis:100%}',
 X+'.pfoot .big{flex:1}',
 X+'.done-screen h2{font-size:30px}',
 X+'.dstat:first-child b{font-size:48px}',
 X+'.done-stats{grid-template-columns:1fr 1fr}',
 X+'.dstat:first-child{grid-column:1/-1;border-bottom:1px solid var(--line)}',
 X+'.dstat:nth-child(2){border-left:0;padding-left:0}',
 '}'
 ].join('\n');
 var st=document.createElement('style');st.id='ctlPlayer';st.textContent=css;document.head.appendChild(st);
 /* lesson position readout next to the progress bar */
 function two(n){return n<10?'0'+n:''+n}
 function pos(){
  var top=document.querySelector('#player .ptop'),bar=document.getElementById('pBar');
  if(!top||!bar||typeof P==='undefined'||!P||!P.cards||!P.cards.length)return;
  var s=top.querySelector('.pstep');
  if(!s){s=document.createElement('span');s.className='pstep';s.setAttribute('aria-hidden','true');top.insertBefore(s,top.querySelector('.pbar'))}
  var n=P.cards.length,i=Math.min(P.i+1,n);
  var t='<b>'+two(i)+'</b>/'+two(n);
  if(s.innerHTML!==t)s.innerHTML=t;
 }
 var pb=document.getElementById('pBar');
 if(pb&&window.MutationObserver)new MutationObserver(pos).observe(pb,{attributes:true,attributeFilter:['style']});
 /* stagger option entrance */
 var pbody=document.getElementById('pBody');
 if(pbody&&window.MutationObserver)new MutationObserver(function(){
  var o=pbody.querySelectorAll('.opt');for(var k=0;k<o.length;k++)if(!o[k].style.getPropertyValue('--i'))o[k].style.setProperty('--i',k);
  pos();
 }).observe(pbody,{childList:true,subtree:true});
})();
