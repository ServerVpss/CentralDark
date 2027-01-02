/* #OBSERVACOES#
 * @owner: hermes-native-approvals
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:33:07.985Z
 * @escopo: correcao focal do gate Desktop, sem ampliar recursos ou autorizacoes.
 */
/** Reuse the native approval queue for an already bound plugin session.
 * No prompt replay, auto-approval, new socket, permission mutation on mount or parallel queue. */
import { useStore } from '@nanostores/react'
import { useCallback, useLayoutEffect, useMemo, useRef } from 'react'

import { ApprovalQueue } from '@/components/assistant-ui/tool/approval'
import { $gateway, activeGatewayConnectionId } from '@/store/gateway'
import { $activeGatewayProfile } from '@/store/profile'
import { type ApprovalRequest, sessionApprovalRequests, sessionApprovalStackSize } from '@/store/prompts'
import { $connection } from '@/store/session'
import type { SessionOwnerScope } from '@/store/session-request-router'
import { $runtimeSessionOwnersVersion, getRuntimeSessionOwner } from '@/store/session-runtime-owners'
import { $sessionStates, knownOwnerForSession, storedSessionIdForRuntimeId } from '@/store/session-states'

import { nativeControlsKey, type NativeSessionControlsTarget } from './native-session-controls'
import { isExactTimelineOwner } from './native-session-timeline'

type ApprovalChoice='once'|'session'|'always'|'deny'
type ScopeProof = {
  connectionId:string|null
  profile:string
  stored:string|null
  stateOwner?:SessionOwnerScope
  durableOwner?:SessionOwnerScope
  runtimeOwner?:SessionOwnerScope
}

/** Every known source must agree. The native answer router's own owner is mandatory
 * because it also handles restored cards whose original response socket is gone. */
export function approvalScopeMatches(target:NativeSessionControlsTarget, proof:ScopeProof):boolean {
  if (!target.runtime || !target.stored || proof.connectionId!==target.route.connectionId || proof.profile!==target.route.profile || proof.stored!==target.stored) {return false}
  const matches=(owner:SessionOwnerScope)=>isExactTimelineOwner(target,{storedSessionId:proof.stored,owner})
  return matches(proof.durableOwner) &&
    (!proof.stateOwner || matches(proof.stateOwner)) &&
    (!proof.runtimeOwner || matches(proof.runtimeOwner))
}

export function approvalRequestMatches(target:NativeSessionControlsTarget, request:ApprovalRequest, pending:readonly ApprovalRequest[], choice?:ApprovalChoice):boolean {
  // Native queue uses stable queue ids. Never use an ambiguous legacy id or
  // authorize an object replaced while an animation / confirmation was open.
  if (!request.requestId || request.sessionId!==target.runtime || !pending.includes(request)) {return false}
  if (choice===undefined || choice==='deny') {return true}
  if (choice==='always' && request.allowPermanent===false) {return false}
  if (!request.choices && request.smartDenied && choice!=='once') {return false}
  return !request.choices || request.choices.includes(choice)
}

function proofFor(target:NativeSessionControlsTarget):ScopeProof {
  const connection=$connection.get()
  const state=$sessionStates.get()[target.runtime]
  const stored=storedSessionIdForRuntimeId(target.runtime)
  return {
    connectionId:connection?.connectionId || (connection?.mode==='local' ? 'local' : activeGatewayConnectionId()),
    profile:$activeGatewayProfile.get(),
    // The exact live native state cannot disagree with the durable binding.
    stored:state?.storedSessionId && state.storedSessionId!==stored ? null : stored,
    stateOwner:state?.owner,durableOwner:knownOwnerForSession(target.runtime),runtimeOwner:getRuntimeSessionOwner(target.runtime)
  }
}

function BoundSessionApprovals({target,className}:{target:NativeSessionControlsTarget;className?:string}) {
  useStore($sessionStates)
  useStore($runtimeSessionOwnersVersion)
  useStore($connection)
  useStore($activeGatewayProfile)
  const gateway=useStore($gateway)
  const queue=useMemo(()=>sessionApprovalRequests(target.runtime),[target.runtime])
  const all=useStore(queue)
  const total=useStore(useMemo(()=>sessionApprovalStackSize(target.runtime),[target.runtime]))
  const latest=useRef(target)
  latest.current=target
  const mounted=useRef(false)
  useLayoutEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[])
  const key=nativeControlsKey(target)
  const canRespond=useCallback((request:ApprovalRequest,choice:ApprovalChoice)=>{
    const current=latest.current
    const allowed = mounted.current && Boolean($gateway.get()) && nativeControlsKey(current)===key &&
      approvalScopeMatches(current,proofFor(current)) &&
      approvalRequestMatches(current,request,queue.get(),choice)
    if (!allowed) {throw new Error('A sessão ou autorização mudou. Confira o pedido atual.') }
    return true
  },[key,queue])
  if (!gateway || !approvalScopeMatches(target,proofFor(target))) {return null}
  const requests=all.filter(request=>approvalRequestMatches(target,request,all))
  if (!requests.length) {return null}
  // No data-approval-stack global Enter shortcut: a plugin composer Enter must
  // remain a send, not an implicit permission response. Buttons/menus retain
  // their native pointer and focused-keyboard activation.
  return <section aria-label="Autorizações pendentes" className={["min-w-0 w-full max-w-xl",className].filter(Boolean).join(" ")} data-native-session-approvals="">
    <ApprovalQueue canRespond={canRespond} requests={requests} total={Math.max(requests.length,total)}/>
  </section>
}
export function NativeSessionApprovals({target,className}:{target:NativeSessionControlsTarget|null;className?:string}) {
  return target ? <BoundSessionApprovals className={className} key={nativeControlsKey(target)} target={target}/> : null
}
