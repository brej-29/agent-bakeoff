import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
// Build only from a separately prepared candidate with a byte manifest.
const root=fileURLToPath(new URL('../',import.meta.url));
const name=process.argv[2],worker=process.argv[3]==='--worker';
// Static hosts (GitHub Pages, Cloudflare Pages) get the answer key as a file. A Worker deployment keeps it server-side.
assert.ok(name&&/^[a-z0-9][a-z0-9_-]{0,48}$/i.test(name),'Supply the reviewed candidate name.');
const src=path.join(root,'.local',name);
// The Worker folder sits where wrangler.jsonc expects it. Remove an old one first; nothing is overwritten.
const dest=worker?path.join(root,'dist','worker'):path.join(root,'.local',name+'-web');
const pins=new Map(fs.readFileSync(path.join(src,'SHA256SUMS'),'utf8').trim().split('\n').map(line=>[line.slice(66),line.slice(0,64)]));
const pages=[...pins.keys()].filter(p=>p.startsWith('site/')&&!p.endsWith('.mjs')&&!(worker&&p==='site/builds/key.json')).map(p=>p.slice(5));
const assets=[...pages.map(p=>['site/'+p,p]),['README.md','README.md'],['LICENSE','LICENSE'],...[...pins.keys()].filter(p=>/^rounds\/(?:mid-cli|tiers-cli)\/(?:briefs\/)?[\w.-]+\.(?:json|md)$/.test(p)).map(p=>[p,p])];
const bytes=assets.map(([file])=>{
 const f=path.join(src,file);
 assert.equal(fs.realpathSync.native(f).toLowerCase(),f.toLowerCase());
 const data=fs.readFileSync(f);
 assert.equal(createHash('sha256').update(data).digest('hex'),pins.get(file));
 return data;
});
fs.mkdirSync(path.dirname(dest),{recursive:true});fs.mkdirSync(dest);
for(const [i,[,file]] of assets.entries()){
 const f=path.join(dest,file);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,bytes[i],{flag:'wx'});
}
fs.writeFileSync(path.join(dest,'.nojekyll'),'',{flag:'wx'});
console.log((worker?'Worker':'Static')+' assets prepared from manifest-matched candidate bytes.');
