import os
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
src=open(os.path.join(root,'shift-ready.html'),encoding='utf-8').read()
src=src.replace('<head>','<head><base href="../../">',1)
assert 'src="shift-lessons.js"></script>' in src
sess='<script>setTimeout(function(){SR.openS("py-1-0")},500)</script>'
open(os.path.join(root,'tests','.out','p1-session.html'),'w',encoding='utf-8').write(src.replace('</body>',sess+'</body>'))
demo=r'''<script>
/* throwaway demo lesson using every new card type; never shipped */
(function(){
var Lx=SRL._L;
Lx['demo-py']=[
{t:'T',h:'Which bays get a warning?',b:'The control room checks each bay reading against a limit. A **condition** is a question Python answers with `True` or `False`.',why:'Rule: `if` runs its indented lines only when the condition is true.'},
{t:'W',h:'Trace it line by line',code:'temp = 41\nlimit = 38\nif temp > limit:\n    print("WARN")\nprint("done")',notes:[[1,'`temp` now holds **41**.'],[2,'`limit` holds **38**.'],[3,'`41 > 38` is `True`, so the indented block runs.'],[4,'Prints WARN.'],[5,'Not indented, so it always runs.']],out:'WARN\ndone'},
{t:'N',p:'What does this print?',code:'x = 6 / 2\nprint(x)',ans:'3.0',e:'`/` always gives a float, even when it divides evenly.',miss:{'3':'`/` is true division: the result is a float, so it prints 3.0.'}},
{t:'Q',p:'What does `7 // 2` give?',code:'print(7 // 2)',o:['3.5','3','4','1'],a:1,mono:1,e:'`//` floors the result.',w:['That is `7 / 2`.','','`//` rounds down, not to nearest.','That is the remainder, `7 % 2`.']},
{t:'C',p:'Which line is the better reading check?',a:'if temp > limit:',b:'if temp > limit',ans:'a',e:'A missing colon is a SyntaxError.'},
{t:'H',p:'Tap the filler words in this read-back.',text:'So, [[um]], bay four is [[like]] at forty-one [[basically]] degrees.',e:'Fillers hide the numbers.'},
{t:'Y',p:'Write a short read-back for bay 4 at 41 degrees.',frame:'Bay four reads ...',min:4,need:[{a:['bay four','bay 4'],m:'Say which bay.'}],ban:[]},
{t:'R',h:'Recap',pts:['A **condition** is `True` or `False`.','`if` runs its block only when true.','`/` gives a float; `//` floors.'],code:'if temp > limit:\n    print("WARN")'},
{t:'P',k:'write',p:'Print WARN if temp is over 38.',code:'temp = int(input())\n',out:'WARN',tests:[{in:['40'],py:'assert lines==["WARN"]'}],sol:'temp=int(input())\nif temp>38:\n    print("WARN")',hints:['Compare with `>`.'],steps:[{p:'What decides whether WARN prints?',o:['A condition','A loop','A list'],a:0,w:['Yes: `temp > 38`.','Loops repeat; there is nothing to repeat.','No list here.']},{p:'What goes at the end of the `if` line?',o:['A colon','A semicolon'],a:0,w:['Yes.','Python uses a colon.']}]}
];
Lx['demo-cm']=[
{t:'W',h:'A good read-back',code:'Control: Hold at bay four.\nYou: Hold at bay four, confirm.\nControl: Correct.',notes:[[1,'The instruction, with a number.'],[2,'The read-back repeats it exactly.'],[3,'Confirmed.']],out:''}
];
var q=new URLSearchParams(location.search),id=q.get('l')||'demo-py',k=+q.get('k')||0,act=q.get('act')||'',wn=+q.get('w')||0;
function click(sel){var e=document.querySelector(sel);if(e&&!e.disabled)e.click();return e}
function main(){return document.querySelector('.lp-main')}
setTimeout(function(){
 var s={id:id,kind:id==='demo-cm'?'cm':'py',t:'Demo'};
 if(id==='real'){s=SR.BY[q.get('s')]}
 SRL.open(s);
 var cs=SRL._L[s.id];
 for(var i=0;i<k;i++){var c=cs[i];
  if(c.t==='T'||c.t==='R'){main().click()}
  else if(c.t==='W'){for(var j=0;j<20&&main().textContent!=='Continue';j++)main().click();main().click()}
  else if(c.t==='Q'||c.t==='C'){click('.lp-opt');main().click();main().click()}
  else if(c.t==='N'){var inp=document.querySelector('.lp-in');inp.value=c.ans;inp.dispatchEvent(new Event('input'));main().click();main().click()}
  else if(c.t==='H'){click('.lp-w');main().click();main().click()}
  else if(c.t==='Y'){var inp2=document.querySelector('.lp-in');inp2.value='Bay four reads forty one degrees.';inp2.dispatchEvent(new Event('input'));main().click();main().click()}
  else break}
 var c=cs[k];if(!c)return;
 if(c.t==='W'){for(var j=0;j<wn;j++)main().click()}
 if(act&&c.t==='N'){var inp=document.querySelector('.lp-in');inp.value=act==='right'?c.ans:'3';inp.dispatchEvent(new Event('input'));main().click()}
 if(act&&(c.t==='Q'||c.t==='C')){var os=[].slice.call(document.querySelectorAll('.lp-opt'));var o=os[act==='right'?0:os.length-1];o.click();main().click()}
 if(act&&c.t==='H'){var ws=document.querySelectorAll('.lp-w');ws[act==='right'?1:0].click();if(act==='right'){ws[3].click();ws[5].click();}main().click()}
 window.__demo='ready';
},900);
})();
</script>'''
open(os.path.join(root,'tests','.out','p1-demo.html'),'w',encoding='utf-8').write(src.replace('</body>',demo+'</body>'))
print('ok')
