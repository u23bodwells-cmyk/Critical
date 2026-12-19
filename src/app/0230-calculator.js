/* ===== scientific calculator (button next to ?) ===== */
/* Natural display like a school scientific calculator: the expression is a tree of rows. A row is an array of
   items: strings (digits, operators, 'sin(' and so on) or templates {t:'frac'|'sqrt'|'root'|'pow'|'sci', s:[rows]}.
   Values are {v:float, n:int, d:int} (n/d set while the answer is exactly a fraction). No eval anywhere. */
var CALC=(function(){
 var deg=true,ans={v:0,n:0,d:1},hist=[],justEq=false,E=[],cur={r:E,i:0},lastE=null,dmode='frac',shift=false;
 var SY={m:'syntax'},MA={m:'math'},EM={m:'empty'},MAXS=9007199254740991;
 function isT(x){return x&&typeof x==='object'}
 function isDig(x){return typeof x==='string'&&/^[0-9.]$/.test(x)}
 function isOpen(x){return typeof x==='string'&&/\($/.test(x)}
 function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){var t=a%b;a=b;b=t}return a||1}
 /* ---------- exact-where-possible arithmetic ---------- */
 function F(v){if(!isFinite(v))throw MA;return {v:v,n:null,d:null}}
 function X(n,d,fv){if(Number.isSafeInteger(n)&&Number.isSafeInteger(d)&&d!==0){if(d<0){n=-n;d=-d}var g=gcd(n,d);n/=g;d/=g;return {v:n/d,n:n,d:d}}return F(fv)}
 function sm(x,y){var r=x*y;return Math.abs(r)<=MAXS?r:NaN}
 function ex2(a,b){return a.n!==null&&b.n!==null}
 function add(a,b){return ex2(a,b)?X(sm(a.n,b.d)+sm(b.n,a.d),sm(a.d,b.d),a.v+b.v):F(a.v+b.v)}
 function neg(a){return a.n!==null?{v:-a.v,n:-a.n,d:a.d}:F(-a.v)}
 function mul(a,b){return ex2(a,b)?X(sm(a.n,b.n),sm(a.d,b.d),a.v*b.v):F(a.v*b.v)}
 function div(a,b){if(b.v===0)throw MA;return ex2(a,b)?X(sm(a.n,b.d),sm(a.d,b.n),a.v/b.v):F(a.v/b.v)}
 function ipow(x,k){var r=1;for(var j=0;j<k;j++){r=sm(r,x);if(r!==r)return NaN}return r}
 function iroot(a,q){if(a.n<0&&q%2===0)return null;var rn=Math.round(Math.pow(Math.abs(a.n),1/q)),rd=Math.round(Math.pow(a.d,1/q));
  if(ipow(rn,q)!==Math.abs(a.n)||ipow(rd,q)!==a.d)return null;return X(a.n<0?-rn:rn,rd,0)}
 function powv(a,b){
  if(a.v===0&&b.v<0)throw MA;
  if(ex2(a,b)&&b.d===1&&Math.abs(b.n)<=200){var k=Math.abs(b.n),n=ipow(a.n,k),d=ipow(a.d,k),fv=Math.pow(a.v,b.v);return b.n<0?X(d,n,fv):X(n,d,fv)}
  if(ex2(a,b)&&b.d>1&&b.d<=12){var r=iroot(a,b.d);if(r)return powv(r,{v:b.n,n:b.n,d:1})}
  if(a.v<0){if(b.n!==null&&b.d%2===1){var mg=Math.pow(-a.v,b.v);return F(b.n%2?-mg:mg)}throw MA}
  return F(b.n===1&&b.d===2?Math.sqrt(a.v):Math.pow(a.v,b.v))}
 function rootv(nv,x){if(nv.v===0)throw MA;return powv(x,div({v:1,n:1,d:1},nv))}
 function fact(a){if(a.n===null||a.d!==1||a.n<0||a.n>170)throw MA;var r=1;for(var k=2;k<=a.n;k++)r*=k;return a.n<=18?{v:r,n:r,d:1}:F(r)}
 function rad(x){return deg?x*Math.PI/180:x}
 function trig(f,x){var a=x.v;if(deg){a=a%360;if(f==='tan'&&Math.abs(((a%180)+180)%180-90)<1e-12)throw MA}var r=Math[f](rad(a));if(Math.abs(r)<1e-15)r=0;return F(r)}
 function itrig(f,x){var r=Math[f](x.v);if(r!==r)throw MA;return F(deg?r*180/Math.PI:r)}
 function lg(f,x){if(x.v<=0)throw MA;return F(Math[f](x.v))}
 var FN={'sin(':function(x){return trig('sin',x)},'cos(':function(x){return trig('cos',x)},'tan(':function(x){return trig('tan',x)},
  'asin(':function(x){return itrig('asin',x)},'acos(':function(x){return itrig('acos',x)},'atan(':function(x){return itrig('atan',x)},
  'ln(':function(x){return lg('log',x)},'log(':function(x){return lg('log10',x)},'√(':function(x){return rootv({v:2,n:2,d:1},x)},'exp(':function(x){return F(Math.exp(x.v))}};
 /* ---------- parser: one row at a time, templates evaluate their own rows ---------- */
 function decQ(s){if(s==='.'||(s.match(/\./g)||[]).length>1)throw SY;var p=s.split('.'),fr=p[1]||'',dg=(p[0]+fr).replace(/^0+/,'');
  if(dg.length>15||fr.length>15)return F(parseFloat(s));return X(parseInt(p[0]+fr||'0',10),Math.pow(10,fr.length),parseFloat(s))}
 function toks(row){var T=[],i=0;while(i<row.length){var it=row[i];
   if(isDig(it)){var s='';while(i<row.length&&isDig(row[i]))s+=row[i++];T.push({k:'n',v:decQ(s)});continue}
   T.push(isT(it)?{k:'T',n:it}:{k:it});i++}return T}
 function ev(row){if(!row.length)throw EM;var T=toks(row),p=0;
  function pk(){return T[p]&&T[p].k}
  function tt(){return T[p]&&T[p].k==='T'&&T[p].n.t}
  function starts(){var k=pk();return k==='n'||k==='('||k==='π'||k==='e'||k==='Ans'||!!FN[k]||(k==='T'&&tt()!=='pow'&&tt()!=='sci')}
  function close(){if(pk()===')')p++;else if(p<T.length)throw SY}
  function prim(){var t=T[p];if(!t)throw SY;p++;var k=t.k,v;
   if(k==='n')return t.v;if(k==='π')return F(Math.PI);if(k==='e')return F(Math.E);if(k==='Ans')return ans;
   if(k==='('){v=sum();close();return v}
   if(FN[k]){v=sum();close();return FN[k](v)}
   if(k==='T'){var n=t.n;if(n.t==='frac')return div(ev(n.s[0]),ev(n.s[1]));if(n.t==='sqrt')return rootv({v:2,n:2,d:1},ev(n.s[0]));
    if(n.t==='root')return rootv(ev(n.s[0]),ev(n.s[1]));if(n.t==='sci')return powv({v:10,n:10,d:1},ev(n.s[0]))}
   throw SY}
  function post(){var v=prim();for(;;){var k=pk(),t=tt();if(k==='!'){p++;v=fact(v)}else if(t==='pow'){v=powv(v,ev(T[p].n.s[0]));p++}
    else if(t==='sci'){v=mul(v,powv({v:10,n:10,d:1},ev(T[p].n.s[0])));p++}else if(k==='²'){p++;v=mul(v,v)}else break}return v}
  function pw(){var b=post();if(pk()==='^'){p++;return powv(b,un2())}return b}
  function un2(){if(pk()==='−'){p++;return neg(un2())}if(pk()==='+'){p++;return un2()}return pw()}
  function un(){if(pk()==='−'){p++;return neg(un())}if(pk()==='+'){p++;return un()}return pw()}
  /* implicit multiplication (2π, 3(4+1)) binds tighter than × and ÷, as on Casio: 1÷2π = 1÷(2π) */
  function imp(){var v=un();while(starts())v=mul(v,pw());return v}
  function term(){var v=imp();for(;;){var k=pk();if(k==='×'){p++;v=mul(v,imp())}else if(k==='÷'){p++;v=div(v,imp())}else break}return v}
  function sum(){var v=term();for(;;){var k=pk();if(k==='+'){p++;v=add(v,term())}else if(k==='−'){p++;v=add(v,neg(term()))}else break}return v}
  var v=sum();if(p<T.length)throw SY;return v}
 /* a typed linear string (old API, tests) becomes items */
 function strItems(s){s=String(s).replace(/\s+/g,'');var out=[],i=0,L=['asin(','acos(','atan(','sin(','cos(','tan(','ln(','log(','exp(','√(','Ans','π'];
  while(i<s.length){var m=null;for(var j=0;j<L.length;j++)if(s.substr(i,L[j].length)===L[j]){m=L[j];break}
   if(m){out.push(m);i+=m.length;continue}
   var c=s[i],mm=c==='E'&&/^E([-−]?\d+)/.exec(s.slice(i));
   if(mm){out.push({t:'sci',s:[strItems(mm[1])]});i+=mm[0].length;continue}
   if(c==='²'){out.push({t:'pow',s:[['2']]});i++;continue}
   out.push({'-':'−','*':'×','/':'÷'}[c]||c);i++}
  return out}
 /* ---------- showing answers ---------- */
 function approx(v,maxD,tol){if(!isFinite(v)||Math.abs(v)>=1e9||(v!==0&&Math.abs(v)<1e-9))return null;var x=Math.abs(v),h0=0,h1=1,k0=1,k1=0,a=x;
  for(var it=0;it<40;it++){var ai=Math.floor(a),h2=ai*h1+h0,k2=ai*k1+k0;if(k2>maxD)break;h0=h1;h1=h2;k0=k1;k1=k2;
   if(Math.abs(h1/k1-x)<=tol*Math.max(1,x))return [v<0?-h1:h1,k1];var f=a-ai;if(f<1e-18)break;a=1/f}return null}
 function ratOf(val){if(val.n!==null)return val.d<=1e6&&Math.abs(val.n)<1e15?[val.n,val.d]:null;return approx(val.v,1000,1e-13)}
 function surdOf(v){if(!isFinite(v)||v===0||v*v>1e7)return null;var r=approx(v*v,1000,1e-12);if(!r||r[0]<=0)return null;
  var N=r[0]*r[1],k=1,m=N;for(var f=2;f*f<=m;f++)while(m%(f*f)===0){m/=f*f;k*=f}
  if(m===1||m>10000)return null;var g=gcd(k,r[1]);return {sg:v<0?-1:1,k:k/g,m:m,q:r[1]/g}}
 function fmt(v){if(!isFinite(v))return v!==v?'Error':'∞';if(v===0)return '0';var a=Math.abs(v);
  if(a>=1e10||a<1e-6){var e=Math.floor(Math.log10(a)),m=v/Math.pow(10,e);if(Math.abs(m)>=9.9999999995){m/=10;e++}return String(+m.toPrecision(8)).replace('-','−')+' × 10<sup>'+(e<0?'−'+(-e):e)+'</sup>'}
  return String(+v.toPrecision(10)).replace('-','−')}
 function plain(v){var a=Math.abs(v);if(a!==0&&(a>=1e10||a<1e-6))return v.toExponential(6).replace(/\.?0+e/,'e').replace('e+','e');return String(+v.toPrecision(10))}
 function frH(a,b){return '<span class="cf"><span class="cn">'+a+'</span><span class="cd">'+b+'</span></span>'}
 var RS='<svg class="crs" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12.5 L2.5 11 L5 19 L9.5 1 L10 1" vector-effect="non-scaling-stroke"/></svg>';
 function rtH(x){return '<span class="cr">'+RS+'<span class="crb">'+x+'</span></span>'}
 /* {h: html, t: text, kind} for a value in a display mode: frac (default), dec or mixed */
 function show(val,mode){var r=ratOf(val),mi=function(x){return x<0?'−':''};
  if(r&&r[1]===1)return {h:fmt(r[0]),t:plain(r[0]),kind:'int'};
  if(r&&mode!=='dec'){var n=r[0],d=r[1],an=Math.abs(n);
   if(mode==='mixed'&&an>d){var w=Math.floor(an/d),rm=an-w*d;return {h:mi(n)+w+' '+frH(rm,d),t:(n<0?'-':'')+w+' '+rm+'/'+d,kind:'frac'}}
   return {h:mi(n)+frH(an,d),t:(n<0?'-':'')+an+'/'+d,kind:'frac'}}
  var s=!r&&surdOf(val.v);
  if(s&&mode!=='dec'){var core=(s.k>1?s.k:'')+rtH(s.m),ct=(s.k>1?s.k:'')+'√'+s.m;return {h:mi(s.sg)+(s.q>1?frH(core,s.q):core),t:(s.sg<0?'-':'')+ct+(s.q>1?'/'+s.q:''),kind:'surd'}}
  return {h:fmt(val.v),t:plain(val.v),kind:r||s?'dec2':'dec'}}
 /* ---------- drawing the expression ---------- */
 var LB={'asin(':'sin⁻¹(','acos(':'cos⁻¹(','atan(':'tan⁻¹(','×':'×','÷':'÷','+':'+','−':'−'},rows=[];
 function rr(row,c){var id=rows.push(row)-1,on=c&&c.r===row,C='<span class="cc"></span>',h='';
  if(!row.length)return '<span class="ce" data-r="'+id+'">'+(on?C:'')+'</span>';
  var bal=0;
  for(var i=0;i<row.length;i++){if(on&&c.i===i)h+=C;var it=row[i],at=' data-r="'+id+'" data-i="'+i+'"';
   if(isOpen(it))bal++;else if(it===')')bal=Math.max(0,bal-1);
   if(!isT(it))h+='<span class="ct'+(/^[+−×÷]$/.test(it)?' co':'')+'"'+at+'>'+(LB[it]||it)+'</span>';
   else if(it.t==='frac')h+='<span class="cf"'+at+'><span class="cn">'+rr(it.s[0],c)+'</span><span class="cd">'+rr(it.s[1],c)+'</span></span>';
   else if(it.t==='sqrt')h+='<span class="cr"'+at+'>'+RS+'<span class="crb">'+rr(it.s[0],c)+'</span></span>';
   else if(it.t==='root')h+='<span class="cr"'+at+'><span class="cri">'+rr(it.s[0],c)+'</span>'+RS+'<span class="crb">'+rr(it.s[1],c)+'</span></span>';
   else if(it.t==='pow')h+='<span class="cpw"'+at+'><span class="cp">'+rr(it.s[0],c)+'</span></span>';
   else if(it.t==='sci')h+='<span class="cpw"'+at+'><span class="ct">×10</span><span class="cp">'+rr(it.s[0],c)+'</span></span>'}
  if(on&&c.i===row.length)h+=C;
  while(bal-->0)h+='<span class="cg">)</span>';
  return '<span class="cw" data-r="'+id+'">'+h+'</span>'}
 function lin(row){return row.map(function(it){if(!isT(it))return it;var a=it.s.map(lin);
  return it.t==='frac'?'('+a[0]+')/('+a[1]+')':it.t==='sqrt'?'√('+a[0]+')':it.t==='root'?'('+a[0]+')√('+a[1]+')':it.t==='pow'?'^('+a[0]+')':'×10^('+a[0]+')'}).join('')}
 function clone(r){return JSON.parse(JSON.stringify(r))}
 /* ---------- editing ---------- */
 function positions(row,out){for(var i=0;i<=row.length;i++){out.push([row,i]);if(i<row.length&&isT(row[i]))row[i].s.forEach(function(s){positions(s,out)})}return out}
 function parentOf(row,base){base=base||E;for(var i=0;i<base.length;i++)if(isT(base[i]))for(var j=0;j<base[i].s.length;j++){var s=base[i].s[j];
   if(s===row)return {node:base[i],si:j,prow:base,pi:i};var q=parentOf(row,s);if(q)return q}return null}
 function empty(r){return !r.length}
 function ins(it){cur.r.splice(cur.i,0,it);if(isT(it)){var s=it.t==='pow'&&it.s[0].length?null:it.s[0];if(s)cur={r:s,i:0};else cur.i++}else cur.i++}
 function tpl(t){return {t:t,s:t==='frac'||t==='root'?[[],[]]:[[]]}}
 /* keyboard "/" turns the number (or bracket, or template) just before the cursor into the top of a fraction */
 function grab(){var r=cur.r,i=cur.i,j=i;
  while(j>0&&(r[j-1]==='!'||isT(r[j-1])&&(r[j-1].t==='pow'||r[j-1].t==='sci')))j--;
  if(j>0){var it=r[j-1];
   if(isDig(it)){while(j>0&&isDig(r[j-1]))j--}
   else if(it===')'){var dp=0;while(j>0){var t=r[j-1];j--;if(t===')')dp++;else if(isOpen(t)&&--dp===0)break}}
   else if(isT(it)||it==='π'||it==='e'||it==='Ans')j--}
  var top=r.splice(j,i-j),f={t:'frac',s:[top,[]]};r.splice(j,0,f);cur=top.length?{r:f.s[1],i:0}:{r:top,i:0}}
 function del(){var r=cur.r,i=cur.i;
  if(i>0){var it=r[i-1];if(isT(it)&&!it.s.every(empty)){var s=it.s[it.s.length-1];cur={r:s,i:s.length}}else{r.splice(i-1,1);cur.i--}return}
  var p=parentOf(r);if(!p)return;var n=p.node;
  if(n.s.every(empty)){p.prow.splice(p.pi,1);cur={r:p.prow,i:p.pi};return}
  if(p.si>0){var q=n.s[p.si-1];cur={r:q,i:q.length};return}
  if((n.t==='frac'||n.t==='sqrt')&&n.s.slice(1).every(empty)){[].splice.apply(p.prow,[p.pi,1].concat(r));cur={r:p.prow,i:p.pi};return}
  cur={r:p.prow,i:p.pi}}
 function move(k){if(k==='L'||k==='R'){var P=positions(E,[]),x=0;for(var j=0;j<P.length;j++)if(P[j][0]===cur.r&&P[j][1]===cur.i){x=j;break}
   x=Math.max(0,Math.min(P.length-1,x+(k==='L'?-1:1)));cur={r:P[x][0],i:P[x][1]};return}
  var r=cur.r,p;
  if(k==='U'&&cur.i>0&&isT(r[cur.i-1])&&/pow|sci/.test(r[cur.i-1].t)){var s0=r[cur.i-1].s[0];cur={r:s0,i:s0.length};return}
  while((p=parentOf(r))){var n=p.node;
   if((n.t==='frac'||n.t==='root')&&(k==='D'?p.si===0:p.si===1)){var t=n.s[k==='D'?1:0];cur={r:t,i:r===cur.r?Math.min(cur.i,t.length):t.length};return}
   if((n.t==='pow'||n.t==='sci')&&k==='D'){cur={r:p.prow,i:p.pi+1};return}
   r=p.prow}
  if(k==='U'&&!E.length&&hist.length){E=clone(hist[0].e);cur={r:E,i:E.length}}}
 /* a value typed back in (tapping an answer in the history) */
 function valItems(val){var r=ratOf(val),out=[],ng=val.v<0;
  if(r&&r[1]>1)out=[{t:'frac',s:[String(Math.abs(r[0])).split(''),String(r[1]).split('')]}];
  else{var s=plain(Math.abs(r?r[0]:val.v)),m=s.split('e');out=m[0].split('');if(m[1])out.push({t:'sci',s:[m[1].replace('-','−').split('')]})}
  if(ng){out.unshift('−');if(cur.i>0){out.unshift('(');out.push(')')}}return out}
 /* ---------- UI ---------- */
 var css=document.createElement('style');css.textContent=
 '.calcsheet{position:fixed;inset:0;z-index:3001;display:none;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45)}.calcsheet.open{display:flex}@media(min-width:700px){.calcsheet{align-items:center}}'+
 '.calcbox{width:100%;max-width:440px;max-height:100%;overflow-y:auto;box-sizing:border-box;background:var(--panel);color:var(--text);border-radius:var(--r3,10px) var(--r3,10px) 0 0;padding:12px 12px calc(10px + env(safe-area-inset-bottom));box-shadow:0 -8px 30px rgba(0,0,0,.25);-webkit-user-select:none;user-select:none}@media(min-width:700px){.calcbox{border-radius:20px}}'+
 '.calchd{display:flex;align-items:center;gap:8px;margin-bottom:6px}.calchd b{flex:1;font-size:18px}.calcmode{font:inherit;font-size:13px;font-weight:800;border:2px solid var(--line);background:var(--bg);color:var(--accent);border-radius:var(--r1,3px);padding:0 12px;height:36px;cursor:pointer}.calcpc{color:var(--ink,inherit);padding:0 10px;white-space:nowrap}.calcx{border:0;background:none;color:var(--muted);font-size:22px;width:44px;height:44px;cursor:pointer}'+
 '.calcscr{background:var(--bg);border:2px solid var(--line);border-radius:var(--r2,6px);padding:8px 10px;margin-bottom:8px;min-height:96px;box-sizing:border-box;overflow:hidden}'+
 '.calcexp{font-family:var(--mono);font-size:20px;line-height:1.25;white-space:nowrap;overflow-x:auto;overflow-y:hidden;min-height:34px;padding:4px 2px;cursor:text;scrollbar-width:none}.calcexp::-webkit-scrollbar{display:none}.calcexp.done{color:var(--muted)}'+
 '.calcres{font-family:var(--mono);font-size:28px;font-weight:700;text-align:right;white-space:nowrap;overflow-x:auto;min-height:40px;margin-top:2px;cursor:pointer;scrollbar-width:none}.calcres.prev{font-size:18px;font-weight:600;color:var(--muted)}.calcres.err{color:var(--bad,#c33);font-size:17px;white-space:normal}'+
 '.calcexp .cw,.calcres .cw{display:inline}.cf{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 .12em;line-height:1.15}.cf>.cn{border-bottom:2px solid currentColor;padding:0 .15em .05em;text-align:center}.cf>.cd{padding:.05em .15em 0;text-align:center}.calcexp .cf{font-size:.92em}.calcexp .cf .cf{font-size:1em}'+
 '.cr{display:inline-flex;align-items:stretch;vertical-align:middle;line-height:1.2}.crs{width:.6em;flex:none;fill:none;stroke:currentColor;stroke-width:2px;display:block;align-self:stretch;height:auto;min-height:1.1em}.crb{border-top:2px solid currentColor;padding:.08em .1em 0 .08em}.cri{font-size:.62em;align-self:flex-start;margin-right:-.3em}'+
 '.cpw{display:inline}.cp{display:inline-block;font-size:.68em;vertical-align:.75em;margin-left:.04em}.calcres .cp{font-size:.6em}.ct.co{margin:0 .12em}.cg{color:var(--faint,#888);opacity:.7}'+
 '.ce{display:inline-block;min-width:.62em;height:.95em;border:1.5px dashed var(--muted);border-radius:3px;vertical-align:middle;margin:0 .06em;box-sizing:border-box;position:relative}.ce .cc{position:absolute;left:1px;top:0;height:100%}'+
 '.cc{display:inline-block;width:2px;height:1.1em;background:var(--accent);vertical-align:middle;margin:0 -1px;animation:ccblink 1s steps(1) infinite}@keyframes ccblink{50%{opacity:0}}'+
 '.calcuse{display:flex;gap:6px;margin-bottom:8px}.calcuse button{flex:1;font:inherit;font-size:14px;font-weight:700;border-radius:var(--r2,6px);min-height:40px;padding:6px 8px;cursor:pointer;border:0;background:var(--accent);color:var(--on-accent,#fff)}.calcuse button:disabled{opacity:.4}'+
 '.calcgrid{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.calcgrid.cfn{grid-template-columns:repeat(6,1fr);gap:5px;margin-bottom:8px}'+
 '.calcgrid button{position:relative;font:inherit;font-size:18px;font-weight:600;min-height:44px;border-radius:var(--r2,6px);border:1px solid var(--line);background:var(--bg);color:var(--text);cursor:pointer;padding:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent;line-height:1}.calcgrid button:active{transform:scale(.95)}'+
 '.calcgrid.cfn button{min-height:44px;font-size:15px}.calcgrid .fn{background:var(--soft);color:var(--text)}.calcgrid .nav{background:var(--soft);color:var(--muted);font-size:14px}.calcgrid .op{background:var(--accent-bg,var(--soft));color:var(--accent);font-size:22px}'+
 '.calcgrid .eq{background:var(--accent);color:var(--on-accent,#fff);font-size:24px;grid-column:span 2}.calcgrid .clr{color:var(--bad,#c33);font-size:15px}.calcgrid .sh{color:var(--accent);font-size:12px;font-weight:800;letter-spacing:.02em}.calcsheet.shon .sh{background:var(--accent);color:var(--on-accent,#fff)}'+
 '.calcgrid .hs .km{display:block;padding-top:9px}.calcgrid .ks{position:absolute;left:0;right:0;top:3px;font-size:9.5px;font-weight:700;color:var(--accent);white-space:nowrap}.calcsheet.shon .hs{border-color:var(--accent)}.calcsheet.shon .hs .km{opacity:.35;font-size:.8em}.calcsheet.shon .hs .ks{font-size:12px}'+
 '.calcgrid button sup{font-size:.6em}.kfr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:.9;font-size:.85em}.kfr>i{font-style:normal;line-height:0}.kfr>i:first-child{border-bottom:1.5px solid currentColor;padding-bottom:2px;margin-bottom:2px}.kbx{display:inline-block;width:.5em;height:.62em;border:1.5px solid currentColor;border-radius:2px;vertical-align:middle;box-sizing:border-box;opacity:.85}sup .kbx,.ks .kbx{border-width:1px}'+
 '.calchist{margin-top:8px;display:flex;gap:6px;overflow-x:auto;scrollbar-width:thin}.calchist:empty{display:none}.chl{display:flex;flex:none;align-items:stretch;border:1px solid var(--line);border-radius:var(--r2,6px);overflow:hidden}.chl button{font-family:var(--mono);font-size:14px;border:0;background:none;color:var(--muted);min-height:40px;padding:2px 8px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;touch-action:manipulation}.chl .che{max-width:190px;text-align:left}.chl .cha{max-width:120px;color:var(--text);font-weight:700;background:var(--soft)}'+
 '.calcpill{font-size:16px}';document.head.appendChild(css);
 var BX='<i class="kbx"></i>',KF='<span class="kfr"><i>'+BX+'</i><i>'+BX+'</i></span>';
 /* [label, key, class, shift label, shift key] */
 var KFN=[['SHIFT','SHIFT','sh'],['◀','L','nav'],['▲','U','nav'],['▼','D','nav'],['▶','R','nav'],['S⇔D','SD','fn','a b/c','MIX'],
  [KF,'FRAC','fn'],['√'+BX,'SQRT','fn','ⁿ√'+BX,'ROOT'],['x²','SQ','fn','x³','CUBE'],['x<sup>'+BX+'</sup>','POW','fn'],['(','(','fn'],[')',')','fn'],
  ['sin','sin(','fn','sin⁻¹','asin('],['cos','cos(','fn','cos⁻¹','acos('],['tan','tan(','fn','tan⁻¹','atan('],['ln','ln(','fn','eˣ','EXP'],['log','log(','fn','10ˣ','TENX'],['x⁻¹','INV','fn']];
 var KN=[['π','π','fn'],['e','e','fn'],['n!','!','fn'],['(−)','NEG','fn'],['Ans','Ans','fn'],
  ['7','7'],['8','8'],['9','9'],['DEL','DEL','clr'],['AC','AC','clr'],
  ['4','4'],['5','5'],['6','6'],['×','×','op'],['÷','÷','op'],
  ['1','1'],['2','2'],['3','3'],['+','+','op'],['−','−','op'],
  ['0','0'],['.','.'],['×10<sup>'+BX+'</sup>','X10','fn'],['=','=','eq']];
 var AR={FRAC:'Fraction',SQRT:'Square root',POW:'Power',X10:'Times ten to the power',SD:'Switch fraction and decimal',L:'Left',R:'Right',U:'Up',D:'Down',NEG:'Negative'};
 function kb(k){return '<button type="button" class="'+(k[2]||'')+(k[3]?' hs':'')+'" data-k="'+k[1]+'"'+(k[4]?' data-sk="'+k[4]+'"':'')+' aria-label="'+(AR[k[1]]||k[0].replace(/<[^>]+>/g,''))+'">'+(k[3]?'<span class="ks">'+k[3]+'</span>':'')+'<span class="km">'+k[0]+'</span></button>'}
 var sh=document.createElement('div');sh.className='calcsheet';
 sh.innerHTML='<div class="calcbox" role="dialog" aria-modal="true" aria-label="Calculator"><div class="calchd"><b>Calculator</b><button class="calcmode calcpc" type="button" data-pc="paste" title="Paste a number (Ctrl+V)">Paste</button><button class="calcmode calcpc" type="button" data-pc="copy" title="Copy the answer (Ctrl+C)">Copy</button><button class="calcmode" type="button" title="Angle unit">DEG</button><button class="calcx" type="button" aria-label="Close">✕</button></div><div class="calcscr"><div class="calcexp" aria-live="polite"></div><div class="calcres" title="Tap to switch fraction / decimal (S⇔D)">0</div></div><div class="calcuse"><button type="button" data-u="use">Use answer ↵</button></div><div class="calcgrid cfn">'+KFN.map(kb).join('')+'</div><div class="calcgrid cnum">'+KN.map(kb).join('')+'</div><div class="calchist"></div></div>';
 document.body.appendChild(sh);
 var exEl=sh.querySelector('.calcexp'),resEl=sh.querySelector('.calcres'),useB=sh.querySelector('[data-u=use]'),histEl=sh.querySelector('.calchist'),modeB=sh.querySelector('.calcmode'),target=null,last=null,lastShow=null;
 function err(e){return e===MA?'Maths error (e.g. ÷ 0 or √ of a negative)':e===EM?'Fill in the empty box':'Check the brackets and signs'}
 function render(){rows=[];
  if(justEq&&lastE){exEl.innerHTML=rr(lastE,null);exEl.className='calcexp done'}else{exEl.innerHTML=rr(E,cur);exEl.className='calcexp'}
  var c=exEl.querySelector('.cc');if(c){var a=exEl.getBoundingClientRect(),b=c.getBoundingClientRect();if(b.right>a.right-6)exEl.scrollLeft+=b.right-a.right+24;else if(b.left<a.left+4)exEl.scrollLeft-=a.left-b.left+24}
  if(justEq&&last){lastShow=show(last,dmode);resEl.innerHTML=lastShow.h;resEl.className='calcres'}
  else if(!E.length){resEl.innerHTML='0';resEl.className='calcres prev'}
  else{try{resEl.innerHTML='= '+show(ev(E),'frac').h}catch(_){resEl.innerHTML='…'}resEl.className='calcres prev'}
  histEl.innerHTML=hist.slice(justEq?1:0,(justEq?1:0)+6).map(function(h,k){k+=justEq?1:0;return '<div class="chl"><button type="button" class="che" data-h="'+k+'" title="Use this calculation again">'+rr(h.e,null)+'</button><button type="button" class="cha" data-h="'+k+'" title="Put this answer in">= '+h.s+'</button></div>'}).join('');
  updUse()}
 var preview=render;
 function equals(){if(justEq||!E.length)return;try{var v=ev(E);ans=v;last=v;dmode='frac';hist.unshift({e:clone(E),v:v,s:show(v,'frac').t});hist=hist.slice(0,8);justEq=true;lastE=E;E=[];cur={r:E,i:0};render()}
  catch(e){resEl.textContent=err(e);resEl.className='calcres err'}}
 function edit(atStart){if(!justEq)return;justEq=false;if(lastE){E=lastE;cur={r:E,i:atStart?0:E.length}}}
 function fresh(cont){if(!justEq)return;justEq=false;E=cont?['Ans']:[];cur={r:E,i:E.length}}
 function sd(mix){if(!justEq){if(!E.length)return;equals();if(!justEq)return;dmode=mix?'mixed':'dec'}else dmode=mix?(dmode==='mixed'?'frac':'mixed'):(dmode==='dec'?'frac':'dec');render()}
 function press(k){var s=shift;if(k!=='SHIFT'){shift=false;sh.classList.remove('shon')}
  if(k==='SHIFT'){shift=!s;sh.classList.toggle('shon',shift);return}
  if(k==='AC'){E=[];cur={r:E,i:0};justEq=false;lastE=null;last=null;render();return}
  if(k==='='){again();return}
  if(k==='SD'||k==='MIX'){sd(k==='MIX');return}
  if(/^[LRUD]$/.test(k)){if(justEq){if(k==='U'&&!E.length&&hist.length){justEq=false;E=clone(hist[0].e);cur={r:E,i:E.length}}else edit(k==='R')}else move(k);render();return}
  if(k==='DEL'){if(justEq)edit();else del();render();return}
  fresh(/^(×|÷|\+|−|!|SQ|CUBE|POW|INV|X10|KFRAC)$/.test(k));
  if(k==='KFRAC')grab();
  else if(k==='FRAC'||k==='SQRT'||k==='ROOT')ins(tpl(k==='FRAC'?'frac':k==='SQRT'?'sqrt':'root'));
  else if(k==='SQ'||k==='CUBE')ins({t:'pow',s:[[k==='SQ'?'2':'3']]});
  else if(k==='INV')ins({t:'pow',s:[['−','1']]});
  else if(k==='POW')ins(tpl('pow'));
  else if(k==='X10')ins(tpl('sci'));
  else if(k==='EXP'){ins('e');ins(tpl('pow'))}
  else if(k==='TENX'){ins('1');ins('0');ins(tpl('pow'))}
  else if(k==='NEG')ins('−');
  else ins(k);
  render()}
 function key(b){var k=shift&&b.dataset.sk?b.dataset.sk:b.dataset.k;press(k)}
 [].forEach.call(sh.querySelectorAll('.calcgrid'),function(g){g.addEventListener('click',function(e){var b=e.target.closest('button');if(b)key(b)})});
 sh.querySelector('.calcbox').addEventListener('mousedown',function(e){if(e.target.closest('button'))e.preventDefault()});
 resEl.onclick=function(){if(justEq&&last)sd(false)};
 /* tapping the expression puts the cursor there */
 exEl.addEventListener('click',function(e){var t=e.target.closest('[data-r]');if(justEq){edit();render();t=null}
  if(!t||!exEl.contains(t)){cur={r:E,i:E.length};render();return}
  var row=rows[+t.getAttribute('data-r')];if(!row){render();return}
  if(t.hasAttribute('data-i')){var i=+t.getAttribute('data-i'),b=t.getBoundingClientRect(),it=row[i];
   if(isT(it)&&t.classList.contains('cf')){var s=it.s[e.clientY<b.top+b.height/2?0:1];cur={r:s,i:s.length}}
   else cur={r:row,i:e.clientX>b.left+b.width/2?i+1:i}}
  else if(t.classList.contains('ce'))cur={r:row,i:0};
  else{var kids=t.querySelectorAll(':scope>[data-i]'),j=row.length;for(var q=0;q<kids.length;q++){var r=kids[q].getBoundingClientRect();if(e.clientX<r.left+r.width/2){j=+kids[q].getAttribute('data-i');break}}cur={r:row,i:j}}
  render()});
 histEl.addEventListener('click',function(e){var b=e.target.closest('button[data-h]');if(!b)return;var h=hist[+b.dataset.h];if(!h)return;
  if(b.classList.contains('che')){justEq=false;E=clone(h.e);cur={r:E,i:E.length}}else{fresh(false);valItems(h.v).forEach(ins)}render()});
 modeB.onclick=function(){deg=!deg;modeB.textContent=deg?'DEG':'RAD';render()};
 function close(){if(!sh.classList.contains('open'))return;sh.classList.remove('open');document.body.classList.remove('calcon');var b=back;back=null;if(sh.contains(document.activeElement))try{document.activeElement.blur()}catch(_){}
  if(b&&document.body.contains(b)&&!b.disabled&&b.getClientRects().length)try{b.focus({preventScroll:true})}catch(_){}}
 sh.querySelector('.calcx').onclick=close;sh.addEventListener('click',function(e){if(e.target===sh)close()});
 function findTarget(){var i=document.querySelector('#player.open #pBody input.numin:not([disabled])')||document.querySelector('.arn .arnum input:not([disabled])');return i||null}
 function updUse(){target=findTarget();useB.disabled=!(target&&last!==null);useB.textContent=!target?'Use answer (open a question first)':justEq&&!E.length&&last!==null?'Use answer: press = again':'Use answer ↵'}
 /* = (or Enter) straight after an answer puts that answer into the question, like Use answer */
 function again(){if(justEq&&last!==null){updUse();if(target){useB.click()}return}equals()}
 useB.onclick=function(){if(!target||last===null)return;target.value=plain(last.v);target.dispatchEvent(new Event('input',{bubbles:true}));back=null;close();try{target.focus({preventScroll:true})}catch(_){}};
 /* copy and paste: numbers from a question go straight in (1,234.5, 6.63×10⁻³⁴, 6.63e-34, −5 and whole sums like 3/4+2), and the answer copies out as a plain decimal */
 var SUPD={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-','⁺':'+'};
 function pasteText(t){t=String(t||'').replace(/[−–—]/g,'-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g,function(m){return '^'+m.split('').map(function(c){return SUPD[c]}).join('')}).replace(/\s+/g,'').replace(/(\d),(?=\d{3}(\D|$))/g,'$1');
  t=t.replace(/[×x*]10\^\(?([+-]?\d+)\)?/gi,'e$1').replace(/(\d)E([+-]?\d+)/g,'$1e$2');if(!t)return false;var n=0,keys=[];
  var m=/^(-?)(\d*\.?\d+)(?:e([+-]?\d+))?$/.exec(t);
  if(m){if(m[1])keys.push('−');m[2].split('').forEach(function(c){keys.push(c)});if(m[3]){keys.push('X10');m[3].replace('+','').split('').forEach(function(c){keys.push(c==='-'?'−':c)});keys.push('R')}}
  else{var fr=0;t.split('').forEach(function(c){if(fr&&!/[0-9.]/.test(c)){keys.push('R');fr=0}if(c==='/'){keys.push('KFRAC');fr=1;return}if(c==='×'||c==='·'){keys.push('×');return}if(/^[0-9.+()]$/.test(c))keys.push(c);else if(c==='e'&&keys.length&&/[0-9]/.test(keys[keys.length-1])){keys.push('×');keys.push('e')}else if(KM[c]&&!/^(ArrowLeft|ArrowRight|ArrowUp|ArrowDown|Backspace)$/.test(c))keys.push(KM[c]);else if(c==='π')keys.push('π')})}
  if(!keys.some(function(k){return /[0-9πe]/.test(k)}))return false;keys.forEach(function(k){press(k);n++});return n>0}
 function pcFlash(b,txt){if(!b)return;var o=b.dataset.o||(b.dataset.o=b.textContent);b.textContent=txt;clearTimeout(b._t);b._t=setTimeout(function(){b.textContent=o},1400)}
 function copyAns(){var v=last!==null&&justEq?plain(last.v):'';if(!v)try{if(E.length){var q=ev(E);v=plain(q.v!=null?q.v:q)}}catch(_){}return v}
 function writeClip(v,done){var ok=function(){done(true)},fb=function(){try{var ta=document.createElement('textarea');ta.value=v;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();var r=document.execCommand('copy');ta.remove();done(r)}catch(_){done(false)}};
  try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(v).then(ok,fb);else fb()}catch(_){fb()}}
 [].forEach.call(sh.querySelectorAll('.calcpc'),function(b){b.onclick=function(){
  if(b.dataset.pc==='copy'){var v=copyAns();if(!v){pcFlash(b,'Nothing yet');return}writeClip(v,function(ok){pcFlash(b,ok?'✓ Copied':'Can\'t copy')});return}
  var bad=function(){pcFlash(b,'Use Ctrl+V')};try{if(navigator.clipboard&&navigator.clipboard.readText)navigator.clipboard.readText().then(function(t){if(pasteText(t)){render();pcFlash(b,'✓ Pasted')}else pcFlash(b,'No number')},bad);else bad()}catch(_){bad()}}});
 document.addEventListener('paste',function(e){if(!sh.classList.contains('open'))return;var t='';try{t=(e.clipboardData||window.clipboardData).getData('text')}catch(_){}e.preventDefault();e.stopPropagation();if(pasteText(t))render()},true);
 document.addEventListener('copy',function(e){if(!sh.classList.contains('open'))return;var sel='';try{sel=String(getSelection())}catch(_){}if(sel)return;var v=copyAns();if(!v)return;try{e.clipboardData.setData('text/plain',v);e.preventDefault()}catch(_){}},true);
 /* while the calculator is open it gets every key first and nothing reaches the box or page behind it */
 var KM={'*':'×','x':'×','X':'×','-':'−','/':'KFRAC','÷':'÷','^':'POW','!':'!','p':'π','e':'e','ArrowLeft':'L','ArrowRight':'R','ArrowUp':'U','ArrowDown':'D','Backspace':'DEL'};
 window.addEventListener('keydown',function(e){if(!sh.classList.contains('open'))return;var k=e.key;
  if(e.ctrlKey||e.metaKey||e.altKey){if(/^[0-9.+()^!*\/x=-]$/.test(k)||k==='Backspace'||k==='Enter')e.preventDefault();e.stopPropagation();return}
  e.stopPropagation();if(k==='Tab')return;
  if(k==='Escape'){e.preventDefault();close();return}if((k==='t'||k==='T')&&!e.repeat&&!e.isComposing){e.preventDefault();close();return}
  if(k==='Enter'||k==='='){e.preventDefault();again();return}
  if(/^[0-9.+()]$/.test(k)){press(k);e.preventDefault()}else if(KM[k]){press(KM[k]);e.preventDefault()}
  else if(k.length===1||k==='Delete'||k===' ')e.preventDefault()},true);
 /* opening it takes you out of whatever box you were typing in; closing it puts you back there */
 var cbox=sh.querySelector('.calcbox'),back=null;cbox.setAttribute('tabindex','-1');cbox.style.outline='none';
 function open(){var a=document.activeElement;back=a&&a!==document.body&&!sh.contains(a)?a:null;if(back)try{back.blur()}catch(_){}sh.classList.add('open');document.body.classList.add('calcon');render();try{cbox.focus({preventScroll:true})}catch(_){}}
 /* T opens (and closes) the calculator, but not while you're typing in a box (Shift+T works there), or over another window */
 function typing(n){if(!n||n===document.body||n===document.documentElement)return false;if(n.isContentEditable)return true;var tg=n.tagName;if(tg==='TEXTAREA'||tg==='SELECT')return true;if(tg!=='INPUT')return false;return !/^(button|checkbox|radio|range|submit|reset|color|file|image)$/i.test(n.type||'text')}
 function busy(){var ds=document.querySelectorAll('[role=dialog],.shmod,.wiov');for(var i=0;i<ds.length;i++){var d=ds[i];if(d.id==='player'||d.classList.contains('calcbox'))continue;if(d.getClientRects().length&&getComputedStyle(d).visibility!=='hidden')return true}return false}
 document.addEventListener('keydown',function(e){if(e.key!=='t'&&e.key!=='T')return;if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.repeat||e.defaultPrevented)return;
  var tn=typing(e.target)?e.target:typing(document.activeElement)?document.activeElement:null;
  /* while you're typing, Shift+T still opens it in answer, number and search boxes (answers ignore capitals);
     in boxes for sentences, names or keys, Shift+T just types a capital T */
  if(tn&&!(e.shiftKey&&tn.tagName==='INPUT'&&(tn.type==='number'||tn.closest('#pBody')||/(^|\s)(numin|tyin|search)(\s|$)/.test(tn.className))))return;
  if(sh.classList.contains('open'))return;
  if(busy())return;e.preventDefault();open()});
 function mk(cls,label){var b=document.createElement('button');b.type='button';b.className=cls;b.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="2.5" width="14" height="19" rx="2.5"/><rect x="8" y="5.5" width="8" height="4" rx="1"/><path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01"/></svg>';b.title='Calculator (T, or Shift+T while typing)';b.setAttribute('aria-label',label);b.onclick=open;return b}
 var hq=document.querySelector('.hdr .askpill');if(hq)hq.parentNode.insertBefore(mk('pill calcpill','Open calculator'),hq.nextSibling);
 var lq=document.querySelector('.pask');if(lq)lq.parentNode.insertBefore(mk('psnd pcalc','Open calculator'),lq.nextSibling);
 return {parse:function(s){return ev(strItems(s)).v},open:open,close:close,set:function(x){E=strItems(x);cur={r:E,i:E.length};justEq=false;render()},eq:equals,last:function(){return last&&last.v},
  deg:function(d){deg=d;modeB.textContent=d?'DEG':'RAD'},press:press,
  /* for tests: the answer to a typed string as shown in a mode, and what the screen says */
  show:function(s,mode){return show(ev(strItems(s)),mode||'frac').t},
  screen:function(){return {expr:lin(justEq&&lastE?lastE:E),res:resEl.textContent,html:resEl.innerHTML,done:justEq}}};
})();
window.CALC=CALC;
(function(){var c=document.createElement('style');c.textContent='@media(max-width:374px){.hdr .pills{gap:4px}.hdr .pill{padding:5px 8px}.hdr .askpill,.hdr .calcpill{padding:5px 7px}}@media(max-width:340px){.hdr .brand span{display:none}}';document.head.appendChild(c)})();
