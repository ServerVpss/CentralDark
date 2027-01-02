import '@xyflow/react/dist/style.css'
import { Background, BaseEdge, ConnectionLineType, Controls, getBezierPath, Handle, MarkerType, NodeResizeControl, NodeResizer, NodeToolbar, Position, ReactFlow, reconnectEdge, SelectionMode, useEdgesState, useNodesState, useStore, useUpdateNodeInternals } from '@xyflow/react'
import type { Connection, ConnectionLineComponentProps, Edge, EdgeProps, Node, NodeProps, ReactFlowInstance } from '@xyflow/react'
import { Terminal, Radio, Minus, Maximize2, Minimize2, Grip, Focus, Info, MoreHorizontal, Pin, PinOff, ExternalLink, X } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Phase } from './jarvis-canvas-activity'
import { observedPorts,topArc,wireScreenMetrics } from './jarvis-canvas-routing'
import { relaxedCordRest,sampleCord,createCord,stepCord,cordPath,cordFinish,type Cord } from './jarvis-canvas-rope'
import { useCanvasNetwork, type AgentId, type LinkState, type NativeAgentDetails, type NativeProcessSnapshot } from './jarvis-canvas-network'
import { applyCanvasGeometry, canvasLayoutKey, geometryFor, mergeCanvasGeometry, readCanvasLayout, sanitizeViewport, writeCanvasLayout, sanitizeManualWires, sanitizePortOverrides, portOverrideFor, reconnectPlan, manualWireId, CANVAS_MIN_ZOOM, CANVAS_MAX_ZOOM, type LayoutStorage } from './jarvis-canvas-layout'

type TerminalNode = Node<{ title:string;role:string;tone:'gold'|'purple'|'blue';connected?:boolean;input?:string;output?:string;status?:string;phase?:Phase;collapsed?:boolean;reading?:boolean;pinned?:boolean;focus?:(id:string)=>void;inspect?:(id:string)=>void;menu?:(id:string,x:number,y:number)=>void;previous?:{width:number;height:number};collapseSize?:{width:number;height:number};toggle?:(id:string,mode:'collapse'|'reading')=>void },'terminal-preview'>
type Wire = Edge<{ link?:LinkState;connected?:boolean;manual?:boolean },'live-wire'>
const initialNodes:TerminalNode[]=[
  {id:'jarvis',type:'terminal-preview',position:{x:0,y:100},dragHandle:'.cdos-terminal-titlebar',width:252,height:158,data:{title:'JARVIS',role:'Orquestração',tone:'gold'}},
  {id:'sol',type:'terminal-preview',position:{x:340,y:0},dragHandle:'.cdos-terminal-titlebar',width:252,height:158,data:{title:'SOL',role:'Coordenação',tone:'purple'}},
  {id:'hermes',type:'terminal-preview',position:{x:340,y:228},dragHandle:'.cdos-terminal-titlebar',width:252,height:158,data:{title:'HERMES',role:'Execução',tone:'blue'}}
]
const wire=(id:string,source:string,target:string,sourceHandle='out',targetHandle='in'):Wire=>({id,source,target,sourceHandle,targetHandle,type:'live-wire'})
const initialEdges:Wire[]=[wire('jarvis-sol','jarvis','sol'),wire('sol-hermes','sol','hermes','out-bottom','in-top')]
const phaseLabels:Record<Phase,string>={available:"Sem entrega ativa",delegating:"Delegando",executing:"Executando",waiting:"Aguardando intervenção",failed:"Falha de entrega",cancelled:"Cancelado",unknown:"Estado não confirmado",disconnected:"Desconectado"}
function TerminalPreviewNode({id,data,selected}:NodeProps<TerminalNode>){
 const update=useUpdateNodeInternals()
 const overview=useStore(state=>state.transform[2]<.38)
 const portScale=useStore(state=>Math.max(13,Math.min(65,7/state.transform[2])))
 const singleSelected=useStore(state=>state.nodes.filter(n=>n.selected).length===1)
 useEffect(()=>{update(id)},[id,data.collapsed,data.reading,update])
 return <article className="cdos-terminal-preview" data-tone={data.tone} data-selected={selected} data-connected={Boolean(data.connected)} data-phase={data.phase||"unknown"} data-collapsed={Boolean(data.collapsed)} data-overview={overview} style={{'--cdos-port-size':portScale+'px'} as React.CSSProperties}>
  <NodeResizer nodeId={id} isVisible={Boolean(selected&&singleSelected&&!data.collapsed&&!data.pinned)} minWidth={220} minHeight={115} maxWidth={1100} maxHeight={800} color="#cdb573" handleClassName="cdos-resize-handle" lineClassName="cdos-resize-line" />
  <NodeToolbar isVisible={Boolean(overview&&(!selected||!singleSelected))} position={Position.Top} offset={4}>
   <div className="cdos-node-overview-label" data-tone={data.tone} data-phase={data.phase||'unknown'} title={data.title+' · '+phaseLabels[data.phase||'unknown']}><i aria-hidden="true"/><strong>{data.title}</strong></div>
  </NodeToolbar>
  <NodeToolbar isVisible={Boolean(selected&&singleSelected)} position={Position.Top} offset={8}>
   <div className="cdos-canvas-toolbar nodrag nopan" onPointerDown={e=>e.stopPropagation()}>
    <button type="button" title="Focar agente" aria-label="Focar agente" onClick={()=>data.focus?.(id)}><Focus size={13}/></button>
    <button type="button" title="Perfil do agente" aria-label="Perfil do agente" onClick={()=>data.inspect?.(id)}><Info size={13}/></button>
    <button type="button" title="Mais ações" aria-label="Mais ações" onClick={e=>{const rect=e.currentTarget.getBoundingClientRect();data.menu?.(id,rect.left,rect.bottom+4)}}><MoreHorizontal size={15}/></button>
   </div>
  </NodeToolbar>
  <Handle id="in" type="target" position={Position.Left} title="Entrada esquerda"/><Handle id="in-right" type="target" position={Position.Right} className="cdos-secondary-port cdos-side-port" title="Entrada direita"/>
  <Handle id="in-top" type="target" position={Position.Top} className="cdos-secondary-port cdos-input-port" title="Entrada superior"/><Handle id="in-bottom" type="target" position={Position.Bottom} className="cdos-secondary-port cdos-input-port" title="Entrada inferior"/>
  <div className="cdos-terminal-titlebar" onDoubleClick={e=>{if((e.target as HTMLElement).closest("button")||data.collapsed)return;e.stopPropagation();data.toggle?.(id,"reading")}}><Terminal size={15} aria-hidden="true"/><strong title={data.title}>{data.title}</strong><span title={data.role}>{data.role}</span><i title={phaseLabels[data.phase||'unknown']+' · '+(data.status||'Conectando')}/>
   <button type="button" className="cdos-node-control nodrag nopan" aria-label={(data.collapsed?'Restaurar ':'Minimizar ')+data.title} title={data.collapsed?'Restaurar tamanho':'Minimizar'} onClick={e=>{e.stopPropagation();data.toggle?.(id,'collapse')}}>{data.collapsed?<Maximize2 size={12}/>:<Minus size={12}/>}</button>
   {!data.collapsed&&<button type="button" className="cdos-node-control nodrag nopan" aria-label={(data.reading?'Restaurar leitura ':'Expandir leitura ')+data.title} title={data.reading?'Voltar ao tamanho anterior':'Leitura completa'} onClick={e=>{e.stopPropagation();data.toggle?.(id,'reading')}}>{data.reading?<Minimize2 size={12}/>:<Maximize2 size={12}/>}</button>}
  </div>
  {!data.collapsed&&<><div className="cdos-terminal-output nodrag nopan nowheel"><span className="cdos-terminal-prompt">›</span> {data.status||'Conectando…'}{data.connected&&<span className="cdos-node-phase"> · {phaseLabels[data.phase||'unknown']}</span>}
   {data.connected&&data.input&&<div className="cdos-node-command"><small>COMANDO</small><div>{data.input}</div></div>}
   {data.connected&&data.output&&<div className="cdos-node-reply"><small>RESPOSTA</small><div>{data.output}</div></div>}
   {!data.connected&&<div className="cdos-terminal-muted">Aguardando sessão nativa.</div>}
  </div>
  {!data.pinned&&<NodeResizeControl nodeId={id} position="bottom-right" minWidth={220} minHeight={115} maxWidth={1100} maxHeight={800} className="cdos-node-resize nodrag nopan" style={{background:'transparent',border:'none'}}><Grip size={15} aria-label="Redimensionar janela"/></NodeResizeControl>}</>}
  <Handle id="out" type="source" position={Position.Right} title="Saída direita"/><Handle id="out-left" type="source" position={Position.Left} className="cdos-secondary-port cdos-side-port" title="Saída esquerda"/>
  <Handle id="out-top" type="source" position={Position.Top} className="cdos-secondary-port cdos-output-port" title="Saída superior"/><Handle id="out-bottom" type="source" position={Position.Bottom} className="cdos-secondary-port cdos-output-port" title="Saída inferior"/>
 </article>
}
const nodeTypes={'terminal-preview':TerminalPreviewNode}
const labels:Record<string,string>={queued:'Na fila',claimed:'Recebido',working:'Executando',waiting_on_you:'Aguardando aprovação',failed:'Falhou',returned:'Retorno confirmado',unconfirmed:'Sem confirmação',cancelled:'Cancelado',historical:'Histórico'}
function useRopePath(restPath:string){
 const cord=useRef<Cord|null>(null)
 const [shown,setShown]=useState(restPath)
 useLayoutEffect(()=>{
   const rest=sampleCord(restPath)
   if(!rest){cord.current=null;setShown(restPath);return}
   const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
   let frame=0,done=false
   const settle=()=>{done=true;cancelAnimationFrame(frame);cord.current=createCord(rest);setShown(restPath)}
   if(!cord.current||reduced.matches||document.hidden){settle();return}
   // Initial endpoint projection is synchronous; the interior alone has inertia.
   const current=cord.current,n=rest.length-1
   current.points[0]={...rest[0]};current.points[n]={...rest[n]}
   current.previous[0]={...rest[0]};current.previous[n]={...rest[n]}
   stepCord(current,rest,1,true);setShown(cordPath(current.points))
   const begin=performance.now();let previous=begin
   const tick=(now:number)=>{
     if(done||document.hidden||reduced.matches){settle();return}
     const measure=stepCord(current,rest,(now-previous)/16.67,true);previous=now
     if(now-begin>1500||(measure.error<.35&&measure.speed<.15)){settle();return}
     setShown(cordPath(current.points));frame=requestAnimationFrame(tick)
   }
   const stopIfNeeded=()=>{if(document.hidden||reduced.matches)settle()}
   reduced.addEventListener('change',stopIfNeeded);document.addEventListener('visibilitychange',stopIfNeeded)
   frame=requestAnimationFrame(tick)
   return()=>{done=true;cancelAnimationFrame(frame);reduced.removeEventListener('change',stopIfNeeded);document.removeEventListener('visibilitychange',stopIfNeeded)}
 },[restPath])
 return shown
}
function RopeFibers({path,finish}:{path:string;finish:ReturnType<typeof cordFinish>}){
 return <g pointerEvents="none" aria-hidden="true"><path d={path} fill="none" stroke="#dce4ef" strokeWidth={finish.width*.24} strokeLinecap="round" opacity=".15"/><path d={finish.dark} fill="none" stroke="#111723" strokeWidth={finish.thread*1.35} strokeLinecap="round" opacity=".78"/><path d={finish.light} fill="none" stroke="#e1e5dc" strokeWidth={finish.thread} strokeLinecap="round" opacity=".5"/></g>
}
function wireTone(data:Wire['data']){
 const link=data?.link,manual=Boolean(data?.manual&&!link),historical=link?.state==='historical',isReturn=link?.direction==='return'
 return manual?'#9b83c7':historical?'#64748b':link?.state==='cancelled'?'#8791a3':link?.state==='failed'?'#f06f76':isReturn?'#70e8a5':link?.state==='waiting_on_you'?'#f6b95f':data?.connected?'#cdb573':'#657184'
}
function RopeConnectionLine({fromX,fromY,toX,toY,fromPosition,toPosition,connectionLineStyle}:ConnectionLineComponentProps<TerminalNode>){
 const zoom=useStore(state=>state.transform[2])
 const top=fromPosition===Position.Top&&toPosition===Position.Top
 const [route]=top?topArc(fromX,fromY,toX,toY):getBezierPath({sourceX:fromX,sourceY:fromY,targetX:toX,targetY:toY,sourcePosition:fromPosition,targetPosition:toPosition,curvature:.32})
 const path=useRopePath(relaxedCordRest(route,top))
 const marked=connectionLineStyle?.strokeWidth===5.6
 const finish=useMemo(()=>cordFinish(path,zoom,marked),[path,zoom,marked])
 const tone=String(connectionLineStyle?.stroke||'#9b83c7')
 const manual=Boolean(connectionLineStyle?.strokeDasharray)
 return <g pointerEvents="none" data-cdos-rope-preview="true"><path d={path} fill="none" stroke="#090c11" strokeWidth={finish.outline} strokeLinecap="round" opacity=".96"/><path d={path} fill="none" stroke={tone} strokeWidth={finish.width} strokeLinecap="round" strokeDasharray={manual?'5 4':undefined}/>{!manual&&<RopeFibers path={path} finish={finish}/>}</g>
}
function LiveWire(props:EdgeProps<Wire>){
 const sameTop=props.sourcePosition===Position.Top&&props.targetPosition===Position.Top
 const [route,x,y]=sameTop?topArc(props.sourceX,props.sourceY,props.targetX,props.targetY):getBezierPath({...props,curvature:.32});const link=props.data?.link
 const rest=relaxedCordRest(route,sameTop)
 const path=useRopePath(rest)
 const isReturn=link?.direction==='return'
 const reverse=Boolean(link&&((link.from!==props.source)!==isReturn))
 const historical=link?.state==='historical',manual=Boolean(props.data?.manual&&!link)
 const tone=wireTone(props.data)
 const live=Boolean(link?.pulse&&Date.now()-link.at<5500)
 const observed=Boolean(link&&!historical)
 const zoom=useStore(state=>state.transform[2])
 const metrics=wireScreenMetrics(zoom,observed,live)
 const finish=useMemo(()=>cordFinish(path,zoom,observed),[path,zoom,observed])
 return <g data-wire-state={link?.state||(manual?'manual':'idle')} data-wire-direction={isReturn?'return':'forward'}>
  <path d={path} fill="none" stroke="#090c11" strokeWidth={finish.outline} strokeLinecap="round" opacity=".96" pointerEvents="none"/>
  <BaseEdge id={props.id} path={path} interactionWidth={Math.max(20,16/zoom)} markerEnd={props.markerEnd} style={{stroke:tone,strokeWidth:finish.width,opacity:historical?.92:props.data?.connected ? 1 : .58,strokeLinecap:'round',strokeDasharray:manual?'5 4':undefined}}/>
  {!manual&&<RopeFibers path={path} finish={finish}/>}
  {live&&<g key={link!.pulse} className="cdos-wire-packet"><circle r={Math.max(metrics.packet,finish.width*.68)} fill={tone} style={{filter:'drop-shadow(0 0 5px '+tone+')'}}><animateMotion path={path} dur="1.05s" repeatCount="3" keyPoints={reverse?'1;0':'0;1'} keyTimes="0;1" calcMode="linear"/></circle></g>}
  {link&&!historical&&metrics.label&&<g transform={`translate(${x},${y-13})`} pointerEvents="none"><rect x="-55" y="-9" width="110" height="19" rx="8" fill="#151c27" stroke={tone} strokeOpacity=".45"/><text textAnchor="middle" dominantBaseline="central" fill={tone} fontSize="9.5">{labels[link.state]||link.state}</text></g>}
 </g>
}
const edgeTypes={'live-wire':LiveWire}
export function JarvisTerminalCanvas({jarvisConnected,jarvisOutput,jarvisRows,storage,scope}:{jarvisConnected:boolean;jarvisOutput:string;jarvisRows:any[];storage:LayoutStorage;scope:string}){
 const network=useCanvasNetwork(jarvisRows,jarvisConnected)
 const canvasRef=useRef<HTMLDivElement|null>(null)
 const [menu,setMenu]=useState<{kind:'node'|'edge'|'pane';id?:string;x:number;y:number}|null>(null)
 const [detail,setDetail]=useState<string|null>(null)
 const [error,setError]=useState('')
 const [nativeDetails,setNativeDetails]=useState<NativeAgentDetails|null>(null)
 const [detailsLoading,setDetailsLoading]=useState(false)
 const [processView,setProcessView]=useState(false)
 const [processSnapshot,setProcessSnapshot]=useState<NativeProcessSnapshot|null>(null)
 const [processError,setProcessError]=useState('')
 useEffect(()=>{
   setNativeDetails(null);setProcessView(false);setProcessSnapshot(null);setProcessError('')
   if(!detail)return
   let alive=true;setDetailsLoading(true)
   void network.readDetails(detail).then(value=>{if(alive)setNativeDetails(value)}).catch(()=>{}).finally(()=>{if(alive)setDetailsLoading(false)})
   return()=>{alive=false}
 },[detail,network.readDetails])
 useEffect(()=>{
   if(!detail||!processView)return
   let alive=true,busy=false
   const read=async()=>{if(!alive||busy||document.hidden)return;busy=true;try{const value=await network.readProcesses(detail);if(alive){setProcessSnapshot(value);setProcessError('')}}catch{if(alive)setProcessError('Leitura de processos indisponível')}finally{busy=false}}
   void read();const timer=setInterval(()=>void read(),5000)
   return()=>{alive=false;clearInterval(timer)}
 },[detail,processView,network.readProcesses])
 const showMenu=useCallback((kind:'node'|'edge'|'pane',id:string|undefined,x:number,y:number)=>{
   const r=canvasRef.current?.getBoundingClientRect();if(!r)return
   setError('');setMenu({kind,id,x:Math.max(6,Math.min(x-r.left,r.width-238)),y:Math.max(6,Math.min(y-r.top,r.height-230))})
 },[])
 const nodeMenu=useCallback((id:string,x:number,y:number)=>showMenu('node',id,x,y),[showMenu])
 const inspect=useCallback((id:string)=>{setMenu(null);setDetail(id);setError('')},[])
 useEffect(()=>{if(!menu&&!detail)return;const close=(e:KeyboardEvent)=>{if(e.key==='Escape'){setMenu(null);setDetail(null);setError('')}};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[menu,detail])
 const flowRef=useRef<ReactFlowInstance<TerminalNode,Wire>|null>(null)
 const storageKey=canvasLayoutKey(scope)
 const [initialLayout]=useState(()=>readCanvasLayout(storage,storageKey))
 const [zoom,setZoom]=useState(initialLayout.viewport?.zoom??1)
 const [portOverrides,setPortOverrides]=useState(initialLayout.portOverrides||[])
 const [selectedWire,setSelectedWire]=useState<string|null>(null)
 const layoutRef=useRef(initialLayout)
 const viewportRef=useRef(initialLayout.viewport)
 const lastSaved=useRef(JSON.stringify(initialLayout))
 const [nodes,setNodes,onNodesChange]=useNodesState(initialNodes.map(node=>applyCanvasGeometry(node,initialLayout)))
 const [edges,setEdges,onEdgesChange]=useEdgesState([...initialEdges,...(initialLayout.manualWires||[]).map(w=>wire(manualWireId(w),w.source,w.target,w.sourceHandle,w.targetHandle))])
 const edgesRef=useRef(edges);edgesRef.current=edges
 const nodesRef=useRef(nodes);nodesRef.current=nodes
 const persist=useCallback(()=>{const snapshot=mergeCanvasGeometry(layoutRef.current,nodesRef.current,viewportRef.current,sanitizeManualWires(edgesRef.current.filter(e=>e.id.startsWith("manual:"))));layoutRef.current=snapshot;const encoded=JSON.stringify(snapshot);if(encoded!==lastSaved.current&&writeCanvasLayout(storage,storageKey,snapshot))lastSaved.current=encoded},[storage,storageKey])
 useEffect(()=>{const timer=setTimeout(persist,220);return()=>clearTimeout(timer)},[nodes,edges,portOverrides,persist])
 useEffect(()=>()=>persist(),[persist])
 const fitTimer=useRef<ReturnType<typeof setTimeout>|null>(null)
 const fitLater=useCallback((id?:string)=>{if(fitTimer.current)clearTimeout(fitTimer.current);fitTimer.current=setTimeout(()=>{void flowRef.current?.fitView({...(id?{nodes:[{id}]}:{}),padding:.16,maxZoom:1.05,duration:260});fitTimer.current=null},120)},[])
 useEffect(()=>()=>{if(fitTimer.current)clearTimeout(fitTimer.current)},[])
 const toggle=useCallback((id:string,mode:'collapse'|'reading')=>{const target=nodesRef.current.find(n=>n.id===id);if(mode==='reading')fitLater(target?.data.reading?undefined:id);setNodes(current=>current.map(node=>{
   if(node.id!==id)return node
   const d=node.data, width=node.width||node.measured?.width||252,height=node.height||node.measured?.height||158
   if(mode==='collapse'){
     if(d.collapsed)return {...node,width:d.collapseSize?.width||252,height:d.collapseSize?.height||158,zIndex:d.reading?20:0,data:{...d,collapsed:false,collapseSize:undefined}}
     return {...node,width:218,height:38,zIndex:0,data:{...d,collapsed:true,collapseSize:{width,height}}}
   }
   if(d.reading)return {...node,width:d.previous?.width||252,height:d.previous?.height||158,zIndex:0,data:{...d,reading:false,previous:undefined}}
   return {...node,width:520,height:390,zIndex:20,data:{...d,reading:true,previous:{width,height}}}
 }))},[setNodes,fitLater])
 useEffect(()=>{setNodes(current=>{
   const byId=new Map(current.map(node=>[node.id,node]))
   const specialistIds=Object.keys(network.agents).filter(id=>!['jarvis','sol','hermes'].includes(id))
   return Object.entries(network.agents).map(([id,state])=>{
     const index=Math.max(0,specialistIds.indexOf(id))
     const node=byId.get(id)||applyCanvasGeometry({id,type:'terminal-preview' as const,position:{x:680+Math.floor(index/2)*320,y:(index%2)*228},width:252,height:158,dragHandle:'.cdos-terminal-titlebar',data:{title:state.title,role:state.role,tone:'blue' as const}},layoutRef.current)
     return {...node,data:{...node.data,...state,output:id==='jarvis'?(jarvisOutput||state.output):state.output,toggle,focus:fitLater,inspect,menu:nodeMenu}}
   })
 })},[network.agents,jarvisOutput,setNodes,toggle,fitLater,inspect,nodeMenu])
 const knownRef=useRef(new Set(initialNodes.map(n=>n.id)))
 useEffect(()=>{const fresh=nodes.filter(n=>!knownRef.current.has(n.id));for(const n of fresh)knownRef.current.add(n.id);if(fresh.some(n=>!geometryFor(initialLayout,n.id))||(!initialLayout.viewport&&fresh.length))fitLater()},[nodes,fitLater,initialLayout])
 const renderedEdges=useMemo(()=>{
  const present=new Set(nodes.map(n=>n.id))
  const all=edges.filter(e=>present.has(e.source)&&present.has(e.target))
  for(const l of network.links){if(!all.some(e=>e.source===l.from&&e.target===l.to||e.source===l.to&&e.target===l.from)){const from=nodes.find(n=>n.id===l.from),to=nodes.find(n=>n.id===l.to);if(from&&to){const ports=observedPorts(from,to);all.push(wire('observed:'+l.from+':'+l.to,l.from,l.to,ports.sourceHandle,ports.targetHandle))}}}
  return all.map(e=>{const override=portOverrideFor(portOverrides,e.source,e.target);return {...e,...(override?{sourceHandle:override.sourceHandle,targetHandle:override.targetHandle}:{}),selected:e.id===selectedWire,reconnectable:e.id===selectedWire,type:'live-wire' as const,data:{manual:e.id.startsWith('manual:'),connected:Boolean(network.agents[e.source as AgentId]?.connected&&network.agents[e.target as AgentId]?.connected),link:network.links.find(l=>l.from===e.source&&l.to===e.target||l.from===e.target&&l.to===e.source)}}})
 },[edges,network.links,network.agents,nodes,portOverrides,selectedWire])
 const draggingEdge=renderedEdges.find(e=>e.id===selectedWire)
 const connectionStyle={stroke:draggingEdge?wireTone(draggingEdge.data):'#9b83c7',strokeWidth:draggingEdge?.data?.link&&draggingEdge.data.link.state!=='historical'?5.6:4.8,strokeDasharray:!draggingEdge||draggingEdge.data?.manual&&!draggingEdge.data.link?'5 4':undefined}
 const connect=useCallback((connection:Connection)=>{
   const [manual]=sanitizeManualWires([connection])
   if(!manual||!nodesRef.current.some(n=>n.id===manual.source)||!nodesRef.current.some(n=>n.id===manual.target))return
   const samePair=(x:string,y:string)=>(x===manual.source&&y===manual.target)||(x===manual.target&&y===manual.source)
   if(network.links.some(l=>samePair(l.from,l.to))||edgesRef.current.some(e=>samePair(e.source,e.target))){setError('Já existe uma conexão entre estes agentes.');return}
   setEdges(current=>{if(current.some(e=>samePair(e.source,e.target))||current.filter(e=>e.id.startsWith('manual:')).length>=256)return current;return [...current,wire(manualWireId(manual),manual.source,manual.target,manual.sourceHandle,manual.targetHandle)]})
 },[setEdges,network.links])
 const savePorts=(next:typeof portOverrides)=>{layoutRef.current={...layoutRef.current,portOverrides:next};setPortOverrides(next);persist()}
 const reconnect=(old:Wire,connection:Connection)=>{
  const operational=!old.id.startsWith('manual:')||Boolean(old.data?.link)
  const plan=reconnectPlan(old,connection,new Set(nodesRef.current.map(n=>n.id)),[...edgesRef.current,...network.links.map(l=>({source:l.from,target:l.to}))],operational)
  if(!plan){setError(operational?'Este cabo real permanece entre os mesmos agentes; escolha outra tomada do mesmo agente.':'Tomada inválida ou conexão já existente.');return}
  setError('');if(plan.kind==='ports'){savePorts(sanitizePortOverrides([...portOverrides.filter(w=>!(w.source===old.source&&w.target===old.target)),plan.next]));return}
  setEdges(current=>reconnectEdge(old,plan.next,current,{getEdgeId:()=>manualWireId(plan.next)}));setSelectedWire(manualWireId(plan.next))
 }
 const removeManual=(id:string)=>{if(id.startsWith('manual:'))setEdges(current=>current.filter(e=>e.id!==id))}
 const connected=Object.values(network.agents).filter(a=>a.connected).length
 const pin=(id:string)=>setNodes(current=>current.map(n=>n.id!==id?n:{...n,draggable:Boolean(n.data.pinned),data:{...n.data,pinned:!n.data.pinned}}))
 const openNative=async(id:string)=>{setMenu(null);setError('');try{await network.openExisting(id)}catch(e){setError(e instanceof Error?e.message:'Sessão nativa indisponível')}}
 const menuNode=menu?.kind==='node'?nodes.find(n=>n.id===menu.id):undefined
 const menuEdge=menu?.kind==='edge'?renderedEdges.find(e=>e.id===menu.id):undefined
 const agent=detail?network.agents[detail]:undefined
 const closeMenu=()=>setMenu(null)
 const canvasKey=(event:React.KeyboardEvent<HTMLDivElement>)=>{
   if((event.target as HTMLElement).closest('input,textarea,select,button,[contenteditable=true]'))return
   if(event.key==='Escape'){setMenu(null);setDetail(null);setError('');setSelectedWire(null);setNodes(current=>current.map(n=>({...n,selected:false})));setEdges(current=>current.map(e=>({...e,selected:false})));return}
   if(event.key.toLowerCase()==='f'&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!event.shiftKey){event.preventDefault();fitLater()}
   if(event.key.toLowerCase()==='a'&&(event.ctrlKey||event.metaKey)&&!event.altKey){event.preventDefault();event.stopPropagation();setNodes(current=>current.map(n=>({...n,selected:true})))}
 }
 const action=(fn:()=>void)=>{closeMenu();fn()}
 return <div ref={canvasRef} tabIndex={0} onKeyDownCapture={canvasKey} aria-label="Canvas de agentes conectados" className="cdos-terminal-canvas" onAnimationEnd={event=>{if(!initialLayout.viewport&&event.target===event.currentTarget&&event.animationName==='cdos-canvas-enter')void flowRef.current?.fitView({padding:.16,maxZoom:1.05,duration:260})}}>
  <div className="cdos-terminal-canvas-label"><Radio size={12} aria-hidden="true"/> {connected}/{Object.keys(network.agents).length} conectados · {network.counts.sent} idas · {network.counts.returned} retornos confirmados · últimos 10 min</div><select className="cdos-canvas-agent-picker" aria-label="Localizar agente no Canvas" value="" onChange={e=>{if(e.target.value)fitLater(e.target.value)}}><option value="">Localizar agente</option>{Object.entries(network.agents).map(([id,agent])=><option key={id} value={id}>{agent.title} · {agent.connected?'conectado':'sem sessão'}</option>)}</select><div className="cdos-canvas-zoom-hint" title="Roda ou Ctrl+roda: zoom · Espaço+arrastar: mover tela · Shift+arrastar: selecionar · F: enquadrar · Esc: limpar seleção"><span>{Math.round(zoom*100)}%</span>{nodes.filter(n=>n.selected).length>1&&<span>· {nodes.filter(n=>n.selected).length} selecionados</span>}<button type="button" onClick={()=>fitLater()} aria-label="Enquadrar todos os agentes" title="Enquadrar todos (F)"><Focus size={14}/></button></div>
  <ReactFlow nodes={nodes} edges={renderedEdges} nodeTypes={nodeTypes} edgeTypes={edgeTypes} onNodesChange={onNodesChange} onEdgesChange={changes=>onEdgesChange(changes.filter(c=>c.type==='select'))} onConnect={connect} onReconnect={reconnect} edgesReconnectable reconnectRadius={Math.max(10,6/zoom)} connectionRadius={Math.max(20,8/zoom)} elevateEdgesOnSelect onEdgeClick={(_event,e)=>{setSelectedWire(e.id);setError('')}} onReconnectStart={(_event,e)=>setSelectedWire(e.id)} onNodeContextMenu={(e,n)=>{e.preventDefault();setNodes(current=>current.map(x=>({...x,selected:x.id===n.id})));showMenu('node',n.id,e.clientX,e.clientY)}} onPaneContextMenu={e=>{e.preventDefault();showMenu('pane',undefined,e.clientX,e.clientY)}} onEdgeContextMenu={(e,edge)=>{e.preventDefault();setSelectedWire(edge.id);showMenu('edge',edge.id,e.clientX,e.clientY)}} onPaneClick={()=>{closeMenu();setSelectedWire(null);canvasRef.current?.focus({preventScroll:true})}} onInit={instance=>{flowRef.current=instance}} defaultEdgeOptions={{type:'live-wire',markerEnd:{type:MarkerType.ArrowClosed,color:'#cdb573',width:12,height:12}}} connectionLineType={ConnectionLineType.Bezier} connectionLineComponent={RopeConnectionLine} connectionLineStyle={connectionStyle} deleteKeyCode={null} defaultViewport={initialLayout.viewport} onMoveEnd={(_event,viewport)=>{viewportRef.current=sanitizeViewport(viewport);setZoom(viewport.zoom);persist()}} fitView={!initialLayout.viewport} fitViewOptions={{padding:.24,maxZoom:1.05}} minZoom={CANVAS_MIN_ZOOM} maxZoom={CANVAS_MAX_ZOOM} nodesConnectable nodesDraggable panOnDrag zoomOnScroll zoomActivationKeyCode={["Control","Meta"]} panActivationKeyCode="Space" selectionKeyCode="Shift" multiSelectionKeyCode={["Control","Meta","Shift"]} selectionMode={SelectionMode.Partial} selectionOnDrag={false} ariaLabelConfig={{"controls.zoomIn.ariaLabel":"Aumentar zoom","controls.zoomOut.ariaLabel":"Diminuir zoom","controls.fitView.ariaLabel":"Enquadrar todos"}} proOptions={{hideAttribution:false}}>
   <Background color="#8a96a22d" gap={18} size={1}/><Controls showInteractive={false}/>
  </ReactFlow>
  {menu&&<div role="menu" aria-label="Ações do Canvas" className="cdos-canvas-context nodrag nopan" style={{left:menu.x,top:menu.y}} onPointerDown={e=>e.stopPropagation()} onContextMenu={e=>e.preventDefault()}>
    {menuNode?<><strong>{menuNode.data.title}</strong>
      <button role="menuitem" onClick={()=>action(()=>fitLater(menuNode.id))}><Focus size={14}/>Focar agente</button>
      <button role="menuitem" onClick={()=>action(()=>toggle(menuNode.id,'collapse'))}><Minus size={14}/>{menuNode.data.collapsed?'Restaurar janela':'Minimizar janela'}</button>
      {!menuNode.data.collapsed&&<button role="menuitem" onClick={()=>action(()=>toggle(menuNode.id,'reading'))}><Maximize2 size={14}/>{menuNode.data.reading?'Restaurar leitura':'Expandir leitura'}</button>}
      <button role="menuitem" onClick={()=>action(()=>pin(menuNode.id))}>{menuNode.data.pinned?<PinOff size={14}/>:<Pin size={14}/>} {menuNode.data.pinned?'Soltar posição':'Fixar posição'}</button>
      <button role="menuitem" onClick={()=>inspect(menuNode.id)}><Info size={14}/>Ver perfil</button>
      <button role="menuitem" disabled={!menuNode.data.connected} onClick={()=>void openNative(menuNode.id)}><ExternalLink size={14}/>Abrir Bot Chat existente</button>
    </>:menuEdge?<><strong>{menuEdge.data?.manual?'Cabo manual':'Conexão visual'}</strong><p>{network.agents[menuEdge.source]?.title||menuEdge.source} → {network.agents[menuEdge.target]?.title||menuEdge.target}</p><p>{menuEdge.data?.link?labels[menuEdge.data.link.state]||menuEdge.data.link.state:'Sem evento confirmado'}</p><button role="menuitem" onClick={()=>action(()=>fitLater(menuEdge.source))}>Focar origem</button><button role="menuitem" onClick={()=>action(()=>fitLater(menuEdge.target))}>Focar destino</button>{menuEdge.data?.manual&&<button role="menuitem" onClick={()=>action(()=>removeManual(menuEdge.id))}>Remover cabo visual</button>}<button role="menuitem" onClick={()=>action(()=>setSelectedWire(menuEdge.id))}>Mover as pontas</button>{portOverrideFor(portOverrides,menuEdge.source,menuEdge.target)&&<button role="menuitem" onClick={()=>action(()=>savePorts(portOverrides.filter(w=>!(w.source===menuEdge.source&&w.target===menuEdge.target))))}>Tomadas automáticas</button>}<small>Arraste a ponta dourada para outra tomada. O cabo não envia comandos.</small></>:<><strong>Canvas</strong><button role="menuitem" onClick={()=>action(()=>fitLater())}><Focus size={14}/>Enquadrar todos</button><button role="menuitem" onClick={()=>action(()=>canvasRef.current?.querySelector<HTMLSelectElement>('.cdos-canvas-agent-picker')?.focus())}>Localizar agente</button><small>Roda / Ctrl+roda: zoom<br/>Espaço + arrastar: mover tela<br/>Shift + arrastar: selecionar<br/>Ctrl + clique: selecionar vários<br/>F: enquadrar · Esc: limpar</small></>}
  </div>}
  {agent&&detail&&<aside className="cdos-canvas-profile nodrag nopan" aria-label={'Perfil de '+agent.title}><header><strong>{agent.title}</strong><button aria-label="Fechar perfil" onClick={()=>setDetail(null)}><X size={16}/></button></header><p>{agent.role}</p><dl><dt>Perfil nativo</dt><dd>{agent.profile}</dd><dt>Modelo ativo</dt><dd>{nativeDetails?.runtimeModel||(detailsLoading?'Consultando…':'Sem runtime confirmado')}</dd><dt>Modelo configurado</dt><dd>{nativeDetails?.model||agent.model||(detailsLoading?'Consultando…':'Não informado pelo Gateway')}</dd><dt>Provedor</dt><dd>{nativeDetails?.provider||agent.provider||(detailsLoading?'Consultando…':'Não informado pelo Gateway')}</dd><dt>Sessão</dt><dd>{agent.status}</dd><dt>Atividade</dt><dd>{phaseLabels[agent.phase||"unknown"]}</dd>{nativeDetails?.skills!==undefined?<><dt>Skills habilitadas</dt><dd>{nativeDetails.skills}</dd></>:agent.skillCount!==undefined&&<><dt>Skills (Gateway)</dt><dd>{agent.skillCount}</dd></>}{nativeDetails?.runtimeConfirmed&&<><dt>Runtime</dt><dd>{nativeDetails.runtimeStatus||'Não informado'}</dd></>}</dl>{agent.description&&<p className="cdos-canvas-description">{agent.description}</p>}<button disabled={!agent.connected} onClick={()=>void openNative(detail)}><ExternalLink size={14}/>Abrir Bot Chat existente</button>
  <button disabled={!agent.connected} onClick={()=>setProcessView(v=>!v)}><Terminal size={14}/>{processView?'Ocultar processos':'Ver processos do Bot Chat'}</button>
  {processView&&<section className="cdos-canvas-processes" aria-label="Processos reais do Bot Chat"><small>Somente leitura · atualização a cada 5 segundos</small>{processError?<p>{processError}</p>:!processSnapshot?<p>Consultando a sessão…</p>:!processSnapshot.runtimeConfirmed?<p>Não há runtime ativo com identificação confirmada. Nenhum shell foi aberto.</p>:!processSnapshot.processes.length?<p>Nenhum processo vinculado a este Bot Chat.</p>:processSnapshot.processes.map(proc=><details key={proc.id}><summary>{proc.status} · {proc.id}{proc.exitCode!==undefined?' · saída '+proc.exitCode:''}</summary><pre>{proc.command}</pre><pre>{proc.output||'Sem saída retornada'}</pre></details>)}</section>}</aside>}
  {error&&<div role="alert" className="cdos-canvas-error">{error}<button aria-label="Fechar aviso" onClick={()=>setError('')}><X size={13}/></button></div>}
 </div>
}
