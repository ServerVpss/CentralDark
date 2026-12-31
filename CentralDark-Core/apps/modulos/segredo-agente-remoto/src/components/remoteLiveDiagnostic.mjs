// Presentation only: decode actual, sanitized native events. Do not synthesize readiness.
const stageNames = {
  startup: "Segredo Agente Remoto", managed_motor: "CentralDark Desktop Commander", native_runtime: "Tauri / Rust",
  exact_call: "Executor Casa", exact_call_preflight: "Executor Casa", remote_executor: "Executor Casa", window_listener: "Janela nativa", window_status: "Janela nativa", window_maximize: "Janela nativa",
  vault: "Cofre DPAPI", vault_ipc: "Cofre DPAPI", session_restore: "Sessão CentralDark",
  supabase_auth: "Supabase Auth", device_vault: "Cofre do dispositivo", pairing: "Pareamento Commander",
  pairing_start: "Pareamento Commander", pairing_approval: "Pareamento Commander", pairing_ipc: "Pareamento Commander",
  mcp_pair_start: "Commander API", mcp_pair_status: "Commander API", mcp_pair_approve: "Commander API",
  mcp_heartbeat: "Commander API", mcp_heartbeat_auth: "Commander API", mcp_token_refresh: "Commander API",
  mcp_public: "Commander API", remote_network_ipc: "Commander API",
  realtime: "Supabase Realtime", status_monitor: "Monitor de saúde", status_refresh: "Monitor de saúde",
};
const steps = {
  NATIVE_BOOT: ["Segredo Agente Remoto", "Runtime nativo Tauri / Rust iniciado"],
  CONTROL_WINDOW_REQUESTED: ["Interface nativa", "Preparando janela de controle"],
  CONTROL_WINDOW_READY: ["Interface nativa", "Janela de controle pronta"],
  OVERLAYS_REQUESTED: ["Halo nativo", "Inicializando sobreposições dos monitores"],
  OVERLAYS_READY: ["Halo nativo", "Sobreposições prontas"],
  TRAY_REQUESTED: ["Bandeja do Windows", "Inicializando ícone e controles"],
  TRAY_READY: ["Bandeja do Windows", "Ícone e controles prontos"],
  TIMEOUT_WORKER_STARTED: ["Supervisor nativo", "Monitor de tempo iniciado"],
  STATE_WATCHER_READY: ["Monitor de estado", "Observador local ativo"],
  MOTOR_NOT_LINKED: ["CentralDark Desktop Commander", "Motor ainda não vinculado"],
  MOTOR_STARTING: ["CentralDark Desktop Commander", "Iniciando motor local"],
  MOTOR_VERIFY_TOTAL_FILES: ["CentralDark Desktop Commander", "Verificando integridade do pacote"],
  MOTOR_FILES_VERIFIED: ["CentralDark Desktop Commander", "Arquivos verificados"],
  MOTOR_VERIFY_ELAPSED_MS: ["CentralDark Desktop Commander", "Tempo de verificação do pacote"],
  MOTOR_INTEGRITY_VERIFIED: ["CentralDark Desktop Commander", "Integridade do pacote confirmada"],
  MOTOR_PATH_VERBATIM_STRIPPED: ["CentralDark Desktop Commander", "Preparando caminho do executável"],
  MOTOR_CHILD_STARTED_PID: ["CentralDark Desktop Commander", "Processo nativo iniciado"],
  MCP_INITIALIZE_REQUESTED: ["Protocolo MCP local", "Solicitando handshake initialize"],
  MCP_INITIALIZE_VERIFIED: ["Protocolo MCP local", "Handshake initialize confirmado"],
  MCP_TOOLS_LIST_REQUESTED: ["Protocolo MCP local", "Consultando catálogo de ferramentas (tools/list)"],
  MCP_TOOLS_LIST_VERIFIED: ["Protocolo MCP local", "Catálogo verificado"],
  MOTOR_LOCAL_READY: ["CentralDark Desktop Commander", "Motor local conectado e verificado"],
  MOTOR_STOP_REQUESTED: ["CentralDark Desktop Commander", "Encerramento solicitado"],
  MOTOR_OWNED_STOP: ["CentralDark Desktop Commander", "Motor encerrado"],
  MOTOR_HANDSHAKE_FAILED: ["Protocolo MCP local", "Falha no handshake do motor"],
  MOTOR_HANDSHAKE_CHILD_EXIT: ["CentralDark Desktop Commander", "Processo encerrou durante o handshake"],
  MOTOR_CHILD_UNEXPECTED_EXIT: ["CentralDark Desktop Commander", "Processo encerrou inesperadamente"],
  SESSION_DPAPI_LOADED: ["Cofre DPAPI", "Sessão autenticada recuperada"],
  SESSION_DPAPI_SAVED: ["Cofre DPAPI", "Sessão protegida atualizada"],
  DEVICE_AUTH_DPAPI_LOADED: ["Cofre do dispositivo", "Credencial de vínculo recuperada"],
  DEVICE_AUTH_DPAPI_SAVED: ["Cofre do dispositivo", "Credencial de vínculo protegida"],
  CHALLENGE_CREATED: ["Pareamento Commander", "Desafio oficial criado"],
  OWNER_CONSENT_WAIT: ["Pareamento Commander", "Aguardando confirmação do proprietário"],
  WAITING_OWNER_CONSENT: ["Pareamento Commander", "Aguardando confirmação do proprietário"],
  OWNER_APPROVAL_REQUESTED: ["Pareamento Commander", "Confirmação do proprietário solicitada"],
  DEVICE_HEARTBEAT_VERIFIED: ["Pareamento Commander", "Vínculo e presença confirmados pela API"],
  DEVICE_REPAIR_REQUIRED: ["Pareamento Commander", "É necessário renovar o vínculo"],
  REPAIR_CONFIRMED_BY_MCP: ["Pareamento Commander", "Renovação solicitada ao servidor"],
  TOKEN_REFRESH_REQUIRED: ["Commander API", "Credencial expirada; renovação necessária"],
  HEALTH_VERIFIED: ["Commander API", "Conexão HTTPS confirmada"],
  HEALTH_NOT_READY: ["Commander API", "Conexão HTTPS ainda não comprovada"],
  CONNECTING: ["Supabase Realtime", "Conectando notificações e presença"],
  SUBSCRIBED: ["Supabase Realtime", "Canal de notificações inscrito"],
  STATUS_STALE: ["Monitor de saúde", "Atualização de estado pendente"],
  QUEUE_RECEIPT_PENDING: ["Executor Casa", "Aguardando confirmação da fila"],
  EXACT_CALL_PREFLIGHT_VERIFIED: ["Executor Casa", "Validação da chamada confirmada"],
  EXACT_CLAIM_VERIFIED: ["Executor Casa", "Chamada autorizada e reservada"],
  EXACT_EXECUTION_STARTED: ["Executor Casa", "Executando chamada"],
  EXACT_EXECUTION_MS: ["Executor Casa", "Execução local concluída"],
  EXACT_EXECUTION_FAILED_MS: ["Executor Casa", "Execução local falhou"],
  EXACT_TERMINAL_ACKNOWLEDGED: ["Commander API", "Recibo de execução confirmado"],
  REMOTE_TERMINAL_RECEIPT_UNCERTAIN: ["Commander API", "Recibo não confirmado"],
  TERMINAL_RECEIPT_ACCEPTED: ["Executor Casa", "Recibo de leitura confirmado pela API"],
  TERMINAL_FAILURE_ACCEPTED: ["Executor Casa", "Falha de execução confirmada pela API"],
  ACTION_FAILURE_UNCLASSIFIED: [null, "Ação retornou erro; ver diagnóstico original"],
};
const stageDetails = {
  window_listener: {COMPLETED: "Escuta de eventos da janela pronta"},
  window_status: {COMPLETED: "Estado da janela consultado"},
  window_maximize: {REQUESTED: "Ajustando janela", COMPLETED: "Janela ajustada"},
  vault_ipc: {COMPLETED: "Consulta do cofre concluída"},
  session_restore: {REQUESTED: "Restaurando sessão", COMPLETED: "Sessão restaurada"},
  pairing_ipc: {COMPLETED: "Consulta de vínculo concluída"},
  remote_network_ipc: {COMPLETED: "Consulta de conexão concluída"},
  status_monitor: {COMPLETED: "Verificação de estado concluída"},
  pairing_start: {REQUESTED: "Solicitando vínculo ao Commander"},
  mcp_pair_start: {HTTP_2XX: "Servidor aceitou a criação do desafio"},
  mcp_pair_status: {HTTP_2XX: "Servidor confirmou consulta do vínculo"},
  mcp_pair_approve: {HTTP_2XX: "Servidor aceitou a confirmação do vínculo"},
  mcp_heartbeat: {HTTP_2XX: "Heartbeat confirmado", HTTP_401: "Credencial recusada (HTTP 401)"},
  mcp_token_refresh: {HTTP_2XX: "Credencial do dispositivo renovada", HTTP_401: "Renovação recusada (HTTP 401)"},
};
const states = { start: "INICIANDO", ok: "OK", pending: "AGUARDANDO", error: "FALHA", missing: "PENDENTE" };
const number = value => Number(value).toLocaleString("pt-BR");
function matchDiagnostic(message) {
  if (typeof message !== "string") return null;
  const match = message.match(/\bAGENT_DIAG\s+stage=([a-z0-9_]+)\s+state=([a-z]+)(?:\s+code=([A-Z0-9_]+))?(?:\s+operation=([a-z0-9_]+))?/i);
  if (!match) return null;
  const countMatch = message.match(/\bcount=(\d+)\b/);
  return { stage: match[1], state: match[2], code: match[3], operation: match[4], count: countMatch ? Number(countMatch[1]) : null };
}
export function liveMotorTotal(events) {
  for (let index=events.length-1; index>=0; index--) {
    const event=matchDiagnostic(events[index]?.message);
    if (event?.code==="MOTOR_VERIFY_TOTAL_FILES" && event.count>0) return event.count;
  }
  return null;
}
export function presentLiveDiagnostic(message,total) {
  const event=matchDiagnostic(message);
  if (!event) return null;
  const { stage,state,code,operation,count }=event;
  const entry=steps[code];
  const component=entry?.[0] || stageNames[stage] || stage.replaceAll("_"," ");
  let detail=stageDetails[stage]?.[code] || entry?.[1] || (operation==="refresh" ? "Renovação da sessão" : null) || (code==="HTTP_2XX" ? "Resposta HTTPS confirmada" : code) || "Etapa do componente";
  if (code==="MOTOR_VERIFY_TOTAL_FILES" && count!==null) detail += " · " + number(count) + " arquivos";
  else if (code==="MOTOR_FILES_VERIFIED" && count!==null) detail += " · " + number(count) + (Number.isSafeInteger(total)&&total>=count ? "/" + number(total) + " (" + Math.floor(count/total*100) + "%)" : "");
  else if (code==="MOTOR_INTEGRITY_VERIFIED" && count!==null) detail += " · " + number(count) + " arquivos";
  else if (["MOTOR_VERIFY_ELAPSED_MS", "EXACT_EXECUTION_MS", "EXACT_EXECUTION_FAILED_MS"].includes(code) && count!==null) detail += " · " + number(count) + " ms";
  else if (code==="MOTOR_CHILD_STARTED_PID" && count!==null) detail += " · PID " + count;
  else if (code==="MCP_TOOLS_LIST_VERIFIED" && count!==null) detail += " · " + number(count) + " ferramentas";
  else if (code==="OVERLAYS_READY" && count!==null) detail += " · " + number(count) + " monitores";
  else if (count!==null) detail += " · " + number(count);
  return { component, status: code==="MOTOR_FILES_VERIFIED" && state==="pending" ? "VERIFICANDO" : states[state] || state.toUpperCase(), detail, code };
}
