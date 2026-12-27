import test from 'node:test';
import assert from 'node:assert/strict';
const target=process.env.MCP_TEST_TARGET==='dist'?'dist':'src';
const {conscienciaTools}=await import('../'+target+'/tools/consciencia/consciencia.js');
const {aprendizadoTools}=await import('../'+target+'/tools/aprendizado/aprendizado.js');
const boot='CentralDark-Core/CENTRALDARK_AI_BOOT.yaml';
const leia='CentralDark-Core/LEIA-ME-IA.md';
const inputs={
 ler_regras_inviolaveis:leia,
 ler_consciencia:'CentralDark-Core/docs/CONSCIENCIA/CONSCIENCIA.md',
 ler_pendencias:'CentralDark-Core/docs/PENDENCIAS.md',
 ler_instalador:'CentralDark-Core/docs/INSTALADOR/README.md',
};
const known=[boot,leia,...Object.values(inputs).filter(p=>p!==leia),'CentralDark-Core/docs/CONSCIENCIA/APRENDIZADOS.md'];
function tool(name,arr=conscienciaTools){const t=arr.find(t=>t.name===name);assert.ok(t);return t}
let calls=[];
const original=globalThis.fetch;
test.before(()=>{
  globalThis.fetch=async(url,init={})=>{
    const parsed=new URL(url);const f=decodeURIComponent(parsed.pathname.split('/contents/')[1]||'');
    calls.push({file:f,method:init.method||'GET'});
    assert.equal(init.method||'GET','GET');
    const fixture=known.includes(f);
    return new Response(JSON.stringify(fixture?{content:Buffer.from('fixture:'+f).toString('base64')}:{message:'Not Found'}),{status:fixture?200:404});
  };
});
test.after(()=>globalThis.fetch=original);
for(const [name,file] of Object.entries(inputs)){
 test(name+' canonical lookup',async()=>{
   calls=[];const t=tool(name);assert.equal(t.annotations.readOnlyHint,true);
   const r=await t.handler({},{token:'fixture-token'});
   assert.equal(r.content[0].text,'fixture:'+file);assert.deepEqual(calls,[{file,method:'GET'}]);
 });
}
test('root legacy path 404, no implicit write',async()=>{
 calls=[];const r=await globalThis.fetch('https://api.github.com/repos/ServerVpss/CentralDark/contents/LEIA-ME-IA.md');
 assert.equal(r.status,404);assert.deepEqual(calls,[{file:'LEIA-ME-IA.md',method:'GET'}]);
});
test('kit lists canonical BOOT then LEIA and no stale live path',async()=>{
 calls=[];const r=await tool('kit_boas_vindas',aprendizadoTools).handler({},{});const out=r.content[0].text;
 assert.ok(out.includes('1. `'+boot+'`'));assert.ok(out.includes('2. `'+leia+'`'));
 assert.match(out,/Fonte histórica conexao-ia\/MEMORIA_OPERACIONAL_IA.md: indisponível na MAIN/);
 assert.equal(out.match(/^\d+\. `CentralDark-Core\//gm).length,14);
 assert.match(out,/Primeiro leia BOOT, depois LEIA/);assert.equal(calls.length,0);
});
test('puxar aprendizagem default uses canonical read',async()=>{
 calls=[];const r=await tool('puxar_aprendizados',aprendizadoTools).handler({},{token:'fixture-token'});
 assert.match(r.content[0].text,/fixture:CentralDark-Core\/docs\/CONSCIENCIA\/APRENDIZADOS.md/);
 assert.deepEqual(calls,[{file:'CentralDark-Core/docs/CONSCIENCIA/APRENDIZADOS.md',method:'GET'}]);
});
test('selected canonical read BOOT prior to LEIA',async()=>{
 calls=[];const r=await tool('puxar_aprendizados',aprendizadoTools).handler({fontes:leia+','+boot},{token:'fixture-token'});
 assert.deepEqual(calls,[{file:boot,method:'GET'},{file:leia,method:'GET'}]);
 assert.ok(r.content[0].text.indexOf('fixture:'+boot)<r.content[0].text.indexOf('fixture:'+leia));
});
test('names and annotation write flags unchanged',()=>{
 assert.deepEqual(conscienciaTools.map(t=>t.name),['ler_consciencia','ler_pendencias','ler_regras_inviolaveis','ler_instalador','adicionar_pendencia','fechar_pendencia','atualizar_consciencia']);
 assert.equal(tool('atualizar_consciencia').annotations.destructiveHint,true);
 assert.equal(tool('registrar_aprendizado',aprendizadoTools).annotations.readOnlyHint,false);
});
