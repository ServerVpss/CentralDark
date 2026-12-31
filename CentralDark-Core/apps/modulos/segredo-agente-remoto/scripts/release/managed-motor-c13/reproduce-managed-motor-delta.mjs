// Exact source-delta build for historical motor 0.3.3. Does not install dependencies.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import path from 'node:path';
const [sourceDir,compilerPath,receiptPath,outputDir]=process.argv.slice(2);
if (![sourceDir,compilerPath,receiptPath,outputDir].every(p=>p&&path.isAbsolute(p)))
  throw Error('ABSOLUTE_SOURCE_COMPILER_RECEIPT_OUTPUT_REQUIRED');
const sha=b=>createHash('sha256').update(b).digest('hex');
if (sha(await readFile(compilerPath))!=='dd17428736a07e1db1a138d8a14295ddb2699ba780ee15038acdd2c6da5373a0')
  throw Error('COMPILER_HASH_MISMATCH');
const ts=createRequire(import.meta.url)(compilerPath);
if(ts.version!=='5.8.3')throw Error('COMPILER_VERSION_MISMATCH');
const receipt=JSON.parse(await readFile(receiptPath,'utf8'));
if(!Array.isArray(receipt)||!receipt.length)throw Error('OUTPUT_RECEIPT_REQUIRED');
const seen=new Set(),prepared=[];
for(const item of receipt) {
  const name=item.path;
  if(typeof name!=='string'||!name.startsWith('dist/')||!name.endsWith('.js')||name.includes('\\')||
    name.split('/').some(s=>!s||s==='.'||s==='..')||seen.has(name.toLowerCase()))throw Error('RECEIPT_PATH_INVALID');
  seen.add(name.toLowerCase());
  const relative=name.slice(5).replace(/\.js$/,'.ts').split('/').join(path.sep);
  const source=(await readFile(path.join(sourceDir,'src',relative),'utf8')).replace(/\r\n/g,'\n');
  const compiled=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.ES2022,strict:true},fileName:relative,reportDiagnostics:true});
  if(compiled.diagnostics?.some(d=>d.category===ts.DiagnosticCategory.Error))throw Error('TRANSPILE_FAILED:'+relative);
  const bytes=Buffer.from(compiled.outputText);
  if(sha(bytes)!==item.sha256||bytes.length!==item.bytes)throw Error('REPRODUCED_OUTPUT_MISMATCH:'+name);
  prepared.push({name,bytes});
}
await mkdir(outputDir);
for(const item of prepared) {
  const file=path.join(outputDir,item.name);
  await mkdir(path.dirname(file),{recursive:true});
  await writeFile(file,item.bytes,{flag:'wx'});
}
console.log(JSON.stringify({compiler:ts.version,reproducedOutputs:prepared.length,allOutputDigestsMatch:true}));


