/* #OBSERVACOES#
 * @owner: hermes-transcript-tools
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T09:38:14.425Z
 * @escopo: Atividade e detalhes públicos das ferramentas
 * @implementado: Identidade, status, expansão nativa por owner e proteção de conteúdo.
 * @pendente: Saída bruta ausente no recibo computer_use; motor não alterado.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
/** Public metadata only. This adapter never exposes arbitrary input text,
 * commands, clipboard, screenshots, raw logs or document contents. */
import { recordOf } from '@/lib/connector-tools'

type PublicScalar = string | number | boolean | readonly number[]
export type NativePublicToolDetail = Record<string, PublicScalar>
export interface NativePublicToolDetails {
  input?: NativePublicToolDetail
  output?: NativePublicToolDetail
}

const ACTIONS = new Set(['click','double_click','right_click','move','move_mouse','move_to','drag','scroll','scroll_up','scroll_down','press','keypress','press_key','type','type_text','screenshot','take_screenshot','get_state','get_app_state','get_window_state','list_apps','list_windows','list_monitors','get_screen_size','get_cursor_position','get_mouse_position','focus','focus_window','activate','activate_window','open','close','wait','read','write','edit','search','list','execute','run','inspect','capture','capture_window','capture_screen','stop','start'])
const ENUMS: Record<string, ReadonlySet<string>> = {
  action:ACTIONS, operation:ACTIONS, method:ACTIONS,
  button:new Set(['left','right','middle','primary','secondary']),
  direction:new Set(['up','down','left','right','vertical','horizontal']),
  status:new Set(['ok','success','succeeded','complete','completed','done','running','pending','error','failed','failure','denied','cancelled','timeout','unavailable','interrupted','not_found','blocked'])
}
const NUMBERS = new Set(['x','y','x1','x2','y1','y2','width','height','screen_width','screen_height','clicks','count','total','matched','duration_s','duration_ms','exit_code','pid','process_id','monitor_index','display_index','window_id','text_blocks','image_blocks','resource_blocks'])
const BOOLEANS = new Set(['ok','success','found','changed','truncated','interrupted','content_blocks_truncated'])
const PAIRS = new Set(['coordinate','coordinates','position','point','start_coordinate','end_coordinate','bounds','rect'])

/** Only fixed keys and primitive/short coordinate tuples can pass. Enumerated
 * strings cannot carry arbitrary typed text, credentials, paths or URLs. */
function detailRecord(value:unknown) {
  if(typeof value==='string'){
    if(value.length>65536 || !value.trimStart().startsWith('{')) {return {}}
    try {value=JSON.parse(value)} catch {return {}}
  }
  return value && typeof value==='object' && !Array.isArray(value) ? recordOf(value) : {}
}
const PUBLIC_KEYS=[...Object.keys(ENUMS),...NUMBERS,...BOOLEANS,...PAIRS]
export function safeNativeToolDetail(value:unknown):NativePublicToolDetail|undefined {
  const record=detailRecord(value)
  const output:NativePublicToolDetail={}
  for(const key of PUBLIC_KEYS){
    if(!Object.hasOwn(record,key)) {continue}
    const raw=record[key]
    if(Object.hasOwn(ENUMS,key) && ENUMS[key].has(typeof raw==='string' ? raw.toLowerCase() : '')) {output[key]=String(raw).toLowerCase();continue}
    if(NUMBERS.has(key) && typeof raw==='number' && Number.isFinite(raw) && Math.abs(raw)<=1e9) {output[key]=raw;continue}
    if(BOOLEANS.has(key) && typeof raw==='boolean') {output[key]=raw;continue}
    if(PAIRS.has(key) && Array.isArray(raw) && [2,4].includes(raw.length) && raw.every(n=>typeof n==='number' && Number.isFinite(n) && Math.abs(n)<=1e9)) {output[key]=[...raw]}
  }
  return Object.keys(output).length ? output : undefined
}
function merge(...records:(NativePublicToolDetail|undefined)[]):NativePublicToolDetail|undefined {
  const result=Object.assign({},...records)
  return Object.keys(result).length ? result : undefined
}

/** Decode only an exact native CUA command method, never its arbitrary tail.
 * This is a display projection, not command parsing or execution. */
function nativeCuaMethod(name:string|undefined,value:unknown):NativePublicToolDetail|undefined {
  if(name!=='computer_use' || typeof value!=='string' || value.length>65536) {return undefined}
  const match=/^\s*cua-driver(?:\.exe)?\s+call\s+([a-zA-Z_][a-zA-Z0-9_]*)\b/u.exec(value)
  return match && ACTIONS.has(match[1]) ? {method:match[1]} : undefined
}
function inputMetadata(name:string|undefined,value:unknown) {
  const record=detailRecord(value)
  return merge(safeNativeToolDetail(record),nativeCuaMethod(name,record.command),
    safeNativeToolDetail(record.parameters))
}
function outputMetadata(value:unknown) {
  const record=detailRecord(value)
  const blocks=Array.isArray(record.content) ? record.content : Array.isArray(value) ? value : []
  const counts:NativePublicToolDetail=blocks.length>64 ? {content_blocks_truncated:true} : {}
  // A native content block may carry a JSON result as text, or an image.
  // Only count types or parse one bounded structured text envelope; never emit the text.
  const structured:NativePublicToolDetail[]=[]
  for(const entry of blocks.slice(0,64)){
    const block=detailRecord(entry)
    if(block.type==='text'){
      counts.text_blocks=Number(counts.text_blocks??0)+1
      const text=block.text
      if(typeof text==='string' && text.length<=65536 && text.trimStart().startsWith('{')){
        const detail=safeNativeToolDetail(text)
        if(detail){structured.push(detail)}
      }
    }else if(block.type==='image'){counts.image_blocks=Number(counts.image_blocks??0)+1}
    else if(block.type==='resource'||block.type==='resource_link'){counts.resource_blocks=Number(counts.resource_blocks??0)+1}
  }
  // An aggregate with multiple records cannot assign one record's coordinates
  // to the whole operation. Only use one unique native result envelope.
  return merge(safeNativeToolDetail(record),structured.length===1 ? structured[0] : undefined,counts)
}

export function projectPublicToolDetails(name:string|undefined,args:unknown,result:unknown):NativePublicToolDetails|undefined {
  const input=inputMetadata(name,args), output=outputMetadata(result)
  return input || output ? {...(input ? {input}:{}),...(output ? {output}:{})} : undefined
}
