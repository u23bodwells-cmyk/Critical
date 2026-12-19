/* ===== Case files: a live two-qubit quantum processor drawn as two Bloch balls (the Level 5 finale) ===== */
/* design tokens for canvas colours: read once from CSS custom properties */
window.CFP=window.CFP||(function(){var P=null,V={acc:['--acc','#f0a63a'],t1:['--t1','#ecebe8'],t2:['--t2','#a7a9ad'],err:['--err','#ef6a5b'],ok:['--ok','#5fc48a'],s0:['--s0','#0b0c0e']};
 function rd(){P={};var cs=getComputedStyle(document.documentElement);for(var k in V){var v=(cs.getPropertyValue(V[k][0])||'').trim();P[k]=/^#[0-9a-f]{6}$/i.test(v)?v:V[k][1]}}
 function g(k){if(!P)rd();return P[k]}
 function rgb(k){var h=g(k);return parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),16)}
 var o={rgba:function(k,a){return 'rgba('+rgb(k)+','+a+')'}};
 Object.keys(V).forEach(function(k){Object.defineProperty(o,k,{get:function(){return g(k)}})});return o})();
/* Card type 'qpu'. Two qubits, q₀ and q₁, each drawn as an arrow in its own Bloch ball (|0⟩ at the top,
   |1⟩ at the bottom, |+⟩ = (|0⟩ + |1⟩)/√2 along x). A circuit applies H, X or Z to either qubit, CNOT (q₀
   controls q₁) and W, a wait of t µs, during which the environment fades the coherences as e^(−t/T₂) and
   relaxes the populations to |0⟩ as e^(−t/T₁). The pair is a real 4 × 4 density matrix, so a qubit that is
   entangled has a short arrow of its own (a Bell pair's arrows sit at the centres) and a glowing link shows
   how entangled the pair is (from the partial transpose). Then 200 copies are measured in the 0/1 basis and
   land in four bars: 00, 01, 10, 11, written q₀ then q₁.
   mode:'lab' is free play; otherwise card.shot = {cfg:{g:[gates], t:µs}, o:[options], a:right option, why}.
   Gates are 'H0','X0','Z0','H1','X1','Z1','CX' and 'W'. The sneak peek runs CF.K.qpu.demo. */
(function(){
 var T1D=50,T2D=20,R2=Math.SQRT1_2,LAB=['00','01','10','11'],COL=[CFP.acc,CFP.t1,CFP.err,CFP.ok],MAXG=8;
 var G1={H:[[R2,R2],[R2,-R2]],X:[[0,1],[1,0]],Z:[[1,0],[0,-1]],I:[[1,0],[0,1]]};
 function zero(){return [[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]]}
 function mul(A,B){var C=zero();for(var i=0;i<4;i++)for(var j=0;j<4;j++){var s=0;for(var k=0;k<4;k++)s+=A[i][k]*B[k][j];C[i][j]=s}return C}
 function tp(A){var C=zero();for(var i=0;i<4;i++)for(var j=0;j<4;j++)C[i][j]=A[j][i];return C}
 function kron(a,b){var C=zero();for(var i=0;i<4;i++)for(var j=0;j<4;j++)C[i][j]=a[i>>1][j>>1]*b[i&1][j&1];return C}
 function lift(g,q){return q===0?kron(g,G1.I):kron(G1.I,g)}
 function gate(tok){if(tok==='CX')return [[1,0,0,0],[0,1,0,0],[0,0,0,1],[0,0,1,0]];return lift(G1[tok[0]],+tok[1])}
 function conj(U,r){return mul(mul(U,r),tp(U))}
 function chan(r,Ks){var o=zero();Ks.forEach(function(K){var t=conj(K,r);for(var i=0;i<4;i++)for(var j=0;j<4;j++)o[i][j]+=t[i][j]});return o}
 /* the environment for t µs on each qubit: energy loss to |0⟩ (T₁), then extra dephasing so coherences fade as e^(−t/T₂) */
 function wait(r,t,T1,T2){T2=Math.min(T2,2*T1);var g=1-Math.exp(-t/T1),l=Math.min(1,Math.exp(-t/T2+t/(2*T1)));
  for(var q=0;q<2;q++){r=chan(r,[lift([[1,0],[0,Math.sqrt(1-g)]],q),lift([[0,Math.sqrt(g)],[0,0]],q)]);r=chan(r,[lift([[Math.sqrt((1+l)/2),0],[0,Math.sqrt((1+l)/2)]],q),lift([[Math.sqrt((1-l)/2),0],[0,-Math.sqrt((1-l)/2)]],q)])}return r}
 function machine(cfg){return {T1:cfg.T1||T1D,T2:cfg.T2||T2D}}
 function states(cfg){var m=machine(cfg),r=zero();r[0][0]=1;var out=[r];(cfg.g||[]).forEach(function(tok){r=tok==='W'?wait(r,+cfg.t||0,m.T1,m.T2):conj(gate(tok),r);out.push(r)});return out}
 function probs(cfg){var s=states(cfg),r=s[s.length-1],p=[0,1,2,3].map(function(i){return Math.max(0,r[i][i])}),t=p[0]+p[1]+p[2]+p[3]||1;return p.map(function(v){return v/t})}
 /* one qubit's own arrow: x = 2ρ₀₁, z = ρ₀₀ − ρ₁₁ of its reduced density matrix (everything here is real, so y = 0) */
 function arrowOf(r,q){if(q===0)return [2*(r[0][2]+r[1][3]),0,(r[0][0]+r[1][1])-(r[2][2]+r[3][3])];return [2*(r[0][1]+r[2][3]),0,(r[0][0]+r[2][2])-(r[1][1]+r[3][3])]}
 /* entanglement: twice the negativity (the size of the negative eigenvalues of the partial transpose), 1 for a Bell pair */
 function eig(A){var a=A.map(function(r){return r.slice()}),n=4;for(var sw=0;sw<40;sw++){var off=0;for(var i=0;i<n;i++)for(var j=i+1;j<n;j++)off+=a[i][j]*a[i][j];if(off<1e-18)break;
   for(var p=0;p<n;p++)for(var q=p+1;q<n;q++){if(Math.abs(a[p][q])<1e-15)continue;var th=(a[q][q]-a[p][p])/(2*a[p][q]),t=(th>=0?1:-1)/(Math.abs(th)+Math.sqrt(th*th+1)),c=1/Math.sqrt(t*t+1),s=t*c;
    for(var k=0;k<n;k++){var akp=a[k][p],akq=a[k][q];a[k][p]=c*akp-s*akq;a[k][q]=s*akp+c*akq}for(k=0;k<n;k++){var apk=a[p][k],aqk=a[q][k];a[p][k]=c*apk-s*aqk;a[q][k]=s*apk+c*aqk}}}
  return [a[0][0],a[1][1],a[2][2],a[3][3]]}
 function ent(r){var P=zero();for(var i=0;i<4;i++)for(var j=0;j<4;j++)P[(i&2)|(j&1)][(j&2)|(i&1)]=r[i][j];var n=0;eig(P).forEach(function(v){if(v<0)n-=v});return Math.max(0,Math.min(1,2*n))}
 function rotv(v,b,al){var c=Math.cos(al),s=Math.sin(al),d=v[0]*b[0]+v[1]*b[1]+v[2]*b[2],cr=[b[1]*v[2]-b[2]*v[1],b[2]*v[0]-b[0]*v[2],b[0]*v[1]-b[1]*v[0]];return [0,1,2].map(function(i){return v[i]*c+cr[i]*s+b[i]*d*(1-c)})}
 var AXIS={H:[R2,0,R2],X:[1,0,0],Z:[0,0,1]};
 function gname(tok){return tok==='CX'?'CNOT':tok==='W'?'wait':tok[0]+' on q'+(tok[1]==='0'?'₀':'₁')}
 function qpu(box,opt){opt=opt||{};var cv=document.createElement('canvas'),wrap=el('div','cf3d',null,box);wrap.appendChild(cv);var info=el('div','cf3dinfo',null,box),cnt=el('div','cfsgc',null,box);
  var ctx=cv.getContext('2d'),W=0,Hh=480,R=80,yaw=0.55,pitch=0.32,drag=null,anim={stop:false},cfg={g:[],t:0},S=[],run=null,dots=[],res=null,ghost=false,stars=[],cur=null;CF._raf(anim);
  function size(){var r=wrap.getBoundingClientRect(),dpr=window.devicePixelRatio||1;W=Math.max(280,r.width);cv.width=W*dpr;cv.height=Hh*dpr;cv.style.height=Hh+'px';ctx.setTransform(dpr,0,0,dpr,0,0);R=Math.max(52,Math.min(W*0.19,86));stars=[];for(var i=0;i<80;i++)stars.push([Math.random()*W,Math.random()*Hh,Math.random()*1.2+0.2,Math.random()*6.3])}
  function C(q){return [W*(q?0.73:0.27),222]}
  /* physics (x toward you, y right, z up) → screen, around the centre of ball q */
  function P(p,q){var c=C(q),x=p[0],y=p[1],z=p[2],sa=Math.sin(yaw),ca=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch),sx=-x*sa+y*ca,dz=x*ca+y*sa,sy=-z*cp+dz*sp,d2=dz*cp+z*sp,f=4/(4-d2*0.9);return [c[0]+sx*R*f,c[1]+sy*R*f,d2,f]}
  function line(a,b,q,col,w,dash){var p=P(a,q),r=P(b,q);ctx.save();ctx.strokeStyle=col;ctx.lineWidth=w||1;if(dash)ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(r[0],r[1]);ctx.stroke();ctx.restore()}
  function ring(fn,q){var prev=null;for(var i=0;i<=72;i++){var a=i/72*2*Math.PI,p=P(fn(a),q);if(prev){ctx.strokeStyle=CFP.rgba('acc',(p[2]>0?0.5:0.14));ctx.lineWidth=p[2]>0?1.2:1;ctx.beginPath();ctx.moveTo(prev[0],prev[1]);ctx.lineTo(p[0],p[1]);ctx.stroke()}prev=p}}
  function label(p,q,t,col,font){var s=P(p,q);ctx.fillStyle=col;ctx.font=font||'12px ui-monospace,monospace';ctx.textAlign='center';ctx.fillText(t,s[0],s[1]);ctx.textAlign='left'}
  function glow(x,y,c,r,b){ctx.save();ctx.shadowColor=c;ctx.shadowBlur=b||12;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.restore()}
  function arrow(v,q,col,w,alpha){var o=P([0,0,0],q),t=P(v,q),dx=t[0]-o[0],dy=t[1]-o[1],L=Math.hypot(dx,dy);ctx.save();ctx.globalAlpha=alpha==null?1:alpha;ctx.strokeStyle=col;ctx.fillStyle=col;ctx.shadowColor=col;ctx.shadowBlur=14;
   if(L<4){ctx.beginPath();ctx.arc(o[0],o[1],5,0,7);ctx.fill();ctx.restore();return}var ux=dx/L,uy=dy/L,hs=Math.min(11*t[3],L*0.6);ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(o[0],o[1]);ctx.lineTo(t[0]-ux*hs*0.8,t[1]-uy*hs*0.8);ctx.stroke();
   ctx.beginPath();ctx.moveTo(t[0],t[1]);ctx.lineTo(t[0]-ux*hs-uy*hs*0.5,t[1]-uy*hs+ux*hs*0.5);ctx.lineTo(t[0]-ux*hs+uy*hs*0.5,t[1]-uy*hs-ux*hs*0.5);ctx.closePath();ctx.fill();ctx.restore()}
  function ball(q,v,gv){var c0=P([0,0,0],q),g=ctx.createRadialGradient(c0[0]-R*0.3,c0[1]-R*0.35,R*0.1,c0[0],c0[1],R*1.05);g.addColorStop(0,CFP.rgba('acc',.14));g.addColorStop(1,CFP.rgba('acc',.02));ctx.fillStyle=g;ctx.beginPath();ctx.arc(c0[0],c0[1],R*1.02,0,7);ctx.fill();ctx.strokeStyle=CFP.rgba('acc',.35);ctx.lineWidth=1.2;ctx.stroke();
   ring(function(a){return [Math.cos(a),Math.sin(a),0]},q);ring(function(a){return [Math.cos(a),0,Math.sin(a)]},q);ring(function(a){return [0,Math.cos(a),Math.sin(a)]},q);
   line([0,0,-1.2],[0,0,1.2],q,CFP.rgba('t1',.4),1.2);line([-1.2,0,0],[1.2,0,0],q,CFP.rgba('t1',.25),1);line([0,-1.2,0],[0,1.2,0],q,CFP.rgba('t1',.25),1);
   label([0,0,1.34],q,'|0⟩',CFP.t1,'bold 12px ui-monospace,monospace');label([0,0,-1.44],q,'|1⟩',CFP.t1,'bold 12px ui-monospace,monospace');label([1.38,0,0],q,'|+⟩',CFP.rgba('t1',.8));
   if(gv)arrow(gv,q,CFP.acc,2,0.35);var col=q?CFP.t1:CFP.acc;arrow(v,q,col,3.5);var tp2=P(v,q),L=Math.hypot(v[0],v[1],v[2]);if(L>0.04)glow(tp2[0],tp2[1],CFP.t1,2.6,14);glow(c0[0],c0[1],col,3.5);
   ctx.fillStyle=CFP.t1;ctx.font='bold 13px ui-monospace,monospace';ctx.textAlign='center';ctx.fillText('q'+(q?'₁':'₀'),C(q)[0],C(q)[1]+R*1.62);ctx.fillStyle=CFP.t2;ctx.font='11px ui-monospace,monospace';ctx.fillText('arrow '+L.toFixed(2),C(q)[0],C(q)[1]+R*1.62+14);ctx.textAlign='left'}
  function link(e,ts){if(e<0.03)return;var a=C(0),b=C(1),x0=a[0]+R*1.1,x1=b[0]-R*1.1,y=a[1];if(x1<=x0+10)return;ctx.save();ctx.strokeStyle=CFP.rgba('err',(0.25+0.75*e).toFixed(2));ctx.shadowColor=CFP.err;ctx.shadowBlur=16*e;ctx.lineWidth=1.5+2.5*e;ctx.beginPath();
   for(var i=0;i<=60;i++){var u=i/60,x=x0+(x1-x0)*u,yy=y+Math.sin(u*Math.PI*6-ts/180)*7*e*Math.sin(u*Math.PI);if(i)ctx.lineTo(x,yy);else ctx.moveTo(x,yy)}ctx.stroke();ctx.restore();
   ctx.fillStyle=CFP.err;ctx.font='11px ui-monospace,monospace';ctx.textAlign='center';ctx.fillText('entangled '+Math.round(e*100)+'%',(a[0]+b[0])/2,x1-x0<110?y+R*1.62:y-16);ctx.textAlign='left'}
  /* the circuit, drawn as two wires */
  function circuit(hi){var y0=36,y1=68,xa=70,xb=W-44,n=cfg.g.length,sp=n?Math.min(64,(xb-xa)/n):0;ctx.save();ctx.fillStyle=CFP.rgba('s0',.55);ctx.fillRect(6,12,W-12,74);
   ctx.strokeStyle=CFP.rgba('t1',.45);ctx.lineWidth=1.3;[y0,y1].forEach(function(y,q){ctx.beginPath();ctx.moveTo(xa-8,y);ctx.lineTo(xb+14,y);ctx.stroke();ctx.fillStyle=CFP.t2;ctx.font='12px ui-monospace,monospace';ctx.fillText('q'+(q?'₁':'₀')+' |0⟩',12,y+4)});
   cfg.g.forEach(function(tok,i){var x=xa+sp*(i+0.5),on=hi===i,c=on?CFP.acc:CFP.t1;ctx.shadowColor=CFP.acc;ctx.shadowBlur=on?14:0;
    if(tok==='CX'){ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y0);ctx.lineTo(x,y1+9);ctx.stroke();ctx.beginPath();ctx.arc(x,y0,4.5,0,7);ctx.fill();ctx.beginPath();ctx.arc(x,y1,9,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(x-9,y1);ctx.lineTo(x+9,y1);ctx.stroke()}
    else if(tok==='W'){ctx.fillStyle=on?CFP.rgba('acc',.25):CFP.rgba('acc',.16);ctx.strokeStyle=on?c:CFP.t1;ctx.lineWidth=1.5;ctx.beginPath();ctx.rect(x-Math.min(24,sp/2-3),y0-12,2*Math.min(24,sp/2-3),y1-y0+24);ctx.fill();ctx.stroke();ctx.fillStyle=on?c:CFP.t1;ctx.font='bold 11px ui-monospace,monospace';ctx.textAlign='center';ctx.fillText('wait',x,(y0+y1)/2-2);ctx.font='10px ui-monospace,monospace';ctx.fillText((+cfg.t).toFixed(cfg.t%1?1:0)+' µs',x,(y0+y1)/2+11);ctx.textAlign='left'}
    else{var y=tok[1]==='0'?y0:y1,s=Math.min(11,sp/2-3);ctx.fillStyle=on?CFP.rgba('acc',.3):CFP.s0;ctx.strokeStyle=c;ctx.lineWidth=1.6;ctx.beginPath();ctx.rect(x-s,y-s,2*s,2*s);ctx.fill();ctx.stroke();ctx.fillStyle=c;ctx.font='bold 13px ui-monospace,monospace';ctx.textAlign='center';ctx.fillText(tok[0],x,y+5);ctx.textAlign='left'}ctx.shadowBlur=0});
   [y0,y1].forEach(function(y){ctx.strokeStyle=hi==='m'?CFP.acc:CFP.err;ctx.lineWidth=1.4;ctx.beginPath();ctx.rect(xb+14,y-9,22,18);ctx.stroke();ctx.beginPath();ctx.arc(xb+25,y+5,7,Math.PI,2*Math.PI);ctx.stroke();ctx.beginPath();ctx.moveTo(xb+25,y+5);ctx.lineTo(xb+31,y-5);ctx.stroke()});
   if(!n){ctx.fillStyle=CFP.t2;ctx.font='12px system-ui,sans-serif';ctx.fillText('no gates yet',xa+6,(y0+y1)/2+4)}ctx.restore()}
  function bars(pred){var bx=W*0.1,bw=W*0.8/4,base=Hh-24,hmax=Math.min(78,Hh-base+70),n=res?res.n:0;ctx.save();ctx.strokeStyle=CFP.rgba('acc',.25);ctx.beginPath();ctx.moveTo(bx,base);ctx.lineTo(bx+4*bw,base);ctx.stroke();
   for(var i=0;i<4;i++){var x=bx+i*bw+bw*0.2,w=bw*0.6,f=n?res.c[i]/n:0;if(pred){ctx.strokeStyle=CFP.rgba('t1',.45);ctx.setLineDash([4,3]);ctx.strokeRect(x,base-hmax*pred[i],w,hmax*pred[i]);ctx.setLineDash([])}
    if(f>0){ctx.fillStyle=COL[i];ctx.globalAlpha=0.8;ctx.fillRect(x,base-hmax*f,w,hmax*f);ctx.globalAlpha=1}
    ctx.fillStyle=COL[i];ctx.font='bold 13px ui-monospace,monospace';ctx.textAlign='center';ctx.fillText('|'+LAB[i]+'⟩',x+w/2,base+16);if(n){ctx.fillStyle=CFP.t1;ctx.font='11px ui-monospace,monospace';ctx.fillText(res.c[i],x+w/2,base-hmax*f-5)}ctx.textAlign='left'}ctx.restore();return [bx,bw,base,hmax]}
  /* what to show now: each one-qubit gate turns that qubit's arrow; CNOT and waiting blend the pair's state */
  function now(){if(!S.length)S=states(cfg);if(run&&run.ph==='ev'&&run.k<cfg.g.length){var k=run.k,u=Math.min(1,run.el/run.d),e=u<0.5?2*u*u:1-Math.pow(-2*u+2,2)/2,tok=cfg.g[k],a=S[k],b=S[k+1];
    if(tok!=='CX'&&tok!=='W'){var q=+tok[1],v=[arrowOf(a,0),arrowOf(a,1)];v[q]=rotv(v[q],AXIS[tok[0]],Math.PI*e);return {v:v,e:ent(a),hi:k}}
    var m=zero();for(var i=0;i<4;i++)for(var j=0;j<4;j++)m[i][j]=a[i][j]*(1-e)+b[i][j]*e;return {v:[arrowOf(m,0),arrowOf(m,1)],e:ent(m),hi:k}}
   var r=(run&&run.ph==='me')||res?S[S.length-1]:S[0];return {v:[arrowOf(r,0),arrowOf(r,1)],e:ent(r),hi:run&&run.ph==='me'?'m':null}}
  function frame(ts){if(anim.stop)return;if(!W){requestAnimationFrame(frame);return}ctx.clearRect(0,0,W,Hh);var g=ctx.createRadialGradient(W/2,Hh/2,10,W/2,Hh/2,Math.max(W,Hh)/1.2);g.addColorStop(0,CFP.rgba('acc',.25));g.addColorStop(1,CFP.rgba('s0',0));ctx.fillStyle=g;ctx.fillRect(0,0,W,Hh);
   stars.forEach(function(s){ctx.fillStyle=CFP.rgba('t2',(0.2+0.2*Math.sin(ts/900+s[3])));ctx.fillRect(s[0],s[1],s[2],s[2])});
   var d=now();cur=d;circuit(d.hi);var fin=S[S.length-1],gh=ghost&&!run&&!res&&cfg.g.length?[arrowOf(fin,0),arrowOf(fin,1)]:null;
   link(d.e,ts);ball(0,d.v[0],gh&&gh[0]);ball(1,d.v[1],gh&&gh[1]);var B=bars(ghost&&!run?probs(cfg):null);
   dots.forEach(function(o){var u=Math.min(1,o.u),e=u<0.5?2*u*u:1-Math.pow(-2*u+2,2)/2,sx=W/2+o.j[0],sy=C(0)[1]+o.j[1],tx=B[0]+(o.k+0.5)*B[1],ty=B[2]-6,x=sx+(tx-sx)*e,y=sy+(ty-sy)*e-Math.sin(e*Math.PI)*30;glow(x,y,COL[o.k],2.4,8)});
   requestAnimationFrame(frame)}
  function tally(){if(!res){cnt.innerHTML='';return}var pc=function(v){return Math.round(v*100)+'%'};cnt.innerHTML=LAB.map(function(l,i){return '<div style="border-color:'+COL[i]+'66"><span>|'+l+'⟩ · q₀ = '+l[0]+', q₁ = '+l[1]+'</span><b style="color:'+COL[i]+'">'+res.c[i]+' · '+pc(res.n?res.c[i]/res.n:0)+'</b></div>'}).join('')}
  function step(){if(!run||anim.stop)return;var t=performance.now(),dt=Math.min(0.5,(t-run.last)/1000);run.last=t;run.el+=dt;
   if(run.ph==='ev'){if(run.k>=cfg.g.length){run.ph='me';run.el=0}else if(run.el>=run.d+0.25){run.k++;run.el=0;run.d=cfg.g[run.k]==='W'?1.8:0.85;if(run.k>=cfg.g.length){run.ph='me';run.el=0}}}
   else{var want=Math.min(run.N,Math.floor(run.el/run.ME*run.N));while(run.made<want){var u=Math.random(),k=0,acc=run.p[0];while(u>acc&&k<3){k++;acc+=run.p[k]}run.made++;dots.push({k:k,u:0,j:[(Math.random()-0.5)*40,(Math.random()-0.5)*30]})}
    dots.forEach(function(o){if(o.u<1){o.u+=dt/0.55;if(o.u>=1){o.u=1;res.c[o.k]++;res.n++}}});dots=dots.filter(function(o){return o.u<1});tally();
    if(run.made>=run.N&&!dots.length){var r=run;run=null;if(r.done)r.done(res);return}}
   setTimeout(step,30)}
  cv.addEventListener('pointerdown',function(e){drag=[e.clientX,e.clientY,yaw,pitch];try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  cv.addEventListener('pointermove',function(e){if(!drag)return;yaw=drag[2]-(e.clientX-drag[0])*0.01;pitch=Math.max(-1.2,Math.min(1.3,drag[3]+(e.clientY-drag[1])*0.01))});
  function up(){drag=null}cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.style.touchAction='none';
  setTimeout(function(){size();requestAnimationFrame(frame)},0);try{new ResizeObserver(size).observe(wrap)}catch(e){}
  info.innerHTML='<b>Drag to rotate.</b> Each ball is one qubit: its arrow points to |0⟩ at the top, |1⟩ at the bottom, |+⟩ sideways. A short arrow means that qubit has no pure state of its own. The pink link shows entanglement. The bars at the bottom count the measurements, q₀ first.';
  return {set:function(c){if(run)return;cfg={g:(c.g||[]).slice(),t:+c.t||0,T1:c.T1,T2:c.T2};S=states(cfg);dots=[];res=null;tally()},ghost:function(v){ghost=v},
   fire:function(N,done){if(run)return;S=states(cfg);dots=[];res={c:[0,0,0,0],n:0};tally();run={N:N||200,made:0,el:0,ph:'ev',k:0,d:cfg.g[0]==='W'?1.8:0.85,ME:2.2,p:probs(cfg),last:performance.now(),done:done};step()},
   busy:function(){return !!run},say:function(h){info.innerHTML=h},state:function(){return cur}}}

 function pct(p){return p.map(function(v,i){return v>0.005?'|'+LAB[i]+'⟩ '+Math.round(v*100)+'%':''}).filter(Boolean).join(', ')}
 CF.K.qpu=function(card,B,rec){el('div','cfprompt',card.p,B);var Q=qpu(B),ctl=el('div','cf3dctl',null,B);
  if(card.mode==='lab'){var L={g:['H0','CX'],t:13.9};Q.ghost(true);
   ctl.innerHTML='<div class="cfpt">ADD A GATE</div><div class="cfqg">'+[['H0','H on q₀'],['X0','X on q₀'],['Z0','Z on q₀'],['CX','CNOT q₀ → q₁'],['H1','H on q₁'],['X1','X on q₁'],['Z1','Z on q₁'],['W','Wait']].map(function(b){return '<button type="button" class="cfbtn" data-g="'+b[0]+'">'+b[1]+'</button>'}).join('')+'</div>'+
    '<div class="cfsl cfqt"><label><span>Each wait lasts</span><b></b></label><input type="range" min="0" max="60" step="0.1" value="13.9"></div><p class="cfsmall">The machine from Day 2: T₁ = 50 µs, T₂ = 20 µs. The faint arrows and dashed bars show where the circuit ends up.</p>'+
    '<div class="cf3dbtns"><button type="button" class="cfbtn" data-q="undo">↶ Undo</button><button type="button" class="cfbtn" data-q="clear">Clear</button><button type="button" class="cfbtn pri cfqf">Run 200 shots</button></div>';
   var rg=ctl.querySelector('input'),bb=ctl.querySelector('.cfqt b');function upd(){L.t=+rg.value;bb.textContent=L.t.toFixed(1)+' µs';Q.set(L)}rg.oninput=upd;upd();
   [].forEach.call(ctl.querySelectorAll('[data-g]'),function(b){b.onclick=function(){if(Q.busy())return;if(L.g.length>=MAXG){Q.say('That\'s the most this processor runs: '+MAXG+' steps. Undo one, or clear the circuit.');return}L.g.push(b.dataset.g);Q.set(L)}});
   ctl.querySelector('[data-q=undo]').onclick=function(){if(Q.busy())return;L.g.pop();Q.set(L)};ctl.querySelector('[data-q=clear]').onclick=function(){if(Q.busy())return;L.g=[];Q.set(L)};
   ctl.querySelector('.cfqf').onclick=function(){if(Q.busy())return;Q.set(L);Q.fire(200,function(r){Q.say('<b>Done.</b> '+LAB.map(function(l,i){return r.c[i]+' × |'+l+'⟩'}).join(', ')+'. Squaring the amplitudes predicts '+(pct(probs(L))||'nothing')+'.')})};
   return {}}
  var s=card.shot,box=el('div','cfopts',null,ctl),sel=-1,fired=!!rec.ok,fb=el('div','cfexp',null,ctl),fb2=el('div','cf3dbtns','<button type="button" class="cfbtn pri cffire" disabled>LOCKED · Commit your prediction first</button>',ctl),fbtn=fb2.querySelector('button');Q.set(s.cfg);
  el('div','cfpt','YOUR PREDICTION',box);s.o.forEach(function(t,i){var b=el('button','cfopt',t,box);b.type='button';b.onclick=function(){if(fired)return;sel=i;[].forEach.call(box.querySelectorAll('.cfopt'),function(x){x.classList.toggle('sel',x===b)});fbtn.disabled=false;fbtn.textContent='Run the circuit on 200 copies'}});
  if(fired){fbtn.disabled=false;fbtn.textContent='Run it again';box.querySelectorAll('.cfopt')[s.a].classList.add('good');fb.innerHTML=s.why}
  var inst={manual:function(go){inst._go=go}};
  fbtn.onclick=function(){if(Q.busy()||(sel<0&&!fired))return;fbtn.disabled=true;Q.set(s.cfg);Q.fire(200,function(){fbtn.disabled=false;fbtn.textContent='Run it again';if(fired)return;fired=true;var ok=sel===s.a;if(!ok){rec.w=(rec.w||0)+1;save()}
    [].forEach.call(box.querySelectorAll('.cfopt'),function(x,i){if(i===s.a)x.classList.add('good');else if(i===sel)x.classList.add('meh')});
    fb.innerHTML=(ok?'<b>Your prediction was spot on.</b> ':'<b>Not what you predicted, and that\'s exactly why physicists run experiments.</b> ')+s.why+'<p class="cfsmall">With 200 copies the counts wobble by a few percent each run, just like a real quantum computer.</p>';if(inst._go)inst._go(ok?'<b>Prediction confirmed.</b>':'<b>Experiment done.</b> Now you know.')})};
  return inst};
 /* the briefing's demo: a few circuits on a loop until the sneak peek closes */
 CF.K.qpu.demo=function(box,c,alive){var Q=qpu(box),runs=[{g:['H0','CX'],t:0,s:'H then CNOT: a Bell pair. Watch both arrows shrink into the centres as the link lights up.'},{g:['H0','H0'],t:0,s:'H twice: the two routes to |1⟩ cancel.'},{g:['H0','W','H0'],t:13.9,s:'H, wait 13.9 µs while the environment fades the superposition, then H again.'},{g:['X0','CX'],t:0,s:'X then CNOT.'},{g:['H0','CX','X1'],t:0,s:'A Bell pair with a deliberate error on q₁.'}],k=0;
  (function go(){if(!alive())return;var r=runs[k%runs.length];k++;Q.set(r);Q.say('<b>Demo run '+k+':</b> '+r.s+' Then 120 copies are measured. On Day '+c.days.length+' you\'ll predict the counts first.');Q.fire(120,function(){setTimeout(go,1800)})})()};
 CF.qpu=qpu;CF.qpuP=probs;CF.qpuStates=states;CF.qpuArrow=arrowOf;CF.qpuEnt=ent;
 var css=document.createElement('style');css.textContent='.cfqg{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:6px 0 12px}.cfqg .cfbtn{padding:8px 6px;font-size:14px;min-height:40px}.cfqt{margin:6px 0}@media (max-width:560px){.cfqg{grid-template-columns:repeat(2,1fr)}}';document.head.appendChild(css);
})();
