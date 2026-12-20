/* ===== Case files: a live 3D Bell test, entangled pairs measured at two angles, with the CHSH number (the Level 7 finale) ===== */
/* design tokens for canvas colours: read once from CSS custom properties */
window.CFP=window.CFP||(function(){var P=null,V={acc:['--acc','#f0a63a'],t1:['--t1','#ecebe8'],t2:['--t2','#a7a9ad'],err:['--err','#ef6a5b'],ok:['--ok','#5fc48a'],s0:['--s0','#0b0c0e']};
 function rd(){P={};var cs=getComputedStyle(document.documentElement);for(var k in V){var v=(cs.getPropertyValue(V[k][0])||'').trim();P[k]=/^#[0-9a-f]{6}$/i.test(v)?v:V[k][1]}}
 function g(k){if(!P)rd();return P[k]}
 function rgb(k){var h=g(k);return parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),16)}
 var o={rgba:function(k,a){return 'rgba('+rgb(k)+','+a+')'}};
 Object.keys(V).forEach(function(k){Object.defineProperty(o,k,{get:function(){return g(k)}})});return o})();
/* Card type 'chsh'. A source in the middle fires pairs of spin-½ particles to two analysers, Alice's on the left
   and Bob's on the right. Each analyser is turned to an angle (a for Alice, b for Bob) and sends its particle to a
   + or a − lamp. Entangled pairs (the singlet) come out the same with P(same) = sin²(θ/2) = (1 − cos θ)/2, where θ is
   the angle between the analysers, so E = P(same) − P(opposite) = −cos θ. A noisy source with visibility V gives
   E = −V cos θ. The hidden-instruction source gives each pair a direction λ in advance and each analyser just reads
   it: P(same) = θ/180°. A CHSH run measures the four settings (a,b), (a,b′), (a′,b), (a′,b′) and works out
   S = E(a,b) − E(a,b′) + E(a′,b) + E(a′,b′). Pairs are drawn from stratified random numbers, so 400 pairs land within
   a percent or so of the prediction. mode:'lab' is free play; otherwise card.shot = {cfg:{src:'q'|'h', vis, a, b}
   or {src, vis, chsh:[a, a′, b, b′]}, o:[options], a:right option, why}. */
(function(){
 var D2R=Math.PI/180,XA=0.6,XL=0.93,RR=0.24,LO=0.22;
 function th(a,b){var t=Math.abs(a-b)%360;return t>180?360-t:t}
 function pSame(src,vis,a,b){var t=th(a,b);return src==='h'?t/180:(1-(vis==null?1:vis)*Math.cos(t*D2R))/2}
 function Ecorr(src,vis,a,b){return 2*pSame(src,vis,a,b)-1}
 function Schsh(src,vis,s){return Ecorr(src,vis,s[0],s[2])-Ecorr(src,vis,s[0],s[3])+Ecorr(src,vis,s[1],s[2])+Ecorr(src,vis,s[1],s[3])}
 function strat(n){var a=[];for(var i=0;i<n;i++)a.push((i+Math.random())/n);return shuffle(a)}
 /* the outcomes for N pairs at settings a, b: [A, B] each ±1 */
 function outcomes(cfg,N){var out=[],u1=strat(N),u2=strat(N),i;
  if(cfg.src==='h'){for(i=0;i<N;i++){var lam=360*u1[i],A=Math.cos((cfg.a-lam)*D2R)>=0?1:-1,B=Math.cos((cfg.b-lam)*D2R)>=0?-1:1;out.push([A,B])}return out}
  var ps=pSame('q',cfg.vis,cfg.a,cfg.b);for(i=0;i<N;i++){var A2=u1[i]<0.5?1:-1;out.push([A2,u2[i]<ps?A2:-A2])}return out}
 function sgn(v){return (v<0?'−':'')+Math.abs(v).toFixed(2)}
 function chsh(box){var cv=document.createElement('canvas'),wrap=el('div','cf3d',null,box);wrap.appendChild(cv);var info=el('div','cf3dinfo',null,box),cnt=el('div','cfsgc',null,box),tab=el('div','cfchw',null,box);
  var ctx=cv.getContext('2d'),W=0,Hh=380,SC=1,yaw=0.32,pitch=0.3,drag=null,anim={stop:false},cfg={src:'q',vis:1,a:0,b:0},da=0,db=0,pairs=[],lamp={ap:0,am:0,bp:0,bm:0},run=null,res=null,stars=[],lastT=0,seq=null;CF._raf(anim);
  function size(){var r=wrap.getBoundingClientRect(),dpr=window.devicePixelRatio||1;W=Math.max(280,r.width);Hh=W<520?310:390;cv.width=W*dpr;cv.height=Hh*dpr;cv.style.height=Hh+'px';ctx.setTransform(dpr,0,0,dpr,0,0);SC=Math.min(W/2.45,Hh/1.05);stars=[];for(var i=0;i<80;i++)stars.push([Math.random()*W,Math.random()*Hh,Math.random()*1.2+0.2,Math.random()*6.3])}
  /* physics (x along the beam, Alice on the left; y away from you; z up) → screen */
  function P(p){var cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),x1=p[0]*cy-p[1]*sy,d1=p[0]*sy+p[1]*cy,y2=-p[2]*cp-d1*sp,d2=d1*cp-p[2]*sp,f=3.2/(3.2+d2);return [W/2+x1*SC*f,Hh/2+12+y2*SC*f,d2,f]}
  function dir(side,ang){return [side*XA,Math.sin(ang*D2R),Math.cos(ang*D2R)]}
  function lampPos(side,ang,s){return [side*XL,s*LO*Math.sin(ang*D2R),s*LO*Math.cos(ang*D2R)]}
  function glow(x,y,c,r,b){ctx.save();ctx.shadowColor=c;ctx.shadowBlur=b||12;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.restore()}
  function label(p,t,col,font,al){var q=P(p);ctx.fillStyle=col;ctx.font=font||'12px ui-monospace,monospace';ctx.textAlign=al||'center';ctx.fillText(t,q[0],q[1]);ctx.textAlign='left'}
  function line(a,b,col,w,dash){var p=P(a),q=P(b);ctx.save();ctx.strokeStyle=col;ctx.lineWidth=w||1;if(dash)ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();ctx.restore()}
  function arrowHead(a,b,col,sz){var p=P(a),q=P(b),dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,h=(sz||9)*q[3];ctx.save();ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(q[0]+ux*h*0.4,q[1]+uy*h*0.4);ctx.lineTo(q[0]-ux*h-uy*h*0.55,q[1]-uy*h+ux*h*0.55);ctx.lineTo(q[0]-ux*h+uy*h*0.55,q[1]-uy*h-ux*h*0.55);ctx.closePath();ctx.fill();ctx.restore()}
  /* one analyser: a ring across the beam, its setting arrow, and the + and − lamps behind it */
  function analyser(side,ang,who,ltr){var x=side*XA,pts=[],i;for(i=0;i<=64;i++){var t=i/64*2*Math.PI;pts.push(P([x,RR*Math.sin(t),RR*Math.cos(t)]))}
   ctx.save();ctx.beginPath();pts.forEach(function(q,j){if(j)ctx.lineTo(q[0],q[1]);else ctx.moveTo(q[0],q[1])});ctx.closePath();ctx.fillStyle=CFP.rgba('acc',.10);ctx.fill();ctx.strokeStyle=CFP.rgba('t2',.85);ctx.lineWidth=2.2;ctx.stroke();ctx.restore();
   for(i=0;i<8;i++){var t2=i*45*D2R;line([x,RR*Math.sin(t2),RR*Math.cos(t2)],[x,RR*1.12*Math.sin(t2),RR*1.12*Math.cos(t2)],CFP.rgba('t2',.6),1.2)}
   var d=dir(side,ang),tp=[x,RR*0.95*d[1],RR*0.95*d[2]],bt=[x,-RR*0.95*d[1],-RR*0.95*d[2]];line(bt,[x,0,0],CFP.err,3);line([x,0,0],tp,CFP.acc,3.2);arrowHead([x,0,0],tp,CFP.acc,10);
   [['p',1,CFP.acc,'+'],['m',-1,CFP.err,'−']].forEach(function(k){var lp=lampPos(side,ang,k[1]),q=P(lp),fl=lamp[(side<0?'a':'b')+k[0]];line([x,RR*0.95*k[1]*d[1],RR*0.95*k[1]*d[2]],lp,k[1]>0?CFP.rgba('acc',.25):CFP.rgba('err',.25),1,[3,4]);
    ctx.save();ctx.globalAlpha=0.35+0.65*fl;glow(q[0],q[1],k[2],(5+5*fl)*q[3],8+18*fl);ctx.restore();ctx.fillStyle=CFP.s0;ctx.font='bold '+Math.round(10*q[3])+'px ui-monospace,monospace';ctx.textAlign='center';ctx.fillText(k[3],q[0],q[1]+3.5*q[3]);ctx.textAlign='left'});
   label([x,0,RR+0.17],who,CFP.t1,'bold 12px ui-monospace,monospace');label([x,0,-RR-0.2],ltr+' = '+Math.round(ang)+'°',CFP.t1,'bold 13px ui-monospace,monospace')}
  function ppos(side,ang,s,u){var ux=Math.min(1,u/0.6);if(u<=0.6)return [side*XA*ux,0,0];var v=(u-0.6)/0.4;return [side*(XA+(XL-XA)*v),s*LO*Math.sin(ang*D2R)*v,s*LO*Math.cos(ang*D2R)*v]}
  function frame(ts){if(anim.stop)return;if(!W){requestAnimationFrame(frame);return}var dt=lastT?Math.min(0.05,(ts-lastT)/1000):0.016;lastT=ts;ctx.clearRect(0,0,W,Hh);
   var g=ctx.createRadialGradient(W/2,Hh/2,10,W/2,Hh/2,Math.max(W,Hh)/1.2);g.addColorStop(0,CFP.rgba('acc',.25));g.addColorStop(1,CFP.rgba('s0',0));ctx.fillStyle=g;ctx.fillRect(0,0,W,Hh);
   stars.forEach(function(s){ctx.fillStyle=CFP.rgba('t2',(0.2+0.2*Math.sin(ts/900+s[3])));ctx.fillRect(s[0],s[1],s[2],s[2])});
   da+=(cfg.a-da)*Math.min(1,dt*7);db+=(cfg.b-db)*Math.min(1,dt*7);for(var k in lamp)lamp[k]=Math.max(0,lamp[k]-dt*3);
   line([-XL-0.06,0,0],[XL+0.06,0,0],CFP.rgba('acc',.2),1,[4,6]);
   /* the pairs in flight: joined by a faint thread until they reach the analysers */
   var now=performance.now(),hc=cfg.src==='h'?CFP.t1:CFP.t2;
   pairs.forEach(function(p){var u=(now-p.t0)/p.dur;if(u<0||u>1)return;var a=ppos(-1,p.a,p.A,u),b=ppos(1,p.b,p.B,u);if(u<0.6){ctx.save();ctx.globalAlpha=0.18;line(a,b,cfg.src==='h'?CFP.t1:CFP.t2,1);ctx.restore()}
    var qa=P(a),qb=P(b);glow(qa[0],qa[1],u<0.6?hc:p.A>0?CFP.acc:CFP.err,2.4*qa[3],8);glow(qb[0],qb[1],u<0.6?hc:p.B>0?CFP.acc:CFP.err,2.4*qb[3],8)});
   analyser(-1,da,'ALICE','a');analyser(1,db,'BOB','b');
   /* the source */
   var c0=P([0,0,0]),pu=0.5+0.5*Math.sin(ts/260),col=cfg.src==='h'?CFP.t1:CFP.t2,sg=ctx.createRadialGradient(c0[0]-3,c0[1]-3,1,c0[0],c0[1],16*c0[3]);sg.addColorStop(0,CFP.t1);sg.addColorStop(0.35,col);sg.addColorStop(1,CFP.rgba('s0',0));
   ctx.fillStyle=sg;ctx.beginPath();ctx.arc(c0[0],c0[1],(14+3*pu)*c0[3],0,7);ctx.fill();label([0,0,-0.17],cfg.src==='h'?'hidden instructions':cfg.vis<1?'noisy pairs · V = '+cfg.vis:'entangled pairs',cfg.src==='h'?CFP.t1:CFP.t2,'11px ui-monospace,monospace');
   ctx.fillStyle=CFP.rgba('s0',.65);ctx.fillRect(10,10,212,26);ctx.fillStyle=CFP.t1;ctx.font='bold 12px ui-monospace,monospace';ctx.fillText('θ = |a − b| = '+Math.round(th(da,db))+'°',18,28);
   ctx.fillStyle=CFP.rgba('t2',.75);ctx.font='10px ui-monospace,monospace';ctx.textAlign='right';ctx.fillText('not to scale: the labs are 1.3 km apart',W-10,Hh-10);ctx.textAlign='left';
   requestAnimationFrame(frame)}
  function tally(){if(!res){cnt.innerHTML='';return}var n=res.pp+res.pm+res.mp+res.mm,sm=res.pp+res.mm,pc=function(v){return n?Math.round(v/n*100)+'%':'–'};
   cnt.innerHTML='<div><span>Pairs measured</span><b>'+n+'</b></div><div class="u"><span>Same (++ or −−)</span><b>'+sm+' · '+pc(sm)+'</b></div><div class="d"><span>Opposite (+− or −+)</span><b>'+(n-sm)+' · '+pc(n-sm)+'</b></div><div><span>Correlation E</span><b>'+(n?sgn((2*sm-n)/n):'–')+'</b></div>'}
  function table(){if(!seq){tab.innerHTML='';return}var s=seq.s,L=[['a, b',s[0],s[2]],['a, b′',s[0],s[3]],['a′, b',s[1],s[2]],['a′, b′',s[1],s[3]]],S=seq.E.length===4?seq.E[0]-seq.E[1]+seq.E[2]+seq.E[3]:null,aS=S==null?0:Math.abs(S);
   tab.innerHTML='<table class="cftab cfcht"><tr><th>Settings</th>'+L.map(function(l){return '<td>'+l[0]+'</td>'}).join('')+'</tr><tr><th>Angles</th>'+L.map(function(l){return '<td>'+l[1]+'°, '+l[2]+'°</td>'}).join('')+'</tr><tr><th>E measured</th>'+L.map(function(l,i){return '<td'+(seq.k===i?' class="cur"':'')+'>'+(seq.E[i]!=null?sgn(seq.E[i]):seq.k===i?'…':'')+'</td>'}).join('')+'</tr></table>'+
    '<div class="cfchs"><span>S = E(a,b) − E(a,b′) + E(a′,b) + E(a′,b′)</span><b>'+(S==null?'…':'|S| = '+aS.toFixed(2))+'</b><i><em style="width:'+Math.min(100,aS/3*100)+'%;background:'+(aS>2?CFP.ok:CFP.t1)+'"></em><u style="left:'+(2/3*100)+'%"><small>2 · local limit</small></u><u class="t" style="left:'+(2*Math.SQRT2/3*100)+'%"><small>2√2</small></u></i></div>'}
  function step(){if(!run||anim.stop)return;var now=performance.now(),dt=Math.min(0.5,(now-run.last)/1000);run.last=now;run.el+=dt;
   var want=Math.min(run.N,Math.floor(run.el/run.spawnT*run.N));while(run.made<want){var o=run.list[run.made];pairs.push({t0:now+Math.random()*30,dur:run.fly,A:o[0],B:o[1],a:cfg.a,b:cfg.b});run.made++}
   pairs=pairs.filter(function(p){if(now-p.t0<p.dur)return true;var k=(p.A>0?'p':'m')+(p.B>0?'p':'m');res[k]++;lamp[p.A>0?'ap':'am']=1;lamp[p.B>0?'bp':'bm']=1;return false});tally();
   if(run.made>=run.N&&!pairs.length){var r=run;run=null;if(r.done)r.done(res);return}setTimeout(step,30)}
  function fire(N,done,fast){if(run)return;pairs=[];N=N||400;res={pp:0,pm:0,mp:0,mm:0};tally();run={N:N,made:0,el:0,spawnT:fast?1.1:1.9,fly:fast?650:900,last:performance.now(),list:outcomes(cfg,N),done:done};step()}
  function chshRun(s,N,done){if(run||seq&&seq.on)return;seq={s:s.slice(),E:[],k:0,on:true};table();var pr=[[s[0],s[2]],[s[0],s[3]],[s[1],s[2]],[s[1],s[3]]];
   (function nx(){if(anim.stop)return;if(seq.k>=4){seq.on=false;var S=seq.E[0]-seq.E[1]+seq.E[2]+seq.E[3];table();if(done)done({E:seq.E.slice(),S:S});return}
    cfg.a=pr[seq.k][0];cfg.b=pr[seq.k][1];table();setTimeout(function(){if(anim.stop)return;fire(N,function(r){var n=r.pp+r.pm+r.mp+r.mm;seq.E.push((r.pp+r.mm-r.pm-r.mp)/n);seq.k++;table();nx()},true)},450)})()}
  cv.addEventListener('pointerdown',function(e){drag=[e.clientX,e.clientY,yaw,pitch];try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  cv.addEventListener('pointermove',function(e){if(!drag)return;yaw=Math.max(-1.3,Math.min(1.3,drag[2]+(e.clientX-drag[0])*0.008));pitch=Math.max(-0.9,Math.min(1.25,drag[3]+(e.clientY-drag[1])*0.008))});
  function up(){drag=null}cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.style.touchAction='none';
  setTimeout(function(){size();requestAnimationFrame(frame)},0);try{new ResizeObserver(size).observe(wrap)}catch(e){}
  info.innerHTML='<b>Drag to rotate.</b> The source in the middle fires pairs to Alice (left) and Bob (right). Each analyser measures spin along its arrow and lights its <b style="color:var(--acc,#f0a63a)">+</b> or <b style="color:var(--err,#ef6a5b)">−</b> lamp. The faint thread joins the two halves of a pair until they are measured.';
  return {set:function(c){if(run||seq&&seq.on)return;cfg=Object.assign({},cfg,c);if(cfg.chsh){cfg.a=cfg.chsh[0];cfg.b=cfg.chsh[2]}pairs=[];res=null;seq=null;tally();table()},fire:fire,chsh:chshRun,busy:function(){return !!run||!!(seq&&seq.on)},say:function(h){info.innerHTML=h},cfg:function(){return cfg}}}

 CF.K.chsh=function(card,B,rec){el('div','cfprompt',card.p,B);var M=chsh(B),ctl=el('div','cf3dctl',null,B);
  if(card.mode==='lab'){var L={src:'q',vis:1,a:0,a2:90,b:45,b2:135},SRC={q:['q',1],n:['q',0.65],h:['h',1]};
   ctl.innerHTML='<label class="cfsl cfchsrc"><span>Source</span><select><option value="q">Entangled pairs (the singlet)</option><option value="n">Noisy entangled pairs (visibility 0.65)</option><option value="h">Hidden instructions (a local theory)</option></select></label>'+
    '<div class="cfchsl"></div><div class="cf3dbtns"><button type="button" class="cfbtn pri cfchf">Fire 400 pairs at a and b</button><button type="button" class="cfbtn cfchc">Run a CHSH test (a, a′, b, b′)</button></div>';
   var sb=ctl.querySelector('.cfchsl'),sel=ctl.querySelector('select');
   [['a','Alice: angle a'],['a2','Alice: second angle a′'],['b','Bob: angle b'],['b2','Bob: second angle b′']].forEach(function(p){var r=el('div','cfsl','<label><span>'+p[1]+'</span><b></b></label><input type="range" min="0" max="180" step="5" value="'+L[p[0]]+'">',sb),inp=r.querySelector('input'),bb=r.querySelector('b');
    function upd(){L[p[0]]=+inp.value;bb.textContent=L[p[0]]+'°';if(p[0]==='a'||p[0]==='b')M.set({a:L.a,b:L.b})}inp.oninput=upd;upd()});
   function src(){var s=SRC[sel.value];L.src=s[0];L.vis=s[1];M.set({src:L.src,vis:L.vis,a:L.a,b:L.b})}sel.onchange=src;src();
   ctl.querySelector('.cfchf').onclick=function(){if(M.busy())return;M.set({src:L.src,vis:L.vis,a:L.a,b:L.b});M.fire(400,function(r){var n=r.pp+r.pm+r.mp+r.mm,E=(r.pp+r.mm-r.pm-r.mp)/n,t=th(L.a,L.b);
     M.say('<b>Done.</b> '+(r.pp+r.mm)+' of '+n+' pairs came out the same, so E = '+sgn(E)+'. '+(L.src==='h'?'Hidden instructions predict P(same) = θ/180° = '+(t/180).toFixed(2)+', so E = '+sgn(2*t/180-1)+'.':'Quantum mechanics predicts E = −'+(L.vis<1?L.vis+' × ':'')+'cos '+t+'° = '+sgn(-L.vis*Math.cos(t*D2R))+'.'))})};
   ctl.querySelector('.cfchc').onclick=function(){if(M.busy())return;var s=[L.a,L.a2,L.b,L.b2];M.set({src:L.src,vis:L.vis,chsh:s});M.chsh(s,400,function(r){var p=Math.abs(Schsh(L.src,L.vis,s));M.say('<b>CHSH done.</b> |S| = '+Math.abs(r.S).toFixed(2)+' (the rule predicts '+p.toFixed(2)+'). '+(Math.abs(r.S)>2?'That beats 2: no local theory can do it.':'That is within the local limit of 2, so it proves nothing about locality.'))})};
   return {}}
  var s=card.shot,box=el('div','cfopts',null,ctl),sel=-1,fired=!!rec.ok,fb=el('div','cfexp',null,ctl),fb2=el('div','cf3dbtns','<button type="button" class="cfbtn pri cffire" disabled>LOCKED · Commit your prediction first</button>',ctl),fbtn=fb2.querySelector('button'),go=s.cfg.chsh?'Run the CHSH test (4 × 400 pairs)':'Fire 400 pairs';M.set(s.cfg);
  el('div','cfpt','YOUR PREDICTION',box);s.o.forEach(function(t,i){var b=el('button','cfopt',t,box);b.type='button';b.onclick=function(){if(fired)return;sel=i;[].forEach.call(box.querySelectorAll('.cfopt'),function(x){x.classList.toggle('sel',x===b)});fbtn.disabled=false;fbtn.textContent=go}});
  if(fired){fbtn.disabled=false;fbtn.textContent='Run it again';box.querySelectorAll('.cfopt')[s.a].classList.add('good');fb.innerHTML=s.why}
  var inst={manual:function(go){inst._go=go}};
  fbtn.onclick=function(){if(M.busy()||(sel<0&&!fired))return;fbtn.disabled=true;M.set(s.cfg);var after=function(r){fbtn.disabled=false;fbtn.textContent='Run it again';
    if(r&&r.S!=null)M.say('<b>Done.</b> |S| = '+Math.abs(r.S).toFixed(2)+(Math.abs(r.S)>2?': more than 2, so no local hidden-variable theory can explain these pairs.':': not more than 2, so a local theory could explain these results.'));
    else if(r){var n=r.pp+r.pm+r.mp+r.mm;M.say('<b>Done.</b> '+(r.pp+r.mm)+' of '+n+' pairs came out the same: E = '+sgn((r.pp+r.mm-r.pm-r.mp)/n)+'.')}
    if(fired)return;fired=true;var ok=sel===s.a;if(!ok){rec.w=(rec.w||0)+1;save()}
    [].forEach.call(box.querySelectorAll('.cfopt'),function(x,i){if(i===s.a)x.classList.add('good');else if(i===sel)x.classList.add('meh')});
    fb.innerHTML=(ok?'<b>Your prediction was spot on.</b> ':'<b>Not what you predicted, and that\'s exactly why physicists run experiments.</b> ')+s.why+'<p class="cfsmall">With 400 pairs per setting the counts wobble by a percent or so from run to run, like a real Bell test.</p>';if(inst._go)inst._go(ok?'<b>Prediction confirmed.</b>':'<b>Experiment done.</b> Now you know.')};
   if(s.cfg.chsh)M.chsh(s.cfg.chsh,400,after);else M.fire(400,after)};
  return inst};
 /* the briefing's sneak peek: a loop of demo runs, ending each lap with a full CHSH test */
 CF.K.chsh.demo=function(box,c,alive){var M=chsh(box),runs=[{cfg:{src:'q',vis:1,a:0,b:0},t:'Alice and Bob both at 0°. Watch the lamps: every pair comes out opposite.'},{cfg:{src:'q',vis:1,a:0,b:60},t:'Bob turns to 60°. Now a quarter of the pairs come out the same.'},{cfg:{src:'q',vis:1,a:0,b:90},t:'At 90° apart the two sides look completely unrelated.'},{cfg:{src:'q',vis:1,chsh:[0,90,45,135]},t:'A full CHSH test on entangled pairs: four settings, one number. Local theories can never beat 2.'},{cfg:{src:'h',vis:1,chsh:[0,90,45,135]},t:'The same test with pairs that carry hidden instructions. Watch |S|.'}],k=0;
  (function nx(){if(!alive())return;var r=runs[k%runs.length];k++;M.set(r.cfg);M.say('<b>Demo run '+k+':</b> '+r.t+' On Day '+c.days.length+' you\'ll predict every result first.');
   var after=function(res){if(res&&res.S!=null)M.say('<b>Demo run '+k+':</b> |S| = '+Math.abs(res.S).toFixed(2)+(Math.abs(res.S)>2?', beyond anything a local theory allows.':', right at the local limit.')+' On Day '+c.days.length+' you\'ll predict it first.');setTimeout(nx,1800)};
   if(r.cfg.chsh)M.chsh(r.cfg.chsh,200,after);else M.fire(200,after)})()};
 CF.chsh=chsh;CF.chshS=Schsh;CF.chshE=Ecorr;
 var css=document.createElement('style');css.textContent='.cfchw:empty{display:none}.cfcht td.cur{color:var(--t1,#ecebe8)}.cfchs{border:1px solid var(--hl2,rgba(255,255,255,.12));border-radius:12px;padding:10px 12px;margin:8px 0;display:grid;grid-template-columns:1fr auto;gap:6px 10px;align-items:center}.cfchs span{font-size:12px;color:var(--t2,#a7a9ad)}.cfchs b{font:800 18px ui-monospace,monospace;color:var(--t1,#ecebe8)}'+
  '.cfchs i{grid-column:1/-1;position:relative;height:10px;border-radius:10px;background:var(--acc-dim,rgba(var(--acc-rgb,240,166,58),.14));margin:4px 0 18px}.cfchs em{display:block;height:100%;border-radius:10px;transition:width .4s}.cfchs u{position:absolute;top:-4px;bottom:-4px;width:2px;background:var(--err,#ef6a5b);text-decoration:none}.cfchs u.t{background:var(--acc,#f0a63a)}.cfchs u small{position:absolute;top:100%;left:50%;transform:translateX(-50%);white-space:nowrap;font:10px ui-monospace,monospace;color:var(--t2,#a7a9ad);margin-top:3px}'+
  '.cfchsl{display:grid;grid-template-columns:1fr 1fr;gap:8px 16px;margin:10px 0}.cfchsrc select{width:100%;background:var(--s0,#0b0c0e);color:var(--t1,#ecebe8);border:1px solid var(--acc-line,rgba(var(--acc-rgb,240,166,58),.45));border-radius:8px;padding:7px;margin-top:4px}.cfchsrc{display:block}.cfpeek .cfpk3d .cfchw{display:none}@media (max-width:560px){.cfchsl{grid-template-columns:1fr}.cfcht{font-size:12px}.cfcht th,.cfcht td{padding:5px 6px;white-space:normal}}';document.head.appendChild(css);
})();
