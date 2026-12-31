// !RASTRO @owner: segredo-agente-remoto — deterministic Tao 0.35.3 backport.
import { createHash, randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { lstat, mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const archiveName = 'tao-0.35.3.crate';
const archiveSha = 'd1c93047acf68669466a34690ac58cca7010bd1b201e1ec86f1fd0a75d3dd4a9';
const patchSha = 'ddba08c5943fc244a9144f3b4c7b29538a74681a861e13cafc6bfd3ed844cd1f';
const treeSha = '450bc03c134e651c94c551de70e3bfe7fa1b80dfed1d88342fad761c41630284';
const patched = {
  'src/platform_impl/windows/event_loop.rs': 'b024a5028d531ea235f02f6a0f136e71ba0e6c9d1153b82309c3fbe3360b3546',
  'src/platform_impl/windows/window.rs': '5a525fe04aac8d6500c9a3ae5a29cbc17127c3888fe4f63c0a0434e97a3170bc',
};
const base = {
  'src/platform_impl/windows/event_loop.rs': '33ecfbd4b54419a72befb914170873b1481ed60d9458d9914d6dd704569de04e',
  'src/platform_impl/windows/window.rs': 'b9103d2c48e4b5e78cc0ebc9a68b9117ef03aca0d72bd04f6aeebaf03948629d',
};
const dir=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(dir,'..','..');
const vendor=path.join(root,'src-tauri','vendor');
const target=path.join(vendor,'tao-0.35.3');
const patchFile=path.join(dir,'tao-0.35.3-backport.patch');
const sha=b=>createHash('sha256').update(b).digest('hex');

function run(program,args,cwd) {
  const result=spawnSync(program,args,{cwd,stdio:'inherit'});
  if(result.status!==0)throw Error('TAO_PREP_COMMAND_FAILED:'+program);
}
async function checkFiles(directory,pins) {
  for(const [name,want] of Object.entries(pins)) {
    if(sha(await readFile(path.join(directory,name)))!==want)throw Error('TAO_FILE_DIGEST_MISMATCH:'+name);
  }
}
async function verifyTree(directory) {
  const files=[];
  async function walk(d,prefix='') {
    for(const e of await readdir(d,{withFileTypes:true})) {
      const relative=prefix+e.name,full=path.join(d,e.name),stat=await lstat(full);
      if(stat.isSymbolicLink())throw Error('TAO_TREE_LINK:'+relative);
      if(stat.isDirectory())await walk(full,relative+'/');
      else if(stat.isFile())files.push({path:relative,sha256:sha(await readFile(full))});
      else throw Error('TAO_TREE_INVALID:'+relative);
    }
  }
  if((await lstat(directory)).isSymbolicLink())throw Error('TAO_DIRECTORY_LINK');
  await walk(directory);files.sort((a,b)=>a.path.localeCompare(b.path,'en'));
  if(files.length!==119||sha(Buffer.from(JSON.stringify(files)))!==treeSha)throw Error('TAO_TREE_SEAL_MISMATCH');
  await checkFiles(directory,patched);
  console.log('TAO_VENDOR_VERIFIED 119 '+treeSha);
}
async function findArchive() {
  const explicit=process.env.CENTRALDARK_TAO_CRATE;
  if(explicit) {
    if(!path.isAbsolute(explicit))throw Error('TAO_ARCHIVE_PATH_MUST_BE_ABSOLUTE');
    return readFile(explicit);
  }
  const cache=path.join(process.env.CARGO_HOME??path.join(homedir(),'.cargo'),'registry','cache');
  if(existsSync(cache)) {
    for(const entry of await readdir(cache,{withFileTypes:true})) {
      if(!entry.isDirectory())continue;
      const candidate=path.join(cache,entry.name,archiveName);
      if(existsSync(candidate)) {
        const bytes=await readFile(candidate);
        if(sha(bytes)===archiveSha)return bytes;
      }
    }
  }
  if(!process.argv.includes('--fetch'))throw Error('TAO_ARCHIVE_NOT_CACHED: supply CENTRALDARK_TAO_CRATE or run documented --fetch');
  const response=await fetch('https://static.crates.io/crates/tao/tao-0.35.3.crate',{redirect:'error'});
  if(!response.ok)throw Error('TAO_ARCHIVE_FETCH_FAILED:'+response.status);
  return Buffer.from(await response.arrayBuffer());
}
if(sha(await readFile(patchFile))!==patchSha)throw Error('TAO_PATCH_DIGEST_MISMATCH');
if(existsSync(target)){await verifyTree(target);}
else {
  const bytes=await findArchive();
  if(sha(bytes)!==archiveSha)throw Error('TAO_ARCHIVE_DIGEST_MISMATCH');
  await mkdir(vendor,{recursive:true});
  const work=path.join(vendor,'.tao-prep-'+randomUUID());
  await mkdir(work);
  const archive=path.join(work,archiveName);
  await writeFile(archive,bytes,{flag:'wx'});
  run('tar',['-xf',archive,'-C',work],work);
  const extracted=path.join(work,'tao-0.35.3');
  await checkFiles(extracted,base);
  run('git',['-c','core.autocrlf=false','apply','--check',patchFile],extracted);
  run('git',['-c','core.autocrlf=false','apply',patchFile],extracted);
  await verifyTree(extracted);
  if(existsSync(target))throw Error('TAO_VENDOR_ALREADY_EXISTS');
  // Both paths are fixed children of this app's own vendor directory.
  await rename(extracted,target);
  await verifyTree(target);
  // Keep a failed stage for diagnosis; on success the tiny archive remains
  // in the ignored staging directory, never in Git.
  console.log('TAO_VENDOR_READY');
}


