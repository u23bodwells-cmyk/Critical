/* Glass look: adds html.glass before the first paint, unless another look is chosen in Critical's Settings. */
(function(){var d=document.documentElement;try{if(!localStorage.getItem('critical_look')){d.classList.add('glass');var t=document.querySelector('meta[name="theme-color"]');if(t)t.setAttribute('content','#11162b')}}catch(e){d.classList.add('glass')}})();
