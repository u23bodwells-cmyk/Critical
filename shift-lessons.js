/* ===== Shift Ready lessons =====
   Every Python and comms session gets a Critical-style lesson: one card at a time, Check / Continue,
   combos, hints and XP. Python cards run real Python (Pyodide, in a worker) against hidden tests,
   so pasting the example isn't possible: there isn't one, and the tests use different inputs. */
(function(){
var A=window.SR,X=window.ARC;if(!A)return;
function $(id){return document.getElementById(id)}
function esc(t){return String(t).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function sfx(k,n){try{if(X&&X.sfx)X.sfx(k,n)}catch(_){}}
function md(s){return esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')}

/* ---------- Python colouring ---------- */
var KWS={'if':1,'elif':1,'else':1,'for':1,'in':1,'while':1,'def':1,'return':1,'import':1,'from':1,'as':1,'break':1,'continue':1,'and':1,'or':1,'not':1,'True':1,'False':1,'None':1,'with':1,'pass':1,'is':1};
function hl(src){var re=/(#[^\n]*)|([fF]?"(?:\\.|[^"\\\n])*"?|[fF]?'(?:\\.|[^'\\\n])*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(\s*\()?/g,out='',last=0,m;
 while((m=re.exec(src))){out+=esc(src.slice(last,m.index));
  if(m[1])out+='<span class="cm">'+esc(m[0])+'</span>';else if(m[2])out+='<span class="st">'+esc(m[0])+'</span>';else if(m[3])out+='<span class="nu">'+esc(m[0])+'</span>';
  else if(KWS[m[4]])out+='<span class="kw">'+esc(m[4])+'</span>'+esc(m[5]||'');else if(m[5])out+='<span class="fn">'+esc(m[4])+'</span>'+esc(m[5]);else out+=esc(m[0]);last=re.lastIndex}
 return out+esc(src.slice(last))}
function codeBox(src){return '<pre class="lp-code">'+hl(src)+'</pre>'}

/* ---------- card builders ---------- */
function T(h,b,code,why){return {t:'T',h:h,b:b,code:code,why:why}}
function Q(p,o,a,e,hint,w){return {t:'Q',p:p,o:o,a:a,e:e,hint:hint,w:w}}
function QC(p,code,o,a,e,hint,w){return {t:'Q',p:p,code:code,o:o,a:a,e:e,hint:hint,w:w,mono:1}}
function O(p,items,e,mono){return {t:'O',p:p,items:items,e:e,mono:mono}}
function TP(p,target,e){return {t:'Y',p:p,ph:target,e:e}}            /* type it in phonetics */
function TW(p,spec){spec.t='Y';spec.p=p;return spec}                   /* type a phrase, marked by key words */
function K(a,m){return {a:a,m:m}}
function PY(o){o.t='P';return o}
function W(h,code,notes,out){return {t:'W',h:h,code:code,notes:notes,out:out}}      /* worked example: notes=[[line,'what happens'],...] */
function N(p,code,ans,e,miss){return {t:'N',p:p,code:code,ans:ans,e:e,miss:miss||{}}}   /* typed predict */
function C(p,a,b,ans,e){return {t:'C',p:p,a:a,b:b,ans:ans,e:e}}                       /* pick the better of two: ans 'a' or 'b' */
function H(p,text,e){return {t:'H',p:p,text:text,e:e}}                                 /* tap the errors: targets are written [[like this]] */
function R(h,pts,code){return {t:'R',h:h,pts:pts,code:code}}                           /* recap */
var GOTIT=K(['got it','ok','okay','will do','on it','roger','yep','sure'],'"Got it" or "OK" isn\'t a repeat-back. Say the instruction back, word for word.');
var FILL=K(['um','umm','uh','er','erm','basically','like','kind of','sort of','you know'],'Take out every filler word (um, like, basically...).');

/* ---------- phonetic marking ---------- */
var PW={A:'alfa',B:'bravo',C:'charlie',D:'delta',E:'echo',F:'foxtrot',G:'golf',H:'hotel',I:'india',J:'juliett',K:'kilo',L:'lima',M:'mike',N:'november',O:'oscar',P:'papa',Q:'quebec',R:'romeo',S:'sierra',T:'tango',U:'uniform',V:'victor',W:'whiskey',X:'x-ray',Y:'yankee',Z:'zulu','0':'zero','1':'one','2':'two','3':'three','4':'four','5':'five','6':'six','7':'seven','8':'eight','9':'niner','.':'decimal','-':'dash'};
var PALT={fife:'five',tree:'three',alpha:'alfa',juliet:'juliett',whisky:'whiskey',xray:'x-ray',hyphen:'dash',point:'decimal'};
function cap(w){return w.charAt(0).toUpperCase()+w.slice(1)}
function phSay(t){return t.split('').filter(function(c){return c!==' '}).map(function(c){return cap(PW[c.toUpperCase()])}).join(' ')}
function phCheck(v,target){var tip='';var ws=v.toLowerCase().replace(/x[\s-]?ray/g,'xray').replace(/[^a-z0-9\s-]/g,' ').replace(/(^|\s)-(\s|$)/g,' ').split(/\s+/).filter(Boolean).map(function(w){return PALT[w]||w});
 ws=ws.map(function(w){if(w==='nine'){tip=' Tip: say 9 as "Niner".';return 'niner'}return w});
 var want=target.toUpperCase().split('').filter(function(c){return c!==' '}).map(function(c){return {w:PW[c],c:c}});
 if(ws.indexOf('dash')<0)want=want.filter(function(x){return x.c!=='-'});
 for(var i=0;i<Math.max(ws.length,want.length);i++){var g=ws[i],x=want[i];
  if(!x)return {ok:false,m:'Too many words: '+target+' is just '+want.length+' words.'};
  if(!g)return {ok:false,m:'Keep going: you\'ve done '+ws.length+' of '+want.length+' words. Next is '+x.c+'.'};
  if(/^\d+$/.test(g))return {ok:false,m:'Say digits as words: '+g+' is "'+g.split('').map(function(d){return cap(PW[d])}).join(' ')+'".'};
  if(g!==x.w)return {ok:false,m:'Word '+(i+1)+' should be '+cap(x.w)+' (for '+x.c+'), not "'+g+'".'}}
 return {ok:true,m:tip}}

/* ---------- phrase marking ---------- */
function nrm(s){return ' '+String(s).toLowerCase().replace(/%/g,' percent ').replace(/°/g,' degrees ').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()+' '}
function hasAlt(t,a){var x=nrm(a).trim();return x.length<=3?t.indexOf(' '+x+' ')>=0:t.indexOf(x)>=0}
function twCheck(c,v){var t=nrm(v),w=t.trim()?t.trim().split(' '):[];
 if(w.length<(c.min||2))return 'Write a bit more: at least '+(c.min||2)+' words.';
 var bans=c.ban||[];for(var i=0;i<bans.length;i++){var b=bans[i];if(b.a.some(function(x){return t.indexOf(nrm(x))>=0}))return b.m}
 if(c.oneq){var q=(v.match(/\?/g)||[]).length;if(q!==1)return q?'That\'s '+q+' questions. Ask just one.':'End it with a question mark: make it a question.'}
 var need=c.need||[];for(var j=0;j<need.length;j++){var n=need[j];if(!n.a.some(function(x){return hasAlt(t,x)}))return n.m}
 return ''}

/* ---------- Python engine: Pyodide in a worker, so a loop that never ends can be stopped ---------- */
var HARNESS=String.raw`
import sys, io, json, time, random, re, os, traceback
time.sleep = lambda *a, **k: None
_rr = random.randint
class _NoInput(Exception):
    pass
class _Out:
    def __init__(self, T):
        self.T = T
    def write(self, s):
        s = str(s)
        if s:
            if len(self.T) > 3000:
                raise RuntimeError("Your program printed far too much. Is a loop running for ever?")
            self.T.append(["o", s])
        return len(s)
    def flush(self):
        pass
def _env(out, ns, prompts, src):
    low = out.lower()
    def has(*ws):
        return all(str(w).lower() in low for w in ws)
    def fn(name):
        f = ns.get(name)
        assert callable(f), "Make a function called " + name + "()."
        return f
    nums = [float(x) for x in re.findall(r"-?\d+(?:\.\d+)?", out)]
    code = "\n".join(l.split("#")[0] for l in src.splitlines())
    def uses(w):
        return w in code
    lines = [l.strip() for l in out.splitlines() if l.strip()]
    def near(a, b):
        return a is not None and abs(a - b) < 0.01
    return {"out": out, "low": low, "lines": lines, "ns": ns, "prompts": prompts, "src": src, "code": code, "has": has, "fn": fn, "nums": nums, "uses": uses, "near": near}
def _one(src, c):
    T = []
    prompts = []
    ins = [str(x) for x in c.get("in", [])]
    for f in c.get("rm", []):
        try:
            os.remove(f)
        except Exception:
            pass
    for a, b in c.get("rep", []):
        if a not in src:
            return {"T": [], "err": None, "waiting": False, "fail": "Keep this line as it was: " + a.strip(), "ns": {}, "prompts": [], "src": src}
        src = src.replace(a, b, 1)
    random.seed(c.get("seed", 1))
    rv = c.get("rand")
    if rv:
        it = [0]
        def _fr(a, b):
            v = rv[it[0] % len(rv)]
            it[0] += 1
            return max(a, min(b, v))
        random.randint = _fr
    def _inp(p=""):
        p = str(p)
        prompts.append(p)
        T.append(["p", p])
        if not ins:
            raise _NoInput(p)
        v = ins.pop(0)
        T.append(["i", v])
        return v
    ns = {"__name__": "__main__", "input": _inp}
    err = None
    waiting = False
    so = sys.stdout
    sys.stdout = _Out(T)
    try:
        exec(compile(src, "<your code>", "exec"), ns)
    except _NoInput:
        waiting = True
    except SyntaxError as e:
        err = {"type": type(e).__name__, "msg": str(e.msg), "line": e.lineno}
    except Exception as e:
        ln = None
        for fr in traceback.extract_tb(e.__traceback__):
            if fr.filename == "<your code>":
                ln = fr.lineno
        err = {"type": type(e).__name__, "msg": str(e), "line": ln}
    finally:
        sys.stdout = so
        random.randint = _rr
    return {"T": T, "err": err, "waiting": waiting, "fail": None, "ns": ns, "prompts": prompts, "src": src}
def __lab_run(src, cases, mode):
    res = []
    for c in json.loads(cases):
        r = _one(src, c)
        ok = True
        fail = r["fail"]
        out = "".join(t[1] for t in r["T"] if t[0] == "o")
        if fail:
            ok = False
        elif r["waiting"]:
            ok = False
            if mode == "test":
                fail = "Your program asked for more input than this test gives it."
        elif r["err"]:
            ok = False
        elif c.get("py"):
            env = _env(out, r["ns"], r["prompts"], r["src"])
            so = sys.stdout
            sys.stdout = io.StringIO()
            try:
                exec(c["py"], env)
            except AssertionError as a:
                ok = False
                fail = str(a) or "Not quite: read the task again."
            except Exception as x:
                ok = False
                fail = "Your code didn't give what the test expected (" + type(x).__name__ + ": " + str(x) + ")."
            finally:
                sys.stdout = so
        res.append({"ok": ok, "fail": fail, "T": r["T"][:600], "err": r["err"], "waiting": r["waiting"]})
    return json.dumps(res)
`;
var WSRC="importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');var P=loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'}),H=null;"+
 "onmessage=async function(e){var d=e.data;try{var py=await P;if(!H){py.runPython(d.h);H=py.globals.get('__lab_run')}if(d.ping){postMessage({id:d.id,ok:1});return}postMessage({id:d.id,ok:1,r:H(d.code,d.cases,d.mode)})}catch(err){postMessage({id:d.id,ok:0,err:String(err&&err.message||err)})}};";
var EW=null,ER=0,EFAIL=0,EQ={},EID=0;
function eNote(){var el=document.querySelector('.lp-eng');if(el){el.textContent=EFAIL?'Python couldn\'t load (it needs the internet the first time).':ER?'Python ready':'Starting Python…';el.className='lp-eng'+(EFAIL?' bad':ER?' ok':'')}
 if(P&&P.onEng)P.onEng()}
function eKill(){if(EW){try{EW.terminate()}catch(_){}EW=null}ER=0;var q=EQ;EQ={};for(var k in q){clearTimeout(q[k].t);q[k].res({ok:0,killed:1})}}
function eStart(){if(EW)return;EFAIL=0;try{EW=new Worker(URL.createObjectURL(new Blob([WSRC],{type:'text/javascript'})))}catch(e){EFAIL=1;eNote();return}
 EW.onmessage=function(e){var d=e.data,q=EQ[d.id];if(!q)return;delete EQ[d.id];clearTimeout(q.t);if(d.ok)ER=1;else if(!ER)EFAIL=1;eNote();q.res(d)};
 EW.onerror=function(){EFAIL=1;eKill();eNote()};
 eCall({ping:1})}
function eCall(msg,ms){eStart();if(!EW)return Promise.resolve({ok:0,err:'Python couldn\'t start'});var id=++EID;msg.id=id;msg.h=HARNESS;
 return new Promise(function(res){var wasReady=ER,t=setTimeout(function(){delete EQ[id];eKill();if(wasReady)eStart();else{EFAIL=1;eNote()}res({ok:0,timeout:1,wasReady:wasReady})},ms||(ER?6000:90000));
  EQ[id]={res:res,t:t};EW.postMessage(msg)})}
function pyRun(code,cases,mode){return eCall({code:code,cases:JSON.stringify(cases),mode:mode}).then(function(d){if(d.ok&&d.r){try{return {list:JSON.parse(d.r)}}catch(_){}}return {fail:d}})}
function friendly(e){var m=e.msg||'',t=e.type,L=e.line?'Line '+e.line+': ':'';
 if(t==='IndentationError')return L+(/expected an indented block/.test(m)?'the line after a colon (:) must be indented 4 spaces.':/unindent|unexpected indent/.test(m)?'this line\'s indent doesn\'t line up with the lines around it.':m);
 if(t==='SyntaxError'){if(/unterminated string|EOL/.test(m))return L+'a quote is opened but never closed.';if(/expected ':'/.test(m))return L+'this line needs a colon (:) at the end.';if(/was never closed/.test(m))return L+'a bracket is opened but never closed.';if(/Maybe you meant '=='|cannot assign/.test(m))return L+'to compare two things use == (two equals signs).';if(/unmatched/.test(m))return L+'there\'s a closing bracket with no opening one.';if(/Perhaps you forgot a comma/.test(m))return L+'something\'s missing between two items. A comma, maybe?';return L+'Python can\'t read this line ('+m+').'}
 if(t==='NameError'){var n=(m.match(/name '(\w+)'/)||[])[1]||'';return L+'Python doesn\'t know "'+n+'". Check the spelling'+(/^[A-Z]/.test(n)?' and the capital letter (Python is case-sensitive)':'')+', or make sure it\'s created before this line'+(n==='randint'?' (it\'s random.randint)':'')+(n==='time'||n==='random'?' (did you import it?)':'')+'.'}
 if(t==='TypeError'&&/concatenate|unsupported operand.*str|must be str|'str' and 'int'|'int' and 'str'/.test(m))return L+'you\'re mixing text and numbers. Use int() to turn text into a number, or a comma to print them together.';
 if(t==='ValueError'&&/invalid literal for int/.test(m))return L+'int() was given text that isn\'t a whole number.';
 if(t==='ZeroDivisionError')return L+'you divided by zero.';
 if(t==='IndexError')return L+'that list position doesn\'t exist. Positions start at 0.';
 if(t==='AttributeError'&&/read-only|object attribute/.test(m))return L+'that\'s a method: call it with brackets, like readings.append(325).';
 if(t==='RuntimeError')return m;
 return L+t+': '+m}

/* ---------- code editor (textarea over coloured text) ---------- */
function edMake(host,val,onCheck){host.innerHTML='<div class="ed"><div class="ed-g" aria-hidden="true"></div><div class="ed-s"><div class="ed-in"><pre class="ed-hl" aria-hidden="true"></pre><textarea class="ed-ta" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Code editor. Tab indents. Press Escape to leave the editor."></textarea></div></div></div>';
 var ta=host.querySelector('textarea'),pre=host.querySelector('.ed-hl'),g=host.querySelector('.ed-g');ta.value=val||'';
 function up(){pre.innerHTML=hl(ta.value)+'\n ';var n=ta.value.split('\n').length,h='';for(var i=1;i<=n;i++)h+='<div>'+i+'</div>';g.innerHTML=h;if(onCheck&&onCheck.change)onCheck.change()}
 function ins(text,a,b){ta.focus();ta.setSelectionRange(a,b);var before=ta.value,ok=false;
  try{ok=text===''?(a===b||document.execCommand('delete',false)):document.execCommand('insertText',false,text)}catch(_){}
  var want=before.slice(0,a)+text+before.slice(b);if(!ok||ta.value!==want){ta.value=want;ta.setSelectionRange(a+text.length,a+text.length)}up()}
 ta.addEventListener('input',up);
 ta.addEventListener('keydown',function(e){var v=ta.value,a=ta.selectionStart,b=ta.selectionEnd,ls=v.lastIndexOf('\n',a-1)+1;
  if(e.key==='Tab'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();
   if(a===b&&!e.shiftKey){ins('    ',a,b);return}
   var le=v.indexOf('\n',b>a&&v[b-1]==='\n'?b-1:b);if(le<0)le=v.length;var blk=v.slice(ls,le),nb=e.shiftKey?blk.replace(/^ {1,4}/gm,''):blk.replace(/^/gm,'    ');ins(nb,ls,le);ta.setSelectionRange(ls,ls+nb.length);return}
  if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();if(onCheck)onCheck();return}
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();var line=v.slice(ls,a),ind=(line.match(/^ */)||[''])[0];if(/:\s*$/.test(line.replace(/#.*$/,'')))ind+='    ';ins('\n'+ind,a,b);return}
  if(e.key==='Backspace'&&a===b){var ln=v.slice(ls,a);if(ln.length&&/^ +$/.test(ln)){e.preventDefault();var n=ln.length%4||4;ins('',a-n,a)}return}
  if(e.key==='Escape'){e.stopPropagation();ta.blur()}});
 up();return {ta:ta,get:function(){return ta.value},set:function(v){ta.value=v;up()},mark:function(ln){[].forEach.call(g.children,function(d,i){d.classList.toggle('bad',i+1===ln)})}}}

/* ===================================================================================
   LESSONS
   =================================================================================== */
function one(v,want){return {in:[String(v)],py:'assert len(lines) == 1, "Print exactly one message. With '+v+' you printed " + str(len(lines)) + "."\nassert lines[0].upper() == "'+want.toUpperCase()+'", "With '+v+' it should print '+want+', not " + lines[0]'}}
function exact(inp,want,say){return {in:inp,py:'assert lines == '+JSON.stringify(want)+', "'+say+'"'}}
var L={};

/* ---------------- Python, week 1 ---------------- */
L['py-1-0']=[
T('A screen is just printed values','Every number on a control-room screen (power, pressure, temperature) was put there by a program. Today you make Python **show** values and **calculate** them. The question to answer: how does Python tell text from a sum?'),
T('print() shows things','`print()` shows what is inside its brackets. Text goes in "quotes" and prints exactly as written. Without quotes, Python works the sum out first and prints the answer.',`print("Hello, control room")
print(12 * 60)`,'Rule: quotes mean text, no quotes means calculate.'),
W('Worked example: quotes or no quotes',`print("Hello, control room")
print(12 * 60)
print("12 * 60")`,[[0,'In quotes, so it is text. Python prints it exactly as typed: Hello, control room'],[1,'No quotes. Python works out 12 * 60 = 720, then prints 720.'],[2,'Quotes again, so it is just text. Python does no maths and prints 12 * 60 exactly as typed.']],`Hello, control room
720
12 * 60`),
QC('What does this print?','print(8 * 5)',['40','8 * 5','85','13'],0,'No quotes, so Python calculates: 8 times 5 is 40.','Are there quotes round the sum?',['','Python would print the sum as written only if it were in quotes. Here there are none, so it calculates.','You glued the digits together like text. Digits only glue inside quotes; the * here means multiply.','That is 8 + 5. The symbol is *, which means times.']),
T('Maths symbols','`+` add, `-` subtract, `*` times, `/` divide, `**` power (`2 ** 3` is 2 × 2 × 2). Python follows the order from maths: brackets, then powers, then `*` and `/`, then `+` and `-`. On text, `+` glues pieces together.',`print(2 ** 3 + 1)
print((1 + 2) * 4)`,'Same order as maths class: brackets first, then power, then times, then add.'),
W('Worked example: order of working',`print(1630 * 2)
print(2 ** 3 + 1)
print((1 + 2) * 4)`,[[0,'1630 * 2 = 3260 (two reactors of 1630 MW).'],[1,'Power first: 2 ** 3 = 8. Then add: 8 + 1 = 9.'],[2,'Brackets first: 1 + 2 = 3. Then 3 * 4 = 12.']],`3260
9
12`),
N('What does this print?','print(10 - 2 * 3)','4','Times comes before minus: 2 * 3 is 6, then 10 - 6 is 4.',{'24':'You worked left to right: 10 - 2 = 8, then 8 * 3 = 24. Python does * before -.','8':'You subtracted 2 and ignored the * 3. Python does 2 * 3 first.'}),
QC('What does this print?','print("5" + "5")',['55','10','5 + 5','An error'],0,'The quotes make these two pieces of text, and + glues text together.','Look closely at the quotes.',['','To get 10 the 5s would need to be numbers. In quotes they are text.','Python never prints a sum as written. It glues the two pieces of text together instead.','Gluing two pieces of text is fine. (Text + a number is the combination that errors, later.)']),
O('Put these lines in order so the screen shows the plant name, then the reactor count, then the total power.',['print("Hinkley Point C")','print("Reactors: 2")','print(2 * 1630)'],'Lines run top to bottom, so the output appears in the same order as the code.',1),
PY({k:'fill',p:'Fill the gap so it prints the minutes in an **8-hour** shift. Python must do the sum.',code:'print(___ * 60)',out:'480',
 tests:[{py:'assert "___" not in code, "Replace the ___ with a number."\nassert "480" not in code, "Do not type 480: let Python multiply."\nassert lines == ["480"], "It should print 480."'},{rep:[['* 60','* 30']],py:'assert lines == ["240"], "Keep the multiplication: 8 * 30 should give 240."'}],
 hints:['How many hours are in the shift?','The gap is just the number of hours. Minutes = hours * 60.','Type the shift length from the task into the gap and nothing else.'],sol:'print(8 * 60)'}),
PY({k:'fix',p:'This program has **2 bugs**. Run it, fix the error, then check what the second line prints. It should print `Hello, control room` then `720`.',code:'print("Hello, control room)\nprint("12 * 60")',out:'Hello, control room\n720',
 tests:[{py:'assert "720" not in code, "Do not type 720: let Python work it out."\nassert lines == ["Hello, control room", "720"], "It should print Hello, control room, then 720. Yours: " + " | ".join(lines)'}],
 hints:['Run it. Python points at line 1: look at the quotes.','Line 2 runs, but it prints the sum as text. What turns text into a calculation?','Line 1 needs a closing quote. Line 2: the sum goes bare inside print( ).'],sol:'print("Hello, control room")\nprint(12 * 60)'}),
PY({k:'write',p:'Hinkley Point C will have 2 reactors of 1630 MW each. With **one** `print()` and `*`, print the total power. Python does the maths: do not type the answer.',code:'# Print the total power here\n',out:'3260',
 tests:[{py:'assert "3260" not in code, "Do not type 3260: let Python work it out with *."\nassert lines == ["3260"], "It should print just 3260."'},{rep:[['*','+']],py:'assert lines == ["1632"], "Use the * between your two numbers."'},{py:'assert uses("*") and uses("1630"), "Multiply 1630 by the number of reactors."'}],
 steps:[{p:'You know there are 2 reactors with 1630 MW each. What goes between 2 and 1630?',o:['*','+','x'],a:0,w:['','+ would add them: 2 + 1630 is 1632, not the total.','x is a letter. Python only understands * for times.']},{p:'Should 3260 appear anywhere in your code?',o:['Yes, it is the answer','No, Python works it out'],a:1,w:['Then Python does no maths. The hidden tests catch typed answers.','']}],
 hints:['Which operator means times?','Total = number of reactors times MW per reactor, inside print( ).','print( ___ * ___ ) with the two numbers from the task.'],sol:'print(2 * 1630)'}),
PY({k:'write',p:'Print how many **minutes** are in a 12-hour shift on one line, then how many **seconds** on the next. Python does the maths.',code:'',out:'720\n43200',
 tests:[{py:'assert "720" not in code and "43200" not in code, "Let Python work the numbers out with *."\nassert lines[:2] == ["720", "43200"], "Line 1 should be 720 and line 2 should be 43200."'},{py:'assert code.count("print") == 2, "You need exactly two print() lines."\nassert uses("*"), "Use * to multiply."'},{py:'assert len(lines) == 2, "Print two lines only: minutes, then seconds."'}],
 steps:[{p:'How many minutes are in one hour?',o:['60','100','24'],a:0,w:['','That is not how clocks work: an hour is 60 minutes.','24 is hours in a day.']},{p:'Seconds in a shift: what do you multiply 12 hours by?',o:['60 once','60 twice (hours to minutes, minutes to seconds)','1000'],a:1,w:['That only reaches minutes. One more step to seconds.','','1000 is for milliseconds.']}],
 hints:['A shift is 12 hours. How many minutes are in each hour?','Minutes = hours times 60. Seconds = minutes times 60 again.','Two print() lines: the first multiplies 12 by 60. The second multiplies by 60 once more.'],sol:'print(12 * 60)\nprint(12 * 60 * 60)'}),
PY({k:'write',bonus:1,p:'Print `Alert! ` five times on one line, but type the word **only once**. Text can be multiplied too: `"ab" * 3` gives `ababab`.',code:'',out:'Alert! Alert! Alert! Alert! Alert!',
 tests:[{py:'assert code.count("Alert") == 1, "Type Alert only once."\nassert out.strip() == "Alert! Alert! Alert! Alert! Alert!", "It should print Alert! five times on one line."'}],
 hints:['Which operator repeats text?','Put the text, with a space after the !, in quotes and multiply it by 5 inside print().','print("Alert! " ___ ___)'],sol:'print("Alert! " * 5)'}),
R('Recap: print and maths',['Quotes mean text, which prints as typed. No quotes means Python calculates first.','`+ - * / **` follow maths order: brackets, power, times and divide, then add and subtract.','On text, `+` glues and `*` repeats.'],`print(2 * 1630)`)];

L['py-1-1']=[
T('Handover: remembering a value','At handover you say "Unit 2 is at 98% power" and the next operator keeps it in mind. A program needs the same thing: a place to **store** a value and use it later. Question: how does Python remember, and how does it take in what you type?'),
T('Variables are labelled boxes','`power = 98` puts 98 in a box called power. Use the name later and Python fetches what is inside. A new value replaces the old one. In `print("Power:", power)` the comma prints a space between the items.','power = 98\npower = power + 2\nprint(power)','Python works out the right-hand side first, then stores the result in the name on the left.'),
W('Worked example: tracking power',`power = 98
power = power + 2
print("Power:", power)
print("power")`,[[0,'Box power now holds 98.'],[1,'Right side first: power + 2 = 98 + 2 = 100. Store 100 back in power; 98 is gone.'],[2,'The comma puts a space between the text and the value in the box: Power: 100'],[3,'Quotes mean text, so this prints the word power, not the value.']],`Power: 100
power`),
N('What does this print?',`temp = 300
temp = temp + 10
temp = temp - 4
print(temp)`,'306','temp goes 300, then 310, then 306. Each line replaces the old value.',{'310':'The third line changes temp again: 310 - 4 = 306.','300':'Every line stores a new value. temp is not stuck at its first value: 300, 310, 306.'}),
QC('What does this print?',`reactor = "Sizewell"
print(reactor)
print("reactor")`,['Sizewell\nreactor','Sizewell\nSizewell','reactor\nreactor','Sizewell\n"reactor"'],0,'Without quotes, print(reactor) prints the value in the box. With quotes it is just text.','Which line has quotes?',['','Quotes stop Python looking in the box. Line 3 prints the word.','Both lines would print the value only if neither had quotes. Line 3 has quotes, so it is text.','print does not add the quote marks; it only shows the text inside them.']),
T('input() asks, int() converts','`input("Question ")` shows the question, waits for typing, and gives back what was typed, **always as text**. `int()` turns text into a whole number. Text + a number is an error.',`name = input("Name? ")
temp = int(input("Temp? "))
print(name, temp + 1)`,'input() always gives text, even if you type digits.'),
W('Worked example: the user types 300',`temp = int(input("Temp? "))
print(temp + 5)`,[[0,'Python shows Temp? and waits. You type 300. input() hands back the text "300", int() turns it into the number 300, and temp stores it.'],[1,'temp is a number, so temp + 5 = 305.']],'305'),
QC('You run this and type 300. What happens?','temp = input("Temp? ")\nprint(temp + 5)',['An error','305','3005','300 5'],0,'input() gives text. Text + a number is a TypeError. Wrap it: int(input(...)).','What type does input() give back?',['','That would need temp to be a number. Without int(), it is the text "300".','Python will not glue text and a number: it refuses with a TypeError instead of guessing.','A comma would add a space. This line uses +, which cannot join text and a number.']),
O('Put the lines in order: ask for the name, then the shift, then print the welcome, then the shift line.',['name = input("Name? ")','shift = input("Day or night? ")','print("Welcome,", name)','print("You are on", shift, "shift.")'],'A variable must exist before you use it, so the questions come first.',1),
PY({k:'fill',p:'Fill the gap so it adds 5 to the temperature you type.',code:'reading = ___(input("Temperature? "))\nprint(reading + 5)',
 tests:[{in:['300'],py:'assert "___" not in code, "Replace the ___."\nassert lines == ["305"], "Typing 300 should print 305."'},{in:['12'],py:'assert lines == ["17"], "Typing 12 should print 17."'}],
 hints:['The program crashes if reading stays as text. What converts text?','The function that makes a whole number is called int.','Write that function name in the gap, before the brackets.'],sol:'reading = int(input("Temperature? "))\nprint(reading + 5)'}),
PY({k:'fix',p:'This should add 5 to the temperature you type, then print `Five degrees higher:` and the answer. It crashes. Run it, type a number, then fix it.',code:'reading = input("Temperature? ")\nnew_reading = reading + 5\nprint("Five degrees higher:", new_reading)',
 tests:[{in:['300'],py:'assert has("Five degrees higher: 305"), "With 300 typed in, it should print: Five degrees higher: 305"'},{in:['12'],py:'assert has("Five degrees higher: 17"), "With 12 typed in, it should print: Five degrees higher: 17"'}],
 hints:['Read the error: which two kinds of thing is it adding?','input() gives text. You cannot add 5 to text.','Wrap the whole input(...) call in int( ) on line 1.'],sol:'reading = int(input("Temperature? "))\nnew_reading = reading + 5\nprint("Five degrees higher:", new_reading)'}),
PY({k:'write',p:'Ask for a **name** and an **age**. Then print `<name> will be <age + 1> next year.`',code:'',out:'(typing Sam, then 14)\nSam will be 15 next year.',
 tests:[{in:['Sam','14'],py:'assert has("Sam will be 15 next year"), "Typing Sam then 14 should print: Sam will be 15 next year."'},{in:['Priya','16'],py:'assert has("Priya will be 17 next year"), "Typing Priya then 16 should print: Priya will be 17 next year."'},{in:['Mo','9'],py:'assert has("Mo will be 10 next year"), "Typing Mo then 9 should print: Mo will be 10 next year."'}],
 steps:[{p:'You ask for the age and need to add 1 to it. What must you do to the typed age first?',o:['Nothing','Wrap it in int()','Put it in quotes'],a:1,w:['Typed text cannot be added to 1: that is a TypeError.','','Quotes would make it text, which is the opposite of what you need.']},{p:'Which input line gets int()?',o:['The name','The age','Both'],a:1,w:['A name is text and should stay text.','','int("Sam") is an error: Sam is not a number.']}],
 hints:['You need two input() lines. Which one holds a number?','Turn only the age into a number with int(), then print with age + 1.','print(name, "will be", ___, "next year.")'],sol:'name = input("Name? ")\nage = int(input("Age? "))\nprint(name, "will be", age + 1, "next year.")'}),
PY({k:'write',bonus:1,p:'Ask for a reactor name, its power in MW, and how many hours it runs. Print `<name> makes <power × hours> MWh`.',code:'',out:'(typing Sizewell, 1200, 3)\nSizewell makes 3600 MWh',
 tests:[{in:['Sizewell','1200','3'],py:'assert has("Sizewell makes 3600 MWh"), "Sizewell, 1200, 3 should print: Sizewell makes 3600 MWh"'},{in:['Torness','600','10'],py:'assert has("Torness makes 6000 MWh"), "Torness, 600, 10 should print: Torness makes 6000 MWh"'}],
 hints:['Three input() lines. Which ones hold numbers?','Both numbers need int(). Multiply them inside the print.','print(name, "makes", ___ * ___, "MWh")'],sol:'name = input("Reactor? ")\npower = int(input("Power (MW)? "))\nhours = int(input("Hours? "))\nprint(name, "makes", power * hours, "MWh")'}),
R('Recap: variables and input',['`name = value` stores a value; a new value replaces the old one.','`input()` always returns text, so use `int()` before maths.','Quotes make text; no quotes means Python looks in the box.'],`age = int(input("Age? "))`)];

L['py-1-2']=[
T('One number, three units','A log says the unit ran for 7510 seconds. Operators want hours, minutes and seconds. Question: how do you split one number into units?'),
T('Dividing in Python','`/` divides and always gives a decimal (a float): `7 / 2` is 3.5 and even `6 / 2` is 3.0. `//` says how many whole times it fits. `%` gives what is left over.','print(17 // 5)\nprint(17 % 5)','Think 17 sweets in bags of 5: 3 full bags (//) and 2 left over (%).'),
W('Worked example: three kinds of divide',`print(7 / 2)
print(17 // 5)
print(17 % 5)
print(6 / 2)`,[[0,'/ is ordinary division: 3.5.'],[1,'17 // 5: 5 goes into 17 three whole times, so 3.'],[2,'17 % 5: after 3 bags of 5 (15), 2 are left, so 2.'],[3,'/ always gives a float, even when it divides exactly: 3.0, not 3.']],`3.5
3
2
3.0`),
N('What does this print?','print(25 // 4, 25 % 4)','6 1','4 goes into 25 six times (24), with 1 left: 6 1.',{'6.25 1':'// drops the decimal part. It gives 6, not 6.25.','1 6':'The order follows the code: // result first (6), then % result (1).'}),
QC('What does this print?','print(6 / 2)',['3.0','3','6 / 2','2'],0,'/ always gives a float, even when it divides exactly.','Which divide operator is it?',['','That is what // would give. / always gives a decimal.','No quotes, so Python calculates it.','That is 6 divided by 3. Here the sum is 6 divided by 2.']),
T('f-strings','Put `f` before the quotes and write variables in `{curly brackets}`: Python swaps in their values. `{x:.1f}` rounds to 1 decimal place.',`total = 3260
print(f"Total: {total} MW")`,'The f before the quote makes the {} fill in. Without it you would see the braces.'),
W('Worked example: f-strings and rounding',`units = 2
total = units * 1630
print(f"Total: {total} MW")
print(f"{total / 1000:.1f} GW")`,[[0,'units holds 2.'],[1,'total = 2 * 1630 = 3260.'],[2,'{total} is replaced by 3260: Total: 3260 MW'],[3,'total / 1000 = 3.26. :.1f rounds to 1 decimal place: 3.3, then GW follows.']],`Total: 3260 MW
3.3 GW`),
QC('What does this print?','gw = 3.26\nprint(f"{gw:.1f} GW")',['3.3 GW','3.26 GW','3.2 GW','{gw:.1f} GW'],0,':.1f rounds to 1 decimal place, so 3.26 becomes 3.3.','Count the digits after the decimal point.',['','That keeps 2 decimals, which would be :.2f.','.1f rounds, it does not chop: 3.26 is nearer 3.3 than 3.2.','The f before the quote is there, so Python swaps the value in.']),
PY({k:'fill',p:'Fill the gaps to split `secs` into whole hours and the seconds left over after those hours.',code:'secs = 7510\nhours = secs ___ 3600\nleft = secs ___ 3600\nprint(f"{hours}h, {left} seconds left")',out:'2h, 310 seconds left',
 tests:[{py:'assert "___" not in code, "Fill in both gaps."\nassert lines == ["2h, 310 seconds left"], "It should print 2h, 310 seconds left."'},{rep:[['secs = 7510','secs = 3700']],py:'assert lines == ["1h, 100 seconds left"], "With 3700 it should print 1h, 100 seconds left."'}],
 hints:['Line 2 wants whole hours, line 3 wants what is left over.','Whole times it fits is //, the remainder is %.','Line 2 uses the one that drops the remainder; line 3 uses the one that keeps only the remainder.'],sol:'secs = 7510\nhours = secs // 3600\nleft = secs % 3600\nprint(f"{hours}h, {left} seconds left")'}),
O('Put the lines in order to turn seconds into hours and minutes.',['secs = int(input("Seconds? "))','h = secs // 3600','left = secs % 3600','m = left // 60','print(f"{h}h {m}m")'],'Each line uses a variable made above it: left comes from secs, and m comes from left.',1),
PY({k:'fix',p:'This should print `Shift length: 12 hours`, but look closely at what it prints.',code:'secs = 43200\nhours = secs / 3600\nprint(f"Shift length: {hours} hours")',out:'Shift length: 12 hours',
 tests:[{py:'assert lines == ["Shift length: 12 hours"], "It should print exactly: Shift length: 12 hours. Yours: " + " | ".join(lines)'},{rep:[['43200','7200']],py:'assert lines == ["Shift length: 2 hours"], "With 7200 seconds it should print Shift length: 2 hours."'},{rep:[['43200','50400']],py:'assert lines == ["Shift length: 14 hours"], "With 50400 seconds it should print Shift length: 14 hours."'}],
 hints:['Run it. Compare the number with the one you want.','Which divide gives a whole number, not a decimal?','Change one symbol on line 2.'],sol:'secs = 43200\nhours = secs // 3600\nprint(f"Shift length: {hours} hours")'}),
W('Worked example: sleep across midnight',`bed = 22
wake = 7
to_midnight = 24 - bed
print(to_midnight + wake)`,[[0,'Bedtime is the 22nd hour of the day (10 pm).'],[1,'Wake-up is at 7 the next morning.'],[2,'The clock wraps at 24, so count to midnight first: 24 - 22 = 2 hours.'],[3,'Then add the hours after midnight: 2 + 7 = 9 hours of sleep.']],'9'),
N('What does this print?','bed = 23\nwake = 6\nprint(24 - bed + wake)','7','1 hour to midnight, then 6 more: 7.',{'-17':'That is wake - bed (6 - 23). The clock wraps at midnight, so count to 24 first.','29':'That adds bed and wake. You need the hours left until midnight (24 - bed).'}),
PY({k:'write',p:'Sleep calculator. Ask for a **bedtime hour** (an evening hour from 18 to 23) and a **wake-up hour** (such as 7), in 24-hour time. Print how many hours of sleep that is.',code:'',out:'(typing 22, then 7)\n9',
 tests:[{in:['22','7'],py:'assert nums and nums[-1] == 9, "Bed at 22, up at 7 should give 9."'},{in:['21','6'],py:'assert nums and nums[-1] == 9, "Bed at 21, up at 6 should give 9."'},{in:['20','7'],py:'assert nums and nums[-1] == 11, "Bed at 20, up at 7 should give 11."'},{in:['23','6'],py:'assert nums and nums[-1] == 7, "Bed at 23, up at 6 should give 7."'}],
 steps:[{p:'Bed at 22, wake at 7. How many hours until midnight?',o:['22','24 - 22 = 2','7 - 22'],a:1,w:['That is the bedtime hour, not the time left.','','That is negative. The clock wraps at midnight instead.']},{p:'After midnight, how many more hours?',o:['The wake-up hour','24','Zero'],a:0,w:['','24 is a full day.','You still sleep until wake-up.']}],
 hints:['Two inputs, both need int(). Which hours does the night cross?','Hours to midnight is 24 - bed. Then add the hours after midnight.','print( 24 - ___ + ___ )'],sol:'bed = int(input("Bedtime hour? "))\nwake = int(input("Wake-up hour? "))\nprint(24 - bed + wake)'}),
PY({k:'write',bonus:1,p:'Ask for a number of seconds and print it as hours, minutes and seconds, like `2h 5m 10s`.',code:'',out:'(typing 7510)\n2h 5m 10s',
 tests:[{in:['7510'],py:'assert has("2h 5m 10s"), "7510 seconds should print 2h 5m 10s"'},{in:['3600'],py:'assert has("1h 0m 0s"), "3600 seconds should print 1h 0m 0s"'},{in:['59'],py:'assert has("0h 0m 59s"), "59 seconds should print 0h 0m 59s"'}],
 hints:['Peel it in stages: hours first.','Hours: secs // 3600. What is left: secs % 3600. Then split the leftover into minutes and seconds the same way with 60.','Then print(f"{h}h {m}m {s}s") once you have all three.'],sol:'secs = int(input("Seconds? "))\nh = secs // 3600\nleft = secs % 3600\nm = left // 60\ns = left % 60\nprint(f"{h}h {m}m {s}s")'}),
R('Recap: dividing and f-strings',['`/` gives a decimal, `//` gives whole times, `%` gives the remainder.','`f"{x}"` puts values in text; `:.1f` rounds to 1 decimal place.','To wrap a clock, count to 24 first.'],`print(f"{secs // 60}m {secs % 60}s")`)];

/* ---------------- Python, week 2 ---------------- */
L['py-2-0']=[
T('A setpoint decides','Pressure crosses a setpoint and an alarm comes in. Someone, or something, has to **decide**. Question: how does a program choose between actions?'),
T('if makes decisions','`if` checks a condition. If it is True, the indented lines under it run. The if line ends with a colon `:` and the lines it controls are indented 4 spaces. Compare with `>` `<` `>=` `<=` `==` (equal) `!=` (not equal).','temp = 330\nif temp > 320:\n    print("ALARM")\nprint("Logged")','Every alarm on a panel is an if: a reading crosses a setpoint and the alarm comes in.'),
W('Worked example: one if',`temp = 330
if temp > 320:
    print("ALARM")
print("Logged")`,[[0,'temp holds 330.'],[1,'Is 330 > 320? True, so Python goes into the indented block.'],[2,'The indented line runs: ALARM'],[3,'Not indented, so it is outside the if and always runs: Logged']],`ALARM
Logged`),
QC('What does this print?','temp = 300\nif temp > 320:\n    print("ALARM")\nprint("Logged")',['Logged','ALARM\nLogged','ALARM','Nothing'],0,'300 > 320 is False, so the indented line is skipped. Logged still runs.','Is the condition True or False?',['','Python only prints ALARM when the condition is True. 300 is not above 320.','ALARM is skipped. Logged is not indented, so it always runs.','The last line is outside the if, so it runs every time.']),
QC('And at exactly 320?','temp = 320\nif temp > 320:\n    print("ALARM")\nprint("Logged")',['Logged','ALARM\nLogged','ALARM','Nothing'],0,'> means strictly greater. 320 > 320 is False. (>= would include 320.)','Is 320 greater than 320?',['','320 is equal to 320, not greater, so the condition is False.','Same problem: > does not include the boundary value.','Logged is outside the if and always runs.']),
T('elif and else','`elif` checks another condition only if the ones above were False. `else` runs when none were True. Python runs the **first** True branch and skips the rest.',`if temp > 320:
    print("HIGH")
elif temp > 300:
    print("WARM")
else:
    print("Normal")`,'Only one branch runs: the first whose condition is True.'),
W('Worked example: first True wins',`temp = 335
if temp > 320:
    print("HIGH")
elif temp > 300:
    print("WARM")
else:
    print("Normal")`,[[1,'335 > 320 is True.'],[2,'Run this branch: HIGH.'],[3,'Python skips elif and else, even though 335 > 300 is also True.']],'HIGH'),
QC('temp is 310. What prints?',`if temp > 320:
    print("HIGH")
elif temp > 300:
    print("WARM")
else:
    print("Normal")`,['WARM','HIGH','Normal','WARM\nNormal'],0,'310 > 320 is False; 310 > 300 is True, so WARM. Then the rest is skipped.','Check the conditions from the top.',['','HIGH needs temp above 320. 310 is not.','Normal is only for when every condition above was False. The elif was True.','After a branch runs, the rest are skipped, so Normal does not print too.']),
N('temp is 320. What prints (HIGH, WARM or Normal)?',`if temp > 320:
    print("HIGH")
elif temp > 300:
    print("WARM")
else:
    print("Normal")`,'WARM','320 > 320 is False, but 320 > 300 is True, so WARM.',{'HIGH':'320 is not above 320: > excludes the boundary.','Normal':'320 is above 300, so the elif is True.'}),
Q('Which symbol checks whether two things are **equal**?',['==','=','!=','=>'],0,'= stores a value. == compares. != means "not equal".','Think of = as the storing symbol.',['','A single = stores a value into a name. It does not compare.','!= is the opposite: not equal.','=> is not valid Python. Greater-or-equal is >=.']),
O('Put the alarm program in order.',['temp = int(input("Temp: "))','if temp > 320:','    print("HIGH")','elif temp < 280:','    print("LOW")','else:','    print("Normal")'],'Each branch line ends with a colon and the line it controls sits under it, indented.',1),
PY({k:'fill',p:'Fill the gap so it prints `ALARM` for anything **above** 320 and `OK` otherwise.',code:'temp = int(input("Temp: "))\nif temp ___ 320:\n    print("ALARM")\nelse:\n    print("OK")',
 tests:[one(330,'ALARM'),one(320,'OK'),one(300,'OK')],
 hints:['Which comparison means greater than?','Use a symbol, not a word. 320 itself must give OK.','One character: the greater-than sign, on its own.'],sol:'temp = int(input("Temp: "))\nif temp > 320:\n    print("ALARM")\nelse:\n    print("OK")'}),
PY({k:'fix',p:'**Three bugs.** It should print `Exactly at the limit` when you type 320, and `Not at the limit` for anything else.',code:'temp = int(input("Temp: "))\nif temp = 320\n    print("Exactly at the limit")\nelse:\nprint("Not at the limit")',
 tests:[exact(['320'],['Exactly at the limit'],'Typing 320 should print only: Exactly at the limit'),exact(['300'],['Not at the limit'],'Typing 300 should print only: Not at the limit')],
 hints:['Run it and read line 2: Python is complaining about it.','To compare you need == (not =), and an if line ends with a colon.','After else: the next line must be indented 4 spaces.'],sol:'temp = int(input("Temp: "))\nif temp == 320:\n    print("Exactly at the limit")\nelse:\n    print("Not at the limit")'}),
PY({k:'write',p:'Pressure alarm. Ask for the pressure (a whole number) and print exactly one message:\n• above 162: `PORV OPEN`\n• above 158: `HIGH PRESSURE`\n• below 150: `LOW PRESSURE`\n• otherwise: `NORMAL`',code:'',
 tests:[one(165,'PORV OPEN'),one(160,'HIGH PRESSURE'),one(162,'HIGH PRESSURE'),one(158,'NORMAL'),one(145,'LOW PRESSURE'),one(150,'NORMAL')],
 steps:[{p:'Pressure is 165, which is above 162 and also above 158. Which check must come first?',o:['Above 158','Above 162','Below 150'],a:1,w:['Then 165 would print HIGH PRESSURE and never reach PORV OPEN.','','That is a different range, so it can sit last.']},{p:'Pressure is 158 exactly. Which message?',o:['HIGH PRESSURE','NORMAL'],a:1,w:['158 > 158 is False, so it is not high.','']}],
 hints:['Which limit is the biggest? 165 matches two conditions.','Check the biggest limit first, then work down, ending with else.','if p > 162: ... elif p > ___: ... elif p < 150: ... else: ...'],sol:'p = int(input("Pressure: "))\nif p > 162:\n    print("PORV OPEN")\nelif p > 158:\n    print("HIGH PRESSURE")\nelif p < 150:\n    print("LOW PRESSURE")\nelse:\n    print("NORMAL")'}),
PY({k:'write',bonus:1,p:'Temperature alarm with four levels. Ask for the temperature and print one message: above 340 `CRITICAL`, above 320 `HIGH`, below 280 `LOW`, otherwise `Normal`.',code:'',
 tests:[one(345,'CRITICAL'),one(341,'CRITICAL'),one(340,'HIGH'),one(321,'HIGH'),one(250,'LOW'),one(300,'Normal'),one(280,'Normal')],
 hints:['Same pattern as the pressure alarm.','Biggest limit first, then work down.','if t > ___: ... elif t > ___: ... elif t < ___: ... else: ...'],sol:'t = int(input("Temp: "))\nif t > 340:\n    print("CRITICAL")\nelif t > 320:\n    print("HIGH")\nelif t < 280:\n    print("LOW")\nelse:\n    print("Normal")'}),
R('Recap: if, elif, else',['`if` runs its indented lines only when the condition is True. The line ends with `:`.','`elif` and `else` follow on, and only the first True branch runs.','`==` compares, `=` stores. `>` excludes the boundary, `>=` includes it.'],`if p > 162:\n    print("PORV OPEN")`)];

L['py-2-1']=[
T('Four loops, one check','A PWR has four coolant loops, and each one gets the same check. You do not write the check four times. Question: how do you repeat code for each item?'),
T('for repeats','`for x in something:` runs the indented lines once for every item, with x holding each one in turn. `range(5)` gives 0, 1, 2, 3, 4: it starts at 0 and stops **before** 5.','for i in range(3):\n    print("Checking", i)','range(n) counts from 0 up to, but never including, n.'),
W('Worked example: a three-step loop',`for i in range(3):
    print("Checking loop", i)
print("Done")`,[[0,'range(3) is 0, 1, 2. i = 0 on the first pass.'],[1,'Prints: Checking loop 0'],[0,'Back to the top: i = 1.'],[1,'Prints: Checking loop 1'],[0,'i = 2: the last item.'],[1,'Prints: Checking loop 2'],[2,'No items left. The loop ends and the unindented line runs once: Done']],`Checking loop 0
Checking loop 1
Checking loop 2
Done`),
QC('What does this print (one per line)?','for i in range(4):\n    print(i * 10)',['0\n10\n20\n30','10\n20\n30\n40','0\n10\n20\n30\n40','40'],0,'i is 0, 1, 2, 3, so i * 10 is 0, 10, 20, 30.','What is the first value of i?',['','That starts from 1. range(4) starts from 0.','That would be range(5). range(4) stops before 4.','The print is inside the loop, so it runs for every value of i.']),
T('range(start, stop, step)','`range(1, 5)` is 1, 2, 3, 4. `range(10, 0, -2)` counts down in 2s: 10, 8, 6, 4, 2. The stop number is never included.','for i in range(10, 0, -2):\n    print(i)','Never includes the stop number. To count down, make the step negative.'),
W('Worked example: counting down',`for i in range(10, 0, -3):
    print(i)`,[[0,'Start at 10, step -3. i = 10'],[1,'Prints 10.'],[0,'10 - 3 = 7. Still above the stop (0), so go on.'],[1,'Prints 7.'],[0,'i = 4.'],[1,'Prints 4.'],[0,'i = 1.'],[1,'Prints 1. The next value, -2, has passed the stop of 0, so the loop ends.']],`10
7
4
1`),
N('How many times does Ping print?','for i in range(5, 20, 5):\n    print("Ping")','3','The values are 5, 10, 15. The next, 20, is the stop and is not included.',{'4':'20 is the stop, and the stop is never included.','15':'15 is the last value of i, not the number of times it runs.'}),
O('Put these lines in order so it counts 3, 2, 1, then prints Go.',['for i in range(3, 0, -1):','    print(i)','print("Go")'],'The indented line is the loop body and repeats. Go is not indented, so it runs once, after the loop.',1),
PY({k:'fill',p:'Fill in `range()` so it counts down from 20 to 0, then prints Reactor online.',code:'for i in range(___, ___, ___):\n    print(i)\nprint("Reactor online")',
 tests:[{py:'assert "___" not in code, "Fill in all three gaps."\nwant = [str(i) for i in range(20, -1, -1)] + ["Reactor online"]\nassert lines == want, "It should print 20, 19, ... down to 0, then Reactor online. Yours starts: " + ", ".join(lines[:3])'}],
 hints:['Which number does it start from, and which way does it count?','Start 20, step -1. The stop is never included, so where must the stop be to reach 0?','range(20, ___, -1): the stop is one step past 0.'],sol:'for i in range(20, -1, -1):\n    print(i)\nprint("Reactor online")'}),
PY({k:'fix',p:'This should print the 7 times table from `1 x 7 = 7` to `12 x 7 = 84`. **Two bugs.**',code:'for n in range(1, 12):\nprint(n, "x 7 =", n * 7)',
 tests:[{py:'assert len(lines) == 12, "It should print 12 lines, not " + str(len(lines)) + "."\nassert lines[0] == "1 x 7 = 7" and lines[-1] == "12 x 7 = 84", "The first line should be 1 x 7 = 7 and the last 12 x 7 = 84."'}],
 hints:['Run it and read the error. Then count the lines it would print.','The loop body must be indented. And range(1, 12) stops before 12.','Indent line 2 by 4 spaces; make the stop one past the last number you want.'],sol:'for n in range(1, 13):\n    print(n, "x 7 =", n * 7)'}),
T('A running total','To add things up, make a total that starts at 0 **before** the loop, and add to it **inside** the loop. After the loop, the total is ready to print.',`total = 0
for i in range(3):
    total = total + 10
print(total)`,'Start the total before the loop, add inside it, print after it.'),
W('Worked example: the total builds up',`total = 0
for r in range(3):
    total = total + 10
print(total)`,[[0,'total starts at 0.'],[1,'r = 0.'],[2,'total = 0 + 10 = 10.'],[1,'r = 1.'],[2,'total = 10 + 10 = 20.'],[1,'r = 2.'],[2,'total = 20 + 10 = 30.'],[3,'The loop is over. Now print: 30']],'30'),
PY({k:'write',p:'Use a **for loop** to print `Checking loop 1` up to `Checking loop 4`, then `All loops checked`.',code:'',out:'Checking loop 1\nChecking loop 2\nChecking loop 3\nChecking loop 4\nAll loops checked',
 tests:[{py:'assert uses("for"), "Use a for loop."\nassert code.count("print") <= 2, "Let the loop do the work: you only need two print() lines."'},{py:'assert lines == ["Checking loop 1", "Checking loop 2", "Checking loop 3", "Checking loop 4", "All loops checked"], "Check your output matches exactly."'},{py:'assert "loop 2" not in code and "loop 3" not in code, "Do not type the lines out: let the loop do it."'}],
 steps:[{p:'You want loop numbers 1, 2, 3, 4. Which range?',o:['range(4)','range(1, 5)','range(1, 4)'],a:1,w:['That gives 0, 1, 2, 3: it starts at 0.','','That stops before 4, giving 1, 2, 3.']},{p:'Where does "All loops checked" go?',o:['Inside the loop','After the loop, not indented'],a:1,w:['Then it would print four times.','']}],
 hints:['The numbers start at 1, not 0.','range(1, 5) gives 1, 2, 3, 4. The last print is not indented.','for loop in range( ___ , ___ ):\n    print("Checking loop", loop)'],sol:'for loop in range(1, 5):\n    print("Checking loop", loop)\nprint("All loops checked")'}),
PY({k:'write',p:'Ask **how many readings** there are. Then use a loop to ask for each reading, and print the **total** at the end.',code:'',out:'(typing 3, then 100, 200, 300)\nTotal: 600',
 tests:[{in:['3','100','200','300'],py:'assert nums and nums[-1] == 600, "3 readings of 100, 200, 300 should give a total of 600."'},{in:['2','5','7'],py:'assert nums and nums[-1] == 12, "2 readings of 5 and 7 should give 12."'},{in:['1','42'],py:'assert nums and nums[-1] == 42, "1 reading of 42 should give 42."'},{in:['0'],py:'assert nums and nums[-1] == 0, "0 readings should give a total of 0."'}],
 steps:[{p:'Where does total = 0 go?',o:['Before the loop','Inside the loop','After the loop'],a:0,w:['','It would reset to 0 every time round.','Too late: the loop would use total before it exists.']},{p:'How many times should the loop run?',o:['Always 3','As many as the user typed','Once'],a:1,w:['It must work for any number of readings.','','Then only one reading would be added.']}],
 hints:['How many times does the loop run, and where does that number come from?','total = 0 first. Loop range(n) times, adding each int(input(...)).','Inside the loop: total = total + int(input("Reading? ")). Print the total after the loop.'],sol:'n = int(input("How many readings? "))\ntotal = 0\nfor i in range(n):\n    total = total + int(input("Reading? "))\nprint("Total:", total)'}),
PY({k:'write',bonus:1,p:'Print only the even numbers from 0 to 20, one per line, with **one** loop and without typing them out.',code:'',
 tests:[{py:'assert uses("for"), "Use a for loop."\nassert "18" not in code, "Do not type the numbers out: let range() do it."\nassert lines == [str(i) for i in range(0, 21, 2)], "It should print 0, 2, 4 ... 20."'}],
 hints:['Which part of range() controls the size of each jump?','Use all three numbers of range(). Remember the stop is not included.','range(0, ___, 2)'],sol:'for i in range(0, 21, 2):\n    print(i)'}),
R('Recap: for loops',['`for x in range(...)` repeats the indented lines once per item.','`range(start, stop, step)` never includes the stop; use a negative step to count down.','For a total: start at 0 before the loop, add inside, print after.'],`for i in range(1, 5):\n    print(i)`)];

L['py-2-2']=[
T('Cooling down: how long?','A cooldown keeps going until the plant reaches its target, and you do not know in advance how many steps that takes. Question: how do you repeat until something changes?'),
T('while repeats while true','`while condition:` keeps running the indented lines **as long as** the condition is True. Something inside has to change, or it loops for ever.','temp = 300\nwhile temp > 290:\n    temp = temp - 4\nprint("Cooled to", temp)','A cooldown is a while loop: keep lowering the temperature until you reach the target.'),
W('Worked example: cooling down',`temp = 300
while temp > 290:
    temp = temp - 4
print("Cooled to", temp)`,[[0,'temp holds 300.'],[1,'300 > 290 is True, so run the body.'],[2,'temp = 296.'],[1,'296 > 290: True again.'],[2,'temp = 292.'],[1,'292 > 290: still True.'],[2,'temp = 288.'],[1,'288 > 290 is False, so the loop stops.'],[3,'Prints: Cooled to 288']],'Cooled to 288'),
QC('What does this print?','n = 10\nwhile n > 3:\n    n = n - 4\nprint(n)',['2','6','3','-2'],0,'10 to 6 to 2. 6 > 3 runs again; 2 > 3 is False, so it stops and prints 2.','Check the condition after each pass.',['','6 is the value after one pass, but 6 > 3 is True, so the loop runs again.','The loop ends the first time n is not above 3: that is 2, not 3.','n stops at 2: the loop checked 2 > 3 (False) and ended before subtracting again.']),
Q('A while loop never stops. What is the most likely cause?',['Nothing inside the loop changes the condition','The loop has a print() in it','The condition uses >','The loop is indented'],0,'If nothing changes, a condition that starts True stays True for ever.','What has to change for a condition to become False?',['','A print only shows a value. It does not change one, but it is not what keeps the loop going.','> is a normal condition. The cause is that nothing changes the value being compared.','The body of every loop is indented. That is correct, not the bug.']),
T('break and while True','`while True:` loops for ever, until a `break` jumps out. It suits "keep going until the user types stop". Count how many times round with a variable that starts at 0 and adds 1 each pass.',`while True:
    entry = input("Temp or stop: ")
    if entry == "stop":
        break
    print("Logged", entry)`,'Check for the stop word straight after asking, before using the value as a number.'),
W('Worked example: counting readings',`count = 0
while True:
    entry = input("Reading or stop: ")
    if entry == "stop":
        break
    count = count + 1
print("Readings:", count)`,[[0,'count starts at 0.'],[1,'Always True, so we loop.'],[2,'You type 310. entry = "310".'],[3,'"310" == "stop"? False, so skip the break.'],[5,'count = 0 + 1 = 1.'],[2,'You type 305. entry = "305".'],[5,'Not stop, so count = 2.'],[2,'You type stop.'],[3,'entry == "stop" is True.'],[4,'break jumps out of the loop.'],[6,'Prints: Readings: 2']],'Readings: 2'),
N('What does this print?','n = 0\nwhile True:\n    n = n + 1\n    if n == 3:\n        break\nprint(n)','3','n goes 1, 2, 3. At 3 the break fires and 3 prints.',{'2':'The break only happens after n becomes 3, so it prints 3.','4':'The break stops the loop as soon as n is 3: n never reaches 4.'}),
O('Put the monitor in order. It keeps asking until you type stop.',['while True:','    entry = input("Temp or stop: ")','    if entry == "stop":','        break','    print("Logged", entry)','print("Monitoring ended")'],'Check for stop straight after asking, before you use the value.',1),
PY({k:'fill',p:'Fill the gap so it counts down 3, 2, 1 and then prints Go.',code:'n = 3\nwhile n > 0:\n    print(n)\n    n = ___\nprint("Go")',
 tests:[{py:'assert "___" not in code, "Replace the ___."\nassert lines == ["3", "2", "1", "Go"], "It should print 3, 2, 1, then Go."'},{rep:[['n = 3','n = 5']],py:'assert lines == ["5", "4", "3", "2", "1", "Go"], "Starting at 5 it should count 5, 4, 3, 2, 1, then Go."'}],
 hints:['What must happen to n each time round?','n must go down by 1 on every pass, or the loop never ends.','The gap is n with something taken away.'],sol:'n = 3\nwhile n > 0:\n    print(n)\n    n = n - 1\nprint("Go")'}),
PY({k:'fix',p:'This loops for ever (try ▶ Run). It should drop 10 degrees each time round and finish with `Safe at 300`.',code:'temp = 340\nwhile temp > 300:\n    print("Cooling...", temp)\nprint("Safe at", temp)',
 tests:[{py:'assert lines and lines[0] == "Cooling... 340", "The first line should be Cooling... 340"\nassert len([l for l in lines if l.startswith("Cooling")]) == 4, "It should print Cooling... 4 times (340, 330, 320, 310)."\nassert lines[-1] == "Safe at 300", "The last line should be Safe at 300"'},{rep:[['temp = 340','temp = 320']],py:'assert len([l for l in lines if l.startswith("Cooling")]) == 2 and lines[-1] == "Safe at 300", "From 320 it should print Cooling... twice, then Safe at 300."'}],
 hints:['What value does the condition look at, and does anything inside the loop change it?','Nothing changes temp. Add a line inside the loop that lowers it.','Inside the loop, indented: temp = temp - ___'],sol:'temp = 340\nwhile temp > 300:\n    print("Cooling...", temp)\n    temp = temp - 10\nprint("Safe at", temp)'}),
PY({k:'write',p:'Keep asking for temperatures until the user types `stop`. Print `ALARM` for any reading above 320. When they stop, print `Alarms: N`.',code:'',out:'(typing 330, 300, 325, stop)\nALARM\nALARM\nAlarms: 2',
 tests:[{in:['330','300','325','stop'],py:'assert lines and "alarm" in lines[-1].lower() and nums and nums[-1] == 2, "330, 300, 325 then stop should end with Alarms: 2"\nassert low.count("alarm") == 3, "It should print ALARM twice, then Alarms: 2."'},{in:['stop'],py:'assert nums and nums[-1] == 0, "Typing stop straight away should print Alarms: 0"'},{in:['400','stop'],py:'assert nums and nums[-1] == 1, "400 then stop should end with Alarms: 1"'},{in:['320','321','319','500','stop'],py:'assert nums and nums[-1] == 2, "Only 321 and 500 are above 320, so it should end with Alarms: 2"'}],
 steps:[{p:'How will your loop end?',o:['After 3 readings','When the user types stop','When temp is above 320'],a:1,w:['The user may type any number of readings.','','An alarm should not end the loop; keep monitoring.']},{p:'The user typed 330. Before comparing with 320, what must you do?',o:['Nothing','Check it is not stop, then int()','Print ALARM'],a:1,w:['It is text, so comparing with 320 fails.','','You must check the value first.']},{p:'Where does alarms = 0 go?',o:['Before the loop','Inside the loop'],a:0,w:['','It would reset to 0 every pass.']}],
 hints:['This combines two patterns you have seen: stop with break, and a counter.','Start alarms = 0 before the loop, add 1 each time you print ALARM, print the count after the loop.','Inside the loop: ask, if stop: break, then if int(entry) > ___: print ALARM and add 1.'],sol:'alarms = 0\nwhile True:\n    entry = input("Temp or stop: ")\n    if entry == "stop":\n        break\n    if int(entry) > 320:\n        print("ALARM")\n        alarms = alarms + 1\nprint("Alarms:", alarms)'}),
PY({k:'write',bonus:1,p:'Keep asking for temperatures until `stop`, then print `Highest: X`, the biggest reading typed.',code:'',
 tests:[{in:['300','345','310','stop'],py:'assert nums and nums[-1] == 345, "300, 345, 310 should give Highest: 345"'},{in:['290','stop'],py:'assert nums and nums[-1] == 290, "Just 290 should give Highest: 290"'},{in:['310','305','stop'],py:'assert nums and nums[-1] == 310, "310 then 305 should give Highest: 310"'}],
 hints:['You need to remember the biggest so far.','Keep a variable for the highest so far. Start it at 0. Each reading: if it is bigger, replace it.','if t > highest: highest = t'],sol:'highest = 0\nwhile True:\n    entry = input("Temp or stop: ")\n    if entry == "stop":\n        break\n    t = int(entry)\n    if t > highest:\n        highest = t\nprint("Highest:", highest)'}),
R('Recap: while loops',['`while condition:` repeats while it is True, so something inside must change.','`while True:` with `break` repeats until a stop signal.','A counter: start at 0, add 1 inside, print after.'],`while temp > 290:\n    temp = temp - 4`)];

/* ---------------- Python, week 3 ---------------- */
var R6='[298, 330, 305, 321, 318, 340]';
L['py-3-0']=[
T('Four loops, four readings','A PWR has four coolant loops, each with its own temperature. Four separate variables (`t1`, `t2`, `t3`, `t4`) would be clumsy, and useless for 400 readings. Question: how does Python hold many related values together?'),
T('A list holds values in order','Square brackets make a **list**: `r = [298, 301, 305]`. Each item has a position, counting from **0**. `r[0]` is the first item and `r[-1]` is the last. `len(r)` counts the items and `r.append(310)` adds one at the end. `[]` is an empty list.','r = [298, 301, 305]\nprint(r[0])','A list of 3 items has positions 0, 1 and 2. There is no position 3.'),
W('Worked example: reading a list',`r = [298, 301, 305]
print(r[0], r[-1])
r.append(310)
print(len(r))`,[[0,'r holds three values. Positions: 298 is 0, 301 is 1, 305 is 2.'],[1,'r[0] is 298. r[-1] is the last item, 305. It prints: 298 305'],[2,'append adds 310 at the end, so r is now [298, 301, 305, 310].'],[3,'r now has 4 items, so it prints 4.']],`298 305
4`),
QC('What does this print?','r = [40, 55, 70]\nprint(r[2])',['70','55','40','An error'],0,'Positions are 0, 1, 2, so r[2] is the third item: 70.','Count the positions from 0.',['','55 is position 1, the second item. Position 2 is the third.','40 is position 0, the first item.','A list of three has a position 2, so this works. An error would come from r[3].']),
N('What does this print?','r = [5, 3, 8]\nr.append(1)\nprint(len(r), r[-1])','4 1','append puts 1 at the end, so there are 4 items, and the last one is 1.',{'3 1':'len is counted after the append, so it is 4 and not 3.','4 8':'r[-1] is whatever is last now. After the append that is the 1, not the 8.','3 8':'The append changes the list first: 4 items, and the last is the new 1.'}),
T('Loop over a list, and the helpers','`for x in r:` gives you each item in turn, with no `range` needed. `max(r)`, `min(r)` and `sum(r)` work on the whole list, and `sorted(r, reverse=True)` makes a new list from biggest to smallest. Average = `sum(r) / len(r)`.','r = [4, 9, 7]\nfor x in r:\n    print(x)\nprint(max(r), sum(r))','`for x in r` visits every item, so the same code works for 4 readings or 400.'),
W('Worked example: count with a loop',`r = [4, 9, 7]
count = 0
for x in r:
    if x > 5:
        count = count + 1
print(count)`,[[0,'r holds three values.'],[1,'count starts at 0, before the loop. If it was inside, it would reset every pass.'],[2,'Pass 1: x is 4.'],[3,'4 > 5 is False, so the line under the if is skipped. count stays 0.'],[2,'Pass 2: x is 9.'],[3,'9 > 5 is True.'],[4,'count = 0 + 1, so count is 1.'],[2,'Pass 3: x is 7.'],[3,'7 > 5 is True.'],[4,'count is now 2.'],[5,'The loop is over. It prints 2.']],'2'),
QC('What does this print?','r = [12, 3, 9]\ntotal = 0\nfor x in r:\n    total = total + x\nprint(total, max(r))',['24 12','12 12','24 3','3 24'],0,'total adds every item: 12 + 3 + 9 = 24. max(r) is the biggest item, 12.','What does total hold after the loop?',['','The loop adds every item to total, not just the first, so total is 24.','max(r) is the biggest item, not the smallest. 3 is min(r).','print shows total first, then max(r).']),
O('Put in order: print the average of the list.',['r = [10, 20, 60]','total = 0','for x in r:','    total = total + x','print(total / len(r))'],'total must exist before the loop uses it. The division comes after the loop, when the total is complete.',1),
PY({k:'fill',p:'Fill in the gaps using list helpers, so it works for **any** list of readings.',code:'readings = [298, 301, 305, 299, 318]\nprint("Highest:", ___)\nprint("Lowest:", ___)\nprint("Average:", ___)',
 tests:[{py:'assert "___" not in code, "Fill in every gap."\nassert lines == ["Highest: 318", "Lowest: 298", "Average: 304.2"], "Check your three lines. You printed: " + " / ".join(lines)'},{rep:[['[298, 301, 305, 299, 318]','[10, 20, 60]']],py:'assert lines == ["Highest: 60", "Lowest: 10", "Average: 30.0"], "Work it out from the list, not typed numbers: with [10, 20, 60] you printed " + " / ".join(lines)'}],
 hints:['Which helper finds the biggest item? Which finds the smallest?','max, min and sum all take the list inside brackets. The average needs two helpers and a divide.','Average: sum(readings) / ___(readings)'],sol:'readings = [298, 301, 305, 299, 318]\nprint("Highest:", max(readings))\nprint("Lowest:", min(readings))\nprint("Average:", sum(readings) / len(readings))'}),
PY({k:'fix',p:'**Two bugs.** It should add 325 to the list, then print `Number of readings: 4`, `First reading: 298` and `Last reading: 325`.',code:'readings = [298, 301, 305]\nreadings.append = 325\nprint("Number of readings:", len(readings))\nprint("First reading:", readings[1])\nprint("Last reading:", readings[3])',
 tests:[{py:'assert lines == ["Number of readings: 4", "First reading: 298", "Last reading: 325"], "Check all three lines. You printed: " + " / ".join(lines)'}],
 hints:['Run it and compare each printed line with what it should say.','append is something you call with brackets. And which position is the first item?','readings.append(___)  and  readings[___] for the first item'],sol:'readings = [298, 301, 305]\nreadings.append(325)\nprint("Number of readings:", len(readings))\nprint("First reading:", readings[0])\nprint("Last reading:", readings[3])'}),
PY({k:'write',p:'Count how many readings are **above 320** and print `High readings: N`. Use a loop, so it works for any list.',code:'readings = '+R6+'\n',
 tests:[{py:'assert has("high readings") and nums and nums[-1] == 3, "This list has 3 readings above 320."'},{rep:[[R6,'[325, 100]']],py:'assert nums and nums[-1] == 1, "With [325, 100] it should print High readings: 1. Count with a loop, don\'t type the answer."'},{rep:[[R6,'[1, 2]']],py:'assert nums and nums[-1] == 0, "With [1, 2] it should print High readings: 0."'}],
 steps:[{p:'You need to look at every reading. Which loop?',o:['for r in readings:','for r in range(readings):','while readings:'],a:0,w:['','range() needs a number, not a whole list.','A while loop on a list has no way to move on to the next item.']},{p:'Where does the counter start?',o:['Before the loop','Inside the loop'],a:0,w:['','It would reset to 0 on every pass.']},{p:'When does the counter go up by 1?',o:['On every reading','Only when the reading is above 320'],a:1,w:['That would count all the readings, high or not.','']}],
 hints:['This is the same pattern as the worked example, with a different threshold.','Make a counter before the loop. Inside, an if decides whether to add 1. Print after the loop.','count = 0\nfor r in readings:\n    if r ___ 320:'],sol:'readings = '+R6+'\ncount = 0\nfor r in readings:\n    if r > 320:\n        count = count + 1\nprint("High readings:", count)'}),
PY({k:'write',p:'Make a new list called `high` holding only the readings **above 310**, then print it.',code:'readings = '+R6+'\n',
 tests:[{py:'assert ns.get("high") == [330, 321, 318, 340], "high should be [330, 321, 318, 340]."'},{rep:[[R6,'[311, 310, 400]']],py:'assert ns.get("high") == [311, 400], "With [311, 310, 400], high should be [311, 400]."'},{rep:[[R6,'[1, 2]']],py:'assert ns.get("high") == [], "With nothing above 310, high should be an empty list."'}],
 steps:[{p:'What does high hold before the loop?',o:['An empty list: []','The readings','0'],a:0,w:['','You would then be removing, not collecting.','A list is not a number. 0 has no append.']},{p:'Which readings get added?',o:['Every reading','Only those above 310'],a:1,w:['That would just copy the list.','']},{p:'Which call adds one item?',o:['high.append(r)','high = r','append(high, r)'],a:0,w:['','That replaces the list with one number.','append belongs to the list: list.append(item).']}],
 hints:['Collect the good readings one at a time.','Start from an empty list. In the loop, an if decides which readings get appended.','high = []\nfor r in readings:\n    if ___:\n        high.append(r)'],sol:'readings = '+R6+'\nhigh = []\nfor r in readings:\n    if r > 310:\n        high.append(r)\nprint(high)'}),
PY({k:'write',bonus:1,p:'Print the readings from **highest to lowest**, one per line.',code:'readings = '+R6+'\n',
 tests:[{py:'assert lines == ["340", "330", "321", "318", "305", "298"], "It should print 340, 330, 321, 318, 305, 298 on separate lines."'},{rep:[[R6,'[3, 1, 2]']],py:'assert lines == ["3", "2", "1"], "With [3, 1, 2] it should print 3, 2, 1."'}],
 hints:['One helper from the explain card sorts a list.','sorted(readings, reverse=True) gives a new list, biggest first. Then loop over it.','for r in sorted(___, reverse=True):'],sol:'readings = '+R6+'\nfor r in sorted(readings, reverse=True):\n    print(r)'}),
R('Recap: lists',['`[a, b, c]` holds values in order. Positions start at 0, and `[-1]` is the last item.','`append` adds to the end, `len` counts, and `max`, `min`, `sum` and `sorted` work on a whole list.','`for x in r:` visits every item. Make a counter or an empty list before the loop, and fill it inside.'],`for x in readings:\n    if x > 320:\n        high.append(x)`)];

L['py-3-1']=[
T('One check, many places','Every loop temperature gets the same check: HIGH, LOW or normal. Copying those lines for each loop is slow and breeds mistakes. Question: how do you write a check once and use it again and again?'),
T('def makes a reusable job','`def name(inputs):` **defines** a function. Its indented lines do not run yet. They run each time you **call** it, as `name(4)`. `return` sends a result back to where the call was.','def double(x):\n    return x * 2\n\nprint(double(4))','Plant software is built from functions like check_alarms() and calc_power(), each doing one job.'),
W('Worked example: call and return',`def double(x):
    return x * 2

print(double(4))`,[[0,'def only defines the function. Nothing runs yet. x is a placeholder for whatever you pass in.'],[3,'The call double(4) runs the function with x set to 4.'],[1,'return 4 * 2: the value 8 goes back to the place it was called from.'],[3,'print shows what came back: 8.']],'8'),
QC('What does this print?','def add_ten(x):\n    return x + 10\n\nprint(add_ten(5) * 2)',['30','25','15','20'],0,'add_ten(5) returns 15 first, then print does 15 * 2 = 30.','Which finishes first, the call or the * 2?',['','25 would be 5 + 10 * 2. But the call add_ten(5) finishes first and gives 15, and only then is it multiplied.','15 is what the function returns. print then multiplies that by 2.','The function adds 10 to x, it does not multiply by 2 itself. 20 would be 10 * 2.']),
T('return is not print','`print()` shows something on screen. `return` hands a value back so the program can use it. A function with no `return` gives back `None`, which means "nothing".','def show(x):\n    print(x * 10)\n\nresult = show(3)\nprint(result)','To reuse a result in more maths, return it. Printing only shows it.'),
W('Worked example: print inside a function',`def show(x):
    print(x * 10)

result = show(3)
print(result)`,[[3,'Call show(3). x is 3, and the result of the call will be stored in result.'],[1,'print shows 30 on screen. That is output, not a returned value.'],[3,'The function ended with no return, so the call gives back None, and result holds None.'],[4,'print(result) shows None.']],`30
None`),
N('What does this print?','def triple(x):\n    x * 3\n\nprint(triple(4))','None','x * 3 is worked out and thrown away. With no return, the call gives back None.',{'12':'The sum is done, but nothing sends it back. Without return you get None.','x * 3':'print shows the value that came back, which is None.','4':'The function does not change what you pass in, it just returns nothing.'}),
O('Put the check function in order, then use it.',['def check(temp):','    if temp > 320:','        return "HIGH"','    elif temp < 280:','        return "LOW"','    return "normal"','print(check(335))'],'The whole function body is indented under def. The call sits outside it, at the end.',1),
PY({k:'fill',p:'Fill the gap so `power(units)` returns the output of that many units at 1630 MW each.',code:'def power(units):\n    return ___\n\nprint(power(2))\nprint(power(3))',
 tests:[{py:'assert "___" not in code, "Fill in the gap."\nassert lines == ["3260", "4890"], "power(2) should give 3260 and power(3) 4890. You printed " + " / ".join(lines)'},{rep:[['print(power(2))','print(power(5))']],py:'assert lines == ["8150", "4890"], "power(5) should give 8150. Use units, not a typed number."'}],
 hints:['What do you get when you know the number of units and the MW of one unit?','Multiply the input by 1630.','return units ___ 1630'],sol:'def power(units):\n    return units * 1630\n\nprint(power(2))\nprint(power(3))'}),
PY({k:'fix',p:'**Two bugs.** It should print `212.0` then `32.0`.',code:'def to_f(c)\n    return c * 9 / 5 + 32\n\nprint(to_f(100))\nprint(to_f(0)',
 tests:[{py:'assert lines == ["212.0", "32.0"], "It should print 212.0 then 32.0."'}],
 hints:['Run it and read the error message. Python names a line.','Two small syntax slips: one on the def line, one on the last line.','The def line needs something at its end, and the last line is missing a closing bracket.'],sol:'def to_f(c):\n    return c * 9 / 5 + 32\n\nprint(to_f(100))\nprint(to_f(0))'}),
PY({k:'write',p:'Write a function `to_f(c)` that **returns** a Celsius temperature in Fahrenheit (c × 9 / 5 + 32).',code:'',
 tests:[{py:'f = fn("to_f")\nr = f(100)\nassert r is not None, "to_f() must return the answer, not print it."\nassert near(r, 212), "to_f(100) should be 212."'},{py:'f = fn("to_f")\nassert near(f(0), 32), "to_f(0) should be 32."\nassert near(f(-40), -40), "to_f(-40) should be -40."'},{py:'f = fn("to_f")\nassert near(f(37), 98.6), "to_f(37) should be 98.6."\nassert near(f(10), 50), "to_f(10) should be 50."'}],
 steps:[{p:'Should to_f print the answer or return it?',o:['Print it','Return it'],a:1,w:['Then the caller gets None and cannot use the number.','']},{p:'What goes in the brackets of the def line?',o:['The input name, c','The answer','Nothing'],a:0,w:['','The answer is what you return, not what comes in.','The function needs the temperature passed in.']},{p:'Which is the correct first line?',o:['def to_f(c):','def to_f(c)','to_f(c) = def'],a:0,w:['','A colon is needed at the end.','def comes first, then the name.']}],
 hints:['A function takes c in and sends one number back.','Start with def to_f(c): then one indented return line with the formula.','return c * ___ / 5 + 32'],sol:'def to_f(c):\n    return c * 9 / 5 + 32'}),
PY({k:'write',p:'Write `status(level)` for a steam generator level in %: below 30 returns `"LOW"`, above 70 returns `"HIGH"`, otherwise `"OK"`. Then loop over `levels = [25, 50, 75]`, printing each level and its status, like `25 LOW`.',code:'',out:'25 LOW\n50 OK\n75 HIGH',
 tests:[{py:'f = fn("status")\nassert f(10) == "LOW" and f(29) == "LOW", "status(10) should return LOW."\nassert f(30) == "OK" and f(50) == "OK" and f(70) == "OK", "status(30), status(50) and status(70) should return OK."\nassert f(71) == "HIGH", "status(71) should return HIGH."\nassert lines == ["25 LOW", "50 OK", "75 HIGH"], "Then print 25 LOW, 50 OK, 75 HIGH on three lines."'},{rep:[['[25, 50, 75]','[5, 90]']],py:'assert lines == ["5 LOW", "90 HIGH"], "Loop over the levels list: with [5, 90] it should print 5 LOW then 90 HIGH."'},{rep:[['[25, 50, 75]','[30, 70, 71]']],py:'assert lines == ["30 OK", "70 OK", "71 HIGH"], "30 and 70 are inside the OK band, and 71 is HIGH. You printed " + " / ".join(lines)'}],
 steps:[{p:'status needs to give a word back to the loop. So it should...',o:['print the word','return the word'],a:1,w:['Then print(lv, status(lv)) would also show None.','']},{p:'Which comparisons suit LOW and HIGH?',o:['level < 30 and level > 70','level > 30 and level < 70','level == 30 and level == 70'],a:0,w:['','That tests the middle band, not the ends.','That only matches exactly 30 or 70.']},{p:'How do you show a level and its status on one line?',o:['print(lv, status(lv))','print(lv) status(lv)','status(print(lv))'],a:0,w:['','Python needs one print with both pieces.','The call order is backwards.']}],
 hints:['The function works like check() in the ordering puzzle, with different limits and words.','if / elif / return inside the function; a for loop outside it that calls status(lv).','for lv in levels:\n    print(lv, ___)'],sol:'def status(level):\n    if level < 30:\n        return "LOW"\n    elif level > 70:\n        return "HIGH"\n    return "OK"\n\nlevels = [25, 50, 75]\nfor lv in levels:\n    print(lv, status(lv))'}),
PY({k:'write',bonus:1,p:'Write `average(nums)` that **returns** the average of a list of numbers.',code:'',
 tests:[{py:'f = fn("average")\nassert near(f([2, 4]), 3), "average([2, 4]) should be 3."\nassert near(f([1, 2, 3, 4]), 2.5), "average([1, 2, 3, 4]) should be 2.5."\nassert near(f([7]), 7), "average([7]) should be 7."'}],
 hints:['Which two list helpers give an average?','Divide the total by the count, and return it.','return ___(nums) / ___(nums)'],sol:'def average(nums):\n    return sum(nums) / len(nums)'}),
R('Recap: functions',['`def name(inputs):` defines a job. Calling `name(4)` runs it with x = 4.','`return` sends a value back. `print` only shows it, and a function with no return gives `None`.','Write the check once, then call it in a loop for every reading.'],`def status(level):\n    return "OK"`)];

var QZ='questions = [\n    ("What particle has no charge?", "neutron"),\n    ("What is the unit of power?", "watt"),\n    ("What splits in nuclear fission?", "nucleus"),\n]\n';
L['py-3-2']=[
T('"Neutron" is not "neutron"','A trainee types ` Neutron ` with a capital letter and a space. A person would mark it right. Python compares every character, so it marks it wrong. Question: how do you make marking fair?'),
T('strip() and lower() tidy text','`.strip()` removes spaces at both ends. `.lower()` turns capitals into small letters. Chain them, left to right, and then compare. They give back a new tidy text, so use the result.','answer = "  Neutron "\nprint(answer.strip().lower())','Always tidy both ends of the problem: spaces and capitals.'),
W('Worked example: tidy then compare',`answer = "  Neutron "
clean = answer.strip().lower()
print(clean == "neutron")`,[[0,'The trainee typed two spaces, a capital N and a trailing space. Python sees all of them.'],[1,'strip() removes the spaces at both ends, giving "Neutron". lower() then makes it "neutron". The tidy text is stored in clean.'],[2,'"neutron" == "neutron" is True.']],'True'),
QC('What does this print?','answer = "  WATT"\nprint(answer.lower() == "watt")',['False','True','watt','An error'],0,'lower() fixes the capitals, but the two spaces at the start are still there, so "  watt" is not "watt".','Did anything remove the spaces?',['','lower() only changes the letters. The spaces are still there, so the match fails.','print shows the result of the == test, which is True or False, not the text.','Text methods like lower() do not cause an error here.']),
N('What does this print?','print("  watt".strip() == "Watt")','False','strip() removes the spaces, but the capital W in "Watt" is different from the small w. Without lower() on both sides they differ.',{'True':'strip() only removes spaces. It does not change capitals, so "watt" and "Watt" still differ.','watt':'print shows the result of == (True or False), not the text.'}),
T('A list of pairs','Store each question with its answer as a **pair** in round brackets, and put the pairs in a list. A loop can unpack both parts at once: `for q, a in pairs:` gives `q` the first part and `a` the second. And `score += 1` is short for `score = score + 1`.','qs = [("Unit?", "watt")]\nfor q, a in qs:\n    print(q, a)'),
W('Worked example: unpack each pair',`qs = [("2+2", "4"), ("3*3", "9")]
for q, a in qs:
    print(q, "=", a)`,[[0,'Each item in the list is a pair: a question and its answer.'],[1,'Pass 1: the first pair splits up. q is "2+2" and a is "4".'],[2,'It prints: 2+2 = 4'],[1,'Pass 2: q is "3*3" and a is "9".'],[2,'It prints: 3*3 = 9']],`2+2 = 4
3*3 = 9`),
QC('What does this print?','qs = [("a", "1"), ("b", "2")]\nfor q, a in qs:\n    print(a, q)',['1 a\n2 b','a 1\nb 2','1\n2','1 2\na b'],0,'The first name gets the first part. a is "1" and q is "a", and print shows a first, then q.','Which name gets which part of the pair?',['','The pair is ("a", "1"), so q is "a" and a is "1". print(a, q) shows a first: 1 a.','Each print call shows both values on one line.','Each pass prints one line with both values. It does not collect them.']),
QC('What does this print?','score = 2\nscore += 1\nscore += 3\nprint(score)',['6','3','5','23'],0,'Each += adds to the current value: 2 + 1 = 3, then 3 + 3 = 6.','Does += replace the value or add to it?',['','+= adds to what is already there. It does not replace it with 1 and then 3.','It added 3 to the 2, and it also added the 1. Add all three: 2 + 1 + 3.','These are numbers, so += does arithmetic. It does not glue them together.']),
O('Put in order: mark one answer fairly.',['answer = input("Unit of power? ")','answer = answer.strip().lower()','if answer == "watt":','    print("Correct")','else:','    print("Wrong")'],'Tidy the answer first. Only then compare it. else lines up with the if it belongs to.',1),
PY({k:'fix',p:'This runs, but it marks `Neutron` and ` neutron ` as wrong. Make it fair.',code:'answer = input("What particle has no charge? ")\nif answer == "neutron":\n    print("Correct")\nelse:\n    print("Wrong")',
 tests:[exact(['Neutron'],['Correct'],'Neutron (with a capital) should be Correct.'),exact([' neutron '],['Correct'],'neutron with spaces round it should be Correct.'),exact(['NEUTRON'],['Correct'],'NEUTRON should be Correct.'),exact(['proton'],['Wrong'],'proton should still be Wrong.')],
 hints:['The comparison is fine. What is wrong with the text going in?','Tidy answer before the if: remove the spaces and make it all lowercase.','answer = input(...).___().___()'],sol:'answer = input("What particle has no charge? ").strip().lower()\nif answer == "neutron":\n    print("Correct")\nelse:\n    print("Wrong")'}),
PY({k:'fill',p:'Fill the gap so the score goes up for each right answer.',code:'questions = [("Unit of power?", "watt"), ("Particle with no charge?", "neutron")]\nscore = 0\nfor q, a in questions:\n    answer = input(q + " ").strip().lower()\n    if answer == a:\n        ___\nprint("You scored", score)',
 tests:[{in:['watt','neutron'],py:'assert "___" not in code, "Fill in the gap."\nassert has("You scored 2"), "Two right answers should print You scored 2"'},{in:['watt','proton'],py:'assert has("You scored 1"), "One right answer should print You scored 1"'},{in:['x','y'],py:'assert has("You scored 0"), "No right answers should print You scored 0"'}],
 hints:['This line runs only for a right answer. What should happen to score?','Add 1 to score, using the shorthand from the card on pairs.','score ___ 1'],sol:'questions = [("Unit of power?", "watt"), ("Particle with no charge?", "neutron")]\nscore = 0\nfor q, a in questions:\n    answer = input(q + " ").strip().lower()\n    if answer == a:\n        score += 1\nprint("You scored", score)'}),
PY({k:'write',p:'Finish the quiz: ask each question, print `Correct` or `The answer was <answer>`, and at the end print `Score: N/3`. Capital letters and spaces shouldn\'t matter.',code:QZ,
 tests:[{in:['neutron','watt','nucleus'],py:'assert low.count("correct") == 3, "All three right should print Correct three times."\nassert has("score: 3/3"), "All three right should end with Score: 3/3"'},{in:['Neutron','volt','nucleus'],py:'assert has("the answer was watt"), "Answering volt should print The answer was watt"\nassert has("score: 2/3"), "Two right should end with Score: 2/3 (and Neutron with a capital still counts)."'},{in:['a','b','c'],py:'assert has("score: 0/3"), "None right should end with Score: 0/3"'},{in:['  WATT','  watt ','NUCLEUS'],py:'assert has("the answer was neutron") and has("score: 2/3"), "Extra spaces and capitals should not matter: only the first answer is wrong."'}],
 steps:[{p:'How do you go through each question and its answer together?',o:['for q, a in questions:','for q in questions:','for i in range(questions):'],a:0,w:['','That gives the whole pair in one name, not the two parts.','range() needs a number, not a list.']},{p:'What do you compare with the right answer?',o:['The raw input','The input after strip().lower()'],a:1,w:['" Neutron " would then be marked wrong.','']},{p:'Where does the score start, and where is it printed?',o:['Starts before the loop, printed after it','Starts in the loop, printed in the loop'],a:0,w:['','It would reset every question and print three times.']}],
 hints:['You have the pieces from the fill: the loop, the tidy answer, the score.','Add an else branch that prints the right answer. After the loop, print the final score.','print(f"Score: {score}/{___(questions)}")'],sol:QZ+'score = 0\nfor q, a in questions:\n    answer = input(q + " ").strip().lower()\n    if answer == a:\n        print("Correct")\n        score += 1\n    else:\n        print("The answer was", a)\nprint(f"Score: {score}/{len(questions)}")'}),
PY({k:'write',bonus:1,p:'Ask for a score and a total, then print the percentage rounded to a whole number, like `67%`. `round(x)` rounds to the nearest whole number: `round(66.67)` is 67.',code:'',out:'(typing 2, then 3)\n67%',
 tests:[{in:['2','3'],py:'assert "%" in out and nums and nums[-1] == 67, "2 out of 3 should print 67%"'},{in:['9','10'],py:'assert "%" in out and nums and nums[-1] == 90, "9 out of 10 should print 90%"'},{in:['1','6'],py:'assert "%" in out and nums and nums[-1] == 17, "1 out of 6 should print 17%"'}],
 hints:['Convert the typed text to numbers first.','Percentage = score / total * 100, wrapped in round().','print(f"{round(score / total * ___)}%")'],sol:'score = int(input("Score? "))\ntotal = int(input("Out of? "))\nprint(f"{round(score / total * 100)}%")'}),
R('Recap: marking answers',['`.strip().lower()` removes end spaces and capitals, so you compare fairly.','A list of pairs plus `for q, a in pairs:` splits each pair into two names.','`score += 1` adds 1 to the score.'],`answer = input(q + " ").strip().lower()`)];

/* ---------------- Python, week 4 ---------------- */
var STAT10='assert "___" not in code, "Fill in both gaps."\nassert len(lines) == 10, "It should print 10 lines."\nfor l in lines:\n    t = int(l.split(": ")[1].split(" ")[0])\n    s = l.split(" C ")[1].strip()\n    want = "HIGH ALARM" if t > 320 else ("LOW" if t < 280 else "normal")\n    assert s == want, "At " + str(t) + " C it should say " + want + ", not " + s';
var CNT20='mins = [l for l in lines if l.startswith("Min ")]\nassert len(mins) == 20, "Print one Min line per minute (20 in all). You printed " + str(len(mins)) + "."\ntemps = [int(l.split(":")[1].split()[0]) for l in mins]\nhigh = len([t for t in temps if t > 320])\nassert "alarm" in lines[-1].lower() and nums[-1] == high, "Your temperatures had " + str(high) + " minutes above 320, so the last line should be Minutes in HIGH alarm: " + str(high)';
L['py-4-0']=[
T('A reading that never sits still','Real instruments wobble, and so do the ones in Critical. A program that prints the same number every time looks dead. Question: how do you make Python produce a number that changes a little each time?'),
T('import borrows a toolbox','`import random` loads a toolbox. You use a tool as `toolbox.tool()`: `random.randint(1, 6)` picks a whole number from 1 to 6, **including** both ends. The same goes for `import time` and `time.sleep(0.5)`, which waits half a second.','import random\nprint(random.randint(48, 52))','Without the import, or without the `random.` in front, Python says it does not know the name.'),
W('Worked example: one random change',`import random
temp = 300
change = random.randint(-4, 6)
temp = temp + change
print(temp)`,[[0,'Loads the random toolbox. Nothing is printed.'],[1,'temp holds 300.'],[2,'randint picks a whole number from -4 to 6. Say it picks 5 this run. Another run gives another number.'],[3,'temp = 300 + 5, so temp is 305.'],[4,'It prints 305 (this run).']],'305'),
Q('Which value can `random.randint(10, 12)` **never** give?',['13','10','12','11'],0,'randint includes both ends, so 10, 11 and 12 can all appear. 13 is out of range.','Does randint include the last number?',['','10 is the low end and it is included.','12 is the high end. Unlike range(), randint includes it.','11 is between the ends, so it can appear.']),
Q('temp is 300. After `temp += random.randint(-4, 6)`, what is the **highest** it could be?',['306','304','310','300'],0,'The biggest change randint(-4, 6) can give is +6, so the top is 306.','Which end of the range is the biggest change?',['','304 uses the 4 from -4. The largest change is the upper number, 6.','310 would need a change of +10. The upper end is 6.','300 would mean the change was 0, which is not the biggest.']),
W('Worked example: a drifting reading',`import random
temp = 300
for minute in range(1, 4):
    temp += random.randint(-4, 6)
    print("Min", minute, temp)`,[[1,'temp starts at 300.'],[2,'Pass 1: minute is 1.'],[3,'Say randint gives 5. temp += 5 adds to the current value, so temp is 305.'],[4,'Prints: Min 1 305'],[2,'Pass 2: minute is 2.'],[3,'Say it gives -2: temp is now 303. Each pass starts from where the last one ended.'],[4,'Prints: Min 2 303'],[2,'Pass 3.'],[3,'Say it gives 6: temp is 309.'],[4,'Prints: Min 3 309']],`Min 1 305
Min 2 303
Min 3 309`),
N('The three changes are 4, -3 and 6, in that order. What does this print?','temp = 300\nfor change in [4, -3, 6]:\n    temp += change\nprint(temp)','307','300 + 4 = 304, then 304 - 3 = 301, then 301 + 6 = 307. Each pass builds on the last.',{'6':'That is only the last change. temp keeps the total of all of them.','300':'temp is updated each pass, so it does not stay at its starting value.','310':'The -3 is a change too: it takes 3 off. 4 + 6 alone would be 310.'}),
O('Put the drift loop in order.',['import random','temp = 300','for minute in range(1, 6):','    temp += random.randint(-3, 3)','    print("Min", minute, temp)'],'The import comes first, and temp must exist before the loop uses it. The print is inside the loop, so every minute shows.',1),
PY({k:'fill',p:'Fill the gaps so each minute is labelled: above 320 is `HIGH ALARM`, below 280 is `LOW`.',code:'import random\ntemp = 300\nfor minute in range(1, 11):\n    temp += random.randint(-4, 6)\n    if ___:\n        status = "HIGH ALARM"\n    elif ___:\n        status = "LOW"\n    else:\n        status = "normal"\n    print(f"Min {minute}: {temp} C  {status}")',
 tests:[{seed:1,py:STAT10},{rand:[6],py:STAT10},{rand:[-4],py:STAT10}],
 hints:['Each gap is a yes/no question about temp.','The first gap is the alarm limit, 320, and the second is the low limit, 280.','if temp ___ 320:   and   elif temp ___ 280:'],sol:'import random\ntemp = 300\nfor minute in range(1, 11):\n    temp += random.randint(-4, 6)\n    if temp > 320:\n        status = "HIGH ALARM"\n    elif temp < 280:\n        status = "LOW"\n    else:\n        status = "normal"\n    print(f"Min {minute}: {temp} C  {status}")'}),
PY({k:'fix',p:'**Two bugs.** Make it run and print 5 lines starting with `Minute`.',code:'import random\n\ntemp = random.randint(290, 310)\nfor minute in range(1, 6):\n    temp += randint(-4, 6)\n    print("Minute", minute, temp)\n    time.sleep(0.5)',
 tests:[{py:'assert len([l for l in lines if l.startswith("Minute")]) == 5, "It should print 5 lines starting with Minute."'}],
 hints:['Run it and read the error message. Which name does Python not know?','Each tool needs its toolbox name in front, and each toolbox must be imported.','Line 1 area needs a second import, and the randint line needs random. in front of it.'],sol:'import random\nimport time\n\ntemp = random.randint(290, 310)\nfor minute in range(1, 6):\n    temp += random.randint(-4, 6)\n    print("Minute", minute, temp)\n    time.sleep(0.5)'}),
PY({k:'write',p:'Write a 20-minute simulator. Start at `temp = 300`. Each minute add `random.randint(-4, 6)` and print `Min N: T`. At the end print `Minutes in HIGH alarm: X`, counting the minutes above 320.',code:'import random\n',out:'Min 1: 303\nMin 2: 301\n...\nMin 20: 318\nMinutes in HIGH alarm: 4',
 tests:[{seed:3,py:CNT20},{rand:[6],py:CNT20},{rand:[-4],py:CNT20}],
 steps:[{p:'You want minutes 1 to 20. Which range?',o:['range(20)','range(1, 21)','range(1, 20)'],a:1,w:['That counts 0 to 19. It starts at 0 and gives 20 passes, but the labels are wrong.','','That stops at 19, so you lose minute 20.']},{p:'Where does the alarm counter start?',o:['Before the loop, at 0','Inside the loop, at 0'],a:0,w:['','It would reset to 0 every minute.']},{p:'When does the counter go up by 1?',o:['Every minute','Only when temp is above 320'],a:1,w:['That would just count the minutes.','']}],
 hints:['Four pieces: the starting temp, a counter, a 20-minute loop and a final print.','Before the loop: the counter at 0. In the loop: drift, print the line, and add 1 to the counter when temp is above 320.','for minute in range(1, ___):\n    temp += random.randint(-4, 6)'],sol:'import random\ntemp = 300\nhigh = 0\nfor minute in range(1, 21):\n    temp += random.randint(-4, 6)\n    print(f"Min {minute}: {temp}")\n    if temp > 320:\n        high += 1\nprint("Minutes in HIGH alarm:", high)'}),
PY({k:'write',bonus:1,p:'Make the simulator stop early: print the minute\'s `Min N: T` line, then if temp is above 340, print `SCRAM!` and stop the loop.',code:'import random\ntemp = 300\n',
 tests:[{rand:[6],py:'assert "SCRAM" in out.upper(), "When temp passes 340 it should print SCRAM!"\nmins = [l for l in lines if l.startswith("Min ")]\ntemps = [int(l.split(":")[1].split()[0]) for l in mins]\nassert temps and temps[-1] > 340 and all(t <= 340 for t in temps[:-1]), "It should stop on the first minute above 340."'},{rand:[0],py:'assert "SCRAM" not in out.upper(), "If temp never passes 340 there should be no SCRAM."'}],
 hints:['You met a keyword in the while loops that jumps out of a loop.','Inside the loop, after the print, an if checks the limit. When it is True, print SCRAM! and leave the loop.','if temp > ___:\n    print("SCRAM!")\n    ...'],sol:'import random\ntemp = 300\nfor minute in range(1, 21):\n    temp += random.randint(-4, 6)\n    print(f"Min {minute}: {temp}")\n    if temp > 340:\n        print("SCRAM!")\n        break'}),
R('Recap: random and drift',['`import random`, then `random.randint(a, b)` gives a whole number from a to b, both ends included.','`temp += x` builds on the last value, so a loop makes a reading drift.','Label each reading with if / elif / else, and keep a counter for alarms.'],`temp += random.randint(-4, 6)`)];

var MIN5Y='mins = [l for l in lines if l.startswith("Min")]\nassert mins == ["Min 1: 315", "Min 2: 320", "Min 3: 310", "Min 4: 315", "Min 5: 320"], "Answering y at minute 3 should give 315, 320, 310, 315, 320. Yours: " + ", ".join(mins)';
var MIN5N='mins = [l for l in lines if l.startswith("Min")]\nassert mins == ["Min 1: 315", "Min 2: 320", "Min 3: 325", "Min 4: 330", "Min 5: 335"], "Answering n every time should give 315, 320, 325, 330, 335. Yours: " + ", ".join(mins)';
L['py-4-1']=[
T('Ask only when it matters','An alarm sounds at 325. The operator is asked whether to insert control rods. At 300 there is no alarm, and no reason to ask. Question: how does a program ask a question only when something is wrong?'),
T('An if inside an if','Put an `if` inside another `if`. The inner check is only reached when the outer one is True. Each level is indented 4 more spaces. `temp -= 15` is short for `temp = temp - 15`.','if temp > 320:\n    choice = input("Insert rods? (y/n) ")\n    if choice == "y":\n        temp -= 15','Operators act on alarms: the program asks, and the answer changes the plant.'),
W('Worked example: two checks',`temp = 325
choice = "y"
if temp > 320:
    if choice == "y":
        temp -= 15
print(temp)`,[[0,'temp is 325.'],[1,'choice holds "y". (In the real program it would come from input().)'],[2,'325 > 320 is True, so go inside.'],[3,'choice == "y" is True, so go inside again.'],[4,'temp = 325 - 15, so temp is 310.'],[5,'This line is not indented, so it always runs. It prints 310.']],'310'),
QC('What does this print?','temp = 300\nchoice = "y"\nif temp > 320:\n    if choice == "y":\n        temp -= 15\nprint(temp)',['300','285','310','y'],0,'300 > 320 is False, so Python skips everything inside, including the inner if. temp stays 300.','Is the outer condition True?',['','The inner if is never reached, because the outer condition is False.','That would need temp to start at 325. This temp starts at 300.','print shows temp, which is a number, not the answer.']),
QC('What does this print?','temp = 325\nchoice = "n"\nif temp > 320:\n    if choice == "y":\n        temp -= 15\nprint(temp)',['325','310','340','n'],0,'The alarm is on, so the inner if is checked. But choice is "n", so the inner condition is False and temp stays 325.','Which condition fails this time?',['','310 is what you get when the answer is y. This answer is n.','Nothing adds to temp here.','print shows temp, not the typed answer.']),
N('What does this print?','temp = 300\ntemp -= 15\ntemp += 10\nprint(temp)','295','-= 15 makes 285, then += 10 makes 295.',{'285':'There is a second line: += 10 comes after the first change.','305':'The first change takes 15 off before the 10 goes on.','300':'Both lines change temp, so it does not stay at 300.'}),
O('Put the rods program in order.',['temp = int(input("Temp: "))','if temp > 320:','    choice = input("Insert rods? (y/n) ")','    if choice == "y":','        temp -= 15','        print("Rods in.")','print("Temp now", temp)'],'The question only makes sense inside the alarm, so it sits under the if. The last line is not indented, so it always runs.',1),
PY({k:'fix',p:'Type 330 and it works. Type 300 and it crashes. Fix it.',code:'temp = int(input("Temp: "))\nif temp > 320:\n    choice = input("Insert rods? (y/n) ")\nif choice == "y":\n    temp -= 15\nprint("Temp now", temp)',
 tests:[exact(['300'],['Temp now 300'],'Typing 300 should just print Temp now 300.'),{in:['330','y'],py:'assert has("temp now 315"), "330 then y should end with Temp now 315."'},{in:['330','n'],py:'assert has("temp now 330"), "330 then n should end with Temp now 330."'}],
 hints:['At 300 the question is never asked. So what does the next line try to use?','The check on choice must only happen when choice exists.','Indent the second if (and the line under it) one level, so it sits inside the first if.'],sol:'temp = int(input("Temp: "))\nif temp > 320:\n    choice = input("Insert rods? (y/n) ")\n    if choice == "y":\n        temp -= 15\nprint("Temp now", temp)'}),
PY({k:'write',p:'Ask for the temperature. If it\'s **below 280**, ask `Withdraw rods? (y/n)`. On y, raise temp by 10 and print `Rods out.`. Always finish with `Temp now T`.',code:'',
 tests:[{in:['270','y'],py:'assert has("rods out"), "270 then y should print Rods out."\nassert has("temp now 280"), "270 then y should end with Temp now 280."'},{in:['270','n'],py:'assert not has("rods out"), "Answering n shouldn\'t print Rods out."\nassert has("temp now 270"), "270 then n should end with Temp now 270."'},exact(['300'],['Temp now 300'],'Typing 300 should just print Temp now 300 (no question).'),{in:['100','y'],py:'assert has("temp now 110"), "100 then y should end with Temp now 110."'}],
 steps:[{p:'When should the program ask about the rods?',o:['Always','Only when temp is below 280'],a:1,w:['At 300 the test expects no question at all.','']},{p:'Where does the y/n check go?',o:['Inside the first if','After the first if, at the left edge'],a:0,w:['','It would run even when no question was asked, and crash.']},{p:'Which line is not indented at all?',o:['The final Temp now print','The Rods out print'],a:0,w:['','Rods out only prints after a y, so it is inside both ifs.']}],
 hints:['Same shape as the rods program, but for the low limit.','The question sits under the first if, and the change and message sit under the second.','if temp < ___:\n    choice = input(...)\n    if choice == "y": ...'],sol:'temp = int(input("Temp: "))\nif temp < 280:\n    choice = input("Withdraw rods? (y/n) ")\n    if choice == "y":\n        temp += 10\n        print("Rods out.")\nprint("Temp now", temp)'}),
T('Ifs inside a loop','Inside a loop, an if runs on every pass. Where you put a line decides how often it runs. A line under the `if` runs only on some passes. A line indented only to the loop runs on **every** pass.','for minute in range(1, 4):\n    temp += 5\n    if temp > 320:\n        temp -= 15\n    print(minute, temp)'),
W('Worked example: if inside a loop',`temp = 316
for minute in range(1, 4):
    temp += 5
    if temp > 320:
        temp -= 15
    print("Min", minute, temp)`,[[0,'temp starts at 316.'],[1,'Pass 1: minute is 1.'],[2,'temp = 316 + 5 = 321.'],[3,'321 > 320 is True.'],[4,'temp = 321 - 15 = 306.'],[5,'This print is level with the if, not under it, so it runs every pass: Min 1 306'],[1,'Pass 2.'],[2,'temp = 311.'],[3,'False, so the line under it is skipped.'],[5,'Min 2 311'],[1,'Pass 3.'],[2,'temp = 316.'],[3,'False again.'],[5,'Min 3 316']],`Min 1 306
Min 2 311
Min 3 316`),
QC('What does this print?','temp = 310\nfor minute in range(1, 4):\n    temp += 5\n    if temp > 320:\n        print(temp)',['325','315\n320\n325','Nothing','320\n325'],0,'temp goes 315, 320, 325. The print is under the if, so it only runs when temp is above 320: only 325.','Which lines sit under the if?',['','That would print every pass. But the print is under the if, so only the passes where temp is above 320 show.','The third pass reaches 325, which is above 320, so something does print.','320 is not above 320, so it fails the check. Only 325 passes.']),
PY({k:'fill',p:'The alarm limit is **322**. Over it, the operator takes **10** off. Fill both gaps.',code:'temp = 318\nfor minute in range(1, 4):\n    temp += 4\n    if ___:\n        temp -= ___\n    print("Min", minute, temp)',
 tests:[{py:'assert "___" not in code, "Fill in both gaps."\nassert lines == ["Min 1 322", "Min 2 316", "Min 3 320"], "Check your three lines. You printed: " + " / ".join(lines)'},{rep:[['temp = 318','temp = 330']],py:'assert lines == ["Min 1 324", "Min 2 318", "Min 3 322"], "From 330 it should print 324, 318, 322. You printed: " + " / ".join(lines)'}],
 hints:['The first gap is a test on temp, the second is a number.','The test uses the alarm limit from the prompt, and the amount is how much comes off.','if temp ___ 322:\n    temp -= ___'],sol:'temp = 318\nfor minute in range(1, 4):\n    temp += 4\n    if temp > 322:\n        temp -= 10\n    print("Min", minute, temp)'}),
PY({k:'write',p:'Start at `temp = 310`. For 5 minutes: add 5, then if temp is above 320 ask `Insert rods? (y/n)` and take 15 off on y. Print `Min N: T` at the end of each minute.',code:'temp = 310\n',
 tests:[{in:['y'],py:MIN5Y},{in:['n','n','n'],py:MIN5N},{in:['n','y'],py:'mins = [l for l in lines if l.startswith("Min")]\nassert mins == ["Min 1: 315", "Min 2: 320", "Min 3: 325", "Min 4: 315", "Min 5: 320"], "n at minute 3, then y at minute 4, should give 315, 320, 325, 315, 320. Yours: " + ", ".join(mins)'},{rep:[['temp = 310','temp = 300']],in:['y'],py:'mins = [l for l in lines if l.startswith("Min")]\nassert mins == ["Min 1: 305", "Min 2: 310", "Min 3: 315", "Min 4: 320", "Min 5: 310"], "Starting at 300, only minute 5 (325) is an alarm. Answering y should give 305, 310, 315, 320, 310. Yours: " + ", ".join(mins)'}],
 steps:[{p:'Which loop gives minutes 1 to 5?',o:['for minute in range(1, 6):','for minute in range(5):','for minute in range(1, 5):'],a:0,w:['','That gives 0 to 4.','That stops at 4, so minute 5 is missing.']},{p:'Where does the question go?',o:['Inside if temp > 320:','At the start of the loop, every minute'],a:0,w:['','The test only expects questions when temp is over 320.']},{p:'Where does the Min print go?',o:['Level with the if, so it runs every minute','Under the if, so it runs only on alarms'],a:0,w:['','Then minutes without an alarm would print nothing.']}],
 hints:['Combine the worked loop with the rods question. The adding comes first.','Add 5, then check the limit. The question and the y/n check sit inside that if. The print goes last.','for minute in range(1, 6):\n    temp += 5\n    if temp > ___:'],sol:'temp = 310\nfor minute in range(1, 6):\n    temp += 5\n    if temp > 320:\n        choice = input("Insert rods? (y/n) ")\n        if choice == "y":\n            temp -= 15\n    print(f"Min {minute}: {temp}")'}),
PY({k:'write',bonus:1,p:'Same simulator, but count how many times rods go in, and print `Rods inserted N times` at the end.',code:'temp = 310\n',
 tests:[{in:['y'],py:'assert lines and "rod" in lines[-1].lower() and nums[-1] == 1, "Answering y once should end with Rods inserted 1 times."'},{in:['n','n','n'],py:'assert lines and "rod" in lines[-1].lower() and nums[-1] == 0, "Answering n every time should end with Rods inserted 0 times."'},{in:['n','y'],py:'assert lines and nums[-1] == 1, "n then y should end with Rods inserted 1 times."'}],
 hints:['You need a counter, like the alarm counter earlier.','Start it at 0 before the loop, and add 1 only when the answer is y.','rods = 0 before the loop, then inside the y branch: rods ___ 1'],sol:'temp = 310\nrods = 0\nfor minute in range(1, 6):\n    temp += 5\n    if temp > 320:\n        choice = input("Insert rods? (y/n) ")\n        if choice == "y":\n            temp -= 15\n            rods += 1\n    print(f"Min {minute}: {temp}")\nprint("Rods inserted", rods, "times")'}),
R('Recap: ifs inside ifs',['An inner `if` is only checked when the outer one is True. Indent each level 4 more spaces.','Ask the question inside the alarm `if`, or `choice` will not exist when there is no alarm.','In a loop, the indent of a line decides how often it runs.'],`if temp > 320:\n    choice = input("Insert rods? (y/n) ")\n    if choice == "y":\n        temp -= 15`)];

var LG6='[301, 318, 324, 330, 315, 299]',LG5='[301, 318, 324, 330, 315]';
L['py-4-2']=[
T('The shift report','The next operator reads the shift report before anything else: the highest reading, the lowest, how long the plant sat in alarm. Question: how do you collect readings as they happen and turn them into a report?'),
T('Collect, then report','Make an empty list, `log = []`, and `append` each reading inside the loop. When the loop ends the whole shift is in the list, and `max`, `min` and `len` can build the report.','log = []\nfor t in [300, 330, 310]:\n    log.append(t)\nprint(log, max(log))'),
W('Worked example: log then report',`log = []
for t in [300, 330, 310]:
    log.append(t)
print(log, max(log))`,[[0,'log starts as an empty list.'],[1,'Pass 1: t is 300.'],[2,'append: log is [300].'],[1,'Pass 2: t is 330.'],[2,'log is [300, 330].'],[1,'Pass 3: t is 310.'],[2,'log is [300, 330, 310].'],[3,'The loop is over. max(log) is 330, so it prints the list and the biggest.']],'[300, 330, 310] 330'),
QC('What does this print?','log = []\nfor t in [5, 9]:\n    log.append(t + 1)\nprint(log)',['[6, 10]','[5, 9]','[15]','[10]'],0,'Each pass appends t + 1: 6, then 10.','What does append receive each pass?',['','append received t + 1, not t. Each item is one more than the reading.','Nothing adds the readings together. Each pass appends a separate item.','10 is the last value. The list keeps every item, not just the last.']),
QC('What does this print?','log = [318, 325, 330, 310, 340]\nalarms = 0\nfor t in log:\n    if t > 320:\n        alarms += 1\nprint(alarms)',['3','5','2','1'],0,'325, 330 and 340 are above 320. That is 3.','Which items pass the test?',['','5 is how many readings there are. Only those above 320 are counted.','You missed one: 325, 330 and 340 are all above 320.','That is just the last pass. alarms keeps growing across passes.']),
T('enumerate: a number as you go','`for i, t in enumerate(log, 1):` gives you each reading `t` **and** its position `i`, counting from 1. That is how a report says "the first alarm was at minute 4".','log = [300, 325]\nfor i, t in enumerate(log, 1):\n    print("Minute", i, t)','enumerate gives two things at once, like the pairs in the quiz loop.'),
W('Worked example: enumerate',`log = [300, 325]
for i, t in enumerate(log, 1):
    print("Minute", i, t)`,[[0,'log holds two readings.'],[1,'Pass 1: i is 1 and t is 300.'],[2,'Prints: Minute 1 300'],[1,'Pass 2: i is 2 and t is 325.'],[2,'Prints: Minute 2 325']],`Minute 1 300
Minute 2 325`),
N('What does this print?','for i, t in enumerate([40, 50, 60], 1):\n    if t > 45:\n        print(i)\n        break','2','50 at position 2 is the first reading above 45, so it prints 2 and break stops the loop.',{'1':'Position 1 holds 40, which is not above 45.','50':'i is the position, not the reading. The reading is t.','3':'break stops the loop at the first match, so 60 is never reached.'}),
T('A flag: did I find one?','If nothing matches, the loop ends quietly. To report "none found", make a flag before the loop: `found = False`. Set `found = True` when a match is found. After the loop, `if not found:` runs only when nothing was found. `not` turns True into False.','found = False\n...\nif not found:\n    print("None")'),
W('Worked example: find the first, or report none',`log = [310, 330, 345, 320]
found = False
for i, t in enumerate(log, 1):
    if t > 340:
        print("Scram level at", i)
        found = True
        break
if not found:
    print("Never reached 340")`,[[0,'Four readings.'],[1,'found starts as False: nothing found yet.'],[2,'Pass 1: i is 1, t is 310.'],[3,'310 > 340 is False.'],[2,'Pass 2: i is 2, t is 330.'],[3,'False.'],[2,'Pass 3: i is 3, t is 345.'],[3,'True.'],[4,'Prints: Scram level at 3'],[5,'found is now True.'],[6,'break leaves the loop, so 320 is never looked at.'],[7,'not found is not True, which is False, so the message is skipped.']],'Scram level at 3'),
O('Put in order: find the first low reading, or report none.',['log = [300, 295, 288, 280]','found = False','for i, t in enumerate(log, 1):','    if t < 290:','        print("Low at minute", i)','        found = True','        break','if not found:','    print("No low")'],'found must exist before the loop. The last check is outside the loop, at no indent, so it runs once after the search.',1),
PY({k:'fill',p:'Fill the gaps. For the last one you can add lines above that count the readings above 320.',code:'log = '+LG6+'\nprint("--- Shift report ---")\nprint("Highest:", ___)\nprint("Lowest:", ___)\nprint("Minutes in HIGH alarm:", ___)',
 tests:[{py:'assert "___" not in code, "Fill in every gap."\nassert lines[1:] == ["Highest: 330", "Lowest: 299", "Minutes in HIGH alarm: 2"], "Check your report. You printed: " + " / ".join(lines[1:])'},{rep:[[LG6,'[321, 100, 400, 322]']],py:'assert lines[1:] == ["Highest: 400", "Lowest: 100", "Minutes in HIGH alarm: 3"], "Work it out from the list: with [321, 100, 400, 322] you printed " + " / ".join(lines[1:])'}],
 hints:['Two gaps need list helpers. The last needs a count, so something must happen above the prints.','max(log) and min(log). For the count, add a counter and a loop above the first print.','alarms = 0\nfor t in log:\n    ...  then print("Minutes in HIGH alarm:", alarms)'],sol:'log = '+LG6+'\nalarms = 0\nfor t in log:\n    if t > 320:\n        alarms += 1\nprint("--- Shift report ---")\nprint("Highest:", max(log))\nprint("Lowest:", min(log))\nprint("Minutes in HIGH alarm:", alarms)'}),
PY({k:'fix',p:'It runs, but the average is wrong (it should be 314.3). Find the logic bug.',code:'log = [301, 318, 324]\nfor t in log:\n    total = 0\n    total += t\nprint("Average:", round(total / len(log), 1))',
 tests:[{py:'assert has("314.3"), "The average of 301, 318, 324 is 314.3."'},{rep:[['[301, 318, 324]','[10, 20]']],py:'assert has("15.0"), "With [10, 20] the average should be 15.0."'}],
 hints:['Read the loop line by line. What is total after the last pass?','total is set back to 0 on every pass. Where should a running total be set up?','Move the total = 0 line to before the for line.'],sol:'log = [301, 318, 324]\ntotal = 0\nfor t in log:\n    total += t\nprint("Average:", round(total / len(log), 1))'}),
PY({k:'write',p:'Print the minute number (counting from 1) of the **first** reading above 320, like `First alarm: minute 3`. If there isn\'t one, print `No alarms`.',code:'log = '+LG5+'\n',
 tests:[{py:'assert has("first alarm") and nums and nums[-1] == 3, "In this log the first reading above 320 is at minute 3."\nassert low.count("first alarm") == 1, "Only print the first alarm (break out of the loop)."'},{rep:[[LG5,'[321, 400]']],py:'assert nums and nums[-1] == 1 and low.count("first alarm") == 1, "With [321, 400] the first alarm is minute 1."'},{rep:[[LG5,'[300, 310]']],py:'assert has("no alarms"), "With nothing above 320 it should print No alarms."\nassert not has("first alarm"), "With nothing above 320 it should not print First alarm."'}],
 steps:[{p:'You need the minute number and the reading. What gives you both?',o:['enumerate(log, 1)','range(log)','log.count()'],a:0,w:['','range needs a number, not a list.','count would give a total, not positions.']},{p:'After printing the first alarm, what stops the later ones?',o:['break','continue','Nothing'],a:0,w:['','continue skips to the next pass, so later alarms would still print.','Without break, every later reading above 320 prints too.']},{p:'How does the program know nothing was found?',o:['A flag set before the loop and checked after it','Checking the last reading'],a:0,w:['','The last reading says nothing about earlier ones.']}],
 hints:['This is the worked example again with a different limit and message.','enumerate for the minute, break after the first match, and a flag for the none case.','found = False\nfor i, t in enumerate(log, 1):\n    if t > ___:'],sol:'log = '+LG5+'\nfound = False\nfor i, t in enumerate(log, 1):\n    if t > 320:\n        print("First alarm: minute", i)\n        found = True\n        break\nif not found:\n    print("No alarms")'}),
PY({k:'write',bonus:1,p:'Save a report to a file called `report.txt`. `with open("report.txt", "w") as f:` opens a file for writing, and under it `f.write("text")` puts text in it. The file must include `Highest: 330`.',code:'log = '+LG5+'\n',
 tests:[{rm:['report.txt'],py:'import os\nassert os.path.exists("report.txt"), "No report.txt was made."\nassert "Highest: 330" in open("report.txt").read(), "report.txt should include Highest: 330"'}],
 hints:['f.write() needs text, not a number.','Build the text with an f-string, around max(log).','with open("report.txt", "w") as f:\n    f.write(f"Highest: {___}")'],sol:'log = '+LG5+'\nwith open("report.txt", "w") as f:\n    f.write(f"Highest: {max(log)}")'}),
R('Recap: logging and reports',['`log = []` then `append` inside the loop collects the shift. After the loop, `max`, `min`, `len` build the report.','`enumerate(log, 1)` gives the minute number and the reading together.','A flag (`found = False`) lets you say "none found" after the loop.'],`for i, t in enumerate(log, 1):\n    if t > 320:\n        break`)];

/* ---------------- Comms, week 1 ---------------- */
L['cm-1-0']=[
T('One wrong letter, one wrong valve',`B, D, E and P sound almost the same through a radio or a noisy plant. If the CRS hears "valve 2SI-8801D" when you said B, the wrong valve moves. So every letter gets its own word that cannot be mistaken. Today: A to M, in three small groups.`,null,'Operators read labels aloud all shift. The phonetic alphabet is how a label survives a bad radio.'),
T('Group 1: A to E','**A** Alfa · **B** Bravo · **C** Charlie · **D** Delta · **E** Echo\nNote the spelling: **Alfa**, not Alpha. Say each word, then name the letter it starts with.',null,'Five words only. Say them out loud once before moving on.'),
Q('Which letter is **Delta**?',['D','B','E','T'],0,'Delta starts with D.','Say the word and listen for its first sound.',['','B is Bravo. Bravo and Delta are the pair a radio blurs most, so learn both.','E is Echo.','T is Tango, which you have not met yet. Delta starts with D.']),
TP('Spell **CAB** in phonetics.','CAB','Charlie, Alfa, Bravo.'),
T('Group 2: F to J','**F** Foxtrot · **G** Golf · **H** Hotel · **I** India · **J** Juliett\n**Juliett** has two Ts in the official alphabet. It is not "Juliet".',null,'You know A to E already. Now the first ten letters are covered.'),
Q('Which word stands for **G**?',['Golf','Gamma','Gulf','Gold'],0,'G is Golf, the sport.','Think of a sport played on a green.',['','Gamma is a Greek letter, and a radiation type. It sounds right in a plant, but it is not in the phonetic alphabet.','Gulf sounds the same on a bad line, which is why the spelling and word are fixed: Golf.','Gold is an everyday word. Only the official word is used, so everyone says the same thing.']),
Q('Which letter does **Echo** stand for? (Group 1 again, mixed in.)',['E','H','F','C'],0,'Echo is E. Mixing old and new letters makes them stick.','Group 1.',['','H is Hotel, from the group you just learned.','F is Foxtrot.','C is Charlie.']),
TP('Spell **JADE** in phonetics.','JADE','Juliett, Alfa, Delta, Echo.'),
T('Group 3: K to M','**K** Kilo · **L** Lima · **M** Mike\n**Lima** is said LEE-ma, like the city in Peru.',null,'Only three left. That is A to M.'),
C('Label **BDM** goes over a noisy radio. Which is the better way to say it?','"Bee, Dee, Em."','"Bravo, Delta, Mike."','b','Bee, Dee and Em sound alike on a poor line. The phonetic words are far apart, so nothing gets mistaken.'),
H('Tap the two words that are **not** in the phonetic alphabet.','Alfa, Bravo, [[Cat]], Delta, Echo, Foxtrot, [[Gulf]], Hotel, India, Juliett','Cat is not used for C (Charlie is). Gulf sounds right, but G is Golf.'),
O('Put these in alphabet order.',['Alfa','Charlie','Foxtrot','India','Lima'],'A, C, F, I, L. Say each word and its letter as you place it.'),
TP('Spell **CHALK** in phonetics. It mixes all three groups.','CHALK','Charlie, Hotel, Alfa, Lima, Kilo.'),
R('Recap: A to M',['Group 1: Alfa Bravo Charlie Delta Echo','Group 2: Foxtrot Golf Hotel India Juliett (two Ts)','Group 3: Kilo Lima Mike'],'Next: N to Z, then whole labels.')];
L['cm-1-1']=[
T('The second half of the alphabet','Radios blur N and M, and S and F. Today you learn N to Z in three groups, and pull in letters from A to M so the first half stays fresh.',null,'Spelling a surname or a valve tag works the same way, start to finish.'),
T('Group 1: N to R','**N** November · **O** Oscar · **P** Papa · **Q** Quebec · **R** Romeo\n**Quebec** is said keh-BECK. **Papa** is said PAH-pah.',null,'Five words. Say them aloud.'),
Q('Which letter is **Quebec**?',['Q','K','P','C'],0,'Quebec is Q. K is Kilo.','Which letter often sounds like a "kw"?',['','K is Kilo. Quebec starts with Q, which is easy to mix with K when you are rushed.','P is Papa.','C is Charlie.']),
TP('Spell **ROPE** in phonetics.','ROPE','Romeo, Oscar, Papa, Echo. The E is from A to M.'),
T('Group 2: S to W','**S** Sierra · **T** Tango · **U** Uniform · **V** Victor · **W** Whiskey\n**Whiskey** keeps its E in the official alphabet.',null,'Five words. T and V are a pair that sound alike on a radio, so Tango and Victor matter.'),
Q('Which word stands for **V**?',['Victor','Violet','Vector','Valve'],0,'V is Victor.','V is a man\'s name.',['','Violet is a colour, not in the alphabet.','Vector sounds technical, but it is not the official word.','Valve is what you might be spelling. The code word is Victor.']),
Q('Which letter does **Hotel** stand for? (From last lesson.)',['H','O','T','L'],0,'Hotel is H. T is Tango, O is Oscar, L is Lima.','Think of where you sleep on holiday.',['','O is Oscar.','T is Tango, a word you just met. Hotel is H.','L is Lima.']),
T('Group 3: X to Z','**X** X-ray · **Y** Yankee · **Z** Zulu\nX-ray is said "ex-ray".',null,'That is the full alphabet.'),
QC('What word does this spell?','Papa Uniform Mike Papa',['PUMP','PUNT','BUMP','PUMA'],0,'Papa P, Uniform U, Mike M, Papa P.','Write down the first letter of each word.',['','Punt would need November for N, not Mike.','Bump starts with Bravo, not Papa.','Puma ends with Alfa. This ends with Papa.']),
H('The CRS spelled **VALVE**. Tap the two mistakes.','Victor, Alfa, [[Lemon]], Victor, [[Echoo]]','L is Lima, not Lemon, and E is Echo.'),
TP('Spell **TRIP** in phonetics.','TRIP','Tango, Romeo, India, Papa.'),
TP('Spell **COOLANT** in phonetics. It uses both halves.','COOLANT','Charlie, Oscar, Oscar, Lima, Alfa, November, Tango.'),
R('Recap: N to Z',['N to R: November Oscar Papa Quebec Romeo','S to W: Sierra Tango Uniform Victor Whiskey','X to Z: X-ray Yankee Zulu'],'Next: spelling real valve tags and repeating them back.')];
L['cm-1-2']=[
T('The wrong number gets carried out','"Reduce to 950" gets heard as "905", and the plant moves the wrong way. The fix is not speaking louder. It is a rule that makes the receiver say the order back before anything is done.',null,'Used in every UK control room. It catches wrong-valve and wrong-number errors before they happen.'),
T('Three-way communication','1. The **sender** gives the instruction.\n2. The **receiver** repeats it back, word for word, with numbers and units.\n3. The sender says **"That is correct"**, or corrects it. Only then is it done.',null,'Rule: nothing happens until step 3.'),
W('Worked example: a correct exchange',`CRS: Reduce load to 950 megawatts.
RO: Reduce load to 950 megawatts.
CRS: That is correct.
RO: Reducing load now.`,[[1,'Step 1. The CRS gives the order, with the number and the unit.'],[2,'Step 2. The RO repeats it exactly, 950 and megawatts included. No "got it".'],[3,'Step 3. The CRS confirms. The order is now agreed.'],[4,'Only now does the RO act.']]),
C('The CRS says "Open valve 452." Which repeat-back is better?','"Got it, opening now."','"Open valve four five two."','b','The first says nothing the CRS can check. The second says back the action and the number, so a mishearing can be caught.'),
H('The RO repeats back, but makes mistakes. Tap the two wrong words.','CRS: Reduce load to 950 megawatts. RO: Reduce load to [[905]] [[kilowatts]].','The number and the unit are both wrong. The CRS must correct this before anyone acts.'),
Q('The RO says back the wrong number. What should the CRS do?',['Correct it: "Negative. Reduce load to 950 megawatts."','Say "That is correct" to keep things moving','Say nothing, the RO will notice','Repeat the number louder and wait'],0,'The sender listens in step 3 precisely to catch errors like this.','Who is responsible for step 3?',['','Confirming a wrong repeat-back approves the wrong action.','Staying silent is read as agreement.','Louder is not clearer. Say the correct instruction again and have it repeated back.']),
O('Put three-way communication in order.',['Sender gives the instruction','Receiver repeats it back, word for word','Sender says "That is correct"','Receiver carries it out'],'Nothing happens before the sender has confirmed.'),
TW('The CRS says: **"Start pump 2A."** Complete your repeat-back.',{frame:'Start pump ...',need:[K(['start'],'Say the action: start.'),K(['pump'],'Say what: pump.'),K(['2a','2 a','two alfa','two alpha','two a'],'Repeat the pump number exactly: 2A.')],ban:[GOTIT],ans:'"Start pump 2A."'}),
TW('The CRS says: **"Reduce reactor power to 80 percent."** Type your repeat-back.',{min:5,need:[K(['reduc'],'Say the action: reduce.'),K(['power'],'Say what: reactor power.'),K(['80','eight zero','eighty'],'Repeat the number exactly: 80.'),K(['percent'],'Include the unit: percent.')],ban:[GOTIT],ans:'"Reduce reactor power to 80 percent."'}),
R('Recap: three-way communication',['Sender gives, receiver repeats, sender confirms','Repeat numbers and units word for word','Nothing happens before the confirmation'],'In the real control room: every order you hear this week, check it was repeated back.')];
L['cm-1-3']=[
T('Codes read in chunks','A tag like **3RC-152** is easiest to say in chunks. Letters become phonetic words, digits are said one at a time, and a hyphen is said **dash**. Go calmly: steady beats fast.',null,'3RC-152 becomes "Three Romeo Charlie dash One Five Two."'),
T('Say the digits properly','In the standard radio alphabet, **9** is **Niner**, so it cannot be mixed up with "five" or the German "nein". The full standard also says **Tree** for 3 and **Fife** for 5. In this app you type 3 and 5 as Three and Five, and 9 as Niner.',null,'Rule: every digit alone. 1630 is "One Six Three Zero", never "sixteen thirty".'),
W('Worked example: reading a valve tag',`CRS: Which valve is that?
RO: Two Sierra India dash Eight Eight Zero One Alfa.
CRS: Two Sierra India dash Eight Eight Zero One Alfa. That is correct.`,[[1,'The CRS asks. The tag on the plate is 2SI-8801A.'],[2,'2 is Two. S is Sierra, I is India. The hyphen is "dash". Each digit alone. The final A is Alfa.'],[3,'The CRS repeats it back. This is three-way communication with a code inside.']]),
N('The tag is **KLM2**. Type it in phonetics.','KLM2','Kilo Lima Mike Two','Kilo K, Lima L, Mike M, Two.',{'Kilo Lima Mike 2':'Say the digit as a word: Two.','Kilo Lima Mike':'You missed the 2 at the end.'}),
TP('Spell **2SI** (digit as a word, then the letters).','2SI','Two, Sierra, India.'),
Q('How is the digit **9** said on the radio?',['Niner','Nine','Nein','Ninety'],0,'"Niner" is clear even on a poor line.','Which word cannot be confused with another number?',['','Nine is easy to confuse with "five" over a crackly line. Niner is clearer.','Nein is German for no. That is exactly the confusion Niner avoids.','Ninety is a different number.']),
TP('Spell **RCS4** in phonetics.','RCS4','Romeo, Charlie, Sierra, Four.'),
H('Valve **WP-9**. Tap the two mistakes in this spoken version.','Whiskey, Papa, [[hyphen]], [[Nine]]','Say "dash" for the hyphen, and "Niner" for 9.'),
TP('Spell **WP-9** (say "dash" for the hyphen).','WP-9','Whiskey, Papa, dash, Niner.'),
TP('Spell **J8VZ**.','J8VZ','Juliett, Eight, Victor, Zulu.'),
R('Recap: spelling codes',['Letters as phonetic words, digits one at a time','Hyphen is "dash", 9 is "Niner"','Chunk the code and stay calm'],'In the real control room: read one label aloud each shift the full phonetic way.')];
L['cm-1-4']=[
T('Speed run','Seven short codes in a row. If you slip, breathe and carry on. Staying calm under pressure is the real skill.',null,'Plan: chunk the code, say each word, check the last digit.'),
TP('**MZ4**','MZ4','Mike, Zulu, Four.'),
TP('**HOT**','HOT','Hotel, Oscar, Tango.'),
TP('**J8V**','J8V','Juliett, Eight, Victor.'),
Q('Which is the correct way to say **B9**?',['Bravo Niner','Bee Nine','Bravo Nine','Boy Niner'],0,'Bravo for B, Niner for 9.','Both the letter and the digit need the radio word.',['','Bee is a plain letter name. It sounds like D and E over a radio.','Bravo is right, but 9 is Niner.','Boy is not in the alphabet. B is Bravo.']),
TP('**YUK**','YUK','Yankee, Uniform, Kilo.'),
TP('**4DX**','4DX','Four, Delta, X-ray.'),
TP('**CPL-0** (zero is "Zero").','CPL-0','Charlie, Papa, Lima, dash, Zero.'),
TW('The CRS says: **"Close valve 2SI-8801A."** Repeat it back with the tag in phonetics.',{min:8,need:[K(['close'],'Say the action: close.'),K(['valve'],'Say what: valve.'),K(['two'],'Start the tag with Two.'),K(['sierra'],'S is Sierra.'),K(['india'],'I is India.'),K(['eight eight zero one'],'The digits are Eight Eight Zero One, said one at a time.'),K(['alfa','alpha'],'The final A is Alfa.')],ban:[GOTIT],ans:'"Close valve Two Sierra India dash Eight Eight Zero One Alfa."'}),
R('Recap: the radio habit',['Chunk, say every word, check the last digit','Phonetic words for letters, single digits for numbers','Repeat back what you hear'],'In the real control room: this is how you say every tag.')];

/* ---------------- Comms, week 2 ---------------- */
L['cm-2-0']=[
T('A minute with no shape loses the room','A trainee asked "how does a control rod work?" and got two minutes of "basically, like, it goes in and out". Nobody learned anything. An explanation needs a shape the listener can follow without effort.',null,'Handovers, briefings and interviews all reward the same shape.'),
T('WHAT, HOW, WHY','**WHAT** it is: one sentence.\n**HOW** it works: two or three steps.\n**WHY** it matters: one sentence.\nAbout 130 to 160 words fills a minute.',null,'Rule: name it, show it working, say why it matters.'),
W('Worked example: explaining a fuse',`WHAT: A fuse is a thin wire inside a plug.
HOW: If too much current flows, the wire heats up and melts.
HOW: That breaks the circuit and the current stops.
WHY: It stops the cable overheating and starting a fire.`,[[1,'WHAT. One plain sentence, no jargon, names the thing.'],[2,'HOW, step one: the cause (too much current) and the first effect (heating).'],[3,'HOW, step two: the second effect. Each step leads to the next.'],[4,'WHY. Ties it to a real result the listener cares about.']]),
C('Which opening sentence is better for explaining a transformer?','"So basically it is like a thing with coils, kind of."','"A transformer changes the voltage of an alternating current."','b','The second says WHAT it is in one clear sentence. The first has filler and names nothing.'),
H('Tap the three filler or vague words.','The turbine [[basically]] spins when the steam hits the blades, [[kind of]] like a fan, and it turns the generator [[and stuff]].','Filler (basically, kind of) and vague endings (and stuff) hide what actually happens. Say exactly what the generator does.'),
Q('Which sentence is the best **WHY** for a control rod?',['"It lets operators control the reactor power."','"It is a really important part."','"Control rods are made of boron."','"It goes in and out."'],0,'WHY ties the idea to a result: control of power.','Does it say what the rod achieves?',['','Important to whom? It gives no result.','That is a WHAT detail, not a WHY.','That is a HOW detail, not a WHY.']),
O('Put this explainer in WHAT, HOW, WHY order.',['A fuse is a thin wire inside a plug.','If too much current flows, the wire heats up and melts.','That breaks the circuit and stops the current.','It matters because it stops wires overheating and starting a fire.'],'WHAT, then the HOW steps, then WHY.'),
TW('Write a **WHY** sentence for: "A control rod absorbs neutrons."',{frame:'That matters because ...',min:6,need:[K(['power','chain reaction','reactor'],'Link it to the reactor: the power or the chain reaction.'),K(['control','slow','stop','shut','safe','regulat','adjust','manage'],'Say what it achieves: control, slow, stop...')],ban:[FILL,K(['important','interesting','really'],'Vague. Say what it achieves, not how important it is.')],ans:'"That matters because it lets operators control the reactor power."'}),
TW('Explain a **circuit breaker** to a classmate in two or three sentences: WHAT, HOW, WHY.',{min:18,need:[K(['circuit','current','electric'],'Say WHAT: it protects a circuit or current.'),K(['trip','switch off','cut','break','open','stop'],'Say HOW: it trips, cuts or breaks the current.'),K(['because','so that','so it','prevent','protect','stops'],'Say WHY: what it prevents or protects.')],ban:[FILL,K(['thing','stuff','whatever'],'Vague word. Name the real thing.')],ans:'"A circuit breaker is a switch that protects a circuit. If the current is too high, it trips and cuts the circuit. That protects the wiring from overheating."'}),
R('Recap: WHAT, HOW, WHY',['One sentence for WHAT, two or three steps for HOW, one sentence for WHY','Cut filler and vague words','About 130 to 160 words fills a minute'],'In the real control room: shift handover briefings use the same shape.')];
L['cm-2-1']=[
T('You cannot fix what you have not heard','Pilots and operators are debriefed on recordings, not memory. Your own voice will tell you more than anyone else\'s feedback. Today you review a recording the way an assessor would.',null,'Simulator assessments are debriefed the same way.'),
T('The review loop','Record, play back, score, fix **one** thing, record again. Score on three points: were the numbers clear, how many fillers, was the order sensible.',null,'Rule: one fix per take. Many fixes at once change nothing.'),
W('Worked example: a review',`Take 1: "Um, the reactor makes, like, heat and, um, it boils water."
Score: 3 fillers, order fine, no numbers.
Fix: replace each filler with a silent pause.
Take 2: "The reactor makes heat. That heat boils water."`,[[1,'Playing it back, the fillers are obvious.'],[2,'Score it on clarity, fillers and order. Here the problem is fillers.'],[3,'Pick one fix. Silent pauses beat saying "um".'],[4,'Take 2 fixes only that. It is shorter, and every word counts.']]),
N('Count the fillers in this take and type the number.','"Um, the reactor, like, makes heat, and, um, basically that boils water."','4','Um, like, um, basically. The "and" is a real word.',{'3':'One more. Recount: um, like, um, basically.','5':'Too many. "And" is a real word, not a filler.'}),
C('Which feedback note is more useful?','"Be clearer."','"Say the numbers more slowly: 1630 sounded like 1613."','b','Specific feedback names the problem and the fix. "Be clearer" gives nothing to do.'),
Q('You counted 7 "ums" on playback. What is the best fix?',['Pause silently instead of saying um','Speak faster so there is no time for ums','Write a longer script','Skip the playback next time'],0,'A short silent pause sounds confident. "Um" sounds unsure.','What can you do in the gap instead?',['','Faster speech makes more mistakes, not fewer.','A longer script has more room for the same habit.','Playback is how you found the problem.']),
O('Put the review loop in order.',['Record yourself','Play it back','Score it: clarity, fillers, order','Pick one thing to fix','Record again'],'Record, hear it, score it, fix one thing, record again.'),
TW('Write one specific improvement note for a recording where the numbers were rushed.',{frame:'Next take, ...',min:6,need:[K(['number','digit','figure','1630','pressure','reading'],'Name what to fix: the numbers.'),K(['slow','pause','one at a time','each digit','digit by digit','repeat'],'Say how: slow down, pause, say each digit.')],ban:[K(['be better','do better','good job','improve it','try harder','be clearer'],'Too generic. Say exactly what to change.')],ans:'"Next take, say each number digit by digit and pause after it."'}),
TW('Playback shows six "like"s and the opening took 30 seconds to arrive. Write the note you would give yourself.',{min:8,need:[K(['like','filler'],'Mention the fillers: the "like"s.'),K(['pause','silent','cut','drop','replace','stop saying','remove'],'Say what to do instead: pause, cut, replace.'),K(['open','start','begin','first sentence','first','straight'],'Mention the opening: start at once with WHAT.')],ban:[K(['be better','do better','good job','try harder'],'Too generic. Be specific.')],ans:'"Cut the likes and pause silently instead, and open with the WHAT sentence straight away."'}),
R('Recap: the review loop',['Record, play back, score, fix one thing, record again','Score numbers, fillers and order','Feedback must be specific'],'In the real control room: simulator debriefs work exactly like this.')];
L['cm-2-2']=[
T('A stacked question gets no answer','"Is the pump running and should I start the other one and what about the valve?" The CRS answers the last part, and the rest is lost. One question at a time gets one clear answer.',null,'Operators ask short, specific questions because the answer may be an action.'),
T('One clear question','Say **who** you are asking, ask **one** thing, and add **why** only if it helps. End with a question mark.',null,'"CRS, can I confirm the target is 307 degrees before I start the dilution?"'),
W('Worked example: tidying a question',`Draft: Um, the pump, is it running, or the valve, what about it?
Problem: two questions, a filler, nobody addressed.
Fixed: CRS, is pump 2A running?
Next: CRS, is valve 452 open?`,[[1,'The draft stacks two questions, with a filler in front.'],[2,'Name the problems before fixing them.'],[3,'Address the CRS and ask the first question only.'],[4,'The second question can be asked once the first is answered.']]),
C('Which is clearer?','"Is it the current or the voltage that changes, and why, and does it matter?"','"Miss, why does the current stay the same in a series circuit?"','b','The second names who, asks one thing, and is specific. The first piles three questions into one.'),
H('Tap the three problems in this question.','[[Um]], is the pump running [[and should I start the other one and]] what about the valve [[or whatever]]?','Filler at the start, a stack of questions, and a vague end. Ask one thing.'),
Q('You are unsure why the reactor trips on high pressure. Which question works best?',['"CRS, what makes the reactor trip on high pressure?"','"CRS, can you explain how the plant works?"','"CRS, I do not get it."','"CRS, is it safe and why does it trip and when?"'],0,'One topic, one question, addressed to someone.','Is it one question or several?',['','Far too broad. The CRS cannot answer that in a sentence.','A statement, not a question. It gives the CRS nothing to answer.','Three questions in one.']),
O('Build a clear question in order.',['"CRS,"','"can I confirm the boron is 1200 ppm"','"before I start the dilution?"'],'Who, what, why.'),
TW('Turn this into **one** clear question: "Um, the homework, like, is it due, or what, and which pages?"',{frame:'Sir, ...',min:4,oneq:1,need:[K(['homework'],'Mention the homework.'),K(['when','due','which pages','what pages'],'Choose one thing to ask: when it is due or which pages.')],ban:[FILL],ans:'"Sir, when is the homework due?"'}),
TW('You do not understand why the reactor trips on high pressure. Ask the CRS **one** question about it.',{min:6,oneq:1,need:[K(['trip','shut down','shutdown','scram'],'Mention the trip.'),K(['why','what causes','what makes','how does','how do'],'Make it a real question: why, what causes, how.'),K(['pressure'],'Name the pressure.')],ban:[FILL,K(['and also','also'],'Do not stack a second question.')],ans:'"CRS, why does the reactor trip on high pressure?"'}),
R('Recap: one clear question',['Say who you are asking','Ask one thing, then wait','Cut fillers and vague endings'],'In the real control room: ask one question at a time and wait for the answer.')];
L['cm-2-3']=[
T('Take 2 has to be better than take 1','Recording again without a plan wastes the take. Pick the biggest problem from take 1, fix only that, then play the two back to back and name what improved.',null,'This is how you rehearse a briefing or an interview answer.'),
T('Numbers on a radio','Say figures digit by digit with the unit in full: 1630 MW is "one six three zero megawatts". Never "sixteen thirty" and never a number that gets corrected halfway.',null,'Rule: check the reading, then say it once, clearly.'),
W('Worked example: two takes',`Take 1: "Pressure is one five eight... no, one five five bar."
Problem: corrected halfway, so the listener holds two numbers.
Fix: check the reading first, then say it once.
Take 2: "Pressure one five five bar."`,[[1,'The speaker started before reading the dial.'],[2,'The listener now has two numbers and cannot tell which is right.'],[3,'The fix is a habit, not a script: look, then speak.'],[4,'One clear number, one unit.']]),
C('Which says 1630 MW clearly on a radio?','"Sixteen thirty megawatts."','"One six three zero megawatts."','b','Digit by digit leaves nothing to mishear. "Sixteen thirty" can be heard as 1630 or 16:30 or 630.'),
H('Tap the two things wrong with this radio call.','"Pressure is [[one five eight]]... no wait, [[one five five]] bar."','The number was corrected halfway. Check the dial first, then say it once.'),
Q('Take 1 had rushed numbers. What should take 2 focus on?',['Saying numbers slowly and clearly','Adding more detail','Making it longer','Changing the topic'],0,'Fix the biggest problem first.','What was the problem in take 1?',['','More detail gives more numbers to rush.','A longer take means more chances to slip.','A new topic loses the comparison with take 1.']),
O('Order a strong second take.',['Review take 1 and name the biggest problem','Fix only that problem','Record again','Compare the two takes back to back'],'Review, fix one thing, record, compare.'),
TW('Say "1630 MW" clearly over a radio.',{frame:'One six ...',min:3,need:[K(['one six three zero'],'Say each digit on its own: one six three zero.'),K(['megawatt'],'Say the unit in full: megawatts.')],ban:[K(['1630','sixteen','thousand','hundred'],'Digit by digit, as words.')],ans:'"One six three zero megawatts."'}),
TW('Say "pressure 158 bar, temperature 307 degrees" the way you would on a radio.',{min:8,need:[K(['one five eight'],'Pressure: one five eight, digit by digit.'),K(['bar'],'Say the unit: bar.'),K(['three zero seven'],'Temperature: three zero seven, digit by digit.'),K(['degrees','degree'],'Say the unit: degrees.')],ban:[K(['158','307','hundred'],'Say the digits as words.')],ans:'"Pressure one five eight bar, temperature three zero seven degrees."'}),
R('Recap: second takes',['Name the biggest problem, fix only that','Numbers digit by digit with the unit','Check the reading, then say it once'],'In the real control room: read the dial, then speak.')];
L['cm-2-4']=[
T('Code words lose a listener','"It runs an if statement on the temp variable." A colleague who does not code hears nothing. Explain the idea in everyday words and the listener can follow, ask, and check.',null,'Operators explain systems to people who do not read code.'),
T('Swap the code words','A **variable** is a labelled box. An **if** is "when this happens, do that". A **loop** is "keep doing this". Say what the person sees, not what the code is called.',null,'Rule: describe what happens, not what it is called.'),
W('Worked example: code to plain words',`Code: if temp > 320: print("ALARM")
Code words: "An if statement checks a variable against a threshold."
Plain words: "When the temperature goes over 320, it shows an alarm."`,[[1,'The line to explain.'],[2,'This describes the syntax. A non-coder learns nothing.'],[3,'This says what happens, with the number, in everyday words.']]),
C('Which is the better explanation of a loop that asks for readings until you type stop?','"It is a while True loop with a break."','"It keeps asking for readings until you type stop."','b','Say what the person sees, not what the code is called.'),
H('Tap the three code words in this explanation for a non-coder.','"It stores the reading in a [[variable]], then an [[if statement]] [[compares]] it with 320."','Variable, if statement and compares are code language. Say: "It remembers the reading, and when it is over 320 it shows an alarm."'),
QC('Best plain-English version of this?','if temp > 320:\n    print("ALARM")',['"When the temperature goes over 320, it shows an alarm."','"If temp greater than 320, print alarm."','"It runs an if statement on the temp variable."','"It checks a Boolean."'],0,'No code words, and it says what happens.','Which one would a non-coder follow?',['','That is the code read aloud. It is still code words.','"If statement" and "variable" mean nothing to a non-coder.','Boolean is jargon, and it does not say what happens.']),
O('Order an explanation of your alarm program.',['What it does: watches the temperature','How: asks for a reading and compares it with the limits','What you see: Normal, Warning or ALARM'],'WHAT, HOW, then what the person sees.'),
TW('Explain `total = units * mw_per_unit` in everyday words.',{frame:'It works out ...',min:6,need:[K(['multipl','times'],'Say what it does: multiplies.'),K(['reactor','unit','power','total'],'Say what it works out: the total power or number of reactors.')],ban:[K(['variable','int','asterisk','equals sign','operator','assign'],'No code words. Say it in everyday language.')],ans:'"It works out the total power by multiplying the number of reactors by the power of each one."'}),
TW('Explain this to someone who has never coded: `for t in log: if t > 320: count += 1`',{min:10,need:[K(['count','number of','how many','tally'],'Say it counts something.'),K(['320'],'Mention the limit: 320.'),K(['over','above','higher','more than','greater','exceed'],'Say when: readings over 320.')],ban:[K(['variable','loop','if statement','integer','increment','iterate','string','function','boolean','statement'],'No code words. Say it in everyday language.')],ans:'"It goes through the readings one by one and counts how many are over 320."'}),
R('Recap: no code words',['Describe what happens, not what it is called','Use the real numbers from the code','WHAT, HOW, then what the person sees'],'In the real control room: explain any system to someone who has never seen the code.')];

/* ---------------- Comms, week 3 ---------------- */
L['cm-3-0']=[
T(`A correct answer nobody can follow`,`A trainee asked what a control rod does and heard: "It absorbs thermal neutrons to reduce the fission rate." Every word was right and the trainee still learned nothing. A beginner needs something they already know to hang the idea on.`,null,`Teaching is judged by what the listener can do afterwards, not by what you said.`),
T(`ANALOGY, THEN CHECK`,`**Link** the new idea to an everyday thing the listener knows. **Say what it does** in plain words. Then **check** with a question that makes them use the idea. "Got it?" is not a check.`,null,`Rule: everyday link, plain effect, real check question.`),
W(`Worked example: teaching resistance`,`Teacher: Resistance is like a narrow section of pipe.
Teacher: Water squeezes through a narrow pipe more slowly, and a wire with high resistance lets less current through.
Teacher: So what happens to the flow if I make the pipe narrower still?
Learner: It slows down, so less current.
Teacher: Yes. Narrower pipe, more resistance, less current.`,[[1,'The link: a pipe, something the learner has seen.'],[2,'The plain effect: it connects the pipe to the wire in one sentence and uses no jargon.'],[3,'A real check question. The learner has to use the idea, not say "yes".'],[4,'A correct answer proves the idea landed.'],[5,'The teacher repeats the idea in a short line to lock it in.']]),
C(`Which is the better analogy for **voltage**?`,`"Voltage is like the amount of water in the pipe."`,`"Voltage is like the water pressure pushing the water along the pipe."`,'b',`Voltage is the push, not the amount. The first sounds fine but would leave the learner confusing voltage with current.`),
H(`Tap the three things that make this explanation hard for a beginner.`,`"Fission is [[basically]] when a U-235 [[nucleus]] absorbs a [[thermal neutron]] and splits."`,`Filler (basically) and jargon (nucleus, thermal neutron) stop a beginner following. Start with: a big atom splits in two and releases energy.`),
Q(`You want to teach what a **control rod** does: it soaks up neutrons, which slows the reaction. Best analogy?`,[`A sponge soaking up spilled water, so less is left running about`,`A dimmer switch that turns a lamp down`,`A brake pad pressing on a wheel`,`A fence that keeps cows in a field`],0,`A sponge takes the thing away, which is what the rod does to neutrons.`,`What does the rod do to the neutrons?`,[``,`A dimmer controls output, but nothing is soaked up, so the learner would not see where the neutrons go.`,`A brake slows by friction. The rod removes neutrons instead, so this gives the wrong picture.`,`A fence only holds things in. It does not remove anything.`]),
Q(`You have just taught how a fuse works. Which is the best check?`,[`"So what happens to the wire in a fuse if too much current flows?"`,`"Got it?"`,`"Does that make sense?"`,`"Any questions?"`],0,`A question that needs the idea shows whether they understood.`,`Which one makes them use the idea?`,[``,`People nearly always say yes, even when they are lost.`,`Same problem: it invites a polite yes.`,`Quiet learners rarely admit they are lost in front of others.`]),
O(`Put a five-minute teach in order.`,[`Say what you will teach`,`Give an everyday example`,`Explain how it works in plain words`,`Ask a check question`],`Preview, example, explanation, check.`),
TW(`Guided: explain a **fuse** to a beginner. Finish the sentence with an everyday comparison.`,{frame:`A fuse is like ...`,min:8,need:[K(['is like','are like','think of','imagine','as if','same as','just as'],'Make a comparison: "A fuse is like..."'),K(['break','snap','melt','give way','gives way','fail','burst','pop','first','weak','sacrifice'],'Say what it does: the fuse is the part that gives way first.')],ban:[K(['um','uh','basically','kind of','sort of','you know'],'Take out the filler.'),K(['resistor','conductor','ampere','amperage','overcurrent'],'No jargon: pick an everyday comparison.')],ans:'"A fuse is like the weak link in a chain: it breaks first so the rest stays safe."'}),
TW(`Now you: explain a **control rod** to a beginner. It soaks up neutrons and slows the reaction.`,{frame:`A control rod is like ...`,min:10,need:[K(['is like','are like','think of','imagine','as if','same as','just as'],'Make a comparison: "A control rod is like..."'),K(['soak','absorb','mop','take up','takes up','catch','swallow','sponge','blotting','sponges'],'Say what it does to the neutrons: it soaks them up.'),K(['slow','less','fewer','reduce','calm','lower','stop'],'Say the result: the reaction slows down.')],ban:[K(['um','uh','basically','kind of','sort of','you know'],'Take out the filler.'),K(['nucleus','thermal','cross section','fission','prompt','scission'],'No jargon: this is for a beginner.')],ans:'"A control rod is like a sponge in spilled water. The further you push it in, the more neutrons it soaks up and the slower the reaction gets."'}),
TW(`Write **one** check question to ask after teaching what a circuit breaker does.`,{min:6,oneq:1,need:[K(['what happens','what would happen','why','how does','how would','what do you think','what will'],'Ask a question that makes them use the idea, like "What happens if...".'),K(['breaker','trip','current','circuit','switch'],'Make it about the circuit breaker.')],ban:[K(['got it','make sense','any questions','understand','follow','okay','ok'],'That invites a polite yes. Ask something they must answer with the idea.')],ans:'"So what happens to the circuit if the current gets too high?"'}),
R(`Recap: teaching with an analogy`,[`Link the idea to something they already know`,`Say the effect in plain words, no jargon`,`Check with a question that makes them use it`],`In the real control room: you explain systems to trainees who have never seen them.`)];
L['cm-3-1']=[
T(`"Sort out the kettle"`,`A new starter was told to "sort out the kettle". They filled it with 3 litres, burnt the first brew and left it on. The writer thought it was obvious. The procedure was the fault, not the starter.`,null,`Plant procedures are written so a new person gets the same result as an expert.`),
T(`VERB, ONE ACTION, EXACT`,`Number the steps. Start each with a **verb**. Do **one action** per step. Give **exact amounts**, and say what "done" looks like.`,null,`Rule: if it follows word for word and fails, the step is wrong, not the person.`),
W(`Worked example: making tea`,`1. Fill the kettle to the 1 litre line.
2. Switch the kettle on.
3. Wait until it clicks off.
4. Put one tea bag in a mug.
5. Pour water to 2 cm below the rim.`,[[1,'Verb first, one action, an exact amount: the 1 litre line.'],[2,'A separate step, so it can be ticked off by itself.'],[3,'The finish point is a click, not "a while".'],[4,'"One tea bag", not "a tea bag or two".'],[5,'A measurable finish: 2 cm below the rim.']]),
C(`Which is the better step?`,`"Switch on the kettle and wait until it clicks off, then pour."`,`"Switch on the kettle."`,'b',`Three actions in the first, so one could be skipped and nobody would know which. Split them into steps.`),
H(`Tap the three vague parts of this step.`,`"3. Add [[some]] water [[and stuff]], then [[sort out]] the heat."`,`"Some" has no amount, "stuff" names nothing, and "sort out" is not an action. Write: Pour 200 ml of water into the pan.`),
Q(`Which step is written best?`,[`"Push the toaster lever down until it clicks."`,`"Push the lever down for a while."`,`"Push the lever down and wait for the toast and take it out."`,`"The lever should be pushed down."`],0,`Verb first, one action, and a clear finish.`,`Which one has a verb and a finish point?`,[``,`"A while" is not a finish point.`,`Three actions in one step.`,`It does not start with the verb, so it reads as a description, not an instruction.`]),
Q(`"4. Check the pressure, close valve 3 and inform the CRS." What is wrong?`,[`Three actions in one step: split them`,`It should be a paragraph`,`The valve number is missing`,`Nothing is wrong`],0,`One action per step, so each can be ticked off.`,`Count the verbs.`,[``,`Paragraphs are harder to follow under pressure.`,`The valve number is there: valve 3.`,`It starts with a verb, but it carries three actions.`]),
O(`Put the toast procedure in order.`,[`Take a slice of bread out of the bag`,`Put it in the toaster slot`,`Push the lever down`,`Wait until it pops up`,`Take the toast out carefully`],`Each step depends on the one before it.`),
TW(`Guided: rewrite "sort out the kettle" as one clear step.`,{frame:`Fill the kettle ...`,min:5,need:[K(['fill','switch on','turn on','press','pour'],'Start with an action verb, like Fill.'),K(['kettle'],'Mention the kettle.'),K(['litre','cup','line','ml','full','max','mark','level'],'Give an exact amount or mark, like the 1 litre line.')],ban:[K(['sort','stuff','thing','some','bit'],'Vague word. Give the exact amount.')],ans:'"Fill the kettle to the 1 litre line."'}),
TW(`Now you: write one step for boiling an egg. The egg goes into boiling water for exactly 6 minutes.`,{min:7,need:[K(['lower','put','place','add','drop','set'],'Start with an action verb, like Lower.'),K(['egg'],'Mention the egg.'),K(['6','six'],'Give the exact time: 6.'),K(['minute','min'],'Give the unit: minutes.')],ban:[K(['some','stuff','thing','a bit','about','roughly','ish','a while'],'Vague word. Give the exact time.')],ans:'"Lower the egg into the boiling water and set a timer for 6 minutes."'}),
R(`Recap: writing steps`,[`Number the steps and start each with a verb`,`One action per step`,`Exact amounts and a clear finish point`],`In the real control room: operating procedures are written this way so every shift gets the same result.`)];
L['cm-3-2']=[
T(`The answer to a different question`,`Handover: "Pump 2B is vibrating, keep an eye on it." The listener nodded, then asked about pump 2A. Nothing was wrong with the message. It was never heard, and the vibration was missed for six hours.`,null,`Most missed messages are lost at the listener, not the speaker.`),
T(`FINISH, SUM UP, CHECK`,`Let them **finish**. Sum up the key point in **one sentence** starting "So you...". Then **check**: "Is that right?" Only then reply.`,null,`Rule: prove you heard it before you answer it.`),
W(`Worked example: active listening`,`Friend: I am stressed because I have three tests this week.
You: So you have three tests this week and that is stressing you out.
Friend: Yes, and the first is tomorrow.
You: Is that the one you feel least ready for?`,[[1,'The friend gives the key point: three tests, stress.'],[2,'A one-sentence summary that uses the friend\'s own facts. It does not add advice.'],[3,'The summary was right, and the friend adds a new fact. Summarising invites more.'],[4,'Only now a reply, and it is a question that follows what they said.']]),
C(`Your friend says: "The bus was late and I missed the start of the test." Which reply shows listening?`,`"So the late bus made you miss the start of the test. Is that right?"`,`"Buses are always late. You should leave earlier."`,'a',`The first sums up and checks. The second skips the message and goes straight to advice.`),
H(`Tap the three things this listener does that show they were not listening.`,`Operator: "Pump 2B is vibrating." You: "[[Mm.]] [[Pumps always vibrate.]] [[Anyway, who has the keys?]]"`,`A grunt, a dismissal and a change of subject. None of them uses what the operator said.`),
Q(`At handover: "Pump 2B is vibrating, keep an eye on it." Best reply?`,[`"So pump 2B is vibrating and I should watch it. Right?"`,`"OK, noted."`,`"OK, I will keep an eye on it."`,`"Which pump was that?"`],0,`It repeats the key point and checks it.`,`Which one proves you caught the pump and the action?`,[``,`"Noted" does not show you caught anything.`,`It does not say which pump. The speaker cannot tell what you heard.`,`They already said the pump. It shows you were not listening.`]),
Q(`When should you sum up?`,[`After they finish speaking`,`Halfway through, so they know you are listening`,`Never, if you understood`,`After you have given your own reply`],0,`Interrupting breaks their train of thought.`,`What happens if you jump in early?`,[``,`Jumping in halfway can cut off the key part.`,`You cannot know you understood until you say it back.`,`Then the summary comes too late to catch an error.`]),
O(`Put a good listening reply in order.`,[`Let them finish`,`Sum up the key point`,`Check you got it right`,`Give your own reply`],`Summary and check come before your reply.`),
TW(`Guided: sum this up. "The bus was late, so I missed the start of the test, and now I have to resit it on Friday."`,{frame:`So you ...`,min:8,need:[K(['so you','youre saying','you are saying','sounds like'],'Start with "So you..." to show you are summing up.'),K(['bus','late'],'Include why: the late bus.'),K(['resit','friday'],'Include the outcome: the resit on Friday.')],ban:[K(['whatever','just revise','dont worry','same here','i had'],'This is the summary, not your own story or advice.')],ans:'"So you missed the start of the test because of the late bus, and now you resit it on Friday."'}),
TW(`Now you: sum up this handover. "Tavg is steady at 307, but the boron sample is overdue, so chase chemistry."`,{min:10,need:[K(['so','youre saying','you are saying'],'Open with a summary, like "So..."'),K(['307','three zero seven'],'Include the Tavg figure: 307.'),K(['boron'],'The overdue item is the boron sample.'),K(['chemistry','chase'],'Say what you will do: chase chemistry.'),K(['right','correct','is that'],'Check it: "Is that right?"')],ban:[GOTIT],ans:'"So Tavg is steady at 307, and I need to chase chemistry for the overdue boron sample. Is that right?"'}),
R(`Recap: active listening`,[`Let them finish before you speak`,`Sum up in one sentence: "So you..."`,`Check it, then reply`],`In the real control room: you repeat back every handover and every order before acting on it.`)];
L['cm-3-3']=[
T(`One digit, two plants`,`A radio call said "one six one three". The listener heard "one six three zero" and set 1630 instead of 1613. On a bad line, similar numbers sound the same. Operators say digits so each one stands alone.`,null,`A misheard number is a wrong action.`),
T(`DIGIT BY DIGIT`,`Say each digit alone: 452 is "Four Five Two". 9 is **Niner**. 0 is **Zero**, never "oh". A decimal point is "decimal": 3.5 is "Three decimal Five".`,null,`Rule: never "nine hundred" or "sixteen thirty".`),
W(`Worked example: a radio call`,`CRS: Set boron to one two zero zero ppm.
RO: Setting boron to one two zero zero ppm.
CRS: Valve four five two. Open.
RO: Valve four five two. Opening.
CRS: Temperature is three decimal five degrees above target.`,[[1,'1200 is said digit by digit. Not "twelve hundred".'],[2,'The RO repeats the number back the same way.'],[3,'452 is "four five two", not "four hundred and fifty-two".'],[4,'Repeat-back again. Each digit is checked.'],[5,'3.5 is "three decimal five".']]),
C(`Which is the right way to say 905 on the radio?`,`"Nine oh five"`,`"Niner Zero Five"`,'b',`Niner cannot be confused with five. "Oh" is a letter, not a digit.`),
H(`Tap the two radio mistakes in this call.`,`"Set valve [[four hundred and fifty-two]] to [[nine oh five]]."`,`Read digit by digit: Four Five Two, and Niner Zero Five.`),
Q(`How is **905** said on the radio?`,[`Niner Zero Five`,`Nine hundred and five`,`Nine oh five`,`Ninety-five`],0,`Digit by digit, with Niner and Zero.`,`Does each digit stand alone?`,[``,`This merges the digits into one number. A hard-to-hear digit disappears.`,`"Oh" is a letter, not the digit zero.`,`This drops a digit entirely.`]),
Q(`Why "Niner" and not "nine"?`,[`"Nine" can sound like "five" or the German "nein" on a bad line`,`It is shorter to say`,`It is older`,`"Nine" is rude in some languages`],0,`Every word has to be impossible to mishear.`,`What is the radio trying to avoid?`,[``,`It is actually longer, with an extra syllable.`,`Age is not the reason. Clarity is.`,`The reason is mishearing, not manners.`]),
TP(`Say **452** the operator way.`,'452',`Digit by digit: Four Five Two.`),
TP(`Say **1609**.`,'1609',`One Six Zero Niner. Zero, never "oh", and Niner, not "nine".`),
TP(`Say **3.5** the operator way.`,'3.5',`Three decimal Five.`),
TP(`Read this number: **07009**.`,'07009',`Zero Seven Zero Zero Niner. Every digit stands alone.`),
R(`Recap: numbers on the radio`,[`Digit by digit: 452 is Four Five Two`,`9 is Niner and 0 is Zero`,`3.5 is Three decimal Five`],`In the real control room: valve numbers and readings are always said this way.`)];
L['cm-3-4']=[
T(`The quiz host who guessed`,`A contestant mumbled "watt" and the host said "Yep, next!" It turned out the contestant said "what". The host marked a wrong answer correct because they never repeated it back. A host runs the same loop as an operator.`,null,`Three-way communication works at a quiz, too.`),
T(`READ, PAUSE, REPEAT, RULE`,`**Read** the question clearly. **Pause** for the answer. **Repeat back** what you heard: "You said neutron." Then **rule**: correct, or give the right answer. If you did not hear it, say "Say again".`,null,`Rule: repeat back before you mark.`),
W(`Worked example: one round`,`Host: What particle has a negative charge?
Contestant: Electron.
Host: You said electron. That is correct.
Host: What is the unit of power?
Contestant: Mm... watt?
Host: Say again?
Contestant: Watt.
Host: You said watt. That is correct.`,[[1,'A clear question, then a pause.'],[2,'The contestant answers.'],[3,'Repeat back, then rule. Both parts are needed.'],[4,'Next question.'],[5,'The answer is mumbled.'],[6,'"Say again" asks for it once more. Never guess.'],[7,'Now it is clear.'],[8,'Repeat back, then rule.']]),
C(`The contestant says "proton" to "What particle has no charge?" Which host reply is better?`,`"Nope. Neutron."`,`"You said proton. That is not right: the answer is neutron."`,'b',`The second repeats the answer back first, so the contestant knows exactly what was marked.`),
H(`Tap the three host habits that cause mistakes.`,`Contestant: "...watt?" Host: "[[Yep.]] [[Next!]] [[Hmm, maybe.]]"`,`Marking without repeating back, rushing on, and hedging. Repeat back, then rule clearly.`),
Q(`A contestant mumbles an answer. Best move?`,[`"Say again?", then repeat back what you hear`,`Guess what they meant`,`Mark it wrong`,`Move on to the next question`],0,`"Say again" is the standard radio phrase for "please repeat".`,`What do operators do when they did not hear a call?`,[``,`Guessing is how wrong answers get marked right.`,`That penalises a clear answer you simply missed.`,`The contestant never gets a ruling.`]),
Q(`Which radio phrase asks someone to repeat?`,[`Say again`,`Over and out`,`Roger that`,`Affirmative`],0,`Say again. Never "repeat", which can mean something else on military radio.`,`Which one is a request?`,[``,`That ends the call. It does not ask for anything.`,`That means "I received it".`,`That means "yes".`]),
O(`Put each quiz round in order.`,[`Read the question clearly`,`Pause for the answer`,`Repeat back their answer`,`Say correct, or give the right answer`],`Repeat back before you rule.`),
TW(`Guided: the contestant says "electron" to "What particle has a negative charge?" Type what the host says.`,{frame:`You said ...`,min:6,need:[K(['you said'],'Start by repeating back: "You said..."'),K(['electron'],'Repeat their answer: electron.'),K(['correct','right'],'Rule on it: correct.')],ban:[K(['yep','yeah','next','nice','cool','ok','okay'],'Too casual. Repeat back and rule.')],ans:'"You said electron. That is correct."'}),
TW(`Now you: the contestant says "proton" to "What particle has no charge?" Type what the host says.`,{min:8,need:[K(['you said'],'Start by repeating back: "You said..."'),K(['proton'],'Repeat their answer: proton.'),K(['not','incorrect','wrong','isnt'],'Say it is not correct.'),K(['neutron'],'Give the right answer: neutron.')],ban:[GOTIT],ans:'"You said proton. That is not right: the answer is neutron."'}),
R(`Recap: hosting like an operator`,[`Read, pause, repeat back, then rule`,`If you did not hear it, say "Say again"`,`Never mark a guess`],`In the real control room: repeat-back is how three-way communication catches errors.`)];

/* ---------------- Comms, week 4 ---------------- */
L['cm-4-0']=[
T(`The alarm procedure nobody could follow`,`The HIGH ALARM sheet said "Deal with the temperature and rods and log it somewhere". Two operators did two different things in the first minute. In an alarm there is no time to work out what a step means.`,null,`Alarm procedures are read under stress, so they must be unmistakable.`),
T(`URGENT FIRST, VERB FIRST`,`Number the steps. Start each with a verb: **Check**, **Insert**, **Confirm**, **Record**. One action per step, the **most urgent** action first, and a clear finish point.`,null,`Rule: someone panicking should still know what to do next.`),
W(`Worked example: HIGH ALARM`,`1. Check the temperature reading on the display.
2. Insert control rods until temperature falls below 320 degrees.
3. Confirm the temperature is falling.
4. Record the alarm and the time in the log.`,[[1,'Verb first. It confirms the alarm is real before acting.'],[2,'The urgent action, with a finish point: below 320 degrees.'],[3,'A check that the action worked.'],[4,'The log goes last. It matters, but it is not urgent.']]),
C(`Which is better as step 2 of a HIGH ALARM?`,`"Log the alarm, then insert rods, then check the temperature."`,`"Insert control rods until temperature falls below 320 degrees."`,'b',`The first puts the log first and bundles three actions. The second is urgent, single and has a finish point.`),
H(`Tap the three weak points in this procedure.`,`"1. [[Probably check]] the temperature. 2. [[Insert rods and then maybe log it]]. 3. [[Do something]] about the pressure."`,`Hedges (probably, maybe), two actions in a step and a non-action (do something). Each step needs a verb, one action and a finish point.`),
Q(`Which is a properly written step?`,[`"Insert control rods until temperature falls below 320 degrees."`,`"Rods in, as needed."`,`"Insert rods and confirm the temperature and log it."`,`"The rods should be inserted."`],0,`A verb, one action, and a clear finish point.`,`Which one has all three?`,[``,`No verb at the start and "as needed" is not a finish point.`,`Three actions in one step.`,`It describes, rather than instructs, and has no finish point.`]),
Q(`Why is the log step last?`,[`It matters, but nothing is harmed if it waits for a minute`,`It is the least important thing in the plant`,`Procedures always end with writing`,`Operators do not like paperwork`],0,`Urgent safety actions go first.`,`What happens if the temperature keeps rising?`,[``,`It is important, just not urgent.`,`Order depends on urgency, not on a habit.`,`Preference has nothing to do with it.`]),
O(`Put the HIGH ALARM procedure in order.`,[`Check the temperature reading`,`Insert control rods`,`Confirm the temperature is falling`,`Record the alarm in the log`],`Check, act, confirm, record.`),
TW(`Guided: write the last step of the HIGH ALARM procedure. It tells the operator to log the alarm.`,{frame:`Record ...`,min:6,need:[K(['record','log','write','note','enter'],'Start with a verb, like Record.'),K(['alarm'],'Say what to log: the alarm.'),K(['time','date'],'Say what else to log: the time.')],ban:[K(['maybe','probably','somewhere','stuff','something'],'Vague. Say exactly what and where.')],ans:'"Record the alarm and the time in the shift log."'}),
TW(`Now you: write step 1 of a **LOW temperature** alarm procedure.`,{min:6,need:[K(['check','confirm','verify','read'],'Start with a verb: Check or Confirm.'),K(['temperature','temp'],'Say what to check: the temperature.'),K(['display','gauge','indicator','panel','screen','dial','chart','trend','reading'],'Say where to look: the display or reading.')],ban:[K(['maybe','probably','some','stuff','something','try','somewhere'],'Vague. A step needs an exact action.'),K(['and then','and also'],'One action per step. Split it.')],ans:'"Check the temperature reading on the display."'}),
R(`Recap: procedure steps`,[`Number the steps and start each with a verb`,`One action per step, most urgent first`,`Give a finish point you can measure`],`In the real control room: alarm responses are laid out this way so every operator acts the same.`)];
L['cm-4-1']=[
T(`The open item that vanished`,`A night shift knew the boron sample was due. It was never said at handover, so the day shift assumed it was done. Six hours late, the reactor was running on stale data. The facts existed, but they were not passed on.`,null,`What is still open is the part that gets lost.`),
T(`HAPPENED, OPEN, WATCH`,`A handover covers three things: what **happened**, what is still **open**, what to **watch**. Then the incoming operator **repeats back** the key point.`,null,`Rule: nothing open is left unsaid.`),
W(`Worked example: a handover`,`Outgoing: Quiet shift. Pump 2B was swapped to 2A at 03:00.
Outgoing: The boron sample is still due.
Outgoing: Watch pump 2B for vibration.
Incoming: So 2A is running, boron is still due, and I watch 2B vibration. Is that right?
Outgoing: Correct.`,[[1,'HAPPENED: short and in order, with the time.'],[2,'OPEN: what is not finished yet.'],[3,'WATCH: what could go wrong next.'],[4,'The incoming operator repeats all three back.'],[5,'Confirmed. The handover is complete.']]),
C(`Which is the better "still open" line?`,`"A few things still need doing."`,`"The boron sample is still due before 06:00."`,'b',`The second names the item and the deadline. The first gives the next shift nothing to act on.`),
H(`Tap the three vague parts of this handover.`,`"[[Basically]] it was fine. The sample is [[sort of]] due. Watch the pump [[or whatever]]."`,`Filler, "sort of" and "or whatever" hide which sample, how due and which pump.`),
Q(`Which line is the "still open" part?`,[`"The boron sample is still due."`,`"It was a quiet shift."`,`"Watch pump 2B for vibration."`,`"Pump 2B was swapped to 2A at 03:00."`],0,`Open means not finished yet.`,`Which one is an unfinished job?`,[``,`That is what happened.`,`That is what to watch, not an unfinished job.`,`That already happened.`]),
Q(`What should the incoming operator do after the handover?`,[`Repeat back the key points`,`Say "cool" and start work`,`Ask for the full history of the week`,`Wait until something goes wrong`],0,`Repeating back proves the handover landed.`,`How can the outgoing operator know it was heard?`,[``,`There is no proof anything was heard.`,`That buries the key points in noise.`,`That is reactive, not preventive.`]),
O(`Put a handover in order.`,[`What happened on the shift`,`What is still open`,`What to watch`,`Incoming operator repeats back the key points`],`Happened, open, watch, repeat back.`),
TW(`Guided: write a handover from these facts. Pump 2A started at 02:00. Boron sample due by 06:00. Tavg drifting up slowly.`,{frame:`Pump 2A ...`,min:15,need:[K(['pump 2a','2a','two alfa'],'Say what happened: pump 2A started.'),K(['02','two am','0200','2 am'],'Give the time: 02:00.'),K(['boron'],'Say what is open: the boron sample.'),K(['tavg','temperature','drift'],'Say what to watch: Tavg drifting up.')],ban:[K(['basically','kind of','sort of','whatever','stuff','um'],'Take out the filler.')],ans:'"Pump 2A started at 02:00. The boron sample is still due by 06:00. Watch Tavg: it is drifting up slowly."'}),
TW(`Now you: the handover says "The chemistry sample for boron is overdue, chase it before 06:00." Type your repeat-back.`,{min:8,need:[K(['boron'],'Repeat the item: boron.'),K(['chemistry','sample'],'Repeat what it is: the chemistry sample.'),K(['overdue','chase','06','six'],'Repeat the action: chase it, or the 06:00 deadline.')],ban:[GOTIT],ans:'"The boron sample is overdue and I chase chemistry before 06:00."'}),
R(`Recap: handover`,[`Happened, open, watch, in that order`,`Name the item and the deadline`,`Incoming operator repeats it back`],`In the real control room: shift handover is where open items are most often lost.`)];
L['cm-4-2']=[
T(`The valve that was not the valve`,`The order was "close valve eight". The operator heard "valve three" and closed it. No-one repeated the number, so the mistake lived for four minutes. One repeat-back would have caught it.`,null,`Every order is a chance for a one-digit error.`),
T(`ORDER, REPEAT, CORRECT`,`Every order gets the three-way treatment: the **CRS** gives it, you **repeat it exactly**, the CRS says **"Correct"**. Then act. When it is done, **report back**.`,null,`Rule: repeat the words, the numbers and the unit.`),
W(`Worked example: a drill order`,`CRS: Insert control rods.
RO: Inserting control rods.
CRS: Correct.
RO: Rods inserted. Temperature three one two degrees.
CRS: Understood.`,[[1,'A short, exact order.'],[2,'The repeat-back: same action, same words.'],[3,'"Correct" is the signal to act.'],[4,'Report back after acting, with the digits as words.'],[5,'The CRS acknowledges. The loop is closed.']]),
C(`The CRS says "Trip the reactor." Which is the better reply?`,`"Tripping the reactor."`,`"On it."`,'a',`Repeating the action lets the CRS catch a misheard order. "On it" does not.`),
H(`Tap the three problems with this reply to "Reduce turbine load to 600 megawatts."`,`"[[OK]], reducing turbine load to [[six hundred]] [[sir]]."`,`"OK" is not part of the repeat-back, "six hundred" changes the digits, and "sir" is not part of the order. Say: "Reduce turbine load to six zero zero megawatts."`),
Q(`CRS: "Close valve eight." You said "Close valve three". The CRS says "Wrong, valve eight." What now?`,[`Repeat back "Close valve eight" and wait for "Correct"`,`Close valve three anyway`,`Close both valves to be safe`,`Say "OK" and close valve eight`],0,`A correction gets its own repeat-back.`,`What does every order need before you act?`,[``,`That is the wrong valve.`,`Closing an unordered valve could cause a second fault.`,`"OK" is not a repeat-back, so the CRS cannot check you heard.`]),
Q(`Why report back after you act?`,[`So the CRS knows the order is complete`,`So the log looks neat`,`So the CRS can give the next order sooner`,`To prove you can speak quickly`],0,`The CRS cannot assume the action happened.`,`What does the CRS know without a report?`,[``,`The log is not the reason. The plant state is.`,`Speed is a side effect, not the reason.`,`Report back is not a speed test.`]),
O(`Put the drill exchange in order.`,[`CRS: "Insert control rods."`,`RO: "Inserting control rods."`,`CRS: "Correct."`,`RO inserts the rods and reports "Rods inserted."`],`Order, repeat-back, correct, act, report.`),
TW(`Guided: CRS says "Reduce turbine load to 600 megawatts." Type your repeat-back.`,{frame:`Reduce turbine load ...`,min:6,need:[K(['reduc'],'Say the action: reduce.'),K(['turbine'],'Say what: turbine load.'),K(['600','six zero zero','six hundred'],'Repeat the number exactly: 600.'),K(['megawatt','mw'],'Include the unit: megawatts.')],ban:[GOTIT],ans:'"Reduce turbine load to six zero zero megawatts."'}),
TW(`Now you: you have inserted rods and the temperature is 312 degrees. Type your report back.`,{min:6,need:[K(['rods'],'Say what you did: rods inserted.'),K(['inserted','insertion'],'Say it is done: inserted.'),K(['312','three one two'],'Include the reading: 312.'),K(['degree'],'Include the unit: degrees.')],ban:[GOTIT],ans:'"Rods inserted. Temperature three one two degrees."'}),
R(`Recap: drill orders`,[`Repeat every order, exactly`,`Wait for "Correct" before you act`,`Report back when it is done`],`In the real control room: this is the loop every operator runs in every drill and every shift.`)];
L['cm-4-3']=[
T(`The demo that ran out of time`,`A student spent two minutes explaining loops, then ran out of time before showing the program actually working. The examiners saw code and no result. A demo is judged on what the listener understands in two minutes.`,null,`Plan what goes in and what stays out.`),
T(`WHAT, HOW, NEXT`,`Three parts. **What** it does, in one sentence. **How** it works: show it running. **Next**: one concrete thing you would add, and why. Rehearse against a timer, end on a clear line, then invite one question.`,null,`Rule: finish on time with a clear ending, not everything.`),
W(`Worked example: a two-minute demo`,`Presenter: This program monitors reactor temperature and warns the operator when it is too high.
Presenter: Watch: I enter 305, it says Normal. I enter 335, it says ALARM.
Presenter: Next I would add a graph of the temperature, so trends are easy to spot.
Presenter: Any questions?`,[[1,'WHAT: one sentence, says what it does for whom.'],[2,'HOW: shown running, with real numbers.'],[3,'NEXT: one concrete feature and the reason for it.'],[4,'Invite one question and stop.']]),
C(`Which is the better opening line?`,`"This is a program I made."`,`"This program monitors reactor temperature and warns the operator when it overheats."`,'b',`The second says what it does and for whom. The first tells the audience nothing.`),
H(`Tap the three problems in this opening.`,`"[[So yeah]], [[um]], here is [[some code]]. [[Sorry]], I did not have much time."`,`Filler (so yeah, um), vague (some code) and an apology all waste your first ten seconds.`),
Q(`Best opening line for a demo?`,[`"This program simulates a reactor and warns the operator when it overheats."`,`"Python is a programming language that is very popular."`,`"This is my project. I will go through the code line by line."`,`"I made a program, and it does a lot of things."`],0,`Start with what it does, in one sentence.`,`Which one says what it does?`,[``,`That is about Python, not your program.`,`That tells the audience how, not what or why.`,`Vague. Name one thing it does.`]),
Q(`You are at 1:50 and still explaining loops. Best move?`,[`Skip to your closing line`,`Speed up and cram everything in`,`Start again`,`Stop without a conclusion`],0,`Finishing on time with a clear ending beats covering everything.`,`What does the audience remember?`,[``,`Speeding up loses the audience.`,`There is no time to start again.`,`A talk with no ending leaves nothing to take away.`]),
O(`Put your demo in order.`,[`What the program does`,`How it works: show it running`,`What you would add next`,`Invite one question`],`What, how, next, question.`),
TW(`Guided: write your opening line. What does your reactor monitor do?`,{frame:`This program ...`,min:8,need:[K(['monitor','simulat','warn','alarm','track','check','read'],'Say what it does: monitors, warns, simulates.'),K(['reactor','temperature','pressure','operator','boron'],'Say what it works on: the reactor or temperature.')],ban:[K(['um','uh','basically','so yeah','sorry','kind of','sort of','you know','some code','a program'],'Take out the filler and say what it actually does.')],ans:'"This program monitors reactor temperature and warns the operator when it overheats."'}),
TW(`Now you: write one "what I would add next" sentence for your reactor monitor.`,{frame:`Next I would add ...`,min:10,need:[K(['next i','i would add','id add','would add','id like to add','i will add','i could add'],'Start with "Next I would add..."'),K(['graph','chart','log','alert','alarm','sound','save','file','email','warning','display','sensor','history','trend','pressure','boron'],'Name one concrete feature, like a graph or a log.'),K(['because','so','which','to show','to help'],'Say why: what does it help with?')],ban:[K(['more stuff','more features','make it better','improve it','improve things','something','anything'],'Too vague. Name one feature and why.')],ans:'"Next I would add a graph of the temperature, so trends are easy to spot."'}),
R(`Recap: the two-minute demo`,[`What it does, how it works, what comes next`,`Show it running, with real numbers`,`End on a clear line and invite one question`],`In the real control room: you brief a colleague or an interviewer in the same shape.`)];
L['cm-4-4']=[
T(`The question you did not hear`,`After a good demo someone asked "what happens if it gets really hot?" The presenter said "I did already say" and lost the room. A question is a chance to show you understand your own work.`,null,`Interviewers judge how you handle questions as much as what you built.`),
T(`REPHRASE, ANSWER, CHECK`,`When a question comes: **rephrase** it, give a **short answer**, then **check** they are happy. If you do not know, say so plainly and say **how you would find out**.`,null,`Rule: never bluff, never brush it off.`),
W(`Worked example: taking a question`,`Listener: What happens if it gets really hot?
You: Good question: what happens when the temperature goes very high.
You: The program shows ALARM and tells the operator to insert rods.
You: Does that answer it?
Listener: Yes, thanks.`,[[1,'The question, as the listener asked it.'],[2,'Rephrase. It proves you heard and gives you a moment to think.'],[3,'A short answer: one sentence.'],[4,'Check they are happy before moving on.'],[5,'Confirmed. Move on.']]),
C(`You do not know the answer. Which is better?`,`"I am not sure. I would find out by testing it, and I can tell you after."`,`"It probably does something like that, I think."`,'a',`The first is honest and has a plan. The second sounds like a guess, which damages trust.`),
H(`Tap the three things wrong with this answer to "Why did you use a while loop?"`,`"[[Dunno.]] [[It just worked.]] [[Next question?]]"`,`No answer, no reason and no check. Say: Why a while loop? Because it keeps asking until the user types stop.`),
Q(`Someone asks "Why did you use a while loop?" Best start?`,[`"Why a while loop? Because it keeps asking for readings until I type stop."`,`"Uh, dunno."`,`"I already said."`,`"That is not important."`],0,`Rephrasing shows you heard it and gives you a second to think.`,`Which one starts by showing you heard the question?`,[``,`It gives them nothing.`,`It makes them feel silly for asking.`,`It dismisses the question.`]),
Q(`Why is this project worth mentioning in a work experience interview?`,[`It shows you can build something and explain it clearly`,`It is long`,`It uses Python`,`Interviewers like reactors`],0,`Doing and explaining: exactly what operators do.`,`What is the interviewer looking for?`,[``,`Length is not skill.`,`The language matters less than what you did with it.`,`That is not the reason.`]),
O(`Put answering a question in order.`,[`Rephrase the question`,`Give a short answer`,`Check they are happy with it`],`Rephrase, answer, check.`),
TW(`Guided: rephrase this question to show you heard it. "Why did you use a while loop?"`,{frame:`Why did I use a while loop? ...`,min:8,need:[K(['while'],'Repeat the key part: the while loop.'),K(['why','reason','you asked','want to know','question'],'Show it is their question: "Why did I use..."'),K(['because','so that','so it','it keeps','it lets'],'Answer it briefly: "Because..."')],ban:[K(['dunno','idk','not important','already said'],'Do not brush it off.')],ans:'"Why did I use a while loop? Because it keeps asking until I type stop."'}),
TW(`Now you: someone asks "What happens if a sensor fails?" and you do not know. Write your reply.`,{min:12,need:[K(['not sure','dont know','do not know','no idea','not certain'],'Say honestly that you are not sure.'),K(['find out','test','check','try','look into','look it up','ask','run it'],'Say how you would find out.'),K(['sensor'],'Mention the sensor: show you heard it.')],ban:[K(['silly','obviously','dunno','whatever','just','guess'],'Do not brush it off or bluff.')],ans:'"I am not sure what happens if a sensor fails. I would find out by testing it with a bad reading, and I can tell you after."'}),
R(`Recap: taking questions`,[`Rephrase it, answer briefly, check`,`If you do not know, say so and say how you would find out`,`Never bluff or brush it off`],`In the real control room: you say "I do not know, I will check" rather than guess.`)];

/* ===================================================================================
   PLAYER
   =================================================================================== */
var P=null;
var PRAISE=['Correct!','Nice!','Spot on!','Exactly!','You got it!','Nailed it!'];
var TAG={fix:'Fix the bug',fill:'Fill the gaps',write:'Write it'};
function st(){var S=A.S();if(!S.les||typeof S.les!=='object')S.les={};return S.les}
function cards(s){return L[s.id]||null}
function lessonDone(s){var r=st()[s.id];return !!(r&&r.done)}
function save(){try{A.save()}catch(_){}}

function open(s){var cs=cards(s);if(!cs||P)return;var replay=lessonDone(s);
 P={s:s,cards:cs.slice(),i:0,xp:0,combo:0,best:0,asked:0,right:0,redo:[],second:false,replay:replay,st:null,onMain:null,onEng:null};
 if(cs.some(function(c){return c.t==='P'}))eStart();
 var ov=document.createElement('div');ov.className='lp';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Lesson: '+s.t);
 ov.innerHTML='<div class="lp-top"><button type="button" class="lp-x" aria-label="Quit lesson">✕</button><span class="lp-step"></span><div class="lp-bar"><i></i></div><span class="lp-combo" aria-live="polite"></span><span class="lp-xp"></span></div>'+
  '<div class="lp-scroll"><div class="lp-body"></div></div>'+
  '<div class="lp-foot"><div class="lp-fbw"><div class="lp-fb" aria-live="polite"></div><div class="lp-btns"><button type="button" class="lp-hint" hidden>Hint</button><button type="button" class="lp-skip" hidden>Skip</button><button type="button" class="lp-main">Continue</button></div></div></div>';
 document.body.appendChild(ov);document.body.style.overflow='hidden';P.ov=ov;
 var armed=0,xb=ov.querySelector('.lp-x');xb.onclick=function(){if(P.finished||armed){close(false);return}armed=1;xb.textContent='Quit?';xb.classList.add('armed');setTimeout(function(){armed=0;if(P){xb.textContent='✕';xb.classList.remove('armed')}},2600)};
 ov.querySelector('.lp-main').onclick=function(){if(P&&P.onMain)P.onMain()};
 requestAnimationFrame(function(){ov.classList.add('on')});
 ov.setAttribute('tabindex','-1');try{if(document.activeElement)document.activeElement.blur();ov.focus({preventScroll:true})}catch(_){}
 show();sfx('go')}
function close(fin){if(!P)return;var s=P.s,ov=P.ov;P=null;ov.remove();document.body.style.overflow='';try{A.openS(s.id)}catch(_){}
 if(fin)setTimeout(function(){var el=$('cmpBox');if(el)el.scrollIntoView({block:'center',behavior:'smooth'})},120)}
function q(sel){return P.ov.querySelector(sel)}
function foot(state,head,body){q('.lp-foot').className='lp-foot'+(state?' '+state:'');q('.lp-fb').innerHTML=(head?'<b class="h">'+head+'</b>':'')+(body?'<div>'+body+'</div>':'')}
function mainBtn(label,fn,dis){var b=q('.lp-main');b.textContent=label;b.disabled=!!dis;P.onMain=dis?null:fn}
function hintBtn(label,fn){var b=q('.lp-hint');b.hidden=!fn;if(fn){b.textContent=label;b.onclick=fn}}
function skipBtn(label,fn){var b=q('.lp-skip');b.hidden=!fn;if(fn){b.textContent=label;b.onclick=fn}}
function award(n){if(n<=0||P.replay)return;P.xp+=n;try{A.addXP(n)}catch(_){}q('.lp-xp').textContent='+'+P.xp+' XP'}
function comboUI(){var c=q('.lp-combo');c.textContent=P.combo>=2?'\u00d7'+P.combo+' COMBO':'';c.classList.toggle('hot',P.combo>=3)}
function gotRight(c){var first=!P.st.tries&&!P.st.hint&&!P.st.rev;if(!c.bonus){if(!P.second)P.asked++;if(first&&!P.second)P.right++}
 if(first){P.combo++;if(P.combo>P.best)P.best=P.combo;award(c.t==='P'?(c.bonus?10:6):3);if(P.combo>0&&P.combo%3===0){award(3);toastIn('\u00d7'+P.combo+' COMBO +3 XP')}}
 else{if(P.second)award(1);P.combo=0}
 comboUI();sfx(first?(P.combo%3===0?'combo':'ok'):'ok',P.combo)}
function gotWrong(c){P.combo=0;comboUI();sfx('bad');if(!P.second&&!c.bonus&&(c.t==='Q'||c.t==='O'||c.t==='Y'||c.t==='N'||c.t==='C'||c.t==='H')&&P.redo.indexOf(c)<0)P.redo.push(c)}
function revealed(c){if(!c.bonus&&!P.second)P.asked++;P.combo=0;comboUI()}
function toastIn(t){var d=document.createElement('div');d.className='lp-pop';d.textContent=t;P.ov.appendChild(d);setTimeout(function(){d.remove()},1600)}
function next(){P.i++;if(P.i>=P.cards.length){if(!P.second&&P.redo.length){P.second=true;P.cards=P.cards.concat(P.redo.map(function(c){var x={};for(var k in c)x[k]=c[k];x._again=1;return x}));show();return}finish()}else show()}
function kicker(c){if(c._again)return 'Second chance';if(c.t==='T')return 'Learn';if(c.t==='Q')return c.mono?'Predict':'Question';if(c.t==='O')return c.mono?'Arrange the code':'Put in order';if(c.t==='Y')return c.ph?'Say it in phonetics':'Type it';
 if(c.t==='W')return 'Worked example';if(c.t==='N')return 'Predict the output';if(c.t==='C')return 'Which is better';if(c.t==='H')return 'Spot the errors';if(c.t==='R')return 'Recap';return (c.bonus?'Bonus \u00b7 ':'')+TAG[c.k]}
function pad2(n){return n<10?'0'+n:''+n}
function show(){var c=P.cards[P.i],b=q('.lp-body');q('.lp-bar i').style.width=(Math.min(P.i,P.cards.length)/P.cards.length*100)+'%';
 q('.lp-step').textContent=pad2(Math.min(P.i+1,P.cards.length))+' / '+pad2(P.cards.length);b.className='lp-body'+(c.t==='P'||c.t==='W'?' wide':'');
 b.innerHTML='<div class="lp-kick">'+pad2(P.i+1)+' \u2014 '+esc(kicker(c))+'</div>';q('.lp-scroll').scrollTop=0;foot('','','');hintBtn();skipBtn();P.st={tries:0,hint:0,rev:0};P.onEng=null;
 ({T:rT,Q:rQ,O:rO,Y:rY,P:rP,W:rW,N:rN,C:rC,H:rH,R:rR})[c.t](c,b);
 var f=b.querySelector('input:not([disabled]),textarea');if(f&&c.t!=='P')setTimeout(function(){try{f.focus({preventScroll:true})}catch(_){}},60)}

function rT(c,b){b.insertAdjacentHTML('beforeend','<h2 class="lp-h">'+esc(c.h)+'</h2>'+(c.b?'<p class="lp-p">'+md(c.b)+'</p>':'')+(c.code?(/[=:()]/.test(c.code)&&P.s.kind==='py'?codeBox(c.code):'<div class="lp-quote">'+md(c.code)+'</div>'):'')+(c.why?'<p class="lp-why">'+md(c.why)+'</p>':''));mainBtn('Continue',next)}

function rQ(c,b){b.insertAdjacentHTML('beforeend','<p class="lp-q">'+md(c.p)+'</p>'+(c.code?(P.s.kind==='py'?codeBox(c.code):'<div class="lp-quote">'+md(c.code)+'</div>'):'')+'<div class="lp-opts"></div>');
 var box=b.querySelector('.lp-opts'),order=shuf(c.o.map(function(_,i){return i})),sel=-1,lock=false,btns={};
 order.forEach(function(k,n){var o=document.createElement('button');o.type='button';o.className='lp-opt'+(c.mono?' mono':'');o.innerHTML='<span class="k">'+(n+1)+'</span><span class="t">'+(c.mono?esc(c.o[k]).replace(/\n/g,'<br>'):md(c.o[k]))+'</span>';box.appendChild(o);btns[k]=o;
  o.onclick=function(){if(lock||o.disabled)return;sel=k;for(var j in btns)btns[j].classList.toggle('sel',+j===k);mainBtn('Check',check)}});
 mainBtn('Check',check,true);
 hintBtn('Hint',function(){if(lock)return;P.st.hint=1;var w=shuf(c.o.map(function(_,i){return i}).filter(function(i){return i!==c.a&&!btns[i].disabled}));if(w.length>1){var x=w[0];btns[x].disabled=true;btns[x].classList.add('xout');btns[x].classList.remove('sel');if(sel===x){sel=-1;mainBtn('Check',check,true)}}foot('',c.hint?'Hint':'','<div>'+(c.hint?md(c.hint):'I\'ve crossed one wrong answer out.')+'</div>');hintBtn()});
 function check(){if(sel<0||lock)return;if(sel===c.a){lock=true;btns[sel].classList.remove('sel');btns[sel].classList.add('right');gotRight(c);foot('ok',praise(),c.e?md(c.e):'');hintBtn();mainBtn('Continue',next)}
  else{P.st.tries++;gotWrong(c);var wn=c.w&&c.w[sel]?'<div class="lp-wn">'+md(c.w[sel])+'</div>':'';btns[sel].classList.remove('sel');btns[sel].classList.add('wrong');btns[sel].disabled=true;sel=-1;
   if(P.st.tries>=2){lock=true;btns[c.a].classList.add('right');revealed(c);foot('no','Here\'s the answer',wn+(c.e?md(c.e):''));hintBtn();mainBtn('Continue',next)}
   else{foot('no','Not quite',wn+(c.hint?'Hint: '+md(c.hint):'Have another go.'));mainBtn('Check',check,true)}}}}
function praise(){return P.combo>=3?['On fire!','Unstoppable!','Combo!'][P.combo%3]:PRAISE[Math.floor(Math.random()*PRAISE.length)]}

function rO(c,b){b.insertAdjacentHTML('beforeend','<p class="lp-q">'+md(c.p)+'</p><p class="lp-small">Use the arrows to put them in order, first at the top.</p><ol class="lp-ord'+(c.mono?' mono':'')+'"></ol>');
 var ul=b.querySelector('.lp-ord'),ord=c.items.map(function(_,i){return i}),lock=false;do{ord=shuf(ord)}while(ord.length>1&&ord.every(function(v,i){return v===i}));
 function draw(){ul.innerHTML='';ord.forEach(function(k,i){var li=document.createElement('li');li.innerHTML='<span class="t">'+(c.mono?'<code>'+hl(c.items[k])+'</code>':md(c.items[k]))+'</span><span class="mv"><button type="button" aria-label="Move up">▲</button><button type="button" aria-label="Move down">▼</button></span>';
  var bs=li.querySelectorAll('button');bs[0].disabled=lock||i===0;bs[1].disabled=lock||i===ord.length-1;
  bs[0].onclick=function(){var t=ord[i-1];ord[i-1]=ord[i];ord[i]=t;draw();ul.children[i-1].querySelector('button').focus()};bs[1].onclick=function(){var t=ord[i+1];ord[i+1]=ord[i];ord[i]=t;draw();ul.children[i+1].querySelectorAll('button')[1].focus()};ul.appendChild(li)})}
 function mark(){[].forEach.call(ul.children,function(li,i){li.classList.toggle('ok',ord[i]===i)})}
 draw();mainBtn('Check',check);
 hintBtn('Hint',function(){if(lock)return;P.st.hint=1;var k=0;while(ord[k]===k)k++;if(k>=ord.length)return;var p=ord.indexOf(k);ord.splice(p,1);ord.splice(k,0,k);draw();mark();foot('','Hint','One more is now in the right place (green).')});
 function check(){var ok=ord.every(function(v,i){return v===i});if(ok){lock=true;draw();mark();gotRight(c);foot('ok',praise(),c.e?md(c.e):'');hintBtn();mainBtn('Continue',next);return}
  P.st.tries++;if(P.st.tries===1)gotWrong(c);mark();var n=ord.filter(function(v,i){return v===i}).length;
  if(P.st.tries>=3){lock=true;ord=c.items.map(function(_,i){return i});draw();mark();revealed(c);foot('no','Here\'s the right order',c.e?md(c.e):'');hintBtn();mainBtn('Continue',next)}
  else foot('no','Not yet',n+' of '+ord.length+' are in the right place (shown in green).')}}

function rY(c,b){var long=!c.ph&&((c.min||0)>=8||(c.frame&&c.frame.length>40));
 b.insertAdjacentHTML('beforeend','<p class="lp-q">'+md(c.p)+'</p>'+(long?'<textarea class="lp-in" rows="3" autocomplete="off" spellcheck="true" placeholder="'+esc(c.frame||'Type your answer')+'"></textarea>':'<input class="lp-in" type="text" autocomplete="off" autocapitalize="'+(c.ph?'words':'sentences')+'" spellcheck="false" placeholder="'+esc(c.ph?'e.g. Kilo X-ray Seven':(c.frame||'Type your answer'))+'">')+(c.ph?'<p class="lp-small">Case and commas don\'t matter.</p>':''));
 var inp=b.querySelector('.lp-in'),lock=false;
 inp.addEventListener('input',function(){mainBtn('Check',check,!inp.value.trim());if(!q('.lp-foot').classList.contains('ok'))foot('','','')});
 inp.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&inp.value.trim()&&!lock){e.preventDefault();e.stopPropagation();check()}});
 mainBtn('Check',check,true);
 var model=c.ph?phSay(c.ph):c.ans;
 hintBtn('Hint',function(){if(lock)return;P.st.hint=1;foot('','Hint',c.ph?'It starts: <b>'+esc(model.split(' ')[0])+'</b> …':md(c.ans?'A good answer looks like: '+c.ans.replace(/^"(.{0,18}).*$/,'"$1…"'):'Read the question again.'));hintBtn()});
 function check(){if(lock)return;var v=inp.value.trim(),r=c.ph?phCheck(v,c.ph):{ok:!twCheck(c,v),m:twCheck(c,v)};
  if(r.ok){lock=true;inp.disabled=true;inp.classList.add('ok');gotRight(c);foot('ok',praise(),(c.ph?'<b>'+esc(model)+'</b>'+esc(r.m||''):(c.ans?'A model answer: '+md(c.ans):''))+(c.e?'<br>'+md(c.e):''));hintBtn();mainBtn('Continue',next);return}
  P.st.tries++;if(P.st.tries===1)gotWrong(c);inp.classList.add('no');setTimeout(function(){inp.classList.remove('no')},400);
  if(P.st.tries>=3){lock=true;inp.disabled=true;revealed(c);foot('no','Here\'s a good answer',(c.ph?'<b>'+esc(model)+'</b>':md(c.ans||''))+(c.e?'<br>'+md(c.e):''));hintBtn();mainBtn('Continue',next)}
  else{foot('no','Not quite',esc(r.m));mainBtn('Check',check,false)}}}

/* ----- Python challenge card ----- */
function rP(c,b){var cs=P.st;cs.fails=0;cs.hints=0;
 b.insertAdjacentHTML('beforeend','<p class="lp-q">'+md(c.p)+'</p>'+(c.out?'<div class="lp-want"><b>It should print</b><pre>'+esc(c.out)+'</pre></div>':'')+
  '<div class="lp-edw"></div><div class="lp-tools"><button type="button" class="lp-run">Run</button><span class="lp-eng"></span><span class="lp-small lp-keys">Tab indents · Ctrl+Enter checks</span></div>'+
  '<div class="lp-con" hidden aria-live="polite"></div><div class="lp-res" aria-live="polite"></div>');
 var ed=edMake(b.querySelector('.lp-edw'),c.code||'',checkIt),con=b.querySelector('.lp-con'),res=b.querySelector('.lp-res'),runB=b.querySelector('.lp-run'),run=null,busy=false,done=false;
 eNote();
 P.onEng=function(){var ready=ER&&!EFAIL;runB.disabled=!ready||busy;if(!done)mainBtn('Check',checkIt,!ready||busy);if(EFAIL&&!done)skipBtn(c.bonus?'Skip bonus':'Skip (no Python)',function(){if(!c.bonus&&!P.second)P.asked=P.asked;next()})};
 P.onEng();
 if(c.bonus)skipBtn('Skip bonus',function(){next()});
 setHint();
 function setHint(){if(done){hintBtn();return}var hs=c.hints||[];if(cs.hints<hs.length)hintBtn('Hint '+(cs.hints+1)+'/'+hs.length,function(){cs.hints++;P.st.hint=1;foot('','Hint '+cs.hints,'<pre class="lp-hintpre">'+esc(hs[cs.hints-1])+'</pre>');setHint()});
  else hintBtn('Show answer',reveal)}
 function reveal(){P.st.rev=1;foot('no','One way to do it','<pre class="lp-sol">'+hl(c.sol)+'</pre><span class="lp-small">Type it into the editor yourself (no copying), run it, then press Check.</span>');hintBtn();
  skipBtn(c.bonus?'Skip bonus':'Skip this one',function(){if(!done){revealed(c)}next()})}
 runB.onclick=function(){run={inputs:[],seed:Math.floor(Math.random()*1e6)};go()};
 function go(){if(busy)return;busy=true;P.onEng();con.hidden=false;con.innerHTML='<span class="dim">Running…</span>';ed.mark(0);
  pyRun(ed.get(),[{in:run.inputs,seed:run.seed}],'run').then(function(r){busy=false;P.onEng();if(!P)return;
   if(r.fail){con.innerHTML='<span class="err">'+esc(r.fail.timeout?(r.fail.wasReady?'It ran for over 6 seconds, so it was stopped. Is there a loop that never ends?':'Python took too long to start. Check the internet and try again.'):(r.fail.err||'Something went wrong.'))+'</span>';return}
   var x=r.list[0];con.innerHTML=trans(x.T);if(x.err){con.insertAdjacentHTML('beforeend','<span class="err">'+esc(friendly(x.err))+'</span>');ed.mark(x.err.line)}
   else if(x.waiting){var f=document.createElement('input');f.className='lp-conin';f.setAttribute('aria-label','Type your answer to the program and press Enter');f.autocomplete='off';f.spellcheck=false;con.appendChild(f);
    f.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();e.stopPropagation();if(run.inputs.length>40)return;run.inputs.push(f.value);go()}});try{f.focus({preventScroll:true})}catch(_){}}
   else if(!x.T.length)con.insertAdjacentHTML('beforeend','<span class="dim">(It ran, but printed nothing.)</span>');
   else con.insertAdjacentHTML('beforeend','<span class="dim">— finished —</span>');con.scrollTop=con.scrollHeight})}
 function trans(T){var h='';T.forEach(function(t){if(t[0]==='o'||t[0]==='p')h+=esc(t[1]);else h+='<span class="in">'+esc(t[1])+'</span>\n'});return h}
 function checkIt(){if(busy||done||!ER||EFAIL)return;var src=ed.get();if(!src.trim()){foot('no','Nothing to check','Write some code in the editor first.');return}busy=true;P.onEng();mainBtn('Checking…',null,true);res.innerHTML='';ed.mark(0);
  pyRun(src,c.tests,'test').then(function(r){busy=false;if(!P)return;P.onEng();
   if(r.fail){foot('no','Stopped',esc(r.fail.timeout?(r.fail.wasReady?'Your code ran for over 6 seconds. Is there a loop that never ends? (Watch out for input() inside a loop that never stops.)':'Python took too long to start. Check the internet and try again.'):(r.fail.err||'Something went wrong. Try again.')));return}
   var L2=r.list,ok=L2.every(function(x){return x.ok});
   res.innerHTML='<div class="lp-tests">'+L2.map(function(x,i){return '<span class="'+(x.ok?'ok':'no')+'" title="Test '+(i+1)+'">'+(x.ok?'✓':'✗')+'</span>'}).join('')+'<b>'+L2.filter(function(x){return x.ok}).length+' / '+L2.length+' tests passed</b></div>';
   if(ok){done=true;P.st.tries=cs.fails;gotRight(c);if(c.bonus&&!P.st.hint&&!P.st.rev){try{var S=A.S();S.ch[P.s.id]=true;save()}catch(_){}}
    foot('ok',cs.fails||P.st.hint||P.st.rev?'It works':'First try',(c.bonus?'Bonus solved. ':'')+'Every test passed, including the hidden ones.');hintBtn();skipBtn();mainBtn('Continue',next);return}
   cs.fails++;if(cs.fails===1)sfx('bad');P.combo=0;comboUI();
   var bad=L2.filter(function(x){return !x.ok})[0],ix=L2.indexOf(bad),c0=c.tests[ix]||{},msg='';
   if(bad.err){msg=esc(friendly(bad.err));ed.mark(bad.err.line)}else msg=esc(bad.fail||'Not quite yet.');
   var inp=c0.in&&c0.in.length?'<div class="lp-small">Test '+(ix+1)+' typed in: <b>'+c0.in.map(esc).join(', ')+'</b></div>':'';
   var shown=trans(bad.T||[]);
   foot('no','Not yet',msg+inp+(shown.trim()?'<details class="lp-saw"><summary>What your program printed</summary><pre>'+shown+'</pre></details>':''));
   if(cs.fails>=3&&cs.hints<(c.hints||[]).length){var hb=q('.lp-hint');hb.classList.add('pulse')}
   if(cs.fails>=3)setHint();if(cs.fails>=2&&c.steps&&c.steps.length&&!res.querySelector('.lp-sbtn')&&!res.querySelector('.lp-stepper')){var sb=document.createElement('button');sb.type='button';sb.className='lp-sbtn';sb.textContent='Step it through';sb.onclick=function(){sb.remove();stepper(c.steps,res.appendChild(document.createElement('div')),function(){})};res.appendChild(sb)}})}}

/* ----- worked example ----- */
function rW(c,b){var py=P.s.kind==='py',lines=String(c.code).split('\n'),notes=c.notes||[],k=0,off=notes.some(function(x){return x&&x[0]===0})?1:0;
 b.insertAdjacentHTML('beforeend',(c.h?'<h2 class="lp-h">'+esc(c.h)+'</h2>':'')+'<div class="w-code'+(py?'':' w-talk')+'">'+lines.map(function(l,i){return '<div class="w-l"><span class="w-n">'+(i+1)+'</span><span class="w-t">'+((py?hl(l):md(l))||' ')+'</span></div>'}).join('')+'</div><ol class="w-notes"></ol><div class="w-out" hidden></div>');
 var ls=b.querySelectorAll('.w-l'),ol=b.querySelector('.w-notes'),out=b.querySelector('.w-out');
 function finishW(){[].forEach.call(ls,function(l){l.classList.remove('cur')});if(c.out){out.hidden=false;out.innerHTML='<b>'+(py?'Output':'Result')+'</b><pre>'+esc(c.out)+'</pre>'}mainBtn('Continue',next);skipBtn()}
 function step(){if(k>=notes.length){finishW();return}var n=notes[k];[].forEach.call(ls,function(l){l.classList.remove('cur')});var l=ls[n[0]-1+off];if(l)l.classList.add('cur','seen');
  [].forEach.call(ol.children,function(li){li.classList.remove('cur')});var li=document.createElement('li');li.className='cur';li.innerHTML='<span class="w-ln">'+(py?'LINE ':'TURN ')+(n[0]+off)+'</span>'+md(n[1]);ol.appendChild(li);k++;
  try{li.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(_){}
  if(k>=notes.length){if(c.out)mainBtn('Show output',finishW);else{mainBtn('Continue',next)}skipBtn()}else mainBtn('Next step',step)}
 if(!notes.length)finishW();else{mainBtn('Next step',step);skipBtn('Show all',function(){while(k<notes.length)step();finishW()})}}

/* ----- recap ----- */
function rR(c,b){b.insertAdjacentHTML('beforeend','<h2 class="lp-h">'+esc(c.h||'Recap')+'</h2><ul class="lp-pts">'+(c.pts||[]).map(function(t){return '<li>'+md(t)+'</li>'}).join('')+'</ul>'+(c.code?(P.s.kind==='py'?codeBox(c.code):'<div class="lp-quote">'+md(c.code)+'</div>'):''));mainBtn('Continue',next)}

/* ----- typed predict ----- */
function nn(v){return String(v).replace(/\r/g,'').split('\n').map(function(l){return l.trim()}).join('\n').trim().toLowerCase()}
function rN(c,b){var multi=/\n/.test(c.ans);
 b.insertAdjacentHTML('beforeend','<p class="lp-q">'+md(c.p)+'</p>'+(c.code?(P.s.kind==='py'?codeBox(c.code):'<div class="lp-quote">'+md(c.code)+'</div>'):'')+'<p class="lp-small">Type exactly what it prints'+(multi?', one line per line':'')+'.</p>'+(multi?'<textarea class="lp-in mono" rows="'+Math.min(6,c.ans.split('\n').length+1)+'" autocomplete="off" spellcheck="false" placeholder="Output"></textarea>':'<input class="lp-in mono" type="text" autocomplete="off" spellcheck="false" placeholder="Output">'));
 var inp=b.querySelector('.lp-in'),lock=false,miss={};for(var k in (c.miss||{}))miss[nn(k)]=c.miss[k];
 inp.addEventListener('input',function(){mainBtn('Check',check,!inp.value.trim());if(!q('.lp-foot').classList.contains('ok'))foot('','','')});
 inp.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&inp.value.trim()&&!lock&&!multi){e.preventDefault();e.stopPropagation();check()}});
 mainBtn('Check',check,true);
 function check(){if(lock)return;var v=nn(inp.value);if(!v)return;
  if(v===nn(c.ans)){lock=true;inp.disabled=true;inp.classList.add('ok');gotRight(c);foot('ok',praise(),c.e?md(c.e):'');hintBtn();mainBtn('Continue',next);return}
  P.st.tries++;gotWrong(c);inp.classList.add('no');setTimeout(function(){inp.classList.remove('no')},400);var m=miss[v]?'<div class="lp-wn">'+md(miss[v])+'</div>':'';
  if(P.st.tries>=2){lock=true;inp.disabled=true;revealed(c);foot('no','Here\'s the output','<pre class="lp-ans">'+esc(c.ans)+'</pre>'+m+(c.e?md(c.e):''));mainBtn('Continue',next)}
  else{foot('no','Not quite',m||'Trace it line by line, then try again.');mainBtn('Check',check,false)}}}

/* ----- pick the better of two ----- */
function rC(c,b){var py=P.s.kind==='py',want=(c.ans===0||c.ans==='a')?'a':'b',pair=shuf([{k:'a',v:c.a},{k:'b',v:c.b}]),sel=-1,lock=false;
 b.insertAdjacentHTML('beforeend','<p class="lp-q">'+md(c.p)+'</p><div class="lp-cmp"></div>');var box=b.querySelector('.lp-cmp'),btns=[];
 pair.forEach(function(o,n){var el=document.createElement('button'),mono=py&&/[=()]/.test(o.v);el.type='button';el.className='lp-opt lp-cv';el.innerHTML='<span class="k">'+(n+1)+'</span><span class="t'+(mono?' mono':'')+'">'+(mono?esc(o.v).replace(/\n/g,'<br>'):md(o.v))+'</span>';box.appendChild(el);btns.push(el);
  el.onclick=function(){if(lock)return;sel=n;btns.forEach(function(x,j){x.classList.toggle('sel',j===n)});mainBtn('Check',check)}});
 mainBtn('Check',check,true);
 function check(){if(sel<0||lock)return;lock=true;var ok=pair[sel].k===want;btns.forEach(function(x,j){x.disabled=true;x.classList.remove('sel');if(pair[j].k===want)x.classList.add('right');else if(j===sel)x.classList.add('wrong')});
  if(ok){gotRight(c);foot('ok',praise(),c.e?md(c.e):'')}else{P.st.tries++;gotWrong(c);revealed(c);foot('no','The other one is better',c.e?md(c.e):'')}mainBtn('Continue',next)}}

/* ----- spot the errors: tap words; targets are written [[like this]] ----- */
function hParse(text){var words=[],cur=null,re=/\[\[(.+?)\]\]/g,last=0,m,segs=[];
 while((m=re.exec(text))){if(m.index>last)segs.push([text.slice(last,m.index),0]);segs.push([m[1],1]);last=re.lastIndex}if(last<text.length)segs.push([text.slice(last),0]);
 segs.forEach(function(sg){sg[0].split(/(\s+)/).forEach(function(pt){if(!pt)return;if(/^\s+$/.test(pt)){if(cur){words.push(cur);cur=null}return}if(!cur)cur={t:'',target:0};cur.t+=pt;if(sg[1])cur.target=1})});
 if(cur)words.push(cur);return words}
function rH(c,b){var ws=hParse(c.text),lock=false,total=ws.filter(function(w){return w.target}).length;
 b.insertAdjacentHTML('beforeend','<p class="lp-q">'+md(c.p)+'</p><p class="lp-small">Tap the words that are wrong. Tap again to undo.</p><div class="lp-spot"></div>');var box=b.querySelector('.lp-spot'),els=[],on=ws.map(function(){return false});
 ws.forEach(function(w,i){var el=document.createElement('button');el.type='button';el.className='lp-w';el.textContent=w.t;box.appendChild(el);box.appendChild(document.createTextNode(' '));els.push(el);
  el.onclick=function(){if(lock)return;on[i]=!on[i];el.classList.toggle('sel',on[i]);mainBtn('Check',check,!on.some(Boolean))}});
 mainBtn('Check',check,true);
 function check(){if(lock)return;var found=0,extra=0;ws.forEach(function(w,i){if(on[i]){if(w.target)found++;else extra++}});lock=true;
  els.forEach(function(el,i){el.disabled=true;el.classList.remove('sel');if(ws[i].target)el.classList.add(on[i]?'hit':'miss');else if(on[i])el.classList.add('extra')});
  if(found===total&&extra<=1){gotRight(c);foot('ok',praise(),(extra?'You also tapped one that was fine. ':'')+(c.e?md(c.e):''))}
  else{P.st.tries++;gotWrong(c);revealed(c);var gone=[];ws.forEach(function(w,i){if(w.target&&!on[i])gone.push(w.t.replace(/^[^\w]+|[^\w]+$/g,'')||w.t)});
   foot('no','Found '+found+' of '+total+(extra>1?', and '+extra+' that were fine':''),(gone.length?'Not found: <b>'+gone.map(esc).join('</b>, <b>')+'</b>. ':'')+(c.e?md(c.e):''))}
  mainBtn('Continue',next)}}

/* ----- "Step it through": a guided chain of mini-choices for a stuck Python task. No combo or XP change. ----- */
function stepper(steps,host,done){var k=0;host.className='lp-stepper';
 function draw(){if(k>=steps.length){host.innerHTML='<div class="lp-kick">Step it through</div><p class="lp-p">That is the whole plan. Write it in the editor, then press Check.</p>';if(done)done();return}
  var st=steps[k],order=shuf(st.o.map(function(_,i){return i}));
  host.innerHTML='<div class="lp-kick">Step it through · '+(k+1)+' / '+steps.length+'</div><p class="lp-q">'+md(st.p)+'</p><div class="lp-opts"></div><div class="lp-wn" hidden></div>';
  var box=host.querySelector('.lp-opts'),note=host.querySelector('.lp-wn');
  order.forEach(function(i,n){var o=document.createElement('button');o.type='button';o.className='lp-opt';o.innerHTML='<span class="k">'+(n+1)+'</span><span class="t">'+md(st.o[i])+'</span>';box.appendChild(o);
   o.onclick=function(){if(o.disabled)return;if(i===st.a){o.classList.add('right');[].forEach.call(box.children,function(x){x.disabled=true});note.hidden=false;note.innerHTML=md(st.w&&st.w[i]?st.w[i]:'Yes.');var nb=document.createElement('button');nb.type='button';nb.className='lp-sbtn';nb.textContent=k+1<steps.length?'Next':'Back to the editor';nb.onclick=function(){k++;draw()};host.appendChild(nb)}
    else{o.classList.add('wrong');o.disabled=true;note.hidden=false;note.innerHTML=md(st.w&&st.w[i]?st.w[i]:'Not that one. Try another.')}}});
  try{host.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(_){}}
 draw()}

/* ----- lint: structural checks on every lesson. Call SRL.lint() in the console: it returns a list of problems (empty = clean). ----- */
function lint(){var bad=[];
 Object.keys(L).forEach(function(id){L[id].forEach(function(c,i){var at=id+'#'+(i+1)+' '+c.t,say=function(m){bad.push(at+': '+m)};
  if(c.t==='Q'){if(!(c.o&&c.o.length>1))say('needs at least 2 options');if(!(c.a>=0&&c.a<(c.o||[]).length))say('a is out of range');if(c.w&&(!c.o||c.w.length!==c.o.length))say('w length ('+c.w.length+') differs from o length ('+(c.o||[]).length+')')}
  else if(c.t==='O'){if(!(c.items&&c.items.length>1))say('needs at least 2 items')}
  else if(c.t==='N'){if(!String(c.ans||'').trim())say('missing ans')}
  else if(c.t==='C'){if(!c.a||!c.b)say('needs both a and b');if(['a','b',0,1].indexOf(c.ans)<0)say("ans must be 'a' or 'b'");if(c.a===c.b)say('a and b are identical')}
  else if(c.t==='H'){if(!(String(c.text||'').match(/\[\[.+?\]\]/g)||[]).length)say('no [[targets]] in text');if(/\[\[[^\]]*$/.test(c.text||''))say('unclosed [[')}
  else if(c.t==='W'){var n=String(c.code||'').split('\n').length;if(!(c.notes&&c.notes.length))say('no notes');var off=(c.notes||[]).some(function(x){return x&&x[0]===0})?1:0;(c.notes||[]).forEach(function(x,j){if(!(x&&x[0]+off>=1&&x[0]+off<=n))say('note '+(j+1)+' points at line '+(x&&x[0])+' but there are '+n+' lines');if(!x||!x[1])say('note '+(j+1)+' has no text')})}
  else if(c.t==='R'){if(!(c.pts&&c.pts.length))say('no pts')}
  else if(c.t==='Y'){if(!c.ph&&!c.need&&!c.ban&&!c.oneq)say('TW with no marking rules')}
  else if(c.t==='P'){if(!c.sol)say('missing sol');if(!(c.tests&&c.tests.length))say('missing tests');if(c.steps)c.steps.forEach(function(x,j){if(!(x.a>=0&&x.a<(x.o||[]).length))say('steps['+j+'].a out of range');if(x.w&&x.w.length!==x.o.length)say('steps['+j+'].w length differs from o')})}
  else if(c.t!=='T')say('unknown card type')})});
 return bad}

/* ----- the end ----- */
function finish(){P.finished=true;q('.lp-bar i').style.width='100%';var s=P.s,acc=P.asked?Math.round(P.right/P.asked*100):100,first=!lessonDone(s),stars=acc>=90?3:acc>=70?2:1,perfect=P.asked>0&&P.right===P.asked;
 var rec=st()[s.id]||{};rec.done=rec.done||Date.now();rec.best=Math.max(rec.best||0,acc);rec.stars=Math.max(rec.stars||0,stars);st()[s.id]=rec;
 if(s.kind==='py'){var S=A.S();if(!S.chk)S.chk={};var k=s.id+':main';if(!S.chk[k]||!S.chk[k].ok)S.chk[k]={n:0,wrong:0,ok:Date.now(),rev:0,code:'',out:'',fb:null}}
 save();var bonus=0;if(first){bonus+=10;if(perfect)bonus+=5}var keepRep=P.replay;P.replay=false;award(bonus);P.replay=keepRep;
 sfx(stars===3?'win':'ok');
 q('.lp-step').textContent='DONE';q('.lp-body').innerHTML='<div class="lp-end"><div class="lp-kick">'+(perfect?'Perfect lesson':stars>=2?'Lesson complete':'Lesson done')+'</div><h2>'+(perfect?'Clean run.':stars>=2?'Lesson complete.':'Done. Run it again to tighten it up.')+'</h2><div class="lp-meter" aria-label="'+stars+' of 3">'+[1,2,3].map(function(i){return '<i class="'+(i<=stars?'on':'')+'" style="animation-delay:'+(i*120)+'ms"></i>'}).join('')+'</div>'+
  '<div class="lp-stats"><div><b>'+acc+'%</b><span>first-try accuracy</span></div><div><b>'+(P.replay?'Practice':'+'+P.xp)+'</b><span>'+(P.replay?'replays give no XP':'XP earned')+'</span></div><div><b>'+P.best+'</b><span>best combo</span></div></div>'+
  '<p class="lp-small">'+(s.kind==='py'?'You wrote and tested real Python. Next: complete the session, or take it further in Thonny.':'Now do the real-world mission on the session page, out loud with a real person.')+'</p></div>';
 foot('','','');hintBtn();skipBtn();mainBtn('Back to the session',function(){close(true)})}

/* keyboard: Enter = main button (not inside the editor), 1-9 picks an option */
document.addEventListener('keydown',function(e){if(!P)return;var t=e.target,tag=t&&t.tagName;
 if(e.key==='Escape'&&!(t&&t.classList&&t.classList.contains('ed-ta'))){q('.lp-x').click();return}
 if(e.key==='Enter'&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey&&!e.altKey){if(tag==='TEXTAREA'||(tag==='INPUT'))return;if(tag==='BUTTON'&&P.ov.contains(t)&&!t.classList.contains('lp-main')&&!t.classList.contains('lp-opt'))return;if(P.onMain&&!q('.lp-main').disabled){e.preventDefault();P.onMain()}return}
 if(/^[1-9]$/.test(e.key)&&tag!=='INPUT'&&tag!=='TEXTAREA'){var os=P.ov.querySelectorAll('.lp-opt'),o=os[+e.key-1];if(o&&!o.disabled){e.preventDefault();o.click()}}});

/* ---------- the card on the session page ---------- */
function card(s){var cs=cards(s);if(!cs)return '';var r=st()[s.id],n=cs.filter(function(c){return c.t!=='T'&&c.t!=='W'&&c.t!=='R'&&!c.bonus}).length,nb=cs.filter(function(c){return c.bonus}).length,np=cs.filter(function(c){return c.t==='P'&&!c.bonus}).length;
 var mins=Math.max(5,Math.round(cs.length*(s.kind==='py'?1.6:1))),done=!!(r&&r.done);
 return '<section class="card lp-card'+(done?' done':'')+'"><div class="lp-ch"><div><span class="lp-eye">LESSON \u00b7 '+cs.length+' CARDS \u00b7 ~'+mins+' MIN</span><h2 class="lp-ct">'+(s.kind==='py'?'Python lesson':'Comms lesson')+'</h2></div>'+
  (done?'<div class="lp-cmeter" aria-label="'+r.stars+' of 3">'+[1,2,3].map(function(i){return '<i class="'+(i<=r.stars?'on':'')+'"></i>'}).join('')+'</div>':'')+'</div>'+
  '<p class="small muted" style="margin:0">'+n+' challenges'+(np?', '+np+' with real code to write and test':'')+(nb?' \u00b7 plus a bonus':'')+'. No copy and paste: you work it out, and you get hints if you\'re stuck.</p>'+
  (done?'<p class="small" style="margin:0">Best: <b>'+r.best+'%</b> first try.</p>':'')+
  '<button type="button" class="btn '+(done?'':'primary ')+'block lp-start" data-lesson="'+s.id+'">'+(done?'Replay lesson':'Start lesson')+'</button></section>'}
document.addEventListener('click',function(e){var b=e.target.closest('[data-lesson]');if(!b)return;var s=A.BY[b.getAttribute('data-lesson')];if(s)open(s)});

/* the lesson counts as "busy" so today's plan doesn't send you back to Critical mid-lesson */
var ob=window.__busy;window.__busy=function(){return !!P||(typeof ob==='function'&&ob())};

/* self-test: runs every model answer through its own tests (open the console and call SRL.selftest()) */
function selftest(){var jobs=[];Object.keys(L).forEach(function(id){L[id].forEach(function(c,i){if(c.t==='P')jobs.push({id:id,i:i,c:c})})});var bad=[],n=0;
 return jobs.reduce(function(p,j){return p.then(function(){return pyRun(j.c.sol,j.c.tests,'test').then(function(r){n++;var ok=r.list&&r.list.every(function(x){return x.ok});if(!ok)bad.push({id:j.id,card:j.i,why:r.fail||r.list.filter(function(x){return !x.ok}).map(function(x){return x.fail||(x.err&&x.err.type+': '+x.err.msg)})})})})},Promise.resolve()).then(function(){return {checked:n,failed:bad}})}

var css=document.createElement('style');css.textContent=
'.lp{--bg:#0d0e10;--panel:#141619;--line:#262a30;--line2:#3a4049;--text:#e4e2dc;--muted:#9c9a93;--faint:#8a8984;--accent:#e8a33d;--good:#5cc074;--good-bg:#11231a;--bad:#ec6a5e;--bad-bg:#2a1512;--s0:#0b0c0e;--s1:#111316;--s2:#171a1e;--s3:#1e2227;--hl:rgba(255,255,255,.07);--hl2:rgba(255,255,255,.12);--hl-strong:rgba(255,255,255,.2);--acc-dim:rgba(240,166,58,.14);--acc-line:rgba(240,166,58,.45);--on-acc:#1a1206;--c-kw:#d9a066;--c-st:#9ccf8a;--c-nu:#e58f72;--c-cm:#7d7b74;--c-fn:#7fb4d9;--card:var(--panel);--ink:var(--text);--brand:var(--accent);--warn:var(--bad);--ui:var(--sans);--brand-soft:var(--acc-dim);--ok:var(--good);--ok-soft:var(--good-bg)}'+
'html[data-theme="light"] .lp{--bg:#f4f1ea;--panel:#fffdf8;--line:#ddd8cb;--line2:#c4bead;--text:#1d1b16;--muted:#5f5b50;--faint:#6e695c;--accent:#9a5b00;--good:#1f7a45;--good-bg:#e3f2e8;--bad:#b4261c;--bad-bg:#fbe9e6;--s0:#1c1b18;--s1:#fffdf8;--s2:#f7f3ea;--s3:#ece7da;--hl:rgba(0,0,0,.08);--hl2:rgba(0,0,0,.14);--hl-strong:rgba(0,0,0,.25);--acc-dim:rgba(184,106,0,.12);--acc-line:rgba(184,106,0,.5);--on-acc:#fff8ea}'+
'.lp{position:fixed;inset:0;z-index:9300;display:flex;flex-direction:column;background:var(--bg);color:var(--text);font:400 16px/1.6 var(--sans);opacity:0;transform:translateY(6px);transition:opacity var(--d3,320ms) var(--e-out,ease),transform var(--d3,320ms) var(--e-out,ease)}.lp.on{opacity:1;transform:none}.lp:focus{outline:none}'+
'.lp button:focus-visible,.lp .lp-in:focus-visible{outline:none;box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--acc-line)}'+
'.lp-top{display:flex;align-items:center;gap:16px;height:56px;flex:none;padding:0 clamp(16px,4vw,48px);padding-top:env(safe-area-inset-top,0px);box-sizing:content-box;border-bottom:1px solid var(--line)}'+
'.lp-x{border:0;background:none;color:var(--muted);font:500 18px var(--sans);cursor:pointer;min-width:36px;min-height:36px;margin-left:-8px;border-radius:var(--r1,3px)}.lp-x:hover{color:var(--text)}.lp-x.armed{color:var(--bad);font:500 12px var(--mono);letter-spacing:.06em}'+
'.lp-step{font:500 13px var(--mono);font-variant-numeric:tabular-nums;color:var(--muted);white-space:nowrap}'+
'.lp-bar{flex:1;min-width:40px;height:2px;border-radius:1px;background:var(--hl2);position:relative}.lp-bar i{position:absolute;left:0;top:0;bottom:0;width:0;background:var(--accent);transition:width var(--d3,320ms) var(--e-out,ease)}.lp-bar i::after{content:"";position:absolute;right:-1px;top:-4px;bottom:-4px;width:2px;background:var(--accent)}'+
'.lp-xp,.lp-combo{font:500 13px var(--mono);font-variant-numeric:tabular-nums;color:var(--accent);white-space:nowrap}.lp-xp{min-width:5em;text-align:right}.lp-combo.hot{animation:lpPulse var(--d3,320ms) var(--e-out,ease)}'+
'.lp-scroll{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch}'+
'.lp-body{width:100%;max-width:calc(520px + 2*clamp(16px,4vw,48px));padding:36px clamp(16px,4vw,48px) 40px;display:flex;flex-direction:column;gap:18px;box-sizing:border-box;animation:lpIn var(--d3,320ms) var(--e-out,ease) both}.lp-body.wide{max-width:calc(680px + 2*clamp(16px,4vw,48px))}'+
'.lp-kick{font:500 12px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--faint);font-variant-numeric:tabular-nums}'+
'.lp-h{margin:0;font-size:22px;line-height:1.3;font-weight:600;letter-spacing:-.01em;color:var(--text)}.lp-p,.lp-q{margin:0;font-size:16px;line-height:1.6;color:var(--muted)}.lp-q{color:var(--text);font-weight:500}.lp-p b,.lp-q b,.lp-fb b{color:var(--text);font-weight:600}'+
'.lp-why{margin:0;padding:2px 0 2px 16px;border-left:2px solid var(--accent);color:var(--text);font-size:15px}.lp-small{font-size:13px;color:var(--muted);margin:0}'+
'.lp-p code,.lp-q code,.lp-fb code,.lp-opt code,.lp-pts code,.w-notes code{font-family:var(--mono);font-size:.9em;background:var(--s2);border:1px solid var(--hl);color:var(--text);padding:0 5px;border-radius:var(--r1,3px)}'+
'.lp-quote{border-left:2px solid var(--accent);color:var(--text);padding:4px 0 4px 16px;font-size:16px;line-height:1.55}'+
'pre.lp-code,.lp-want pre,.lp-sol,.lp-hintpre,.lp-saw pre,.lp-ans{margin:0;background:var(--s0);color:#e4e2dc;border:1px solid var(--hl2);border-radius:var(--r2,6px);padding:14px 16px;font:400 14px/1.6 var(--mono);overflow-x:auto;white-space:pre;tab-size:4;position:relative;box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}'+
'.lp-code .kw,.ed-hl .kw,.lp-sol .kw,.lp-ord .kw,.w-t .kw{color:var(--c-kw)}.lp-code .st,.ed-hl .st,.lp-sol .st,.lp-ord .st,.w-t .st{color:var(--c-st)}.lp-code .nu,.ed-hl .nu,.lp-sol .nu,.lp-ord .nu,.w-t .nu{color:var(--c-nu)}.lp-code .cm,.ed-hl .cm,.lp-sol .cm,.lp-ord .cm,.w-t .cm{color:var(--c-cm);font-style:italic}.lp-code .fn,.ed-hl .fn,.lp-sol .fn,.lp-ord .fn,.w-t .fn{color:var(--c-fn)}'+
'.lp-opts,.lp-cmp{display:flex;flex-direction:column;border-top:1px solid var(--hl2)}'+
'.lp-opt{position:relative;display:flex;gap:14px;align-items:center;text-align:left;width:100%;min-height:52px;padding:13px 14px 13px 16px;border:0;border-bottom:1px solid var(--hl2);background:none;color:var(--text);font:400 16px/1.45 var(--sans);cursor:pointer;transition:background-color var(--d1,120ms)}'+
'.lp-opt::after{content:"";position:absolute;left:0;top:0;bottom:0;width:2px;background:transparent}'+
'.lp-opt:hover:not(:disabled){background:var(--s2)}.lp-opt:active:not(:disabled){transform:translateY(1px)}.lp-opt .k{flex:none;width:18px;font:500 12px var(--mono);color:var(--faint)}.lp-opt .t.mono,.lp-opt.mono .t{font-family:var(--mono);font-size:14px;line-height:1.55}'+
'.lp-opt.sel{background:var(--panel)}.lp-opt.sel::after{background:var(--accent)}.lp-opt.right{background:var(--good-bg)!important;color:var(--text)}.lp-opt.right::after{background:var(--good)}.lp-opt.wrong{color:var(--bad);animation:lpShake var(--d3,320ms) var(--e-out,ease)}.lp-opt.wrong::after{background:var(--bad)}.lp-opt.xout{opacity:.4;text-decoration:line-through}.lp-opt:disabled:not(.right):not(.wrong):not(.xout){cursor:default}'+
'.lp-cmp{display:grid;grid-template-columns:1fr 1fr;gap:0;border:1px solid var(--hl2);border-radius:var(--r2,6px);overflow:hidden}.lp-cmp .lp-opt{align-items:flex-start;border-bottom:0;min-height:96px}.lp-cmp .lp-opt+.lp-opt{border-left:1px solid var(--hl2)}'+
'.lp-ord{list-style:none;margin:0;padding:0;border-top:1px solid var(--hl2)}.lp-ord li{position:relative;display:flex;align-items:center;gap:10px;padding:8px 8px 8px 16px;border-bottom:1px solid var(--hl2)}.lp-ord li::before{content:"";position:absolute;left:0;top:0;bottom:0;width:2px;background:transparent}.lp-ord li.ok{background:var(--good-bg)}.lp-ord li.ok::before{background:var(--good)}'+
'.lp-ord li .t{flex:1;min-width:0;font-size:15px}.lp-ord.mono li{background:var(--s0)}.lp-ord.mono li.ok{background:var(--good-bg)}.lp-ord.mono code{font:400 14px var(--mono);color:#e4e2dc;white-space:pre;background:none;border:0;padding:0}'+
'.lp-ord .mv{display:flex;gap:4px;flex:none}.lp-ord .mv button{width:36px;height:36px;border-radius:var(--r1,3px);border:1px solid var(--hl2);background:none;color:var(--muted);cursor:pointer;font-size:12px}.lp-ord .mv button:hover:not(:disabled){background:var(--s3);color:var(--text)}.lp-ord .mv button:disabled{opacity:.3;cursor:default}'+
'.lp-in{width:100%;box-sizing:border-box;font:400 17px/1.5 var(--sans);padding:12px 14px;color:var(--text);background:var(--s1);border:1px solid var(--hl2);border-radius:var(--r2,6px);caret-color:var(--accent);resize:vertical}.lp-in.mono{font:400 15px/1.55 var(--mono)}.lp-in:focus{outline:none;border-color:var(--acc-line);box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--acc-line)}.lp-in::placeholder{color:var(--faint)}.lp-in.ok{border-color:var(--good)}.lp-in.no{border-color:var(--bad);animation:lpShake var(--d3,320ms) var(--e-out,ease)}'+
'.lp-wn{margin:0 0 8px;padding:2px 0 2px 14px;border-left:2px solid var(--bad);color:var(--text)}.lp-wn[hidden]{display:none}.lp-ans{display:block;margin:6px 0 8px;white-space:pre-wrap}'+
'.lp-spot{font-size:17px;line-height:2.1;padding:14px 16px;background:var(--s1);border:1px solid var(--hl2);border-radius:var(--r2,6px)}.lp-w{font:inherit;color:var(--text);background:none;border:0;border-bottom:1px dashed var(--line2);padding:1px 2px;margin:0;cursor:pointer;border-radius:var(--r1,3px)}.lp-w:hover:not(:disabled){background:var(--s3)}.lp-w.sel{background:var(--acc-dim);border-bottom:1px solid var(--accent)}.lp-w.hit{background:var(--good-bg);border-bottom:1px solid var(--good)}.lp-w.miss{background:var(--bad-bg);border-bottom:1px solid var(--bad)}.lp-w.extra{color:var(--bad);text-decoration:line-through}.lp-w:disabled{color:var(--text);cursor:default}'+
'.w-code{background:var(--s0);color:#e4e2dc;border:1px solid var(--hl2);border-radius:var(--r2,6px);padding:8px 0;font:400 14px/1.7 var(--mono);overflow-x:auto;box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}.w-l{display:flex;gap:14px;padding:0 16px 0 0;border-left:2px solid transparent;white-space:pre;min-width:max-content}.w-n{flex:none;width:34px;text-align:right;color:#6a6964;font-variant-numeric:tabular-nums;user-select:none}.w-l.seen{background:rgba(255,255,255,.03)}.w-l.cur{background:var(--acc-dim);border-left-color:var(--accent)}.w-l.cur .w-n{color:var(--accent)}'+
'.w-talk{font:400 15px/1.6 var(--sans)}.w-talk .w-l{white-space:normal;min-width:0}.w-talk .w-t{flex:1}'+
'.w-notes{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}.w-notes li{padding:2px 0 2px 16px;border-left:2px solid var(--line2);color:var(--muted);font-size:15px;animation:lpIn var(--d2,200ms) var(--e-out,ease) both}.w-notes li.cur{border-left-color:var(--accent);color:var(--text)}.w-ln{display:block;font:500 11px var(--mono);letter-spacing:.08em;color:var(--faint);margin-bottom:2px}.w-notes li.cur .w-ln{color:var(--accent)}'+
'.w-out{background:var(--s0);border:1px solid var(--hl2);border-radius:var(--r2,6px);padding:10px 16px;color:#e4e2dc;animation:lpIn var(--d2,200ms) var(--e-out,ease) both}.w-out b{display:block;font:500 11px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:#8a8984;margin-bottom:4px}.w-out pre{margin:0;font:400 14px/1.6 var(--mono);white-space:pre-wrap}'+
'.lp-pts{margin:0;padding:0;list-style:none;border-top:1px solid var(--hl2)}.lp-pts li{padding:12px 0 12px 16px;border-bottom:1px solid var(--hl2);position:relative;font-size:16px}.lp-pts li::before{content:"";position:absolute;left:0;top:19px;width:6px;height:2px;background:var(--accent)}'+
'.lp-foot{position:relative;flex:none;border-top:1px solid var(--hl2);background:var(--s1);padding:14px clamp(16px,4vw,48px);padding-bottom:calc(14px + env(safe-area-inset-bottom,0px));transition:background-color var(--d2,200ms)}.lp-foot::before{content:"";position:absolute;left:0;right:0;top:-1px;height:2px;background:transparent}.lp-foot.ok{background:var(--good-bg)}.lp-foot.ok::before{background:var(--good)}.lp-foot.no{background:var(--bad-bg)}.lp-foot.no::before{background:var(--bad)}'+
'.lp-fbw{max-width:calc(680px + 0px);margin:0;display:flex;flex-direction:column;gap:12px}.lp-fb{font-size:15px;line-height:1.55;max-height:38vh;overflow-y:auto;color:var(--text)}.lp-fb:empty{display:none}.lp-fb .h{display:block;font:500 12px var(--mono);letter-spacing:.08em;text-transform:uppercase;margin-bottom:4px}.lp-foot.ok .h{color:var(--good)}.lp-foot.no .h{color:var(--bad)}.lp-fb .h:not(:only-child){}'+
'.lp-btns{display:flex;gap:8px;justify-content:flex-start;flex-wrap:wrap}'+
'.lp-main{height:44px;min-width:140px;padding:0 22px;border:0;border-radius:var(--r2,6px);background:var(--accent);color:var(--on-acc);font:600 15px var(--sans);cursor:pointer;transition:transform var(--d1,120ms),opacity var(--d1,120ms)}.lp-main:active:not(:disabled){transform:translateY(1px)}.lp-main:hover:not(:disabled){filter:brightness(1.06)}.lp-main:disabled{background:var(--s3);color:var(--faint);cursor:default}'+
'.lp-hint,.lp-skip,.lp-run,.lp-sbtn{border:1px solid var(--hl2);background:none;color:var(--text);border-radius:var(--r2,6px);padding:0 16px;font:500 13px var(--mono);letter-spacing:.04em;text-transform:uppercase;cursor:pointer;min-height:44px;transition:background-color var(--d1,120ms)}.lp-hint:hover,.lp-skip:hover,.lp-run:hover:not(:disabled),.lp-sbtn:hover{background:var(--s3)}.lp-hint:active,.lp-skip:active,.lp-run:active,.lp-sbtn:active{transform:translateY(1px)}.lp-skip{color:var(--muted)}.lp-hint.pulse{animation:lpPulse 1s ease 2;border-color:var(--accent)}.lp-run{min-height:36px}.lp-run:disabled{opacity:.45;cursor:default}.lp-sbtn{margin-top:10px;border-color:var(--acc-line);color:var(--accent)}'+
'.lp-stepper{margin-top:14px;padding:16px;background:var(--s1);border:1px solid var(--hl2);border-left:2px solid var(--accent);border-radius:var(--r2,6px);display:flex;flex-direction:column;gap:12px}'+
'.lp-want b{display:block;font:500 11px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--faint);margin-bottom:4px}'+
'.ed{display:flex;background:var(--s0);border-radius:var(--r2,6px);font:400 14px/1.6 var(--mono);color:#e4e2dc;border:1px solid var(--hl2);box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}.ed:focus-within{border-color:var(--acc-line);box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--acc-line)}'+
'.ed-g{padding:12px 8px 12px 10px;text-align:right;color:#6a6964;user-select:none;min-width:2.6em;border-right:1px solid var(--hl);font-variant-numeric:tabular-nums}.ed-g div.bad{color:#ec6a5e;font-weight:600;background:rgba(236,106,94,.15);border-radius:2px}'+
'.ed-s{flex:1;min-width:0;overflow-x:auto}.ed-in{position:relative;display:inline-block;min-width:100%;vertical-align:top}'+
'.ed .ed-hl,.ed .ed-ta{margin:0;padding:12px;font:inherit;line-height:inherit;white-space:pre;tab-size:4;letter-spacing:0;border:0;border-radius:0;min-height:7.5em;box-sizing:border-box}'+
'.ed .ed-hl{background:transparent;color:inherit;pointer-events:none;overflow:visible}'+
'.ed .ed-ta{position:absolute;inset:0;width:100%;height:100%;background:transparent;color:transparent;-webkit-text-fill-color:transparent;caret-color:var(--accent);resize:none;overflow:hidden;outline:none;box-shadow:none}.ed .ed-ta::selection{background:rgba(240,166,58,.3)}'+
'.lp-tools{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.lp-eng{font:500 12px var(--mono);color:var(--muted)}.lp-eng.ok{color:var(--good)}.lp-eng.bad{color:var(--bad)}.lp-keys{margin-left:auto}'+
'.lp-con{background:var(--s0);color:#e4e2dc;border-radius:var(--r2,6px);padding:12px 16px;font:400 14px/1.6 var(--mono);white-space:pre-wrap;word-break:break-word;max-height:260px;overflow-y:auto;border:1px solid var(--hl2)}.lp-con .in{color:#e8a33d}.lp-con .err{display:block;color:#ec6a5e;margin-top:4px}.lp-con .dim{color:#8a8984}'+
'.lp-conin{display:inline-block;width:12em!important;max-width:100%;background:transparent!important;border:0!important;border-bottom:1px solid #e8a33d!important;border-radius:0!important;color:#e8a33d!important;font:400 14px var(--mono)!important;padding:0 2px!important;outline:none;box-shadow:none!important}'+
'.lp-tests{display:flex;align-items:center;gap:4px;flex-wrap:wrap}.lp-tests span{width:24px;height:24px;border-radius:var(--r1,3px);display:grid;place-items:center;font:600 12px var(--mono)}.lp-tests span.ok{background:var(--good-bg);color:var(--good);box-shadow:inset 0 0 0 1px var(--good)}.lp-tests span.no{background:var(--bad-bg);color:var(--bad);box-shadow:inset 0 0 0 1px var(--bad)}.lp-tests b{font:500 12px var(--mono);font-variant-numeric:tabular-nums;margin-left:8px;color:var(--muted)}'+
'.lp-sol{user-select:none;-webkit-user-select:none;margin:6px 0}.lp-hintpre{margin-top:4px;white-space:pre-wrap}.lp-saw{margin-top:6px}.lp-saw summary{cursor:pointer;font:500 12px var(--mono);letter-spacing:.06em;text-transform:uppercase}.lp-saw pre{margin-top:6px;max-height:160px;overflow:auto}'+
'.lp-pop{position:absolute;right:clamp(16px,4vw,48px);top:68px;background:var(--s2);color:var(--accent);border:1px solid var(--acc-line);font:500 13px var(--mono);letter-spacing:.06em;padding:8px 14px;border-radius:var(--r1,3px);animation:lpPop 1.6s ease forwards;pointer-events:none}'+
'.lp-end{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:18px;padding:28px 0 8px}.lp-end h2{margin:0;font-size:26px;font-weight:600;letter-spacing:-.02em}'+
'.lp-meter{display:flex;gap:4px;width:180px}.lp-meter i{flex:1;height:6px;background:var(--line2);border-radius:1px}.lp-meter i.on{background:var(--accent);animation:lpIn var(--d3,320ms) var(--e-out,ease) both}'+
'.lp-stats{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0;width:100%;border:1px solid var(--hl2);border-radius:var(--r2,6px);background:var(--s1)}.lp-stats::before,.lp-stats::after{content:"";position:absolute;width:6px;height:6px;border:0 solid var(--hl-strong);pointer-events:none}.lp-stats::before{left:-1px;top:-1px;border-width:1px 0 0 1px}.lp-stats::after{right:-1px;bottom:-1px;border-width:0 1px 1px 0}'+
'.lp-stats div{padding:14px 16px}.lp-stats div+div{border-left:1px solid var(--hl2)}.lp-stats b{display:block;font:500 22px var(--mono);font-variant-numeric:tabular-nums;color:var(--text)}.lp-stats span{font:500 11px var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--faint)}'+
'.lp-card{--ink:#e4e2dc;--text:#e4e2dc;--muted:#a7a5a0;--line:#262a30;color:#e4e2dc;position:relative;border-radius:var(--r2,6px)!important;border:1px solid var(--line)!important;border-top:2px solid var(--accent)!important;background:var(--panel)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.04)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}.lp-card.done{border-top:1px solid var(--line)!important}'+
'.lp-card .lp-ct{color:#ecebe8}.lp-card .muted,.lp-card .small{color:#a7a5a0}.lp-card .lp-ch{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}.lp-eye{font:500 11px var(--mono);letter-spacing:.08em;color:var(--faint);font-variant-numeric:tabular-nums}.lp-ct{margin:6px 0 0;font-size:19px;font-weight:600;letter-spacing:-.01em}'+
'.lp-cmeter{display:flex;gap:3px;width:54px;margin-top:6px}.lp-cmeter i{flex:1;height:5px;background:var(--line2);border-radius:1px}.lp-cmeter i.on{background:var(--accent)}'+
'.lp-start.primary{background:var(--accent)!important;color:#1a1206!important;border:0!important;border-radius:var(--r2,6px)!important;font-weight:600}'+
'details.more{gap:0}details.more>summary{cursor:pointer;list-style:none;display:flex;flex-direction:column;gap:2px}details.more>summary::-webkit-details-marker{display:none}details.more>summary b{font-size:17px}details.more>summary b::after{content:" +";color:var(--muted)}details.more[open]>summary b::after{content:" -"}details.more .more-in{display:flex;flex-direction:column;gap:12px;margin-top:12px}'+
'.btn:disabled{opacity:.5;cursor:not-allowed}'+
'@keyframes lpShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}@keyframes lpPulse{50%{opacity:.6}}@keyframes lpPop{0%{opacity:0;transform:translateY(6px)}15%,75%{opacity:1;transform:none}100%{opacity:0}}@keyframes lpIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'+
'@media (prefers-reduced-motion:reduce){.lp,.lp *{animation:none!important;transition:none!important}}'+
'@media (max-width:620px){.lp-h{font-size:21px}.lp-keys{display:none}.lp-cmp{grid-template-columns:1fr}.lp-cmp .lp-opt+.lp-opt{border-left:0;border-top:1px solid var(--hl2)}.lp-body{padding-top:24px}.lp-xp{min-width:0}.lp-main{flex:1}.lp-top{gap:10px}}'+
'@media (min-width:900px){.lp-fbw{flex-direction:row;align-items:center;max-width:none}.lp-fb{flex:1;max-width:680px}.lp-btns{flex:none;margin-left:auto}}';
document.head.appendChild(css);

window.SRL={card:card,open:open,done:function(s){return !cards(s)||lessonDone(s)},has:function(s){return !!cards(s)},selftest:selftest,lint:lint,_L:L};
})();
