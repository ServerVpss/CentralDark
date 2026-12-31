// Isolated candidate reseal, never builds or publishes. Exact output receipt is mandatory.
import { lstat, readFile, writeFile, mkdir, realpath } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, dirname, isAbsolute, resolve } from 'node:path';
const basePin='02406abc00d012f81e53a1b88b4c3d94bc878c510a88ed8e382d581b8b44e021';
const c135BasePin='2eb45353e94fb85e13029975e02b81968fb7cc6271e6c9b0ea9cb5eabdd8c441';
const sha=b=>createHash('sha256').update(b).digest('hex');
const [candidateArg,outputArg,receiptArg]=process.argv.slice(2);
if(!candidateArg||!outputArg||!receiptArg||![candidateArg,outputArg,receiptArg].every(isAbsolute))throw Error('ABSOLUTE_INPUTS_REQUIRED');
const candidate=await realpath(resolve(candidateArg)),output=await realpath(resolve(outputArg));
const c135=candidate.endsWith('managed-motor-c13-5');
if(candidate===output||(!c135&&!candidate.endsWith('managed-motor-c13')))throw Error('ISOLATED_CANDIDATE_REQUIRED');
const manifestPath=join(candidate,'motor-managed-manifest.json');
const oldBytes=await readFile(manifestPath);
if(sha(oldBytes)!==(c135?c135BasePin:basePin))throw Error('BASELINE_MANIFEST_MISMATCH');
const manifest=JSON.parse(oldBytes);
const changes=JSON.parse(await readFile(receiptArg,'utf8'));
if(!Array.isArray(changes)||!changes.length)throw Error('EXACT_OUTPUT_RECEIPT_REQUIRED');
if(c135&&(changes.length!==1||changes[0].path!=='dist/terminal-manager.js'||changes[0].sha256!=='280f365b36ee696616a10ceb92f229e91a15e086689504f447be84f704012548'||changes[0].bytes!==35325))throw Error('C13_5_OUTPUT_PIN_MISMATCH');
const inventory=new Map(manifest.motor.files.map(f=>[f.path,f]));
const seen=new Set(),prepared=[];
for(const change of changes) {
  const p=change.path;
  if(typeof p!=='string'||!p.startsWith('dist/')||p.includes('\\')||p.split('/').some(s=>!s||s==='.'||s==='..'||/[<>:"|?*]/.test(s) || Array.from(s).some(c=>c.charCodeAt(0)<32))||
    seen.has(p.toLowerCase())||!/^[a-f0-9]{64}$/.test(change.sha256))throw Error('INVALID_RECEIPT_PATH');
  seen.add(p.toLowerCase());
  const from=join(output,p),to=join(candidate,p);
  if(!(await lstat(from)).isFile()||(await lstat(from)).isSymbolicLink())throw Error('OUTPUT_INVALID:'+p);
  const content=await readFile(from);
  if(sha(content)!==change.sha256 || (change.bytes!==undefined&&content.length!==change.bytes))throw Error('OUTPUT_RECEIPT_MISMATCH:'+p);
  const old=inventory.get(p);
  if(old) {
    const stat=await lstat(to);
    if(!stat.isFile()||stat.isSymbolicLink()||(c135&&stat.nlink!==1)||sha(await readFile(to))!==old.sha256)throw Error('CANDIDATE_BASE_FILE_MISMATCH:'+p);
  } else {
    try {await lstat(to);throw Error('UNEXPECTED_EXISTING_OUTPUT:'+p);} catch(e){if(e.code!=='ENOENT')throw e;}
  }
  prepared.push({p,to,content,old});
}
for(const item of prepared) {
  await mkdir(dirname(item.to),{recursive:true});
  await writeFile(item.to,item.content,{flag:item.old?'w':'wx'});
  inventory.set(item.p,{path:item.p,bytes:item.content.length,sha256:sha(item.content)});
}
manifest.motor.files=[...inventory.values()].sort((a,b)=>a.path.localeCompare(b.path,'en'));
const finalBytes=Buffer.from(JSON.stringify(manifest)+'\n');
await writeFile(manifestPath,finalBytes);
console.log(JSON.stringify({manifestSha256:sha(finalBytes),motorFiles:manifest.motor.files.length,
  verifiedFiles:manifest.motor.files.length+1,totalFiles:manifest.motor.files.length+2,
  delta:prepared.map(x=>({path:x.p,oldSha256:x.old?.sha256??null,newSha256:sha(x.content),bytes:x.content.length}))}));

