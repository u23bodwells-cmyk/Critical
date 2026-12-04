/* ===== equations: real fractions in every .eq box, a step-by-step "learn this equation" card,
   rebuilding it from memory, spaced review of equations, and number practice from the formula itself ===== */
var FX_OPS='+−-×·÷/=≈≠→←⇒±≤≥<>,;∝',FX_REL='+−-=≈≠→←⇒±≤≥<>,;∝',FX_FN=/^(ln|log|sin|cos|tan|exp|lim|max|min)$/;
function fxDec(s){return s.replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'")}
/* tokens: atoms (with their sub/sup), operators, spaces, brackets. Anything else in the HTML and we leave the box alone. */
function fxTok(html){var t=[],i=0,s=String(html),n=s.length,cur=null;
 function push(x){t.push(x);cur=null}
 while(i<n){var ch=s[i];
  if(ch==='<'){var j=s.indexOf('>',i);if(j<0)return null;var tag=s.slice(i+1,j).trim().toLowerCase(),nm=tag.replace(/^\//,'').split(/\s/)[0];
   if(nm==='sub'||nm==='sup'){if(tag[0]==='/')return null;var cl=s.indexOf('</'+nm+'>',j);if(cl<0)return null;var inner=s.slice(j+1,cl),last=t[t.length-1];
    if(!last||(last.k!=='a'&&last.k!=='c'))return null;last.h+='<'+nm+'>'+inner+'</'+nm+'>';if(nm==='sup')last.sup=inner;else last.sub=inner;i=cl+nm.length+3;cur=null;continue}
   if(nm==='br'){push({k:'br'});i=j+1;continue}
   return null}
  if(ch==='&'){var m=s.slice(i).match(/^&(nbsp|lt|gt|amp|quot|#39);/);if(m){var d=fxDec(m[0]);i+=m[0].length;if(d===' '){if(t.length&&t[t.length-1].k!=='sp')push({k:'sp'});else cur=null;continue}if(d==='<'||d==='>'){push({k:'op',c:d});continue}if(cur)cur.h+=m[0];else{cur={k:'a',h:m[0]};t.push(cur)}continue}}
  if(/\s/.test(ch)){if(t.length&&t[t.length-1].k!=='sp')push({k:'sp'});else cur=null;i++;continue}
  if('([{'.indexOf(ch)>=0){push({k:'o',c:ch});i++;continue}
  if(')]}'.indexOf(ch)>=0){push({k:'c',c:ch,h:ch});i++;continue}
  if(FX_OPS.indexOf(ch)>=0){var isOp=true;if(ch==='-'){var pv=s[i-1],nx=s[i+1];isOp=!pv||/\s/.test(pv)||!nx||/\s/.test(nx)}
   if(isOp){push({k:'op',c:ch});i++;continue}}
  if(cur){cur.h+=ch}else{cur={k:'a',h:ch};t.push(cur)}i++}
 while(t.length&&t[t.length-1].k==='sp')t.pop();while(t.length&&t[0].k==='sp')t.shift();
 return t}
/* nest brackets, then turn / and ÷ into fractions */
function fxNest(t){var root=[],st=[root],gs=[];
 for(var i=0;i<t.length;i++){var x=t[i];if(x.k==='o'){var g={k:'g',o:x.c,ch:[],c:''};st[st.length-1].push(g);st.push(g.ch);gs.push(g);continue}
  if(x.k==='c'){if(st.length<2)return null;var g2=gs.pop();g2.c=x.h;g2.sup=x.sup;st.pop();continue}st[st.length-1].push(x)}
 if(st.length!==1)return null;return fxFrac(root)}
function fxOpnd(x){return x&&(x.k==='a'||x.k==='g'||x.k==='f')}
function fxUnwrap(a){var b=a.filter(function(x){return x.k!=='sp'});if(b.length===1&&b[0].k==='g'&&!/<su[bp]>/.test(b[0].c||''))return b[0].ch;return a}
function fxFrac(items){items.forEach(function(x){if(x.k==='g')x.ch=fxFrac(x.ch)});
 var i,a=items.slice();
 for(i=1;i<a.length-1;i++){var x=a[i];if(x.k==='op'&&x.c==='/'&&a[i-1].k!=='sp'&&a[i+1].k!=='sp'&&fxOpnd(a[i-1])&&fxOpnd(a[i+1])){
  var l=i-1;while(l-1>=0&&fxOpnd(a[l-1]))l--;var r=i+1;while(r+1<a.length&&fxOpnd(a[r+1]))r++;
  var f={k:'f',n:fxUnwrap(a.slice(l,i)),d:fxUnwrap(a.slice(i+1,r+1))};a.splice(l,r-l+1,f);i=l}}
 for(i=0;i<a.length;i++){x=a[i];if(x.k==='op'&&(x.c==='÷'||x.c==='/')){
  var j=i-1;while(j>=0&&a[j].k==='sp')j--;var L=j;while(L>=0&&a[L].k!=='br'&&!(a[L].k==='op'&&FX_REL.indexOf(a[L].c)>=0))L--;L++;
  var k=i+1;while(k<a.length&&a[k].k==='sp')k++;var R=k;if(R<a.length&&a[R].k==='op'&&(a[R].c==='−'||a[R].c==='-')&&fxOpnd(a[R+1]))R++;if(R>=a.length||!fxOpnd(a[R]))continue;while(R+1<a.length&&fxOpnd(a[R+1]))R++;
  if(j<L||j<0)continue;var nn=a.slice(L,j+1);while(nn.length&&nn[0].k==='sp')nn.shift();if(!nn.length)continue;
  var f2={k:'f',n:fxUnwrap(nn),d:fxUnwrap(a.slice(k,R+1))};a.splice(L,R-L+1,f2);i=L}}
 a.forEach(function(x){if(x.k==='g'&&!x.sup&&!/<su[bp]>/.test(x.c||'')){var b=x.ch.filter(function(y){return y.k!=='sp'});if(b.length===1&&b[0].k==='f')x.bare=1}});
 return a}
function fxHas(items,k){return items.some(function(x){return x.k===k||(x.k==='g'&&fxHas(x.ch,k))||(x.k==='f'&&(fxHas(x.n,k)||fxHas(x.d,k)))})}
/* render; o.leaf(x) can replace an atom (blanks, numbers, highlights) */
function fxR(items,o){o=o||{};var out='';
 items.forEach(function(x,i){
  if(x.k==='a')out+=o.leaf?o.leaf(x):'<span class="fxa">'+x.h+'</span>';
  else if(x.k==='op')out+='<span class="fxo'+(x.c===','?' fxc':'')+'">'+x.c+'</span>';
  else if(x.k==='sp'){var p=items[i-1],q=items[i+1];if(p&&q&&p.k!=='op'&&q.k!=='op')out+='<span class="fxs"> </span>'}
  else if(x.k==='br')out+='<br>';
  else if(x.k==='g'){var tall=fxHas(x.ch,'f');if(x.bare)out+=fxR(x.ch,o);else out+='<span class="fxb'+(tall?' tall':'')+'">'+x.o+'</span>'+fxR(x.ch,o)+'<span class="fxb'+(tall?' tall':'')+'">'+String(x.c).replace(/<su[bp]>[\s\S]*$/,'')+'</span>'+((x.c||'').match(/<su[bp]>[\s\S]*$/)||[''])[0]}
  else if(x.k==='f')out+='<span class="fxf"><span class="fxn">'+fxR(x.n,o)+'</span><span class="fxd">'+fxR(x.d,o)+'</span></span>'});
 return out}
function fxUpgrade(el){if(el.dataset.fx)return;el.dataset.fx='1';try{var t=fxTok(el.innerHTML);if(!t)return;var tr=fxNest(t);if(!tr||!fxHas(tr,'f'))return;el.innerHTML=fxR(tr);el.classList.add('fxon')}catch(e){}}
(function(){var q=[],sch=false;function run(){sch=false;var list=q;q=[];list.forEach(function(n){if(!n.isConnected)return;if(n.classList&&n.classList.contains('eq'))fxUpgrade(n);if(n.querySelectorAll)[].forEach.call(n.querySelectorAll('.eq:not([data-fx])'),fxUpgrade)})}
 function add(n){if(n.nodeType!==1)return;q.push(n);if(!sch){sch=true;(window.requestAnimationFrame||setTimeout)(run)}}
 try{new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,add)})}).observe(document.body,{childList:true,subtree:true})}catch(e){}
 setTimeout(function(){add(document.body)},50)})();
/* ----- analysing a formula: its symbols, what they mean, and (when we can) a way to work it out ----- */
var FX_GREEK={'α':'alpha','β':'beta','γ':'gamma','δ':'delta','Δ':'change in','ε':'epsilon','η':'eta','θ':'theta','κ':'kappa','λ':'lambda','μ':'mu','ν':'nu','π':'pi','ρ':'rho','σ':'sigma','Σ':'sigma','τ':'tau','φ':'phi','ϕ':'phi','ω':'omega','Ω':'omega','ψ':'psi','χ':'chi','ξ':'xi'};
var FX_SUPD={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-','⁺':'+'};
function fxNorm(h){return String(h).replace(/\s+/g,'').replace(/<sup>[\s\S]*?<\/sup>/g,'')}
function fxStrip(h){var d=document.createElement('div');d.innerHTML=h;return d.textContent}
function fxPow(a){/* trailing ² or <sup>2</sup> on an atom */var h=a.h,p=null,m=h.match(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+$/);if(m){p=m[0].split('').map(function(c){return FX_SUPD[c]}).join('');h=h.slice(0,-m[0].length)}return {base:h,pow:p}}
function fxRows(cardH){var d=document.createElement('div');d.innerHTML=cardH||'';var out=[];[].forEach.call(d.querySelectorAll('.key .krow'),function(r){var s=r.querySelector('.ks'),m=r.querySelector('.km'),u=r.querySelector('.ku');if(!s||!m)return;
 String(s.innerHTML).split(/\s*(?:,|\band\b)\s*/).forEach(function(sym){if(sym.trim())out.push({h:sym.trim(),m:m.innerHTML,u:u?u.innerHTML:''})})});return out}
function fxNum(s){var t=fxStrip(s).replace(/−/g,'-').replace(/\s/g,''),m=t.match(/^(-?[0-9]*\.?[0-9]+)(?:[×x]10\^?([-−⁻0-9⁰¹²³⁴⁵⁶⁷⁸⁹]+))?/);if(!m)return null;var v=parseFloat(m[1]);if(m[2]){var e=m[2].split('').map(function(c){return FX_SUPD[c]||c}).join('').replace('−','-');v*=Math.pow(10,parseFloat(e))}return isFinite(v)?v:null}
function fxSymInfo(r){var u=r.u||'',fixed=null;if(/^\s*[-−]?\d/.test(fxStrip(u))&&!/\bto\b/.test(fxStrip(u))){fixed=fxNum(u);u=u.replace(/^\s*[-−]?[0-9.]+(\s*×\s*10(<sup>[^<]*<\/sup>|[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+))?\s*/,'')}
 var rg=fxStrip(r.u||'').match(/^\s*([-−]?[0-9.]+)\s*(?:to|–|-)\s*([0-9.]+)/);return {h:r.h,m:r.m,u:rg?'':u,fixed:fixed,lo:rg?parseFloat(rg[1].replace('−','-')):null,hi:rg?parseFloat(rg[2]):null}}
function fxSplitAtoms(items,S){/* split tight atoms like "ρg" into known symbols */var keys=Object.keys(S).sort(function(a,b){return b.length-a.length}),out=[];
 items.forEach(function(x){if(x.k==='g'){x.ch=fxSplitAtoms(x.ch,S);out.push(x);return}if(x.k==='f'){x.n=fxSplitAtoms(x.n,S);x.d=fxSplitAtoms(x.d,S);out.push(x);return}
  if(x.k!=='a'){out.push(x);return}var pw=fxPow(x),nb=fxNorm(pw.base);if(S[nb]||/^[0-9.]+$/.test(nb)||FX_FN.test(nb)){out.push(x);return}
  var rest=pw.base.replace(/<sup>[\s\S]*$/,''),sup=(pw.base.match(/<sup>[\s\S]*$/)||[''])[0],parts=[],g=0;
  while(rest.length&&g++<12){var hit=null;for(var i=0;i<keys.length;i++){var kh=S[keys[i]].h.replace(/\s+/g,'');if(rest.replace(/\s+/g,'').indexOf(kh)===0){hit=kh;break}}
   if(!hit){var nm=rest.match(/^[0-9.]+/);if(nm)hit=nm[0];else break}parts.push(hit);rest=rest.replace(/^\s+/,'').slice(hit.length)}
  if(rest.length||parts.length<2){out.push(x);return}
  parts.forEach(function(p,i){var y={k:'a',h:p};if(i===parts.length-1){y.h+=sup+(pw.pow?(x.h.match(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+$/)||[''])[0]:'');if(x.sup)y.sup=x.sup}out.push(y)})});
 return out}
function fxIndex(items,acc){acc=acc||{n:0,list:[]};items.forEach(function(x){if(x.k==='a'){x.ti=acc.n++;acc.list.push(x)}else if(x.k==='g')fxIndex(x.ch,acc);else if(x.k==='f'){fxIndex(x.n,acc);fxIndex(x.d,acc)}});return acc}
/* is this atom a variable (by its symbol key), a number, a function, or unknown? */
function fxKind(x,S){var pw=fxPow(x),nb=fxNorm(pw.base);if(/^[0-9.]+$/.test(nb))return {t:'n',v:parseFloat(nb),pow:pw.pow};if(nb==='e')return {t:'e',pow:pw.pow};if(nb==='π')return {t:'n',v:Math.PI,pow:pw.pow};
 if(FX_FN.test(nb))return {t:'fn',f:nb};if(nb==='√')return {t:'fn',f:'sqrt'};if(nb.charAt(0)==='√'){var k2=fxKind({h:pw.base.slice(1)},S);if(k2.t==='v'||k2.t==='n')return {t:'sqrtof',in:k2,pow:pw.pow}}
 if(S[nb])return {t:'v',key:nb,pow:pw.pow};return {t:'?',key:nb,pow:pw.pow}}
var FX_DICT={'∫':['The integral sign','Add up lots of tiny slices: it finds the area under a curve.'],'∬':['A double integral','Integrate twice: over an area instead of along a line.'],'∮':['An integral round a closed loop','Add up all the way round the loop.'],
 'dx':['A tiny bit of x','Tells you which letter you\'re integrating or differentiating with respect to: here, x.'],'dy':['A tiny bit of y','dy ÷ dx is the gradient: how fast y changes when x changes.'],'dt':['A tiny bit of time','Tells you it\'s changing with time.'],'dθ':['A tiny bit of angle','Tells you you\'re working with respect to the angle θ.'],'du':['A tiny bit of u','Used when you swap x for a new letter u (substitution).'],
 'd':['d, for "a tiny change in"','d/dx means "differentiate with respect to x": find the gradient.'],'C':['The constant of integration','Constants disappear when you differentiate, so you add + C when you integrate.'],'e':['e, about 2.718','eˣ is special: it\'s its own gradient.'],'ln':['The natural log','The opposite of eˣ: ln(eˣ) = x.'],'lim':['The limit','The value it gets closer and closer to.'],
 'n':['A number','Often the power (like the 2 in x²), or a count.'],'x':['The variable','The input: it can be any value.'],'y':['The output, or a second variable','Often its value depends on x.'],'a':['A constant','A fixed number.'],'b':['A constant','A fixed number.'],'k':['A constant','A fixed number.'],'c':['A constant','A fixed number (on a straight line, where it crosses the y-axis).'],'m':['The gradient','How steep the line is.'],'t':['Time','How much time has passed.'],
 'π':['Pi, about 3.142','The circumference of any circle divided by its diameter.'],'Σ':['Sum','Add up all the values.'],'f':['The function','f(x) means "work out f for this x".'],'θ':['An angle','Measured in degrees or radians.'],'i':['The imaginary unit','i × i = −1.'],'∞':['Infinity','Bigger than any number.'],'h':['A small step','A tiny gap that shrinks towards 0.'],'u':['A new letter','Stands for part of the expression, to make it simpler.'],'v':['A second function','Used with u in the product and quotient rules.']};
var FX_EN=/^(to|of|at|if|in|is|as|or|on|by|and|the|new|old|for|top|end|use|its|get|put|not|can|has|was|are|way|per|sum|let|own|two|one|any|all|but|how|why|say|see|then|from|with|when|area|gradient|point|rate|where|each|step|value|width|height|total|number|change)$/i;
function fxLetters(items){var out=[];items.forEach(function(x){if(x.k==='g'){x.ch=fxLetters(x.ch);out.push(x);return}if(x.k==='f'){x.n=fxLetters(x.n);x.d=fxLetters(x.d);out.push(x);return}
  if(x.k!=='a'){out.push(x);return}var b=fxBase(x.h),n=fxNorm(b);if(!/^[a-z]{2,3}$/.test(n)||FX_FN.test(n)||FX_EN.test(n)||/^d[a-zθ]$/.test(n)||FX_DICT[n]){out.push(x);return}
  var tail=x.h.slice(b.length);n.split('').forEach(function(ch,i){var y={k:'a',h:ch+(i===n.length-1?tail:'')};if(i===n.length-1&&x.sup)y.sup=x.sup;out.push(y)})});return out}
function fxAn(eqH,rows,opts){opts=opts||{};var t=fxTok(eqH);if(!t||t.some(function(x){return x.k==='br'}))return null;var tr=fxNest(t);if(!tr)return null;
 var S={};rows.forEach(function(r){var k=fxNorm(r.h);if(k&&!S[k])S[k]=fxSymInfo(r)});
 /* plain-word variables (GCSE chemistry style: "moles = mass ÷ Mr") */
 if(opts.words)(function w(items){items.forEach(function(x){if(x.k==='g')w(x.ch);else if(x.k==='f'){w(x.n);w(x.d)}else if(x.k==='a'){var nb=fxNorm(x.h);if(/^[A-Za-z][A-Za-z]+$/.test(nb)&&!FX_FN.test(nb)&&!S[nb])S[nb]={h:x.h,m:'',u:'',word:1}}})})(tr);
 if(opts.text)Object.keys(S).forEach(function(k){var s=S[k];if(s.ex!=null||s.fixed!=null)return;var esc=s.h.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),re=new RegExp('(?:^|[^A-Za-z0-9>])'+esc+'\\s*(?:=|≈)\\s*([−-]?[0-9][0-9.,]*(?:\\s*×\\s*10(?:<sup>[−-]?[0-9]+</sup>|[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+))?)'),m=opts.text.match(re);if(m){var v=fxNum(m[1].replace(/,/g,''));if(v!=null&&v!==0)s.ex=v}});
 if(opts.maths)tr=fxLetters(tr);
 tr=fxSplitAtoms(tr,S);var idx=fxIndex(tr),top=tr.filter(function(x){return x.k!=='sp'}),eqAt=-1;
 for(var i=0;i<top.length;i++)if(top[i].k==='op'&&top[i].c==='='){eqAt=i;break}
 if(eqAt<1||top.some(function(x){return x.k==='op'&&/[→←⇒]/.test(x.c)}))return null;
 var lhs=top.slice(0,eqAt),lhsK=lhs.length===1&&lhs[0].k==='a'?fxKind(lhs[0],S):null;
 var e2=-1;for(i=eqAt+1;i<top.length;i++)if(top[i].k==='op'&&(top[i].c==='='||top[i].c==='≈')){e2=i;break}
 var rhsTop=top.slice(eqAt+1,e2<0?top.length:e2),rhsItems=[],seen=0,ix=0;
 /* the right-hand side as the original items (keeping spaces) */
 (function(){var c=0,st=-1,en=tr.length;for(var j=0;j<tr.length;j++){if(tr[j].k==='op'&&(tr[j].c==='='||tr[j].c==='≈')){c++;if(c===1)st=j+1;else if(c===2){en=j;break}}}rhsItems=tr.slice(st,en)})();
 var vars=[],vmap={},nums=0,unk=0,big=0;idx.list.forEach(function(a){var k=fxKind(a,S);if(k.t==='?'){var pb=fxPow(a).base.replace(/<sup>[\s\S]*$/,'');if(/^[A-Za-zα-ωΑ-ΩϕΔ](<sub>[^<]{1,12}<\/sub>|[₀-₉]{1,2})?$/.test(pb.replace(/\s+/g,''))){S[k.key]={h:pb,m:'',u:''};k={t:'v',key:k.key,pow:k.pow}}}a.kd=k;if(k.t==='v'){if(!vmap[k.key]){vmap[k.key]=S[k.key];vars.push(k.key)}}else if(k.t==='n'){nums++;if(/\.\d{2,}|\d{3,}/.test(fxNorm(a.h)))big++}else if(k.t==='?')unk++});
 lhsK=lhs.length===1&&lhs[0].k==='a'?(lhs[0].kd||fxKind(lhs[0],S)):null;var an={tree:tr,idx:idx,S:S,vars:vars,lhs:lhsK&&lhsK.t==='v'?lhsK.key:null,lhsItems:lhs,rhs:rhsItems,unk:unk,big:big,h:eqH};
 an.extras=[];if(opts.maths){vars.forEach(function(k){var sv=S[k],dk=FX_DICT[fxNorm(fxBase(sv.h))];if(dk){if(!sv.m)sv.m=dk[0];if(!sv.does)sv.does=dk[1]}});an.maths=1;var ex={};idx.list.forEach(function(a){if(a.kd&&a.kd.t==='v')return;var n=fxNorm(fxBase(a.h));if(n.charAt(0)==='√')return;var dk=FX_DICT[n];if(dk&&!ex[n]){ex[n]=1;an.extras.push({key:n,h:fxBase(a.h),m:dk[0],does:dk[1]})}})}
 an.formula=vars.length>=2&&big===0&&!!(an.lhs||lhs.length);
 var lhsBare=lhs.length===1&&lhs[0].k==='a'&&!lhs[0].sup&&!(lhs[0].kd&&lhs[0].kd.pow);
 an.f=an.lhs&&lhsBare&&!unk&&e2<0?fxCompile(rhsItems,S):null;
 if(an.f){var ok=0;for(i=0;i<6;i++){var V=fxVals(an);try{var y=an.f(V);if(isFinite(y))ok++}catch(e){}}if(ok<4)an.f=null}
 return an}
/* a tiny evaluator: numbers, symbols, brackets, fractions, × ÷ + −, side-by-side means multiply, powers, e^x, √, ln */
function fxCompile(items,S){function val(items){var seq=[];items.forEach(function(x){if(x.k==='sp')return;seq.push(x)});
  var toks=[];seq.forEach(function(x,i){var prev=toks[toks.length-1],isVal=x.k!=='op';if(isVal&&prev&&prev.t!=='op'&&!(prev.t==='fn'))toks.push({t:'op',c:'*'});
   if(x.k==='op'){var c=x.c==='×'||x.c==='·'?'*':x.c==='÷'||x.c==='/'?'/':x.c==='−'||x.c==='-'?'-':x.c==='+'?'+':null;if(!c)throw 0;toks.push({t:'op',c:c});return}
   if(x.k==='g'){var g=val(x.ch),sp=x.sup;toks.push({t:'v',f:sp!=null?pw(g,sp):g});return}
   if(x.k==='f'){var a=val(x.n),b=val(x.d);toks.push({t:'v',f:function(V){return a(V)/b(V)}});return}
   var k=x.kd||fxKind(x,S),p=k.pow,sup=x.sup;
   if(k.t==='fn'){toks.push({t:'fn',f:k.f});return}
   var base;if(k.t==='n'){var nv=k.v;base=function(){return nv}}else if(k.t==='v'){var key=k.key;base=function(V){return V[key]}}
   else if(k.t==='sqrtof'){var inn=k.in;base=inn.t==='n'?function(){return Math.sqrt(inn.v)}:function(V){return Math.sqrt(V[inn.key])}}
   else if(k.t==='e'){if(sup==null)base=function(){return Math.E};else{var se=supF(sup);base=function(V){return Math.exp(se(V))};sup=null}}else throw 0;
   if(p!=null){var pn=parseFloat(p);if(!isFinite(pn))throw 0;var b0=base;base=function(V){return Math.pow(b0(V),pn)}}
   if(sup!=null)base=pw(base,sup);toks.push({t:'v',f:base})});
  /* functions bind to the next value */
  for(var i=toks.length-2;i>=0;i--)if(toks[i].t==='fn'&&toks[i+1].t==='v'){var fn=toks[i].f,arg=toks[i+1].f,F={ln:Math.log,log:function(x){return Math.log(x)/Math.LN10},sin:Math.sin,cos:Math.cos,tan:Math.tan,exp:Math.exp,sqrt:Math.sqrt}[fn];if(!F)throw 0;toks.splice(i,2,{t:'v',f:(function(F,arg){return function(V){return F(arg(V))}})(F,arg)})}
  if(toks.some(function(x){return x.t==='fn'}))throw 0;
  /* unary minus */
  var t2=[];toks.forEach(function(x,i){if(x.t==='op'&&x.c==='-'&&(i===0||toks[i-1].t==='op')){t2.push({t:'neg'})}else t2.push(x)});
  var out=[],ops=[],pr={'+':1,'-':1,'*':2,'/':2,'n':3};function red(){var o=ops.pop();if(o==='n'){var a=out.pop();out.push(function(V){return -a(V)});return}var b=out.pop(),a2=out.pop();if(!a2||!b)throw 0;out.push(o==='+'?function(V){return a2(V)+b(V)}:o==='-'?function(V){return a2(V)-b(V)}:o==='*'?function(V){return a2(V)*b(V)}:function(V){return a2(V)/b(V)})}
  t2.forEach(function(x){if(x.t==='v')out.push(x.f);else if(x.t==='neg')ops.push('n');else{while(ops.length&&pr[ops[ops.length-1]]>=pr[x.c])red();ops.push(x.c)}});while(ops.length)red();if(out.length!==1)throw 0;return out[0]}
 function supF(sup){var t=fxTok(sup);if(!t)throw 0;var tr=fxNest(t);if(!tr)throw 0;tr=fxSplitAtoms(tr,S);fxIndex(tr);return val(tr)}
 function pw(f,sup){var n=parseFloat(String(sup).replace('−','-'));if(isFinite(n)&&/^\s*[−-]?[0-9.]+\s*$/.test(sup))return function(V){return Math.pow(f(V),n)};var e=supF(sup);return function(V){return Math.pow(f(V),e(V))}}
 try{return val(items)}catch(e){return null}}
var FX_NICE=[2,3,4,5,6,8,10,12,15,20,25,30,40,50,60,80,100];
function fxVals(an){var V={};an.vars.forEach(function(k){var s=an.S[k];if(k===an.lhs)return;if(s.fixed!=null)V[k]=s.fixed;else if(s.ex!=null){var mul=[0.5,0.75,1,1,1.25,1.5,2][Math.floor(Math.random()*7)];V[k]=nSF(s.ex*mul,2)}else if(s.lo!=null){var lo=s.lo,hi=s.hi;V[k]=nSF(lo+(hi-lo)*(0.15+Math.random()*0.7),2)}else V[k]=FX_NICE[Math.floor(Math.random()*FX_NICE.length)]});
 /* a gas and a liquid of the same quantity: the liquid is the denser one */
 an.vars.forEach(function(g){var m=g.match(/^(.+)<sub>(g|v)<\/sub>$/);if(!m||V[g]==null)return;var lq=m[1]+'<sub>l</sub>',lf=m[1]+'<sub>f</sub>',L2=V[lq]!=null?lq:V[lf]!=null?lf:null;if(L2&&an.S[L2].ex==null&&an.S[g].ex==null){V[g]=FX_NICE[Math.floor(Math.random()*6)];V[L2]=nSF(V[g]*(15+Math.floor(Math.random()*30)),2)}});return V}
function fxN(v){if(!isFinite(v))return '?';if(v===0)return '0';var a=Math.abs(v),neg=v<0?'−':'';if(a>=1e5||a<1e-3){var n=Math.floor(Math.log10(a)),m=nSF(a/Math.pow(10,n),3);if(m>=10){m=nSF(m/10,3);n++}return neg+m+' × 10<sup>'+(n<0?'−'+(-n):n)+'</sup>'}return neg+String(nSF(a,3))}
function fxSym(an,k){var s=an.S[k];return s?s.h:k}
function fxUnit(an,k){var s=an.S[k];return s&&s.u?' '+s.u:''}
/* what each symbol does to the answer: try doubling it */
function fxEffect(an,k){var s=an.S[k];if(s&&s.does&&!an.f)return s.does;if(an.maths&&!an.f)return '';if(s&&s.fixed!=null)return 'It\'s a constant: it always has the same value'+(s.u?'':'')+', so you just put the number in.';
 if(!an.f){var where=fxWhere(an.rhs,k,0,false);if(where==null)return '';return where.d%2?'It\'s on the bottom of a fraction, so a bigger '+fxStrip(fxSym(an,k))+' makes the answer smaller.':(where.neg?'It\'s taken away, so a bigger '+fxStrip(fxSym(an,k))+' makes the answer smaller.':'A bigger '+fxStrip(fxSym(an,k))+' makes the answer bigger.')}
 var nm=fxStrip(fxSym(an,k)),rs=[],up=0,dn=0;for(var g=0;g<7;g++){var V=fxVals(an),y=an.f(V),V2=Object.assign({},V);V2[k]=V[k]*2;var y2=an.f(V2);if(!isFinite(y)||!isFinite(y2)||y===0)continue;rs.push(y2/y);if(Math.abs(y2-y)>Math.abs(y)*0.003){if(y2>y)up++;else dn++}}
 if(!rs.length)return '';var r=rs[0],same=rs.every(function(x){return Math.abs(x-r)<0.02*Math.abs(r)});if(!same)r=up>dn?1.5:dn>up?0.7:1;
 function near(a,b){return Math.abs(a-b)<0.02*Math.abs(b)}
 if(near(r,2))return 'Double '+nm+' and the answer doubles. They go up together (directly proportional).';
 if(near(r,0.5))return 'Double '+nm+' and the answer halves. It\'s on the bottom, so they go opposite ways (inversely proportional).';
 if(near(r,4))return 'Double '+nm+' and the answer goes up 4 times, because it\'s squared.';
 if(near(r,0.25))return 'Double '+nm+' and the answer drops to a quarter: it\'s squared and on the bottom.';
 if(near(r,8))return 'Double '+nm+' and the answer goes up 8 times, because it\'s cubed.';
 if(near(r,1))return up+dn===0?'Changing '+nm+' hardly changes the answer.':(up>=dn?'A bigger ':'A bigger ')+nm+(up>=dn?' makes the answer a little bigger.':' makes the answer a little smaller.');
 return (r>1?'A bigger ':'A bigger ')+nm+(r>1?' makes the answer bigger':' makes the answer smaller')+', but not in simple proportion.'}
function fxWhere(items,k,d,neg){for(var i=0;i<items.length;i++){var x=items[i],pv=null;for(var j=i-1;j>=0;j--)if(items[j].k!=='sp'){pv=items[j];break}var ng=neg||(pv&&pv.k==='op'&&(pv.c==='−'||pv.c==='-'));
  if(x.k==='a'&&x.kd&&x.kd.key===k)return {d:d,neg:ng};if(x.k==='g'){var r=fxWhere(x.ch,k,d,ng);if(r)return r}if(x.k==='f'){var a=fxWhere(x.n,k,d,ng);if(a)return a;var b=fxWhere(x.d,k,d+1,ng);if(b)return b}}return null}
/* how to say it out loud */
function fxSay(items){var out=[];items.forEach(function(x){if(x.k==='sp')return;
 if(x.k==='a'){var bn=fxNorm(fxBase(x.h));out.push(bn==='∫'?'the integral of':bn==='∬'?'the double integral of':bn==='∮'?'the integral round the loop of':fxSayAtom(x.h))}
 else if(x.k==='op')out.push({'=':'equals','+':'plus','−':'minus','-':'minus','×':'times','·':'times','÷':'divided by','/':'over','≈':'is about','±':'plus or minus','<':'is less than','>':'is more than','≤':'is at most','≥':'is at least','∝':'is proportional to',',':','}[x.c]||x.c);
 else if(x.k==='g'){var s=fxSay(x.ch);out.push(x.bare?s:'('+s+')'+fxSaySup(x.sup))}
 else if(x.k==='f'&&x.n.length===1&&x.d.length===1&&x.n[0].k==='a'&&x.d[0].k==='a'&&/^d[a-zθ]?$/.test(fxNorm(x.n[0].h))&&/^d[a-zθ]$/.test(fxNorm(x.d[0].h)))out.push(fxStrip(x.n[0].h)+' by '+fxStrip(x.d[0].h));
 else if(x.k==='f'){var n=fxSay(x.n),d=fxSay(x.d),cn=x.n.filter(function(y){return y.k!=='sp'}).length>1,cd=x.d.filter(function(y){return y.k!=='sp'}).length>1;out.push((cn?'('+n+')':n)+' over '+(cd?'('+d+')':d))}});
 return out.join(' ').replace(/\s+,/g,',').replace(/\(\s+/g,'(').replace(/\s+\)/g,')')}
function fxSaySup(sup){if(sup==null)return '';var s=fxStrip(sup).trim();return s==='2'?' squared':s==='3'?' cubed':' to the power of '+s}
function fxSayAtom(h){var d=document.createElement('div');d.innerHTML=h;var sup=d.querySelector('sup'),sub=d.querySelector('sub'),sp=sup?sup.textContent:null,sb=sub?sub.textContent:'';if(sup)sup.remove();if(sub)sub.remove();
 var base=d.textContent,pw=base.match(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+$/);if(pw){base=base.slice(0,-pw[0].length);sp=pw[0].split('').map(function(c){return FX_SUPD[c]}).join('')}
 var w=base.split('').map(function(c){return FX_GREEK[c]?' '+FX_GREEK[c]+' ':c}).join('').replace(/√/g,' the square root of ').replace(/\s+/g,' ').trim();
 if(base==='e'&&sp!=null)return 'e to the power of '+sp;return w+(sb?' '+sb:'')+(sp!=null?fxSaySup(sp):'')}
/* constructs in the equation, explained */
function fxParts(an){var h=an.h,parts=[],tr=an.tree;
 if(fxHas(tr,'f'))parts.push(['─','The fraction line','It means divide: work out the top, work out the bottom, then divide the top by the bottom.']);
 if(fxHas(tr,'g')&&!(function bareOnly(it){return it.every(function(x){return x.k!=='g'||(x.bare&&bareOnly(x.ch))&&(x.k!=='f'||(bareOnly(x.n)&&bareOnly(x.d)))})})(tr))parts.push(['( )','Brackets','Work out what\'s inside the brackets first, then use the answer.']);
 if(/²|<sup>2<\/sup>/.test(h))parts.push(['x²','Squared','Multiply it by itself: x² = x × x.']);
 if(/³|<sup>3<\/sup>/.test(h))parts.push(['x³','Cubed','Multiply it by itself three times: x × x × x.']);
 if(/e<sup>/.test(h))parts.push(['eˣ','e to the power','e is a number, about 2.718. Use the eˣ button on your calculator. A minus sign in the power means it shrinks (decays).']);
 if(/√/.test(h))parts.push(['√','Square root','The number that, times itself, gives what\'s under the root.']);
 if(/\bln\b/.test(h))parts.push(['ln','Natural log','The opposite of eˣ: ln(eˣ) = x. Use the ln button on your calculator.']);
 if(/Σ/.test(h)&&!an.S['Σ'])parts.push(['Σ','Add them up','Σ means add up all the values.']);
 if(/Δ/.test(h))parts.push(['Δ','Change in','Δ means "the change in": the new value minus the old value.']);
 return parts}
/* worked example: put numbers in, then work it out a piece at a time */
function fxWorked(an,V){if(!an.f)return null;var y=an.f(V);if(!isFinite(y))return null;
 var num=function(x){if(!x.kd||x.kd.t!=='v'||V[x.kd.key]==null)return '<span class="fxa">'+x.h+'</span>';var v=V[x.kd.key],pw=x.kd.pow,sup=(x.h.match(/<sup>[\s\S]*$/)||[''])[0];var s=fxN(v);if(v<0)s='('+s+')';return '<span class="fxv">'+s+'</span>'+(pw?(x.h.match(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+$/)||[''])[0]:'')+sup};
 var steps=[],S=an.S;
 (function walk(items){items.forEach(function(x){if(x.k==='g'){walk(x.ch);if(!x.bare&&x.ch.some(function(z){return z.k==='op'||z.k==='f'})){var f=fxCompile(x.ch,S);if(f)steps.push([fxR(x.ch,{leaf:num}),f(V),'bracket'])}}
  else if(x.k==='f'){walk(x.n);walk(x.d);var fn=fxCompile(x.n,S),fd=fxCompile(x.d,S);if(fn&&fd){var nv=fn(V),dv=fd(V);steps.push(['<span class="fxf"><span class="fxn">'+fxR(x.n,{leaf:num})+'</span><span class="fxd">'+fxR(x.d,{leaf:num})+'</span></span>',nv/dv,'frac',nv,dv])}}})})(an.rhs);
 return {sub:fxR(an.lhsItems)+'<span class="fxo">=</span>'+fxR(an.rhs,{leaf:num}),steps:steps.slice(-4),y:y}}
/* rearranging, shown step by step. Works when the formula is a product: y = C × a^p × b^q / c^r … (most
   physics formulas). Returns the working as HTML, or null so the caller can fall back. */
function fxMono(items,S){var c=1,f={},inv=false,seen=false,ok=true;
 function addKey(k,p){f[k]=(f[k]||0)+(inv?-p:p)}
 function pw(x){return x==null?1:(isFinite(+x)?+x:NaN)}
 items.forEach(function(x){if(!ok||x.k==='sp')return;
  if(x.k==='op'){if(x.c==='/'||x.c==='÷'){inv=true;return}if(x.c==='×'||x.c==='·')return;if((x.c==='−'||x.c==='-')&&!seen){c=-c;return}ok=false;return}
  seen=true;var m=null;
  if(x.k==='a'){var kd=x.kd||fxKind(x,S),sp=String(x.h).match(/<sup>([^<]*)<\/sup>\s*$/),p=kd.pow!=null?pw(kd.pow):sp?pw(sp[1].replace(/[−–]/g,'-').trim()):1;if(isNaN(p)){ok=false;return}
   if(kd.t==='n'){c*=inv?Math.pow(kd.v,-p):Math.pow(kd.v,p)}else if(kd.t==='v')addKey(kd.key,p);
   else if(kd.t==='sqrtof'&&kd.in.t==='v')addKey(kd.in.key,0.5*p);else if(kd.t==='sqrtof'&&kd.in.t==='n')c*=Math.pow(kd.in.v,(inv?-0.5:0.5)*p);else ok=false}
  else if(x.k==='g'){m=fxMono(x.ch,S);var gp=pw(x.sup==null?null:fxStrip(x.sup));if(!m||isNaN(gp)){ok=false;return}c*=Math.pow(m.c,inv?-gp:gp);for(var k in m.f)addKey(k,m.f[k]*gp)}
  else if(x.k==='f'){var a=fxMono(x.n,S),b=fxMono(x.d,S);if(!a||!b){ok=false;return}c*=inv?b.c/a.c:a.c/b.c;for(var k1 in a.f)addKey(k1,a.f[k1]);inv=!inv;for(var k2 in b.f)addKey(k2,b.f[k2]);inv=!inv}
  else ok=false;
  inv=false});
 if(!ok||!seen)return null;for(var k3 in f)if(Math.abs(f[k3])<1e-12)delete f[k3];return {c:c,f:f}}
function fxRearr(an,t,V,yv,want){try{var m=fxMono(an.rhs,an.S);if(!m||!m.f[t])return null;var p=m.f[t],q=Math.abs(p),L=an.lhs,others=Object.keys(m.f).filter(function(k){return k!==t});
 if(!isFinite(m.c)||m.c===0)return null;
 var P=function(n){n=Math.round(n*1000)/1000;return n===1?'':'<sup>'+(n===0.5?'½':n)+'</sup>'},sym=function(k,n){return fxSym(an,k)+P(n)},val=function(k,n){var v=k===L?yv:V[k];return (v<0?'('+fxN(v)+')':fxN(v))+P(n)};
 var cS=function(){return fxN(Math.abs(m.c))},sign=m.c<0?'−':'';
 /* t^q = TOP / BOT, built from y and the other factors */
 function build(f){var top=[],bot=[],cTop=p<0;/* p>0: t^q = y/(C·others) ; p<0: t^q = (C·others)/y */
  if(p>0){top.push(f(L,1));others.forEach(function(k){if(m.f[k]<0)top.push(f(k,-m.f[k]));else bot.push(f(k,m.f[k]))})}
  else{bot.push(f(L,1));others.forEach(function(k){if(m.f[k]>0)top.push(f(k,m.f[k]));else bot.push(f(k,-m.f[k]))})}
  var cAbs=Math.abs(m.c),cStr=fxN(cAbs);if(Math.abs(cAbs-1)>1e-12){if(cTop)top.unshift(cStr);else bot.unshift(cStr)}
  var sg=m.c<0?'−':'';if(!bot.length)return sg+top.join(' × ');return sg+'<span class="fxf"><span class="fxn">'+(top.join(' × ')||'1')+'</span><span class="fxd">'+bot.join(' × ')+'</span></span>'}
 var rhsT=build(sym),rhsV=build(val),T=sym(t,q),Ls=fxSym(an,L);
 var inner=p>0?yv/m.c:m.c/yv;others.forEach(function(k){inner*=Math.pow(V[k],p>0?-m.f[k]:m.f[k])});
 var ans=Math.pow(inner,1/q);if(!isFinite(ans))return null;
 var root=function(x){return q===1?x:q===2?'√('+x+')':q===3?'∛('+x+')':'('+x+')<sup>1/'+(Math.round(q*1000)/1000)+'</sup>'};
 var st=[],iMul=-1;
 st.push('Start from the formula: <div class="eq">'+an.h+'</div>You know '+Ls+' and want '+fxSym(an,t)+'. The trick: <b>undo</b> whatever is being done to '+fxSym(an,t)+', one step at a time, and always do the <b>same thing to both sides</b> so the equation stays balanced.');
 if(p<0&&others.every(function(k){return m.f[k]>0})){iMul=st.length;var tp=others.map(function(k){return sym(k,m.f[k])});if(Math.abs(Math.abs(m.c)-1)>1e-12||!tp.length)tp.unshift(cS());st.push(T+' is on the bottom of the fraction, so it is <b>dividing</b>. The opposite of dividing is multiplying, so <b>multiply both sides by '+T+'</b>. On the right, dividing by '+T+' and multiplying by '+T+' cancel out:<div class="eq">'+Ls+' × '+T+' = '+sign+tp.join(' × ')+'</div>')}
 st.push((p<0?'Now '+T+' is being <b>multiplied</b> by '+Ls+'. The opposite of multiplying is dividing, so <b>divide both sides by '+Ls+'</b>':T+' is being <b>multiplied</b> by the other things on the right. The opposite of multiplying is dividing, so <b>divide both sides by them</b>')+'. That leaves '+T+' on its own:<div class="eq">'+T+' = '+rhsT+'</div>');
 if(q!==1)st.push((q===2?T+' means '+fxSym(an,t)+' × '+fxSym(an,t)+'. To undo a square, <b>square-root both sides</b>: the square root is the number that, times itself, gives what\'s inside':q===3?T+' means '+fxSym(an,t)+' × '+fxSym(an,t)+' × '+fxSym(an,t)+'. To undo a cube, <b>cube-root both sides</b>':'To undo the power, <b>take the root of both sides</b>')+':<div class="eq">'+fxSym(an,t)+' = '+root(rhsT)+'</div>');
 var negs=(m.c<0?1:0)+(yv<0?1:0)+others.filter(function(k){return V[k]<0}).length;st.push('<b>Put the numbers in</b>'+(negs>=2&&negs%2===0?' (a minus divided by a minus makes a plus, so the signs cancel)':'')+':<div class="eq">'+fxSym(an,t)+' = '+root(rhsV)+(q!==1?' = '+root(fxN(inner)):'')+' = <b>'+fxN(ans)+fxUnit(an,t)+'</b></div>');
 if(want)return {T:T,ts:fxSym(an,t),rhsT:rhsT,rhsV:rhsV,inner:inner,ans:ans,q:q,unit:fxUnit(an,t),iso:(iMul>=0?st[iMul]+'<br>':'')+st[iMul>=0?iMul+1:1],root:q!==1?st[st.length-2]:'',nums:st[st.length-1]};
 return '<ol class="fxwk">'+st.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ol>'}catch(e){return null}}
/* a practice question from the formula: work out the answer, or rearrange to find one of the inputs */
function fxQ(an,rev,hide){for(var g=0;g<25;g++){var V=fxVals(an),y;try{y=an.f(V)}catch(e){continue}if(!isFinite(y)||Math.abs(y)<1e-4||Math.abs(y)>1e9)continue;
  var lhs=an.lhs,nmL=an.S[lhs]&&an.S[lhs].m?an.S[lhs].m:fxStrip(fxSym(an,lhs)),eq=hide?'the formula for <b>'+nmL+'</b>. Write it down first, from memory. <details class="fxpeek"><summary>Stuck? Show the formula</summary><div class="eq">'+an.h+'</div></details>':'<div class="eq">'+an.h+'</div>',give=function(ks){return ks.map(function(k){return fxSym(an,k)+' = '+fxN(k===lhs?y:V[k])+fxUnit(an,k)}).join(', ')};
  var free=an.vars.filter(function(k){return k!==lhs&&an.S[k].fixed==null});
  if(rev&&free.length){var t=free[Math.floor(Math.random()*free.length)],others=an.vars.filter(function(k){return k!==t});
   var yv=Number(y.toPrecision(4));var V3=Object.assign({},V);var chk=an.f(V3);
   return {p:'Use '+eq+'<b>Rearrange</b> to find '+fxSym(an,t)+'. '+give(others).replace(fxN(y),fxN(yv))+'. (3 s.f.)',b:[cB(nSF(V[t],3),fxSym(an,t)+' = ',(an.S[t].u||''),fxStrip(fxSym(an,t)),false,0.02)],kind:'fx|'+an.h+'|'+t,gd:fxGuideR(an,t,V,yv),
    e:(fxRearr(an,t,V,yv)||('<ol class="fxwk"><li><b>Put in what you know</b>, leaving '+fxSym(an,t)+' as a letter:<div class="eq">'+fxN(yv)+fxUnit(an,lhs)+' = '+fxR(an.rhs,{leaf:function(x){if(!x.kd||x.kd.t!=='v'||x.kd.key===t||V[x.kd.key]==null)return '<span class="fxa">'+x.h+'</span>';var v=V[x.kd.key];return '<span class="fxv">'+(v<0?'('+fxN(v)+')':fxN(v))+'</span>'+(x.kd.pow?(x.h.match(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+$/)||[''])[0]:'')+(x.h.match(/<sup>[\\s\\S]*$/)||[''])[0]}})+'</div></li><li><b>Undo each step in reverse order</b>: whatever was done to '+fxSym(an,t)+' last, undo first (adding becomes taking away, multiplying becomes dividing, a square becomes a square root).</li><li>That gives <b>'+fxSym(an,t)+' = '+fxN(V[t])+fxUnit(an,t)+'</b>.</li></ol>'))+'<p class="fxchk">Check: put it back in and '+fxSym(an,lhs)+' comes out as '+fxN(chk)+fxUnit(an,lhs)+'. ✓</p>'}}
  var w=fxWorked(an,V),e='Put the numbers in: <div class="eq">'+(w?w.sub:'')+'</div>'+(w&&w.steps.length?w.steps.map(function(s){return '<div class="fxstep">'+s[0]+' <span class="fxo">=</span> <b>'+fxN(s[1])+'</b></div>'}).join(''):'')+'So '+fxSym(an,lhs)+' = <b>'+fxN(y)+fxUnit(an,lhs)+'</b>.';
  return {p:'Use '+eq+give(an.vars.filter(function(k){return k!==lhs}))+'. Work out '+fxSym(an,lhs)+'. (3 s.f.)',b:[cB(nSF(y,3),fxSym(an,lhs)+' = ',(an.S[lhs].u||''),fxStrip(fxSym(an,lhs)),false,0.01)],e:e,kind:'fx|'+an.h+'|=',gd:fxGuideC(an,V,y,lhs)}}
 return null}
/* guided mode for a practice question (used by the stuck helper): small steps, each with one answer and its reason */
function fxGuideR(an,t,V,yv){var g=fxRearr(an,t,V,yv,1);if(!g)return null;var out=[];
 if(g.q!==1){out.push({ask:'First get '+g.T+' on its own.',pre:g.T+' = ',a:g.inner,tol:0.02,why:g.iso+'<div class="eq">'+g.T+' = '+g.rhsV+'</div>'});
  out.push({ask:'Now undo the '+(g.q===2?'square':g.q===3?'cube':'power')+'.',pre:g.ts+' = ',post:g.unit,a:g.ans,tol:0.02,why:g.root});return out}
 var fl=/<span class="fxf"><span class="fxn">([\s\S]*?)<\/span><span class="fxd">([\s\S]*?)<\/span><\/span>/,m=g.rhsT.match(fl),wr=m?g.rhsT.replace(fl,'<span class="fxf"><span class="fxn">'+m[2]+'</span><span class="fxd">'+m[1]+'</span></span>'):'<span class="fxf"><span class="fxn">1</span><span class="fxd">'+g.rhsT+'</span></span>';
 if(wr!==g.rhsT)out.push({ask:'First, rearrange. Which one is right?',opts:['<span class="eq">'+g.T+' = '+g.rhsT+'</span>','<span class="eq">'+g.T+' = '+wr+'</span>'],a:0,why:g.iso});
 out.push({ask:'Now put the numbers in.',pre:g.ts+' = ',post:g.unit,a:g.ans,tol:0.02,why:g.nums});return out}
function fxGuideC(an,V,y,lhs){var w=fxWorked(an,V);if(!w)return null;var out=[],free=an.vars.filter(function(k){return k!==lhs&&an.S[k].fixed==null&&V[k]!=null});
 var sub='<span class="eq">'+w.sub+'</span>',alt=null;if(free.length>=2&&Math.abs(V[free[0]]-V[free[1]])>1e-12){var V2=Object.assign({},V),x=V2[free[0]];V2[free[0]]=V2[free[1]];V2[free[1]]=x;var w2=fxWorked(an,V2);if(w2&&w2.sub!==w.sub)alt='<span class="eq">'+w2.sub+'</span>'}
 out.push(alt?{ask:'First, put the numbers in. Which one is right?',opts:[sub,alt],a:0,why:'Match each letter to its number: '+free.map(function(k){return fxSym(an,k)+' = '+fxN(V[k])}).join(', ')+'.'}:{ask:'First, put the numbers in:<div>'+sub+'</div>',info:true});
 w.steps.forEach(function(s){if(Math.abs(s[1]-y)<=Math.abs(y)*1e-6)return;out.push({ask:'Work out '+(s[2]==='frac'?'this fraction':'this bracket')+':<div class="eq">'+s[0]+'</div>',pre:'= ',a:s[1],tol:0.01,why:s[2]==='frac'?'Work out the top ('+fxN(s[3])+') and the bottom ('+fxN(s[4])+'), then divide the top by the bottom.':'Brackets first: work out what is inside before anything else.'})});
 out.push({ask:'Now finish it off.',pre:fxSym(an,lhs)+' = ',post:fxUnit(an,lhs),a:nSF(y,3),tol:0.01,why:'Put your answers so far back into the formula and do the last step. Round to 3 significant figures.'});return out}
function fxBank(ans,n){var out=[];for(var i=0;i<n;i++){var an=ans[i%ans.length],q=fxQ(an,i%3===2,i>=ans.length);if(q)out.push(q)}return out}
/* ----- spaced memory for equations ----- */
var FX_INT=[1,3,7,14,30,60];
function fxMem(){var x=lxGet();if(!x.eqs||typeof x.eqs!=='object'||Array.isArray(x.eqs))x.eqs={};return x}
function fxLearnt(c,ok){var x=fxMem(),e=x.eqs[c.key]||{h:c.eqh,rows:c.rows,t:c.title,lid:c.lid,b:-1,words:c.words?1:0,maths:c.maths?1:0},t=today();
 if(c.stage==='learn'&&e.b>=0){x.eqs[c.key]=e;lxSet(x);return}
 e.b=ok?Math.min(FX_INT.length-1,e.b+1):0;e.due=lxAddD(t,FX_INT[Math.max(0,e.b)]);e.at=Date.now();e.h=c.eqh;e.rows=c.rows;x.eqs[c.key]=e;lxSet(x)}
function fxDue(){var x=fxMem(),t=today();return Object.keys(x.eqs).filter(function(k){return x.eqs[k].due&&x.eqs[k].due<=t})}
/* ----- the card ----- */
function fxCard(eqh,rows,lid,title,key,stage,words,maths){var an=fxAn(eqh,rows,{words:words,maths:maths});if(!an||!an.formula)return null;return {t:'E',eqh:eqh,rows:rows,lid:lid,title:title,key:key,stage:stage,words:words,maths:maths,_auto:1,_key:null}}
function rE(c,b){var an=fxAn(c.eqh,c.rows||[],{words:c.words,text:c.text||'',maths:c.maths});if(!an){nextCard();return}var d=el('div','fxcard',null,b),L=an.idx.list;
 var vk=an.vars.slice();if(an.lhs){vk=vk.filter(function(k){return k!==an.lhs});vk.unshift(an.lhs)}
 function eqWith(o){return '<div class="eq fxbig" data-fx="1">'+fxR(an.tree,o)+'</div>'}
 function hlLeaf(key){return {leaf:function(x){var on=x.kd&&x.kd.key===key;return '<span class="fxa'+(on?' fxhl':'')+'">'+x.h+'</span>'}}}
 if(c.stage!=='learn'){fxScratch(an,d,c);return}
 var steps=[],k=0,V=fxVals(an),w=an.f?fxWorked(an,V):null,ls=an.lhs?an.S[an.lhs]:null;
 steps.push(function(){return '<div class="fxk">🧮 Let\'s learn this equation</div>'+eqWith()+'<p class="fxlead">'+(ls&&ls.m?'It works out <b>'+ls.m+'</b>'+(ls.u?' (in '+ls.u+')':'')+'. ':'')+'We\'ll go through it one piece at a time, then you\'ll write it from memory.</p>'});
 vk.forEach(function(key){var s=an.S[key];steps.push(function(){var eff=key===an.lhs?'This is the answer: the thing the equation works out.':fxEffect(an,key);
  return '<div class="fxk">What each part means · '+(vk.indexOf(key)+1)+' of '+(vk.length+(an.extras||[]).length)+'</div>'+eqWith(hlLeaf(key))+'<div class="fxpart"><div class="fxsym">'+s.h+'</div><div><b>'+(s.m||(s.word?fxStrip(s.h):'This symbol'))+'</b>'+(s.u?'<span class="fxu">measured in '+s.u+'</span>':s.lo!=null?'<span class="fxu">between '+s.lo+' and '+s.hi+'</span>':'')+(s.fixed!=null?'<span class="fxu">value: '+fxN(s.fixed)+'</span>':'')+(eff?'<p class="fxdo"><b>What it does:</b> '+eff+'</p>':'')+'</div></div>'})});
 (an.extras||[]).forEach(function(xx,xi){steps.push(function(){return '<div class="fxk">What each part means · '+(vk.length+xi+1)+' of '+(vk.length+an.extras.length)+'</div>'+eqWith({leaf:function(x){var on=fxNorm(fxBase(x.h))===xx.key;return '<span class="fxa'+(on?' fxhl':'')+'">'+x.h+'</span>'}})+'<div class="fxpart"><div class="fxsym">'+xx.h+'</div><div><b>'+xx.m+'</b><p class="fxdo"><b>What it does:</b> '+xx.does+'</p></div></div>'})});
 var parts=fxParts(an);if(parts.length)steps.push(function(){return '<div class="fxk">What the maths signs tell you to do</div>'+eqWith()+parts.map(function(p){return '<div class="fxpart"><div class="fxsym sm">'+p[0]+'</div><div><b>'+p[1]+'</b><p class="fxdo">'+p[2]+'</p></div></div>'}).join('')});
 steps.push(function(){return '<div class="fxk">Say it out loud</div>'+eqWith()+'<p class="fxsay">“'+fxSay(an.tree).replace(/^./,function(x){return x.toUpperCase()})+'”</p><p class="fxlead">Saying it helps you remember it. Try it twice without looking.</p>'});
 if(w)steps.push(function(){return '<div class="fxk">Worked example</div>'+eqWith()+'<p class="fxlead">'+an.vars.filter(function(x){return x!==an.lhs}).map(function(x){return fxSym(an,x)+' = '+fxN(V[x])+fxUnit(an,x)}).join(', ')+'</p><ol class="fxwk"><li>Put the numbers in:<div class="eq fxmid" data-fx="1">'+w.sub+'</div></li>'+w.steps.map(function(s){return '<li>'+(s[2]==='frac'?'Work out the top ('+fxN(s[3])+') and the bottom ('+fxN(s[4])+'), then divide:':'Work out the bracket:')+'<div class="eq fxmid" data-fx="1">'+s[0]+' <span class="fxo">=</span> '+fxN(s[1])+'</div></li>'}).join('')+'<li>So <b>'+fxSym(an,an.lhs)+' = '+fxN(w.y)+fxUnit(an,an.lhs)+'</b></li></ol>'});
 function show(){var h=steps[k]();d.innerHTML=h;var dots='<div class="pcdots">'+steps.map(function(_,i){return '<i'+(i<=k?' class="on"':'')+'></i>'}).join('')+'<i></i></div>';d.insertAdjacentHTML('beforeend',dots);try{$('pScroll').scrollTop=0}catch(e){}
  if(k<steps.length-1){mainBtn('Next →',function(){k++;show()});skipBtn(k>0?function(){k--;show()}:null,'← Back')}else{mainBtn('Now learn it by heart →',function(){build(false)});skipBtn(function(){k--;show()},'← Back')}}
 show();
 /* rebuild it: tap the pieces into the gaps */
 function build(full){var vars=L.filter(function(x){return x.kd&&(x.kd.t==='v'||(full&&x.kd.t==='n'))});var pool=vars.slice();
  if(!full){pool=pool.filter(function(_,i){return i%2===0||pool.length<=3});if(pool.length>4)pool=pool.slice(0,4)}else if(pool.length>8)pool=pool.slice(0,8);
  if(!pool.length){fxLearnt(c,true);nextCard();return}
  var blank={};pool.forEach(function(x){blank[x.ti]=1});var order=L.filter(function(x){return blank[x.ti]}),pos=0,miss=0,helped=0,wrongHere=0;
  var extra=[],seenX={};order.forEach(function(x){seenX[fxNorm(x.h)]=1});function addX(h){var n=fxNorm(h);if(seenX[n]||!/^[A-Za-zα-ωΑ-ΩϕΔ√](<sub>[^<]{1,10}<\/sub>|[₀-₉²³]{1,2})?$/.test(n))return;seenX[n]=1;extra.push(h)}
  an.vars.forEach(function(k2){addX(an.S[k2].h)});(c.rows||[]).slice(0,12).forEach(function(r){addX(r.h)});['x','y','t','k','n'].forEach(addX);
  var tiles=order.map(function(x){return x.h}).concat(extra.slice(0,Math.max(1,3-Math.floor(order.length/3))));for(var i=tiles.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=tiles[i];tiles[i]=tiles[j];tiles[j]=t}
  var memo=!full&&c.stage==='learn';
  d.innerHTML='<div class="fxk">'+(c.stage==='learn'?'Learn it by heart':'🧠 From memory')+'</div>'+(memo?'<p class="fxlead">Look at it for a few seconds, then press <b>Hide it</b> and fill in the gaps.</p>':'<p class="fxlead">'+(c.title?'From “'+qcEsc(c.title)+'”. ':'')+'Tap the pieces into the gaps, in order.</p>')+
   '<div class="eq fxbig" data-fx="1" id="fxEq"></div><div class="fxtiles" id="fxTiles"></div><p class="fxfb" id="fxFb"></p>';
  var E=d.querySelector('#fxEq'),T=d.querySelector('#fxTiles'),FB=d.querySelector('#fxFb'),filled={};
  function paint(){E.innerHTML=fxR(an.tree,{leaf:function(x){if(!blank[x.ti])return '<span class="fxa">'+x.h+'</span>';if(filled[x.ti])return '<span class="fxa fxok'+(filled[x.ti]===2?' fxhelp':'')+'">'+x.h+'</span>';return '<span class="fxslot'+(order[pos]&&order[pos].ti===x.ti?' now':'')+'">?</span>'}})}
  function tilesUI(){T.innerHTML='';tiles.forEach(function(h,ti){var bt=document.createElement('button');bt.type='button';bt.className='fxtile';bt.innerHTML=h;bt.onclick=function(){tap(bt,h)};T.appendChild(bt)})}
  function tap(bt,h){var want=order[pos];if(!want)return;if(fxNorm(h)===fxNorm(want.h)){filled[want.ti]=1;bt.disabled=true;bt.classList.add('used');pos++;wrongHere=0;FB.textContent='';try{sfx('right')}catch(e){}paint();if(pos>=order.length)done();return}
   miss++;wrongHere++;bt.classList.remove('shake');void bt.offsetWidth;bt.classList.add('shake');FB.textContent=wrongHere>=2?'Here\'s that one. Look at where it goes.':'Not that one. Think about what goes here.';
   if(wrongHere>=2){filled[want.ti]=2;helped++;var used=[].filter.call(T.children,function(x){return !x.disabled&&fxNorm(x.innerHTML)===fxNorm(want.h)})[0];if(used){used.disabled=true;used.classList.add('used')}pos++;wrongHere=0;paint();if(pos>=order.length)done()}}
  function done(){var ok=helped===0&&miss<=1;if(c.stage==='learn'){FB.innerHTML=ok?'<b>Nice.</b> Now write the whole thing yourself, from scratch.':'<b>Nearly.</b> Have one more look, then write the whole thing yourself.';FB.className='fxfb '+(ok?'good':'meh');T.innerHTML='';mainBtn('Write it from scratch →',function(){fxScratch(an,d,c)});skipBtn(null);return}fxLearnt(c,ok);if(ok){P.xp+=5;try{addXP(5)}catch(e){}}
   FB.innerHTML=ok?'<b>'+(miss?'Got it, with one slip.':'Perfect, from memory!')+'</b> '+(c.stage==='learn'?'You\'ll rebuild it again at the end of the lesson.':'It\'ll come back in a few days so it stays in your head.'):'<b>Nearly.</b> Look at the whole thing once more and say it out loud. It\'ll come back again soon.';
   FB.className='fxfb '+(ok?'good':'meh');T.innerHTML='';mainBtn('Continue',nextCard);skipBtn(ok||c.stage!=='learn'?null:function(){build(false)},'Try again')}
  if(memo){E.innerHTML=fxR(an.tree);T.innerHTML='';mainBtn('Hide it →',function(){paint();tilesUI();mainBtn('Fill in the gaps',function(){},true);skipBtn(function(){var o=E.innerHTML;E.innerHTML=fxR(an.tree);helped++;setTimeout(function(){paint()},2500)},'👀 Peek')});skipBtn(null);return}
  paint();tilesUI();mainBtn('Fill in the gaps',function(){},true);skipBtn(function(){E.innerHTML=fxR(an.tree);helped++;setTimeout(function(){paint()},2500)},'👀 Peek')}}
/* ----- write it from scratch: draw it by hand, or build it with boxes like a calculator. ----- */
var FX_UNI={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-','⁺':'+','ⁿ':'n','ˣ':'x'};
function fxBase(h){var b=String(h).replace(/<sup>[\s\S]*?<\/sup>/g,'');var m=b.match(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿˣ]+$/);if(m&&m[0].length<b.length)b=b.slice(0,-m[0].length);return b}
/* a canonical string for an equation tree, so two ways of writing the same thing compare equal */
function fxCanonT(items){var out='';function strip(a){var b=a.filter(function(x){return x.k!=='sp'});return b.length===1&&b[0].k==='g'&&!/<su[bp]>/.test(b[0].c||'')?b[0].ch:a}
 function supC(s){var t=fxTok(s),tr=t&&fxNest(t);return tr?fxCanonT(tr):fxStrip(s).replace(/\s+/g,'')}
 items.forEach(function(x){if(x.k==='sp')return;if(x.k==='op'){out+=x.c==='×'||x.c==='·'?'':x.c==='÷'||x.c==='/'?'/':x.c==='−'||x.c==='-'?'-':x.c;return}
  if(x.k==='a'){var h=x.h,sup=(h.match(/<sup>([\s\S]*?)<\/sup>/)||[])[1],core=h.replace(/<sup>[\s\S]*?<\/sup>/g,''),m=core.match(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿˣ]+$/),pw=null;
   if(m&&m[0].length<core.length){pw=m[0].split('').map(function(c){return FX_UNI[c]}).join('');core=core.slice(0,-m[0].length)}
   out+=fxNorm(core)+(pw!=null?'^('+pw.replace(/\s/g,'')+')':sup!=null?'^('+supC(sup)+')':'');return}
  if(x.k==='g'){var sp=(String(x.c||'').match(/<sup>([\s\S]*?)<\/sup>/)||[])[1];out+=(x.bare&&sp==null?fxCanonT(x.ch):'('+fxCanonT(x.ch)+')')+(sp!=null?'^('+supC(sp)+')':'');return}
  if(x.k==='f')out+='F('+fxCanonT(strip(x.n))+')('+fxCanonT(strip(x.d))+')'});
 return out}
/* judging an equation tree against the real one */
function fxJudgeT(an,tr){if(!tr||!tr.length)return {ok:false,msg:'Write something first.'};var top=tr.filter(function(x){return x.k!=='sp'}),eqs=top.filter(function(x){return x.k==='op'&&x.c==='='}).length;
 var wantEq=an.tree.filter(function(x){return x.k==='op'&&x.c==='='}).length||1;if(eqs!==wantEq&&!(an.f&&eqs===1))return {ok:false,msg:!eqs?'It needs an = sign: what does it equal?':wantEq===1?'Only one = sign, please.':'This one has '+wantEq+' = signs: it\'s a chain of equal things.'};
 fxIndex(tr);var at=-1;for(var i=0;i<tr.length;i++)if(tr[i].k==='op'&&tr[i].c==='='){at=i;break}var L=tr.slice(0,at),R=tr.slice(at+1);if(!L.length||!R.length)return {ok:false,msg:'Something needs to go on both sides of the = sign.'};
 var mine={},want={};function names(items,o){items.forEach(function(x){if(x.k==='a'){var n=fxNorm(fxBase(x.h));if(n.charAt(0)==='√')n=n.slice(1);if(n&&!/^[0-9.]+$/.test(n))o[n]=fxBase(x.h)}else if(x.k==='g')names(x.ch,o);else if(x.k==='f'){names(x.n,o);names(x.d,o)}})}
 names(tr,mine);names(an.tree,want);delete mine['√'];
 var miss=Object.keys(want).filter(function(k){return !mine[k]}),extra=Object.keys(mine).filter(function(k){return !want[k]});
 var hint=miss.length?'Something\'s missing: '+miss.slice(0,2).map(function(k){return want[k]}).join(' and ')+' should be in it.':extra.length?extra.slice(0,2).map(function(k){return mine[k]}).join(' and ')+(extra.length>1?' aren\'t':' isn\'t')+' in this equation.':'You\'ve got the right symbols, but not in the right places. Think about what goes on the top, and what goes on the bottom.';
 if(an.f&&an.lhs){var fL=fxCompile(L,an.S),fR=fxCompile(R,an.S);if(!fL||!fR)return {ok:false,msg:'Something\'s not joined up: put + − × between the parts. '+hint};
  var good=0,bad=0,diff=0;for(var g=0;g<10;g++){var V=fxVals(an);V[an.lhs]=an.f(V);var a=fL(V),b=fR(V);if(!isFinite(a)||!isFinite(b))continue;var sc=Math.max(Math.abs(a),Math.abs(b),1e-9);if(Math.abs(a-b)/sc<1e-6)good++;else bad++;
   var V2=Object.assign({},V);V2[an.lhs]=V[an.lhs]*1.37+0.5;var a2=fL(V2),b2=fR(V2);if(isFinite(a2)&&isFinite(b2)&&Math.abs(a2-b2)/Math.max(Math.abs(a2),Math.abs(b2),1e-9)>1e-4)diff++}
  if(good>=4&&!bad&&diff>0)return {ok:true};return {ok:false,msg:'Not quite. '+hint}}
 if(fxCanonT(tr)===fxCanonT(an.tree))return {ok:true};return {ok:false,msg:'Not quite. '+hint}}
function fxScratch(an,d,c,after){var mode='draw';try{mode=localStorage.getItem('critical_eqmode')||'draw'}catch(e){}var tries=0,helped=0,done=false;
 d.innerHTML='<div class="fxk">✍️ Write it from scratch</div><p class="fxlead">'+(c.title&&c.stage!=='learn'?'From “'+qcEsc(c.title)+'”. ':'')+'Write the whole equation from memory'+(an.lhs?', starting with '+an.S[an.lhs].h+' =':'')+'.</p>'+
  '<div class="fxmode" role="tablist"><button type="button" data-m="draw">✏️ Draw it</button><button type="button" data-m="build">🧩 Build it</button></div><div id="fxArea"></div><p class="fxfb" id="fxFb2"></p>';
 var A=d.querySelector('#fxArea'),FB=d.querySelector('#fxFb2'),cleanup=null;
 function setMode(m){if(done)return;mode=m;try{localStorage.setItem('critical_eqmode',m)}catch(e){}if(cleanup){cleanup();cleanup=null}[].forEach.call(d.querySelectorAll('.fxmode button'),function(b){b.classList.toggle('on',b.dataset.m===m);b.setAttribute('aria-selected',b.dataset.m===m)});FB.textContent='';FB.className='fxfb';
  cleanup=(m==='draw'?fxDrawPad:fxBoxPad)(A,an,c,{fb:FB,result:function(ok,hard){tries++;if(ok)finish(true);else if(hard)finish(false)},peek:function(){helped++},tries:function(){return tries}})}
 [].forEach.call(d.querySelectorAll('.fxmode button'),function(b){b.onclick=function(){setMode(b.dataset.m)}});
 function finish(ok){done=true;if(cleanup){cleanup();cleanup=null}var good=ok&&helped===0&&tries<=2;fxLearnt(c,good);if(good){P.xp+=8;try{addXP(8)}catch(e){}}
  d.querySelector('.fxmode').remove();A.innerHTML='<div class="eq fxbig fxans '+(ok?'right':'shown')+'" data-fx="1">'+fxR(an.tree)+'</div>';
  FB.className='fxfb '+(good?'good':'meh');FB.innerHTML=good?'<b>'+(tries>1?'Got it on the second go.':'Perfect: written from memory!')+'</b> '+(c.stage==='learn'?'You\'ll write it again at the end of the lesson.':'It\'ll come back in a few days.'):ok?'<b>Got there.</b> It\'ll come back soon so it sticks.':'<b>Here it is.</b> Say it out loud, then write it once more. It\'ll come back soon.';
  mainBtn('Continue',after||nextCard);skipBtn(good?null:function(){fxScratch(an,d,c,after)},'Try again')}
 setMode(mode)}
/* ✏️ draw it: a writing pad, then compare with the real one and mark yourself */
function fxDrawPad(A,an,c,o){A.innerHTML='<div class="fxpad"><canvas></canvas><div class="fxpadh">Write it here with your finger, pen or mouse</div><div class="fxpadt"><button type="button" data-a="undo">↶ Undo</button><button type="button" data-a="clear">Clear</button></div></div><div id="fxCmp"></div>';
 var wrap=A.querySelector('.fxpad'),cv=A.querySelector('canvas'),hint=A.querySelector('.fxpadh'),g=cv.getContext('2d'),strokes=[],cur=null,dpr=Math.max(1,window.devicePixelRatio||1),W=0,H=0,ink='#222';
 function size(){var r=wrap.getBoundingClientRect();W=Math.max(200,Math.round(r.width));H=Math.round(Math.min(300,Math.max(190,W*0.55)));cv.width=W*dpr;cv.height=H*dpr;cv.style.height=H+'px';g.setTransform(dpr,0,0,dpr,0,0);try{ink=getComputedStyle(document.body).color||ink}catch(e){}redraw()}
 function redraw(){g.clearRect(0,0,W,H);g.strokeStyle='rgba(127,127,127,.25)';g.lineWidth=1;g.setLineDash([5,6]);g.beginPath();g.moveTo(14,H*0.62);g.lineTo(W-14,H*0.62);g.stroke();g.setLineDash([]);
  g.strokeStyle=ink;g.lineCap='round';g.lineJoin='round';g.lineWidth=3.2;strokes.forEach(function(s){if(s.length===1){g.beginPath();g.arc(s[0][0],s[0][1],1.8,0,7);g.fillStyle=ink;g.fill();return}g.beginPath();g.moveTo(s[0][0],s[0][1]);for(var i=1;i<s.length-1;i++){var mx=(s[i][0]+s[i+1][0])/2,my=(s[i][1]+s[i+1][1])/2;g.quadraticCurveTo(s[i][0],s[i][1],mx,my)}var l=s[s.length-1];g.lineTo(l[0],l[1]);g.stroke()});hint.style.display=strokes.length?'none':''}
 function pt(e){var r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 cv.addEventListener('pointerdown',function(e){e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}cur=[pt(e)];strokes.push(cur);redraw()});
 cv.addEventListener('pointermove',function(e){if(!cur)return;e.preventDefault();var p=pt(e),l=cur[cur.length-1];if(Math.abs(p[0]-l[0])+Math.abs(p[1]-l[1])<1.5)return;cur.push(p);redraw()});
 function up(){cur=null}cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',up);
 A.querySelector('[data-a=undo]').onclick=function(){strokes.pop();redraw()};A.querySelector('[data-a=clear]').onclick=function(){strokes=[];redraw()};
 var ro=null;try{ro=new ResizeObserver(function(){var r=wrap.getBoundingClientRect();if(Math.round(r.width)!==W)size()});ro.observe(wrap)}catch(e){}setTimeout(size,0);size();
 var C=A.querySelector('#fxCmp');
 function check(){if(!strokes.length){o.fb.className='fxfb meh';o.fb.textContent='Write it on the pad first.';return}
  C.innerHTML='<div class="fxcmp"><div class="fxk">Here\'s the real one. Compare carefully.</div><div class="eq fxbig" data-fx="1">'+fxR(an.tree)+'</div><p class="fxlead">Check the = sign, every symbol, what\'s on the top and the bottom, and any powers or brackets.</p><div class="fxself"><button type="button" class="fxyes">✓ Mine matches</button><button type="button" class="fxno">✗ Not quite</button></div></div>';
  wrap.classList.add('lock');mainBtn('Mark yourself above',function(){},true);skipBtn(null);try{C.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(e){}
  C.querySelector('.fxyes').onclick=function(){o.result(true)};C.querySelector('.fxno').onclick=function(){o.result(false,true)}}
 mainBtn('Check my writing',check);skipBtn(function(){o.peek();var e=document.createElement('div');e.className='eq fxbig fxpeekv';e.dataset.fx='1';e.innerHTML=fxR(an.tree);wrap.appendChild(e);setTimeout(function(){e.remove()},2500)},'👀 Peek');
 return function(){if(ro)try{ro.disconnect()}catch(e){}}}
/* 🧩 build it: boxes like a calculator. A fraction gives you a box on top and a box underneath. */
function fxBoxPad(A,an,c,o){var root=[],cur={s:root,i:0},reg=[],keyH=null;
 var syms=[],seen={};an.idx.list.forEach(function(x){var b=fxBase(x.h),n=fxNorm(b);if(n.charAt(0)==='√'){b=b.slice(1);n=fxNorm(b)}if(!n||/^[0-9.]+$/.test(n)||seen[n])return;seen[n]=1;syms.push(b)});
 var extra=[];function addX(h){var n=fxNorm(h);if(seen[n]||!/^[A-Za-zα-ωΑ-ΩϕΔ](<sub>[^<]{1,10}<\/sub>)?$/.test(n))return;seen[n]=1;extra.push(h)}(c.rows||[]).slice(0,14).forEach(function(r){addX(r.h)});['x','y','n','t','k'].forEach(addX);
 syms=syms.concat(extra.slice(0,syms.length>5?2:3));for(var i=syms.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),tt=syms[i];syms[i]=syms[j];syms[j]=tt}
 var hasPow=/<sup>|[²³⁴ⁿˣ⁻]/.test(an.h),hasRoot=/√/.test(an.h),hasFrac=fxHas(an.tree,'f'),hasNum=an.idx.list.some(function(x){return /\d/.test(fxBase(x.h))});
 A.innerHTML='<div class="eq fxbig fxwrite" data-fx="1" id="fxW"></div><div class="fxkeys" id="fxKeys"></div>';var Wb=A.querySelector('#fxW'),K=A.querySelector('#fxKeys');
 /* every list of boxes knows where it lives, so the cursor can move in and out */
 function parentOf(s){for(var i=0;i<reg.length;i++)if(reg[i].s===s)return reg[i];return null}
 function rs(s,ps,node,role){if(!parentOf(s))reg.push({s:s,ps:ps,node:node,role:role});return s}
 function render(){reg=reg.filter(function(r){return r.s===root||alive(r.s)});var html=seq(root);Wb.innerHTML=html||'';
  [].forEach.call(Wb.querySelectorAll('[data-s]'),function(el){el.onclick=function(e){e.stopPropagation();var r=reg[+el.dataset.s];if(r){cur={s:r.s,i:r.s.length};render()}}})}
 function alive(s){var found=false;(function w(q){q.forEach(function(n){if(found)return;['n','d','ch'].forEach(function(k){if(n[k]){if(n[k]===s)found=true;else w(n[k])}})})})(root);return found}
 function seq(s){var id=reg.indexOf(parentOf(s)),out='',isCur=cur.s===s;
  s.forEach(function(n,i){if(isCur&&cur.i===i)out+='<span class="fxcaret"></span>';out+=node(n)});if(isCur&&cur.i===s.length)out+='<span class="fxcaret"></span>';
  if(s===root)return out||'<span class="fxph">Tap the keys below</span><span class="fxcaret"></span>';
  return '<span class="fxbox'+(s.length?'':' empty')+(isCur?' on':'')+'" data-s="'+id+'">'+out+'</span>'}
 function node(n){if(n.t==='a')return '<span class="fxa">'+n.h+'</span>';if(n.t==='n')return '<span class="fxa">'+n.v+'</span>';if(n.t==='op')return '<span class="fxo">'+n.c+'</span>';
  if(n.t==='f')return '<span class="fxf"><span class="fxn">'+seq(n.n)+'</span><span class="fxd">'+seq(n.d)+'</span></span>';
  if(n.t==='g')return '<span class="fxb">(</span>'+seq(n.ch)+'<span class="fxb">)</span>';if(n.t==='p')return '<sup>'+seq(n.ch)+'</sup>';if(n.t==='r')return '<span class="fxrt">√<span class="fxrtin">'+seq(n.ch)+'</span></span>';return ''}
 function ins(n){var last=cur.s[cur.i-1];if(n.t==='n'&&last&&last.t==='n'){last.v+=n.v;render();return}cur.s.splice(cur.i,0,n);cur.i++;
  if(n.t==='f'){rs(n.n,cur.s,n,'n');rs(n.d,cur.s,n,'d');cur={s:n.n,i:0}}else if(n.ch){rs(n.ch,cur.s,n,'ch');cur={s:n.ch,i:0}}o.fb.textContent='';o.fb.className='fxfb';render()}
 function next(){var r=parentOf(cur.s);if(!r){if(cur.i<cur.s.length){cur.i++;render()}return}if(r.role==='n'){cur={s:r.node.d,i:r.node.d.length};render();return}var pi=r.ps.indexOf(r.node);cur={s:r.ps,i:pi+1};render()}
 function prev(){var r=parentOf(cur.s);if(cur.i>0){var n=cur.s[cur.i-1];if(n.t==='f'){cur={s:n.d,i:n.d.length}}else if(n.ch){cur={s:n.ch,i:n.ch.length}}else cur.i--;render();return}if(!r)return;if(r.role==='d'){cur={s:r.node.n,i:r.node.n.length};render();return}cur={s:r.ps,i:r.ps.indexOf(r.node)};render()}
 function back(){if(cur.i>0){var n=cur.s[cur.i-1];if(n.t==='n'&&n.v.length>1){n.v=n.v.slice(0,-1);render();return}if(n.t==='f'||n.ch){if(n.t==='f'?(n.n.length||n.d.length):n.ch.length){prev();return}}cur.s.splice(cur.i-1,1);cur.i--;render();return}
  var r=parentOf(cur.s);if(!r)return;var nd=r.node,empty=nd.t==='f'?!nd.n.length&&!nd.d.length:!nd.ch.length;var pi=r.ps.indexOf(nd);if(empty){r.ps.splice(pi,1);cur={s:r.ps,i:pi}}else if(r.role==='d'){cur={s:nd.n,i:nd.n.length}}else cur={s:r.ps,i:pi};render()}
 function key(lbl,cls,fn,tip){var b=document.createElement('button');b.type='button';b.className='fxkey'+(cls?' '+cls:'');b.innerHTML=lbl;if(tip)b.title=tip;b.onclick=function(){fn();try{b.blur()}catch(e){}};return b}
 function row(cls){var r=document.createElement('div');r.className='fxkrow'+(cls?' '+cls:'');K.appendChild(r);return r}
 var r1=row('syms');syms.forEach(function(h){r1.appendChild(key(h,'sym',function(){ins({t:'a',h:h})}))});
 var r2=row('ops');[['=','='],['+','+'],['−','−'],['×','×']].forEach(function(x){r2.appendChild(key(x[0],'op',function(){ins({t:'op',c:x[1]})}))});
 r2.appendChild(key('<span class="fxkf"><i></i><i></i></span>','op tpl',function(){ins({t:'f',n:[],d:[]})},'Fraction: a box on top and a box underneath'));
 r2.appendChild(key('( )','op tpl',function(){ins({t:'g',ch:[]})},'Brackets'));
 if(hasPow)r2.appendChild(key('x<sup>□</sup>','op tpl',function(){var last=cur.s[cur.i-1];if(!last||last.t==='op'){o.fb.className='fxfb meh';o.fb.textContent='Put the thing being raised to a power first, then press the power key.';return}ins({t:'p',ch:[]})},'Power'));
 if(hasRoot)r2.appendChild(key('√□','op tpl',function(){ins({t:'r',ch:[]})},'Square root'));
 var r3=row('nums');(hasNum?'1234567890.':'12').split('').forEach(function(n){r3.appendChild(key(n,'num',function(){ins({t:'n',v:n})}))});
 var r4=row('nav');r4.appendChild(key('◀','ctl',prev,'Back a box'));r4.appendChild(key('Next box ▶','ctl wide2',next,'Move to the next box'));r4.appendChild(key('⌫','ctl',back,'Delete'));r4.appendChild(key('Clear','ctl',function(){root.length=0;reg=[];cur={s:root,i:0};render()}));
 render();
 /* boxes to an equation tree the checker understands */
 function lin(s){return s.map(function(n){return n.t==='a'?n.h:n.t==='n'?n.v:n.t==='op'?n.c:n.t==='f'?'('+lin(n.n)+') ÷ ('+lin(n.d)+')':n.t==='g'?'('+lin(n.ch)+')':n.t==='r'?'√('+lin(n.ch)+')':''}).join(' ')}
 function conv(s){var out=[];s.forEach(function(n){var last=out[out.length-1];
  if(n.t==='a')out.push({k:'a',h:n.h});else if(n.t==='n')out.push({k:'a',h:n.v});else if(n.t==='op')out.push({k:'op',c:n.c});
  else if(n.t==='f')out.push({k:'f',n:conv(n.n),d:conv(n.d)});else if(n.t==='g')out.push({k:'g',o:'(',c:')',ch:conv(n.ch)});
  else if(n.t==='r'){out.push({k:'a',h:'√'});out.push({k:'g',o:'(',c:')',ch:conv(n.ch)})}
  else if(n.t==='p'&&last){var sp=lin(n.ch);if(last.k==='a'){last.h+='<sup>'+sp+'</sup>';last.sup=sp}else if(last.k==='g'){last.c=')<sup>'+sp+'</sup>';last.sup=sp}else if(last.k==='f'){out[out.length-1]={k:'g',o:'(',c:')<sup>'+sp+'</sup>',sup:sp,ch:[last]}}}});
  return out}
 function emptyBox(s){return s.some(function(n){return n.t==='f'?(!n.n.length||!n.d.length||emptyBox(n.n)||emptyBox(n.d)):n.ch?(!n.ch.length||emptyBox(n.ch)):false})}
 function check(){if(!root.length){o.fb.className='fxfb meh';o.fb.textContent='Build it first.';return}if(emptyBox(root)){o.fb.className='fxfb meh';o.fb.textContent='There\'s an empty box. Fill it in or delete it.';return}
  var res=fxJudgeT(an,conv(root));if(res.ok){o.result(true);return}o.result(false,false);var t=o.tries();
  o.fb.className='fxfb meh';o.fb.innerHTML=res.msg+(t>=2?' <button type="button" class="fxshow">Show me</button>':'');var sb=o.fb.querySelector('.fxshow');if(sb)sb.onclick=function(){o.peek();o.result(false,true)};
  Wb.classList.remove('shake');void Wb.offsetWidth;Wb.classList.add('shake')}
 mainBtn('Check',check);skipBtn(function(){o.peek();var keep=Wb.innerHTML;Wb.innerHTML=fxR(an.tree);Wb.classList.add('peek');setTimeout(function(){Wb.classList.remove('peek');render()},2500)},'👀 Peek');
 keyH=function(e){if(!Wb.isConnected){document.removeEventListener('keydown',keyH,true);return}if(e.ctrlKey||e.metaKey||e.altKey)return;var k=e.key,hit=true;
  if(/^[0-9.]$/.test(k))ins({t:'n',v:k});else if(k==='+')ins({t:'op',c:'+'});else if(k==='-')ins({t:'op',c:'−'});else if(k==='*')ins({t:'op',c:'×'});else if(k==='=')ins({t:'op',c:'='});
  else if(k==='/')ins({t:'f',n:[],d:[]});else if(k==='('||k==='[')ins({t:'g',ch:[]});else if(k===')'||k===']'||k==='ArrowRight'||k==='Tab')next();else if(k==='ArrowLeft')prev();else if(k==='^'&&hasPow)ins({t:'p',ch:[]});else if(k==='Backspace')back();
  else if(k==='Enter'){if(P.onMain)P.onMain()}else if(k.length===1&&/[a-zA-Z]/.test(k)){var m=syms.filter(function(h){return fxStrip(h).charAt(0)===k});if(m.length)ins({t:'a',h:m[0]});else hit=false}else hit=false;
  if(hit){e.preventDefault();e.stopImmediatePropagation()}};
 document.addEventListener('keydown',keyH,true);
 return function(){document.removeEventListener('keydown',keyH,true)}}
(function(){var st=document.createElement('style');st.textContent='.fxwrite{min-height:70px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;border:2px dashed var(--line)}.fxwrite.right{border:2px solid var(--good-line);background:var(--good-bg)}.fxwrite.shown,.fxwrite.peek{border:2px solid #c98a12}.fxwrite.shake{animation:fxshake .35s}'+'.fxph{font-family:var(--sans);font-size:15px;color:var(--muted)}.fxcaret{display:inline-block;width:2px;height:1.1em;background:var(--accent);margin-left:3px;vertical-align:middle;animation:fxpulse 1s steps(2) infinite}.fxcaret.up{height:.7em;vertical-align:super}'+'.fxkeys{display:flex;flex-direction:column;gap:7px}.fxkrow{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.fxkey{font:inherit;min-width:44px;height:44px;padding:0 10px;border-radius:11px;border:1.5px solid var(--line);background:var(--panel);color:var(--text);cursor:pointer;font-size:17px}'+'.fxkey.sym{font-family:var(--serif);font-size:21px;background:var(--accent-bg);border-color:transparent;color:var(--accent-text)}.fxkey.op{font-size:20px;font-weight:700}.fxkey.wide{font-size:14px}.fxkey.on{background:var(--accent);color:var(--on-accent)}.fxkey.num{background:var(--bg)}.fxkey.ctl{font-size:14px;color:var(--muted)}.fxkey:active{transform:scale(.95)}'+'.fxshow{font:inherit;font-weight:800;border:0;background:none;color:var(--accent-text);text-decoration:underline;cursor:pointer}.fxpeek{margin:6px 0}.fxpeek summary{cursor:pointer;color:var(--muted);font-size:14px}';document.head.appendChild(st)})();
(function(){var st=document.createElement('style');st.textContent='.fxmode{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:var(--soft);border-radius:12px;padding:4px}.fxmode button{font:inherit;font-size:15px;font-weight:800;border:0;border-radius:9px;padding:9px;background:none;color:var(--muted);cursor:pointer}.fxmode button.on{background:var(--panel);color:var(--text);box-shadow:0 1px 3px rgba(0,0,0,.14)}'+'.fxpad{position:relative;border:2px solid var(--line);border-radius:16px;background:var(--panel);overflow:hidden}.fxpad canvas{display:block;width:100%;touch-action:none;cursor:crosshair}.fxpad.lock canvas{pointer-events:none;opacity:.9}'+'.fxpadh{position:absolute;left:0;right:0;top:38%;text-align:center;color:var(--muted);font-size:15px;pointer-events:none}.fxpadt{position:absolute;right:8px;top:8px;display:flex;gap:6px}.fxpadt button{font:inherit;font-size:13px;font-weight:700;border:1.5px solid var(--line);background:var(--bg);color:var(--text);border-radius:999px;padding:5px 11px;cursor:pointer}'+'.fxpeekv{position:absolute;inset:auto 8px 8px 8px;margin:0;background:var(--accent-bg)}.fxcmp{margin-top:12px;display:flex;flex-direction:column;gap:8px;border:2px solid var(--accent);border-radius:16px;padding:12px 14px;background:var(--bg)}'+'.fxself{display:flex;gap:8px}.fxself button{flex:1;font:inherit;font-size:16px;font-weight:800;border:0;border-radius:12px;padding:12px;cursor:pointer}.fxyes{background:var(--good-line);color:#fff}.fxno{background:var(--soft);color:var(--text)}'+'.fxbox{display:inline-flex;align-items:center;justify-content:center;min-width:1.1em;min-height:1.15em;padding:0 .12em;border-radius:5px;cursor:pointer}.fxbox.empty{border:1.5px dashed var(--muted);min-width:1.3em}.fxbox.on{background:var(--accent-bg);outline:2px solid var(--accent)}.fxwrite .fxf{margin:0 .2em}'+'.fxrt{white-space:nowrap}.fxrtin{border-top:.07em solid currentColor;padding:0 .1em;margin-left:.05em}.fxkf{display:inline-flex;flex-direction:column;align-items:center;gap:3px}.fxkf i{display:block;width:13px;height:10px;border:1.5px solid currentColor;border-radius:2px}.fxkf i:first-child{margin-bottom:1px;box-shadow:0 3px 0 -1.5px currentColor}'+'.fxkey.tpl{min-width:52px;font-size:17px}.fxkey.wide2{min-width:120px;font-weight:800;color:var(--accent-text)}.fxans.right{border:2px solid var(--good-line);background:var(--good-bg)}.fxans.shown{border:2px solid #c98a12}';document.head.appendChild(st)})();
/* ----- putting the cards into lessons ----- */
var FX_TRACKS={theory:1,maths:1,gp:1,ap:1,gc:1,ac:1,gcs:1,calc:1,gm:1,am:1,qm:1},FX_MTR={calc:1,gm:1,am:1,maths:1};
function fxLoc(l){for(var ui=0;ui<UNITS.length;ui++){var li=UNITS[ui].lessons.indexOf(l);if(li>=0)return {ui:ui,li:li}}return null}
var FX_TROWS={};function fxTrackRows(tr){if(FX_TROWS[tr])return FX_TROWS[tr];var rel={ap:['ap','gp'],ac:['ac','gc'],gp:['gp','ap'],gc:['gc','ac'],theory:['theory','maths'],maths:['maths','theory'],gcs:['gcs','gp','gc']}[tr]||[tr],out=[];
 UNITS.forEach(function(u,ui){if(rel.indexOf(trk(ui))<0)return;u.lessons.forEach(function(x){x.cards.forEach(function(c){if(c.t==='T'&&c.h&&c.h.indexOf('class="key"')>=0)out=out.concat(fxRows(c.h))})})});return FX_TROWS[tr]=out}
function fxLessonEqs(l,ui){var unitRows=[],utext='';UNITS[ui].lessons.forEach(function(x){x.cards.forEach(function(c){if(c.h)utext+=' '+c.h;if(c.e)utext+=' '+c.e})});UNITS[ui].lessons.forEach(function(x){x.cards.forEach(function(c){if(c.t==='T'&&c.h&&c.h.indexOf('class="key"')>=0)unitRows=unitRows.concat(fxRows(c.h))})});
 var out=[],words=trk(ui)==='gc'||trk(ui)==='gcs'||trk(ui)==='ac',maths=!!FX_MTR[trk(ui)],rule=trk(ui)==='calc'||trk(ui)==='gm'||trk(ui)==='am';
 l.cards.forEach(function(c,ci){if(c.t!=='T'||!c.h||c.h.indexOf('class="eq"')<0)return;var d=document.createElement('div');d.innerHTML=c.h;
  [].forEach.call(d.querySelectorAll('.eq'),function(e,k0){var nx=e.nextElementSibling,rows=nx&&nx.classList.contains('key')?fxRows('<div>'+nx.outerHTML+'</div>'):[];rows=rows.concat(fxRows(c.h));if(rule)l.cards.forEach(function(c2){if(c2.t==='T'&&c2.h&&c2!==c)rows=rows.concat(fxRows(c2.h))});else rows=rows.concat(unitRows).concat(fxTrackRows(trk(ui)));
   String(e.innerHTML).split(/(?:\s*&nbsp;\s*){2,}|\s{3,}/).forEach(function(part,pk){var eh=part.trim().replace(/^[A-Za-z][a-z]{2,}(?:\s+[a-z]{3,})*\s+(?=[^\s=]+\s*=)/,'');if(!eh)return;var k=k0*10+pk;var an=fxAn(eh,rows,{words:words,text:utext,maths:maths});if(an&&maths&&(an.idx.list.some(function(a){var n=fxNorm(fxBase(a.h));return FX_EN.test(n)||(/^[a-z]{4,}$/i.test(n)&&!FX_FN.test(n)&&!FX_DICT[n])})||(fxStrip(eh).match(/=/g)||[]).length>1))an=null;if(an&&rule&&an.idx.list.filter(function(a){return a.kd&&a.kd.t==='n'&&!/^[012]$/.test(fxNorm(fxBase(a.h)))}).length)an=null;if(an&&an.formula&&!out.some(function(o){return fxNorm(o.h)===fxNorm(eh)}))out.push({ci:ci,k:k,h:eh,rows:rows,an:an,words:words,text:utext,maths:maths})})})});
 return out}
var playCards_fx=playCards;playCards=function(l){var out=playCards_fx(l);if(out._fx)return out;out._fx=1;
 try{var lc=fxLoc(l);if(!lc||!FX_TRACKS[trk(lc.ui)])return out;var eqs=fxLessonEqs(l,lc.ui).slice(0,2);if(!eqs.length)return out;
  eqs.slice().reverse().forEach(function(q){var at=-1;for(var i=0;i<out.length;i++)if(out[i]._key===l.id+'#'+q.ci){at=i;break}if(at<0)return;var j=at+1;while(j<out.length&&out[j]._auto&&out[j].t!=='E')j++;
   var card=fxCard(q.h,q.rows,l.id,l.title,l.id+'#'+q.ci+'@'+q.k,'learn',q.words,q.maths);if(card){card.text=q.text;out.splice(j,0,card)}});
  var kp=-1;for(var i=out.length-1;i>=0;i--){if(out[i].t==='T'&&/<h3[^>]*>\s*(key points|recap|summary)/i.test(out[i].h||'')){kp=i;break}}if(kp<0)for(i=out.length-1;i>=0;i--)if(out[i].t==='Z'){kp=i;break}
  if(kp>0)eqs.slice().reverse().forEach(function(q){var card=fxCard(q.h,q.rows,l.id,l.title,l.id+'#'+q.ci+'@'+q.k,'recall',q.words,q.maths);if(card){card.text=q.text;out.splice(kp,0,card)}});
  /* number practice from the formula, where the lesson doesn't already have a calculation drill */
  var hasSkill=l.cards.some(function(c){return c.t==='W'&&c.w==='calcDrill'&&c.par&&[].concat(c.par.skill||[]).length});
  var evl=eqs.filter(function(q){return q.an.f&&q.an.lhs});
  if(!hasSkill&&evl.length){var z=out.length-1;while(z>0&&out[z].t!=='Z')z--;if(z>0)out.splice(z,0,{t:'W',w:'calcDrill',par:{bank:function(){return fxBank(evl.map(function(q){return fxAn(q.h,q.rows,{words:q.words,text:q.text,maths:q.maths})}),10)},need:4,title:l.title,label:'Equation practice'},p:'<b>Equation practice.</b> Use the formula from this lesson. Get 4 right to master it.',_auto:1,_key:null})}
 }catch(e){if(window.console)console.error(e)}return out};
/* ----- equations to remember (Review page) ----- */
function fxReview(){var due=fxDue();if(!due.length){toast('🧮','No equations due','They come back a few days after you learn them');return}var x=fxMem();
 var cs=due.slice(0,8).map(function(k){var e=x.eqs[k];return {t:'E',eqh:e.h,rows:e.rows||[],lid:e.lid,title:e.t,key:k,stage:'review',words:!!e.words,maths:!!e.maths,_auto:1,_key:null}});
 if(document.querySelector('#player.open'))closePlayer();P={mode:'eqrev',cards:cs,i:0,xp:0,right:0,asked:0,title:'Equations to remember',color:'#534AB7',unit:'Equations to remember',combo:0,best:0,cbonus:0,mistakes:0,fixed:0,newBadges:[],levelUp:null};openPlayer()}
var finish_fx=finish;finish=function(){if(typeof P!=='undefined'&&P&&P.mode==='eqrev'){P.finished=true;P.quiet=true;$('pBar').style.width='100%';var left=fxDue().length;
  $('pBody').innerHTML='<div class="done-screen"><div class="dicon" style="font-size:64px">🧮</div><h2>Equations done</h2><p class="note" style="font-size:16px">'+(left?left+' still due: they\'ll come back soon.':'All your equations are fresh. They\'ll come back in a few days.')+'</p></div>';foot('','','');skipBtn(null);mainBtn('Done',function(){closePlayer()});$('pXP').textContent=P.xp?'+'+P.xp+' XP':'';try{sfx('done')}catch(e){}return}
 return finish_fx.apply(this,arguments)};
var decorReview_fx=decorReview;decorReview=function(){decorReview_fx.apply(this,arguments);var pg=$('page-review');if(!pg||pg.querySelector('#fxRev'))return;var x=fxMem(),n=Object.keys(x.eqs).length;if(!n)return;var due=fxDue().length;
 var c=document.createElement('section');c.id='fxRev';c.className='card fxrev';c.innerHTML='<div class="fxrh"><span class="fxri">🧮</span><div><b>Equations to remember</b><p class="small">'+n+' learnt · '+(due?'<b>'+due+' due today</b>':'none due today')+'</p></div></div><button type="button" class="wbtn"'+(due?'':' disabled')+'>'+(due?'Write them from memory':'Come back later')+'</button>';
 c.querySelector('button').onclick=fxReview;var lx=pg.querySelector('#lxRev');if(lx)lx.parentNode.insertBefore(c,lx.nextSibling);else pg.appendChild(c)};
(function(){var st=document.createElement('style');st.textContent=
 '.fxf{display:inline-flex;flex-direction:column;align-items:stretch;vertical-align:middle;margin:0 .18em;line-height:1.2;text-align:center}.fxn{border-bottom:.07em solid currentColor;padding:0 .3em .1em}.fxd{padding:.12em .3em 0}.fxf .fxf{font-size:.9em}'+
 '.fxo{padding:0 .22em}.fxo.fxc{padding:0 .3em 0 0}.fxs{display:inline-block;width:.18em}.fxb.tall{font-size:1.75em;font-weight:300;line-height:1;vertical-align:middle;position:relative;top:-.04em}.eq.fxon{line-height:1.3;padding-top:12px;padding-bottom:12px}'+
 '.fxcard{display:flex;flex-direction:column;gap:12px}.fxk{font:800 12px var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--accent-text)}.eq.fxbig{font-size:24px;margin:4px 0}.eq.fxmid{font-size:19px;margin:6px 0;text-align:left}'+
 '.fxhl{background:#f5c542;color:#2b2000;border-radius:5px;padding:0 .12em;box-shadow:0 0 0 3px rgba(245,197,66,.35)}.fxlead{margin:0;font-size:16px;line-height:1.55}'+
 '.fxpart{display:flex;gap:14px;align-items:flex-start;background:var(--bg);border:1.5px solid var(--line);border-radius:14px;padding:12px 14px}.fxsym{font-family:var(--serif);font-size:30px;min-width:52px;text-align:center;line-height:1.1}.fxsym.sm{font-size:22px}.fxpart b{font-size:16px}'+
 '.fxu{display:block;font-size:14px;color:var(--muted);margin-top:2px}.fxdo{margin:6px 0 0;font-size:15px;line-height:1.5}.fxsay{font-family:var(--serif);font-size:19px;line-height:1.5;background:var(--accent-bg);border-radius:12px;padding:12px 14px;margin:0}'+
 '.fxwk{margin:0;padding-left:22px;display:flex;flex-direction:column;gap:8px;font-size:15px;line-height:1.5}.fxv{color:var(--accent-text);font-weight:700}.fxstep{font-family:var(--serif);font-size:17px;margin:4px 0}'+
 '.fxslot{display:inline-block;min-width:1.4em;padding:0 .2em;border-bottom:3px solid var(--line);color:var(--muted);font-family:var(--sans);font-size:.8em;text-align:center}.fxslot.now{border-color:var(--accent);color:var(--accent-text);animation:fxpulse 1s ease-in-out infinite}@keyframes fxpulse{50%{opacity:.45}}'+
 '.fxok{color:var(--good)}.fxok.fxhelp{color:#c98a12}.fxtiles{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.fxtile{font-family:var(--serif);font-size:21px;min-width:52px;padding:8px 12px;border-radius:12px;border:2px solid var(--line);background:var(--panel);color:var(--text);cursor:pointer}.fxtile.used{opacity:.25}.fxtile.shake{animation:fxshake .35s}@keyframes fxshake{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}'+
 '.fxfb{margin:0;min-height:22px;text-align:center;font-size:15px}.fxfb.good{color:var(--good)}.fxfb.meh{color:#c98a12}.fxrev .fxrh{display:flex;gap:12px;align-items:center;margin-bottom:10px}.fxri{font-size:30px}.fxrev p{margin:2px 0 0}';
 document.head.appendChild(st)})();
