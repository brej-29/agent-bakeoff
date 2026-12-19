// Quick look: a stack of build screenshots to like or dislike. Picks live in this tab only; nothing is stored or sent.
import {shuffle,briefs} from './gallery.js';
const $=id=>document.getElementById(id);
const settle='transform .42s cubic-bezier(.3,1.35,.5,1)';
// Each card waits a little lower and smaller than the one above it.
const rest=d=>`translate(0px,${d*12}px) scale(${1-d*.045})`;

export function swipe({cards,names,answerKey,open}){
 const deck=$('deck'),root=$('swipe');
 let builds=[],order=[],votes=[],drag=null,near=false,ready=false;
 const playing=()=>ready&&!$('swipe-play').hidden&&votes.length<order.length;
 const label=b=>briefs[b.prompt].name+', attempt '+b.block;
 const top=()=>deck.querySelector('.scard:not(.gone)[data-depth="0"]');

 async function load(){
  try{
   const [key,shots]=await Promise.all([answerKey(),fetch('wall/index.json').then(r=>{if(!r.ok)throw Error();return r.json()})]);
   builds=cards.map(card=>{
    const arm=key.find(k=>k.id===card.id).arm;
    return {...card,card,arm,shot:shots.find(s=>s.group==='mid'&&s.prompt===card.prompt&&s.block===card.block&&s.arm===arm).id};
   });
   ready=true;deal();
  }catch{$('swipe-status').textContent='The builds could not load. Reload the page to try again.'}
 }
 function deal(){
  order=shuffle(builds);votes=[];
  deck.querySelectorAll('.scard').forEach(el=>el.remove());
  $('tally').replaceChildren(...order.map(()=>document.createElement('i')));
  show(true);paint();
 }
 function show(play){$('swipe-play').hidden=!play;$('swipe-end').hidden=play}
 function make(b){
  const el=document.createElement('article');
  el.className='scard';el.dataset.id=b.id;
  el.innerHTML='<img src="wall/'+b.shot+'-l.webp" alt="Screenshot of a '+briefs[b.prompt].name.toLowerCase()+' build, maker hidden" width="640" height="400" draggable="false">'
   +'<p><b>'+briefs[b.prompt].name+'</b><span>Attempt '+b.block+'</span></p>'
   +'<span class="mark like" aria-hidden="true">Like</span><span class="mark nope" aria-hidden="true">Dislike</span>';
  return el;
 }
 // Paint the deck, the tally and the buttons from the votes so far. Cards already flying off are left alone.
 function paint(){
  const at=votes.length,hand=order.slice(at,at+3);
  for(const el of deck.querySelectorAll('.scard:not(.gone)'))if(!hand.some(b=>b.id===el.dataset.id))el.remove();
  hand.forEach((b,d)=>{
   let el=deck.querySelector('.scard:not(.gone)[data-id="'+b.id+'"]');
   if(!el){el=make(b);el.style.transform=rest(d+1);deck.prepend(el);void el.offsetWidth}
   el.dataset.depth=d;el.style.zIndex=3-d;el.toggleAttribute('inert',d>0);
   el.style.transition=still()?'none':settle;el.style.transform=rest(d);
   lean(el,0);
  });
  if(order[at+3])new Image().src='wall/'+order[at+3].shot+'-l.webp';
  [...$('tally').children].forEach((i,k)=>{i.className=k<at?(votes[k]?'yes':'no'):k===at?'cur':''});
  const left=at<order.length;
  for(const id of ['nope','like','swipe-open'])$(id).disabled=!left;
  $('undo').disabled=$('swipe-done').disabled=!at;
  $('swipe-status').innerHTML=left?(at+1)+' of '+order.length+'<span class="sr">: '+label(order[at])+'</span>':'All '+order.length+' seen.';
 }
 // How far the card leans towards a side, from -1 (dislike) to 1 (like).
 function lean(el,by){
  el.querySelector('.like').style.opacity=Math.max(0,by);
  el.querySelector('.nope').style.opacity=Math.max(0,-by);
  root.dataset.lean=by>=1?'like':by<=-1?'nope':'';
 }
 const off=(dir,y=0)=>`translate(${dir*deck.clientWidth*1.15}px,${y}px) rotate(${dir*14}deg)`;
 function vote(like,speed=0,y=0){
  if(!playing())return;
  const el=top(),dir=like?1:-1;
  votes.push(like);
  if(el){
   const from=getComputedStyle(el).transform;
   lean(el,dir);el.classList.add('gone');el.style.zIndex=9;
   if(still())el.remove();
   else{
    // A faster flick leaves faster.
    const ms=speed?Math.min(400,Math.max(200,deck.clientWidth/speed)):400;
    el.animate([{transform:from,opacity:1},{opacity:1,offset:.55},{transform:off(dir,y),opacity:0}],{duration:ms,easing:'cubic-bezier(.25,.6,.35,1)',fill:'forwards'}).finished.then(()=>el.remove(),()=>el.remove());
   }
  }
  root.dataset.lean='';paint();
  if(votes.length===order.length)setTimeout(()=>{if(votes.length===order.length)finish()},still()?0:380);
 }
 function undo(){
  if(!votes.length||!ready)return;
  const was=votes.pop();paint();
  if(!still())top().animate([{transform:off(was?1:-1),opacity:0},{transform:rest(0),opacity:1}],{duration:340,easing:'cubic-bezier(.16,1,.3,1)'});
 }
 function finish(){
  const rows=Object.keys(names).map(arm=>{
   const seen=votes.flatMap((v,i)=>order[i].arm===arm?[v]:[]);
   return {arm,seen:seen.length,liked:seen.filter(Boolean).length};
  }).map(r=>({...r,share:r.seen?r.liked/r.seen:0})).sort((a,b)=>b.share-a.share||b.seen-a.seen);
  const best=rows.filter(r=>r.share===rows[0].share).map(r=>names[r.arm]);
  $('swipe-title').textContent=!rows[0].share?'None of them won you over.':best.length===1?'You liked '+best[0]+"'s builds most.":best.length===2?best.join(' and ')+' tied for your likes.':'A three-way tie.';
  $('swipe-line').textContent='You liked '+votes.filter(Boolean).length+' of the '+votes.length+' builds you saw.';
  $('swipe-bars').replaceChildren(...rows.map((r,k)=>{
   const li=document.createElement('li');li.className=r.arm;li.style.setProperty('--k',k);
   li.innerHTML='<b>'+names[r.arm]+'</b><span class="track" aria-hidden="true"><i style="width:'+r.share*100+'%"></i></span><span>'+(r.seen?r.liked+' of '+r.seen+' liked':'none seen')+'</span>';
   return li;
  }));
  $('swipe-back').hidden=votes.length===order.length;
  show(false);$('swipe-end').focus({preventScroll:true});
 }

 // Drag with a finger, pen or mouse. Vertical movement still scrolls the page.
 deck.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.scard');
  if(drag||e.button||!playing()||!el||el!==top())return;
  const box=el.getBoundingClientRect();
  drag={id:e.pointerId,el,x:e.clientX,y:e.clientY,dx:0,dy:0,moved:false,tilt:e.clientY>box.top+box.height/2?-1:1,trail:[]};
 });
 deck.addEventListener('pointermove',e=>{
  if(e.pointerId!==drag?.id)return;
  drag.dx=e.clientX-drag.x;drag.dy=e.clientY-drag.y;
  if(!drag.moved){
   if(Math.abs(drag.dx)<6)return;
   drag.moved=true;deck.setPointerCapture(e.pointerId);root.classList.add('dragging');
   for(const c of deck.querySelectorAll('.scard:not(.gone)'))c.style.transition='none';
  }
  drag.trail=[...drag.trail.filter(p=>e.timeStamp-p.t<90),{x:e.clientX,t:e.timeStamp}];
  const w=deck.clientWidth,pull=Math.min(1,Math.abs(drag.dx)/(w*.28));
  drag.el.style.transform=`translate(${drag.dx}px,${drag.dy*.25}px) rotate(${drag.tilt*drag.dx/w*12}deg)`;
  lean(drag.el,Math.sign(drag.dx)*pull);
  // The cards below rise to meet the space this one leaves.
  for(const c of deck.querySelectorAll('.scard:not(.gone)'))if(c!==drag.el)c.style.transform=rest(c.dataset.depth-pull);
 });
 const drop=(e,cancelled)=>{
  if(e.pointerId!==drag?.id)return;
  const d=drag,w=deck.clientWidth,a=d.trail[0],b=d.trail.at(-1);
  drag=null;root.classList.remove('dragging');
  if(cancelled){root.dataset.lean='';paint();return}
  if(!d.moved){if(Math.abs(d.dy)<6)look();return}
  const speed=a&&b.t>a.t&&e.timeStamp-b.t<90?(b.x-a.x)/(b.t-a.t):0;
  const flick=Math.abs(speed)>.45&&Math.sign(speed)===Math.sign(d.dx)&&Math.abs(d.dx)>20;
  if(flick||Math.abs(d.dx)>w*.28)vote(d.dx>0,Math.abs(speed),d.dy*.25);else paint();
 };
 deck.addEventListener('pointerup',e=>drop(e,false));
 deck.addEventListener('pointercancel',e=>drop(e,true));

 function look(){const b=order[votes.length];if(playing())open(b.card,label(b))}
 $('like').onclick=()=>vote(true);
 $('nope').onclick=()=>vote(false);
 $('undo').onclick=undo;
 $('swipe-open').onclick=look;
 $('swipe-done').onclick=finish;
 $('swipe-back').onclick=()=>{show(true);paint();$('like').focus({preventScroll:true})};
 $('swipe-again').onclick=()=>{deal();$('like').focus({preventScroll:true})};
 // Arrow keys work whenever the deck is on screen and nothing else wants them.
 document.addEventListener('keydown',e=>{
  if(!(near||root.contains(document.activeElement))||!playing()||drag||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest('input,select,textarea,dialog')||document.querySelector('dialog[open]'))return;
  if(e.key==='ArrowRight')vote(true);else if(e.key==='ArrowLeft')vote(false);else return;
  e.preventDefault();
 });
 new IntersectionObserver(([x])=>{near=x.intersectionRatio>=.6},{threshold:[0,.6]}).observe(deck);
 // Nothing is fetched until the deck is close, so the blind test above stays light.
 const soon=new IntersectionObserver(([x])=>{if(x.isIntersecting){soon.disconnect();load()}},{rootMargin:'700px 0px'});
 soon.observe(root);
}
