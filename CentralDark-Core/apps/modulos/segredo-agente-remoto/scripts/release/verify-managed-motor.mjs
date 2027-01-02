// !RASTRO @owner: segredo-agente-remoto
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join, resolve, isAbsolute } from 'node:path';
const PIN = Object.freeze({
  source:'ServerVpss/CentralDarkDesktopCommanderMCP', tag:'plugin-v0.1.5',
  commit:'7d41836afcd6758c4c6b302699e4768563b5de02',
  name:'@centraldark/desktop-commander', version:'0.3.3',
  manifestSha256:'90c10d20bcd14f98ca6bd7c934773b890f0e4e335bbe6d81bc72bd404475953e',
  c138BaseManifestSha256:'bd500c9619d2a0bd032981dbcac2b6efbfb744d177dd75d7edc9fa3dc3e81e2f',
  c138SourcePatchSha256:'92939a8679554804b136e76bbaa1c1f762a08072cd54d3aa980fb1d30f1692b3',
  c138OutputReceiptSha256:'bccc821c2459f20cff3a346783f04cb5da60cddae1d10fae63e922e819efdacc',
  runtimeSha256:'b48b0224081224cda1f49374e2fc63d143041ade51754f0cc6608fe8510ba29e',
  runtimeVersion:'v26.5.1', motorFiles:21257,
  baselineManifestSha256:'02406abc00d012f81e53a1b88b4c3d94bc878c510a88ed8e382d581b8b44e021',
  sourcePatchSha256:'fb7e04dcda721f56fc2b9b70e81dd028ac29acab9f34b8bffe3f5022d82eb0b8',
  outputReceiptSha256:'1747939d35969ab3de6f5ccf83e03c485551948c1bf25af5c4c18ab23d59ba01',
  c135BaseManifestSha256:'2eb45353e94fb85e13029975e02b81968fb7cc6271e6c9b0ea9cb5eabdd8c441',
  c135SourcePatchSha256:'4a7ae7d22ea6adcfa1f125da4beab9ca9beba4ad2ba94a0c6349da9dd170d698',
  c135OutputReceiptSha256:'d2d0ad78560167fa3a4f54db1959334246ecb20cc33bd3d7c18176ca1baaa623',
});
const manifestName='motor-managed-manifest.json';
const sha = data => createHash('sha256').update(data).digest('hex');
async function hash(path) {
  const h=createHash('sha256');
  for await (const chunk of createReadStream(path)) h.update(chunk);
  return h.digest('hex');
}
async function verify(input) {
  if (!input || !isAbsolute(input)) throw new Error('ABSOLUTE_MOTOR_ROOT_REQUIRED');
  const root=resolve(input);
  const rootStat=await lstat(root);
  if (!rootStat.isDirectory() || rootStat.isSymbolicLink()) throw new Error('MOTOR_ROOT_INVALID');
  const mp=join(root,manifestName), stat=await lstat(mp);
  if (!stat.isFile() || stat.isSymbolicLink()) throw new Error('MOTOR_MANIFEST_INVALID');
  const bytes=await readFile(mp);
  if(sha(bytes)!==PIN.manifestSha256) throw new Error('MOTOR_MANIFEST_SHA256_MISMATCH');
  const m=JSON.parse(bytes);
  if (m.schema!==1 || m.motor?.name!==PIN.name || m.motor?.version!==PIN.version ||
      m.motor?.files?.length!==PIN.motorFiles || m.runtime?.path!=='runtime/node.exe' ||
      m.runtime?.sha256!==PIN.runtimeSha256 || m.runtime?.version!==PIN.runtimeVersion)
    throw new Error('MOTOR_IDENTITY_MISMATCH');
  const expected=new Map(), normalized=new Set();
  for(const item of [...m.motor.files,m.runtime]) {
    const p=item.path;
    if(typeof p!=='string' || isAbsolute(p) || p.includes('\\') ||
        p.split('/').some(s=>!s || s==='.' || s==='..' || /[<>:"|?*]/.test(s) || Array.from(s).some(c=>c.charCodeAt(0)<32) || /[ .]$/.test(s)) ||
        !Number.isSafeInteger(item.bytes) || item.bytes<0 || !/^[a-f0-9]{64}$/.test(item.sha256) ||
        normalized.has(p.toLowerCase()) || p.toLowerCase()===manifestName)
      throw new Error('MOTOR_MANIFEST_PATH_INVALID');
    normalized.add(p.toLowerCase()); expected.set(p,item);
  }
  const files=[];
  async function walk(dir,prefix='') {
    for(const entry of await readdir(dir,{withFileTypes:true})) {
      const actual=join(dir,entry.name), relative=prefix+entry.name, info=await lstat(actual);
      if(info.isSymbolicLink()) throw new Error('MOTOR_LINK:'+relative);
      if(info.isDirectory()) await walk(actual,relative+'/');
      else if(info.isFile()) {
        if(relative===manifestName) continue;
        const item=expected.get(relative);
        if(!item || info.size!==item.bytes) throw new Error('MOTOR_EXTRA_OR_LENGTH_MISMATCH:'+relative);
        files.push({actual,item});
      } else throw new Error('MOTOR_NON_FILE:'+relative);
    }
  }
  await walk(root);
  if(files.length!==expected.size) throw new Error('MOTOR_FILE_COUNT_MISMATCH');
  let cursor=0;
  await Promise.all(Array.from({length:12},async()=>{
    for(;;) {
      const file=files[cursor++];
      if(!file) return;
      if(await hash(file.actual)!==file.item.sha256) throw new Error('MOTOR_SHA256_MISMATCH:'+file.item.path);
    }
  }));
  return {...PIN,verifiedFiles:files.length,totalFiles:files.length+1};
}
try { console.log(JSON.stringify(await verify(process.argv[2]))); }
catch(error) { console.error(error.message); process.exitCode=1; }



