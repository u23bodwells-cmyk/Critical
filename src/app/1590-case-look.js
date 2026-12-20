/* ===== Case files look: a dense lab-instrument skin over every level's project ===== */
/* Purely visual. Behind the case file a slow field of the level's own equations drifts upwards, with a turning
   atom schematic and a wave packet crossing the bottom. Under the header runs a telemetry strip: live status, the
   case's session code, a ticker of physical constants and your lab-notebook results, a clock and an oscilloscope
   trace. Panels get instrument corner brackets, 3D models and graphs get a viewport bar with the real frame rate
   and canvas size, every card gets a reference code, and the case file's hero gets a breakdown of what's inside.
   Nothing here changes how a card works: it watches the overlay and decorates what's there, and it all ignores
   clicks (pointer-events: none) and stays out of the text the cards and tests read. Reduced motion: still frames. */
(function(){
 var EQ={
  1:['E = hf','λ = h/p','hf = φ + KE<sub>max</sub>','Eₙ = −13.6/n² eV','1/λ = R(1/n₁² − 1/n₂²)','λ(nm) = 1240/E(eV)','p = E/c','E = mc²'],
  2:['−(ħ²/2m)ψ″ + Vψ = Eψ','Eₙ = n²h²/8mL²','ψₙ = √(2/L) sin(nπx/L)','T ≈ e^(−2κa)','κ = √(2m(V − E))/ħ','∫|ψ|² dx = 1','P = |ψ|² dx','⟨x⟩ = ∫x|ψ|² dx'],
  3:['[x̂, p̂] = iħ','p̂ = −iħ d/dx','Eₙ = (n + ½)ħω','â†|n⟩ = √(n+1) |n+1⟩','ΔA ΔB ≥ ½|⟨[Â, B̂]⟩|','⟨A⟩ = ⟨ψ|Â|ψ⟩','e^(iθ) = cos θ + i sin θ','f = ΔE/h'],
  4:['L² = l(l+1)ħ²','L_z = mħ','j = l ± ½','ψ(1,2) = −ψ(2,1)','E⁽¹⁾ = ⟨ψ₀|V̂|ψ₀⟩','Δl = ±1, Δm = 0, ±1','⟨r⟩ = (a₀/2)[3n² − l(l+1)]','2n² electrons per shell'],
  5:['ρ = Σ pᵢ|ψᵢ⟩⟨ψᵢ|','Tr ρ² ≤ 1','|Φ⁺⟩ = (|00⟩ + |11⟩)/√2','H = (X + Z)/√2','E² = (pc)² + (mc²)²','(iγ^μ∂_μ − m)ψ = 0','α ≈ 1/137','2ⁿ amplitudes'],
  6:['φ(p) = (2πħ)^(−½) ∫ψ(x) e^(−ipx/ħ) dx','R + T = 1','κ = k tan ka','j = (ħ/m) Im(ψ*ψ′)','T ≈ e^(−2∫κ dx)','∫e^(−ax²) dx = √(π/a)','ΔxΔp = ħ/2','u″ = [l(l+1)/r² − 2/r − E] u'],
  7:['K = ∫𝒟x e^(iS/ħ)','δS = 0','|S| ≤ 2√2','S = −Tr ρ ln ρ','∂_μ j^μ = 0','Γ = (2π/ħ)|V_fi|² ρ(E)','γ = i∮⟨n|∇n⟩·dR','E(a, b) = −cos θ']};
 var GEN=['iħ ∂ψ/∂t = Ĥψ','⟨ψ|ψ⟩ = 1','|ψ⟩ = Σ cₙ|n⟩','ΔxΔp ≥ ħ/2','P = |⟨a|ψ⟩|²','ħ = 1.0546 × 10⁻³⁴ J s'];
 var CONST=[['ħ','1.0546 × 10⁻³⁴ J s'],['h','6.626 × 10⁻³⁴ J s'],['c','2.998 × 10⁸ m/s'],['e','1.602 × 10⁻¹⁹ C'],['mₑ','9.109 × 10⁻³¹ kg'],['mₚ','1.673 × 10⁻²⁷ kg'],['a₀','0.0529 nm'],['α','1/137.04'],['k_B','1.381 × 10⁻²³ J/K'],['hc','1240 eV nm']];
 var KIND={derive:'PROOF',fit:'DATA FIT',calc:'CALCULATION',draw:'SKETCH',explain:'WRITE-UP',plot:'EXPLORER',shoot:'SOLVER',think:'APPROACH',choice:'DECISION',T:'EXHIBIT'};
 var X=null,bg=null,bx=null,tel=null,wv=null,wx=null,cur=null,items=[],orbs=0,loop=false,lastBg=0,lastTxt=0,fr=[],t0=Date.now(),pend=false,reduce=false;
 try{reduce=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
 function E(s){return CF.esc(s)}
 function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return ('0000'+(h>>>0).toString(16).toUpperCase()).slice(-4)}
 function caseNow(){var t=X&&X.querySelector('.cfcode'),m=t&&t.textContent.match(/CASE FILE (\S+)/);if(!m)return null;for(var i=0;i<CASES.length;i++)if(CASES[i].code===m[1])return CASES[i];return null}
 function isOpen(){return !!X&&X.classList.contains('open')&&!document.hidden}

 /* ---------- the background: equations, an atom schematic and a wave packet ---------- */
 function seed(c){var L=(c&&EQ[c.level])||EQ[3],all=L.concat(L,GEN);items=all.map(function(t,i){return {t:t.replace(/<\/?sub>/g,''),x:Math.random(),y:Math.random(),v:6+Math.random()*12,s:12+Math.round(Math.random()*9),it:i%3===0,w:0}})}
 function sizeBg(){if(!bg)return false;var W=X.clientWidth,H=X.clientHeight,d=Math.min(1.25,window.devicePixelRatio||1);if(bg._w===W&&bg._h===H)return true;bg._w=W;bg._h=H;bg.width=Math.round(W*d);bg.height=Math.round(H*d);bx.setTransform(d,0,0,d,0,0);items.forEach(function(q){q.w=0});return true}
 function drawBg(ts,dt){if(!sizeBg())return;var W=bg._w,H=bg._h,ph=W<600,col=Math.min(W,860),c0=(W-col)/2,c1=c0+col;bx.clearRect(0,0,W,H);
  items.forEach(function(q){q.y-=q.v*dt/H;if(q.y<-0.06){q.y=1.04;q.x=Math.random()}bx.font=(q.it?'italic ':'')+q.s+'px "Cambria Math",Cambria,Georgia,serif';if(!q.w)q.w=bx.measureText(q.t).width;
   var x=q.x*(W-q.w),y=q.y*H,mid=x+q.w>c0&&x<c1;bx.fillStyle='rgba(126,200,255,'+(ph?0.045:mid?0.04:0.085)+')';bx.fillText(q.t,x,y)});
  /* atom schematic, half off the top-right corner */
  var R=Math.min(W,H)*(ph?0.32:0.24),ax=W-R*0.55,ay=R*0.75;orbs+=dt*0.25;bx.save();bx.translate(ax,ay);bx.lineWidth=1;
  for(var k=0;k<3;k++){var a=orbs*(0.6+k*0.25)+k*2.1;bx.save();bx.rotate(k*Math.PI/3);bx.strokeStyle='rgba(95,212,255,0.09)';bx.beginPath();bx.ellipse(0,0,R,R*0.32,0,0,Math.PI*2);bx.stroke();
   bx.fillStyle='rgba(126,249,255,0.28)';bx.beginPath();bx.arc(R*Math.cos(a),R*0.32*Math.sin(a),2.2,0,7);bx.fill();bx.restore()}
  bx.fillStyle='rgba(255,181,71,0.22)';bx.beginPath();bx.arc(0,0,4,0,7);bx.fill();bx.restore();
  /* a wave packet drifting along the bottom, with its envelope dashed */
  var by=H-(ph?70:46),sp=W+300,cx=((ts/1000)*40)%sp-150,amp=ph?10:16,sg=ph?55:90;bx.strokeStyle='rgba(255,181,71,0.13)';bx.lineWidth=1.3;bx.beginPath();
  for(var px=0;px<=W;px+=3){var u=(px-cx)/sg,e=Math.exp(-u*u),yy=by-amp*e*Math.cos(px*0.12-ts/260);if(px)bx.lineTo(px,yy);else bx.moveTo(px,yy)}bx.stroke();
  bx.setLineDash([3,5]);bx.strokeStyle='rgba(255,181,71,0.07)';bx.beginPath();for(var p2=0;p2<=W;p2+=4){var u2=(p2-cx)/sg,y2=by-amp*Math.exp(-u2*u2);if(p2)bx.lineTo(p2,y2);else bx.moveTo(p2,y2)}bx.stroke();bx.setLineDash([]);
  bx.strokeStyle='rgba(95,212,255,0.08)';bx.beginPath();bx.moveTo(0,by);bx.lineTo(W,by);bx.stroke();
  /* a slow scan line */
  if(!reduce){var sy=((ts/1000)*28)%(H+120)-60,g=bx.createLinearGradient(0,sy-40,0,sy+40);g.addColorStop(0,'rgba(95,212,255,0)');g.addColorStop(0.5,'rgba(95,212,255,0.035)');g.addColorStop(1,'rgba(95,212,255,0)');bx.fillStyle=g;bx.fillRect(0,sy-40,W,80)}}

 /* ---------- the telemetry strip ---------- */
 function ticker(c){var o=c?CF._st(c):null,a=CONST.map(function(k){return '<span><i>'+k[0]+'</i> '+k[1]+'</span>'});
  if(o)Object.keys(o.V).forEach(function(k){var v=o.V[k];a.push('<span class="nb"><i>NB</i> '+v.l+' = '+CF.fmtH(v.v)+(v.u?' '+E(v.u):'')+'</span>')});
  if(c){var n=0,d=0;c.days.forEach(function(dd,i){n+=dd.cards.length;if(o&&o.d[i])d++});a.splice(3,0,'<span class="st"><i>CASE</i> '+E(c.code)+' · '+d+'/'+c.days.length+' days solved · '+n+' cards · rigour '+CF.rigour(c)+'%</span>')}
  var h=a.join('<b>◆</b>');return h+'<b>◆</b>'+h}
 function telUpdate(){if(!tel)return;var c=caseNow(),R=CF._R(),loc='';
  if(R&&R.c===c&&c){loc='D'+(R.di+1)+' · S'+String(R.i+1).padStart(2,'0')+'/'+c.days[R.di].cards.length}else{var b=X.querySelector('.cfsub');loc=b?b.textContent.replace(/[^\w\s:·-]/g,'').trim().toUpperCase().slice(0,22):'HUB'}
  var key=(c?c.id:'')+'|'+Object.keys(c?CF._st(c).V:{}).length+'|'+(c?Object.keys(CF._st(c).d).length:0);
  if(tel._k!==key){tel._k=key;tel.querySelector('.ss').textContent='SESSION '+(c?c.code.replace('-','')+'-':'')+hash((c?c.id:'')+today())}
  tel.querySelector('.lc').textContent=loc;var n=new Date(),el=Math.floor((Date.now()-t0)/1000);
  tel.querySelector('.ck').textContent=String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0')+':'+String(n.getSeconds()).padStart(2,'0')+' · T+'+String(Math.floor(el/60)).padStart(2,'0')+':'+String(el%60).padStart(2,'0')}
 function drawWave(ts){if(!wv)return;var W=wv.clientWidth||90,H=wv.clientHeight||16,d=Math.min(2,window.devicePixelRatio||1);if(wv.width!==Math.round(W*d)){wv.width=Math.round(W*d);wv.height=Math.round(H*d)}wx.setTransform(d,0,0,d,0,0);wx.clearRect(0,0,W,H);
  wx.strokeStyle='rgba(95,212,255,0.25)';wx.beginPath();wx.moveTo(0,H/2);wx.lineTo(W,H/2);wx.stroke();wx.strokeStyle=CFK().acc;wx.lineWidth=1.2;wx.shadowColor=CFK().acc;wx.shadowBlur=4;wx.beginPath();
  for(var x=0;x<=W;x++){var t=x/W*12+ts/300,y=H/2-H*0.36*(0.6*Math.sin(t)+0.3*Math.sin(2.7*t+1)+0.1*Math.sin(7.3*t))*Math.exp(-Math.pow((x/W-0.5)*1.6,2));if(x)wx.lineTo(x,y);else wx.moveTo(x,y)}wx.stroke();wx.shadowBlur=0}

 /* ---------- one loop for all of it, about 15 frames a second for the background ---------- */
 function tick(ts){if(!isOpen()){loop=false;return}fr.push(ts);while(fr.length&&ts-fr[0]>1000)fr.shift();
  if(ts-lastBg>66){var dt=lastBg?Math.min(0.2,(ts-lastBg)/1000):0.066;lastBg=ts;drawBg(ts,dt);drawWave(ts)}
  if(ts-lastTxt>500){lastTxt=ts;telUpdate();}
  requestAnimationFrame(tick)}
 function start(){if(!isOpen())return;var c=caseNow();if(c!==cur||!items.length){cur=c;seed(c);tel&&(tel._k=null)}
  if(reduce){sizeBg();drawBg(0,0);drawWave(0);telUpdate();return}if(!loop){loop=true;lastBg=0;requestAnimationFrame(tick)}}

 /* ---------- decorating what's on screen ---------- */
 function vbar(lab,extra){var d=document.createElement('div');d.className='cfvbar';d.setAttribute('aria-hidden','true');d.innerHTML='<span class="lv">● LIVE</span><span>'+lab+'</span><em></em>'+(extra||'')+'<span class="fp"></span>';return d}
 function hud(){var d=document.createElement('div');d.className='cfhud';d.setAttribute('aria-hidden','true');d.innerHTML='<i class="a"></i><i class="b"></i><i class="c"></i><i class="d"></i><s class="rx"></s><s class="ry"></s>';return d}
 function stats(c,live){var k={},dn={},n=0,shots=0,mins=0,o=live?CF._st(c):null;function add(t,ok){k[t]=(k[t]||0)+1;if(ok)dn[t]=(dn[t]||0)+1}
  c.days.forEach(function(d,di){mins+=d.mins||0;d.cards.forEach(function(cd,i){var r=o&&o.s['d'+di+'c'+i],ok=!!(r&&r.ok);n++;add(cd.k,ok);add('*',ok);if(cd.shot){shots++;add('shot',ok)}})});
  var spec=[['*',live?'STEPS LOGGED':'STEPS'],['derive','PROOFS'],['calc','CALCULATIONS'],['fit','DATA FITS'],['draw','SKETCHES'],['explain','WRITE-UPS'],['shot','LIVE EXPERIMENTS']];
  function cell(r){var t=k[r[0]]||0,d=dn[r[0]]||0;if(!live)return '<div><b>'+t+'</b><span>'+r[1]+'</span></div>';return '<div class="'+(t&&d>=t?'full':'')+'"><b>'+d+'<small>/'+t+'</small></b><span>'+r[1]+'</span><s><u style="width:'+(t?d/t*100:0)+'%"></u></s></div>'}
  var tm=live?CF.timeOn(c):0,m=Math.round(tm/60),tl=m<60?m+'<small>m</small>':Math.floor(m/60)+'<small>h</small>'+String(m%60).padStart(2,'0');
  var cells=spec.map(cell).join('')+(live?'<div><b>'+tl+'</b><span>TIME LOGGED</span></div>':'<div><b>'+(mins/60).toFixed(1)+'</b><span>HOURS</span></div>');
  var bars=c.days.map(function(d,i){var on=o&&o.d[i];return '<i'+(on?' class="dn"':'')+' style="height:'+Math.round(30+70*d.cards.length/Math.max.apply(null,c.days.map(function(x){return x.cards.length})))+'%" title="Day '+(i+1)+'"></i>'}).join('');
  var d=document.createElement('div');d.className='cfstats'+(live?' live':'');if(!live)d.setAttribute('aria-hidden','true');
  d.innerHTML=(live?'<div class="cfsgt">DELIVERABLES</div>':'')+'<div class="cfsg">'+cells+'</div><div class="cfsx"><div class="cfspk"><span>'+(live?'DAYS FILED':'LOAD BY DAY')+'</span><div>'+bars+'</div></div><div class="cfbc"><span>FILE '+E(c.code)+'-'+hash(c.id)+' · CLEARANCE L'+c.level+'</span><div></div></div></div>';return d}
 function decorate(){pend=false;if(!X)return;var c=caseNow(),R=CF._R();if(c!==cur&&isOpen()){cur=c;seed(c);if(tel)tel._k=null}
  var k=X.querySelector('.cfcard .cfkick');if(k&&!k.querySelector('.cfref')&&R&&c&&R.c===c){var s=document.createElement('span');s.className='cfref';s.setAttribute('aria-hidden','true');var card=c.days[R.di].cards[R.i];s.textContent='REF '+c.code+'/D'+(R.di+1)+'/S'+String(R.i+1).padStart(2,'0')+' · '+hash(c.id+R.di+'.'+R.i);k.appendChild(s)}
  [].forEach.call(X.querySelectorAll('.cf3d'),function(w){if(w._lk)return;w._lk=1;w.appendChild(hud());var cv=w.querySelector('canvas'),bar=vbar('3D VIEWPORT · DRAG TO ROTATE','<span class="sz"></span>');w.parentNode.insertBefore(bar,w);
   var sz=bar.querySelector('.sz');function upd(){if(cv)sz.textContent=Math.round(cv.clientWidth)+'×'+Math.round(cv.clientHeight)}setTimeout(upd,60);try{new ResizeObserver(upd).observe(w)}catch(e){}});
  [].forEach.call(X.querySelectorAll('.cfgraph'),function(g){if(g._lk)return;g._lk=1;var card=R&&c&&R.c===c?c.days[R.di].cards[R.i]:null,lab=card?(KIND[card.k]||'PLOT'):'PLOT';g.appendChild(hud());var b=vbar(lab+' · VECTOR PLOT'+(card&&card.data?' · '+card.data.length+' DATA POINTS':''));var fp=b.querySelector('.fp');fp&&fp.remove();if(card&&card.par)b.insertAdjacentHTML('beforeend','<span class="sz">'+card.par.length+' PARAMETER'+(card.par.length===1?'':'S')+'</span>');g.parentNode.insertBefore(b,g)});
  [].forEach.call(X.querySelectorAll('.cfpad'),function(g){if(g._lk)return;g._lk=1;g.appendChild(hud())});
  var hero=X.querySelector('.cfbody .cfhero');if(hero&&c&&!hero.querySelector('.cfstats')&&!hero.querySelector('.cfstamp.ok')&&(X.querySelector('.cfdays')||X.querySelector('.cfpeek')))hero.appendChild(stats(c,!!X.querySelector('.cfdays')));
  start()}
 function soon(){if(!pend){pend=true;setTimeout(decorate,30)}}
 function attach(x){X=x;/* drifting equations are off in the console look: no background canvas */bg=null;bx=null;
  tel=document.createElement('div');tel.className='cftel';tel.setAttribute('aria-hidden','true');tel.innerHTML='<span class="lv">● SECURE LINK</span><span class="ss"></span><span class="lc"></span><div class="tk"></div><canvas class="wv"></canvas><span class="ck"></span>';
  var h=x.querySelector('.cfh');if(h&&h.nextSibling)x.insertBefore(tel,h.nextSibling);else x.appendChild(tel);wv=tel.querySelector('.wv');wx=wv.getContext('2d');
  new MutationObserver(soon).observe(x,{childList:true,subtree:true});new MutationObserver(function(){if(isOpen())soon()}).observe(x,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',function(){if(isOpen())start()});soon()}
 function find(){var x=document.getElementById('cfx');if(x&&x!==X)attach(x)}
 new MutationObserver(find).observe(document.body,{childList:true});find();

 var css=document.createElement('style');css.textContent=`
.cfbgfx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.cfh,.cftel,.cfbody{position:relative}
.cftel{display:flex;align-items:center;gap:14px;height:24px;padding:0 16px;border-bottom:1px solid rgba(var(--acc-rgb,240,166,58),.18);background:linear-gradient(90deg,rgba(4,10,24,.92),rgba(8,22,46,.85),rgba(4,10,24,.92));font:10px/24px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.1em;color:var(--t2,#a7a9ad);white-space:nowrap;overflow:hidden;pointer-events:none;flex:none}
.cftel .lv,.cfvbar .lv{color:var(--ok,#5fc48a);animation:cfblink 1.6s steps(2,start) infinite}.cftel .ss{color:var(--acc,#f0a63a)}.cftel .lc{color:var(--acc,#f0a63a)}.cftel .ck{color:var(--t1,#ecebe8)}
.cftel .tk{flex:1;min-width:0;overflow:hidden;mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);-webkit-mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}
.cftel .tk>div{display:inline-block;animation:cftick 90s linear infinite}.cftel .tk span{margin:0 2px}.cftel .tk i{font-style:normal;color:var(--acc,#f0a63a)}.cftel .tk .nb i{color:var(--ok,#5fc48a)}.cftel .tk .st i{color:var(--acc,#f0a63a)}.cftel .tk b{color:rgba(var(--acc-rgb,240,166,58),.35);margin:0 10px;font-weight:400}.cftel .tk sup{font-size:8px;line-height:0}
.cftel .wv{width:90px;height:16px;flex:none}
@keyframes cftick{from{transform:translateX(0)}to{transform:translateX(-50%)}}@keyframes cfblink{to{visibility:hidden}}
.cfkick:before{content:"";display:inline-block;vertical-align:1px;width:7px;height:7px;margin-right:9px;background:var(--acc,#f0a63a);box-shadow:0 0 8px var(--acc,#f0a63a)}
.cfcard .cfkick{display:flex;align-items:center;gap:0 10px;flex-wrap:wrap}.cfcard .cfkick:before{margin:0}.cfcard .cfkick:after{content:"";order:2;flex:1 1 40px;height:1px;background:linear-gradient(90deg,rgba(var(--acc-rgb,240,166,58),.5),rgba(var(--acc-rgb,240,166,58),0));min-width:20px}
.cfref{order:3;font-size:10px;letter-spacing:.1em;color:var(--t2,#a7a9ad);border:1px solid rgba(var(--acc-rgb,240,166,58),.25);border-radius:var(--r1,3px);padding:1px 6px;background:rgba(var(--acc-rgb,240,166,58),.05)}
.cfhero,.cfpanel,.cfnb,.cfday,.cfmodel,.cfdv,.cflearn,.cfrstats div{--cfc:rgba(var(--acc-rgb,240,166,58),.75)}
.cfhero,.cfpanel,.cfnb,.cfday{background-image:linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc));background-repeat:no-repeat;background-size:14px 2px,2px 14px,14px 2px,2px 14px,14px 2px,2px 14px,14px 2px,2px 14px;background-position:0 0,0 0,100% 0,100% 0,0 100%,0 100%,100% 100%,100% 100%}
.cfhero{background-color:rgba(10,30,62,.72);box-shadow:inset 0 0 80px rgba(var(--acc-rgb,240,166,58),.06),0 0 0 1px rgba(var(--acc-rgb,240,166,58),.06)}
.cfhero:after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(255,255,255,.018) 0 1px,transparent 1px 3px);border-radius:inherit}
.cfpanel,.cfnb{background-color:rgba(7,18,38,.78)}.cfday{background-color:rgba(7,18,38,.78);padding-right:96px}
.cfday:after{content:"";position:absolute;right:14px;top:16px;width:64px;height:16px;opacity:.45;background:repeating-linear-gradient(90deg,var(--t2,#a7a9ad) 0 1px,transparent 1px 3px,var(--t2,#a7a9ad) 3px 5px,transparent 5px 6px,var(--t2,#a7a9ad) 6px 7px,transparent 7px 10px)}
.cfday.dn:after{background:repeating-linear-gradient(90deg,var(--ok,#5fc48a) 0 1px,transparent 1px 3px,var(--ok,#5fc48a) 3px 5px,transparent 5px 6px,var(--ok,#5fc48a) 6px 7px,transparent 7px 10px)}
.cfday.lk{background-color:rgba(7,18,38,.6)}.cfday.lk:before{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(135deg,rgba(var(--acc-rgb,240,166,58),.045) 0 8px,transparent 8px 16px)}
.cfday.op{--cfc:var(--acc,#f0a63a)}.cfday.dn{--cfc:var(--ok,#5fc48a)}
.cfnb dl{counter-reset:nb}.cfnb dt{counter-increment:nb}.cfnb dt:before{content:counter(nb,decimal-leading-zero) " ";font:10px ui-monospace,monospace;color:var(--t3,#6e7177)}
.cfnb .cfpt:first-child:after{content:"▌";margin-left:4px;color:var(--acc,#f0a63a);animation:cfblink 1s steps(2,start) infinite}
.cfbar{height:7px;border-radius:var(--r1,3px);-webkit-mask-image:repeating-linear-gradient(90deg,#000 0 14px,transparent 14px 17px);mask-image:repeating-linear-gradient(90deg,#000 0 14px,transparent 14px 17px)}
.cfbar i{box-shadow:0 0 10px rgba(124,92,255,.8)}
.cfopts{counter-reset:cfo}.cfopt{position:relative;padding-left:46px}.cfopt:before{counter-increment:cfo;content:counter(cfo,upper-alpha);position:absolute;left:12px;top:11px;width:22px;height:22px;border:1px solid rgba(var(--acc-rgb,240,166,58),.45);border-radius:var(--r1,3px);font:700 12px/20px ui-monospace,monospace;text-align:center;color:var(--acc,#f0a63a);background:rgba(var(--acc-rgb,240,166,58),.06)}
.cfopt.good:before{border-color:var(--ok,#5fc48a);color:var(--ok,#5fc48a)}.cfopt.sel:before{border-color:#a78bff;color:#c9b8ff}
.cfnum{position:relative;padding:20px 12px 12px;border:1px solid rgba(var(--acc-rgb,240,166,58),.28);border-radius:var(--r2,6px);background:linear-gradient(180deg,rgba(var(--acc-rgb,240,166,58),.07),rgba(6,16,31,.6));max-width:420px}
.cfnum:before{content:"▸ INPUT CHANNEL · NUMERIC";position:absolute;left:12px;top:5px;font:9px ui-monospace,monospace;letter-spacing:.16em;color:var(--acc,#f0a63a)}
.cfnum span{font:600 13px ui-monospace,monospace;border:1px solid rgba(var(--acc-rgb,240,166,58),.3);border-radius:var(--r2,6px);padding:4px 8px;background:rgba(var(--acc-rgb,240,166,58),.06)}.cfnum span:empty{display:none}
.cfnum input{box-shadow:inset 0 0 18px rgba(var(--acc-rgb,240,166,58),.08)}
.cfprompt{position:relative}
.cfder li{background-image:linear-gradient(90deg,rgba(var(--acc-rgb,240,166,58),.06),transparent 40%)}
.cfmodel{position:relative;background:linear-gradient(135deg,rgba(var(--acc-rgb,240,166,58),.08),rgba(124,92,255,.05))}.cfmodel:after{content:"VERIFIED";position:absolute;right:10px;top:8px;font:800 10px ui-monospace,monospace;letter-spacing:.2em;color:var(--ok,#5fc48a);border:2px solid rgba(95,196,138,.6);border-radius:var(--r1,3px);padding:1px 6px;transform:rotate(4deg);opacity:.8}
.cfvbar{display:flex;align-items:center;gap:12px;margin:0;padding:4px 10px;border:1px solid rgba(var(--acc-rgb,240,166,58),.3);border-bottom:none;border-radius:var(--r2,6px) 12px 0 0;background:linear-gradient(90deg,rgba(18,48,90,.85),rgba(7,18,38,.85));font:10px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.12em;color:var(--t2,#a7a9ad);white-space:nowrap;overflow:hidden;pointer-events:none}
.cfvbar em{flex:1;height:1px;background:repeating-linear-gradient(90deg,rgba(var(--acc-rgb,240,166,58),.4) 0 2px,transparent 2px 6px)}.cfvbar .fp,.cfvbar .sz{color:var(--acc,#f0a63a)}
.cfvbar+.cf3d,.cfvbar+.cfgraph{border-top-left-radius:0;border-top-right-radius:0}
.cf3d,.cfgraph,.cfpad{position:relative}
.cfhud{position:absolute;inset:0;pointer-events:none}.cfhud i{position:absolute;width:18px;height:18px;border:2px solid rgba(var(--acc-rgb,240,166,58),.7)}
.cfhud .a{left:6px;top:6px;border-right:0;border-bottom:0}.cfhud .b{right:6px;top:6px;border-left:0;border-bottom:0}.cfhud .c{left:6px;bottom:6px;border-right:0;border-top:0}.cfhud .d{right:6px;bottom:6px;border-left:0;border-top:0}
.cfhud .rx{position:absolute;left:30px;right:30px;top:0;height:6px;background:repeating-linear-gradient(90deg,rgba(var(--acc-rgb,240,166,58),.4) 0 1px,transparent 1px 20px)}
.cfhud .ry{position:absolute;top:30px;bottom:30px;left:0;width:6px;background:repeating-linear-gradient(0deg,rgba(var(--acc-rgb,240,166,58),.4) 0 1px,transparent 1px 20px)}
.cfpad .cfhud i{border-color:rgba(var(--acc-rgb,240,166,58),.55)}.cfpad .cfhud .rx,.cfpad .cfhud .ry{display:none}
.cfstats{position:relative;z-index:1;margin-top:16px;border-top:1px dashed rgba(var(--acc-rgb,240,166,58),.3);padding-top:14px;display:grid;grid-template-columns:1fr 240px;gap:14px}
.cfstats.live{grid-template-columns:1fr 240px}.cfsgt{grid-column:1/-1;font:700 10px ui-monospace,monospace;letter-spacing:.18em;color:var(--acc,#f0a63a);margin-bottom:-6px}
.cfsg b small{font-size:12px;color:var(--t2,#a7a9ad);text-shadow:none;margin-left:1px}.cfsg s{display:block;height:3px;margin-top:5px;background:rgba(var(--acc-rgb,240,166,58),.15);text-decoration:none;border-radius:var(--r1,3px);overflow:hidden}.cfsg s u{display:block;height:100%;background:var(--acc,#f0a63a);text-decoration:none}
.cfsg .full{border-color:rgba(95,196,138,.5)}.cfsg .full b{color:var(--ok,#5fc48a);text-shadow:0 0 12px rgba(95,196,138,.4)}.cfsg .full s u{background:var(--ok,#5fc48a)}
.cfspk i.dn{background:linear-gradient(180deg,var(--ok,#5fc48a),rgba(95,196,138,.25)) !important}
.cfsg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.cfsg div{border:1px solid rgba(var(--acc-rgb,240,166,58),.22);border-radius:var(--r2,6px);padding:7px 9px;background:rgba(4,10,24,.45)}
.cfsg b{display:block;font:700 20px ui-monospace,monospace;color:var(--acc,#f0a63a);text-shadow:0 0 12px rgba(var(--acc-rgb,240,166,58),.4)}.cfsg span{font:9px ui-monospace,monospace;letter-spacing:.14em;color:var(--t2,#a7a9ad)}
.cfsx{display:flex;flex-direction:column;gap:10px}.cfsx span{font:9px ui-monospace,monospace;letter-spacing:.14em;color:var(--t2,#a7a9ad)}
.cfspk>div{display:flex;align-items:flex-end;gap:5px;height:46px;margin-top:4px;border-bottom:1px solid rgba(var(--acc-rgb,240,166,58),.35)}.cfspk i{flex:1;background:linear-gradient(180deg,var(--acc,#f0a63a),rgba(31,182,255,.25));border-radius:var(--r1,3px) 2px 0 0}.cfspk i:last-child{background:linear-gradient(180deg,var(--acc,#f0a63a),rgba(var(--acc-rgb,240,166,58),.25))}
.cfbc>div{height:24px;margin-top:4px;opacity:.6;background:repeating-linear-gradient(90deg,var(--t1,#ecebe8) 0 2px,transparent 2px 3px,var(--t1,#ecebe8) 3px 4px,transparent 4px 7px,var(--t1,#ecebe8) 7px 10px,transparent 10px 11px,var(--t1,#ecebe8) 11px 12px,transparent 12px 15px)}
.cfframe:after{content:"";position:absolute;inset:8px;pointer-events:none;--cfc:rgba(var(--acc-rgb,240,166,58),.85);background-image:linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc));background-repeat:no-repeat;background-size:20px 2px,2px 20px,20px 2px,2px 20px,20px 2px,2px 20px,20px 2px,2px 20px;background-position:0 0,0 0,100% 0,100% 0,0 100%,0 100%,100% 100%,100% 100%}
.cfplay{position:relative}
.cffoot .cfmain{background:linear-gradient(180deg,#1b8fd8,#1458a0);border:1px solid rgba(var(--acc-rgb,240,166,58),.55);box-shadow:0 0 18px rgba(31,182,255,.35),inset 0 1px 0 rgba(255,255,255,.18);font:700 14px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.14em;text-transform:uppercase}
.cffoot .cfhb,.cffoot .cfback{font:600 13px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.08em}
.cfthinkh{font:600 13px ui-monospace,monospace;letter-spacing:.06em}
@media (min-width:900px) and (max-width:1179px){.cfplay:before{content:"";position:absolute;left:-26px;top:20px;bottom:160px;width:10px;pointer-events:none;background:repeating-linear-gradient(180deg,rgba(var(--acc-rgb,240,166,58),.35) 0 1px,transparent 1px 12px),repeating-linear-gradient(180deg,rgba(var(--acc-rgb,240,166,58),.6) 0 1px,transparent 1px 60px);background-size:6px 100%,10px 100%;background-repeat:no-repeat}}
.cflearn:before{content:"";position:absolute;inset:6px;pointer-events:none;z-index:1;--cfc:rgba(var(--acc-rgb,240,166,58),.8);background-image:linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc)),linear-gradient(var(--cfc),var(--cfc));background-repeat:no-repeat;background-size:14px 2px,2px 14px,14px 2px,2px 14px,14px 2px,2px 14px,14px 2px,2px 14px;background-position:0 0,0 0,100% 0,100% 0,0 100%,0 100%,100% 100%,100% 100%}
@media (max-width:760px){.cfhero>.cfkick{padding-right:118px}.cftel{gap:10px;padding:0 10px}.cftel .ss,.cftel .tk,.cftel .lv{display:none}.cftel .lc{flex:1;overflow:hidden;text-overflow:ellipsis}.cftel .wv{width:60px}
 .cfstats{grid-template-columns:1fr}.cfsg{grid-template-columns:repeat(4,1fr)}.cfsg b{font-size:16px}.cfsg span{font-size:8px;letter-spacing:.06em}.cfday{padding-right:14px}.cfday:after{display:none}.cfvbar{font-size:9px;gap:8px}.cfvbar .sz{display:none}.cfref{font-size:9px}}
@media (max-width:560px){.cffoot .cfmain{font-size:12px;letter-spacing:.06em}.cffoot .cfhb{font-size:12px;letter-spacing:0;padding:10px 12px}}
@media (prefers-reduced-motion:reduce){.cftel .tk>div,.cftel .lv,.cfvbar .lv,.cfnb .cfpt:first-child:after{animation:none}}
@media print{.cfbgfx,.cftel,.cfvbar,.cfhud,.cfstats,.cfref{display:none !important}}
`;document.head.appendChild(css);
})();
