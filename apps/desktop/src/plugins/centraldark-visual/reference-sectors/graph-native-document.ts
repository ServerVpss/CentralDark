import structuralGraphText from './graph-assets/graph-structural.json?raw'
/** Adapter for the existing graph-panel owner. No HTTP listener or second graph store. */
export const GRAPH_BINDING = 'centraldark-harness-graph-panel'
export const GRAPH_LIBRARIES = [
  ['https://unpkg.com/three@0.160.0/build/three.min.js', 'public/three-umd.js'],
  ['https://unpkg.com/3d-force-graph@1.73.4/dist/3d-force-graph.min.js', 'public/3d-force-graph.min.js'],
  ['https://unpkg.com/three-spritetext@1.8.2/dist/three-spritetext.min.js', 'public/three-spritetext.min.js']
] as const
export type GraphMode = 'vivo' | 'ui' | 'full'
export type GraphRead = (path: string) => Promise<unknown>
export function isGraphMode(mode: unknown): mode is GraphMode {
  return mode === 'vivo' || mode === 'ui' || mode === 'full'
}
export function graphPath(root: string, mode: GraphMode) {
  const base = root.replace(/\\/g, '/').replace(/\/+$/, '')
  if (!base.endsWith('/graph-panel')) {
    throw new Error('Pasta graph-panel inválida')
  }
  if (!isGraphMode(mode)) {
    throw new Error('Modo de grafo inválido')
  }
  return mode === 'vivo'
    ? base + '/../status/graph-data.json'
    : base + (mode === 'full' ? '/data/graph-full.json' : '/data/graph.json')
}
export async function graphReadComplete(read: GraphRead, file: string): Promise<string> {
  const result = (await read(file)) as { text?: unknown; byteSize?: number; truncated?: boolean; binary?: boolean }
  if (
    typeof result?.text !== 'string' ||
    !result.text ||
    result.binary ||
    result.truncated ||
    result.byteSize !== new TextEncoder().encode(result.text).byteLength
  ) {
    throw new Error('Leitura incompleta do Grafo Vivo')
  }
  return result.text
}
export function graphParse(text: string) {
  const value = JSON.parse(text)
  if (!value || !Array.isArray(value.nodes) || !Array.isArray(value.edges ?? value.links)) {
    throw new Error('Dados do grafo inválidos')
  }
  const time = [value.updatedAt, value.servedAt, value.meta?.updatedAt].find(
    x => typeof x === 'string' && Number.isFinite(Date.parse(x))
  )
  return { ...value, edges: value.edges ?? value.links, servedAt: time ?? null }
}
/** Prefer the actual full Graphify feed. Only its absence permits the labeled structural projection. */
export async function readGraphMode(read: GraphRead, root: string, mode: GraphMode) {
  const path = graphPath(root, mode)
  try {
    const data = graphParse(await graphReadComplete(read, path))
    if (mode === 'full' && !data.nodes.length) {
      throw new Error('Grafo completo vazio')
    }
    return { data, partial: false, historical: false }
  } catch (error) {
    if (mode === 'vivo' || mode === 'ui') {
      // Prefer the generator output for an unavailable live feed; otherwise read the original dated sample.
      let data
      try {
        if (mode === 'ui') {
          throw new Error('Current graph unavailable')
        }
        data = graphParse(await graphReadComplete(read, graphPath(root, 'ui')))
      } catch {
        const historical = root.replace(/[\\/]+$/, '') + '/data/graph-historical.json'
        data = graphParse(await graphReadComplete(read, historical))
      }
      return {
        data: { ...data, meta: { ...data.meta, projection: 'local-historical' } },
        partial: false,
        historical: true
      }
    }
    if (mode !== 'full') {
      throw error
    }
    return { data: graphParse(structuralGraphText), partial: true, historical: false }
  }
}
export function buildGraphDocument(html: string, libraries: readonly string[]) {
  if (libraries.length !== GRAPH_LIBRARIES.length) {
    throw new Error('Bibliotecas do Grafo incompletas')
  }
  const replace = (from: string, to: string) => {
    if (html.split(from).length !== 2) {
      throw new Error('Contrato do renderer original mudou')
    }
    html = html.replace(from, () => to)
  }
  GRAPH_LIBRARIES.forEach(([url], i) => {
    if (/<\/script/i.test(libraries[i])) {
      throw new Error('Biblioteca incompatível com documento isolado')
    }
    replace('<script src="' + url + '"></script>', '<script>' + libraries[i] + '</script>')
  })
  const start = html.indexOf('async function fetchJson(url){')
  const end = html.indexOf('function graphMode()', start)
  if (start < 0 || end <= start || html.indexOf('async function fetchJson(url){', start + 1) !== -1) {
    throw new Error('Contrato da fonte de dados mudou')
  }
  // Keep the owner's graph rendering and polling, replace only its HTTP transport.
  const transport =
    [
      'var graphRequestId=0, graphRequests=new Map();',
      "window.addEventListener('message',function(event){",
      " if(event.source!==window.parent||event.data?.type!=='centraldark:graph:result')return;",
      ' var pending=graphRequests.get(event.data.id);if(!pending)return;',
      ' graphRequests.delete(event.data.id);clearTimeout(pending.timer);',
      " if(event.data.ok)pending.resolve(event.data.graph);else pending.reject(new Error(event.data.error||'Fonte indisponível'));",
      '});',
      'async function fetchJson(url){',
      " var u=new URL(url,'https://graph.invalid/'),mode=u.searchParams.get('mode');",
      " if(u.pathname!=='/api/graph'||!['vivo','ui','full'].includes(mode))throw new Error('Rota de grafo inválida');",
      ' return new Promise(function(resolve,reject){var id=++graphRequestId;',
      " var timer=setTimeout(function(){graphRequests.delete(id);reject(new Error('Tempo de leitura excedido'))},4500);",
      ' graphRequests.set(id,{resolve:resolve,reject:reject,timer:timer});',
      " window.parent.postMessage({type:'centraldark:graph:read',id:id,mode:mode},'*');});",
      '}'
    ].join('\n') + '\n'
  html = html.slice(0, start) + transport + html.slice(end)
  replace('lastServed=data.servedAt||new Date().toISOString();', 'lastServed=data.servedAt||null;')
  replace(
    '<span class="pill"><span class="live">● LIVE</span></span>',
    '<span class="pill"><span id="cd-graph-source">CARREGANDO</span></span>'
  )
  // Normalize only the matched poll contract; preserve the original renderer.
  const pollStart = html.indexOf('async function poll(){')
  const pollEnd = html.indexOf('function renderStats()', pollStart)
  const originalPoll =
    "async function poll(){\n  try{var d=await fetchJson('api/graph?mode='+graphMode());applyDiff(projectView(d));setError(null)}\n  catch(e){setError(e.message||e)}\n}"
  if (
    pollStart < 0 ||
    pollEnd <= pollStart ||
    html.slice(pollStart, pollEnd).replace(/\r\n/g, '\n').trim() !== originalPoll
  ) {
    throw new Error('Contrato de poll do renderer original mudou')
  }
  html =
    html.slice(0, pollStart) +
    [
      'var graphReadSeq=0, graphAppliedSeq=0, graphLastView=null, graphResting=null, graphRestEpoch=0;',
      'async function poll(){',
      ' if(graphResting!==false)return;var seq=++graphReadSeq, view=currentView, epoch=graphRestEpoch;',
      " try{var d=await fetchJson('api/graph?mode='+graphMode());",
      ' if(graphResting||epoch!==graphRestEpoch||view!==currentView||seq<graphAppliedSeq)return;graphAppliedSeq=seq;',
      ' applyDiff(projectView(d));graphLastView=view;',
      " var badge=document.getElementById('cd-graph-source');",
      " if(badge)badge.textContent=d.meta?.projection==='structural-partial'?'ESTRUTURAL PARCIAL':d.meta?.projection==='local-historical'?'FONTE LOCAL DATADA':graphMode()==='full'?'GRAPHIFY':'FONTE LOCAL';setError(null)}",
      ' catch(e){if(graphResting||epoch!==graphRestEpoch||view!==currentView||seq<graphAppliedSeq)return;graphAppliedSeq=seq;',
      ' if(graphLastView!==view)applyDiff({nodes:[],edges:[],servedAt:null});',
      " var badge=document.getElementById('cd-graph-source');if(badge)badge.textContent=graphLastView===view?'ULTIMA LEITURA':'INDISPONIVEL';setError(e.message||e)}",
      '}'
    ].join('\n') +
    '\n' +
    html.slice(pollEnd)
  const originalTimers =
    "setInterval(function(){document.getElementById('clock').textContent=new Date().toLocaleTimeString('pt-BR')},1000);\ntry{initGraph();applyView(currentView);pollTimer=setInterval(poll,3000);setInterval(pulse,60);setInterval(updateSectorLabels,600)}catch(e){setError(e.message||e)}"
  const restTimers =
    "var restTimers=[];\nfunction updateGraphClock(){document.getElementById('clock').textContent=new Date().toLocaleTimeString('pt-BR')}\nfunction syncGraphRest(){\n  var paused=document.documentElement.hasAttribute('data-renderer-animations-paused')||document.hidden;\n  if(paused===graphResting)return;\n  var prior=graphResting;graphResting=paused;graphRestEpoch++;\n  restTimers.forEach(clearInterval);restTimers=[];pollTimer=null;\n  if(paused){graph.pauseAnimation()}\n  else{\n    if(prior!==null)graph.resumeAnimation();\n    updateGraphClock();pulse();updateSectorLabels();void poll();\n    pollTimer=setInterval(poll,3000);restTimers=[pollTimer,setInterval(pulse,60),setInterval(updateSectorLabels,600),setInterval(updateGraphClock,1000)];\n  }\n  document.documentElement.dataset.cdGraphRest=paused?'paused':'running';\n}\ntry{initGraph();applyView(currentView);window.addEventListener('centraldark:visual-rest',syncGraphRest);document.addEventListener('visibilitychange',syncGraphRest);window.addEventListener('pagehide',function(){restTimers.forEach(clearInterval);restTimers=[];graphResting=true;graphRestEpoch++;graph.pauseAnimation()});syncGraphRest()}catch(e){setError(e.message||e)}"
  const normalizedHtml = html.replace(/\r\n/g, '\n')
  if (normalizedHtml.split(originalTimers).length !== 2) {
    throw new Error('Contrato de descanso do Grafo mudou')
  }
  return normalizedHtml.replace(originalTimers, () => restTimers)
}
