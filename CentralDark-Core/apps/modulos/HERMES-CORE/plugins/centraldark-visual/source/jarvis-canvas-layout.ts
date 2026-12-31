// Only visual geometry and explicitly drawn cables are persisted; never agent data, commands, replies or authorization.
type Size={width:number;height:number}
export type SavedGeometry={x:number;y:number;width:number;height:number;collapsed:boolean;reading:boolean;pinned?:boolean;previous?:Size;collapseSize?:Size}
export type CanvasViewport={x:number;y:number;zoom:number}
export type SavedManualWire={source:string;target:string;sourceHandle:'out'|'out-top'|'out-bottom'|'out-left';targetHandle:'in'|'in-top'|'in-bottom'|'in-right'}
export type CanvasLayout={version:1;nodes:Record<string,SavedGeometry>;viewport?:CanvasViewport;manualWires?:SavedManualWire[];portOverrides?:SavedManualWire[]}
export type LayoutStorage={get<T>(key:string,fallback:T):T;set(key:string,value:unknown):void;remove(key:string):void}
type GeometryNode={id:string;position:{x:number;y:number};width?:number;height?:number;measured?:{width?:number;height?:number};zIndex?:number;draggable?:boolean;data:{pinned?:boolean;collapsed?:boolean;reading?:boolean;previous?:Size;collapseSize?:Size}}
export const CANVAS_MIN_ZOOM=.08
export const CANVAS_MAX_ZOOM=1.8
const LIMIT=128
const validId=(id:unknown):id is string=>typeof id==='string'&&/^[a-z0-9][a-z0-9_-]{0,63}$/.test(id)
const numberIn=(v:unknown,min:number,max:number):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max
const object=(v:unknown):v is Record<string,unknown>=>Boolean(v&&typeof v==='object'&&!Array.isArray(v))
const size=(v:unknown):Size|undefined=>object(v)&&numberIn(v.width,220,1100)&&numberIn(v.height,115,800)?{width:v.width,height:v.height}:undefined
export const emptyCanvasLayout=():CanvasLayout=>({version:1,nodes:{}})
export function canvasLayoutKey(scope:string){return 'canvasLayoutV1:'+encodeURIComponent(scope)}
export function sanitizeViewport(v:unknown):CanvasViewport|undefined{
 return object(v)&&numberIn(v.x,-100000,100000)&&numberIn(v.y,-100000,100000)&&numberIn(v.zoom,CANVAS_MIN_ZOOM,CANVAS_MAX_ZOOM)?{x:v.x,y:v.y,zoom:v.zoom}:undefined
}
export const manualWireId=(w:SavedManualWire)=>'manual:'+w.source+':'+w.target
const pair=(a:string,b:string)=>[a,b].sort().join(':')
function sanitizeWires(v:unknown,allowStructural=false):SavedManualWire[]{
 if(!Array.isArray(v))return []
 const seen=new Set(allowStructural?[]:['jarvis:sol','hermes:sol']),out:SavedManualWire[]=[]
 for(const item of v){
  if(out.length>=256)break
  if(!object(item)||!validId(item.source)||!validId(item.target)||item.source===item.target)continue
  if(!['out','out-top','out-bottom','out-left'].includes(String(item.sourceHandle))||!['in','in-top','in-bottom','in-right'].includes(String(item.targetHandle)))continue
  const k=pair(item.source,item.target);if(seen.has(k))continue;seen.add(k)
  out.push({source:item.source,target:item.target,sourceHandle:item.sourceHandle as SavedManualWire['sourceHandle'],targetHandle:item.targetHandle as SavedManualWire['targetHandle']})
 }
 return out
}
export const sanitizeManualWires=(v:unknown)=>sanitizeWires(v)
export const sanitizePortOverrides=(v:unknown)=>sanitizeWires(v,true)
export function portOverrideFor(overrides:readonly SavedManualWire[],source:string,target:string){return overrides.find(w=>w.source===source&&w.target===target)}
export function reconnectPlan(old:{source:string;target:string;id:string},connection:unknown,known:ReadonlySet<string>,occupied:readonly {source:string;target:string;id?:string}[],operational:boolean){
 const [next]=sanitizePortOverrides([connection]);if(!next||!known.has(next.source)||!known.has(next.target))return undefined
 if(operational)return old.source===next.source&&old.target===next.target?{kind:'ports' as const,next}:undefined
 if(!sanitizeManualWires([next]).length||occupied.some(w=>w.id!==old.id&&pair(w.source,w.target)===pair(next.source,next.target)))return undefined
 return {kind:'manual' as const,next}
}
function geometry(v:unknown):SavedGeometry|undefined{
 if(!object(v)||!numberIn(v.x,-100000,100000)||!numberIn(v.y,-100000,100000))return
 const collapsed=v.collapsed===true,reading=v.reading===true
 const dimensions=collapsed?{width:218,height:38}:size(v)
 if(!dimensions)return
 const previous=reading?(size(v.previous)||{width:252,height:158}):undefined
 const collapseSize=collapsed?(size(v.collapseSize)||{width:252,height:158}):undefined
 return {x:v.x,y:v.y,...dimensions,collapsed,reading,...(v.pinned===true?{pinned:true}:{}),...(previous?{previous}:{}),...(collapseSize?{collapseSize}:{})}
}
export function sanitizeLayout(v:unknown):CanvasLayout{
 if(!object(v)||v.version!==1||!object(v.nodes))return emptyCanvasLayout()
 const entries:Array<[string,SavedGeometry]>=[]
 for(const [id,value] of Object.entries(v.nodes)){
  if(entries.length>=LIMIT)break
  const g=validId(id)?geometry(value):undefined
  if(g)entries.push([id,g])
 }
 const viewport=sanitizeViewport(v.viewport),manualWires=sanitizeManualWires(v.manualWires),portOverrides=sanitizePortOverrides(v.portOverrides)
 return {version:1,nodes:Object.fromEntries(entries),...(viewport?{viewport}:{}),...(manualWires.length?{manualWires}:{}),...(portOverrides.length?{portOverrides}:{})}
}
export function readCanvasLayout(storage:LayoutStorage,key:string):CanvasLayout{
 try{return sanitizeLayout(storage.get<unknown>(key,null))}catch{return emptyCanvasLayout()}
}
export function writeCanvasLayout(storage:LayoutStorage,key:string,value:CanvasLayout):boolean{
 try{storage.set(key,sanitizeLayout(value));return true}catch{return false}
}
export function geometryFor(layout:CanvasLayout,id:string):SavedGeometry|undefined{
 return Object.hasOwn(layout.nodes,id)?layout.nodes[id]:undefined
}
export function applyCanvasGeometry<T extends GeometryNode>(node:T,layout:CanvasLayout):T{
 const g=geometryFor(layout,node.id);if(!g)return node
 return {...node,position:{x:g.x,y:g.y},width:g.width,height:g.height,zIndex:g.reading&&!g.collapsed?20:0,draggable:!g.pinned,data:{...node.data,collapsed:g.collapsed,reading:g.reading,pinned:g.pinned,previous:g.previous,collapseSize:g.collapseSize}}
}
export function mergeCanvasGeometry(layout:CanvasLayout,nodes:readonly GeometryNode[],viewport?:CanvasViewport,manualWires?:readonly SavedManualWire[]):CanvasLayout{
 const saved=new Map(Object.entries(layout.nodes))
 for(const n of nodes){
  if(!validId(n.id))continue
  const g=geometry({x:n.position.x,y:n.position.y,width:n.width??n.measured?.width??252,height:n.height??n.measured?.height??158,collapsed:n.data.collapsed,reading:n.data.reading,pinned:n.data.pinned,previous:n.data.previous,collapseSize:n.data.collapseSize})
  if(g){if(!saved.has(n.id)&&saved.size>=LIMIT)continue;saved.set(n.id,g)}
 }
 return sanitizeLayout({version:1,nodes:Object.fromEntries(saved),viewport:viewport??layout.viewport,manualWires:manualWires??layout.manualWires,portOverrides:layout.portOverrides})
}
