/* #OBSERVACOES#
 * @owner: hermes-transcript-tools
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T11:26:09.615Z
 * @escopo: Atividade e detalhes públicos das ferramentas
 * @implementado: Erro ou interrupção explícitos não viram indisponibilidade. Projeção de tool nativa subdividida sem duplicar evento/recibo.
 * @pendente: CI oficial do candidato final.
 * @estado: CC35→19, 7/7 testes.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
/** Read-only projection of the native transcript. Host/owner validation stays at the caller. */
import { buildToolView } from '@/components/assistant-ui/tool/fallback-model'
import type { ToolPart } from '@/components/assistant-ui/tool/fallback-model/types'
import { summarizeToolRun } from '@/components/assistant-ui/tool/run-summary'
import { hasCredentialShape, redactBrowserLogText } from '@/lib/browser-client-log-redaction'
import { toChatMessages } from '@/lib/chat-messages/hydration'
import { recordOf, TOOL_LABELS_ARG, toolLabels } from '@/lib/connector-tools'
import { effectiveToolCall } from '@/lib/tool-media-renderers'
import type { SessionMessage } from '@/types/hermes'

import { projectPublicToolDetails } from './native-public-tool-details'

export type TranscriptActivityRow = {
  role: string
  row_kind?: string
  display_kind?: string | null
  content?: unknown
  text?: string | null
  [key: string]: unknown
}

const safeInspection = /^df(?:[ \t]+-[hHPk]+)*(?:[ \t]+\/[a-zA-Z0-9._/-]*)?$/u

/** Reuse the host's credential scrubber. Arbitrary command output can carry an
 * unlabelled secret, so this secondary surface presents only a bounded disk
 * inspection preview. Other payloads remain in their owning native chat. */
function safeText(value: string | undefined): string | undefined {
  if (!value || hasCredentialShape(value)) {return undefined}
  return redactBrowserLogText(value).slice(0, 16_384)
}

type NativeProjectionPart = ToolPart & { storedResultToolName?: string }
function exactToolName(value: unknown): string | undefined {
  return typeof value === 'string' && /^[a-zA-Z][a-zA-Z0-9_.:-]{0,127}$/.test(value) &&
    value !== 'tool' && value !== 'tool_call' && !hasCredentialShape(value) ? value : undefined
}

function projectedNativeStatus(part:NativeProjectionPart,live:boolean,status:ReturnType<typeof buildToolView>['status']) {
  return part.result === undefined && !live
    ? part.isError ? (status === 'running' ? 'error' as const : status)
      : part.interrupted ? 'notice' as const : 'unavailable' as const
    : status
}

function isPublicInspection(direct:boolean,name:string|undefined,command:string|undefined){
  return direct && name === 'terminal' && Boolean(command && safeInspection.test(command) && !hasCredentialShape(command))
}

function inspectionDetails(inspect:boolean,command:string|undefined,view:ReturnType<typeof buildToolView>) {
  return {
    command: inspect ? safeText(command) : undefined,
    stdout: inspect ? safeText(view.stdout) : undefined,
    stderr: inspect ? safeText(view.stderr) : undefined,
    output: inspect && !view.stdout && !view.stderr ? safeText(view.detail) : undefined,
    exitCode: inspect ? view.terminalExitCode : undefined
  }
}

function projectOneNativeTool(part: NativeProjectionPart, live: boolean, name: string | undefined, sourceCallId: string | undefined, id: string | undefined, direct = false, detailArgs?:unknown) {
  // The native renderer computes status, duration and icon from the real result.
  // For a bridge, keep arguments out of this secondary projection entirely.
  const nativePart = { ...part, toolName: name ?? 'tool_call', ...(direct ? {} : { args: undefined }) }
  const view = buildToolView(nativePart, '')
  const command = direct ? view.terminalCommand?.trim() : undefined
  const inspect = isPublicInspection(direct,name,command)
  const publicDetails=projectPublicToolDetails(name,detailArgs,part.result)
  const status = projectedNativeStatus(part,live,view.status)
  const summary = summarizeToolRun([inspect ? nativePart : {
    toolName: name ?? 'tool_call', ...(part.result !== undefined ? { result: {} } : {}),
    ...(view.status === 'error' || part.isError ? { isError: true } : {})
  }], live)
  return {
    id, ...(sourceCallId ? { sourceCallId } : {}), ...(publicDetails ? {publicDetails} : {}),
    name: name ?? 'tool_call',
    status,
    title: inspect ? safeText(view.title) || name || 'terminal' : name ?? 'Ferramenta nao identificada',
    ...(name && view.icon ? { icon: view.icon } : {}),
    summary: safeText(summary),
    duration: view.durationLabel,
    ...inspectionDetails(inspect,command,view),
    detailsInNativeChat: !inspect || Boolean(part.resultTruncated)
  }
}

/** Reuse native bridge labels and exact result positions, never infer names from prose,
 * preview, command, output or arbitrary metadata. One child per actual native label.
 * Keep the source call ID for reconciliation with generic live events. */
export function projectNativeToolActivities(part: NativeProjectionPart, live = false) {
  const sourceCallId = part.toolCallId
  if (part.toolName !== 'tool_call') {
    return [projectOneNativeTool(part, live, exactToolName(part.toolName), sourceCallId, sourceCallId, true,part.args)]
  }
  const args = recordOf(part.args)
  const raw = args[TOOL_LABELS_ARG]
  const labels = Array.isArray(raw) ? raw.map(label => toolLabels({ [TOOL_LABELS_ARG]: [label] })[0]) : []
  if (labels.length > 1) {
    const result = recordOf(part.result)
    const results = Array.isArray(result.results) ? result.results : []
    const calls=Array.isArray(args.calls) ? args.calls : []
    const wholeFailed = Boolean(part.isError || result.error || result.ok === false || result.success === false ||
      (typeof result.status === 'string' && /^(error|failed|failure|fatal|exception)$/i.test(result.status.trim())))
    return labels.map((label,index) => {
      // Do not shift result positions when a label is malformed. A missing result
      // is not a completed green child. Whole-batch failure may apply to all.
      const received = index < results.length && results[index] !== undefined
      const childResult = received ? results[index] : wholeFailed ? { error: 'Tool batch failed' } : undefined
      const child: NativeProjectionPart = {
        ...part, args: undefined, result: childResult,
        isError: Boolean(part.isError || (received ? recordOf(childResult).error : wholeFailed)),
        // Parent duration is not an individual child's duration.
        toolResultMetadata: undefined
      }
      const call=recordOf(calls[index])
      const name=exactToolName(label?.name)
      const detailArgs=name && call.name===name ? call.arguments : undefined
      return projectOneNativeTool(child, live && part.result === undefined, name, sourceCallId,
        sourceCallId ? `${sourceCallId}:${index}` : undefined,false,detailArgs)
    })
  }
  const exact = exactToolName(labels[0]?.name) ?? exactToolName(part.storedResultToolName) ??
    exactToolName(effectiveToolCall(part).toolName)
  const inner=effectiveToolCall(part)
  const detailArgs=exact && inner.toolName===exact ? inner.args : undefined
  // ConnectorExecution renders an indexed result for hosted batches, including
  // a one-entry batch. Keep that native result rather than the generic envelope.
  const wrapperResult=recordOf(part.result)
  const singleResult=labels.length===1 && Array.isArray(wrapperResult.results) && wrapperResult.results.length>0 ? wrapperResult.results[0] : part.result
  const single={...part,result:singleResult,isError:Boolean(part.isError || recordOf(singleResult).error)}
  return [projectOneNativeTool(single, live && part.result===undefined, exact, sourceCallId, sourceCallId,false,detailArgs)]
}

/** Single-call compatibility for consumers that have not expanded batch labels.
 * A multi-row caller must use projectNativeToolActivities. */
export function projectNativeToolActivity(part: NativeProjectionPart, live = false) {
  const projected = projectNativeToolActivities(part, live)
  return projected.length === 1 ? projected[0] : projectOneNativeTool(part, live, undefined, part.toolCallId, part.toolCallId)
}
/** No socket, no new requests, no event listeners, no private reasoning text.
 * The native hydration owner pairs calls/results and deduplicates transcript
 * records before this projection; callers must supply only the bound session. */
export type TranscriptActivityPart = { id: string; type: 'text'; text: string } | { id: string; type: 'reasoning' } | (Omit<ReturnType<typeof projectNativeToolActivity>, 'id'> & { id: string; type: 'tool' })

export function projectTranscriptActivity(rows: readonly TranscriptActivityRow[]) {
  const bounded = rows.filter(row => (!row.row_kind || row.row_kind === 'message') && row.display_kind !== 'hidden')
    .map(row => ({ ...row, content: row.content ?? row.text ?? '' })) as SessionMessage[]
  return toChatMessages(bounded).filter(message => message.role === 'user' || message.role === 'assistant')
    .map(message => ({
      id: message.id,
      role: message.role,
      submissionId: message.submissionId, submissionIds: message.submissionIds, rowId: message.rowId, voiceAside: message.voiceAside === true,
      // Preserve the native hydration's attachment refs, not text-derived
      // guesses. Credential-shaped refs are withheld instead of opening them.
      attachmentRefs: (message.attachmentRefs ?? []).filter(ref => /^@(file|image):[^\r\n]+$/i.test(ref) && !hasCredentialShape(ref)),
      withheldAttachmentCount: (message.attachmentRefs ?? []).filter(ref => !/^@(file|image):[^\r\n]+$/i.test(ref) || hasCredentialShape(ref)).length,
      parts: message.parts.flatMap<TranscriptActivityPart>((part, index) => {
        const id = `${message.id}:${index}`
        if (part.type === 'text' && typeof part.text === 'string' && part.text.trim()) {
          return [{ id, type: 'text' as const, text: part.text }]
        }
        if (part.type === 'reasoning' && typeof part.text === 'string' && part.text.trim()) {
          return [{ id, type: 'reasoning' as const }]
        }
        if (part.type === 'tool-call') {
          return projectNativeToolActivities(part).map((tool,offset) => ({ ...tool, id: tool.id || id+':'+offset, type: 'tool' as const }))
        }
        return []
      })
    }))
}
