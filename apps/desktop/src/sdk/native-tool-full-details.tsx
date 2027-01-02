/* #OBSERVACOES#
 * @owner: hermes-transcript-tools
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:13:03.746Z
 * @escopo: Atividade e detalhes públicos das ferramentas
 * @implementado: Filtra também nomes de propriedades sensíveis e conta seu tamanho.
 * @pendente: Saída bruta ausente no recibo computer_use; motor não alterado.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
/** On-demand native detail. The plugin receives no raw payload: only IDs and
 * its already verified session binding cross this public component boundary. */
import { useStore } from '@nanostores/react'
import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'

import { getSessionMessage } from '@/api/sessions'
import type { ClientSessionState } from '@/app/types'
import { ToolPayloadDisclosure } from '@/components/assistant-ui/tool/fallback'
import { Button } from '@/components/ui/button'
import { hasCredentialShape, redactBrowserLogText } from '@/lib/browser-client-log-redaction'
import { toChatMessages } from '@/lib/chat-messages/hydration'
import { parseStoredToolResult } from '@/lib/chat-messages/tool-parts'
import { recordOf, TOOL_LABELS_ARG, toolLabels } from '@/lib/connector-tools'
import { effectiveToolCall } from '@/lib/tool-media-renderers'
import { activeGatewayConnectionId } from '@/store/gateway'
import { $activeGatewayProfile } from '@/store/profile'
import { $connection } from '@/store/session'
import type { SessionOwnerScope } from '@/store/session-request-router'
import { $runtimeSessionOwnersVersion, getRuntimeSessionOwner } from '@/store/session-runtime-owners'
import { $sessionStates, knownOwnerForSession } from '@/store/session-states'
import type { SessionMessage } from '@/types/hermes'

import { nativeControlsKey, type NativeSessionControlsTarget } from './native-session-controls'
import { isExactTimelineOwner } from './native-session-timeline'
import type { TranscriptActivityRow } from './transcript-activity'

const WITHHELD='[conteudo sensivel ocultado]'
const LIMITED='[limite de visualizacao atingido]'
const SENSITIVE=/^(?:authorization|proxyauthorization|cookie|setcookie|password|passwd|passphrase|secret|clientsecret|apikey|privatekey|secretkey|accesstoken|refreshtoken|idtoken|authtoken|sessiontoken|token|ticket|jwt|credential|credentials|signature|bearer|env|environment|environmentvariables|headers|systemprompt|developerprompt|reasoning|reasoningcontent|analysis|thinking|chainofthought|private|privatereasoning|clipboard|screenshot|screenshotbase64|image|imageurl|imagedata|base64|binary|bytes|buffer|audio|video)$/i
const TEXT_ACTIONS=/^(?:type|type_text|enter_text|paste|paste_text|fill|input|write_text|keypress|press_key|key_press|hotkey)$/i
const TEXT_FIELDS=new Set(['text','value','input','content','typedtext','keys','key','characters','payload'])
function keyOf(key:string){return key.replace(/[^a-zA-Z0-9]/g,'').toLowerCase()}
function sensitiveKey(key:string){return SENSITIVE.test(key)||/(?:token|secret|password|credential|apikey|privatekey)$/.test(key)}
function mediaRecord(record:Record<string,unknown>) {
  const type=typeof record.type==='string' ? record.type.toLowerCase() : ''
  const mime=typeof record.mimeType==='string' ? record.mimeType : typeof record.mime_type==='string' ? record.mime_type : typeof record.media_type==='string' ? record.media_type : ''
  return ['image','image_url','audio','video','base64','binary','resource','resource_link'].includes(type) || /^(image|audio|video)\//i.test(mime) || mime==='application/octet-stream'
}
function isTypingTool(name:string,args:unknown){
  const record=recordOf(args)
  return /^(?:browser_(?:type|fill)|computer_use_type|type_text|keypress|press_key)$/i.test(name) ||
    (name==='computer_use' && ((typeof record.action==='string' && TEXT_ACTIONS.test(record.action)) ||
      (typeof record.method==='string' && TEXT_ACTIONS.test(record.method)) ||
      (typeof record.command==='string' && /^\s*cua-driver(?:\.exe)?\s+call\s+(?:type|type_text|enter_text|paste|paste_text|fill|keypress|press_key|key_press|hotkey)\b/i.test(record.command))))
}

/** Keep actual available source code/text, except credential-shaped material,
 * private reasoning, input text to visual typing actions and binary media.
 * Bounded traversal prevents a huge tool result freezing the renderer. */
export function redactNativeFullPayload(toolName:string,args:unknown,result:unknown){
  let redactions=0,limited=false,nodes=0,characters=0
  const seen=new WeakSet<object>()
  const typing=isTypingTool(toolName,args)
  const mask=()=>{redactions++;return WITHHELD}
  const limit=()=>{limited=true;return LIMITED}
  function clean(value:unknown,depth:number,key='',input=false):unknown {
    if(++nodes>20000 || depth>32){return limit()}
    const normalized=keyOf(key)
    if(sensitiveKey(normalized)){return mask()}
    if(typing && (TEXT_FIELDS.has(normalized)||normalized==='command'||normalized==='output'||normalized==='stdout'||normalized==='stderr'||normalized==='message'||normalized==='preview')){return mask()}
    if(value===undefined || value===null || typeof value==='boolean' || typeof value==='number'){return value}
    if(typeof value==='string'){
      if(characters+value.length>262144){return limit()}
      characters+=value.length
      if((value.trimStart().startsWith('{')||value.trimStart().startsWith('[')) && value.length<262144){
        try {const decoded=JSON.parse(value);if(decoded&&typeof decoded==='object'){characters-=value.length;return clean(decoded,depth+1,key,input)}}catch{/* actual code/plain output */}
      }
      if(typing && !input && !normalized){return mask()}
      if(/^\s*data:/i.test(value) || (value.length>=128 && /^[A-Za-z0-9+/_=-]+$/u.test(value.trim()))){return mask()}
      // An encoded media URL embedded in a payload is not code evidence.
      let text=value.replace(/data:(?:image|audio|video|application)\/[^\s;,]+;base64,[A-Za-z0-9+/=]+/gi,()=>mask())
      const before=text
      text=redactBrowserLogText(text)
      if(text!==before){redactions++}
      if(hasCredentialShape(text)){return mask()}
      return text
    }
    if(typeof value!=='object'){return mask()}
    if(seen.has(value)){return mask()}
    seen.add(value)
    if(Array.isArray(value)){
      const next:unknown[]=[]
      for(const item of value){if(nodes>20000){next.push(limit());break}next.push(clean(item,depth+1,'',input))}
      return next
    }
    const record=value as Record<string,unknown>
    if(mediaRecord(record)){return mask()}
    const next:Record<string,unknown>=Object.create(null)
    for(const own of Object.keys(record)){
      if(nodes>20000){next['omitted']=limit();break}
      if(['__proto__','constructor','prototype'].includes(own)){redactions++;continue}
      if(characters+own.length>262144){next['omitted']=limit();break}
      characters+=own.length
      // Dynamic property names are payload too: never expose credential-shaped keys.
      if(hasCredentialShape(own)||redactBrowserLogText(own)!==own||/^\s*data:/i.test(own)||(own.length>=128&&/^[A-Za-z0-9+/_=-]+$/u.test(own.trim()))){redactions++;continue}
      next[own]=clean(record[own],depth+1,own,input)
    }
    return next
  }
  return {args:clean(args,0,'',true),result:clean(result,0),redactions,limited}
}

export interface NativeToolTranscriptReceipt extends NativeSessionControlsTarget {
  sessionId:string
  rows:readonly TranscriptActivityRow[]
}
export interface NativeToolFullDetailsProps {
  target:NativeSessionControlsTarget|null
  messageId?:string
  sourceCallId:string
  toolId:string
  fallback?:NativeToolTranscriptReceipt|null
}

type NativeToolQuery=Pick<NativeToolFullDetailsProps,'messageId'|'sourceCallId'|'toolId'>
export function findNativeFullToolPayload(target:NativeSessionControlsTarget,state:ClientSessionState|undefined,query:NativeToolQuery,owner?:SessionOwnerScope,ledger?:SessionOwnerScope){
  if(!state || !query.sourceCallId || !query.toolId || !isExactTimelineOwner(target,state,owner) ||
    (owner && !isExactTimelineOwner(target,{storedSessionId:state.storedSessionId,owner})) ||
    (ledger && !isExactTimelineOwner(target,{storedSessionId:state.storedSessionId,owner:ledger}))){return null}
  return findInNativeMessages(state.messages,query)
}
function findInNativeMessages(messages:ClientSessionState['messages'],query:NativeToolQuery){
  const matches=messages.filter(message=>!message.hidden && message.role==='assistant' && (!query.messageId || query.messageId===message.id))
    .flatMap(message=>message.parts.filter(part=>part.type==='tool-call' && part.toolCallId===query.sourceCallId))
  if(matches.length!==1){return null}
  const part=matches[0]
  if(part.type!=='tool-call'){return null}
  let name=part.toolName,args:unknown=part.args,result:unknown=part.result
  if(name==='tool_call'){
    const outer=recordOf(part.args)
    const raw=outer[TOOL_LABELS_ARG]
    const labels=Array.isArray(raw)?raw:[]
    const results=recordOf(part.result).results
    if(labels.length>1){
      // Exact source ID prefix + native label index; never reinterpret arbitrary
      // suffixes or display another inner call's arguments/results.
      const index=labels.findIndex((_label,index)=>query.toolId===query.sourceCallId+':'+index)
      if(index<0){return null}
      const label=toolLabels({[TOOL_LABELS_ARG]:[labels[index]]})[0]
      if(!label?.name){return null}
      name=label.name
      const call=Array.isArray(outer.calls)?recordOf(outer.calls[index]):{}
      args=call.name===name ? call.arguments : undefined
      result=Array.isArray(results) && index<results.length ? results[index] : undefined
    }else{
      if(query.toolId!==query.sourceCallId){return null}
      const inner=effectiveToolCall(part)
      const label=toolLabels(part.args)[0]
      const candidate=label?.name || part.storedResultToolName || inner.toolName
      if(candidate && candidate!=='tool_call' && candidate!=='tool'){
        name=candidate
        args=inner.toolName===candidate ? inner.args : undefined
      }
      if(labels.length===1 && Array.isArray(results) && results.length>0){result=results[0]}
    }
  }else if(query.toolId!==query.sourceCallId){return null}
  if(args===undefined && result===undefined){return null}
  return {...redactNativeFullPayload(name,args,result),truncated:part.resultTruncated===true}
}

/** Existing authenticated session.transcript receipt, already fetched by the
 * owning native-session binding. Never fetch a new page or infer another owner. */
export function findNativeReceiptToolPayload(target:NativeSessionControlsTarget,state:ClientSessionState|undefined,receipt:NativeToolTranscriptReceipt|null|undefined,query:NativeToolQuery,owner?:SessionOwnerScope,ledger?:SessionOwnerScope){
  if(!receipt || nativeControlsKey(target)!==nativeControlsKey(receipt) ||
    (receipt.sessionId!==target.stored && receipt.sessionId!==target.runtime) || !Array.isArray(receipt.rows) ||
    !query.sourceCallId || !query.toolId){return null}
  const expected=target.stored
  if((owner && !isExactTimelineOwner(target,{storedSessionId:expected,owner})) ||
     (ledger && !isExactTimelineOwner(target,{storedSessionId:expected,owner:ledger})) ||
     (state?.storedSessionId && state.storedSessionId!==expected) ||
     (state?.owner && !isExactTimelineOwner(target,{storedSessionId:expected,owner:state.owner}))){return null}
  // Native hidden/ambiguous evidence is a contradiction, not a reason to select
  // a different copy of an occurrence from the durable receipt.
  const nativeRows=state?.messages.filter(message=>!query.messageId || message.id===query.messageId) ?? []
  if(query.messageId && nativeRows.some(message=>message.hidden || message.role!=='assistant')){return null}
  const nativeCalls=nativeRows.filter(message=>!message.hidden && message.role==='assistant').flatMap(message=>message.parts.filter(part=>part.type==='tool-call' && part.toolCallId===query.sourceCallId))
  if(nativeCalls.length>1){return null}
  const rows=receipt.rows.filter(row=>(!row.row_kind || row.row_kind==='message') && row.display_kind!=='hidden')
    .map(row=>({...row,content:row.content ?? row.text ?? ''})) as SessionMessage[]
  return findInNativeMessages(toChatMessages(rows),query)
}
/** A full row is addressable only by the backend's durable result row id.
 * The transcript hydration already pairs result rows by occurrence. Stamp the
 * native preview metadata on a TRANSIENT clone solely to recover that ID,
 * then verify the original receipt's exact visible tool row. */
export function findNativeReceiptResultRow(target:NativeSessionControlsTarget,state:ClientSessionState|undefined,receipt:NativeToolTranscriptReceipt|null|undefined,query:NativeToolQuery,owner?:SessionOwnerScope,ledger?:SessionOwnerScope){
  if(!receipt || nativeControlsKey(target)!==nativeControlsKey(receipt) ||
    (receipt.sessionId!==target.stored && receipt.sessionId!==target.runtime) ||
    !Array.isArray(receipt.rows) || !query.sourceCallId || !query.toolId){return null}
  const expected=target.stored
  if((owner && !isExactTimelineOwner(target,{storedSessionId:expected,owner})) ||
     (ledger && !isExactTimelineOwner(target,{storedSessionId:expected,owner:ledger})) ||
     (state?.storedSessionId && state.storedSessionId!==expected) ||
     (state?.owner && !isExactTimelineOwner(target,{storedSessionId:expected,owner:state.owner}))){return null}
  const nativeRows=state?.messages.filter(message=>!query.messageId || message.id===query.messageId) ?? []
  if(query.messageId && nativeRows.some(message=>message.hidden || message.role!=='assistant')){return null}
  const nativeCalls=nativeRows.filter(message=>!message.hidden&&message.role==='assistant').flatMap(message=>message.parts.filter(part=>part.type==='tool-call'&&part.toolCallId===query.sourceCallId))
  if(nativeCalls.length>1){return null}
  const visible=receipt.rows.filter(row=>(!row.row_kind || row.row_kind==='message')&&row.display_kind!=='hidden')
  const marked=visible.map(row=>({...row,content:row.content ?? row.text ?? '',...(row.role==='tool'?{content_truncated:true}:{})})) as SessionMessage[]
  const matches=toChatMessages(marked).filter(message=>message.role==='assistant'&&!message.hidden&&(!query.messageId||message.id===query.messageId))
    .flatMap(message=>message.parts.filter(part=>part.type==='tool-call'&&part.toolCallId===query.sourceCallId))
  if(matches.length!==1){return null}
  const part=matches[0]
  if(part.type!=='tool-call' || !Number.isSafeInteger(part.resultRowId) || !part.resultRowId || part.resultRowId<1){return null}
  const rowId=part.resultRowId
  const rows=visible.filter(row=>row.role==='tool'&&row.tool_call_id===query.sourceCallId&&(row.row_id??row.id)===rowId)
  if(rows.length!==1 || (rows[0].session_id && rows[0].session_id!==expected)){return null}
  const outer=recordOf(part.args), raw=outer[TOOL_LABELS_ARG]
  const labels=part.toolName==='tool_call'&&Array.isArray(raw)?raw:[]
  let index:number|undefined, name=part.toolName, args:unknown=part.args
  if(labels.length>1){
    index=labels.findIndex((_label,i)=>query.toolId===query.sourceCallId+':'+i)
    if(index<0){return null}
    const label=toolLabels({[TOOL_LABELS_ARG]:[labels[index]]})[0]
    if(!label?.name){return null}
    name=label.name
    const call=Array.isArray(outer.calls)?recordOf(outer.calls[index]):{}
    args=call.name===name?call.arguments:undefined
  }else{
    if(query.toolId!==query.sourceCallId){return null}
    if(part.toolName==='tool_call'){
      const inner=effectiveToolCall(part)
      const candidate=toolLabels(part.args)[0]?.name || part.storedResultToolName || inner.toolName
      if(candidate&&candidate!=='tool_call'&&candidate!=='tool'){name=candidate;args=inner.toolName===candidate?inner.args:undefined}
    }
  }
  return {rowId,sourceCallId:query.sourceCallId,index,singleLabel:labels.length===1,name,args}
}

/** The exact native full-output endpoint, same API used by loadFullToolOutput,
 * but verify the response's owner/call/row BEFORE entry into the UI. */
export function verifyNativeResultRow(target:NativeSessionControlsTarget,row:NonNullable<ReturnType<typeof findNativeReceiptResultRow>>,response:Awaited<ReturnType<typeof getSessionMessage>>){
  const message=response.message
  if(!message || response.session_id!==target.stored || (response.profile && response.profile!==target.route.targetProfile) ||
    (message.session_id && message.session_id!==target.stored) || message.role!=='tool' || message.display_kind==='hidden' ||
    (message.row_id??message.id)!==row.rowId || message.tool_call_id!==row.sourceCallId){return null}
  let result:unknown=parseStoredToolResult(message.content)
  const results=recordOf(result).results
  if(row.index!==undefined){result=Array.isArray(results)&&row.index<results.length?results[row.index]:undefined}
  else if(row.singleLabel&&Array.isArray(results)&&results.length){result=results[0]}
  return {...redactNativeFullPayload(row.name,row.args,result),truncated:message.content_truncated===true}
}
function emptyNativeResult(result:unknown){
  return result===undefined || result===null || (typeof result==='string'&&!result.trim()) ||
    (Array.isArray(result)&&!result.length) ||
    (typeof result==='object'&&result!==null&&!Array.isArray(result)&&!Object.keys(result).length)
}
function BoundNativeToolFullDetails({target,messageId,sourceCallId,toolId,fallback}:Omit<NativeToolFullDetailsProps,'target'>&{target:NativeSessionControlsTarget}){
  const [open,setOpen]=useState(false)
  const states=useStore($sessionStates)
  const connection=useStore($connection)
  const profile=useStore($activeGatewayProfile)
  useStore($runtimeSessionOwnersVersion)
  const connectionId=connection?.connectionId || (connection?.mode==='local'?'local':activeGatewayConnectionId())
  const state=states[target.runtime]
  const current=connectionId===target.route.connectionId && profile===target.route.profile
  const owner=knownOwnerForSession(target.runtime),ledger=getRuntimeSessionOwner(target.runtime)
  const detail=useMemo(()=>open && current ? (findNativeFullToolPayload(target,state,{messageId,sourceCallId,toolId},owner,ledger) ?? findNativeReceiptToolPayload(target,state,fallback,{messageId,sourceCallId,toolId},owner,ledger)):null,
    [open,current,target,state,fallback,messageId,sourceCallId,toolId,owner,ledger])
  const row=useMemo(()=>open&&current&&(detail?.truncated||emptyNativeResult(detail?.result))?findNativeReceiptResultRow(target,state,fallback,{messageId,sourceCallId,toolId},owner,ledger):null,
    [open,current,target,state,fallback,messageId,sourceCallId,toolId,owner,ledger,detail])
  const rowKey=row?JSON.stringify([nativeControlsKey(target),messageId,sourceCallId,toolId,row.rowId]):null
  const latest=useRef({target,current,open,rowKey})
  latest.current={target,current,open,rowKey}
  const [fetched,setFetched]=useState<{key:string;loading:boolean;detail:ReturnType<typeof verifyNativeResultRow>;failed?:boolean}|null>(null)
  // The exact request key is reactive. The receipt and routing snapshot are
  // captured once for that key, not refetched when equivalent rows re-render.
  const captureRequest=useEffectEvent((key:string)=>row && rowKey===key ? {row,target} : null)
  useEffect(()=>{
    if(!rowKey || !open || !current){return}
    const request=captureRequest(rowKey)
    if(!request){return}
    let live=true
    const captured=request.row, key=rowKey, snapshot=request.target
    const stillHeld=()=>{
      const now=latest.current, connection=$connection.get()
      const connectionId=connection?.connectionId || (connection?.mode==='local'?'local':activeGatewayConnectionId())
      const state=$sessionStates.get()[snapshot.runtime]
      const owner=knownOwnerForSession(snapshot.runtime),ledger=getRuntimeSessionOwner(snapshot.runtime)
      return live&&now.current&&now.open&&now.rowKey===key&&nativeControlsKey(now.target)===nativeControlsKey(snapshot)&&
        connectionId===snapshot.route.connectionId&&$activeGatewayProfile.get()===snapshot.route.profile&&
        (!owner||isExactTimelineOwner(snapshot,{storedSessionId:snapshot.stored,owner}))&&
        (!ledger||isExactTimelineOwner(snapshot,{storedSessionId:snapshot.stored,owner:ledger}))&&
        (!state?.storedSessionId||state.storedSessionId===snapshot.stored)&&
        (!state?.owner||isExactTimelineOwner(snapshot,{storedSessionId:snapshot.stored,owner:state.owner}))
    }
    if(!stillHeld()){return}
    setFetched({key,loading:true,detail:null})
    void getSessionMessage(snapshot.stored,captured.rowId,{connectionId:snapshot.route.connectionId,profile:snapshot.route.targetProfile}).then(response=>{
      if(!stillHeld()){return}
      const verified=verifyNativeResultRow(snapshot,captured,response)
      setFetched({key,loading:false,detail:verified,failed:!verified})
    }).catch(()=>{
      if(stillHeld()){setFetched({key,loading:false,detail:null,failed:true})}
    })
    return ()=>{live=false}
  },[rowKey,open,current])
  const selectedFetched=fetched?.key===rowKey?fetched:null
  const shown=selectedFetched?.detail??detail
  const missing=emptyNativeResult(shown?.result)
  const outputNote=selectedFetched?.failed?'N\u00e3o foi poss\u00edvel recuperar o resultado.':rowKey && (!selectedFetched||selectedFetched.loading)?'Recuperando resultado nativo.':
    missing?(selectedFetched?.detail?'Resultado n\u00e3o registrado pelo Hermes.':'Resultado n\u00e3o dispon\u00edvel.'):''
  if(!current){return null}
  return <div className="min-w-0" data-expanded={open} data-native-full-tool-details="" data-slot="native-tool-full-details">
    <Button aria-expanded={open} aria-label={open?'Recolher entrada e saida da ferramenta':'Expandir codigo completo da ferramenta'} onClick={()=>setOpen(value=>!value)} size="sm" type="button" variant="text">{open?'Recolher':'Expandir'}</Button>
    {open && (shown ? <>
      <ToolPayloadDisclosure args={shown.args} expanded maxChars={262144} result={missing?undefined:shown.result}/>
      {shown.redactions>0 && <small>Conteudo sensivel ou midia ocultado.</small>}
      {shown.truncated && <small>O Hermes manteve apenas a previa deste resultado no historico atual.</small>}
      {shown.limited && <small>Parte do conteudo excede o limite desta visualizacao.</small>}
      {outputNote && <small>{outputNote}</small>}
    </> : <small>{outputNote || "Resultado n\u00e3o dispon\u00edvel."}</small>)}
  </div>
}
export function NativeToolFullDetails(props:NativeToolFullDetailsProps){
  return props.target ? <BoundNativeToolFullDetails {...props} key={JSON.stringify([nativeControlsKey(props.target),props.messageId,props.sourceCallId,props.toolId])} target={props.target}/> : null
}
