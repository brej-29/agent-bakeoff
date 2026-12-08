// Shared by every page, loaded in <head> so the theme applies before first paint.
// Theme: follows the system until chosen. Motion: off when the system asks for less, or when paused here.
(function(){
 var d=document.documentElement,meta=document.querySelector('meta[name=theme-color]');
 function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
 function put(k,v){try{localStorage.setItem(k,v)}catch(e){}}
 var calm=matchMedia('(prefers-reduced-motion: reduce)');
 function theme(t,save){
  d.dataset.theme=t;if(meta)meta.content=t==='dark'?'#121518':'#c9ced1';
  var b=document.getElementById('theme');if(b)b.setAttribute('aria-pressed',String(t==='dark'));
  if(save)put('theme',t);
 }
 function motion(on,save){
  d.dataset.motion=on?'on':'off';
  var b=document.getElementById('motion');if(b)b.setAttribute('aria-pressed',String(!on));
  if(save)put('motion',on?'on':'off');
  document.dispatchEvent(new Event('motionchange'));
 }
 theme(get('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
 motion(get('motion')?get('motion')==='on':!calm.matches);
 // Other scripts ask this before animating.
 window.still=function(){return calm.matches||d.dataset.motion==='off'};

 document.addEventListener('click',function(e){
  if(e.target.closest('#theme'))theme(d.dataset.theme==='dark'?'light':'dark',true);
  if(e.target.closest('#motion'))motion(d.dataset.motion==='off',true);
  var m=document.getElementById('menu'),n=document.getElementById('sections');
  if(!m)return;
  var toggle=e.target.closest('#menu'),open=toggle?m.getAttribute('aria-expanded')!=='true':false;
  if(toggle||e.target.closest('#sections a')){m.setAttribute('aria-expanded',String(open));n.classList.toggle('open',open)}
 });

 // Blocks rise into place once, the first time they scroll into view. A fixed duration, not tied to scroll speed.
 var reveal='.profile,.process li,.whys article,.nextgrid article,.fine li,.dep:not(.head),.shelf,[data-reveal]';
 document.addEventListener('DOMContentLoaded',function(){
  theme(d.dataset.theme);motion(d.dataset.motion==='on');
  if(window.still()||!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(entries){
   entries.forEach(function(e){if(e.isIntersecting){e.target.classList.remove('pre');io.unobserve(e.target)}});
  },{rootMargin:'0px 0px -8% 0px'});
  document.querySelectorAll(reveal).forEach(function(el){
   var r=el.getBoundingClientRect();if(r.top<innerHeight)return;
   el.style.setProperty('--i',Array.prototype.indexOf.call(el.parentElement.children,el)%6);
   el.classList.add('pre');io.observe(el);
  });
 });
})();
