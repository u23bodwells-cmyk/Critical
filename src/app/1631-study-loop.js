/* ===== Study loop: next queue after a review, focus return, done-screen focus ===== */
(function(){
 if(window.__studyLoop)return;window.__studyLoop=1;
 var REV={sess:1,symrev:1,eqrev:1,idearev:1,weak:1};
 function safe(f,d){try{return f()}catch(e){return d}}
 function isCtl(){return document.documentElement.classList.contains('ctl')}
 var st=document.createElement('style');st.id='slStyle';
 st.textContent='html.ctl.ctl #player.rev-done #pBtn{background:transparent!important;color:var(--t2,#a7a9ad)!important;border:1px solid var(--line,#2a2d31)!important;box-shadow:none!important}html.ctl.ctl #player.rev-done #pBtn:hover{color:var(--text,#e8e8e8)!important;border-color:var(--t3,#6e7177)!important}html #pBody .done-screen h2:focus,html #pBody .done-screen h2:focus-visible{outline:0!important;box-shadow:none!important}';
 document.head.appendChild(st);

 /* focus: remember the opener, give focus back when the player closes */
 var lastFocus=null;
 try{var _op=openPlayer;openPlayer=function(){
  var _pl=document.getElementById('player');if(_pl)_pl.classList.remove('rev-done');
  var pl=document.getElementById('player'),a=document.activeElement;
  if(!(pl&&pl.classList.contains('open'))&&a&&a!==document.body&&!(pl&&pl.contains(a)))lastFocus=a;
  return _op.apply(this,arguments)}}catch(e){}
 try{var _cl=closePlayer;closePlayer=function(){
  var r=_cl.apply(this,arguments),f=lastFocus;lastFocus=null;
  try{if(f&&document.body.contains(f)&&f.focus)f.focus()}catch(e){}
  return r}}catch(e){}

 function debrief(){
  if(!isCtl()||!P||!REV[P.mode])return;
  var b=document.getElementById('pBody'),ds=b&&b.querySelector('.done-screen');
  if(!ds||ds.querySelector('#dsXP')||ds.getAttribute('data-sl'))return;
  ds.setAttribute('data-sl','1');var pl=document.getElementById('player');if(pl)pl.classList.add('rev-done');
  var eb=document.createElement('div');eb.className='db-eb';eb.textContent='Debrief \u00b7 Review';
  ds.insertBefore(eb,ds.firstChild);
  var rq=window.CTL_RQ,nx=rq&&safe(rq.next,null),btn=document.createElement('button');
  btn.type='button';btn.className='db-next';btn.id='dbNextQ';
  if(nx){btn.innerHTML='Next '+nx.l.toLowerCase()+' <span>'+nx.n+' due</span>';
   btn.onclick=function(){closePlayer();setTimeout(function(){safe(nx.go)},50)}}
  else{btn.innerHTML='Nothing due <span>Back to Learn</span>';
   btn.onclick=function(){closePlayer();safe(function(){showPage('learn')})}}
  var h=ds.querySelector('h2'),after=h;
  if(h&&h.nextElementSibling&&h.nextElementSibling.tagName==='P')after=h.nextElementSibling;
  if(after)after.parentNode.insertBefore(btn,after.nextSibling);else ds.appendChild(btn)}

 try{var _fin=finish;finish=function(){
  var o=_fin.apply(this,arguments);
  try{debrief()}catch(e){if(window.console)console.error(e)}
  try{var h=document.querySelector('#pBody .done-screen h2');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}}catch(e){}
  return o}}catch(e){}
})();
