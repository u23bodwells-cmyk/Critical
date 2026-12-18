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
function Q(p,o,a,e,hint){return {t:'Q',p:p,o:o,a:a,e:e,hint:hint}}
function QC(p,code,o,a,e,hint){return {t:'Q',p:p,code:code,o:o,a:a,e:e,hint:hint,mono:1}}
function O(p,items,e,mono){return {t:'O',p:p,items:items,e:e,mono:mono}}
function TP(p,target,e){return {t:'Y',p:p,ph:target,e:e}}            /* type it in phonetics */
function TW(p,spec){spec.t='Y';spec.p=p;return spec}                   /* type a phrase, marked by key words */
function K(a,m){return {a:a,m:m}}
function PY(o){o.t='P';return o}
var GOTIT=K(['got it','ok','okay','will do','on it','roger','yep','sure'],'"Got it" or "OK" isn\'t a repeat-back. Say the instruction back, word for word.');
var FILL=K(['um','umm','uh','er','erm','basically','like','kind of','sort of','you know'],'Take out every filler word (um, like, basically...).');

/* ---------- phonetic marking ---------- */
var PW={A:'alfa',B:'bravo',C:'charlie',D:'delta',E:'echo',F:'foxtrot',G:'golf',H:'hotel',I:'india',J:'juliett',K:'kilo',L:'lima',M:'mike',N:'november',O:'oscar',P:'papa',Q:'quebec',R:'romeo',S:'sierra',T:'tango',U:'uniform',V:'victor',W:'whiskey',X:'x-ray',Y:'yankee',Z:'zulu','0':'zero','1':'one','2':'two','3':'three','4':'four','5':'five','6':'six','7':'seven','8':'eight','9':'niner','.':'decimal','-':'dash'};
var PALT={alpha:'alfa',juliet:'juliett',whisky:'whiskey',xray:'x-ray',hyphen:'dash',point:'decimal'};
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
T('print() talks to you','`print()` shows whatever is inside its brackets. Text goes in "quotes". Numbers and sums don\'t, and Python works the sum out first.','print("Hello, control room")\nprint(12 * 60)','Every reading on a control-room screen is a program printing a value.'),
QC('What does this print?','print(12 * 60)',['720','12 * 60','1260','72'],0,'Python does the maths first, then prints the answer.'),
QC('And this one?','print("5" + "5")',['55','10','5 + 5','An error'],0,'In quotes, "5" is text, not a number. + glues text together, so you get 55.','Look closely at the quotes.'),
T('Maths symbols','`+` add, `-` subtract, `*` times, `/` divide, `**` power. `2 ** 10` means 2 to the power 10.','print(1630 * 2)\nprint(2 ** 10)'),
QC('What does this print?','print(2 ** 3 + 1)',['9','7','16','2 ** 3 + 1'],0,'2 ** 3 is 8 (2 × 2 × 2), then + 1 makes 9.'),
PY({k:'fix',p:'This program has **2 bugs**. Press ▶ Run to see the first error, fix it, and keep going until it prints both lines.',code:'print("Hello, control room)\nPrint("Shift starts at 22:00")',out:'Hello, control room\nShift starts at 22:00',
 tests:[{py:'assert lines == ["Hello, control room", "Shift starts at 22:00"], "It should print exactly the two lines shown."'}],
 hints:['Line 1: every opening quote needs a closing quote.','Line 2: Python is case-sensitive. It\'s print, not Print.'],sol:'print("Hello, control room")\nprint("Shift starts at 22:00")'}),
PY({k:'write',p:'Hinkley Point C will have 2 reactors of 1630 MW each. Print the total, but make **Python** do the maths: don\'t type the answer yourself.',code:'# Print the total power here\n',out:'3260',
 tests:[{py:'assert "3260" not in code, "Don\'t type 3260: let Python work it out with *."\nassert "3260" in out, "It should print 3260."'}],
 hints:['Use * to multiply.','print(2 * 1630)'],sol:'print(2 * 1630)'}),
PY({k:'write',p:'Print how many **minutes** are in a 12-hour shift on one line, then how many **seconds** on the next. Python does the maths.',code:'',out:'720\n43200',
 tests:[{py:'assert "720" not in code and "43200" not in code, "Let Python work the numbers out with *."\nassert lines[:2] == ["720", "43200"], "Line 1 should be 720 and line 2 should be 43200."'}],
 hints:['A shift is 12 hours, and each hour has 60 minutes.','Seconds: 12 * 60 * 60'],sol:'print(12 * 60)\nprint(12 * 60 * 60)'}),
PY({k:'write',bonus:1,p:'Print `Alert! ` five times on one line, but type the word **only once**. (You can multiply text.)',code:'',out:'Alert! Alert! Alert! Alert! Alert!',
 tests:[{py:'assert code.count("Alert") == 1, "Type Alert only once."\nassert out.strip() == "Alert! Alert! Alert! Alert! Alert!", "It should print Alert! five times on one line."'}],
 hints:['"ab" * 3 gives "ababab".','print("Alert! " * 5)'],sol:'print("Alert! " * 5)'})];

L['py-1-1']=[
T('Variables are labelled boxes','`power = 98` puts 98 in a box called power. Use the name later and Python fetches what\'s inside. Storing a new value replaces the old one.','power = 98\npower = power + 2\nprint(power)','A plant computer holds thousands of values like Tavg and pressure, each in its own named variable.'),
QC('What does this print?','power = 98\npower = power + 2\nprint(power)',['100','98','power + 2','98 + 2'],0,'power starts at 98. The second line works out 98 + 2 and stores 100 back in the box.'),
T('input() asks a question','`input("Question ")` shows the question, waits for typing, and gives back what was typed, **always as text**. To do maths with it, turn it into a number with `int()`.','name = input("Name? ")\ntemp = int(input("Temp? "))\nprint(name, "logged", temp + 1)'),
QC('You run this and type Sam. What prints?','name = input("Name? ")\nprint("Hi", name)',['Hi Sam','Hi name','HiSam','Hi, Sam'],0,'name holds "Sam". A comma in print() puts a space between items.'),
QC('You type 300. What happens?','temp = input("Temp? ")\nprint(temp + 5)',['An error','305','3005','300 5'],0,'input() always gives text. Text + a number is a TypeError. Wrap it: int(input(...)).','What type does input() give back?'),
O('Put the lines in order: ask for the name first, then the shift, then print the welcome, then the shift line.',['name = input("Name? ")','shift = input("Day or night? ")','print("Welcome,", name)','print("You are on", shift, "shift.")'],'Each variable has to exist before you use it, so the questions come first.',1),
PY({k:'fix',p:'This should add 5 to the temperature you type, but it crashes. Run it, type a number, then fix it.',code:'reading = input("Temperature? ")\nnew_reading = reading + 5\nprint("Five degrees higher:", new_reading)',
 tests:[{in:['300'],py:'assert has("305"), "With 300 typed in, it should print 305."'},{in:['12'],py:'assert has("17"), "With 12 typed in, it should print 17."'}],
 hints:['input() gives text, and you can\'t add 5 to text.','Wrap the input in int(): int(input("Temperature? "))'],sol:'reading = int(input("Temperature? "))\nnew_reading = reading + 5\nprint("Five degrees higher:", new_reading)'}),
PY({k:'write',p:'Ask for a **name** and an **age**. Then print `<name> will be <age + 1> next year.`',code:'',out:'(typing Sam, then 14)\nSam will be 15 next year.',
 tests:[{in:['Sam','14'],py:'assert has("Sam will be 15 next year"), "Typing Sam then 14 should print: Sam will be 15 next year."'},{in:['Priya','16'],py:'assert has("Priya will be 17 next year"), "Typing Priya then 16 should print: Priya will be 17 next year."'}],
 hints:['You need two input() lines. Turn the age into a number with int().','print(name, "will be", age + 1, "next year.")'],sol:'name = input("Name? ")\nage = int(input("Age? "))\nprint(name, "will be", age + 1, "next year.")'}),
PY({k:'write',bonus:1,p:'Ask for a reactor name, its power in MW, and how many hours it runs. Print `<name> makes <power × hours> MWh`.',code:'',out:'(typing Sizewell, 1200, 3)\nSizewell makes 3600 MWh',
 tests:[{in:['Sizewell','1200','3'],py:'assert has("Sizewell makes 3600 MWh"), "Sizewell, 1200, 3 should print: Sizewell makes 3600 MWh"'},{in:['Torness','600','10'],py:'assert has("Torness makes 6000 MWh"), "Torness, 600, 10 should print: Torness makes 6000 MWh"'}],
 hints:['Three input() lines. The two numbers need int().','print(name, "makes", power * hours, "MWh")'],sol:'name = input("Reactor? ")\npower = int(input("Power (MW)? "))\nhours = int(input("Hours? "))\nprint(name, "makes", power * hours, "MWh")'})];

L['py-1-2']=[
T('Dividing in Python','`/` always gives a decimal (a float): `7 / 2` is 3.5, and even `6 / 2` is 3.0. `//` divides and throws away the remainder. `%` gives just the remainder.','print(7 / 2)\nprint(17 // 5)\nprint(17 % 5)','Turning seconds into minutes and hours uses // and % all the time.'),
QC('What does this print?','print(6 / 2)',['3.0','3','6 / 2','2'],0,'/ always gives a float, even when it divides exactly.'),
QC('What does this print?','print(17 // 5, 17 % 5)',['3 2','3.4 2','3 3','2 3'],0,'17 ÷ 5 is 3 remainder 2. // gives the 3, % gives the 2.'),
T('f-strings','Put `f` before the quotes and write variables in `{curly brackets}`: Python swaps in their values. `{x:.1f}` rounds to 1 decimal place.','total = 3260\nprint(f"Total: {total} MW")\nprint(f"{total / 1000:.1f} GW")'),
QC('What does this print?','gw = 3.26\nprint(f"{gw:.1f} GW")',['3.3 GW','3.26 GW','3.2 GW','{gw:.1f} GW'],0,':.1f rounds to 1 decimal place, so 3.26 becomes 3.3.'),
PY({k:'fill',p:'Replace the `___` so the program works out the total power from the two variables.',code:'units = 2\nmw_per_unit = 1630\ntotal = ___\nprint(total, "MW")',
 tests:[{py:'assert "___" not in code, "Replace the ___ with your code."\nassert has("3260 MW"), "It should print 3260 MW."'},{rep:[['units = 2','units = 3']],py:'assert has("4890 MW"), "Use the variables, not numbers: with units = 3 it should print 4890 MW."'}],
 hints:['Multiply the two variables.','total = units * mw_per_unit'],sol:'units = 2\nmw_per_unit = 1630\ntotal = units * mw_per_unit\nprint(total, "MW")'}),
PY({k:'fix',p:'This crashes. Fix it so it prints `Minutes in a shift: 720`.',code:'hours = 12\nminutes = hours * 60\nprint("Minutes in a shift: " + minutes)',
 tests:[{py:'assert has("minutes in a shift", "720"), "It should print Minutes in a shift: 720"'}],
 hints:['You can\'t + text and a number together.','Use a comma instead of +, or wrap minutes in str().'],sol:'hours = 12\nminutes = hours * 60\nprint("Minutes in a shift:", minutes)'}),
PY({k:'write',p:'Sleep calculator. Ask for a **bedtime hour** (like 22) and a **wake-up hour** (like 7), in 24-hour time. Print how many hours of sleep that is.',code:'',out:'(typing 22, then 7)\n9',
 tests:[{in:['22','7'],py:'assert nums and nums[-1] == 9, "Bed at 22, up at 7 should give 9."'},{in:['21','6'],py:'assert nums and nums[-1] == 9, "Bed at 21, up at 6 should give 9."'},{in:['20','7'],py:'assert nums and nums[-1] == 11, "Bed at 20, up at 7 should give 11."'},{in:['23','6'],py:'assert nums and nums[-1] == 7, "Bed at 23, up at 6 should give 7."'}],
 hints:['First: how many hours from bedtime to midnight? That\'s 24 - bed.','Then add the wake-up hour: 24 - bed + wake'],sol:'bed = int(input("Bedtime hour? "))\nwake = int(input("Wake-up hour? "))\nprint(24 - bed + wake)'}),
PY({k:'write',bonus:1,p:'Ask for a number of seconds and print it as hours, minutes and seconds, like `2h 5m 10s`.',code:'',out:'(typing 7510)\n2h 5m 10s',
 tests:[{in:['7510'],py:'assert has("2h 5m 10s"), "7510 seconds should print 2h 5m 10s"'},{in:['3600'],py:'assert has("1h 0m 0s"), "3600 seconds should print 1h 0m 0s"'},{in:['59'],py:'assert has("0h 0m 59s"), "59 seconds should print 0h 0m 59s"'}],
 hints:['Hours: secs // 3600. What\'s left over: secs % 3600.','Minutes: left // 60. Seconds: left % 60. Then print(f"{h}h {m}m {s}s")'],sol:'secs = int(input("Seconds? "))\nh = secs // 3600\nleft = secs % 3600\nm = left // 60\ns = left % 60\nprint(f"{h}h {m}m {s}s")'})];

/* ---------------- Python, week 2 ---------------- */
L['py-2-0']=[
T('if makes decisions','`if` checks whether something is True. If it is, the indented lines under it run. Every if line ends with a colon `:`, and the lines it controls are indented 4 spaces.','temp = 330\nif temp > 320:\n    print("ALARM")\nprint("Logged")','Every alarm on a control-room panel is an if: when a reading crosses a setpoint, the alarm comes in.'),
QC('What does this print?','temp = 330\nif temp > 320:\n    print("ALARM")\nprint("Logged")',['ALARM\nLogged','ALARM','Logged','Nothing'],0,'330 > 320 is True, so ALARM prints. Logged isn\'t indented, so it always runs.'),
QC('And with 300?','temp = 300\nif temp > 320:\n    print("ALARM")\nprint("Logged")',['Logged','ALARM\nLogged','ALARM','Nothing'],0,'300 > 320 is False, so the indented line is skipped. Logged still runs.'),
T('elif and else','`elif` checks another condition when the ones above were False. `else` runs when nothing above was True. Python stops at the **first** True one.','if temp > 320:\n    print("HIGH")\nelif temp < 280:\n    print("LOW")\nelse:\n    print("Normal")'),
QC('temp is 275. What prints?','if temp > 320:\n    print("HIGH")\nelif temp < 280:\n    print("LOW")\nelse:\n    print("Normal")',['LOW','HIGH','Normal','LOW\nNormal'],0,'275 > 320 is False, 275 < 280 is True, so LOW. Once one branch runs, the rest are skipped.'),
Q('Which symbol checks whether two things are **equal**?',['==','=','!=','=>'],0,'= stores a value. == compares. != means "not equal".'),
O('Put the alarm program in order.',['temp = int(input("Temp: "))','if temp > 320:','    print("HIGH")','elif temp < 280:','    print("LOW")','else:','    print("Normal")'],'Each branch line ends with a colon, and the line it controls sits under it, indented.',1),
PY({k:'fix',p:'**Three bugs.** It should print `Exactly at the limit` when you type 320, and `Not at the limit` for anything else.',code:'temp = int(input("Temp: "))\nif temp = 320\n    print("Exactly at the limit")\nelse:\nprint("Not at the limit")',
 tests:[exact(['320'],['Exactly at the limit'],'Typing 320 should print only: Exactly at the limit'),exact(['300'],['Not at the limit'],'Typing 300 should print only: Not at the limit')],
 hints:['To compare, use == not =. And an if line ends with a colon.','The line under else: must be indented 4 spaces.'],sol:'temp = int(input("Temp: "))\nif temp == 320:\n    print("Exactly at the limit")\nelse:\n    print("Not at the limit")'}),
PY({k:'write',p:'Pressure alarm. Ask for the pressure (a whole number) and print exactly one message:\n• above 162: `PORV OPEN`\n• above 158: `HIGH PRESSURE`\n• below 150: `LOW PRESSURE`\n• otherwise: `NORMAL`',code:'',
 tests:[one(165,'PORV OPEN'),one(160,'HIGH PRESSURE'),one(162,'HIGH PRESSURE'),one(158,'NORMAL'),one(145,'LOW PRESSURE'),one(150,'NORMAL')],
 hints:['Order matters: check the biggest limit (162) first, or 165 would stop at "above 158".','if p > 162: ... elif p > 158: ... elif p < 150: ... else: ...'],sol:'p = int(input("Pressure: "))\nif p > 162:\n    print("PORV OPEN")\nelif p > 158:\n    print("HIGH PRESSURE")\nelif p < 150:\n    print("LOW PRESSURE")\nelse:\n    print("NORMAL")'}),
PY({k:'write',bonus:1,p:'Temperature alarm with four levels. Ask for the temperature and print one message: above 340 `CRITICAL`, above 320 `HIGH`, below 280 `LOW`, otherwise `Normal`.',code:'',
 tests:[one(345,'CRITICAL'),one(341,'CRITICAL'),one(340,'HIGH'),one(321,'HIGH'),one(250,'LOW'),one(300,'Normal')],
 hints:['Same pattern as the pressure alarm: biggest limit first.','if t > 340: ... elif t > 320: ... elif t < 280: ... else: ...'],sol:'t = int(input("Temp: "))\nif t > 340:\n    print("CRITICAL")\nelif t > 320:\n    print("HIGH")\nelif t < 280:\n    print("LOW")\nelse:\n    print("Normal")'})];

L['py-2-1']=[
T('for repeats','`for x in something:` runs the indented lines once for every item, with x holding each one in turn. `range(5)` gives 0, 1, 2, 3, 4: it starts at 0 and stops **before** 5.','for i in range(3):\n    print("Checking", i)','A PWR has four coolant loops: checking each one the same way is a loop.'),
QC('What does this print?','for i in range(3):\n    print(i)',['0\n1\n2','1\n2\n3','0\n1\n2\n3','3'],0,'range(3) is 0, 1, 2. It stops before 3.'),
T('range(start, stop, step)','`range(1, 5)` is 1, 2, 3, 4. `range(10, 0, -2)` counts down in 2s: 10, 8, 6, 4, 2. The stop number is never included.','for i in range(10, 0, -2):\n    print(i)'),
QC('What does this print (one per line)?','for i in range(2, 9, 3):\n    print(i)',['2 5 8','2 5','3 6 9','2 4 6 8'],0,'Start at 2 and add 3 each time: 2, 5, 8. 11 would pass the stop (9).'),
QC('How many times does Ping print?','for i in range(1, 6):\n    print("Ping")',['5','6','4','1'],0,'range(1, 6) is 1, 2, 3, 4, 5: five items.'),
PY({k:'fill',p:'Fill in `range()` so it counts down from 20 to 0, then prints Reactor online.',code:'for i in range(___, ___, ___):\n    print(i)\nprint("Reactor online")',
 tests:[{py:'assert "___" not in code, "Fill in all three gaps."\nwant = [str(i) for i in range(20, -1, -1)] + ["Reactor online"]\nassert lines == want, "It should print 20, 19, ... down to 0, then Reactor online. Yours starts: " + ", ".join(lines[:3])'}],
 hints:['Start at 20, and step -1 to count down.','The stop is never included, so to reach 0 the stop must be -1: range(20, -1, -1)'],sol:'for i in range(20, -1, -1):\n    print(i)\nprint("Reactor online")'}),
PY({k:'fix',p:'This should print the 7 times table from `1 x 7 = 7` to `12 x 7 = 84`. **Two bugs.**',code:'for n in range(1, 12):\nprint(n, "x 7 =", n * 7)',
 tests:[{py:'assert len(lines) == 12, "It should print 12 lines, not " + str(len(lines)) + "."\nassert lines[0] == "1 x 7 = 7" and lines[-1] == "12 x 7 = 84", "The first line should be 1 x 7 = 7 and the last 12 x 7 = 84."'}],
 hints:['The line inside the loop must be indented.','range(1, 12) stops at 11. To include 12, the stop must be 13.'],sol:'for n in range(1, 13):\n    print(n, "x 7 =", n * 7)'}),
PY({k:'write',p:'Use a **for loop** to print `Checking loop 1` up to `Checking loop 4`, then `All loops checked`.',code:'',out:'Checking loop 1\nChecking loop 2\nChecking loop 3\nChecking loop 4\nAll loops checked',
 tests:[{py:'assert uses("for"), "Use a for loop."\nassert code.count("print") <= 2, "Let the loop do the work: you only need two print() lines."\nassert lines == ["Checking loop 1", "Checking loop 2", "Checking loop 3", "Checking loop 4", "All loops checked"], "Check your output matches exactly."'}],
 hints:['range(1, 5) gives 1, 2, 3, 4.','for loop in range(1, 5):\n    print("Checking loop", loop)'],sol:'for loop in range(1, 5):\n    print("Checking loop", loop)\nprint("All loops checked")'}),
PY({k:'write',p:'Ask **how many readings** there are. Then use a loop to ask for each reading, and print the **total** at the end.',code:'',out:'(typing 3, then 100, 200, 300)\nTotal: 600',
 tests:[{in:['3','100','200','300'],py:'assert nums and nums[-1] == 600, "3 readings of 100, 200, 300 should give a total of 600."'},{in:['2','5','7'],py:'assert nums and nums[-1] == 12, "2 readings of 5 and 7 should give 12."'},{in:['1','42'],py:'assert nums and nums[-1] == 42, "1 reading of 42 should give 42."'}],
 hints:['Before the loop: total = 0. Then loop range(n) times.','Inside the loop: total = total + int(input("Reading? ")). After it: print the total.'],sol:'n = int(input("How many readings? "))\ntotal = 0\nfor i in range(n):\n    total = total + int(input("Reading? "))\nprint("Total:", total)'}),
PY({k:'write',bonus:1,p:'Print only the even numbers from 0 to 20, one per line, with **one** loop and without typing them out.',code:'',
 tests:[{py:'assert uses("for"), "Use a for loop."\nassert "18" not in code, "Don\'t type the numbers out: let range() do it."\nassert lines == [str(i) for i in range(0, 21, 2)], "It should print 0, 2, 4 ... 20."'}],
 hints:['range() can step in 2s.','range(0, 21, 2)'],sol:'for i in range(0, 21, 2):\n    print(i)'})];

L['py-2-2']=[
T('while repeats until something changes','`while condition:` keeps running the indented lines **as long as** the condition is True. Something inside has to change, or it loops for ever.','temp = 300\nwhile temp > 290:\n    temp = temp - 4\nprint("Cooled to", temp)','A cooldown is a while loop: keep lowering the temperature until you reach the target.'),
QC('What does this print?','temp = 300\nwhile temp > 290:\n    temp = temp - 4\nprint(temp)',['288','290','292','286'],0,'300 → 296 → 292 → 288. 288 > 290 is False, so it stops at 288.'),
T('break','`while True:` loops for ever, until a `break` jumps out. It\'s perfect for "keep going until the user types stop".','while True:\n    entry = input("Temp or stop: ")\n    if entry == "stop":\n        break\n    print("Logged", entry)'),
QC('What does this print?','n = 0\nwhile True:\n    n = n + 1\n    if n == 3:\n        break\nprint(n)',['3','2','4','It never stops'],0,'n goes 1, 2, 3. At 3 the break jumps out, so it prints 3.'),
Q('A while loop never stops. What\'s the most likely cause?',['Nothing inside the loop changes the condition','The loop has a print() in it','The condition uses >','The loop is indented'],0,'If nothing changes, a condition that starts True stays True for ever.'),
O('Put the monitor in order. It keeps asking until you type stop.',['while True:','    entry = input("Temp or stop: ")','    if entry == "stop":','        break','    print("Logged", entry)','print("Monitoring ended")'],'Check for stop straight after asking, before you use the value.',1),
PY({k:'fix',p:'This loops for ever (try ▶ Run). It should drop 10 degrees each time round and finish with `Safe at 300`.',code:'temp = 340\nwhile temp > 300:\n    print("Cooling...", temp)\nprint("Safe at", temp)',
 tests:[{py:'assert lines and lines[0] == "Cooling... 340", "The first line should be Cooling... 340"\nassert len([l for l in lines if l.startswith("Cooling")]) == 4, "It should print Cooling... 4 times (340, 330, 320, 310)."\nassert lines[-1] == "Safe at 300", "The last line should be Safe at 300"'}],
 hints:['Nothing inside the loop changes temp.','Add temp = temp - 10 inside the loop (indented).'],sol:'temp = 340\nwhile temp > 300:\n    print("Cooling...", temp)\n    temp = temp - 10\nprint("Safe at", temp)'}),
PY({k:'write',p:'Keep asking for temperatures until the user types `stop`. Print `ALARM` for any reading above 320. When they stop, print `Alarms: N`.',code:'',out:'(typing 330, 300, 325, stop)\nALARM\nALARM\nAlarms: 2',
 tests:[{in:['330','300','325','stop'],py:'assert lines and "alarm" in lines[-1].lower() and nums and nums[-1] == 2, "330, 300, 325 then stop should end with Alarms: 2"\nassert low.count("alarm") == 3, "It should print ALARM twice, then Alarms: 2."'},{in:['stop'],py:'assert nums and nums[-1] == 0, "Typing stop straight away should print Alarms: 0"'},{in:['400','stop'],py:'assert nums and nums[-1] == 1, "400 then stop should end with Alarms: 1"'}],
 hints:['Start with alarms = 0 before the loop, and add 1 each time you print ALARM.','Don\'t forget int() before comparing with 320, and print the count after the loop.'],sol:'alarms = 0\nwhile True:\n    entry = input("Temp or stop: ")\n    if entry == "stop":\n        break\n    if int(entry) > 320:\n        print("ALARM")\n        alarms = alarms + 1\nprint("Alarms:", alarms)'}),
PY({k:'write',bonus:1,p:'Keep asking for temperatures until `stop`, then print `Highest: X`, the biggest reading typed.',code:'',
 tests:[{in:['300','345','310','stop'],py:'assert nums and nums[-1] == 345, "300, 345, 310 should give Highest: 345"'},{in:['290','stop'],py:'assert nums and nums[-1] == 290, "Just 290 should give Highest: 290"'}],
 hints:['Keep a variable for the highest so far. Start it at 0 or None.','Each reading: if t > highest: highest = t'],sol:'highest = 0\nwhile True:\n    entry = input("Temp or stop: ")\n    if entry == "stop":\n        break\n    t = int(entry)\n    if t > highest:\n        highest = t\nprint("Highest:", highest)'})];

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
T('Why a phonetic alphabet?','Over a radio or a noisy plant, B, D, P and E all sound alike. So every letter gets a word that can\'t be mixed up:\n**A** Alfa · **B** Bravo · **C** Charlie · **D** Delta · **E** Echo · **F** Foxtrot · **G** Golf · **H** Hotel · **I** India · **J** Juliett · **K** Kilo · **L** Lima · **M** Mike',null,'Operators read labels like 2SI-8801A to each other all shift. One wrong letter is the wrong valve.'),
Q('What\'s the phonetic word for **D**?',['Delta','Dog','David','Dixie'],0,'D is Delta. Everyday words like Dog aren\'t used, because everyone has to say the same word.'),
Q('Which letter is **Hotel**?',['H','O','T','E'],0,'Hotel is H.'),
Q('What\'s the word for **J**?',['Juliett','Jack','Jupiter','Joker'],0,'Juliett (spelt with two Ts in the official alphabet, but one is fine here).'),
TP('Type **K** in phonetics.','K'),
Q('Spot the mistake: "Bravo, Echo, Golf, Charlie, Mary".',['Mary should be Mike','Golf should be Gamma','Echo should be Egg','Nothing is wrong'],0,'M is Mike.'),
TP('Spell **BAD** in phonetics.','BAD'),
O('Put these in alphabet order.',['Alfa','Charlie','Foxtrot','India','Lima'],'A, C, F, I, L.'),
TP('Spell **FIG** in phonetics.','FIG'),
TP('Spell **HELM** in phonetics.','HELM')];
L['cm-1-1']=[
T('N to Z','**N** November · **O** Oscar · **P** Papa · **Q** Quebec · **R** Romeo · **S** Sierra · **T** Tango · **U** Uniform · **V** Victor · **W** Whiskey · **X** X-ray · **Y** Yankee · **Z** Zulu'),
Q('What\'s the word for **R**?',['Romeo','Robert','Rose','Radio'],0,'R is Romeo.'),
Q('Which letter is **Sierra**?',['S','C','Z','X'],0,'Sierra is S.'),
Q('**Q** is...',['Quebec','Queen','Quiet','Quarter'],0,'Q is Quebec.'),
TP('Type **X** in phonetics.','X'),
QC('What word does this spell?','Papa Uniform Mike Papa',['PUMP','PUNT','BUMP','PUMA'],0,'Papa P, Uniform U, Mike M, Papa P.'),
TP('Spell **TOP** in phonetics.','TOP'),
TP('Spell **WRY** in phonetics.','WRY'),
TP('Spell **VALVE** in phonetics.','VALVE')];
L['cm-1-2']=[
T('Three-way communication','1. The **sender** gives the order.\n2. The **receiver** repeats it back, word for word, numbers and units included.\n3. The sender confirms **"That\'s correct"**, or corrects it. Only then is it carried out.','CRS: "Reduce load to 950 megawatts."\nRO:  "Reduce load to 950 megawatts."\nCRS: "That\'s correct."','It\'s the rule in every UK control room. It catches wrong-valve and wrong-number errors before they happen.'),
O('Put three-way communication in order.',['Sender gives the instruction','Receiver repeats it back, word for word','Sender says "That\'s correct"','Receiver carries it out']),
Q('CRS: "Open valve 452." Which reply is a proper repeat-back?',['"Open valve four-five-two."','"Got it."','"Opening now."','"Valve 452, yep."'],0,'A repeat-back says the whole instruction back, number included.'),
Q('RO repeats back "Reduce load to 905 megawatts", but the order was 950. What should the CRS say?',['"Wrong. Reduce load to 950 megawatts."','"That\'s correct."','Nothing: let it go','"Close enough."'],0,'The sender listens to the repeat-back and corrects any mistake before anything happens.'),
TW('The CRS says: **"Start pump 2A."** Type your repeat-back.',{need:[K(['start'],'Say the action: start.'),K(['pump'],'Say what: pump.'),K(['2a','2 a','two alfa','two alpha','two a'],'Repeat the pump number exactly: 2A.')],ban:[GOTIT],ans:'"Start pump 2A."'}),
TW('The CRS says: **"Reduce reactor power to 80 percent."** Type your repeat-back.',{need:[K(['reduc'],'Say the action: reduce.'),K(['power'],'Say what: reactor power.'),K(['80','eight zero','eighty'],'Repeat the number exactly: 80.'),K(['percent'],'Include the unit: percent.')],ban:[GOTIT],ans:'"Reduce reactor power to 80 percent."'}),
Q('Why does the receiver repeat numbers back exactly?',['So the sender can catch a misheard number before it\'s acted on','Because it sounds professional','To fill the silence','So the receiver remembers it'],0,'Mishearing 15 as 50 is easy. The repeat-back gives the sender a chance to catch it.')];
L['cm-1-3']=[
T('Spelling codes fast','Read codes in chunks: letters as phonetic words, digits one at a time. Say "dash" for a hyphen. Calm and steady beats fast and wrong.',null,'3RC-152 → "Three Romeo Charlie dash One Five Two."'),
TP('Spell **2SI** (the digit as a word, then the letters).','2SI'),
Q('How do operators say the digit **9** on the radio?',['Niner','Nine','Nein','Ninety'],0,'"Niner", so it isn\'t confused with "five" or the German "nein".'),
TP('Spell **RCS4**.','RCS4'),
QC('What does this spell?','Kilo Lima Mike Two',['KLM2','KLN2','CLM2','KLM-Z'],0,'Kilo K, Lima L, Mike M, Two 2.'),
TP('Spell **QX7**.','QX7'),
TP('Spell **WP-9** (say "dash" for the hyphen).','WP-9'),
TP('Spell **J3VZ**.','J3VZ')];
L['cm-1-4']=[
T('Speed run','Six codes, straight in. Get a run going, and if you slip, breathe and carry on. Staying calm under pressure is the real skill.'),
TP('**MZ4**','MZ4'),TP('**HOT**','HOT'),TP('**J8V**','J8V'),
Q('Which is the correct way to say **B9**?',['Bravo Niner','Bee Nine','Bravo Nine','Boy Niner'],0,'Bravo for B, Niner for 9.'),
TP('**YUK**','YUK'),TP('**5DX**','5DX'),TP('**CPL-0**','CPL-0')];

/* ---------------- Comms, week 2 ---------------- */
L['cm-2-0']=[
T('WHAT, HOW, WHY','A clear explanation has a shape:\n**WHAT** it is (one sentence)\n**HOW** it works (two or three steps)\n**WHY** it matters (one sentence)\nAbout 130 to 160 words fills a minute.',null,'"A control rod absorbs neutrons. Pushing it in slows the chain reaction; pulling it out speeds it up. That\'s how operators control power."'),
O('Put this explainer in WHAT, HOW, WHY order.',['A fuse is a thin wire inside a plug.','If too much current flows, the wire heats up and melts.','That breaks the circuit and stops the current.','It matters because it stops wires overheating and starting a fire.']),
Q('Which is the best opening sentence for explaining a transformer?',['"A transformer changes the voltage of an alternating current."','"So basically it\'s like, um, a thing with coils."','"Transformers are really interesting and I like them."','"There are two types of transformer."'],0,'Start with WHAT it is, in one clear sentence.'),
Q('About how many words fill 60 seconds of speaking?',['130 to 160','40 to 60','300 to 350','About 1,000'],0,'Most people speak at about 130 to 160 words a minute.'),
Q('Spot the problem: "Basically, like, the turbine kind of spins and stuff."',['Filler words and vague language','It\'s too long','It uses a technical word','Nothing'],0,'Cut "basically", "like", "kind of" and "and stuff", and say exactly what happens.'),
TW('Write a **WHY** sentence for: "A control rod absorbs neutrons."',{min:6,need:[K(['because','so ','matters','important','means','lets','allows','helps','control','stop','safe'],'Say why it matters, e.g. "...so operators can control the reactor\'s power."')],ans:'"That matters because it lets operators control the reactor\'s power."'}),
TW('Rewrite without the fillers: "Um, so basically the pump, like, moves the water round."',{min:4,need:[K(['pump'],'Keep the subject: the pump.'),K(['water'],'Keep what it moves: the water.')],ban:[FILL],ans:'"The pump moves the water round the circuit."'})];
L['cm-2-1']=[
T('Review like a pro','Record, play it back, score it, and fix **one** thing at a time. Were the numbers clear? Any fillers? Was the order sensible? Simulator assessments are debriefed the same way.'),
O('Put the review loop in order.',['Record yourself','Play it back','Score it: clarity, fillers, order','Pick one thing to fix','Record again']),
Q('You played back your explainer and counted 7 "ums". What\'s the best fix?',['Pause silently instead of saying um','Speak faster so there\'s no time for ums','Write a longer script','Skip the playback next time'],0,'A short silent pause sounds confident. "Um" sounds unsure.'),
Q('Spot the mistake: re-recording straight away without listening to the first take.',['You can\'t fix what you haven\'t heard','Re-recording is never useful','It wastes phone storage','Nothing is wrong'],0,'Always replay and pick one thing to improve.'),
Q('Which feedback note is most useful?',['"Say the numbers more slowly: 1630 sounded like 1613."','"It was fine."','"Be better."','"Too many words."'],0,'Good feedback is specific and says exactly what to change.'),
TW('Count the fillers and type the number: "Um, the reactor, like, makes heat, and, um, basically that boils water."',{min:1,need:[K(['4','four'],'Count again: um, like, um, basically.')],ans:'4 (um, like, um, basically)'}),
TW('Write one specific improvement note for a recording where the numbers were rushed.',{min:4,need:[K(['slow','pause','clear','each digit','digit by digit','one at a time'],'Say exactly what to change, e.g. "Slow down and say each digit clearly."')],ans:'"Slow down on numbers and say each digit clearly."'})];
L['cm-2-2']=[
T('Asking one clear question','Say **who** you\'re asking, ask **one** thing, and say **why** if it helps. Don\'t stack questions.',null,'"CRS, can I confirm the target Tavg is 307 degrees before I dilute?"'),
Q('Which is the clearest question?',['"Miss, why does current stay the same in a series circuit?"','"Is it the current or the voltage or both, and why?"','"I don\'t get any of this."','"Can you explain everything again?"'],0,'One specific question, aimed at one person.'),
Q('Spot the problem: "Is the pump running and should I start the other one and what about the valve?"',['Three questions at once','It\'s too polite','It doesn\'t mention a number','Nothing'],0,'Split them up and ask the most important one first.'),
O('Build a clear question.',['"CRS,"','"can I confirm the boron is 1200 ppm"','"before I start dilution?"'],'Who, what, why.'),
TW('Turn this into **one** clear question: "Um, the homework, like, is it due, or what, and which pages?"',{min:4,oneq:1,need:[K(['homework'],'Mention the homework.'),K(['when','due','which','what'],'Ask the one thing you most need to know, e.g. when it\'s due.')],ban:[FILL],ans:'"Sir, when is the homework due?"'}),
TW('Write a question you\'ll ask a teacher tomorrow about something you\'re unsure of. One question, ending with a question mark.',{min:6,oneq:1,ban:[FILL],ans:'"Miss, why does current stay the same all the way round a series circuit?"'})];
L['cm-2-3']=[
T('Second takes','A second take should fix the biggest problem from the first one. Play them back to back and name what got better.'),
Q('Take 1 had rushed numbers. What should take 2 focus on?',['Saying numbers slowly and clearly','Adding more jokes','Making it longer','Changing the topic'],0,'Fix the biggest problem first.'),
Q('Which shows take 2 really improved?',['Fewer fillers and every number clear','It was louder','It was 3 minutes long','It used more technical words'],0,'Clear and accurate beats long and loud.'),
TW('Write how you\'d **say** "1630 MW" clearly over a radio.',{min:3,need:[K(['one six three zero'],'Say each digit on its own: one six three zero.'),K(['megawatt'],'Say the unit in full: megawatts.')],ans:'"One six three zero megawatts."'}),
O('Order a strong explainer.',['WHAT it is','HOW it works','WHY it matters']),
Q('Spot the mistake: "The pressure is, um, one five eight... no wait, one five five bar."',['The number was corrected halfway: check it first, then say it once','Bar is the wrong unit','It\'s too short','Nothing'],0,'Check the reading, then say it once, clearly.')];
L['cm-2-4']=[
T('Explaining code without code words','People who don\'t code don\'t know "if", "loop" or "variable". Swap them for everyday words: a **variable** is a labelled box, an **if** is "when this happens, do that", a **loop** is "keep doing this".'),
QC('Best plain-English version of this?','if temp > 320:\n    print("ALARM")',['"When the temperature goes over 320, it shows an alarm."','"If temp greater than 320, print alarm."','"It runs an if statement on the temp variable."','"It checks a Boolean."'],0,'No code words, and it says what happens.'),
Q('Best plain-English version of a `while True` monitor loop?',['"It keeps asking for readings until you type stop."','"It loops while True."','"It\'s an infinite while loop with a break."','"It iterates."'],0,'Describe what the person sees, not the code.'),
TW('Explain `total = units * mw_per_unit` with no code words.',{min:5,need:[K(['multipl','times','total'],'Say what it works out, e.g. "It multiplies the number of reactors by..."')],ban:[K(['variable','int','asterisk','equals sign'],'No code words! Say it in everyday language.')],ans:'"It works out the total power by multiplying the number of reactors by the power of each one."'}),
O('Order an explanation of your alarm program.',['What it does: watches the temperature','How: asks for a reading and compares it with the limits','What you see: Normal, Warning or ALARM']),
Q('How do you check someone understood your explanation?',['Ask them to explain it back','Ask "Did you understand?"','Repeat it louder','Show them the code'],0,'If they can explain it back, it worked.')];

/* ---------------- Comms, week 3 ---------------- */
L['cm-3-0']=[
T('Teaching with examples','People learn from everyday examples. Link the new idea to something they already know, then check with a question.',null,'"Resistance is like a narrow pipe: water flows more slowly through it."'),
Q('Best everyday example for **electric current**?',['Water flowing through a pipe','A dog barking','A loud song','A cold day'],0,'Flow through a pipe matches flow through a wire.'),
Q('Best way to check someone understood?',['Ask them a question about it','Ask "Got it?"','Talk for longer','Move on quickly'],0,'"Got it?" nearly always gets a yes, even when they haven\'t.'),
O('Order a 5-minute teach.',['Say what you\'ll teach','Give an everyday example','Explain how it works','Ask a check question']),
Q('Spot the problem when teaching a beginner: "Fission is when a U-235 nucleus absorbs a thermal neutron, causing scission into fission products with prompt neutron emission."',['Too much jargon for a beginner','Too short','It\'s factually wrong','Nothing'],0,'Start simple: "A big atom splits in two and releases energy."'),
TW('Write an everyday example for a **control rod** (it soaks up neutrons to slow the reaction).',{min:6,need:[K(['like','as if','similar','just as','imagine','same as'],'Compare it with something everyday: "It\'s like..."')],ans:'"It\'s like a sponge soaking up water: the more you push in, the more it soaks up and the slower it gets."'}),
TW('Write a check question you\'d ask after teaching what a fuse does.',{min:4,oneq:1,need:[K(['fuse','melt','current','wire'],'Make it about the fuse.')],ans:'"So what happens to the fuse if too much current flows?"'})];
L['cm-3-1']=[
T('Instructions anyone can follow','Good procedures: numbered steps, one action per step, each starting with a verb, exact amounts. If someone follows it word for word and it fails, the procedure is wrong, not them.'),
O('Order the toast procedure.',['Take a slice of bread out of the bag','Put it in the toaster slot','Push the lever down','Wait until it pops up','Take the toast out carefully']),
Q('Which step is best written?',['"Push the toaster lever down until it clicks."','"Do the toaster thing."','"Toast it."','"Get the bread sorted, toasted and buttered."'],0,'One clear action, starting with a verb, with a clear finish point.'),
Q('Spot the problem: "3. Add some water and stuff."',['"Some" and "stuff" are vague: say exactly how much of what','It should be step 4','It starts with a verb','Nothing'],0,'Procedures need exact amounts.'),
Q('Why must a plant procedure work for anyone?',['Different operators on different shifts must get the same result','So it looks professional','So it can be shorter','Only experts read them'],0,'The same steps, the same result, every time.'),
TW('Rewrite as one clear step: "sort out the kettle".',{min:3,need:[K(['fill','switch','turn','press','put','pour','boil'],'Start with a clear action verb, like Fill or Switch on.'),K(['kettle'],'Mention the kettle.')],ban:[K(['sort','stuff','thing'],'Avoid vague words like sort, stuff and thing.')],ans:'"Fill the kettle to the 1-cup line and switch it on."'}),
TW('Write step 1 of "how to send a text", starting with a verb.',{min:3,need:[K(['open','unlock','tap','press','pick','select','click','go','swipe'],'Start with a verb like Open or Unlock.')],ans:'"Unlock your phone and open the Messages app."'})];
L['cm-3-2']=[
T('Active listening','Don\'t interrupt. Before you reply, sum up what they said in one sentence: "So you\'re saying...". It proves you heard them and catches misunderstandings early.'),
Q('Your friend says: "I\'m stressed because I\'ve got three tests this week." Best active-listening reply?',['"So you\'ve got three tests this week and it\'s stressing you out."','"I had four tests last month."','"Just revise."','"Tests are easy."'],0,'Sum up first, then help.'),
Q('Which is a sign of active listening?',['Summing up what they said before replying','Planning your answer while they talk','Looking at your phone','Finishing their sentences'],0,'Summing up shows you heard them.'),
Q('At handover the outgoing operator says "Pump 2B is vibrating, keep an eye on it." Best reply?',['"So pump 2B is vibrating and I need to watch it."','"OK."','"Pumps always vibrate."','"Which one?" (after they\'d said it)'],0,'Repeat back the key point.'),
TW('Sum this up: "The bus was late, so I missed the start of the test, and now I have to resit it on Friday."',{min:5,need:[K(['so you','youre saying','you are saying','sounds like'],'Start with "So you..." to show you\'re summing up.'),K(['resit','friday','test'],'Include the key point: the resit on Friday.')],ans:'"So you missed the start of the test because of the bus, and now you\'re resitting it on Friday."'}),
O('Order a good listening reply.',['Let them finish','Sum up what they said','Check you got it right','Then give your reply']),
TW('Sum up this handover: "Tavg is steady at 307, but the boron sample is overdue, so chase chemistry."',{min:5,need:[K(['boron'],'The key action is about the boron sample.'),K(['chemistry','chase','overdue'],'Say what to do: chase chemistry.')],ans:'"So Tavg is steady at 307, and I need to chase chemistry for the overdue boron sample."'})];
L['cm-3-3']=[
T('Numbers on the radio','Say numbers digit by digit: 452 is "Four Five Two". 9 is **Niner**. 0 is **Zero**, never "oh". A decimal point is "decimal": 3.5 is "Three decimal Five".',null,'1630 → "One Six Three Zero"'),
Q('How is **905** said on the radio?',['Niner Zero Five','Nine hundred and five','Nine oh five','Ninety-five'],0,'Digit by digit, with Niner and Zero.'),
TP('Say **452** the operator way.','452'),
TP('Say **1609**.','1609'),
Q('Why "Niner" and not "nine"?',['Nine can sound like five (or the German "nein") on a bad line','It\'s shorter','It\'s older','Nine is rude'],0,'Every word has to be impossible to mishear.'),
TP('Say **3.5** the operator way.','3.5'),
TP('Read this number: **07009**.','07009')];
L['cm-3-4']=[
T('Hosting a quiz like an operator','Read each question clearly, pause, then **repeat back** the answer before you mark it: "You said neutron. That\'s correct." It\'s the same discipline as three-way communication.'),
Q('A contestant says "watt". What should the host say?',['"You said watt. That\'s correct."','"Yep."','"Next!"','"Hmm, maybe."'],0,'Repeat back, then confirm.'),
O('Order each quiz round.',['Read the question clearly','Pause for the answer','Repeat back their answer','Say correct, or give the right answer']),
Q('A contestant mumbles. Best move?',['"Say again?", then repeat back what you hear','Guess what they meant','Mark it wrong','Move on'],0,'"Say again" is the standard radio phrase for "please repeat".'),
TW('A contestant answers "proton" to "What particle has no charge?". Type what the host says.',{min:4,need:[K(['proton'],'Repeat back what they said: proton.'),K(['neutron'],'Give the right answer: neutron.')],ans:'"You said proton. That\'s not right: the answer is neutron."'}),
Q('Which radio phrase asks someone to repeat?',['Say again','Over and out','Roger that','Affirmative'],0,'"Say again." Never "repeat", which can mean something else on military radio.')];

/* ---------------- Comms, week 4 ---------------- */
L['cm-4-0']=[
T('Writing procedures','Number each step and start it with a verb: **Check**, **Insert**, **Confirm**, **Record**. One action per step, most urgent action first.'),
O('Order the HIGH ALARM procedure.',['Check the temperature reading','Insert control rods','Confirm the temperature is falling','Record the alarm in the log']),
Q('Which is a properly written step?',['"Insert control rods until temperature falls below 320 °C."','"Rods in, probably."','"Do something about the temperature."','"Insert rods and then maybe check stuff and log it."'],0,'A verb, one action, and a clear finish point.'),
Q('Spot the problem: "4. Check the pressure and close valve 3 and inform the CRS."',['Three actions in one step: split them','It starts with a verb','It\'s numbered','Nothing'],0,'One action per step makes it easy to tick off.'),
TW('Write a step telling someone to log the alarm, starting with a verb.',{min:3,need:[K(['record','log','write','note'],'Start with a verb like Record or Log.'),K(['alarm'],'Say what to record: the alarm.')],ans:'"Record the alarm and the time in the shift log."'}),
TW('Write step 1 for a **LOW temperature** alarm, starting with a verb.',{min:3,need:[K(['check','confirm','verify','read'],'Start by checking the reading.'),K(['temp','reading'],'Say what to check: the temperature.')],ans:'"Check the temperature reading on the display."'})];
L['cm-4-1']=[
T('Handover: three things','A good handover covers **what happened**, **what\'s still open** and **what to watch**. Then the incoming operator repeats back the key point.',null,'"Quiet shift. Pump 2B was swapped to 2A at 03:00. The boron sample is still due. Watch 2B\'s vibration."'),
O('Order a handover.',['What happened on the shift','What is still open','What to watch','Incoming operator repeats back the key point']),
Q('Which is the "still open" part?',['"The boron sample is still due."','"It was a quiet shift."','"Watch pump 2B\'s vibration."','"Hello, I\'m off now."'],0,'Still open means not finished yet.'),
Q('The incoming operator should...',['Repeat back the key point','Say "cool" and sit down','Ask for a full history of the week','Start a new task straight away'],0,'Repeating back proves the handover landed.'),
TW('Write a 1 to 2 sentence handover of your school day: what happened, one thing still open, and one thing to watch.',{min:12,need:[K(['still','due','open','need to','have to','havent','tomorrow','left to'],'Include something still open, like homework that\'s due.'),K(['watch','keep an eye','careful','remember','look out'],'Include something to watch.')],ans:'"Normal day: maths test went fine. My physics homework is still due Thursday. Watch out: PE is moved to period 1 tomorrow."'}),
TW('The handover says "Watch pump 2B\'s vibration." Type your repeat-back.',{min:3,need:[K(['2b','2 b','two bravo'],'Repeat the pump: 2B.'),K(['vibrat'],'Repeat what to watch: the vibration.')],ban:[GOTIT],ans:'"Watch pump 2B\'s vibration."'})];
L['cm-4-2']=[
T('Orders in a drill','Every order gets the three-way treatment: "Insert control rods." "Inserting control rods." "Correct." Short, exact phrases.'),
Q('CRS: "Trip the reactor." Best reply?',['"Tripping the reactor."','"OK!"','"On it."','"Are you sure?"'],0,'Repeat back the action.'),
O('Order the drill exchange.',['CRS: "Insert control rods."','RO: "Inserting control rods."','CRS: "Correct."','RO inserts the rods and reports "Rods inserted."']),
TW('CRS: **"Reduce turbine load to 600 megawatts."** Your repeat-back:',{min:4,need:[K(['reduc'],'Say the action: reduce.'),K(['turbine'],'Say what: turbine load.'),K(['600','six zero zero','six hundred'],'Repeat the number exactly: 600.'),K(['megawatt','mw'],'Include the unit: megawatts.')],ban:[GOTIT],ans:'"Reduce turbine load to 600 megawatts."'}),
Q('You repeat back "Close valve 3", but the order was valve 8. The CRS says "Wrong, valve eight." What next?',['Repeat back "Close valve eight" and wait for "Correct"','Close valve 3 anyway','Close both valves','Ignore it'],0,'A correction gets its own repeat-back.'),
TW('Report back after inserting rods. The temperature is now 312 °C.',{min:4,need:[K(['rods'],'Say what you did: rods inserted.'),K(['312','three one two'],'Include the reading: 312.')],ans:'"Rods inserted. Temperature now three one two degrees and falling."'})];
L['cm-4-3']=[
T('A 2-minute demo','Three parts: **what it does**, **how it works**, **what you\'d add next**. Rehearse against a timer, end on a clear line, then invite a question.'),
O('Order your demo.',['What the program does','How it works (show it running)','What you would add next','Invite one question']),
Q('Best opening line for a demo?',['"This program simulates a reactor and warns the operator when it overheats."','"So yeah, um, here\'s some code."','"I didn\'t have much time, sorry."','"Python is a programming language."'],0,'Start with what it does, in one sentence.'),
Q('You\'re at 1:50 and still explaining loops. Best move?',['Skip to your closing line','Speed up and cram everything in','Start again','Stop without a conclusion'],0,'Finishing on time with a clear ending beats covering everything.'),
TW('Write one "what I\'d add next" sentence for your reactor monitor.',{min:6,need:[K(['add','next','would','improve','could','want'],'Say what you\'d add next: "Next I\'d add..."')],ans:'"Next I\'d add a graph of the temperature so trends are easy to spot."'}),
TW('Write your opening line: what does your program do? (one sentence)',{min:6,need:[K(['reactor','temperature','monitor','alarm','simulat'],'Say what it does, e.g. it monitors reactor temperature.')],ban:[FILL],ans:'"This program simulates a reactor and warns the operator when it overheats."'})];
L['cm-4-4']=[
T('Presenting and taking questions','Stand still, look up, slow down. When a question comes: repeat or rephrase it, answer briefly, and check they\'re happy. If you don\'t know, say so and say how you\'d find out.'),
Q('Someone asks "What happens if it gets really hot?" Best start?',['"Good question: what happens when it gets really hot. It..."','"Uh, dunno."','"I already said."','"That\'s not important."'],0,'Rephrasing shows you heard it and gives you a second to think.'),
Q('You don\'t know the answer. Best reply?',['"I\'m not sure, but I\'d find out by testing it. I\'ll get back to you."','Make something up','"No idea." and move on','"That\'s a silly question."'],0,'Honest, with a plan.'),
O('Order answering a question.',['Repeat or rephrase the question','Give a short answer','Check they\'re happy with it']),
TW('Rephrase this question to show you heard it: "Why did you use a while loop?"',{min:4,need:[K(['while'],'Repeat the key part: the while loop.'),K(['why','reason','you asked','want to know','question'],'Show it\'s their question: "Why a while loop?..."')],ans:'"Why did I use a while loop? Because..."'}),
Q('Why is this project good to mention in a work experience interview?',['It shows you can build something and explain it clearly','It\'s long','It uses Python','Interviewers like reactors'],0,'Doing and explaining: exactly what operators do.')];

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
 ov.innerHTML='<div class="lp-top"><button type="button" class="lp-x" aria-label="Quit lesson">✕</button><div class="lp-bar"><i></i></div><span class="lp-combo" aria-live="polite"></span><span class="lp-xp"></span></div>'+
  '<div class="lp-scroll"><div class="lp-body"></div></div>'+
  '<div class="lp-foot"><div class="lp-fbw"><div class="lp-fb" aria-live="polite"></div><div class="lp-btns"><button type="button" class="lp-hint" hidden>💡 Hint</button><button type="button" class="lp-skip" hidden>Skip</button><button type="button" class="btn primary lp-main">Continue</button></div></div></div>';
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
function comboUI(){var c=q('.lp-combo');c.textContent=P.combo>=2?'🔥 '+P.combo:'';c.classList.toggle('hot',P.combo>=3)}
function gotRight(c){var first=!P.st.tries&&!P.st.hint&&!P.st.rev;if(!c.bonus){if(!P.second)P.asked++;if(first&&!P.second)P.right++}
 if(first){P.combo++;if(P.combo>P.best)P.best=P.combo;award(c.t==='P'?(c.bonus?10:6):3);if(P.combo>0&&P.combo%3===0){award(3);toastIn('🔥 '+P.combo+' in a row! +3 XP')}}
 else{if(P.second)award(1);P.combo=0}
 comboUI();sfx(first?(P.combo%3===0?'combo':'ok'):'ok',P.combo)}
function gotWrong(c){P.combo=0;comboUI();sfx('bad');if(!P.second&&!c.bonus&&(c.t==='Q'||c.t==='O'||c.t==='Y')&&P.redo.indexOf(c)<0)P.redo.push(c)}
function revealed(c){if(!c.bonus&&!P.second)P.asked++;P.combo=0;comboUI()}
function toastIn(t){var d=document.createElement('div');d.className='lp-pop';d.textContent=t;P.ov.appendChild(d);setTimeout(function(){d.remove()},1600)}
function next(){P.i++;if(P.i>=P.cards.length){if(!P.second&&P.redo.length){P.second=true;P.cards=P.cards.concat(P.redo.map(function(c){var x={};for(var k in c)x[k]=c[k];x._again=1;return x}));show();return}finish()}else show()}
function kicker(c){if(c._again)return 'Second chance';if(c.t==='T')return 'Learn';if(c.t==='Q')return c.mono?'Predict':'Question';if(c.t==='O')return c.mono?'Arrange the code':'Put in order';if(c.t==='Y')return c.ph?'Say it in phonetics':'Type it';return (c.bonus?'⭐ Bonus · ':'')+TAG[c.k]}
function show(){var c=P.cards[P.i],b=q('.lp-body');q('.lp-bar i').style.width=(Math.min(P.i,P.cards.length)/P.cards.length*100)+'%';
 b.innerHTML='<div class="lp-kick">'+esc(kicker(c))+'</div>';q('.lp-scroll').scrollTop=0;foot('','','');hintBtn();skipBtn();P.st={tries:0,hint:0,rev:0};P.onEng=null;
 ({T:rT,Q:rQ,O:rO,Y:rY,P:rP})[c.t](c,b);
 var f=b.querySelector('input:not([disabled]),textarea');if(f&&c.t!=='P')setTimeout(function(){try{f.focus({preventScroll:true})}catch(_){}},60)}

function rT(c,b){b.insertAdjacentHTML('beforeend','<h2 class="lp-h">'+esc(c.h)+'</h2>'+(c.b?'<p class="lp-p">'+md(c.b)+'</p>':'')+(c.code?(/[=:()]/.test(c.code)&&P.s.kind==='py'?codeBox(c.code):'<div class="lp-quote">'+md(c.code)+'</div>'):'')+(c.why?'<p class="lp-why">⚛ '+md(c.why)+'</p>':''));mainBtn('Continue',next)}

function rQ(c,b){b.insertAdjacentHTML('beforeend','<p class="lp-q">'+md(c.p)+'</p>'+(c.code?(P.s.kind==='py'?codeBox(c.code):'<div class="lp-quote">'+md(c.code)+'</div>'):'')+'<div class="lp-opts"></div>');
 var box=b.querySelector('.lp-opts'),order=shuf(c.o.map(function(_,i){return i})),sel=-1,lock=false,btns={};
 order.forEach(function(k,n){var o=document.createElement('button');o.type='button';o.className='lp-opt'+(c.mono?' mono':'');o.innerHTML='<span class="k">'+(n+1)+'</span><span class="t">'+(c.mono?esc(c.o[k]).replace(/\n/g,'<br>'):md(c.o[k]))+'</span>';box.appendChild(o);btns[k]=o;
  o.onclick=function(){if(lock||o.disabled)return;sel=k;for(var j in btns)btns[j].classList.toggle('sel',+j===k);mainBtn('Check',check)}});
 mainBtn('Check',check,true);
 hintBtn('💡 Hint',function(){if(lock)return;P.st.hint=1;var w=shuf(c.o.map(function(_,i){return i}).filter(function(i){return i!==c.a&&!btns[i].disabled}));if(w.length>1){var x=w[0];btns[x].disabled=true;btns[x].classList.add('xout');btns[x].classList.remove('sel');if(sel===x){sel=-1;mainBtn('Check',check,true)}}foot('',c.hint?'Hint':'','<div>'+(c.hint?md(c.hint):'I\'ve crossed one wrong answer out.')+'</div>');hintBtn()});
 function check(){if(sel<0||lock)return;if(sel===c.a){lock=true;btns[sel].classList.remove('sel');btns[sel].classList.add('right');gotRight(c);foot('ok',praise(),c.e?md(c.e):'');hintBtn();mainBtn('Continue',next)}
  else{P.st.tries++;gotWrong(c);btns[sel].classList.remove('sel');btns[sel].classList.add('wrong');btns[sel].disabled=true;sel=-1;
   if(P.st.tries>=2){lock=true;btns[c.a].classList.add('right');revealed(c);foot('no','Here\'s the answer',c.e?md(c.e):'');hintBtn();mainBtn('Continue',next)}
   else{foot('no','Not quite',c.hint?'Hint: '+md(c.hint):'Have another go.');mainBtn('Check',check,true)}}}}
function praise(){return P.combo>=3?['On fire!','Unstoppable!','Combo!'][P.combo%3]:PRAISE[Math.floor(Math.random()*PRAISE.length)]}

function rO(c,b){b.insertAdjacentHTML('beforeend','<p class="lp-q">'+md(c.p)+'</p><p class="lp-small">Use the arrows to put them in order, first at the top.</p><ol class="lp-ord'+(c.mono?' mono':'')+'"></ol>');
 var ul=b.querySelector('.lp-ord'),ord=c.items.map(function(_,i){return i}),lock=false;do{ord=shuf(ord)}while(ord.length>1&&ord.every(function(v,i){return v===i}));
 function draw(){ul.innerHTML='';ord.forEach(function(k,i){var li=document.createElement('li');li.innerHTML='<span class="t">'+(c.mono?'<code>'+hl(c.items[k])+'</code>':md(c.items[k]))+'</span><span class="mv"><button type="button" aria-label="Move up">▲</button><button type="button" aria-label="Move down">▼</button></span>';
  var bs=li.querySelectorAll('button');bs[0].disabled=lock||i===0;bs[1].disabled=lock||i===ord.length-1;
  bs[0].onclick=function(){var t=ord[i-1];ord[i-1]=ord[i];ord[i]=t;draw();ul.children[i-1].querySelector('button').focus()};bs[1].onclick=function(){var t=ord[i+1];ord[i+1]=ord[i];ord[i]=t;draw();ul.children[i+1].querySelectorAll('button')[1].focus()};ul.appendChild(li)})}
 function mark(){[].forEach.call(ul.children,function(li,i){li.classList.toggle('ok',ord[i]===i)})}
 draw();mainBtn('Check',check);
 hintBtn('💡 Hint',function(){if(lock)return;P.st.hint=1;var k=0;while(ord[k]===k)k++;if(k>=ord.length)return;var p=ord.indexOf(k);ord.splice(p,1);ord.splice(k,0,k);draw();mark();foot('','Hint','One more is now in the right place (green).')});
 function check(){var ok=ord.every(function(v,i){return v===i});if(ok){lock=true;draw();mark();gotRight(c);foot('ok',praise(),c.e?md(c.e):'');hintBtn();mainBtn('Continue',next);return}
  P.st.tries++;if(P.st.tries===1)gotWrong(c);mark();var n=ord.filter(function(v,i){return v===i}).length;
  if(P.st.tries>=3){lock=true;ord=c.items.map(function(_,i){return i});draw();mark();revealed(c);foot('no','Here\'s the right order',c.e?md(c.e):'');hintBtn();mainBtn('Continue',next)}
  else foot('no','Not yet',n+' of '+ord.length+' are in the right place (shown in green).')}}

function rY(c,b){var long=!c.ph&&(c.min||0)>=8;
 b.insertAdjacentHTML('beforeend','<p class="lp-q">'+md(c.p)+'</p>'+(long?'<textarea class="lp-in" rows="3" autocomplete="off" spellcheck="true" placeholder="Type your answer"></textarea>':'<input class="lp-in" type="text" autocomplete="off" autocapitalize="'+(c.ph?'words':'sentences')+'" spellcheck="false" placeholder="'+(c.ph?'e.g. Kilo X-ray Seven':'Type your answer')+'">')+(c.ph?'<p class="lp-small">Case and commas don\'t matter.</p>':''));
 var inp=b.querySelector('.lp-in'),lock=false;
 inp.addEventListener('input',function(){mainBtn('Check',check,!inp.value.trim());if(!q('.lp-foot').classList.contains('ok'))foot('','','')});
 inp.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&inp.value.trim()&&!lock){e.preventDefault();e.stopPropagation();check()}});
 mainBtn('Check',check,true);
 var model=c.ph?phSay(c.ph):c.ans;
 hintBtn('💡 Hint',function(){if(lock)return;P.st.hint=1;foot('','Hint',c.ph?'It starts: <b>'+esc(model.split(' ')[0])+'</b> …':md(c.ans?'A good answer looks like: '+c.ans.replace(/^"(.{0,18}).*$/,'"$1…"'):'Read the question again.'));hintBtn()});
 function check(){if(lock)return;var v=inp.value.trim(),r=c.ph?phCheck(v,c.ph):{ok:!twCheck(c,v),m:twCheck(c,v)};
  if(r.ok){lock=true;inp.disabled=true;inp.classList.add('ok');gotRight(c);foot('ok',praise(),(c.ph?'<b>'+esc(model)+'</b>'+esc(r.m||''):(c.ans?'A model answer: '+md(c.ans):''))+(c.e?'<br>'+md(c.e):''));hintBtn();mainBtn('Continue',next);return}
  P.st.tries++;if(P.st.tries===1)gotWrong(c);inp.classList.add('no');setTimeout(function(){inp.classList.remove('no')},400);
  if(P.st.tries>=3){lock=true;inp.disabled=true;revealed(c);foot('no','Here\'s a good answer',(c.ph?'<b>'+esc(model)+'</b>':md(c.ans||''))+(c.e?'<br>'+md(c.e):''));hintBtn();mainBtn('Continue',next)}
  else{foot('no','Not quite',esc(r.m));mainBtn('Check',check,false)}}}

/* ----- Python challenge card ----- */
function rP(c,b){var cs=P.st;cs.fails=0;cs.hints=0;
 b.insertAdjacentHTML('beforeend','<p class="lp-q">'+md(c.p)+'</p>'+(c.out?'<div class="lp-want"><b>It should print</b><pre>'+esc(c.out)+'</pre></div>':'')+
  '<div class="lp-edw"></div><div class="lp-tools"><button type="button" class="btn sm lp-run">▶ Run</button><span class="lp-eng"></span><span class="lp-small lp-keys">Tab indents · Ctrl+Enter checks</span></div>'+
  '<div class="lp-con" hidden aria-live="polite"></div><div class="lp-res" aria-live="polite"></div>');
 var ed=edMake(b.querySelector('.lp-edw'),c.code||'',checkIt),con=b.querySelector('.lp-con'),res=b.querySelector('.lp-res'),runB=b.querySelector('.lp-run'),run=null,busy=false,done=false;
 eNote();
 P.onEng=function(){var ready=ER&&!EFAIL;runB.disabled=!ready||busy;if(!done)mainBtn('Check',checkIt,!ready||busy);if(EFAIL&&!done)skipBtn(c.bonus?'Skip bonus':'Skip (no Python)',function(){if(!c.bonus&&!P.second)P.asked=P.asked;next()})};
 P.onEng();
 if(c.bonus)skipBtn('Skip bonus',function(){next()});
 setHint();
 function setHint(){if(done){hintBtn();return}var hs=c.hints||[];if(cs.hints<hs.length)hintBtn('💡 Hint '+(cs.hints+1)+'/'+hs.length,function(){cs.hints++;P.st.hint=1;foot('','Hint '+cs.hints,'<pre class="lp-hintpre">'+esc(hs[cs.hints-1])+'</pre>');setHint()});
  else hintBtn('👀 Show answer',reveal)}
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
    foot('ok',cs.fails||P.st.hint||P.st.rev?'It works!':'First try! 🎉',(c.bonus?'Bonus solved. ':'')+'Every test passed, including the hidden ones.');hintBtn();skipBtn();mainBtn('Continue',next);return}
   cs.fails++;if(cs.fails===1)sfx('bad');P.combo=0;comboUI();
   var bad=L2.filter(function(x){return !x.ok})[0],ix=L2.indexOf(bad),c0=c.tests[ix]||{},msg='';
   if(bad.err){msg=esc(friendly(bad.err));ed.mark(bad.err.line)}else msg=esc(bad.fail||'Not quite yet.');
   var inp=c0.in&&c0.in.length?'<div class="lp-small">Test '+(ix+1)+' typed in: <b>'+c0.in.map(esc).join(', ')+'</b></div>':'';
   var shown=trans(bad.T||[]);
   foot('no','Not yet',msg+inp+(shown.trim()?'<details class="lp-saw"><summary>What your program printed</summary><pre>'+shown+'</pre></details>':''));
   if(cs.fails>=3&&cs.hints<(c.hints||[]).length){var hb=q('.lp-hint');hb.classList.add('pulse')}
   if(cs.fails>=3)setHint()})}}

/* ----- the end ----- */
function finish(){P.finished=true;q('.lp-bar i').style.width='100%';var s=P.s,acc=P.asked?Math.round(P.right/P.asked*100):100,first=!lessonDone(s),stars=acc>=90?3:acc>=70?2:1,perfect=P.asked>0&&P.right===P.asked;
 var rec=st()[s.id]||{};rec.done=rec.done||Date.now();rec.best=Math.max(rec.best||0,acc);rec.stars=Math.max(rec.stars||0,stars);st()[s.id]=rec;
 if(s.kind==='py'){var S=A.S();if(!S.chk)S.chk={};var k=s.id+':main';if(!S.chk[k]||!S.chk[k].ok)S.chk[k]={n:0,wrong:0,ok:Date.now(),rev:0,code:'',out:'',fb:null}}
 save();var bonus=0;if(first){bonus+=10;if(perfect)bonus+=5}var keepRep=P.replay;P.replay=false;award(bonus);P.replay=keepRep;
 sfx(stars===3?'win':'ok');
 q('.lp-body').innerHTML='<div class="lp-end"><div class="lp-stars">'+[1,2,3].map(function(i){return '<span class="'+(i<=stars?'on':'')+'" style="animation-delay:'+(i*160)+'ms">★</span>'}).join('')+'</div><h2>'+(perfect?'Perfect lesson!':stars>=2?'Lesson complete!':'Lesson done: practice makes perfect')+'</h2>'+
  '<div class="lp-stats"><div><b>'+acc+'%</b><span>first-try accuracy</span></div><div><b>'+(P.replay?'Practice':'+'+P.xp)+'</b><span>'+(P.replay?'replays don\'t give XP':'XP earned')+'</span></div><div><b>'+P.best+'</b><span>best combo</span></div></div>'+
  '<p class="lp-small">'+(s.kind==='py'?'You wrote and tested real Python. Next: complete the session, or take it further in Thonny.':'Now do the real-world mission on the session page, out loud with a real person.')+'</p></div>';
 foot('','','');hintBtn();skipBtn();mainBtn('Back to the session',function(){close(true)})}

/* keyboard: Enter = main button (not inside the editor), 1-9 picks an option */
document.addEventListener('keydown',function(e){if(!P)return;var t=e.target,tag=t&&t.tagName;
 if(e.key==='Escape'&&!(t&&t.classList&&t.classList.contains('ed-ta'))){q('.lp-x').click();return}
 if(e.key==='Enter'&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey&&!e.altKey){if(tag==='TEXTAREA'||(tag==='INPUT'))return;if(tag==='BUTTON'&&P.ov.contains(t)&&!t.classList.contains('lp-main')&&!t.classList.contains('lp-opt'))return;if(P.onMain&&!q('.lp-main').disabled){e.preventDefault();P.onMain()}return}
 if(/^[1-9]$/.test(e.key)&&tag!=='INPUT'&&tag!=='TEXTAREA'){var os=P.ov.querySelectorAll('.lp-opt'),o=os[+e.key-1];if(o&&!o.disabled){e.preventDefault();o.click()}}});

/* ---------- the card on the session page ---------- */
function card(s){var cs=cards(s);if(!cs)return '';var r=st()[s.id],n=cs.filter(function(c){return c.t!=='T'&&!c.bonus}).length,nb=cs.filter(function(c){return c.bonus}).length,np=cs.filter(function(c){return c.t==='P'&&!c.bonus}).length;
 var mins=Math.max(5,Math.round(cs.length*(s.kind==='py'?1.6:1)));
 return '<section class="card lp-card'+(r&&r.done?' done':'')+'"><div class="lp-ch"><div><span class="eyebrow" style="color:var(--brand)">'+(r&&r.done?'Lesson complete':'Start here')+'</span><h2 style="margin:4px 0 0">'+(s.kind==='py'?'🧪 Python lesson':'📻 Comms lesson')+'</h2></div>'+
  (r&&r.done?'<div class="lp-cstars" aria-label="'+r.stars+' of 3 stars">'+[1,2,3].map(function(i){return '<span class="'+(i<=r.stars?'on':'')+'">★</span>'}).join('')+'</div>':'')+'</div>'+
  '<p class="small muted" style="margin:0">'+cs.length+' cards · about '+mins+' min · '+n+' challenges'+(np?', '+np+' with real code to write and test':'')+(nb?' · ⭐ bonus':'')+'. No copy and paste: you work it out, and you get hints if you\'re stuck.</p>'+
  (r&&r.done?'<p class="small" style="margin:0">Best: <b>'+r.best+'%</b> first try.</p>':'')+
  '<button type="button" class="btn '+(r&&r.done?'':'primary ')+'block lp-start" data-lesson="'+s.id+'">'+(r&&r.done?'Replay lesson':'▶ Start lesson')+'</button></section>'}
document.addEventListener('click',function(e){var b=e.target.closest('[data-lesson]');if(!b)return;var s=A.BY[b.getAttribute('data-lesson')];if(s)open(s)});

/* the lesson counts as "busy" so today's plan doesn't send you back to Critical mid-lesson */
var ob=window.__busy;window.__busy=function(){return !!P||(typeof ob==='function'&&ob())};

/* self-test: runs every model answer through its own tests (open the console and call SRL.selftest()) */
function selftest(){var jobs=[];Object.keys(L).forEach(function(id){L[id].forEach(function(c,i){if(c.t==='P')jobs.push({id:id,i:i,c:c})})});var bad=[],n=0;
 return jobs.reduce(function(p,j){return p.then(function(){return pyRun(j.c.sol,j.c.tests,'test').then(function(r){n++;var ok=r.list&&r.list.every(function(x){return x.ok});if(!ok)bad.push({id:j.id,card:j.i,why:r.fail||r.list.filter(function(x){return !x.ok}).map(function(x){return x.fail||(x.err&&x.err.type+': '+x.err.msg)})})})})},Promise.resolve()).then(function(){return {checked:n,failed:bad}})}

var css=document.createElement('style');css.textContent=
'.lp{position:fixed;inset:0;z-index:9300;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);opacity:0;transform:translateY(12px);transition:opacity .22s,transform .22s}.lp.on{opacity:1;transform:none}.lp:focus{outline:none}'+
'.lp-top{display:flex;align-items:center;gap:12px;padding:12px 16px;padding-top:calc(12px + env(safe-area-inset-top,0px));max-width:760px;width:100%;margin:0 auto}'+
'.lp-x{border:0;background:none;color:var(--muted);font:700 18px var(--ui);cursor:pointer;min-width:36px;min-height:36px;border-radius:10px}.lp-x.armed{color:var(--warn);font-size:13px}'+
'.lp-bar{flex:1;height:12px;border-radius:99px;background:var(--line);overflow:hidden}.lp-bar i{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,var(--brand),var(--ok));transition:width .35s}'+
'.lp-xp{font:700 13px var(--mono);color:var(--brand);min-width:3.5em;text-align:right}.lp-combo{font:800 14px var(--mono);color:var(--gold-ink)}.lp-combo.hot{animation:lpPulse .6s ease}'+
'.lp-scroll{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch}.lp-body{max-width:760px;margin:0 auto;padding:8px 16px 28px;display:flex;flex-direction:column;gap:14px}'+
'.lp-kick{font:700 12px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--brand)}'+
'.lp-h{margin:0;font-size:24px}.lp-p,.lp-q{margin:0;font-size:17px;line-height:1.55}.lp-q{font-weight:600}.lp-why{margin:0;color:var(--muted);font-size:14px}.lp-small{font-size:13px;color:var(--muted);margin:0}'+
'.lp-p code,.lp-q code,.lp-fb code,.lp-opt code{font-family:var(--mono);font-size:.92em;background:var(--brand-soft);color:var(--brand);padding:1px 6px;border-radius:6px}'+
'.lp-quote{border-left:4px solid var(--gold);background:var(--gold-soft);color:var(--ink);border-radius:10px;padding:10px 14px;font-size:16px;line-height:1.5}'+
'pre.lp-code,.lp-want pre,.lp-sol,.lp-hintpre,.lp-saw pre{margin:0;background:var(--code);color:var(--code-ink);border-radius:12px;padding:12px 14px;font:500 14.5px/1.55 var(--mono);overflow-x:auto;white-space:pre;tab-size:4}'+
'.lp-code .kw,.ed-hl .kw,.lp-sol .kw,.lp-ord .kw{color:#c792ea}.lp-code .st,.ed-hl .st,.lp-sol .st,.lp-ord .st{color:#c3e88d}.lp-code .nu,.ed-hl .nu,.lp-sol .nu,.lp-ord .nu{color:#f78c6c}.lp-code .cm,.ed-hl .cm,.lp-sol .cm,.lp-ord .cm{color:#7f87ad;font-style:italic}.lp-code .fn,.ed-hl .fn,.lp-sol .fn,.lp-ord .fn{color:#82aaff}'+
'.lp-opts{display:flex;flex-direction:column;gap:10px}.lp-opt{display:flex;gap:12px;align-items:center;text-align:left;width:100%;padding:13px 14px;border:2px solid var(--line);border-bottom-width:4px;border-radius:14px;background:var(--card);color:var(--ink);font:500 16px/1.4 var(--ui);cursor:pointer;transition:transform .1s,border-color .15s}'+
'.lp-opt:hover:not(:disabled){border-color:var(--brand)}.lp-opt:active:not(:disabled){transform:translateY(2px)}.lp-opt .k{flex:none;width:26px;height:26px;border-radius:8px;border:2px solid var(--line);display:grid;place-items:center;font:700 12px var(--mono);color:var(--muted)}.lp-opt.mono .t{font-family:var(--mono);font-size:15px}'+
'.lp-opt.sel{border-color:var(--brand);background:var(--brand-soft)}.lp-opt.right{border-color:var(--ok);background:var(--ok-soft)}.lp-opt.wrong{border-color:var(--warn);opacity:.6;animation:lpShake .35s}.lp-opt.xout{opacity:.35;text-decoration:line-through}'+
'.lp-ord{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}.lp-ord li{display:flex;align-items:center;gap:10px;padding:8px 8px 8px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card)}.lp-ord li.ok{border-color:var(--ok);background:var(--ok-soft)}'+
'.lp-ord li .t{flex:1;min-width:0;font-size:15px}.lp-ord.mono li{background:var(--code);border-color:transparent}.lp-ord.mono li.ok{border-color:var(--ok);background:var(--code)}.lp-ord.mono code{font:500 14px var(--mono);color:var(--code-ink);white-space:pre}'+
'.lp-ord .mv{display:flex;gap:4px;flex:none}.lp-ord .mv button{width:38px;height:38px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);cursor:pointer;font-size:13px}.lp-ord .mv button:disabled{opacity:.3;cursor:default}'+
'.lp-in{font:500 18px var(--ui)!important;padding:14px!important;border-width:2px!important}.lp-in.ok{border-color:var(--ok)!important}.lp-in.no{border-color:var(--warn)!important;animation:lpShake .35s}'+
'.lp-foot{border-top:2px solid var(--line);background:var(--card);padding:12px 16px;padding-bottom:calc(12px + env(safe-area-inset-bottom,0px));transition:background .2s}.lp-foot.ok{background:var(--ok-soft);border-color:var(--ok)}.lp-foot.no{background:color-mix(in srgb,var(--warn) 12%,var(--card));border-color:var(--warn)}'+
'.lp-fbw{max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:10px}.lp-fb{font-size:15px;line-height:1.5;max-height:38vh;overflow-y:auto}.lp-fb:empty{display:none}.lp-fb .h{display:block;font-size:18px;margin-bottom:2px}.lp-foot.ok .h{color:var(--ok)}.lp-foot.no .h{color:var(--warn)}'+
'.lp-btns{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}.lp-main{min-width:150px}.lp-main:disabled{opacity:.45;cursor:default}.lp-hint,.lp-skip{border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:12px;padding:9px 14px;font:600 14px var(--ui);cursor:pointer;min-height:44px}.lp-skip{color:var(--muted)}.lp-hint.pulse{animation:lpPulse 1s ease 2;border-color:var(--gold)}'+
'.lp-want b{display:block;font-size:13px;color:var(--muted);margin-bottom:4px}'+
'.ed{display:flex;background:var(--code);border-radius:12px;font:500 14.5px/1.6 var(--mono);color:var(--code-ink);border:2px solid transparent}.ed:focus-within{border-color:var(--brand)}'+
'.ed-g{padding:12px 8px 12px 10px;text-align:right;color:#6b7194;user-select:none;min-width:2.6em;border-right:1px solid rgba(255,255,255,.08)}.ed-g div.bad{color:#ff8a80;font-weight:800;background:rgba(255,138,128,.15);border-radius:4px}'+
'.ed-s{flex:1;min-width:0;overflow-x:auto}.ed-in{position:relative;display:inline-block;min-width:100%;vertical-align:top}'+
'.ed .ed-hl,.ed .ed-ta{margin:0;padding:12px;font:inherit;line-height:inherit;white-space:pre;tab-size:4;letter-spacing:0;border:0;border-radius:0;min-height:7.5em;box-sizing:border-box}'+
'.ed .ed-hl{background:transparent;color:inherit;pointer-events:none;overflow:visible}'+
'.ed .ed-ta{position:absolute;inset:0;width:100%;height:100%;background:transparent;color:transparent;-webkit-text-fill-color:transparent;caret-color:#fff;resize:none;overflow:hidden;outline:none}.ed .ed-ta::selection{background:rgba(130,170,255,.35)}'+
'.lp-tools{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.lp-run:disabled{opacity:.5}.lp-eng{font:600 12px var(--mono);color:var(--muted)}.lp-eng.ok{color:var(--ok)}.lp-eng.bad{color:var(--warn)}.lp-keys{margin-left:auto}'+
'.lp-con{background:#05070d;color:#d7dcef;border-radius:12px;padding:12px 14px;font:500 14px/1.55 var(--mono);white-space:pre-wrap;word-break:break-word;max-height:260px;overflow-y:auto;border:1px solid rgba(140,170,255,.18)}.lp-con .in{color:#ffd65a}.lp-con .err{display:block;color:#ff8a80;margin-top:4px}.lp-con .dim{color:#6b7194}'+
'.lp-conin{display:inline-block;width:12em!important;max-width:100%;background:transparent!important;border:0!important;border-bottom:2px solid #ffd65a!important;border-radius:0!important;color:#ffd65a!important;font:500 14px var(--mono)!important;padding:0 2px!important;outline:none}'+
'.lp-tests{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.lp-tests span{width:26px;height:26px;border-radius:8px;display:grid;place-items:center;font-weight:800;font-size:13px}.lp-tests span.ok{background:var(--ok-soft);color:var(--ok)}.lp-tests span.no{background:color-mix(in srgb,var(--warn) 15%,var(--card));color:var(--warn)}.lp-tests b{font-size:13px;margin-left:4px}'+
'.lp-sol{user-select:none;-webkit-user-select:none;margin:6px 0}.lp-hintpre{margin-top:4px;white-space:pre-wrap}.lp-saw{margin-top:6px}.lp-saw summary{cursor:pointer;font-weight:600;font-size:14px}.lp-saw pre{margin-top:6px;max-height:160px;overflow:auto}'+
'.lp-pop{position:absolute;left:50%;top:70px;transform:translateX(-50%);background:var(--gold);color:var(--on-gold);font:800 15px var(--ui);padding:8px 16px;border-radius:99px;box-shadow:0 8px 24px rgba(0,0,0,.25);animation:lpPop 1.6s ease forwards;pointer-events:none}'+
'.lp-end{text-align:center;display:flex;flex-direction:column;align-items:center;gap:14px;padding-top:24px}.lp-end h2{margin:0;font-size:26px}.lp-stars{display:flex;gap:10px;font-size:56px;line-height:1}.lp-stars span{color:var(--line)}.lp-stars span.on{color:var(--gold);animation:lpStar .5s cubic-bezier(.2,1.6,.4,1) both}'+
'.lp-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;width:100%;max-width:460px}.lp-stats div{border:1px solid var(--line);border-radius:14px;padding:12px 8px;background:var(--card)}.lp-stats b{display:block;font:700 22px var(--mono)}.lp-stats span{font-size:12px;color:var(--muted)}'+
'.lp-card .lp-ch{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}.lp-card{border:2px solid var(--brand)}.lp-card.done{border-color:var(--line)}.lp-cstars{font-size:24px;letter-spacing:2px}.lp-cstars span{color:var(--line)}.lp-cstars span.on{color:var(--gold)}'+
'details.more{gap:0}details.more>summary{cursor:pointer;list-style:none;display:flex;flex-direction:column;gap:2px}details.more>summary::-webkit-details-marker{display:none}details.more>summary b{font-size:17px}details.more>summary b::after{content:" ▾";color:var(--muted)}details.more[open]>summary b::after{content:" ▴"}details.more .more-in{display:flex;flex-direction:column;gap:12px;margin-top:12px}'+
'.btn:disabled{opacity:.5;cursor:not-allowed}'+
'@keyframes lpShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}@keyframes lpPulse{50%{transform:scale(1.12)}}@keyframes lpPop{0%{opacity:0;transform:translate(-50%,10px)}15%,75%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,-10px)}}@keyframes lpStar{from{transform:scale(0) rotate(-40deg)}to{transform:none}}'+
'@media (prefers-reduced-motion:reduce){.lp,.lp *{animation:none!important;transition:none!important}}'+
'@media (max-width:520px){.lp-h{font-size:21px}.lp-p,.lp-q{font-size:16px}.lp-keys{display:none}.lp-main{flex:1}}';
document.head.appendChild(css);

window.SRL={card:card,open:open,done:function(s){return !cards(s)||lessonDone(s)},has:function(s){return !!cards(s)},selftest:selftest,_L:L};
})();
