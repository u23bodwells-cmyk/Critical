/* ===== Case files: a 3D spin on the Bloch sphere, precessing in a magnetic field (the Level 3 finale) ===== */
/* design tokens for canvas colours: read once from CSS custom properties */
window.CFP=window.CFP||(function(){var P=null,V={acc:['--acc','#f0a63a'],t1:['--t1','#ecebe8'],t2:['--t2','#a7a9ad'],err:['--err','#ef6a5b'],ok:['--ok','#5fc48a'],s0:['--s0','#0b0c0e']};
 function rd(){P={};var cs=getComputedStyle(document.documentElement);for(var k in V){var v=(cs.getPropertyValue(V[k][0])||'').trim();P[k]=/^#[0-9a-f]{6}$/i.test(v)?v:V[k][1]}}
 function g(k){if(!P)rd();return P[k]}
 function rgb(k){var h=g(k);return parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),16)}
 var o={rgba:function(k,a){return 'rgba('+rgb(k)+','+a+')'}};
 Object.keys(V).forEach(function(k){Object.defineProperty(o,k,{get:function(){return g(k)}})});return o})();
/* Card type 'bloch'. A spin-½ state is drawn as an arrow on a sphere: up along z at the top, down at the
   bottom, along x and y round the equator. A field along an axis makes the arrow turn round that axis at
   frequency f (MHz) for t (ns), and then 200 identical spins are measured along x, y or z: each lands + with
   probability (1 + s·m)/2, which is cos²(half the angle between the spin and the measuring axis).
   mode:'lab' is free play; otherwise card.shot = {cfg:{s0,B,f,t,m}, o:[options], a:right option, why}. */
(function(){
 var D2R=Math.PI/180,NAMES={z:['↑','↓'],x:['→','←'],y:['+y','−y']},AXL={z:'z',x:'x',y:'y'};
 function ax(a){return a==='x'?[1,0,0]:a==='y'?[0,1,0]:a==='-z'?[0,0,-1]:a==='-x'?[-1,0,0]:a==='-y'?[0,-1,0]:[0,0,1]}
 function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
 function rotv(v,b,al){var c=Math.cos(al),s=Math.sin(al),d=dot(v,b),cr=[b[1]*v[2]-b[2]*v[1],b[2]*v[0]-b[0]*v[2],b[0]*v[1]-b[1]*v[0]];return [0,1,2].map(function(i){return v[i]*c+cr[i]*s+b[i]*d*(1-c)})}
 function turn(cfg){return 2*Math.PI*cfg.f*cfg.t*1e-3}
 function evolve(cfg,fr){return rotv(ax(cfg.s0),ax(cfg.B),turn(cfg)*(fr==null?1:fr))}
 function pPlus(cfg){return Math.max(0,Math.min(1,(1+dot(evolve(cfg),ax(cfg.m)))/2))}
 function degs(cfg){return turn(cfg)/D2R}
 function bloch(box,opt){opt=opt||{};var cv=document.createElement('canvas'),wrap=el('div','cf3d',null,box);wrap.appendChild(cv);var info=el('div','cf3dinfo',null,box),cnt=el('div','cfsgc',null,box);
  var ctx=cv.getContext('2d'),W=0,Hh=430,R=110,yaw=0.55,pitch=0.32,drag=null,anim={stop:false},cfg={s0:'z',B:'z',f:64,t:0,m:'z'},fr=0,trail=[],dots=[],run=null,stars=[],ghost=false,res=null;CF._raf(anim);
  function size(){var r=wrap.getBoundingClientRect(),dpr=window.devicePixelRatio||1;W=Math.max(280,r.width);cv.width=W*dpr;cv.height=Hh*dpr;cv.style.height=Hh+'px';ctx.setTransform(dpr,0,0,dpr,0,0);R=Math.max(80,Math.min(W*0.26,Hh*0.255));stars=[];for(var i=0;i<80;i++)stars.push([Math.random()*W,Math.random()*Hh,Math.random()*1.2+0.2,Math.random()*6.3])}
  /* physics (x toward you, y right, z up) → screen */
  function P(p){var x=p[0],y=p[1],z=p[2],sa=Math.sin(yaw),ca=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch),sx=-x*sa+y*ca,dz=x*ca+y*sa,sy=-z*cp+dz*sp,d2=dz*cp+z*sp,f=4/(4-d2*0.9);return [W/2+sx*R*f,Hh/2+28+sy*R*f,d2,f]}
  function line(a,b,col,w,dash){var p=P(a),q=P(b);ctx.save();ctx.strokeStyle=col;ctx.lineWidth=w||1;if(dash)ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();ctx.restore()}
  function ring(fn,col){var prev=null;for(var i=0;i<=96;i++){var a=i/96*2*Math.PI,p=fn(a),q=P(p);if(prev){ctx.strokeStyle=col.replace('A',(q[2]>0?0.55:0.16).toFixed(2));ctx.lineWidth=q[2]>0?1.3:1;ctx.beginPath();ctx.moveTo(prev[0],prev[1]);ctx.lineTo(q[0],q[1]);ctx.stroke()}prev=q}}
  function label(p,t,col,font){var q=P(p);ctx.fillStyle=col;ctx.font=font||'12px ui-monospace,monospace';ctx.textAlign='center';ctx.fillText(t,q[0],q[1]);ctx.textAlign='left'}
  function glow(x,y,c,r,b){ctx.save();ctx.shadowColor=c;ctx.shadowBlur=b||12;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.restore()}
  function arrow(v,col,w,alpha){var o=P([0,0,0]),t=P(v),dx=t[0]-o[0],dy=t[1]-o[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,hs=11*t[3];ctx.save();ctx.globalAlpha=alpha==null?1:alpha;ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=w;ctx.shadowColor=col;ctx.shadowBlur=14;ctx.beginPath();ctx.moveTo(o[0],o[1]);ctx.lineTo(t[0]-ux*hs*0.8,t[1]-uy*hs*0.8);ctx.stroke();ctx.beginPath();ctx.moveTo(t[0],t[1]);ctx.lineTo(t[0]-ux*hs-uy*hs*0.5,t[1]-uy*hs+ux*hs*0.5);ctx.lineTo(t[0]-ux*hs+uy*hs*0.5,t[1]-uy*hs-ux*hs*0.5);ctx.closePath();ctx.fill();ctx.restore()}
  function cur(){return evolve(cfg,fr)}
  function frame(ts){if(anim.stop)return;if(!W){requestAnimationFrame(frame);return}ctx.clearRect(0,0,W,Hh);var g=ctx.createRadialGradient(W/2,Hh/2,10,W/2,Hh/2,Math.max(W,Hh)/1.2);g.addColorStop(0,CFP.rgba('acc',.25));g.addColorStop(1,CFP.rgba('s0',0));ctx.fillStyle=g;ctx.fillRect(0,0,W,Hh);
   stars.forEach(function(s){ctx.fillStyle=CFP.rgba('t2',(0.2+0.2*Math.sin(ts/900+s[3])));ctx.fillRect(s[0],s[1],s[2],s[2])});
   /* the sphere */
   var c0=P([0,0,0]);var sg=ctx.createRadialGradient(c0[0]-R*0.3,c0[1]-R*0.35,R*0.1,c0[0],c0[1],R*1.05);sg.addColorStop(0,CFP.rgba('acc',.13));sg.addColorStop(1,CFP.rgba('acc',.02));ctx.fillStyle=sg;ctx.beginPath();ctx.arc(c0[0],c0[1],R*1.02,0,7);ctx.fill();ctx.strokeStyle=CFP.rgba('acc',.35);ctx.lineWidth=1.2;ctx.stroke();
   ring(function(a){return [Math.cos(a),Math.sin(a),0]},CFP.rgba('acc','A'));ring(function(a){return [Math.cos(a),0,Math.sin(a)]},CFP.rgba('acc','A'));ring(function(a){return [0,Math.cos(a),Math.sin(a)]},CFP.rgba('acc','A'));
   [[0.5,CFP.rgba('acc','A')],[-0.5,CFP.rgba('acc','A')]].forEach(function(l){var r=Math.sqrt(1-l[0]*l[0]);ring(function(a){return [r*Math.cos(a),r*Math.sin(a),l[0]]},l[1].replace('95,212,255','95,212,255'))});
   /* axes */
   line([0,0,-1.25],[0,0,1.25],CFP.rgba('t1',.45),1.2);line([-1.25,0,0],[1.25,0,0],CFP.rgba('t1',.3),1);line([0,-1.25,0],[0,1.25,0],CFP.rgba('t1',.3),1);
   label([0,0,1.36],'|↑⟩  z',CFP.t1,'bold 12px ui-monospace,monospace');label([0,0,-1.42],'|↓⟩',CFP.t1,'bold 12px ui-monospace,monospace');label([1.42,0,0],'|→⟩ x',CFP.rgba('t1',.85));label([0,1.42,0],'y',CFP.rgba('t1',.85));
   /* the field */
   var b=ax(cfg.B),bs=[b[0]*1.18,b[1]*1.18,b[2]*1.18],be=[b[0]*1.62,b[1]*1.62,b[2]*1.62],p0=P(bs),p1=P(be);ctx.save();ctx.strokeStyle=CFP.t1;ctx.fillStyle=CFP.t1;ctx.lineWidth=4;ctx.shadowColor=CFP.t1;ctx.shadowBlur=12;ctx.beginPath();ctx.moveTo(p0[0],p0[1]);ctx.lineTo(p1[0],p1[1]);ctx.stroke();var dx=p1[0]-p0[0],dy=p1[1]-p0[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;ctx.beginPath();ctx.moveTo(p1[0]+ux*10,p1[1]+uy*10);ctx.lineTo(p1[0]-uy*7,p1[1]+ux*7);ctx.lineTo(p1[0]+uy*7,p1[1]-ux*7);ctx.closePath();ctx.fill();ctx.restore();
   ctx.fillStyle=CFP.t1;ctx.font='bold 12px ui-monospace,monospace';ctx.fillText(cfg.B==='z'?'B · '+cfg.f+' MHz':'RF · '+cfg.f+' MHz',p1[0]+12,p1[1]+(cfg.B==='z'?10:18));
   /* the measuring axis and its two counters */
   var m=ax(cfg.m),nm=NAMES[cfg.m];line([-m[0]*1.3,-m[1]*1.3,-m[2]*1.3],[m[0]*1.3,m[1]*1.3,m[2]*1.3],CFP.rgba('err',.6),1.5,[5,5]);
   [[1,CFP.acc,nm[0]],[-1,CFP.err,nm[1]]].forEach(function(k){var q=P([m[0]*1.2*k[0],m[1]*1.2*k[0],m[2]*1.2*k[0]]);ctx.save();ctx.strokeStyle=k[1];ctx.lineWidth=2;ctx.beginPath();ctx.arc(q[0],q[1],13*q[3],0,7);ctx.stroke();ctx.restore();label([m[0]*1.2*k[0],m[1]*1.2*k[0]-0.0,m[2]*1.2*k[0]-0.17*(cfg.m==='z'?-k[0]:1)],k[2],k[1],'bold 12px ui-monospace,monospace')});
   /* the path the tip has traced, and a ghost of where it ends up (lab only) */
   if(trail.length>1){ctx.save();for(var i=1;i<trail.length;i++){var a1=P(trail[i-1]),a2=P(trail[i]);ctx.strokeStyle=CFP.rgba('acc',(0.15+0.7*i/trail.length).toFixed(2));ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(a1[0],a1[1]);ctx.lineTo(a2[0],a2[1]);ctx.stroke()}ctx.restore()}
   if(ghost&&!run&&fr===0&&cfg.t>0)arrow(evolve(cfg),CFP.acc,2,0.4);
   var v=cur();arrow(v,CFP.acc,3.5);var tp=P(v);glow(tp[0],tp[1],CFP.t1,3,16);glow(c0[0],c0[1],CFP.acc,4);
   /* measured spins fly to their counter */
   dots.forEach(function(d){var u=Math.min(1,d.u),e=u<0.5?2*u*u:1-Math.pow(-2*u+2,2)/2,s=d.s*1.2,pp=[m[0]*s*e+d.j[0]*e,m[1]*s*e+d.j[1]*e,m[2]*s*e+d.j[2]*e],q=P(pp);glow(q[0],q[1],d.s>0?CFP.acc:CFP.err,2.2,8)});
   /* readout */
   var shown=(fr*cfg.t),deg=degs(cfg)*fr;ctx.fillStyle=CFP.rgba('s0',.65);ctx.fillRect(10,10,210,44);ctx.fillStyle=CFP.t1;ctx.font='bold 13px ui-monospace,monospace';ctx.fillText('t = '+shown.toFixed(cfg.t>=100?0:2)+' ns',18,28);ctx.fillStyle=CFP.t2;ctx.font='12px ui-monospace,monospace';ctx.fillText('turned '+deg.toFixed(0)+'° about '+(cfg.B==='z'?'z':'x'),18,46);
   requestAnimationFrame(frame)}
  function tally(){if(!res){cnt.innerHTML='';return}var nm=NAMES[cfg.m],pc=function(v){return Math.round(v*100)+'%'},n=res.U+res.D;
   cnt.innerHTML='<div><span>Spins measured along '+AXL[cfg.m]+'</span><b>'+n+'</b></div><div class="u"><span>'+nm[0]+' (+'+AXL[cfg.m]+')</span><b>'+res.U+' · '+pc(n?res.U/n:0)+'</b></div><div class="d"><span>'+nm[1]+' (−'+AXL[cfg.m]+')</span><b>'+res.D+' · '+pc(n?res.D/n:0)+'</b></div>'}
  function step(){if(!run||anim.stop)return;var now=performance.now(),dt=Math.min(0.5,(now-run.last)/1000);run.last=now;run.el+=dt;
   if(run.ph==='ev'){fr=Math.min(1,run.el/run.EV);var v=cur();trail.push(v);if(trail.length>160)trail.shift();if(fr>=1){run.ph='me';run.el=0}}
   else{var want=Math.min(run.N,Math.floor(run.el/run.ME*run.N));while(run.made<want){var up=Math.random()<run.p;run.made++;dots.push({s:up?1:-1,u:0,j:[(Math.random()-0.5)*0.16,(Math.random()-0.5)*0.16,(Math.random()-0.5)*0.16]})}
    dots.forEach(function(d){if(d.u<1){d.u+=dt/0.45;if(d.u>=1){d.u=1;if(d.s>0)res.U++;else res.D++}}});tally();
    if(run.made>=run.N&&dots.every(function(d){return d.u>=1})){var r=run;run=null;if(r.done)r.done(res);return}}
   setTimeout(step,30)}
  cv.addEventListener('pointerdown',function(e){drag=[e.clientX,e.clientY,yaw,pitch];try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  cv.addEventListener('pointermove',function(e){if(!drag)return;yaw=drag[2]-(e.clientX-drag[0])*0.01;pitch=Math.max(-1.2,Math.min(1.3,drag[3]+(e.clientY-drag[1])*0.01))});
  cv.addEventListener('pointerup',function(){drag=null});cv.style.touchAction='none';
  setTimeout(function(){size();requestAnimationFrame(frame)},0);try{new ResizeObserver(size).observe(wrap)}catch(e){}
  info.innerHTML='<b>Drag to rotate.</b> The amber arrow is the spin. The white arrow is the magnetic field it turns round. The red dashed line is the direction you measure along: each spin lands at one end or the other.';
  return {set:function(c){if(run)return;cfg=Object.assign({},cfg,c);fr=0;trail=[];dots=[];res=null;tally()},ghost:function(v){ghost=v},
   fire:function(N,done){if(run)return;fr=0;trail=[evolve(cfg,0)];dots=[];res={U:0,D:0};tally();run={N:N||200,made:0,el:0,ph:'ev',EV:2.4,ME:2.2,p:pPlus(cfg),last:performance.now(),done:done};step()},
   busy:function(){return !!run},say:function(h){info.innerHTML=h}}}

 CF.K.bloch=function(card,B,rec){el('div','cfprompt',card.p,B);var S=bloch(B),ctl=el('div','cf3dctl',null,B);
  if(card.mode==='lab'){var L={s0:'x',B:'z',f:64,t:3.90625,m:'x'};S.ghost(true);
   ctl.innerHTML='<div class="cfsgrow cfbl"><label class="cfsl"><span>Start the spin</span><select data-k="s0"><option value="z">↑ up along z</option><option value="-z">↓ down along z</option><option value="x">→ along x</option><option value="y">along y</option></select></label><label class="cfsl"><span>Field</span><select data-k="B"><option value="z">B along z · 64 MHz (the scanner)</option><option value="x">RF along x · 1 MHz (the radio pulse)</option></select></label></div>'+
    '<div class="cfsl cfblt"><label><span>Wait for</span><b></b></label><input type="range" min="0" max="192" step="1"></div><div class="cfsgrow cfbl"><label class="cfsl"><span>Then measure along</span><select data-k="m"><option value="z">z (↑ or ↓)</option><option value="x">x (→ or ←)</option><option value="y">y</option></select></label><span></span></div><div class="cf3dbtns"><button type="button" class="cfbtn pri cfblf">Prepare, wait, measure 200 spins</button></div>';
   var rg=ctl.querySelector('input'),bb=ctl.querySelector('.cfblt b');
   /* the slider moves in 1/96ths of a turn, so quarter, sixth and half turns land exactly */
   function per(){return 1000/L.f}
   function range(){L.f=L.B==='z'?64:1;rg.value=24;upd()}
   function upd(){L.t=+rg.value*per()/96;bb.textContent=(L.B==='z'?L.t.toFixed(2):L.t.toFixed(0))+' ns · turns '+degs(L).toFixed(0)+'°';S.set(L)}
   [].forEach.call(ctl.querySelectorAll('select[data-k]'),function(s){s.value=L[s.dataset.k];s.onchange=function(){L[s.dataset.k]=s.value;if(s.dataset.k==='B')range();else S.set(L)}});
   rg.oninput=upd;range();
   ctl.querySelector('.cfblf').onclick=function(){if(S.busy())return;S.set(L);S.fire(200,function(r){var p=pPlus(L);S.say('<b>Done.</b> '+r.U+' of 200 came out '+NAMES[L.m][0]+'. The rule predicts '+Math.round(p*100)+'%: the spin ended '+Math.round(Math.acos(Math.max(-1,Math.min(1,2*p-1)))/D2R)+'° from the +'+AXL[L.m]+' axis, so P = cos²('+(Math.acos(Math.max(-1,Math.min(1,2*p-1)))/D2R/2).toFixed(0)+'°).')})};
   return {}}
  var s=card.shot,box=el('div','cfopts',null,ctl),sel=-1,fired=!!rec.ok,fb=el('div','cfexp',null,ctl),fb2=el('div','cf3dbtns','<button type="button" class="cfbtn pri cffire" disabled>LOCKED · Commit your prediction first</button>',ctl),fbtn=fb2.querySelector('button');S.set(s.cfg);
  el('div','cfpt','YOUR PREDICTION',box);s.o.forEach(function(t,i){var b=el('button','cfopt',t,box);b.type='button';b.onclick=function(){if(fired)return;sel=i;[].forEach.call(box.querySelectorAll('.cfopt'),function(x){x.classList.toggle('sel',x===b)});fbtn.disabled=false;fbtn.textContent='Prepare, wait '+(+(+s.cfg.t).toFixed(2))+' ns, measure 200 spins'}});
  if(fired){fbtn.disabled=false;fbtn.textContent='Run it again';box.querySelectorAll('.cfopt')[s.a].classList.add('good');fb.innerHTML=s.why}
  var inst={manual:function(go){inst._go=go}};
  fbtn.onclick=function(){if(S.busy()||(sel<0&&!fired))return;fbtn.disabled=true;S.set(s.cfg);S.fire(200,function(){fbtn.disabled=false;fbtn.textContent='Run it again';if(fired)return;fired=true;var ok=sel===s.a;if(!ok){rec.w=(rec.w||0)+1;save()}
    [].forEach.call(box.querySelectorAll('.cfopt'),function(x,i){if(i===s.a)x.classList.add('good');else if(i===sel)x.classList.add('meh')});
    fb.innerHTML=(ok?'<b>Your prediction was spot on.</b> ':'<b>Not what you predicted, and that\'s exactly why physicists run experiments.</b> ')+s.why+'<p class="cfsmall">With 200 spins the counts wobble by a few percent each run, like a real scanner\'s signal.</p>';if(inst._go)inst._go(ok?'<b>Prediction confirmed.</b>':'<b>Experiment done.</b> Now you know.')})};
  return inst};
 CF.bloch=bloch;CF.blochP=pPlus;
 var css=document.createElement('style');css.textContent='.cfbl{grid-template-columns:1fr 1fr}.cfbl select{width:100%}@media (max-width:560px){.cfbl{grid-template-columns:1fr}}';document.head.appendChild(css);
})();
