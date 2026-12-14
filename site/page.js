// Shared by every page, loaded in <head> so the theme applies before first paint.
// Theme follows the system until chosen here. Motion is off whenever the system asks for less.
(function(){
 var d=document.documentElement,meta=document.querySelector('meta[name=theme-color]');
 function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
 function put(k,v){try{localStorage.setItem(k,v)}catch(e){}}
 var calm=matchMedia('(prefers-reduced-motion: reduce)');
 function theme(t,save){
  d.dataset.theme=t;if(meta)meta.content=t==='dark'?'#0f1212':'#e9ecec';
  var b=document.getElementById('theme');if(b)b.setAttribute('aria-pressed',String(t==='dark'));
  if(save)put('theme',t);
 }
 theme(get('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
 d.dataset.motion=calm.matches?'off':'on';
 calm.addEventListener('change',function(){d.dataset.motion=calm.matches?'off':'on'});
 // Other scripts ask this before animating.
 window.still=function(){return calm.matches};
 document.addEventListener('click',function(e){if(e.target.closest('#theme'))theme(d.dataset.theme==='dark'?'light':'dark',true)});
 document.addEventListener('DOMContentLoaded',function(){theme(d.dataset.theme)});
})();
