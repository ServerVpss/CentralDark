import {build} from 'esbuild'
import fs from 'node:fs/promises'
import path from 'node:path'
const external=['@hermes/plugin-sdk','@hermes/plugin-sdk/status','react','react/jsx-runtime','react/jsx-dev-runtime']
const raw={name:'raw-assets',setup(b){b.onResolve({filter:/\?raw$/},a=>({path:path.resolve(a.resolveDir,a.path.slice(0,-4)),namespace:'cd-raw'}));b.onLoad({filter:/.*/,namespace:'cd-raw'},async a=>({contents:await fs.readFile(a.path,'utf8'),loader:'text'}))}}
const common={plugins:[raw],bundle:true,platform:'browser',format:'esm',target:'es2022',jsx:'automatic',external,define:{'import.meta.env.DEV':'false','process.env.NODE_ENV':'"production"'},loader:{'.html':'text','.png':'dataurl','.webp':'dataurl','.svg':'dataurl','.woff2':'dataurl'},write:false,logLevel:'warning',metafile:true}
const first=await build({...common,entryPoints:['source/plugin.tsx'],outdir:'_compile'})
const css=first.outputFiles.filter(f=>f.path.endsWith('.css')).map(f=>f.text).join('\n')
if(!css.length)throw Error('No plugin stylesheet')
const entry=`import original from './source/plugin.tsx';
const css=${JSON.stringify(css)};
export default { ...original, id:'centraldark-visual', register(ctx) {
  const style=document.createElement('style');
  style.dataset.centraldarkPlugin='visual'; style.textContent=css;
  document.head.appendChild(style); ctx.onDispose(()=>style.remove());
  original.register(ctx);
} };`
const banner='import * as __cdReact from "react"; import * as __cdJSX from "react/jsx-runtime"; const require=(id)=>{if(id==="react")return __cdReact;if(id==="react/jsx-runtime")return __cdJSX;throw new Error("Unexpected plugin require: "+id)};'
const second=await build({...common,stdin:{contents:entry,resolveDir:process.cwd(),sourcefile:'disk-entry.ts',loader:'ts'},loader:{'.html':'text',...common.loader,'.css':'empty'},outfile:'package/desktop/plugin.js',minify:true,banner:{js:banner}})
const imports=Object.values(second.metafile.outputs).flatMap(o=>o.imports||[])
if(imports.some(i=>!external.includes(i.path))) throw Error('Unexpected unbundled import '+JSON.stringify(imports))
await fs.mkdir('package/desktop',{recursive:true})
const js=second.outputFiles.find(f=>f.path.endsWith('plugin.js'))
await fs.writeFile('package/desktop/plugin.js',js.contents)
console.log('DISK_BUNDLE_OK',js.contents.length,'CSS',css.length, 'imports',JSON.stringify(imports))
