// Loads anonymous build renditions into sandboxed frames. All paths are relative so the site works under any subpath.
const idPattern=/^[a-f0-9]{24}$/;
const here=path=>new URL(path,document.baseURI).href;
export const briefs={
 A:{name:'Script explorer',job:'Show how Malayalam and Tamil words break apart into the letters readers see and the code points computers store.'},
 B:{name:'Festival timeline',job:'Build a bilingual calendar of Kerala festivals and seasons that people can search, filter and explore.'},
 C:{name:'Transit and climate explorer',job:'Keep a table, a chart and a comparison view in agreement while people filter and pin records.'}
};
export async function catalog(){
 const response=await fetch(here('builds/index.json'));
 if(!response.ok)throw Error('Build index unavailable.');
 return response.json();
}
export function shuffle(items){
 const copy=[...items];
 for(let i=copy.length-1;i>0;i--){
  const j=Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/4294967296*(i+1));
  [copy[i],copy[j]]=[copy[j],copy[i]];
 }
 return copy;
}
// The export dropped binary fonts. Each build gets back exactly the open-source family it asked for, from Fontsource.
const restored={
 'dm-sans.woff2':'dm-sans-latin-wght-normal','dm-sans-latin-wght-normal.woff2':'dm-sans-latin-wght-normal',
 'instrument-serif.woff2':'instrument-serif-latin-400-normal','instrument-serif-italic.woff2':'instrument-serif-latin-400-italic',
 'noto-sans-malayalam.woff2':'noto-sans-malayalam-malayalam-wght-normal','malayalam.woff2':'noto-sans-malayalam-malayalam-wght-normal',
 'NotoSansMalayalam-VF.woff2':'noto-sans-malayalam-malayalam-wght-normal','noto-sans-malayalam-malayalam-wght-normal.woff2':'noto-sans-malayalam-malayalam-wght-normal',
 'NotoSansMalayalam-Regular.woff2':'noto-sans-malayalam-malayalam-400-normal','NotoSansMalayalam-Bold.woff2':'noto-sans-malayalam-malayalam-700-normal',
 'noto-sans-tamil.woff2':'noto-sans-tamil-tamil-wght-normal','tamil.woff2':'noto-sans-tamil-tamil-wght-normal',
 'noto-sans-tamil-supplement.woff2':'noto-sans-tamil-supplement-tamil-supplement-400-normal','tamil-supplement.woff2':'noto-sans-tamil-supplement-tamil-supplement-400-normal',
 'NotoSerifMalayalam-VF.woff2':'noto-serif-malayalam-malayalam-wght-normal',
 'inter.woff2':'inter-latin-wght-normal','inter-latin-wght-normal.woff2':'inter-latin-wght-normal',
 'fraunces-latin-standard-normal.woff2':'fraunces-latin-standard-normal','fraunces-latin-standard-italic.woff2':'fraunces-latin-standard-italic',
 'fraunces-latin-opsz-normal.woff2':'fraunces-latin-opsz-normal','fraunces-latin-opsz-italic.woff2':'fraunces-latin-opsz-italic',
 'playfair-display-latin-wght-normal.woff2':'playfair-display-latin-wght-normal','playfair-display-latin-wght-italic.woff2':'playfair-display-latin-wght-italic'
};
const fontCache=new Map();
function fontData(name){
 if(!fontCache.has(name))fontCache.set(name,fetch(here('fonts/builds/'+name+'.woff2')).then(r=>{if(!r.ok)throw Error();return r.blob()}).then(b=>new Promise(resolve=>{const f=new FileReader();f.onload=()=>resolve(f.result);f.readAsDataURL(b)})).catch(()=>'about:blank'));
 return fontCache.get(name);
}
// Build a single offline document. Only reviewed, local text assets can enter it.
async function assemble(files,id){
 const attribute=(tag,name)=>tag.match(new RegExp('\\b'+name+'\\s*=\\s*["\']([^"\']+)["\']','i'))?.[1];
 const svgURL=key=>files[key]&&key.endsWith('.svg')?here('builds/'+id+'/'+key):'about:blank';
 const fonts={};
 for(const text of Object.values(files))for(const [,src] of text.matchAll(/url\(\s*['"]?([^'")\s]+\.woff2)/gi)){const n=restored[src.split('/').pop()];if(n)fonts[n]=await fontData(n)}
 const deferred=[];
 let html=files['index.html'].replace(/<link\b[^>]*>/gi,tag=>{
  if(attribute(tag,'rel')!=='stylesheet')return '';
  const key=attribute(tag,'href');
  const css=(files[key]||'').replace(/url\(\s*(?:(['"])(.*?)\1|([^'")\s]+))\s*\)/gi,(m,_q,quoted,bare)=>{
   const src=quoted??bare;
   if(/^(data:|#)/i.test(src))return m;
   const font=restored[src.split('/').pop()];
   if(font)return 'url("'+fonts[font]+'")';
   const resolved=new URL(src,new URL(key,'https://assets.invalid/')).pathname.slice(1);
   return 'url("'+svgURL(resolved)+'")';
  });
  return '<style>'+css+'</style>';
 }).replace(/<script\b([^>]*)>\s*<\/script>/gi,(tag,attrs)=>{
  const key=attribute(attrs,'src');
  if(!key)return tag;
  if(!Object.hasOwn(files,key))throw Error('A required script is unavailable.');
  const inline='<script>'+files[key].replace(/<\/script/gi,'<\\/script')+'</script>';
  if(/\bdefer\b/i.test(attrs)){deferred.push(inline);return ''}
  return inline;
 }).replace(/(<img\b[^>]*?\bsrc=)(["'])([^"']+)\2/gi,(_m,prefix,q,src)=>prefix+q+svgURL(src)+q);
 // Same treatment for every build: no service worker in an opaque frame, and an image that cannot load is hidden rather than shown broken.
 const probe="<script>delete Navigator.prototype.serviceWorker;addEventListener('error',e=>{if(e.target&&e.target.tagName==='IMG')e.target.style.visibility='hidden'},true);addEventListener('DOMContentLoaded',()=>parent.postMessage('build:ready','*'));</script>";
 const origin=new URL(here('builds/'+id+'/'));
 const csp='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; font-src data:; img-src data: '+origin.origin+origin.pathname+'; form-action \'none\'; base-uri \'none\'">';
 return html.replace(/<head\b[^>]*>/i,m=>m+csp+probe).replace(/<\/body>/i,()=>deferred.join('\n')+'</body>');
}
// mini: a scaled, inert thumbnail. Otherwise a live, interactive frame that fills its box.
export function preview(card,title,{mini=false}={}){
 const box=document.createElement('div');
 box.className='frame'+(mini?' mini':'');
 let current,objectURL,attempt=0;
 function release(){if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}}
 function fail(){
  box.replaceChildren();box.classList.add('failed');
  const b=document.createElement('button');b.type='button';b.className='retry';b.textContent='This build did not load. Try again';b.onclick=start;box.append(b);
 }
 function onMessage(e){if(current&&e.source===current.contentWindow&&e.data==='build:ready')box.classList.add('ready')}
 async function start(){
  const version=++attempt;current=null;box.replaceChildren();box.classList.remove('ready','failed');release();
  try{
   if(!idPattern.test(card.id))throw Error();
   const res=await fetch(here('builds/'+card.id+'.json'),{credentials:'omit',signal:AbortSignal.timeout(15000)});
   if(!res.ok)throw Error();
   const source=await assemble(await res.json(),card.id);
   if(version!==attempt||!box.isConnected)return;
   const frame=document.createElement('iframe');frame.title=title;
   frame.setAttribute('sandbox','allow-scripts');frame.referrerPolicy='no-referrer';
   if(mini){frame.setAttribute('inert','');frame.tabIndex=-1;frame.setAttribute('aria-hidden','true');frame.loading='lazy'}
   current=frame;objectURL=URL.createObjectURL(new Blob([source],{type:'text/html'}));frame.src=objectURL;box.append(frame);
  }catch{if(version===attempt)fail()}
 }
 const observer=new ResizeObserver(()=>{if(mini)box.style.setProperty('--scale',box.clientWidth/1280)});
 observer.observe(box);window.addEventListener('message',onMessage);
 box.dispose=()=>{attempt++;observer.disconnect();window.removeEventListener('message',onMessage);box.replaceChildren();release()};
 queueMicrotask(start);return box;
}
export function dispose(container){
 for(const f of container.querySelectorAll('.frame'))f.dispose?.();
}
