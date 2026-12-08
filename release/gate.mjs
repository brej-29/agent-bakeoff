import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const encoder=new TextDecoder('utf-8',{fatal:true});
// Reviewed binary files: the share card and unmodified Fontsource OFL fonts (see site/fonts/OFL-NOTICES.txt).
const mediaPins={
  "site/fonts/big-shoulders.woff2": "075292b13a638821b34726b33e49b3b711c4b9bee9b42f2bb68fa3b6ec888f2b",
  "site/fonts/builds/dm-sans-latin-wght-normal.woff2": "9fea608a947e67020c33cad9a6fe3d60c54119dfb8cff87768a8117a15ed7543",
  "site/fonts/builds/fraunces-latin-opsz-italic.woff2": "066710ce7ed235a339d3d6cdcc8b55c0bea5632232662d83aacea25852108271",
  "site/fonts/builds/fraunces-latin-opsz-normal.woff2": "7234ed860a9cc83045413c4faee63c960a8f2d1917adcf728119307d56e0d783",
  "site/fonts/builds/fraunces-latin-standard-italic.woff2": "066710ce7ed235a339d3d6cdcc8b55c0bea5632232662d83aacea25852108271",
  "site/fonts/builds/fraunces-latin-standard-normal.woff2": "7234ed860a9cc83045413c4faee63c960a8f2d1917adcf728119307d56e0d783",
  "site/fonts/builds/instrument-serif-latin-400-italic.woff2": "5a51946dfffa82972bc98745359c46761515641fda557c25116459a9f83da4a7",
  "site/fonts/builds/instrument-serif-latin-400-normal.woff2": "5eb09b5ac0e28b67c2f041c8ba6d244604ca0c0980d65912ab2d47fed84ddc31",
  "site/fonts/builds/inter-latin-wght-normal.woff2": "3100e775e8616cd2611beecfa23a4263d7037586789b43f035236a2e6fbd4c62",
  "site/fonts/builds/noto-sans-malayalam-malayalam-400-normal.woff2": "4b0f383b9ebf2e7ecc82a06dc5e40efec4bd6d7a4f1a090652028ab856412dfe",
  "site/fonts/builds/noto-sans-malayalam-malayalam-700-normal.woff2": "efa8853223b300f62694dd5bd36066742e9bb556297db983deae3e88329ea503",
  "site/fonts/builds/noto-sans-malayalam-malayalam-wght-normal.woff2": "c21d9e855daa5f1e3e8aeccc53fe469d98a7dc41abb4d85bd6d8574341559eec",
  "site/fonts/builds/noto-sans-tamil-supplement-tamil-supplement-400-normal.woff2": "55b531b1c55b2443d0452062680646a17027dc6862ce7ad493463c77982dccf0",
  "site/fonts/builds/noto-sans-tamil-tamil-wght-normal.woff2": "98e5b968b0e64d56a5833e1f8059453784190564ceeeda96613fd87282d3d8a1",
  "site/fonts/builds/noto-serif-malayalam-malayalam-wght-normal.woff2": "4bade43046fb1db739a55b1e08ef9b67f202b9f3033b4d6b2b7aef6a60cfd151",
  "site/fonts/builds/playfair-display-latin-wght-italic.woff2": "54af24bd0f911f0fd7399d5445ea2023ff501d6a69f2d728f1213072f977ab14",
  "site/fonts/builds/playfair-display-latin-wght-normal.woff2": "e0c764a8e9e1cce92163c55bac4b2ad6cd4cf8c696ce2289ab5c41565e65b7e2",
  "site/fonts/malayalam.woff2": "4b0f383b9ebf2e7ecc82a06dc5e40efec4bd6d7a4f1a090652028ab856412dfe",
  "site/fonts/public-sans.woff2": "5ed4d31c988e73b258894244f209069ebe77dc7e564861954b21198b6de90d68",
  "site/fonts/tamil.woff2": "6b240e875a16a2e0c1c918f9927531c3bf27874768bdaef9f204da88270275c8",
  "site/share.png": "333967dd5d585aa7c92de068065447d1fe508435ff46111e8ebc0ccba0e456b7"
};
function safeFile(file,relative){
 const s=fs.lstatSync(file);
 assert.ok(s.isFile()&&s.nlink===1&&s.size<=8*1024*1024);
 assert.equal(fs.realpathSync.native(file).toLowerCase(),path.resolve(file).toLowerCase());
 const bytes=fs.readFileSync(file);
 if(Object.hasOwn(mediaPins,relative)){assert.equal(sha(bytes),mediaPins[relative]);return bytes}
 const text=encoder.decode(bytes);
 assert.ok(!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u2014]/.test(text));
 // Three previously reviewed base-36 Unicode range tables also occur in the archived renditions.
 const tables=new Set(['e34f90a45155fae3fd602ac150ba211834c22725af3ab0db086d2455a4cee9d8','d6eb8ca428ba2a5a39a2b2279c962eea05bf07a5ce5360e5f897c7a4426136de','093c117d4f7fb1650c9d20f6760b639b5724243db057129d9f2f36d7490a5bd8']);
 const checked=/^site\/builds\/[a-f0-9]{24}\.json$/.test(relative||'')?text.replace(/[A-Za-z0-9+/]{220,}/g,token=>tables.has(sha(token))?'unicode-table':token):text;
 assert.ok(!/data:\s*(?:image|video|audio|font)\/|data:[^,\r\n]{0,120};base64,|[a-zA-Z0-9+/]{220,}={0,2}/i.test(checked));
 assert.ok(!/[\w.+-]+@[\w-]+\.[a-z]{2,}|(?:[a-z]:[\\/]|\/)(?:Users|home|bench)[\\/][\w.-]+[\\/]/i.test(text));
 return bytes;
}
function inventory(dir){
 const names=[];
 function walk(parent){
  for(const e of fs.readdirSync(parent,{withFileTypes:true})){
   const f=path.join(parent,e.name);
   assert.ok(!e.isSymbolicLink());
   if(e.isDirectory())walk(f);
   else {assert.ok(e.isFile());names.push(path.relative(dir,f).split(path.sep).join('/'))}
  }
 }
 walk(dir);return names.sort();
}
function run(){
 const [mode,name='export']=process.argv.slice(2);
 assert.ok(['prepare','verify'].includes(mode)&&/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,48}$/.test(name));
 const staging=path.join(root,'.local'),dest=path.join(staging,name);
 fs.mkdirSync(staging,{recursive:true});
 assert.equal(fs.realpathSync.native(staging).toLowerCase(),staging.toLowerCase());
 const files=JSON.parse(fs.readFileSync(new URL('files.json',import.meta.url),'utf8')).sort();
 assert.ok(files.length>0&&new Set(files).size===files.length);
 for(const f of files)assert.ok(/^[\w./-]+$/.test(f)&&!f.split('/').some(x=>!x||x==='..'||x==='.'||x==='.git'||x==='.local'));
 if(mode==='prepare'){
  const prepared=files.map(f=>[f,safeFile(path.join(root,f),f)]);
  fs.mkdirSync(dest);
  for(const [f,bytes] of prepared){
   const target=path.join(dest,f);
   fs.mkdirSync(path.dirname(target),{recursive:true});
   fs.writeFileSync(target,bytes,{flag:'wx'});
  }
  fs.writeFileSync(path.join(dest,'SHA256SUMS'),prepared.map(([f,b])=>sha(b)+'  '+f+'\n').join(''),{flag:'wx'});
  console.log('Candidate prepared. Exact-key verification pending.');return;
 }
 const key=process.env.OMNIROUTE_API_KEY;
 if(!key||!key.trim()){console.error('Blocked: exact-check variable absent.');process.exitCode=1;return}
 // Self-contained exact match on every path and every byte, in plain, base64 and URL-encoded forms. Never prints the value.
 const needles=[key,Buffer.from(key).toString('base64'),encodeURIComponent(key)].filter(n=>n.length>=8);
 assert.ok(needles.length>0);
 for(const f of inventory(dest)){const bytes=fs.readFileSync(path.join(dest,f));assert.ok(!needles.some(n=>f.includes(n)||bytes.includes(n)))}
 const operator=path.resolve(process.env.STUDY_ROOT,'operator');
 const frozen={'local.js':'f90af7c4d985a13c057d6a5ad7250132e474c9397a5bb6ad8fab1c059ab443c5','scan-policy.js':'4a9e3985ce1c1bc442d0dcc588ea57643f52fef400ae257adc47df091348aff5'};
 for(const [file,digest] of Object.entries(frozen))assert.equal(sha(fs.readFileSync(path.join(operator,file))),digest);
 const {readSafeTree,secretScanner}=createRequire(import.meta.url)(path.join(operator,'local.js'));
 readSafeTree(dest);
 assert.deepEqual(inventory(dest),[...files,'SHA256SUMS'].sort());
 const manifest=files.map(f=>sha(safeFile(path.join(dest,f),f))+'  '+f+'\n').join('');
 assert.equal(safeFile(path.join(dest,'SHA256SUMS')).toString(),manifest);
 assert.equal(secretScanner().scanTree(dest),0);
 console.log('Pass');
}
try{run()}catch{console.error('Blocked: candidate verification or preparation failed.');process.exitCode=1;}
