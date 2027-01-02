// @vitest-environment jsdom
/* #OBSERVACOES#
 * @owner: hermes-native-approvals
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:33:07.985Z
 * @escopo: correcao focal do gate Desktop, sem ampliar recursos ou autorizacoes.
 */
import {describe,expect,it,vi} from 'vitest'

import type {ApprovalRequest} from '@/store/prompts'

import {approvalRequestMatches,approvalScopeMatches} from './native-session-approvals'

const target={route:{connectionId:'casa',profile:'default',targetProfile:'default',mode:'local' as const},stored:'s',runtime:'r'}
const owner={connectionId:'casa',profile:'default'}
const proof={connectionId:'casa',profile:'default',stored:'s',durableOwner:owner,stateOwner:owner,runtimeOwner:owner}
const request:ApprovalRequest={requestId:'req-1',serverRequestId:'server-1',sessionId:'r',command:'fixture',description:'fixture',choices:['once','deny']}

describe('native approval binding and click fence',()=>{
  it('requires exact live route, stored id and native router owner, no contradictory source',()=>{
    expect(approvalScopeMatches(target,proof)).toBe(true)
    expect(approvalScopeMatches(target,{...proof,connectionId:'vps'})).toBe(false)
    expect(approvalScopeMatches(target,{...proof,profile:'other'})).toBe(false)
    expect(approvalScopeMatches(target,{...proof,stored:'other'})).toBe(false)
    expect(approvalScopeMatches(target,{...proof,durableOwner:undefined})).toBe(false)
    expect(approvalScopeMatches(target,{...proof,stateOwner:{connectionId:'other',profile:'default'}})).toBe(false)
    expect(approvalScopeMatches(target,{...proof,runtimeOwner:{connectionId:'other',profile:'default'}})).toBe(false)
    expect(approvalScopeMatches({...target,route:{...target.route,targetProfile:'other'}},proof)).toBe(false)
  })
  it('only renders current request with queue id for exact runtime; rejects replacement after animation',()=>{
    expect(approvalRequestMatches(target,request,[request])).toBe(true)
    expect(approvalRequestMatches(target,request,[{...request}],'once')).toBe(false)
    expect(approvalRequestMatches(target,request,[],'once')).toBe(false)
    const other={...request,sessionId:'wrong'}
    expect(approvalRequestMatches(target,other,[other])).toBe(false)
    const legacy={...request,requestId:undefined}
    expect(approvalRequestMatches(target,legacy,[legacy])).toBe(false)
  })
  it('preserves allowed choices, never expands permanent and smart-denied requests',()=>{
    expect(approvalRequestMatches(target,request,[request],'once')).toBe(true)
    expect(approvalRequestMatches(target,request,[request],'deny')).toBe(true)
    expect(approvalRequestMatches(target,request,[request],'session')).toBe(false)
    expect(approvalRequestMatches(target,request,[request],'always')).toBe(false)
    const restricted={...request,choices:['always'],allowPermanent:false}
    expect(approvalRequestMatches(target,restricted,[restricted],'always')).toBe(false)
    expect(approvalRequestMatches(target,restricted,[restricted],'deny')).toBe(true)
    const smart={...request,smartDenied:true,choices:undefined}
    expect(approvalRequestMatches(target,smart,[smart],'always')).toBe(false)
  })
  it('scope read and queue predicate never perform a decision',()=>{
    const answer=vi.fn()
    const render=()=>approvalScopeMatches(target,proof)&&approvalRequestMatches(target,request,[request])
    expect(render()).toBe(true)
    expect(answer).not.toHaveBeenCalled()
    // Simulated human click, native send remains behind the guard.
    if(approvalScopeMatches(target,proof)&&approvalRequestMatches(target,request,[request],'deny')) {answer('deny')}
    expect(answer).toHaveBeenCalledExactlyOnceWith('deny')
  })
})
