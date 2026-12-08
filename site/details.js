const $=id=>document.getElementById(id);
// Flip the departure board once when it scrolls into view.
const board=$('departures');
if(board&&!still()&&'IntersectionObserver' in window){
 board.classList.add('armed');
 const io=new IntersectionObserver(([e])=>{
  if(!e.isIntersecting)return;io.disconnect();
  board.querySelectorAll('.flap').forEach((f,k)=>{
   const target=f.dataset.text,cells=[...target].map(ch=>{const s=document.createElement('i');s.dataset.ch=ch;return s});
   const label=document.createElement('b');label.className='sr';label.textContent=f.textContent;cells.forEach(c=>c.setAttribute('aria-hidden','true'));f.replaceChildren(label,...cells);f.classList.add('flipping');
   const glyphs='ABCDEFGHIKLMNOPRSTUVXYZ0123456789';let tick=0;
   const t=setInterval(()=>{tick++;cells.forEach((c,j)=>{const set=tick>6+j+k*2;c.textContent=set?c.dataset.ch:glyphs[(tick*5+j*7)%glyphs.length];c.classList.toggle('set',set)});if(tick>8+cells.length+k*2)clearInterval(t)},60);
  });
 },{threshold:.35});
 io.observe(board);
}
