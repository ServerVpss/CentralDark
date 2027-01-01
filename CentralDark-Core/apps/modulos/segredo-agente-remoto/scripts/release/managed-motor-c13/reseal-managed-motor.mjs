// Isolated candidate reseal, never builds or publishes. Exact output receipt is mandatory.
import { lstat, readFile, writeFile, mkdir, realpath } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, dirname, isAbsolute, resolve } from 'node:path';
const basePin='02406abc00d012f81e53a1b88b4c3d94bc878c510a88ed8e382d581b8b44e021';
const c135BasePin='2eb45353e94fb85e13029975e02b81968fb7cc6271e6c9b0ea9cb5eabdd8c441';
const c138BasePin='bd500c9619d2a0bd032981dbcac2b6efbfb744d177dd75d7edc9fa3dc3e81e2f';
const c138FinalPin='90c10d20bcd14f98ca6bd7c934773b890f0e4e335bbe6d81bc72bd404475953e';
const c138Outputs=new Map([
 ['dist/native-operation-context.js',[7688,'d437e0eaab8a48edac5554c777a073889f52a795a1f2658bb52e57c75b25c83b']],
 ['dist/native-preflight.js',[5144,'0de46b72e23c52a5dc3e3f65c4c419edadc5eaee31d19e9466e164afcc4c0889']],
 ['dist/native-stdio-claims.js',[9418,'7761f148a08e502c588ad866bde23030ea737c9f2d855130798e1cbb8f8d26a7']],
 ['dist/server.js',[85782,'b6751d5480a7c77872f56d802a1235b3aac85659477db4e43bb6acaac17007bd']],
 ['dist/tools/schemas.js',[12286,'b64909340cfb48f13746a377c8810ccea6afff1a70c7e5e575961458994be110']]
]);
const sha=b=>createHash('sha256').update(b).digest('hex');
const [candidateArg,outputArg,receiptArg]=process.argv.slice(2);
if(!candidateArg||!outputArg||!receiptArg||![candidateArg,outputArg,receiptArg].every(isAbsolute))throw Error('ABSOLUTE_INPUTS_REQUIRED');
const candidate=await realpath(resolve(candidateArg)),output=await realpath(resolve(outputArg));
const c135=candidate.endsWith('managed-motor-c13-5');
const c138=candidate.endsWith('managed-motor-c13-8');
if(candidate===output||(!c135&&!c138&&!candidate.endsWith('managed-motor-c13')))throw Error('ISOLATED_CANDIDATE_REQUIRED');
const manifestPath=join(candidate,'motor-managed-manifest.json');
const manifestStat=await lstat(manifestPath);
if(!manifestStat.isFile()||manifestStat.isSymbolicLink()||(c138&&manifestStat.nlink!==1))throw Error('CANDIDATE_MANIFEST_INVALID');
const oldBytes=await readFile(manifestPath);
if(sha(oldBytes)!==(c138?c138BasePin:c135?c135BasePin:basePin))throw Error('BASELINE_MANIFEST_MISMATCH');
const manifest=JSON.parse(oldBytes);
const changes=JSON.parse(await readFile(receiptArg,'utf8'));
if(!Array.isArray(changes)||!changes.length)throw Error('EXACT_OUTPUT_RECEIPT_REQUIRED');
if(c135&&(changes.length!==1||changes[0].path!=='dist/terminal-manager.js'||changes[0].sha256!=='280f365b36ee696616a10ceb92f229e91a15e086689504f447be84f704012548'||changes[0].bytes!==35325))throw Error('C13_5_OUTPUT_PIN_MISMATCH');
if(c138&&(changes.length!==c138Outputs.size||changes.some(f=>c138Outputs.get(f.path)?.[0]!==f.bytes||c138Outputs.get(f.path)?.[1]!==f.sha256)))throw Error('C13_8_OUTPUT_PIN_MISMATCH');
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
    if(!stat.isFile()||stat.isSymbolicLink()||((c135||c138)&&stat.nlink!==1)||sha(await readFile(to))!==old.sha256)throw Error('CANDIDATE_BASE_FILE_MISMATCH:'+p);
  } else {
    if(c138)throw Error('C13_8_NEW_FILE_NOT_ALLOWED:'+p);
    try {await lstat(to);throw Error('UNEXPECTED_EXISTING_OUTPUT:'+p);} catch(e){if(e.code!=='ENOENT')throw e;}
  }
  prepared.push({p,to,content,old});
}
for(const item of prepared) {
  inventory.set(item.p,{path:item.p,bytes:item.content.length,sha256:sha(item.content)});
}
manifest.motor.files=[...inventory.values()].sort((a,b)=>a.path.localeCompare(b.path,'en'));
const finalBytes=Buffer.from(JSON.stringify(manifest)+'\n');
if(c138&&(manifest.motor.files.length!==21257||sha(finalBytes)!==c138FinalPin))throw Error('C13_8_FINAL_SEAL_MISMATCH');
for(const item of prepared) {
  await mkdir(dirname(item.to),{recursive:true});
  await writeFile(item.to,item.content,{flag:item.old?'w':'wx'});
}
await writeFile(manifestPath,finalBytes);
console.log(JSON.stringify({manifestSha256:sha(finalBytes),motorFiles:manifest.motor.files.length,
  verifiedFiles:manifest.motor.files.length+1,totalFiles:manifest.motor.files.length+2,
  delta:prepared.map(x=>({path:x.p,oldSha256:x.old?.sha256??null,newSha256:sha(x.content),bytes:x.content.length}))}));

