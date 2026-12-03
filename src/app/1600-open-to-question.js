/* ===== Open to a question: opening the app lands straight on one question, so starting takes no decision =====
   The main menu sends a fresh launch to critical.html#q (see index.html). Coming back to Critical after 30 minutes
   away does the same. It's one question you've already got right before, so it's a quick win, and then you choose
   whether to keep going. Progress → Settings → "When you open Critical" turns it off. */
var OPENQ=(function(){
 var K='critical_open_q',CK='critical_open_q_count',GAP=30*60e3,hidAt=0;
 function on(){try{return localStorage.getItem(K)!=='off'}catch(_){return true}}
 function hasDone(){try{return !!S.done&&Object.keys(S.done).length>0}catch(_){return false}}
 /* nothing else is happening: no lesson part-way through, no game, no popup the user is reading */
 function playerOpen(){var p=$('player');return !!(p&&p.classList.contains('open'))}
 function busy(){return (playerOpen()&&!(typeof P!=='undefined'&&P&&P.finished))||!!document.querySelector('.arn')}
 function popup(){var m=$('modal');return !!(m&&m.classList.contains('open'))||!!document.querySelector('.ghov,.bedov,.shmod,.wiov')}
 function free(){return !busy()&&!popup()}
 function count(){var n=0;try{n=+localStorage.getItem(CK)||0}catch(_){}return n}
 function go(){if(!on()||!hasDone()||!free())return false;var c=null;try{c=ONE.pick()}catch(_){}if(!c)return false;
  ONE.start();if(typeof P!=='undefined'&&P&&P.mode==='one'){P.launch=true;return true}return false}
 /* critical.html#q: start once the page is ready, then take the #q off the address so a reload doesn't repeat it */
 /* if a one-off popup (what's new, restore your data...) got there first, the question opens once it's closed */
 function hash(){if(!/^#q$/i.test(location.hash))return;try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}
  var t0=Date.now();(function again(){if(go()||busy())return;if(popup()&&Date.now()-t0<120e3)setTimeout(again,1000)})()}
 setTimeout(hash,0);window.addEventListener('hashchange',hash);
 /* back after a long break: treat it like opening the app */
 document.addEventListener('visibilitychange',function(){if(document.hidden){hidAt=Date.now();return}
  if(hidAt&&Date.now()-hidAt>=GAP)setTimeout(go,400);hidAt=0});
 /* the finish screen says how many times you've started just by opening Critical */
 var fin=ONE.finish;ONE.finish=function(){var launch=typeof P!=='undefined'&&P&&P.launch,r=fin.apply(this,arguments);
  if(launch){var n=count()+1;try{localStorage.setItem(CK,String(n))}catch(_){}
   var p=document.querySelector('#pBody .done-screen h2+p');
   if(p){var s=document.createElement('p');s.className='note oqn';s.style.cssText='font-size:14px;margin-top:6px';
    s.textContent=n===1?'You started just by opening Critical. That\'s the barrier beaten.':'That\'s '+n+' times you\'ve started just by opening Critical.';
    p.parentNode.insertBefore(s,p.nextSibling)}}
  return r};
 /* Progress → Settings */
 function row(){var ts=$('themeSel');if(!ts||$('oqSel'))return;var after=($('motSel')||ts).closest('.wrow');if(!after)return;
  var w=document.createElement('div');w.className='wrow';
  w.innerHTML='<label for="oqSel">When you open Critical</label><select id="oqSel"><option value="on">Start with one question</option><option value="off">Show the menu</option></select>';
  after.parentNode.insertBefore(w,after.nextSibling);$('oqSel').value=on()?'on':'off';
  $('oqSel').onchange=function(){try{if(this.value==='off')localStorage.setItem(K,'off');else localStorage.removeItem(K)}catch(_){}try{SYNC.mark()}catch(_){}}}
 var rr=renderReview;renderReview=function(){var r=rr.apply(this,arguments);try{row()}catch(e){if(window.console)console.error(e)}return r};
 return {go:go,on:on}
})();
try{window.OPENQ=OPENQ}catch(_){}
