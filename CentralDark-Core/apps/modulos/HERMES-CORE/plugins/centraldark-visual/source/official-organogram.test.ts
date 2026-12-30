import { describe, expect, it } from 'vitest'
import { projectSubagents, projectRoster, verifiedAdmissionPulse, projectTodoProgress } from './official-organogram'

describe('official SDK subagent snapshot projection', () => {
  it('distinguishes real empty snapshots from unavailable or invalid ones', () => {
    expect(projectSubagents([])).toEqual([])
    expect(projectSubagents(undefined)).toBeNull()
    expect(projectSubagents([{ subagent_id: 'x', goal: 'test', status: 'unknown' }])).toBeNull()
  })
  it('reads only the active Gateway roster, with qualified row identity and real counts', () => {
    expect(projectRoster([])).toEqual({ tasks: [], activeCount: 0 })
    expect(projectRoster([{session_id:'s', subagents:2, tasks:[{subagent_id:'a',goal:'test',status:'running'}]}])).toEqual({tasks:[{id:'["s","a"]',goal:'test',status:'running',startedAt:0,updatedAt:undefined,durationSeconds:undefined,parentId:null,model:undefined}],activeCount:2})
    expect(projectRoster([{session_id:'s', subagents:1},{session_id:'s',subagents:1}])).toBeNull()
  })
  it('projects exact runtime identity and terminal states only from the supplied snapshot', () => {
    const snapshot = [{ subagent_id: 'a', goal: 'test', status: 'completed', started_at: 1700000000, duration_seconds: 2 }]
    expect(projectSubagents(snapshot)).toEqual([{ id: 'a', goal: 'test', status: 'completed', startedAt: 1700000000000, updatedAt: undefined, durationSeconds: 2, parentId: null, model: undefined }])
    expect(projectSubagents([{ subagent_id: 'a', status: 'running' }])).toBeNull()
  })
})

describe('verified canonical admission pulses',()=>{
  const scope={connectionId:'local',profile:'default',session:'runtime',rowId:'task-1',scopeKey:'scope'}
  const start={type:'subagent.start',connectionId:'local',profile:'default',session_id:'runtime',authority_epoch:4,execution_generation:2,admission_id:'admit',seq:1,payload:{subagent_id:'task-1'}}
  const receipt={admission_id:'admit',ref:{session_id:'runtime'},authority_epoch:4,execution_generation:2,status:'started'}
  it('requires matching receipt, scope and fresh event; does not animate replay or duplicate',()=>{
    const seen=new Map()
    expect(verifiedAdmissionPulse({...start,replayed:true} as never,receipt,scope,seen)).toBeNull()
    expect(verifiedAdmissionPulse(start as never,{...receipt,authority_epoch:3},scope,seen)).toBeNull()
    expect(verifiedAdmissionPulse({...start,profile:'other'} as never,receipt,scope,seen)).toBeNull()
    expect(verifiedAdmissionPulse(start as never,receipt,scope,seen)?.direction).toBe('out')
    expect(verifiedAdmissionPulse(start as never,receipt,scope,seen)).toBeNull()
  })
  it('only returns on completed or error after matching fresh start',()=>{
    const seen=new Map()
    const completed={...start,type:'subagent.complete',seq:2,payload:{subagent_id:'task-1',status:'completed'}}
    expect(verifiedAdmissionPulse(completed as never,receipt,scope,seen)).toBeNull()
    expect(verifiedAdmissionPulse(start as never,receipt,scope,seen)?.direction).toBe('out')
    expect(verifiedAdmissionPulse(completed as never,receipt,scope,seen)?.direction).toBe('back')
    expect(verifiedAdmissionPulse({...completed,seq:3} as never,receipt,scope,seen)).toBeNull()
  })
})

describe('verified todo progress',()=>{
 it('counts completed only and excludes cancelled; missing or malformed yields unknown',()=>{
   expect(projectTodoProgress([{id:'a',content:'A',status:'completed'},{id:'b',content:'B',status:'pending'},{id:'c',content:'C',status:'cancelled'}])).toEqual({done:1,total:2,percent:50})
   expect(projectTodoProgress([{id:'a',content:'A',status:'unknown'}])).toBeNull()
   expect(projectTodoProgress([])).toBeNull()
 })
})
