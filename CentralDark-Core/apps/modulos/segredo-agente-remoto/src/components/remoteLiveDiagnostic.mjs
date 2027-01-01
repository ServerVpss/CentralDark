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
  CHANNEL_ERROR: ["Supabase Realtime", "Conexão interrompida; aguardando recuperação"],
  TIMED_OUT: ["Supabase Realtime", "Tempo de conexão esgotado; aguardando recuperação"],
  CLOSED: ["Supabase Realtime", "Canal desconectado"],
  STATUS_STALE: ["Monitor de saúde", "Atualização de estado pendente"],
  QUEUE_RECEIPT_PENDING: ["Executor Casa", "Aguardando confirmação da fila"],
  EXACT_CALL_PREFLIGHT_VERIFIED: ["Executor Casa", "Validação da chamada confirmada"],
  EXACT_CALL_RECEIVED: ["Executor Casa", "Chamada recebida e validada"],
  EXACT_PERSISTENT_SIGNAL_CONSENT_VERIFIED: ["Executor Casa", "Sinal autorizado pelo vínculo permanente confirmado"],
  EXACT_CALL_DENIED: ["Executor Casa", "Chamada recusada sem execução"],
  EXACT_CALL_INTERRUPTED: ["Executor Casa", "Chamada interrompida; resultado não confirmado"],
  EXACT_CLAIM_VERIFIED: ["Executor Casa", "Chamada autorizada e reservada"],
  EXACT_EXECUTION_STARTED: ["Executor Casa", "Executando chamada"],
  EXACT_EXECUTION_MS: ["Executor Casa", "Execução local concluída"],
  EXACT_EXECUTION_FAILED_MS: ["Executor Casa", "Execução local falhou"],
  EXACT_TERMINAL_ACKNOWLEDGED: ["Commander API", "Recibo de execução confirmado"],
  EXACT_TERMINAL_FAILURE_ACKNOWLEDGED: ["Commander API", "Falha devolvida e confirmada"],
  EXACT_VISUAL_EFFECT_UNVERIFIABLE: ["Executor Casa", "Resultado entregue; efeito visual ainda não comprovado"],
  VISUAL_HALO_CLEANUP_UNCERTAIN: ["Halo nativo", "Retirada do sinal ainda não confirmada"],
  REMOTE_TERMINAL_RECEIPT_UNCERTAIN: ["Commander API", "Recibo não confirmado"],
  TERMINAL_RECEIPT_ACCEPTED: ["Executor Casa", "Recibo de leitura confirmado pela API"],
  TERMINAL_FAILURE_ACCEPTED: ["Executor Casa", "Falha de execução confirmada pela API"],
  ACTION_FAILURE_UNCLASSIFIED: [null, "Ação retornou erro; ver diagnóstico original"],
};
const stageDetails = {
  realtime_broadcast: {EVENT_RECEIVED: "Notificação de nova chamada recebida; consultando fila autorizada"},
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
const detailLabels={timeout_ms:"Limite de espera (ms)",verbose_timing:"Medição detalhada",pid:"PID",offset:"Posição inicial",length:"Limite de leitura",wait_for_prompt:"Aguardar prompt",isUrl:"Consulta de URL",depth:"Profundidade",mode:"Modo",expected_replacements:"Substituições esperadas",maxResults:"Limite de resultados",contextLines:"Linhas de contexto",ignoreCase:"Ignorar maiúsculas",includeHidden:"Incluir ocultos",earlyTermination:"Encerrar busca cedo",literalSearch:"Busca literal",searchType:"Tipo de busca",key:"Configuração",display_id:"Monitor",state:"Estado",x:"Posição X",y:"Posição Y",element_index:"Controle identificado",action:"Ação",file_count:"Quantidade de arquivos",content_bytes:"Tamanho do conteúdo (bytes)",success:"Retorno local",content_items:"Itens retornados",waitLimitMs:"Limite de espera (ms)",shownLines:"Linhas exibidas",totalLines:"Total de linhas",exitCode:"Código de saída",waitCapped:"Espera limitada",truncated:"Saída limitada",status:"Estado do processo",fileReadLineLimit:"Limite de leitura",fileWriteLineLimit:"Limite de escrita",verified:"Efeito comprovado"};
const detailEnums={rewrite:"Substituir",append:"Acrescentar",files:"Arquivos",content:"Conteúdo",fileReadLineLimit:"Limite de leitura",fileWriteLineLimit:"Limite de escrita",working:"Em atividade",idle:"Inativo",click:"Clicar",set_value:"Alterar valor",value_set:"Valor alterado",unverifiable:"Não comprovado",waiting_for_input:"Aguardando entrada",finished:"Encerrado",timeout:"Tempo limite",running:"Em execução"};
export function presentLiveDetails(details){
  if(!details||typeof details!=="object"||Array.isArray(details))return [];
  const rows=[];
  if(["ChatGPT (cliente autenticado)","Cliente autenticado"].includes(details.requester))rows.push({label:"Solicitante",value:details.requester});
  if(details.device==="Este dispositivo autorizado")rows.push({label:"Dispositivo",value:details.device});
  for(const [section,title] of [["parameters","Entrada"],["result","Retorno"]]){
    const fields=details[section];if(!fields||typeof fields!=="object"||Array.isArray(fields))continue;
    for(const [key,value] of Object.entries(fields)){
      if(!Object.hasOwn(detailLabels,key))continue;
      let formatted=null;
      if(typeof value==="boolean")formatted=value?"Sim":"Não";
      else if(Number.isSafeInteger(value)&&Math.abs(value)<=4294967295)formatted=number(value);
      else if(typeof value==="string"&&Object.hasOwn(detailEnums,value))formatted=detailEnums[value];
      if(formatted!==null)rows.push({label:`${title} · ${detailLabels[key]}`,value:formatted});
    }
  }
  return rows.slice(0,24);
}
const eventIcons={EXACT_CALL_RECEIVED:"🔧",EXACT_CLAIM_VERIFIED:"🔑",EXACT_PERSISTENT_SIGNAL_CONSENT_VERIFIED:"🔑",EXACT_EXECUTION_STARTED:"▶️",EXACT_EXECUTION_MS:"📥",EXACT_EXECUTION_FAILED_MS:"❌",EXACT_TERMINAL_ACKNOWLEDGED:"📋",EXACT_TERMINAL_FAILURE_ACKNOWLEDGED:"❌",EXACT_VISUAL_EFFECT_UNVERIFIABLE:"⚠️",EXACT_CALL_DENIED:"🚫",REMOTE_TERMINAL_RECEIPT_UNCERTAIN:"⚠️",CONNECTING:"🔄",SUBSCRIBED:"🟢",CHANNEL_ERROR:"❌",TIMED_OUT:"⚠️",CLOSED:"🔴",DEVICE_HEARTBEAT_VERIFIED:"🔗"};
function matchDiagnostic(message) {
  if (typeof message !== "string") return null;
  const match = message.match(/^(?:\[TAURI\]\s+)?AGENT_DIAG\s+stage=([a-z0-9_]{1,64})\s+state=([a-z]{1,16})(?:\s+code=([A-Z0-9_]{1,80}))?(?:\s+operation=([a-z0-9_]{1,64}))?(?:\s+call=\d{1,20})?(?:\s+count=\d{1,20})?$/i);
  if (!match) return null;
  const countMatch = message.match(/\bcount=(\d+)\b/);
  const callMatch = message.match(/\bcall=(\d+)\b/);
  return { stage: match[1], state: match[2], code: match[3], operation: match[4], count: countMatch ? Number(countMatch[1]) : null, call: callMatch ? Number(callMatch[1]) : null };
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
  const { stage,state,code,operation,count,call }=event;
  const entry=steps[code];
  const component=entry?.[0] || stageNames[stage] || stage.replaceAll("_"," ");
  let detail=stageDetails[stage]?.[code] || entry?.[1] || (operation==="refresh" ? "Renovação da sessão" : null) || (code==="HTTP_2XX" ? "Resposta HTTPS confirmada" : code) || "Etapa do componente";
  if (stage==="exact_call" && Number.isSafeInteger(call) && call>0 && operation) {
    if (code==="EXACT_EXECUTION_MS" && operation==="start_process") detail="Inicialização do processo concluída; o processo pode continuar ativo";
    if (code==="EXACT_EXECUTION_MS" && operation==="read_process_output") detail="Leitura da saída concluída; a sessão pode continuar ativa";
    detail=`#${call} · ${operation} · ${detail}`;
  }
  if (code==="MOTOR_VERIFY_TOTAL_FILES" && count!==null) detail += " · " + number(count) + " arquivos";
  else if (code==="MOTOR_FILES_VERIFIED" && count!==null) detail += " · " + number(count) + (Number.isSafeInteger(total)&&total>=count ? "/" + number(total) + " (" + Math.floor(count/total*100) + "%)" : "");
  else if (code==="MOTOR_INTEGRITY_VERIFIED" && count!==null) detail += " · " + number(count) + " arquivos";
  else if (["MOTOR_VERIFY_ELAPSED_MS", "EXACT_EXECUTION_MS", "EXACT_EXECUTION_FAILED_MS", "EXACT_TERMINAL_ACKNOWLEDGED", "EXACT_TERMINAL_FAILURE_ACKNOWLEDGED", "REMOTE_TERMINAL_RECEIPT_UNCERTAIN"].includes(code) && count!==null) detail += " · " + number(count) + " ms";
  else if (code==="MOTOR_CHILD_STARTED_PID" && count!==null) detail += " · PID " + count;
  else if (code==="MCP_TOOLS_LIST_VERIFIED" && count!==null) detail += " · " + number(count) + " ferramentas";
  else if (code==="OVERLAYS_READY" && count!==null) detail += " · " + number(count) + " monitores";
  else if (count!==null) detail += " · " + number(count);
  return { component, status: code==="EXACT_CALL_DENIED" ? "NEGADA" : code==="EXACT_VISUAL_EFFECT_UNVERIFIABLE" ? "NÃO COMPROVADO" : code==="MOTOR_FILES_VERIFIED" && state==="pending" ? "VERIFICANDO" : states[state] || state.toUpperCase(), detail, code, icon:eventIcons[code]||null };
}

/** Live call metadata is visible only in its owning diagnostic generation. */
export function diagnosticAllowedForGeneration(event, generation) {
  if (!event || typeof event.message !== "string") return false;
  const toolCall = /(?:^|\s)stage=exact_call(?:\s|$)/.test(event.message);
  if (event.generation === undefined) return !toolCall;
  return Number.isSafeInteger(generation) && generation > 0 &&
    Number.isSafeInteger(event.generation) && event.generation === generation;
}
