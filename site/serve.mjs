import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomBytes} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {play,stats,expire} from '../ballot/api.mjs';
// Local preview of the static site plus the optional practice service. BASE_PATH=/agent-bakeoff/ mimics a subpath host.
const root=fileURLToPath(new URL('../',import.meta.url));
const work=path.join(root,'.local');
fs.mkdirSync(work,{recursive:true});
const catalogPath=path.join(work,'catalog.json');
const catalog=fs.existsSync(catalogPath)?JSON.parse(fs.readFileSync(catalogPath,'utf8')):[];
const sql=new DatabaseSync(path.join(work,'practice-game.sqlite'));
sql.exec(fs.readFileSync(new URL('../ballot/schema.sql',import.meta.url),'utf8'));
const db={prepare(query){const s=sql.prepare(query);return {bind(...args){return {first:()=>s.get(...args),run:()=>s.run(...args)}}}}};
const secret=path.join(work,'practice-key');
if(!fs.existsSync(secret))fs.writeFileSync(secret,randomBytes(32).toString('hex'),{flag:'wx',mode:0o600});
const key=fs.readFileSync(secret,'utf8');
await expire(db);
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.md':'text/plain','.txt':'text/plain','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','':'text/plain'};
const port=Number(process.env.PREVIEW_PORT||4173),host='127.0.0.1',base=process.env.BASE_PATH||'/';
const api=process.env.PRACTICE_API!=='off';
// Same layout as the static export: site files at the root, plus README, LICENSE and the round evidence.
const files=new Map(JSON.parse(fs.readFileSync(path.join(root,'release/files.json'),'utf8')).flatMap(p=>
 p.startsWith('site/')&&!p.endsWith('.mjs')?[[p.slice(5),p]]:/^(README\.md|LICENSE|rounds\/(?:mid-cli|tiers-cli)\/.+)$/.test(p)?[[p,p]]:[]));
http.createServer(async(req,res)=>{
 try{
  if(req.headers.host!==host+':'+port){res.writeHead(403).end();return}
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cache-Control','no-store');
  const url=new URL(req.url,'http://'+req.headers.host);
  if(!url.pathname.startsWith(base)){res.writeHead(302,{Location:base}).end();return}
  const name=decodeURIComponent(url.pathname.slice(base.length))||'index.html';
  if(name==='api/stats'&&api&&req.method==='GET'){const r=await stats(db);res.writeHead(r.status,Object.fromEntries(r.headers));res.end(await r.text());return}
  if(name==='api/round'&&api){
   let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>600){res.writeHead(413).end();return}}
   const request=new Request(url,{method:req.method,headers:req.headers,...(req.method==='POST'?{body:raw}:{})});
   const result=await play(request,{db,catalog,key,client:req.socket.remoteAddress});
   res.writeHead(result.status,Object.fromEntries(result.headers));res.end(await result.text());return;
  }
  if(req.method!=='GET'||!files.has(name)){res.writeHead(404,{'Content-Type':'text/plain'}).end('Not found');return}
  const file=path.join(root,files.get(name));
  res.setHeader('Content-Type',(types[path.extname(file)]||'application/octet-stream')+'; charset=utf-8');
  res.end(fs.readFileSync(file));
 }catch{if(!res.headersSent)res.writeHead(500);res.end()}
}).listen(port,host,()=>console.log('Agent Bakeoff local preview http://'+host+':'+port+base+(api?'':' (static only)')));
