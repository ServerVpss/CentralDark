/* #OBSERVACOES#
 * @owner: centraldark-jarvis
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:13:03.746Z
 * @escopo: Estabilidade da identidade nativa em rerender para controles e anexos.
 * @implementado: Provas do componente público: identidade estável, sessão alterada e owner alheio recusado.
 * @pendente: Aceite humano das funcionalidades ainda não homologadas fora deste teste.
 * @next_cursor: Reutilizar para regressão do owner sem chamadas reais.
 * @estado: contraprova focal isolada, sem publicar ou executar chamadas reais.
 */
import { cleanup, render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'

import type { HermesConnection } from '@/global'
import { $activeGatewayProfile } from '@/store/profile'
import { $connection } from '@/store/session'

import { NativeSessionControls } from './native-session-controls'
import { SentAttachmentRows } from './sent-attachment-rows'

const capture=vi.hoisted(()=>({view:vi.fn(),scope:vi.fn(),request:vi.fn()}))
vi.mock('@/app/chat/session-view',async original=>({...await original<Record<string,unknown>>(),SessionViewProvider:({value,children}:{value:unknown;children:ReactNode})=>{capture.view(value);return children}}))
vi.mock('@/components/assistant-ui/directive-content',async original=>({...await original<Record<string,unknown>>(),DirectiveContent:({scope}:{scope:unknown})=>{capture.scope(scope);return <span>native attachment</span>}}))
vi.mock('@tanstack/react-query',async original=>({...await original<Record<string,unknown>>(),useQueryClient:()=>({})}))
vi.mock('@/app/session/hooks/use-model-controls',()=>({useModelControls:()=>({selectModel:vi.fn()})}))
vi.mock('@/app/shell/use-model-menu-controller',()=>({useModelMenuController:({requestGateway}:{requestGateway:unknown})=>{capture.request(requestGateway);return {controller:{current:{provider:'test',model:'test'}},modelOptions:{isPending:false}}}}))
vi.mock('@/app/shell/approval-owner',()=>({useApprovalOwnerSync:()=>true}))
vi.mock('@/app/chat/composer/model-pill',()=>({ModelPill:()=>null}))
vi.mock('@/app/chat/composer/reasoning-pill',()=>({ReasoningPill:()=>null}))
vi.mock('@/app/chat/composer/workspace-controls',()=>({ComposerApprovalPill:()=>null}))

const target={route:{connectionId:'local',mode:'local' as const,profile:'default',targetProfile:'default'},stored:'stored',runtime:'runtime'}
const owner={...target.route,stored:target.stored,runtime:target.runtime,cwd:'C:/fixture'}
const originalConnection=$connection.get(), originalProfile=$activeGatewayProfile.get()
afterEach(()=>{cleanup();$connection.set(originalConnection);$activeGatewayProfile.set(originalProfile);vi.clearAllMocks()})

it('keeps the native controls view and request callback stable for an equivalent owner wrapper, remounts for changed runtime',()=>{
  const {rerender}=render(<NativeSessionControls target={target}/>)
  const initialView=capture.view.mock.lastCall?.[0], initialRequest=capture.request.mock.lastCall?.[0]
  expect(initialView).toBeDefined();expect(initialRequest).toBeDefined()
  rerender(<NativeSessionControls target={{...target,route:{...target.route}}}/>)
  expect(capture.view.mock.lastCall?.[0]).toBe(initialView)
  expect(capture.request.mock.lastCall?.[0]).toBe(initialRequest)
  rerender(<NativeSessionControls target={{...target,runtime:'new-runtime'}}/>)
  expect(capture.view.mock.lastCall?.[0]).not.toBe(initialView)
  expect(capture.request.mock.lastCall?.[0]).not.toBe(initialRequest)
})

it('preserves the native media scope for an equivalent owner and refuses an unrelated owner',()=>{
  $connection.set({connectionId:'local',mode:'local',profile:'default'} as HermesConnection)
  $activeGatewayProfile.set('default')
  const {rerender}=render(<SentAttachmentRows owner={owner} refs={['@image:fixture.png']}/>)
  const initial=capture.scope.mock.lastCall?.[0]
  expect(initial).toMatchObject({mode:'local',owner:{connectionId:'local',profile:'default'},sessionId:'stored',cwd:'C:/fixture'})
  rerender(<SentAttachmentRows owner={{...owner}} refs={['@image:fixture.png']}/>)
  expect(capture.scope.mock.lastCall?.[0]).toBe(initial)
  rerender(<SentAttachmentRows owner={{...owner,runtime:'new-runtime'}} refs={['@image:fixture.png']}/>)
  expect(capture.scope.mock.lastCall?.[0]).not.toBe(initial)
  const count=capture.scope.mock.calls.length
  rerender(<SentAttachmentRows owner={{...owner,connectionId:'foreign'}} refs={['@image:fixture.png']}/>)
  expect(capture.scope).toHaveBeenCalledTimes(count)
})