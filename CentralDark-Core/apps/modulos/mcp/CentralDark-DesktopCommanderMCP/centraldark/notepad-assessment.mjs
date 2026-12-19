// Candidato de bancada: decide elegibilidade; nao executa nem autoriza fechamento.
// Entradas devem vir do adaptador LOCAL confiavel, nunca de argumentos MCP.
// #OBSERVACOES# @owner: cliente manual | @doc_ref: centraldark/README.md
// @last_updated: 2026-12-18T22:20:47Z | @implementado: avaliacao fail-closed recebida da bancada.
// @pendente: adaptador Win32 e prova fisica | @next_cursor: integrar fontes locais verificadas.
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const hwnd = /^[1-9][0-9]*$/;
const text = x => typeof x === 'string' && x.length > 0;
const validTime = x => Number.isSafeInteger(x) && x > 0;
const validPid = x => Number.isSafeInteger(x) && x > 0;
const sameText = (a,b) => text(a) && text(b) && a.toLowerCase() === b.toLowerCase();
const validIdentity = x => x && validPid(x.pid) && validTime(x.createdAt) && text(x.sessionId) && text(x.imagePath);
const validWindow = x => validIdentity(x) && typeof x.hwnd === 'string' && hwnd.test(x.hwnd) && text(x.windowGenerationId) && validTime(x.windowCreatedAt) && x.windowCreatedAt >= x.createdAt;
const sameProcess = (a,b) => validIdentity(a) && validIdentity(b) && a.pid === b.pid && a.createdAt === b.createdAt && a.sessionId === b.sessionId && sameText(a.imagePath,b.imagePath);
const sameWindow = (a,b) => validWindow(a) && validWindow(b) && a.hwnd === b.hwnd && a.windowGenerationId === b.windowGenerationId && a.windowCreatedAt === b.windowCreatedAt && sameProcess(a,b);
const snapshotOK = x => x?.complete === true && validTime(x.capturedAt) && text(x.sessionId) && Array.isArray(x.windows) && Array.isArray(x.processes) && x.windows.every(w => validWindow(w) && w.sessionId === x.sessionId && w.windowCreatedAt <= x.capturedAt) && x.processes.every(p => validIdentity(p) && p.sessionId === x.sessionId && p.createdAt <= x.capturedAt) && new Set(x.windows.map(w=>w.hwnd)).size === x.windows.length && new Set(x.processes.map(p=>p.pid)).size === x.processes.length && x.windows.every(w => x.processes.some(p=>sameProcess(p,w)));
const blocked = reason => ({ eligible: false, status: reason, action: 'NONE' });

// Prova causal exige lancamento direto comprovado e uma nova janela independente.
// Um PID de shell, titulo ou apenas diferenca de snapshots nao satisfaz o contrato.
export function assessNotepadCompensation({callId, before, launch, after, current, expectedImage, now, maxSnapshotAgeMs = 1000} = {}) {
  if (typeof callId !== 'string' || !uuid.test(callId)) return blocked('INVALID_CALL_ID');
  if (!snapshotOK(before) || !snapshotOK(after) || !snapshotOK(current)) return blocked('INCOMPLETE_SNAPSHOT');
  if (!validTime(now) || !Number.isSafeInteger(maxSnapshotAgeMs) || maxSnapshotAgeMs < 0 || maxSnapshotAgeMs > 5000 || now < current.capturedAt || now - current.capturedAt > maxSnapshotAgeMs) return blocked('STALE_OBSERVATION');
  if (!launch || launch.callId !== callId || launch.attribution !== 'DIRECT_PROCESS_HANDLE' || launch.executableVerified !== true || launch.ownerVerified !== true || !validIdentity(launch)) return blocked('UNPROVEN_LAUNCH');
  if (!text(expectedImage) || !sameText(launch.imagePath,expectedImage)) return blocked('WRONG_EXECUTABLE');
  if (![before,after,current].every(s => s.sessionId === launch.sessionId)) return blocked('SESSION_CHANGED');
  if (!(before.capturedAt < launch.createdAt && launch.createdAt <= after.capturedAt && after.capturedAt <= current.capturedAt)) return blocked('INVALID_EVENT_ORDER');
  if (before.processes.some(p=>p.pid === launch.pid) || before.windows.some(w=>w.pid === launch.pid)) return blocked('PREEXISTING_PROCESS_OR_PID_REUSE');
  if (!after.processes.some(p=>sameProcess(p,launch))) return blocked('LAUNCH_NOT_OBSERVED');
  const candidates = after.windows.filter(w=>sameProcess(w,launch));
  if (candidates.length !== 1) return blocked('WINDOW_AMBIGUOUS_OR_MISSING');
  const target = candidates[0];
  if (target.windowCreatedAt < launch.createdAt || target.windowGenerationVerified !== true) return blocked('WINDOW_GENERATION_UNPROVEN');
  if (before.windows.some(w=>w.hwnd === target.hwnd)) return blocked('PREEXISTING_WINDOW_OR_HWND_REUSE');
  const liveProcess = current.processes.find(p=>p.pid === launch.pid);
  const liveWindow = current.windows.find(w=>w.hwnd === target.hwnd);
  if (liveProcess && !sameProcess(liveProcess,launch)) return blocked('PROCESS_IDENTITY_CHANGED');
  if (liveWindow && !sameWindow(liveWindow,target)) return blocked('WINDOW_IDENTITY_CHANGED');
  if (!liveWindow && !liveProcess) return blocked('TARGET_ABSENT_NO_NEW_ACTION');
  if (!liveProcess || !liveWindow) return blocked('INDETERMINATE_TARGET');
  if (current.windows.filter(w=>sameProcess(w,launch)).length !== 1) return blocked('ADDITIONAL_WINDOW_OBSERVED');
  if (!before.windows.every(w=>after.windows.some(a=>sameWindow(w,a)) && current.windows.some(c=>sameWindow(w,c)))) return blocked('PREVIOUS_WINDOW_CHANGED');
  if (liveWindow.windowGenerationVerified !== true) return blocked('WINDOW_GENERATION_UNPROVEN');
  if (liveWindow.pristineTestWindowVerified !== true || liveWindow.noOtherDocumentsVerified !== true || liveWindow.noModalDialogVerified !== true) return blocked('DOCUMENT_STATE_UNPROVEN');
  return { eligible:true, status:'CANDIDATE_ONLY', action:'NONE', callId, target:{hwnd:target.hwnd,windowGenerationId:target.windowGenerationId,windowCreatedAt:target.windowCreatedAt,pid:target.pid,createdAt:target.createdAt,sessionId:target.sessionId,imagePath:target.imagePath} };
}
