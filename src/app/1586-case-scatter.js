/* ===== Case files: a 3D wave packet hitting a step or a barrier, drawn as a landscape of |ψ(x, t)|² (the Level 6 finale) ===== */
/* design tokens for canvas colours: read once from CSS custom properties */
window.CFP=window.CFP||(function(){var P=null,V={acc:['--acc','#f0a63a'],t1:['--t1','#ecebe8'],t2:['--t2','#a7a9ad'],err:['--err','#ef6a5b'],ok:['--ok','#5fc48a'],s0:['--s0','#0b0c0e']};
 function rd(){P={};var cs=getComputedStyle(document.documentElement);for(var k in V){var v=(cs.getPropertyValue(V[k][0])||'').trim();P[k]=/^#[0-9a-f]{6}$/i.test(v)?v:V[k][1]}}
 function g(k){if(!P)rd();return P[k]}
 function rgb(k){var h=g(k);return parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),16)}
 var o={rgba:function(k,a){return 'rgba('+rgb(k)+','+a+')'}};
 Object.keys(V).forEach(function(k){Object.defineProperty(o,k,{get:function(){return g(k)}})});return o})();
/* Card type 'scatter'. An electron wave packet (a Gaussian of width σ) is fired at a step, a cliff, a barrier
   or a well. It is built exactly the way Level 6 teaches: a Fourier sum of plane waves of momentum ħk, each
   one an exact stationary scattering state of the potential (ψ and ψ′ matched at every edge), each turning its
   phase as e^(−iEt/ħ). So Ψ(x, t) = Σ φ(k) ψₖ(x) e^(−iEₖt/ħ), worked out once per set-up and drawn as a surface:
   position across, time running towards you, height |Ψ|². Then N electrons are detected: each lands where
   the final |Ψ|² says, so the split between left (reflected) and right (transmitted) follows R and T.
   Units: eV, nm and fs, with ħ²/2mₑ = 0.0381 eV nm², ħ = 0.658 eV fs and ħ/mₑ = 0.1158 nm²/fs.
   mode:'lab' is free play; otherwise card.shot = {cfg:{type,E,V0,a,sig}, n, o:[options], a:right option, why}. */
(function(){
 var C=0.0381,HB=0.6582,VM=0.1158,XL=12,NX=360,NK=80,NT=56,X0=-6.5,XW=1.25,ZW=0.8;
 function regions(cfg){var a=cfg.a||0.2;if(cfg.type==='step')return {b:[0],V:[0,cfg.V0]};if(cfg.type==='well')return {b:[0,a],V:[0,-Math.abs(cfg.V0),0]};return {b:[0,a],V:[0,cfg.V0,0]}}
 /* one stationary scattering state: e^(ikx) + r e^(−ikx) on the left, t e^(ik′x) on the right, matched at each edge */
 function solve(E,b,V){var N=V.length,kr=[],ki=[],A=[],B=[],j;
  for(j=0;j<N;j++){var q=(E-V[j])/C;if(Math.abs(q)<1e-9)q=1e-9;if(q>0){kr.push(Math.sqrt(q));ki.push(0)}else{kr.push(0);ki.push(Math.sqrt(-q))}}
  A[N-1]=[1,0];B[N-1]=[0,0];
  for(j=N-2;j>=0;j--){var x=b[j],pr=kr[j+1],pi=ki[j+1],e1=cexp(-pi*x,pr*x),e2=cexp(pi*x,-pr*x),a1=cm(A[j+1],e1),b1=cm(B[j+1],e2),ps=[a1[0]+b1[0],a1[1]+b1[1]],df=[a1[0]-b1[0],a1[1]-b1[1]],dp=cm([-pi,pr],df),qq=cd(dp,[-ki[j],kr[j]]);
   A[j]=cd([(ps[0]+qq[0])/2,(ps[1]+qq[1])/2],cexp(-ki[j]*x,kr[j]*x));B[j]=cd([(ps[0]-qq[0])/2,(ps[1]-qq[1])/2],cexp(ki[j]*x,-kr[j]*x))}
  var a0=A[0];for(j=0;j<N;j++){A[j]=cd(A[j],a0);B[j]=cd(B[j],a0)}
  var t=A[N-1],T=kr[N-1]<1e-12?0:kr[N-1]/kr[0]*(t[0]*t[0]+t[1]*t[1]);return {A:A,B:B,kr:kr,ki:ki,T:Math.max(0,Math.min(1,T))}}
 function cm(a,b){return [a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]]}
 function cd(a,b){var d=b[0]*b[0]+b[1]*b[1];return [(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d]}
 function cexp(re,im){var e=Math.exp(re);return [e*Math.cos(im),e*Math.sin(im)]}
 /* the plane-wave answer at the packet's centre energy: what the Level 6 formulas give */
 function Tplane(cfg){var r=regions(cfg);return solve(cfg.E,r.b,r.V).T}
 var CACHE={};
 function build(cfg){var key=[cfg.type,cfg.E,cfg.V0,cfg.a,cfg.sig].join('|');if(CACHE[key])return CACHE[key];
  var r=regions(cfg),sig=cfg.sig||1.5,k0=Math.sqrt(cfg.E/C),dk=1/(2*sig),k1=Math.max(0.2,k0-4.5*dk),k2=k0+4.5*dk,xs=new Float32Array(NX),PR=new Float32Array(NK*NX),PI=new Float32Array(NK*NX),WR=new Float64Array(NK),WI=new Float64Array(NK),EK=new Float64Array(NK),avg=0,wt=0,i,q;
  for(i=0;i<NX;i++)xs[i]=-XL+2*XL*i/(NX-1);
  for(q=0;q<NK;q++){var k=k1+(k2-k1)*q/(NK-1),E=C*k*k,s=solve(E,r.b,r.V),g=Math.exp(-(k-k0)*(k-k0)*sig*sig);EK[q]=E;WR[q]=g*Math.cos(-k*X0);WI[q]=g*Math.sin(-k*X0);avg+=g*g*s.T;wt+=g*g;
   for(i=0;i<NX;i++){var x=xs[i],j=0;while(j<r.b.length&&x>=r.b[j])j++;var e1=cexp(-s.ki[j]*x,s.kr[j]*x),e2=cexp(s.ki[j]*x,-s.kr[j]*x),A=s.A[j],B=s.B[j];PR[q*NX+i]=A[0]*e1[0]-A[1]*e1[1]+B[0]*e2[0]-B[1]*e2[1];PI[q*NX+i]=A[0]*e1[1]+A[1]*e1[0]+B[0]*e2[1]+B[1]*e2[0]}}
  var Vr=r.V[r.V.length-1],v1=VM*k0,tEnd=13/v1;if(cfg.E>Vr){var v2=VM*Math.sqrt((cfg.E-Vr)/C);tEnd=Math.min(tEnd,-X0/v1+6.5/v2)}
  var M={cfg:cfg,r:r,xs:xs,avg:avg/wt,pw:Tplane(cfg),tEnd:tEnd,peak:1,dens:null};
  var Re=new Float64Array(NX),Im=new Float64Array(NX);
  M.at=function(t,out){out=out||new Float32Array(NX);Re.fill(0);Im.fill(0);for(var q=0;q<NK;q++){var ph=-EK[q]*t/HB,c=Math.cos(ph),sn=Math.sin(ph),wr=WR[q]*c-WI[q]*sn,wi=WR[q]*sn+WI[q]*c,o=q*NX;for(var i=0;i<NX;i++){var pr=PR[o+i],pi=PI[o+i];Re[i]+=wr*pr-wi*pi;Im[i]+=wr*pi+wi*pr}}for(var i2=0;i2<NX;i2++)out[i2]=(Re[i2]*Re[i2]+Im[i2]*Im[i2])/M.peak;return out};
  var d0=M.at(0),mx=0;for(i=0;i<NX;i++)mx=Math.max(mx,d0[i]);M.peak=mx||1;
  M.ts=[];M.dens=[];for(var n=0;n<NT;n++){var tt=tEnd*n/(NT-1);M.ts.push(tt);M.dens.push(M.at(tt))}
  /* where the final electrons can land: the cumulative |Ψ|² at the end */
  var fin=M.dens[NT-1],cdf=new Float64Array(NX),s2=0;for(i=0;i<NX;i++){s2+=fin[i];cdf[i]=s2}M.cdf=cdf;M.tot=s2;
  var xl=r.b[0],xr=r.b[r.b.length-1];M.iL=0;M.iR=NX-1;for(i=0;i<NX;i++){if(xs[i]<=xl)M.iL=i;if(xs[i]>=xr&&M.iR===NX-1&&i>0)M.iR=i}
  var ks=Object.keys(CACHE);if(ks.length>8)delete CACHE[ks[0]];CACHE[key]=M;return M}

 function scatter(box,opt){opt=opt||{};var cv=document.createElement('canvas'),wrap=el('div','cf3d',null,box);wrap.appendChild(cv);var info=el('div','cf3dinfo',null,box),cnt=el('div','cfsgc',null,box);
  var ctx=cv.getContext('2d'),W=0,Hh=400,S=100,CX=200,CY=200,yaw=-0.42,pitch=0.62,drag=null,anim={stop:false},M=null,cfg={type:'barrier',E:4,V0:6,a:0.1,sig:1.5},shown=0,tNow=0,front=null,dots=[],hits=[],run=null,stars=[],res=null,dirty=true,full=false;CF._raf(anim);
  function size(){var r=wrap.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);W=Math.max(280,r.width);Hh=W<520?Math.round(Math.min(340,Math.max(270,W*0.9))):410;cv.width=Math.round(W*dpr);cv.height=Math.round(Hh*dpr);cv.style.height=Hh+'px';ctx.setTransform(dpr,0,0,dpr,0,0);fitView();stars=[];for(var i=0;i<60;i++)stars.push([Math.random()*W,Math.random()*Hh,Math.random()*1.1+0.2,Math.random()*6.3]);dirty=true}
  /* world: X across (position), Y up (|ψ|²), Z towards you (time) → screen */
  function P(X,Y,Z){var cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),x1=X*cy-Z*sy,z1=X*sy+Z*cy,up=Y*cp-z1*sp,dep=-Y*sp-z1*cp,f=3.4/(3.4+dep);return [CX+x1*S*f,CY-up*S*f,dep,f]}
  /* scale and centre the scene so the whole box, the detectors and their labels fit, however it's turned */
  function fitView(){S=1;CX=0;CY=0;var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;[-XW,XW].forEach(function(X){[-0.06,0.55].forEach(function(Y){[-ZW-0.12,ZW].forEach(function(Z){var q=P(X,Y,Z);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])})})});
   var mx=W<520?30:48;S=Math.min((W-2*mx)/(x1-x0),(Hh-64)/(y1-y0));CX=W/2-S*(x0+x1)/2;CY=40+(Hh-64)/2-S*(y0+y1)/2}
  function WX(x){return x/XL*XW}
  function WZ(j){return -ZW+2*ZW*j/(NT-1)}
  function H(d){return 0.34*Math.min(d,3.2)}
  function hV(){var e=cfg.E,v=cfg.type==='well'?-Math.abs(cfg.V0):cfg.V0,h=0.34*v/e;return Math.max(-0.5,Math.min(0.95,h))}
  function label(X,Y,Z,t,col,font,al){var q=P(X,Y,Z);ctx.fillStyle=col;ctx.font=font||'11px ui-monospace,monospace';ctx.textAlign=al||'center';ctx.fillText(t,q[0],q[1]);ctx.textAlign='left'}
  function quad(a,b,c2,d,fill,stroke){var p=[a,b,c2,d].map(function(v){return P(v[0],v[1],v[2])});ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);for(var i=1;i<4;i++)ctx.lineTo(p[i][0],p[i][1]);ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
  function edgeX(){return M?M.r.b:[0]}
  function slice(d,Z,alpha,bright){var xs=M.xs,i,p0=P(WX(xs[0]),0,Z),pts=[];for(i=0;i<NX;i++)pts.push(P(WX(xs[i]),H(d[i]),Z));var pn=P(WX(xs[NX-1]),0,Z);
   ctx.beginPath();ctx.moveTo(p0[0],p0[1]);for(i=0;i<NX;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.lineTo(pn[0],pn[1]);ctx.closePath();ctx.fillStyle=bright?CFP.rgba('s0',.82):CFP.rgba('s0',.86);ctx.fill();
   var bx=edgeX(),fr=(bx[0]+XL)/(2*XL),fr2=(bx[bx.length-1]+XL)/(2*XL),gr=ctx.createLinearGradient(p0[0],p0[1],pn[0],pn[1]);gr.addColorStop(0,CFP.rgba('t1',alpha));gr.addColorStop(Math.max(0,Math.min(1,fr)),CFP.rgba('t1',alpha));gr.addColorStop(Math.max(0,Math.min(1,fr2)),CFP.rgba('acc',alpha));gr.addColorStop(1,CFP.rgba('acc',alpha));
   ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(i=1;i<NX;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.strokeStyle=gr;ctx.lineWidth=bright?2.4:1.1;if(bright){ctx.save();ctx.shadowColor=CFP.acc;ctx.shadowBlur=10;ctx.stroke();ctx.restore()}else ctx.stroke()}
  function wall(){var b=edgeX(),h=hV(),x0=WX(b[0]),x1=b.length>1?WX(b[1]):XW,y0=Math.min(0,h),y1=Math.max(0,h),warm=cfg.type==='well'||h<0?CFP.rgba('t2','@').slice(0,-2):CFP.rgba('acc','@').slice(0,-2);
   if(cfg.type==='barrier'&&x1-x0<0.012)x1=x0+0.012;
   quad([x0,y1,-ZW],[x1,y1,-ZW],[x1,y1,ZW],[x0,y1,ZW],warm+'.16)',warm+'.6)');quad([x0,y0,ZW],[x1,y0,ZW],[x1,y1,ZW],[x0,y1,ZW],warm+'.13)',warm+'.55)');quad([x0,y0,-ZW],[x0,y1,-ZW],[x0,y1,ZW],[x0,y0,ZW],warm+'.10)',warm+'.5)');
   if(b.length>1||cfg.type==='step')quad([x1,y0,-ZW],[x1,y1,-ZW],[x1,y1,ZW],[x1,y0,ZW],warm+'.08)',warm+'.4)');
   /* the packet's energy, as a dashed line on the wall */
   var e0=P(x0-0.1,0.34,ZW),e1=P(Math.min(XW,x1+0.1),0.34,ZW);ctx.save();ctx.setLineDash([5,4]);ctx.strokeStyle=CFP.rgba('err',.9);ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(e0[0],e0[1]);ctx.lineTo(e1[0],e1[1]);ctx.stroke();ctx.restore();
   label(x0-0.12,0.34,ZW,'E = '+fx(cfg.E)+' eV',CFP.err,'bold 11px ui-monospace,monospace','right');
   var vl=cfg.type==='well'?'well '+fx(Math.abs(cfg.V0))+' eV deep':cfg.V0<0?'drop of '+fx(-cfg.V0)+' eV':'V₀ = '+fx(cfg.V0)+' eV';label((x0+Math.min(x1,x0+0.5))/2,y1+0.07,-ZW,vl+(b.length>1?' · '+fx(cfg.a||0.2)+' nm':''),CFP.t1,'bold 11px ui-monospace,monospace')}
  function fx(v){return (+(+v).toFixed(2)).toString()}
  function floor(){var i;ctx.lineWidth=1;for(i=-10;i<=10;i+=5){var a=P(WX(i),0,-ZW),b=P(WX(i),0,ZW);ctx.strokeStyle=CFP.rgba('acc',(i===0?0.22:0.1));ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
   for(i=0;i<=4;i++){var z=-ZW+2*ZW*i/4,c=P(-XW,0,z),d=P(XW,0,z);ctx.strokeStyle=CFP.rgba('acc',.1);ctx.beginPath();ctx.moveTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.stroke()}
   for(i=-10;i<=10;i+=5)label(WX(i),-0.05,-ZW-0.1,i+(i===10?' nm':''),CFP.rgba('t2',.7));
   label(-XW-0.08,0,-ZW,'t = 0',CFP.rgba('t2',.75),'11px ui-monospace,monospace','right');if(M)label(-XW-0.08,0,ZW,(M.tEnd).toFixed(0)+' fs',CFP.rgba('t2',.75),'11px ui-monospace,monospace','right');
   /* the two detectors */
   quad([-XW,0,-ZW],[-XW,0.42,-ZW],[-XW,0.42,ZW],[-XW,0,ZW],CFP.rgba('err',.08),CFP.rgba('err',.55));quad([XW,0,-ZW],[XW,0.42,-ZW],[XW,0.42,ZW],[XW,0,ZW],CFP.rgba('acc',.08),CFP.rgba('acc',.55));
   label(-XW+0.05,0.5,ZW,'← reflected',CFP.err,'bold 11px ui-monospace,monospace','left');label(XW,0.5,0,'transmitted →',CFP.acc,'bold 11px ui-monospace,monospace','right')}
  function frame(ts){if(anim.stop)return;requestAnimationFrame(frame);if(!W||!M)return;if(!dirty&&!run&&!dots.length)return;dirty=false;
   ctx.clearRect(0,0,W,Hh);var g=ctx.createRadialGradient(W/2,Hh/2,10,W/2,Hh/2,Math.max(W,Hh)/1.2);g.addColorStop(0,CFP.rgba('acc',.22));g.addColorStop(1,CFP.rgba('s0',0));ctx.fillStyle=g;ctx.fillRect(0,0,W,Hh);
   stars.forEach(function(s){ctx.fillStyle=CFP.rgba('t2',.28);ctx.fillRect(s[0],s[1],s[2],s[2])});
   floor();
   /* slices from the back to the front */
   var lastJ=full?NT-1:Math.min(NT-1,shown),zf=run&&run.ph==='ev'&&front?-ZW+2*ZW*Math.min(1,tNow/M.tEnd):null,items=[],j;
   for(j=0;j<=lastJ;j++)if(zf==null||WZ(j)<=zf+1e-9)items.push([WZ(j),j]);if(zf!=null)items.push([zf,-1]);
   /* painter's order: the far end first (which end is far depends on how you've turned it) */
   var fwd=Math.cos(yaw)>0;items.sort(function(a,b){return fwd?a[0]-b[0]:b[0]-a[0]});
   items.forEach(function(it){if(it[1]<0)slice(front,it[0],1,true);else slice(M.dens[it[1]],it[0],(0.25+0.6*it[1]/(NT-1)).toFixed(2),!run&&it[1]===lastJ)});
   wall();
   hits.forEach(function(h){var q=P(h[0],h[1],h[2]);ctx.fillStyle=h[3]?CFP.rgba('acc',.9):CFP.rgba('err',.9);ctx.fillRect(q[0]-1.3,q[1]-1.3,2.6,2.6)});
   dots.forEach(function(d){var u=Math.min(1,d.u),e=u<0.5?2*u*u:1-Math.pow(-2*u+2,2)/2,X=d.x+(d.tx-d.x)*e,Y=0.05+0.25*Math.sin(Math.PI*u),q=P(X,Y,d.z);ctx.save();ctx.shadowColor=d.t?CFP.acc:CFP.err;ctx.shadowBlur=8;ctx.fillStyle=d.t?CFP.acc:CFP.err;ctx.beginPath();ctx.arc(q[0],q[1],2.3,0,7);ctx.fill();ctx.restore()});
   ctx.fillStyle=CFP.rgba('s0',.66);ctx.fillRect(10,10,190,42);ctx.fillStyle=CFP.t1;ctx.font='bold 13px ui-monospace,monospace';ctx.fillText('t = '+(run&&run.ph==='ev'?tNow:shown>0||full?M.tEnd:0).toFixed(1)+' fs',18,28);ctx.fillStyle=CFP.t2;ctx.font='12px ui-monospace,monospace';ctx.fillText('packet σ = '+fx(cfg.sig||1.5)+' nm · '+fx(cfg.E)+' eV',18,45)}
  function tally(){if(!res){cnt.innerHTML='';return}var n=res.L+res.R2,pc=function(v){return (v*100).toFixed(v>0&&v<0.1?1:0)+'%'};
   cnt.innerHTML='<div><span>Electrons detected</span><b>'+n+'</b></div><div class="d"><span>← Reflected (left)</span><b>'+res.L+' · '+pc(n?res.L/n:0)+'</b></div><div class="u"><span>Transmitted (right) →</span><b>'+res.R2+' · '+pc(n?res.R2/n:0)+'</b></div>'}
  /* each electron goes left or right with the packet's own probability, then lands where |Ψ|² is on that side */
  function pick(right){var a=right?M.iR:0,b=right?NX-1:M.iL,c0=a>0?M.cdf[a-1]:0,c1=M.cdf[b];if(c1-c0<=1e-12)return right?XL*0.85:-XL*0.85;var u=c0+Math.random()*(c1-c0),lo=a,hi=b;while(lo<hi){var m=(lo+hi)>>1;if(M.cdf[m]<u)lo=m+1;else hi=m}return M.xs[lo]+(Math.random()-0.5)*(2*XL/(NX-1))}
  function step(){if(!run||anim.stop){run=null;return}var now=performance.now(),dt=Math.min(0.5,(now-run.last)/1000);run.last=now;run.el+=dt;dirty=true;
   if(run.ph==='ev'){var u=Math.min(1,run.el/run.EV);tNow=u*M.tEnd;shown=Math.floor(u*(NT-1));front=M.at(tNow,front);if(u>=1){run.ph='me';run.el=0;shown=NT-1;full=true}}
   else{var want=Math.min(run.N,Math.floor(run.el/run.ME*run.N));while(run.made<want){var t=Math.random()<M.avg,x=pick(t);run.made++;dots.push({x:WX(x),tx:t?XW:-XW,z:ZW-0.02-Math.random()*0.18,t:t,u:0,y:0})}
    dots=dots.filter(function(d){d.u+=dt/0.55;if(d.u>=1){if(d.t)res.R2++;else res.L++;hits.push([d.tx,0.04+Math.random()*0.34,-ZW+Math.random()*2*ZW,d.t]);if(hits.length>600)hits.shift();return false}return true});tally();
    if(run.made>=run.N&&!dots.length){var r=run;run=null;dirty=true;if(r.done)r.done({N:r.N,L:res.L,T:res.R2,frac:res.R2/r.N,pw:M.pw,avg:M.avg});return}}
   setTimeout(step,30)}
  cv.addEventListener('pointerdown',function(e){drag=[e.clientX,e.clientY,yaw,pitch];try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  cv.addEventListener('pointermove',function(e){if(!drag)return;yaw=drag[2]+(e.clientX-drag[0])*0.008;pitch=Math.max(0.12,Math.min(1.42,drag[3]+(e.clientY-drag[1])*0.008));fitView();dirty=true});
  function up(){drag=null}cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.style.touchAction='none';
  setTimeout(function(){size();requestAnimationFrame(frame)},0);try{new ResizeObserver(size).observe(wrap)}catch(e){}
  info.innerHTML='<b>Drag to rotate.</b> Position runs across, time runs towards you, and the height is |ψ|²: where the electron is likely to be. The glowing wall is the potential, and the pink dashed line is the packet\'s energy.';
  function set(c){if(run)return;cfg=Object.assign({},cfg,c);M=build(cfg);shown=0;full=false;tNow=0;front=null;dots=[];hits=[];res=null;tally();dirty=true}
  set(cfg);
  return {set:set,fire:function(N,done){if(run)return;M=build(cfg);shown=0;full=false;tNow=0;front=null;dots=[];hits=[];res={L:0,R2:0};tally();run={N:N||200,made:0,el:0,ph:'ev',EV:3.2,ME:1.8,last:performance.now(),done:done};step()},
   busy:function(){return !!run},say:function(h){info.innerHTML=h},model:function(){return M}}}

 function pc(v){return v<0.01?(v*100).toFixed(2)+'%':(v*100).toFixed(1)+'%'}
 CF.K.scatter=function(card,B,rec){el('div','cfprompt',card.p,B);var S=scatter(B),ctl=el('div','cf3dctl',null,B);
  if(card.mode==='lab'){var L={type:'barrier',E:4,V0:6,a:0.1,sig:1.5};
   ctl.innerHTML='<div class="cfsgrow cfsc"><label class="cfsl"><span>Potential</span><select data-k="type"><option value="barrier">Barrier (height V₀, width a)</option><option value="step">Step (up, or a drop if V₀ &lt; 0)</option><option value="well">Well (depth V₀, width a)</option></select></label><span></span></div>'+
    '<div class="cfsls"><div class="cfsl" data-s="E"><label><span>Packet energy E</span><b></b></label><input type="range" min="1" max="8" step="0.1"></div><div class="cfsl" data-s="V0"><label><span>V₀</span><b></b></label><input type="range" min="-6" max="9" step="0.1"></div><div class="cfsl" data-s="a"><label><span>Width a</span><b></b></label><input type="range" min="0.05" max="1" step="0.01"></div><div class="cfsl" data-s="sig"><label><span>Packet width σ</span><b></b></label><input type="range" min="0.8" max="2" step="0.1"></div></div>'+
    '<p class="cfsmall cfscf"></p><div class="cf3dbtns"><button type="button" class="cfbtn pri cfscgo">Fire 200 electrons</button></div>';
   var U={E:' eV',V0:' eV',a:' nm',sig:' nm'},sel=ctl.querySelector('select'),fm=ctl.querySelector('.cfscf'),tm=null;
   function shape(){var st=L.type==='step',sv=ctl.querySelector('[data-s=V0] input');ctl.querySelector('[data-s=a]').style.display=st?'none':'';sv.min=st?-6:0.5;if(!st&&L.V0<0.5){L.V0=0.5}sv.value=L.V0;ctl.querySelector('[data-s=V0] b').textContent=fx(L.V0)+' eV'}
   function fx(v){return (+(+v).toFixed(2)).toString()}
   function upd(){clearTimeout(tm);tm=setTimeout(function(){S.set(L);fm.innerHTML='The Level 6 formula for one exact energy E gives <b>T = '+pc(Tplane(L))+'</b>. Fire to see what a real packet does.'},60)}
   sel.value=L.type;sel.onchange=function(){L.type=sel.value;shape();upd()};
   [].forEach.call(ctl.querySelectorAll('[data-s]'),function(r){var k=r.dataset.s,inp=r.querySelector('input'),b=r.querySelector('b');inp.value=L[k];b.textContent=fx(L[k])+U[k];inp.oninput=function(){L[k]=+inp.value;b.textContent=fx(L[k])+U[k];upd()}});
   shape();upd();
   ctl.querySelector('.cfscgo').onclick=function(){if(S.busy())return;clearTimeout(tm);S.set(L);S.fire(200,function(r){S.say('<b>Done.</b> '+r.T+' of '+r.N+' electrons got through ('+Math.round(r.frac*100)+'%). The formula at exactly '+fx(L.E)+' eV gives T = '+pc(r.pw)+'; averaged over the packet\'s spread of energies it\'s '+pc(r.avg)+'. Each run wobbles by a few electrons.')})};
   return {}}
  /* predict, then fire */
  var s=card.shot,N=s.n||200,box=el('div','cfopts',null,ctl),sel2=-1,fired=!!rec.ok,fb=el('div','cfexp',null,ctl),fb2=el('div','cf3dbtns','<button type="button" class="cfbtn pri cffire" disabled>LOCKED · Commit your prediction first</button>',ctl),fbtn=fb2.querySelector('button');S.set(s.cfg);
  el('div','cfpt','YOUR PREDICTION',box);s.o.forEach(function(t,i){var b=el('button','cfopt',t,box);b.type='button';b.onclick=function(){if(fired)return;sel2=i;[].forEach.call(box.querySelectorAll('.cfopt'),function(x){x.classList.toggle('sel',x===b)});fbtn.disabled=false;fbtn.textContent='Fire '+N+' electrons'}});
  if(fired){fbtn.disabled=false;fbtn.textContent='Fire again';box.querySelectorAll('.cfopt')[s.a].classList.add('good');fb.innerHTML=s.why}
  var inst={manual:function(go){inst._go=go}};
  fbtn.onclick=function(){if(S.busy()||(sel2<0&&!fired))return;fbtn.disabled=true;S.set(s.cfg);S.fire(N,function(r){fbtn.disabled=false;fbtn.textContent='Fire again';S.say('<b>Done.</b> '+r.T+' of '+r.N+' got through and '+r.L+' bounced back. The formula at exactly '+s.cfg.E+' eV gives T = '+pc(r.pw)+'.');if(fired)return;fired=true;var ok=sel2===s.a;if(!ok){rec.w=(rec.w||0)+1;save()}
    [].forEach.call(box.querySelectorAll('.cfopt'),function(x,i){if(i===s.a)x.classList.add('good');else if(i===sel2)x.classList.add('meh')});
    fb.innerHTML=(ok?'<b>Your prediction was spot on.</b> ':'<b>Not what you predicted, and that\'s exactly why physicists run experiments.</b> ')+s.why+'<p class="cfsmall">Each electron lands on one side or the other at random, so with '+N+' of them the split wobbles by a few percent from run to run.</p>';if(inst._go)inst._go(ok?'<b>Prediction confirmed.</b>':'<b>Experiment done.</b> Now you know.')})};
  return inst};
 /* the sneak peek: a loop of demo shots */
 CF.K.scatter.demo=function(box,c,alive){var S=scatter(box),runs=[{type:'barrier',E:4,V0:6,a:0.1,sig:1.5},{type:'step',E:3,V0:4,sig:1.5},{type:'barrier',E:4,V0:6,a:0.3,sig:1.5},{type:'step',E:2,V0:-6,sig:1.5}],k=0;
  (function go(){if(!alive())return;var r=runs[k%runs.length];k++;S.set(r);S.say('<b>Demo run '+k+':</b> a '+r.E+' eV electron packet meets '+(r.type==='step'?(r.V0<0?'a sudden '+(-r.V0)+' eV drop':'a '+r.V0+' eV step'):'a '+r.V0+' eV barrier '+r.a+' nm wide')+'. How many get through? On Day '+c.days.length+' you\'ll work it out before you fire.');S.fire(160,function(){setTimeout(go,1800)})})()};
 CF.scatter=scatter;CF.scatterT=Tplane;CF.scatterBuild=build;
 var css=document.createElement('style');css.textContent='.cfsc{grid-template-columns:1fr}.cfsc select{width:100%}.cfscf{margin:4px 0 0}';document.head.appendChild(css);
})();
