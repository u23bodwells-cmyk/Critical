/* ===== Case files: a live 3D hydrogen atom whose orbital clouds jump down the energy ladder (the Level 4 finale) ===== */
/* design tokens for canvas colours: read once from CSS custom properties */
window.CFP=window.CFP||(function(){var P=null,V={acc:['--acc','#f0a63a'],t1:['--t1','#ecebe8'],t2:['--t2','#a7a9ad'],err:['--err','#ef6a5b'],ok:['--ok','#5fc48a'],s0:['--s0','#0b0c0e']};
 function rd(){P={};var cs=getComputedStyle(document.documentElement);for(var k in V){var v=(cs.getPropertyValue(V[k][0])||'').trim();P[k]=/^#[0-9a-f]{6}$/i.test(v)?v:V[k][1]}}
 function g(k){if(!P)rd();return P[k]}
 function rgb(k){var h=g(k);return parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),16)}
 var o={rgba:function(k,a){return 'rgba('+rgb(k)+','+a+')'}};
 Object.keys(V).forEach(function(k){Object.defineProperty(o,k,{get:function(){return g(k)}})});return o})();
/* Card type 'orbital'. The electron is drawn as a cloud of dots sampled from |ψ_nlm|² = R_nl(r)² |Y_l^m|²
   (n = 1 to 4). Blue and orange dots are opposite signs of ψ; for m ≠ 0 the colour is the phase, which winds
   m times round the z axis. "Let it decay" sends the atom down its ladder: each jump obeys the one-photon
   selection rules Δl = ±1, Δm = 0, ±1 and, in this model, always takes the biggest drop it's allowed. The
   cloud morphs into the new orbital and a photon of λ = 1240 ÷ ΔE flies out to a spectrometer. A 2s electron
   has nowhere to go with one photon, so it waits (metastable). With the magnetic field on, each m shifts by
   m × δ, so lines split (the Zeeman effect). mode:'lab' is free play; otherwise
   card.shot = {cfg:{s:[n,l,m]} or {seq:[[n,l,m],...],B:1}, o:[options], a:right option, why}. */
(function(){
 var N=1400,L4='spdf',RY=13.6,ZEE=5.8e-5;/* ZEE: the Zeeman shift per unit of m, in eV, for the model's 1 T field */
 function EV(n){return -RY/(n*n)}
 function name(s){return s[0]+L4[s[1]]}
 /* hydrogen radial parts (r in Bohr radii), not normalised: only the shape matters for sampling */
 function Rnl(n,l,r){var e=Math.exp(-r/n);
  if(n===1)return e;
  if(n===2)return l===0?(2-r)*e:r*e;
  if(n===3)return l===0?(27-18*r+2*r*r)*e:l===1?r*(6-r)*e:r*r*e;
  return l===0?(192-144*r+24*r*r-r*r*r)*e:l===1?r*(80-20*r+r*r)*e:l===2?r*r*(12-r)*e:r*r*r*e}
 /* angular parts: associated Legendre functions of c = cos θ (s = sin θ) */
 function Plm(l,m,c){var s=Math.sqrt(Math.max(0,1-c*c)),a=Math.abs(m);
  if(l===0)return 1;
  if(l===1)return a===0?c:s;
  if(l===2)return a===0?3*c*c-1:a===1?s*c:s*s;
  return a===0?5*c*c*c-3*c:a===1?s*(5*c*c-1):a===2?s*s*c:s*s*s}
 var CACHE={};
 function hsl(h){var k=function(n){var x=(n+h/30)%12;return 0.5-0.5*Math.max(-1,Math.min(x-3,9-x,1))};return [Math.round(255*(0.2+0.8*k(0))),Math.round(255*(0.2+0.8*k(8))),Math.round(255*(0.2+0.8*k(4)))]}
 /* N points spread like |ψ|²: r from the radial probability r²R², cos θ from |P|², φ evenly */
 function sample(st){var key=st.join(','),n=st[0],l=st[1],m=st[2];if(CACHE[key])return CACHE[key];
  var G=800,rmax=4*n*n+10,cdf=[0],i,t=0;for(i=1;i<=G;i++){var r=i/G*rmax,R=Rnl(n,l,r);t+=r*r*R*R;cdf.push(t)}
  var amax=0;for(i=0;i<=200;i++){var pv=Plm(l,m,-1+i/100);amax=Math.max(amax,pv*pv)}amax*=1.05;
  var seed=n*1000+l*100+(m+5)*7+1,rnd=function(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646},out=[];
  for(var k=0;k<N;k++){var u=rnd()*t,lo=0,hi=G;while(hi-lo>1){var mid=(lo+hi)>>1;if(cdf[mid]<u)lo=mid;else hi=mid}var rr=(lo+(u-cdf[lo])/Math.max(1e-30,cdf[hi]-cdf[lo]))/G*rmax,c,g=0;
   do{c=-1+2*rnd();var q=Plm(l,m,c);g++;if(rnd()*amax<=q*q)break}while(g<400);
   var ph=rnd()*2*Math.PI,s=Math.sqrt(Math.max(0,1-c*c)),val=Rnl(n,l,rr)*Plm(l,m,c),col;
   if(m===0)col=val>=0?[74,163,255]:[255,154,60];else col=hsl(((m*ph+(val<0?Math.PI:0))/(2*Math.PI)*360%360+360)%360);
   out.push([rr*s*Math.cos(ph),rr*s*Math.sin(ph),rr*c,col])}
  return CACHE[key]=out}
 /* the next jump: Δl = ±1, Δm = 0 or ±1, to a lower shell, taking the biggest drop allowed */
 function nextOf(s){var n=s[0],l=s[1],m=s[2],n2,l2;if(l>=1){n2=l;l2=l-1}else if(n>=3){n2=2;l2=1}else return null;return [n2,l2,Math.max(-l2,Math.min(l2,m))]}
 function path(s){var p=[],c=s;for(var g=0;g<5;g++){var x=nextOf(c);if(!x)break;p.push(x);c=x}return p}
 function photonE(a,b,B){return EV(a[0])-EV(b[0])+(B?(a[2]-b[2])*ZEE:0)}
 function fm(m){return (m>0?'+':m<0?'−':'')+Math.abs(m)}
 function wlCol(nm){if(nm<380)return CFP.t2;if(nm>750)return '#ff5a4a';var r=0,g=0,b=0;if(nm<440){r=(440-nm)/60;b=1}else if(nm<490){g=(nm-440)/50;b=1}else if(nm<510){g=1;b=(510-nm)/20}else if(nm<580){r=(nm-510)/70;g=1}else if(nm<645){r=1;g=(645-nm)/65}else r=1;return 'rgb('+Math.round(r*255)+','+Math.round(g*255)+','+Math.round(b*255)+')'}
 function band(nm){return nm<380?' (UV)':nm>750?' (infrared)':''}

 function orbital(box,opt){opt=opt||{};var cv=document.createElement('canvas'),wrap=el('div','cf3d',null,box);wrap.appendChild(cv);var info=el('div','cf3dinfo',null,box),spec=el('div','cfspec','<div class="cfspl">SPECTROMETER · 90 nm (UV) → 2000 nm (infrared), log scale</div><div class="cfsps cforbs"></div><div class="cforbz"></div>',box),sps=spec.querySelector('.cfsps'),zm=spec.querySelector('.cforbz');
  var seq=false,ctx=cv.getContext('2d'),W=0,Hh=420,K=1,yaw=0.7,pitch=0.38,drag=null,anim={stop:false},st=[3,2,0],pts=[],stars=[],ev=[],arrows=[],field=false,meta=0,lastT=0,run=null,spin=true,lines=[];CF._raf(anim);
  function size(){var r=wrap.getBoundingClientRect(),dpr=window.devicePixelRatio||1;W=Math.max(280,r.width);Hh=W<520?400:440;cv.width=W*dpr;cv.height=Hh*dpr;cv.style.height=Hh+'px';ctx.setTransform(dpr,0,0,dpr,0,0);var K0=K;K=Math.min(W,Hh)*0.052;if(pts.length&&K!==K0)load(st,false);stars=[];for(var i=0;i<70;i++)stars.push([Math.random()*W,Math.random()*Hh,Math.random()*1.2+0.2,Math.random()*6.3])}
  function scale(n){return K/Math.pow(n,1.1)}
  /* each dot keeps its own index, so a jump can glide every dot from the old cloud to the new one */
  function load(s,glide){var S=sample(s),k=scale(s[0]);pts=S.map(function(q,i){var o=pts[i],to=[q[0]*k,q[1]*k,q[2]*k];if(glide&&o)return {a:[o.p[0],o.p[1],o.p[2]],b:to,p:[o.p[0],o.p[1],o.p[2]],ca:o.c.slice(),cb:q[3],c:o.c.slice(),cs:o.cs};return {a:to,b:to,p:to.slice(),ca:q[3],cb:q[3],c:q[3].slice(),cs:'rgb('+q[3].join(',')+')'}})}
  function P(p){var x=p[0],y=p[1],z=p[2],sa=Math.sin(yaw),ca=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch),sx=-x*sa+y*ca,dz=x*ca+y*sa,sy=-z*cp+dz*sp,d2=dz*cp+z*sp,f=900/(900-d2);return [W/2+sx*f,Hh/2+22+sy*f,d2,f]}
  function ease(u){return u<0.5?2*u*u:1-Math.pow(-2*u+2,2)/2}
  function glow(x,y,c,r,b){ctx.save();ctx.shadowColor=c;ctx.shadowBlur=b||12;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.restore()}
  function wave(a,b,col,u,ph){var steps=44,dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],Lw=Math.hypot(dx,dy,dz)||1,nx=-dy/Lw,ny=dx/Lw,tail=Math.max(0,u-0.35),head=u;ctx.save();ctx.strokeStyle=col;ctx.lineWidth=2.2;ctx.shadowColor=col;ctx.shadowBlur=10;ctx.beginPath();for(var i=0;i<=steps;i++){var s=tail+(head-tail)*i/steps,w=Math.sin(s*Lw/7-ph*8)*6,p=P([a[0]+dx*s+nx*w,a[1]+dy*s+ny*w,a[2]+dz*s]);if(i)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1])}ctx.stroke();ctx.restore()}
  /* the energy ladder in the corner: columns s p d f, heights in proportion to −13.6/n² */
  function ladder(){var x0=10,y0=10,w=Math.min(140,W*0.36),h=146,lx=function(l){return x0+30+l*(w-36)/4},ly=function(n,m){return y0+12+(EV(n)/EV(1))*(h-34)+(field&&m?-m*2.2:0)};
   ctx.fillStyle=CFP.rgba('s0',.62);ctx.fillRect(x0,y0,w,h);ctx.strokeStyle=CFP.rgba('acc',.25);ctx.strokeRect(x0+0.5,y0+0.5,w-1,h-1);
   ctx.font='10px ui-monospace,monospace';ctx.fillStyle=CFP.t2;for(var l=0;l<4;l++)ctx.fillText(L4[l],lx(l)+4,y0+h-6);
   for(var n=1;n<=4;n++){for(l=0;l<n;l++){var ms=field&&l?[]:[0];if(field&&l)for(var m=-l;m<=l;m++)ms.push(m);ms.forEach(function(m){var y=ly(n,m),on=st[0]===n&&st[1]===l&&(!field||!l||st[2]===m);ctx.strokeStyle=on?CFP.acc:CFP.rgba('acc',.5);ctx.lineWidth=on?2.5:1.2;ctx.beginPath();ctx.moveTo(lx(l),y);ctx.lineTo(lx(l)+(w-36)/4-5,y);ctx.stroke()})}
    ctx.fillStyle=CFP.t2;if(n<4)ctx.fillText(n===1?'n=1':n===2?'n=2':'3,4',x0+5,ly(n,0)+(n===3?-1:4))}
   arrows.forEach(function(a){var p=a[0],q=a[1],x1=lx(p[1])+(w-36)/8-2,y1=ly(p[0],p[2]),x2=lx(q[1])+(w-36)/8-2,y2=ly(q[0],q[2]);ctx.save();ctx.globalAlpha=a[3];ctx.strokeStyle=a[2];ctx.fillStyle=a[2];ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();var an=Math.atan2(y2-y1,x2-x1);ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-6*Math.cos(an-0.45),y2-6*Math.sin(an-0.45));ctx.lineTo(x2-6*Math.cos(an+0.45),y2-6*Math.sin(an+0.45));ctx.closePath();ctx.fill();ctx.restore()});
   var dl=lx(st[1])+(w-36)/8-2,dy=ly(st[0],field?st[2]:0);glow(dl,dy,CFP.acc,3,8)}
  function readout(){var n=st[0],l=st[1],m=st[2],t=[name(st)+'  m = '+fm(m),'E = '+EV(n).toFixed(2).replace('-','−')+' eV','|L| = '+(l?'√'+(l*(l+1))+' ħ':'0')+',  Lz = '+fm(m)+'ħ',l+' angular + '+(n-l-1)+' radial nodes'];ctx.font='11px ui-monospace,monospace';var w=Math.max.apply(null,t.map(function(x){return ctx.measureText(x).width}))+18,x=W-w-10;
   ctx.fillStyle=CFP.rgba('s0',.62);ctx.fillRect(x,10,w,70);ctx.fillStyle=CFP.t1;ctx.font='bold 13px ui-monospace,monospace';ctx.fillText(t[0],x+8,28);ctx.font='11px ui-monospace,monospace';ctx.fillStyle=CFP.t2;ctx.fillText(t[1],x+8,45);ctx.fillText(t[2],x+8,60);ctx.fillStyle=CFP.t2;ctx.fillText(t[3],x+8,74)}
  function frame(ts){if(anim.stop)return;if(!W){requestAnimationFrame(frame);return}var dt=lastT?Math.min(0.05,(ts-lastT)/1000):0.016;lastT=ts;if(spin&&!drag)yaw+=dt*0.22;
   ctx.clearRect(0,0,W,Hh);var g=ctx.createRadialGradient(W/2,Hh/2,10,W/2,Hh/2,Math.max(W,Hh)/1.2);g.addColorStop(0,CFP.rgba('acc',.25));g.addColorStop(1,CFP.rgba('s0',0));ctx.fillStyle=g;ctx.fillRect(0,0,W,Hh);
   stars.forEach(function(s){ctx.fillStyle=CFP.rgba('t2',(0.2+0.2*Math.sin(ts/900+s[3])));ctx.fillRect(s[0],s[1],s[2],s[2])});
   var t=ts/1000,zl=K*7.5,a0=P([0,0,-zl]),a1=P([0,0,zl]);ctx.save();ctx.strokeStyle=CFP.rgba('t1',.28);ctx.setLineDash([4,6]);ctx.beginPath();ctx.moveTo(a0[0],a0[1]);ctx.lineTo(a1[0],a1[1]);ctx.stroke();ctx.restore();ctx.fillStyle=CFP.rgba('t1',.7);ctx.font='12px ui-monospace,monospace';ctx.fillText('z',a1[0]+6,a1[1]);
   if(field){var b0=P([0,K*9,-zl*0.8]),b1=P([0,K*9,zl*0.8]);ctx.save();ctx.strokeStyle=CFP.t1;ctx.fillStyle=CFP.t1;ctx.lineWidth=3;ctx.shadowColor=CFP.t1;ctx.shadowBlur=10;ctx.beginPath();ctx.moveTo(b0[0],b0[1]);ctx.lineTo(b1[0],b1[1]);ctx.stroke();var an=Math.atan2(b1[1]-b0[1],b1[0]-b0[0]);ctx.beginPath();ctx.moveTo(b1[0]+8*Math.cos(an),b1[1]+8*Math.sin(an));ctx.lineTo(b1[0]-7*Math.sin(an),b1[1]+7*Math.cos(an));ctx.lineTo(b1[0]+7*Math.sin(an),b1[1]-7*Math.cos(an));ctx.closePath();ctx.fill();ctx.restore();ctx.fillStyle=CFP.t1;ctx.font='bold 12px ui-monospace,monospace';ctx.fillText('B',b1[0]+10,b1[1]+4)}
   /* the cloud */
   var mo=null;ev.forEach(function(e){if(e.k==='morph')mo=e});var u=mo?ease(Math.min(1,(t-mo.t0)/mo.dur)):1,jit=meta?Math.sin(t*40)*1.4*meta:0;
   ctx.save();ctx.globalCompositeOperation='lighter';
   for(var i=0;i<pts.length;i++){var q=pts[i];if(mo){q.p[0]=q.a[0]+(q.b[0]-q.a[0])*u;q.p[1]=q.a[1]+(q.b[1]-q.a[1])*u;q.p[2]=q.a[2]+(q.b[2]-q.a[2])*u;if(i%3===0||u>=1){for(var k=0;k<3;k++)q.c[k]=Math.round(q.ca[k]+(q.cb[k]-q.ca[k])*u);q.cs='rgb('+q.c.join(',')+')'}}
    var s=P(q.p),d=Math.max(0,Math.min(1,0.5+s[2]/(K*30)));ctx.globalAlpha=0.28+0.5*d;ctx.fillStyle=q.cs;var sz=(1.3+1.3*d)*s[3];ctx.fillRect(s[0]-sz/2+jit,s[1]-sz/2,sz,sz)}
   ctx.restore();var c0=P([0,0,0]);glow(c0[0],c0[1],CFP.t1,3.2,14);
   /* photons and flashes */
   ev=ev.filter(function(e){var uu=(t-e.t0)/e.dur;if(uu>=1){if(e.done&&!e.fired){e.fired=1;e.done()}return false}
    if(e.k==='photon'){wave([0,0,0],e.dir,e.col,uu,t);var lp=P([e.dir[0]*Math.min(1,uu+0.05),e.dir[1]*Math.min(1,uu+0.05),e.dir[2]*Math.min(1,uu+0.05)]);ctx.fillStyle=e.col;ctx.font='bold 12px ui-monospace,monospace';var lxp=Math.min(W-150,Math.max(6,lp[0]+8));ctx.fillText(e.label,lxp,Math.max(lxp<Math.min(150,W*0.36)+14?172:96,Math.min(Hh-8,lp[1]-10)))}
    if(e.k==='flash'){ctx.strokeStyle=CFP.rgba('acc',(1-uu));ctx.lineWidth=2;ctx.beginPath();ctx.arc(c0[0],c0[1],10+uu*K*8,0,7);ctx.stroke()}
    return true});
   if(meta){ctx.fillStyle=CFP.rgba('acc',.95);ctx.font='bold 13px ui-monospace,monospace';var mt='META · metastable: no one-photon way down';ctx.fillText(mt,Math.max(8,W/2-ctx.measureText(mt).width/2),Hh-14)}
   arrows.forEach(function(a){a[3]=Math.max(0.25,a[3]-dt*0.05)});ladder();readout();
   requestAnimationFrame(frame)}
  function now(){return performance.now()/1000}
  function push(e){e.t0=now();ev.push(e);return e}
  function later(ms,f){setTimeout(function(){if(!anim.stop)f()},ms)}
  function say(h){info.innerHTML=h}
  function linesOut(){sps.innerHTML='';lines.forEach(function(L){var x=Math.max(0,Math.min(1,Math.log(L.nm/90)/Math.log(2000/90))),s=document.createElement('i');s.style.left=(x*100)+'%';s.style.background=wlCol(L.nm);s.style.color=wlCol(L.nm);s.title=L.nm.toFixed(1)+' nm';s.innerHTML='<b>'+Math.round(L.nm)+'</b>';sps.appendChild(s)});
   var zs=lines.filter(function(L){return L.dm!=null});zm.innerHTML=zs.length?'<div class="cfspl">ZOOMED IN ON '+Math.round(zs[0].nm)+' nm (with the field on) · each m gives its own photon</div><div class="cforbzz">'+zs.map(function(L){return '<i style="left:'+(50+L.dm*28)+'%;background:'+wlCol(L.nm)+';color:'+wlCol(L.nm)+'"><b>Δm '+(L.dm>0?'+':L.dm<0?'−':'')+Math.abs(L.dm)+'</b></i>'}).join('')+'</div>':''}
  function jump(to,done){var from=st,E=photonE(from,to,field),nm=1240/E,col=wlCol(nm),th=Math.random()*6.283,dir=[Math.cos(th)*K*14,Math.sin(th)*K*14,(Math.random()-0.5)*K*8];
   st=to;load(to,true);push({k:'morph',dur:1.1});push({k:'flash',dur:0.6});push({k:'photon',dir:dir,col:col,dur:1.6,label:nm.toFixed(1)+' nm'+band(nm)});arrows.push([from,to,col,1]);if(arrows.length>4)arrows.shift();
   lines.push({nm:nm,dm:field?from[2]-to[2]:null});linesOut();
   say('<b>Jump '+name(from)+' → '+name(to)+'</b> (Δl = '+(to[1]-from[1]>0?'+1':'−1')+(field?', Δm = '+fm(from[2]-to[2]):'')+'): ΔE = '+E.toFixed(2)+' eV'+(field&&from[2]!==to[2]?' (shifted by '+fm(from[2]-to[2])+' × 5.8 × 10⁻⁵ eV by the field)':'')+', so λ = 1240 ÷ '+E.toFixed(2)+' = <b>'+nm.toFixed(1)+' nm</b>'+band(nm)+'.');
   later(1700,done)}
  /* the whole cascade from the current state, then report what came out */
  function decay(done){var made=[];run={};meta=0;
   (function step(){if(anim.stop)return;var nx=nextOf(st);
    if(!nx){if(st[0]===2&&st[1]===0){meta=1;say('<b>2s is stuck.</b> The only lower level is 1s, and 2s → 1s has Δl = 0: no single photon is allowed. It waits (about 0.12 s, an age for an atom), then gives out two photons together.');later(2200,function(){meta=0;run=null;if(done)done({lines:made,meta:true})});return}
     say('<b>Ground state, 1s.</b> '+(made.length?'Photons given out: '+made.map(function(v){return v.toFixed(1)+' nm'}).join(', then ')+'.':'Nothing lower to fall to.'));run=null;if(done)done({lines:made});return}
    later(made.length?300:700,function(){jump(nx,function(){made.push(lines[lines.length-1].nm);step()})})})()}
  function setState(s,glide){st=s.slice();load(st,glide);if(glide)push({k:'morph',dur:0.8});meta=0}
  cv.addEventListener('pointerdown',function(e){drag=[e.clientX,e.clientY,yaw,pitch];try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  cv.addEventListener('pointermove',function(e){if(!drag)return;yaw=drag[2]-(e.clientX-drag[0])*0.01;pitch=Math.max(-1.2,Math.min(1.3,drag[3]+(e.clientY-drag[1])*0.01))});
  function up(){drag=null}cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.style.touchAction='none';
  setTimeout(function(){size();load(st,false);requestAnimationFrame(frame)},0);try{new ResizeObserver(size).observe(wrap)}catch(e){}
  say('<b>Drag to rotate.</b> Each dot is a place the electron could be found: a cloud of |ψ|². Blue and orange are opposite signs of ψ; for m ≠ 0 the colour shows the phase, which winds m times round the z axis. Clouds for higher n are drawn smaller so they fit: the real ones grow as n².');
  return {set:function(s,glide){if(run)return;setState(s,glide);arrows=[]},field:function(v){if(run)return;field=!!v},clear:function(){if(run)return;lines=[];arrows=[];linesOut()},
   decay:function(done){if(run)return;decay(done)},
   fire:function(cfg,done){if(run||seq)return;var list=cfg.seq||[cfg.s],all=[],k=0;seq=true;field=!!cfg.B;lines=[];arrows=[];linesOut();
    (function one(){if(anim.stop)return;if(k>=list.length){seq=false;if(done)done({lines:all});return}var s=list[k++];setState(s,k>1);
     if(list.length>1)say('<b>Atom '+k+' of '+list.length+':</b> starts in '+name(s)+' with m = '+fm(s[2])+'.');later(list.length>1?900:500,function(){decay(function(r){all=all.concat(r.lines);if(r.meta)all.meta=true;later(list.length>1?500:0,one)})})})()},
   busy:function(){return !!run||seq},say:say,state:function(){return st.slice()},spin:function(v){spin=v}}}

 CF.K.orbital=function(card,B,rec){el('div','cfprompt',card.p,B);var A=orbital(B),ctl=el('div','cf3dctl',null,B);
  if(card.mode==='lab'){var S=[3,2,0],on=false;
   ctl.innerHTML='<div class="cfsgrow cforbl"><label class="cfsl"><span>n</span><select data-k="0"></select></label><label class="cfsl"><span>l</span><select data-k="1"></select></label><label class="cfsl"><span>m</span><select data-k="2"></select></label></div><div class="cf3dbtns"><button type="button" class="cfbtn pri cforbd">Let it decay</button><button type="button" class="cfbtn cforbf">B-FIELD · Magnetic field: off</button><button type="button" class="cfbtn cforbc">Clear the spectrum</button></div>';
   var sel=[].slice.call(ctl.querySelectorAll('select'));
   function opts(){var n=S[0],l=S[1];sel[0].innerHTML=[1,2,3,4].map(function(v){return '<option value="'+v+'">'+v+'</option>'}).join('');sel[1].innerHTML=[0,1,2,3].filter(function(v){return v<n}).map(function(v){return '<option value="'+v+'">'+v+' ('+L4[v]+')</option>'}).join('');
    var ms=[];for(var m=-l;m<=l;m++)ms.push(m);sel[2].innerHTML=ms.map(function(v){return '<option value="'+v+'">'+(v>0?'+':v<0?'−':'')+Math.abs(v)+'</option>'}).join('');sel.forEach(function(s,i){s.value=S[i]})}
   sel.forEach(function(s,i){s.onchange=function(){if(A.busy()){opts();return}S[i]=+s.value;if(S[1]>S[0]-1)S[1]=S[0]-1;if(Math.abs(S[2])>S[1])S[2]=0;opts();A.set(S,true);A.say('<b>'+name(S)+(S[1]?', m = '+fm(S[2]):'')+'</b>: '+(S[0]-1)+' node'+(S[0]===2?'':'s')+' in total, '+S[1]+' angular and '+(S[0]-S[1]-1)+' radial. E = '+EV(S[0]).toFixed(2).replace('-','−')+' eV. Press <b>Let it decay</b> to see which way down it is allowed to go.')}});opts();
   ctl.querySelector('.cforbd').onclick=function(){if(A.busy())return;A.set(S,false);A.decay(function(){})};
   ctl.querySelector('.cforbf').onclick=function(){if(A.busy())return;on=!on;A.field(on);this.textContent='🧲 Magnetic field: '+(on?'on':'off');A.say(on?'<b>Field on, along z.</b> Each level with l ≥ 1 splits into 2l + 1 levels, one for each m (drawn hugely exaggerated in the ladder). Now pick a p state with m = −1, 0 or +1 and let it decay: the photons differ slightly.':'<b>Field off.</b> All the m levels of a shell share one energy again.')};
   ctl.querySelector('.cforbc').onclick=function(){A.clear()};
   return {}}
  /* predict, then let it decay */
  var s=card.shot,box=el('div','cfopts',null,ctl),sel2=-1,fired=!!rec.ok,fb=el('div','cfexp',null,ctl),fb2=el('div','cf3dbtns','<button type="button" class="cfbtn pri cffire" disabled>LOCKED · Commit your prediction first</button>',ctl),fbtn=fb2.querySelector('button');
  var first=s.cfg.seq?s.cfg.seq[0]:s.cfg.s;setTimeout(function(){A.field(!!s.cfg.B);A.set(first,false)},0);
  el('div','cfpt','YOUR PREDICTION',box);s.o.forEach(function(t,i){var b=el('button','cfopt',t,box);b.type='button';b.onclick=function(){if(fired)return;sel2=i;[].forEach.call(box.querySelectorAll('.cfopt'),function(x){x.classList.toggle('sel',x===b)});fbtn.disabled=false;fbtn.textContent='Let it decay'}});
  if(fired){fbtn.disabled=false;fbtn.textContent='Run it again';box.querySelectorAll('.cfopt')[s.a].classList.add('good');fb.innerHTML=s.why}
  var inst={manual:function(go){inst._go=go}};
  fbtn.onclick=function(){if(A.busy()||(sel2<0&&!fired))return;fbtn.disabled=true;A.fire(s.cfg,function(){fbtn.disabled=false;fbtn.textContent='Run it again';if(fired)return;fired=true;var ok=sel2===s.a;if(!ok){rec.w=(rec.w||0)+1;save()}
    [].forEach.call(box.querySelectorAll('.cfopt'),function(x,i){if(i===s.a)x.classList.add('good');else if(i===sel2)x.classList.add('meh')});
    fb.innerHTML=(ok?'<b>Your prediction was spot on.</b> ':'<b>Not what you predicted, and that\'s exactly why physicists run experiments.</b> ')+s.why;if(inst._go)inst._go(ok?'<b>Prediction confirmed.</b>':'<b>Experiment done.</b> Now you know.')})};
  return inst};
 /* the briefing's sneak peek: excited atoms cascading down, one after another */
 CF.K.orbital.demo=function(box,c,alive){var A=orbital(box),runs=[[3,2,0],[4,3,1],[3,1,0],[2,0,0],[4,2,-1]],k=0;
  (function go(){if(!alive())return;var r=runs[k%runs.length];k++;A.set(r,k>1);A.clear();A.say('<b>Demo run '+k+':</b> an electron starts in '+name(r)+' (n = '+r[0]+', l = '+r[1]+', m = '+r[2]+'). Which way down is it allowed to go, and what colours come out? On Day '+c.days.length+' you\'ll work it out first.');
   setTimeout(function(){if(!alive())return;A.decay(function(){setTimeout(go,2200)})},1400)})()};
 CF.orbital=orbital;CF.orbitalPath=path;CF.orbitalPhoton=function(a,b){return 1240/photonE(a,b,false)};
 var css=document.createElement('style');css.textContent='.cforbl{grid-template-columns:1fr 1fr 1fr}.cforbl select{width:100%}.cforbs{background:linear-gradient(90deg,#1a0a2e 0%,#22093e 46%,#3a0a6a 46.6%,#1f2a8a 51.5%,#0a6a6a 55%,#2a6a10 58%,#6a5a00 60.5%,#6a2000 64%,#3a0000 68.4%,#200808 69%,#200808 100%)}.cforbs i b{white-space:nowrap}.cforbz:empty{display:none}.cforbz{margin-top:22px}.cforbzz{position:relative;height:34px;border-radius:8px;background:var(--s0,#0b0c0e);border:1px solid var(--hl2,rgba(255,255,255,.12))}.cforbzz i{position:absolute;top:0;bottom:0;width:3px;margin-left:-1px;box-shadow:0 0 10px currentColor}.cforbzz i b{position:absolute;top:100%;left:50%;transform:translateX(-50%);font:10px ui-monospace,monospace;color:var(--t2,#a7a9ad);margin-top:2px;white-space:nowrap}';document.head.appendChild(css);
})();
