// One exact dependency correction for an isolated C13 payload; no installation/publish.
import { readFile, writeFile, mkdtemp, rm, realpath, lstat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { isAbsolute, join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
const PIN={final:'2eb45353e94fb85e13029975e02b81968fb7cc6271e6c9b0ea9cb5eabdd8c441',baseline:'1edc5982e007aa4242d462010d3eced108e8a8c80d641f51969f92481f333adb',old:'b2012003f71ac2e37e57ea93266770fb80822f1ed95ed0fb5fe81e5aaa3673a9',archive:'5b7f6a3020739ac4bdf2c32300f14388456361bea054d35270a18a3c9949b932',binary:'331303d50b7cb4abe04ee549e57b04f65550ce936da1eeba4d4b05909c96eb29',bytes:5430272,asset:'https://github.com/microsoft/ripgrep-prebuilt/releases/download/v15.0.0/ripgrep-v15.0.0-x86_64-pc-windows-msvc.zip',version:'ripgrep 15.0.0 (rev 3a612f88b8)'};
const sha=x=>createHash('sha256').update(x).digest('hex');
const [rootArg,archiveArg]=process.argv.slice(2);
if(process.platform!=='win32'||!rootArg||!isAbsolute(rootArg)||(archiveArg&&!isAbsolute(archiveArg)))throw Error('WINDOWS_AND_ABSOLUTE_INPUTS_REQUIRED');
const candidate=await realpath(rootArg);
if(!candidate.endsWith('managed-motor-rg-candidate'))throw Error('ISOLATED_CANDIDATE_REQUIRED');
const path='node_modules/@vscode/ripgrep/bin/rg.exe';
const dest=join(candidate,path), manifestPath=join(candidate,'motor-managed-manifest.json');
const original=await readFile(manifestPath), manifest=JSON.parse(original);
if(![PIN.baseline,PIN.final].includes(sha(original))||manifest.motor.files.length!==21257)throw Error('BASELINE_MANIFEST_MISMATCH');
const row=manifest.motor.files.find(x=>x.path===path);
if(!row||!(sha(original)===PIN.baseline ? row.sha256===PIN.old&&row.bytes===5384900 : row.sha256===PIN.binary&&row.bytes===PIN.bytes))throw Error('BASELINE_BINARY_PIN_MISMATCH');
const installed=JSON.parse(await readFile(join(candidate,'node_modules/@vscode/ripgrep/package.json'),'utf8'));
if(installed.version!=='1.17.0')throw Error('RIPGREP_PACKAGE_VERSION_MISMATCH');
const info=await lstat(dest), prior=sha(await readFile(dest));
if(!info.isFile()||info.isSymbolicLink()||info.nlink!==1||![PIN.old,PIN.binary].includes(prior))throw Error('UNSAFE_OR_UNEXPECTED_BINARY');
const work=await mkdtemp(join(tmpdir(),'cd-ripgrep-verified-'));
try {
 const zip=join(work,'official.zip');
 let archive;
 if(archiveArg) archive=await readFile(archiveArg);
 else {const response=await fetch(PIN.asset,{redirect:'follow'});if(!response.ok)throw Error('OFFICIAL_ASSET_HTTP_'+response.status);archive=Buffer.from(await response.arrayBuffer());}
 if(archive.length!==2042989||sha(archive)!==PIN.archive)throw Error('ARCHIVE_PIN_MISMATCH');
 await writeFile(zip,archive,{flag:'wx'});
 const system32=join(process.env.SystemRoot??'C:\\Windows','System32');
 const unpack=spawnSync(join(system32,'tar.exe'),['-xf',zip,'-C',work,'rg.exe'],{cwd:work,windowsHide:true,encoding:'utf8'});
 if(unpack.status!==0)throw Error('EXTRACTION_FAILED');
 const extracted=join(work,'rg.exe'), bytes=await readFile(extracted);
 if(bytes.length!==PIN.bytes||sha(bytes)!==PIN.binary||bytes.readUInt16LE(0)!==0x5a4d||bytes.readUInt16LE(bytes.readUInt32LE(0x3c)+4)!==0x8664)throw Error('BINARY_PIN_OR_ARCH_MISMATCH');
 const probe=spawnSync(extracted,['--version'],{cwd:work,env:{SystemRoot:process.env.SystemRoot??'C:\\Windows',PATH:system32},windowsHide:true,encoding:'utf8',timeout:10000});
 if(probe.status!==0||!probe.stdout.startsWith(PIN.version))throw Error('WINDOWS_LOADER_FAILED');
 if(prior===PIN.old)await writeFile(dest,bytes);
 row.bytes=bytes.length;row.sha256=PIN.binary;
 const sealed=Buffer.from(JSON.stringify(manifest)+'\n');
 if(sha(sealed)!==PIN.final)throw Error('FINAL_MANIFEST_PIN_MISMATCH');
 if(sha(original)!==PIN.final)await writeFile(manifestPath,sealed);
 console.log(JSON.stringify({baselineManifestSha256:PIN.baseline,manifestSha256:sha(sealed),motorFiles:manifest.motor.files.length,expectedVerifiedFiles:21258,expectedTotalFiles:21259,archiveSha256:PIN.archive,path,oldSha256:PIN.old,newSha256:PIN.binary,bytes:PIN.bytes,loaderVersion:PIN.version}));
} finally { await rm(work,{recursive:true,force:true}); }
