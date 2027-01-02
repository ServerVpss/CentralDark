// @vitest-environment jsdom
/* #OBSERVACOES#
 * @owner: centraldark-jarvis-visual
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:01:46.213Z
 * @escopo: Compositor, mensagens, rolagem e cartões
 * @implementado: Layout e responsividade; permanece a mesma interface.
 * @pendente: Aceite humano em novas dimensões e atividade durante turno completo.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
const m=vi.hoisted(()=>({native:null as any}))
vi.mock('@hermes/plugin-sdk',()=>({useElapsedSeconds:()=>3,useNativeSessionTimeline:()=>m.native,NativeToolFullDetails:({messageId,sourceCallId,toolId}:any)=><button data-call={sourceCallId} data-message={messageId} data-testid="native-full-details" data-tool={toolId} type="button">Expandir codigo completo</button>,NativeToolDetails:({tool}:any)=><div data-testid="native-details">{tool.publicDetails?.input?.action}</div>,NativeChatStatusGlyph:({state}:any)=><i data-state={state} data-testid="status-glyph"/>,Codicon:({name}:any)=><i data-icon={name}/>,NativeVoiceCaptionLines:({placement,messageId}:any)=><span data-testid={`caption-${placement}-${messageId??'opening'}`}/>,NativeSessionApprovals:()=>null,SentAttachmentRows:()=>null,MessageTextContent:({text}:any)=><p>{text}</p>,Tip:({children}:any)=>children}))
vi.mock('./followup-reference',()=>({ReferenceTopTools:()=>null}))
vi.mock('./jarvis-native-voice',()=>({useJarvisNativeVoice:vi.fn()}))
vi.mock('./JarvisParticleOrb',()=>({JarvisParticleOrb:()=>null}))
vi.mock('./jarvis-chat-connection',()=>({useJarvisChat:vi.fn()}))
import { JarvisConversation } from './jarvis-page'
const connection=(timeline:any[]=[],extra:any={})=>({timeline,messages:[],liveTools:[],thinking:false,waiting:false,stream:'',sessionKey:'scope',nativeTarget:null,connected:true, ...extra}) as any
const speech={available:false} as any
const msg=(id:string,role:string,parts:any[])=>({id,role,parts,attachmentRefs:[],withheldAttachmentCount:0})
const tool={type:'tool',id:'r',sourceCallId:'r',name:'computer_use',title:'computer_use',status:'running',icon:'terminal',startedAt:1,detailsInNativeChat:true,publicDetails:{input:{action:'click'}}}
beforeEach(()=>{m.native=null});afterEach(cleanup)
it('shows public voice activity in a populated live row rather than an empty bubble',()=>{render(<JarvisConversation connection={connection()} speech={speech} voiceActivity={{active:true,status:'speaking'}}/>);expect(screen.getByText(/Respondendo por voz/)).toBeTruthy();expect(screen.getByTestId('status-glyph').getAttribute('data-state')).toBe('working')})
it('renders real tool identity, lifecycle and timer; preserves the open disclosure across status changes',()=>{const x=render(<JarvisConversation connection={connection([msg('a','assistant',[tool])])} speech={speech} voiceActivity={{active:false,status:'idle'}}/>);const summary=screen.getByLabelText(/Executando.*computer_use/);fireEvent.click(summary);const details=summary.closest('details')!;details.open=true;expect(screen.getByText('3s')).toBeTruthy();expect(screen.getByTestId('native-details').textContent).toBe('click');expect(screen.getByTestId('native-full-details').getAttribute('data-call')).toBe('r');expect(screen.getByTestId('native-full-details').getAttribute('data-message')).toBe('a');x.rerender(<JarvisConversation connection={connection([msg('a','assistant',[{...tool,status:'success',duration:'2s'}])])} speech={speech} voiceActivity={{active:false,status:'idle'}}/>);expect(screen.getByLabelText(/Executado.*computer_use/).closest('details')).toBe(details);expect(details.open).toBe(true);expect(screen.getByText('2s')).toBeTruthy()})
it('preserves the durable prefix and appends fresh native tail; voice-only user turn gets its after slot',()=>{const before=msg('old','user',[{type:'text',id:'t0',text:'Older history'}]);const anchor=msg('a','assistant',[{type:'text',id:'t1',text:'Anchor'}]);const next=msg('b','user',[{type:'text',id:'t2',text:'Voice-only next turn'}]);m.native={messages:[anchor,next],busy:false,awaitingResponse:false,hydratedLatestPage:true};render(<JarvisConversation connection={connection([before,anchor])} speech={speech} voiceActivity={{active:false,status:'idle'}}/>);expect(screen.getByText('Older history')).toBeTruthy();expect(screen.getAllByText('Anchor')).toHaveLength(1);expect(screen.getByText('Voice-only next turn')).toBeTruthy();expect(screen.getByTestId('caption-after-b')).toBeTruthy()})
