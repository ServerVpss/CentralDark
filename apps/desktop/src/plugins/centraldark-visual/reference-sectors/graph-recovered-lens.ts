import asset0 from './graph-assets/celestial.html?raw'
import asset2 from './graph-assets/graph-lens.css?raw'
import asset3 from './graph-assets/graph-lens.js?raw'
import asset1 from './graph-assets/index.html?raw'
import asset4 from './graph-assets/layout-core.mjs?raw'
import asset5 from './graph-assets/sample-graph.json?raw'

export type LensView = 'celestial' | 'investigation'
export function recoverLensDocument(view: LensView, libraries: readonly string[]) {
  const json = JSON.stringify(JSON.parse(asset5)).replace(/</g, '\\u003c')
  const sample = '<script>const restoredSample=' + json + ';</script>'
  const navigation =
    "<script>document.addEventListener('click',function(e){const a=e.target.closest('a[href]');if(!a)return;const href=a.getAttribute('href');if(href==='celestial.html'||href==='index.html'){e.preventDefault();parent.postMessage({type:'centraldark:lens:view',view:href==='celestial.html'?'celestial':'investigation'},'*');}});</script>"
  const replace = (s: string, from: string, to: string) => {
    if (s.split(from).length !== 2) {
      throw new Error('O contrato da lente original mudou')
    }
    return s.replace(from, () => to)
  }
  if (view === 'celestial') {
    let html = asset0
    const names = ['three-umd.js', '3d-force-graph.min.js', 'three-spritetext.min.js']
    if (libraries.length !== names.length) {
      throw new Error('Bibliotecas originais ausentes')
    }
    names.forEach((name, i) => {
      if (/<\/script/i.test(libraries[i])) {
        throw new Error('Biblioteca incompatível')
      }
      html = replace(html, '<script src="' + name + '"></script>', '<script>' + libraries[i] + '</script>')
    })
    html = replace(html, 'fetch(SRC).then(r=>r.json()).then(raw=>{', 'Promise.resolve(restoredSample).then(raw=>{')
    html = replace(html, '</head>', sample + '</head>')
    return replace(html, '</body>', navigation + '</body>')
  }
  // Reuse the approved 2D layout and drawing code, with the original demo data.
  // The opaque iframe intentionally has no persistent storage or network.
  let js = replace(asset3, 'import {radialLayout, routeEdge, hash01} from "./layout-core.mjs";', '')
  const layout = asset4.replace(/^export function /gm, 'function ')
  const start = js.indexOf('async function load(){')
  const end = js.indexOf('\nfunction resize(){', start)
  if (start < 0 || end <= start) {
    throw new Error('Contrato da lente 2D mudou')
  }
  js =
    js.slice(0, start) +
    'async function load(){data=normalize(restoredSample);$("#source").textContent=live?"amostra / API de demonstração":"amostra local";apply();}\n' +
    js.slice(end)
  js = replace(js, 'localStorage.getItem("centraldark_graph_skin")', 'null')
  js = replace(js, 'localStorage.setItem("centraldark_graph_skin",skinEl.value);', '')
  if (/<\/script/i.test(js + layout) || /<\/style/i.test(asset2)) {
    throw new Error('Conteúdo incompatível')
  }
  let html = replace(asset1, '<link rel="stylesheet" href="./graph-lens.css">', '<style>' + asset2 + '</style>')
  html = replace(
    html,
    '<script type="module" src="./graph-lens.js"></script>',
    sample + '<script>(function(){\n' + layout + '\n' + js + '\n})();</script>' + navigation
  )
  return html
}
