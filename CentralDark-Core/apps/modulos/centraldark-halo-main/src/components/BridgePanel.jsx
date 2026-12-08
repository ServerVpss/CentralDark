// Interface Bridge existente portada ao unico app Tauri. Login unico em RemoteAgentLogin.
// @owner: source_remote_bridge/ui/src/App.jsx
// @responsabilidade: UI/Tray e pareamento na instancia existente
// @pode: executar apenas funcoes ja autorizadas, respeitar contrato, isolamento e estado atual.
// @nao_pode: duplicar executor, quebrar consumidores, expor credenciais, mudar rede ou permissao por conta propria.
// @criterio: validar sintaxe/testes/readback; UNKNOWN nao e PASS; migracao nao ativa automaticamente outro runtime.

// #OBSERVACOES#
// @owner scripts/remote-bridge/ui/src/App.jsx
// @doc_ref scripts/remote-bridge/CORPO-UNICO-CAPACIDADES.md
// @last_updated 2026-11-09T02:43:17Z
// @implementado HUD com codigo de pareamento MCP e estados pending/verified sem falso PASS
// @estado SOURCE_EDITED_BUILD_PENDING
// @next_cursor testar novo pacote, autorizar somente com clique humano

import { useCallback, useEffect, useState } from "react";
import "./BridgePanel.css";
import { JarvisParticleOrb } from "./JarvisParticleOrb";
import {
  Activity,
  Cable,
  Clock3,
  Cloud,
  ExternalLink,
  KeyRound,
  Play,
  RefreshCw,
  Router,
  Settings,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";

const initialState = {
  observedAt: null,
  health: { reachable: false },
  tailscale: { available: false, state: "UNKNOWN" },
  pairing: { state: "UNPAIRED", code: null, deviceId: null },
};

/**
 * @rastro Sinalizacao visual para o estado recebido, sem inferir conectividade.
 * POR_QUE: um indicador verde nao substitui prova de motor/pareamento.
 * CONTRATO: somente apresenta state e children; nao chama backend.
 */
function ObservingEye() {
  const [blink, setBlink] = useState(false);
  const [gaze, setGaze] = useState(0);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let blinkTimer, openTimer, gazeTimer, focusTimer, returnTimer;
    const scheduleBlink = () => {
      blinkTimer = window.setTimeout(() => {
        setBlink(true);
        openTimer = window.setTimeout(() => {
          setBlink(false);
          scheduleBlink();
        }, 180);
      }, 4500 + Math.random() * 6500);
    };
    const scheduleGaze = () => {
      gazeTimer = window.setTimeout(() => {
        setFocused(false);
        setGaze(Math.random() < 0.5 ? -0.8 : 0.8);
        focusTimer = window.setTimeout(() => setFocused(true), 800);
        returnTimer = window.setTimeout(() => setGaze(0), 1400 + Math.random() * 800);
        scheduleGaze();
      }, 3000 + Math.random() * 5000);
    };
    const updateMotion = () => {
      window.clearTimeout(blinkTimer);
      window.clearTimeout(openTimer);
      window.clearTimeout(gazeTimer);
      window.clearTimeout(focusTimer);
      window.clearTimeout(returnTimer);
      setFocused(false);
      setBlink(false);
      setGaze(0);
      if (!motion.matches) {
        scheduleBlink();
        scheduleGaze();
      }
    };
    updateMotion();
    motion.addEventListener("change", updateMotion);
    return () => {
      motion.removeEventListener("change", updateMotion);
      window.clearTimeout(blinkTimer);
      window.clearTimeout(openTimer);
      window.clearTimeout(gazeTimer);
      window.clearTimeout(focusTimer);
      window.clearTimeout(returnTimer);
    };
  }, []);

  return (
    <svg width="94" height="94" viewBox="0 0 32 32" fill="none"
      stroke="currentColor" strokeWidth="1.2" focusable="false" aria-hidden="true">
      <circle cx="16" cy="16" r="12" />
      <g style={{ transformOrigin: "16px 16px", transform: blink ? "scaleY(0.08)" : "scaleY(1)", transition: "transform 90ms ease-in-out" }}>
        <path d="M5.5 16c5.5-7 15.5-7 21 0-5.5 7-15.5 7-21 0Z" />
        <circle cx="16" cy="16" r={focused ? 3.45 : 3.7} style={{ transform: `translateX(${gaze}px)`, transition: "transform 700ms ease-in-out, r 450ms ease-in-out" }} />
      </g>
      <path d="M16 1v4m0 22v4M1 16h4m22 0h4" />
    </svg>
  );
}

function StatusPill({ state, children }) {
  return <span className={`status-pill ${state}`}>{children}</span>;
}

// Mesmo SVG e classes cd-done-* do AutoSyncButton do Cockpit.
// Um componente reutilizável para todas as confirmações desta interface.
/**
 * @rastro Icone visual reutilizado do estilo do Cockpit.
 * POR_QUE: manter identidade sem inventar outra animacao.
 * CONTRATO: SVG decorativo; nao concede aprovacao nem altera o pareamento.
 */
function AnimatedDoneIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      focusable="false" aria-hidden="true">
      <circle className="cd-done-ring" cx="12" cy="12" r="10"
        stroke="currentColor" strokeWidth="2" />
      <path className="cd-done-check" d="m7.5 12.5 3 3 6-6"
        stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * @rastro Tempo de sessao somente para exibicao.
 * POR_QUE: nao confundir o contador local com validade do token do servidor.
 * CONTRATO: timestamps invalidos/futuros retornam "-"; sem chamada remota.
 */
function formatSessionDuration(startedAt, now) {
  if (!Number.isSafeInteger(startedAt) || startedAt > now) return "—";
  const total = Math.max(0, Math.floor((now - startedAt) / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

/**
 * @rastro Cartao de estado de uma das conexoes medidas.
 * POR_QUE: Casa, rede privada e central nao devem virar um unico PASS.
 * CONTRATO: recebe estado do owner de leitura; nao concede acesso remoto.
 */
function StatusCard({ icon: Icon, title, state, headline, detail }) {
  return (
    <article className="status-card">
      <div className="card-icon">
        <Icon size={20} strokeWidth={1.8} />
      </div>
      <div className="card-copy">
        <div className="card-title-row">
          <h3>{title}</h3>
          <StatusPill state={state}>
            {state === "pass" ? "CONECTADO" : state === "fail" ? "SEM RESPOSTA" : "AGUARDANDO"}
          </StatusPill>
        </div>
        <strong>{headline}</strong>
        <p>{detail}</p>
      </div>
    </article>
  );
}

/**
 * @rastro Cockpit do cliente, reaproveitado apos login no Agente Remoto.
 * POR_QUE: mostrar estado real e acoes consentidas sem um segundo executor.
 * CONTRATO: centralDark injeta as rotas existentes; botao bloqueado nunca
 * simula inicio do motor remoto. PAIRED_VERIFIED nao comprova engine_connected.
 * PROVA: status independente, logout e pareamento autorizado na janela nativa.
 */
export default function BridgePanel({ centralDark }) {
  const [status, setStatus] = useState(initialState);
  const [auth, setAuth] = useState({ authenticated: false, checking: true });
  const [loading, setLoading] = useState(true);
  const [realtimeState, setRealtimeState] = useState("PENDING");
  const [probeNotice, setProbeNotice] = useState(false);
  const [action, setAction] = useState(null);
  const [clockNow, setClockNow] = useState(0);
  const [audioSettingsOpen, setAudioSettingsOpen] = useState(false);

  // Contagem local a cada segundo; nenhuma nova requisição ao backend.
  useEffect(() => {
    if (!auth.authenticated) return;
    const timer = window.setInterval(() => setClockNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [auth.authenticated]);

  // @rastro Atualizar dados do owner de status, sem deduzir PASS por HTTP isolado.
  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const next = await centralDark.getStatus();
      setStatus(next);
      setClockNow(Date.now());
      void centralDark.recordDiagnostic("monitor-refresh", "ok");
      return next;
    } finally {
      setLoading(false);
    }
  }, [centralDark]);

  useEffect(() => {
    let live = true;
    const bridge = centralDark;

    bridge.getAuthStatus().then((data) => {
      if (live) setAuth({ ...data, checking: false });
    }).catch(() => { if (live) setAuth({ authenticated: false, checking: false }); });
    return () => { live = false; };
  }, [centralDark]);

  useEffect(() => {
    if (!auth.authenticated) return;
    const refreshInBackground = () => { void refresh().catch((error) => centralDark.recordDiagnostic("monitor-refresh", "error", error)); };
    const kickoff = window.setTimeout(refreshInBackground, 0);
    const timer = window.setInterval(refreshInBackground, 10000);
    return () => { window.clearTimeout(kickoff); window.clearInterval(timer); };
  }, [refresh, auth.authenticated, centralDark]);

  // IPC notifica mudanças do pareamento imediatamente; a leitura periódica
  // existente continua sendo a contraprova de saúde e rede.
  useEffect(() => {
    if (!auth.authenticated || typeof centralDark?.onPairingStatus !== "function") return;
    return centralDark.onPairingStatus((next) => {
      setStatus((current) => ({ ...current, pairing: next }));
    });
  }, [auth.authenticated, centralDark]);

  /**
   * @rastro Encerrar a sessao de UI e descartar o estado exibido.
   * POR_QUE: nao manter indicadores de autenticacao/pareamento apos sair.
   * CONTRATO: delega limpeza ao owner centralDark.logout antes de limpar React.
   */
  async function logout() {
    await centralDark.logout();
    setStatus(initialState);
    setAuth({ authenticated: false, checking: false });
  }

  /**
   * @rastro Executor de acoes explicitamente clicadas pelo usuario.
   * POR_QUE: separar estado de requisicao, aprovacao verificada e erro real.
   * CONTRATO: nao inicia outro executor; apenas PAIRED_VERIFIED vira PASS.
   * EFEITO: chama operation() uma vez, informa erro e refaz leitura depois.
   */
  async function runAction(name, operation) {
    const traceId = globalThis.crypto.randomUUID().replaceAll("-", "");
    setAction({ name, state: "running", text: "Executando…" });
    void centralDark.recordDiagnostic(name, "start");
    try {
      const result = (await operation(traceId)) || {};
      const pairingAction = name === "pair" || name === "confirmar-codigo";
      const complete = !pairingAction || result.state === "PAIRED_VERIFIED";
      void centralDark.recordDiagnostic(name, complete ? "ok" : "pending", result.state);
      setAction({
        name,
        state: complete ? "pass" : "running",
        text: result.state === "AUTH_RESULT_PENDING" ? "Digite o código na página do MCP para vincular o dispositivo."
          : result.code ? "Confira o código e confirme o vínculo no MCP."
          : result.state === "LOCAL_TOKEN_UNVERIFIED" ? "Estamos verificando o dispositivo."
          : result.state === "PAIRED_VERIFIED" ? "Dispositivo vinculado." : complete ? "Ação concluída." : "Aguardando confirmação.",
      });
      if (pairingAction) window.setTimeout(() => {
        void refresh().catch((error) => centralDark.recordDiagnostic("monitor-refresh", "error", error));
      }, 1500);
    } catch (error) {
      const code = await centralDark.recordDiagnostic(name, "error", error, traceId);
      const pairing = name === "pair" || name === "confirmar-codigo";
      // Um POST interrompido pode ter sido aceito. Não mandar confirmar de novo sem verificar.
      const mayRetry = name === "pair" && code === "MCP_HTTP_CLIENT_UNAVAILABLE";
      const text = pairing ? "Não foi possível vincular seu dispositivo."
        : name === "refresh" ? "Não foi possível atualizar o estado da conexão."
        : name === "open-panel" ? "Não foi possível abrir o painel."
        : name === "logout" ? "Não foi possível sair da conta."
        : "Não foi possível concluir esta ação.";
      setAction({ name, state: "fail", text, reference: code ? `CD-${traceId}` : null,
        details: mayRetry ? "Tente novamente. Se continuar, fale com o suporte."
          : name === "confirmar-codigo" ? "Verifique se o vínculo foi concluído. Se o problema continuar, fale com o suporte."
          : "Se o problema continuar, fale com o suporte.",
        retry: mayRetry ? () => runAction(name, operation) : null,
        verify: name === "confirmar-codigo" ? async () => {
          const reference = code ? `CD-${traceId}` : null;
          let message;
          try {
            const current = await refresh();
            message = current.pairing?.state === "PAIRED_VERIFIED" ? "Dispositivo vinculado." : "Vínculo ainda não confirmado.";
          } catch (error) {
            await centralDark.recordDiagnostic("refresh", "error", error, traceId);
            message = "Não foi possível verificar o vínculo agora.";
          }
          setAction((active) => active?.state === "fail" && active?.reference === reference
            ? { ...active, verificationStatus: message } : active);
        } : null,
      });
    }
  }

  const health = status.health || initialState.health;
  const tailscale = status.tailscale || initialState.tailscale;
  const mcp = status.mcp || { reachable: false };
  const bridgeState = !centralDark.isNative ? "pending" : health.reachable ? "pass" : "fail";
  const engineState = health.engineConnected ? "pass" : "pending";
  const tailscaleState =
    tailscale.available && tailscale.state === "Running" ? "pass" : "pending";
  const pairingVerified = status.pairing?.state === "PAIRED_VERIFIED";
  const deviceId = status.pairing?.deviceId;
  const subscribeRealtime = centralDark.subscribeRealtime;
  useEffect(() => {
    if (!auth.authenticated || !pairingVerified || !deviceId || !subscribeRealtime) return;
    return subscribeRealtime(deviceId, setRealtimeState, () => setProbeNotice(true));
  }, [auth.authenticated, pairingVerified, deviceId, subscribeRealtime]);
  const broadcastLabel = auth.authenticated && pairingVerified && realtimeState === "SUBSCRIBED"
    ? "Notificações conectadas" : "Notificações aguardando conexão";
  const observedAt = status.observedAt ? Date.parse(status.observedAt) : NaN;
  const monitoringActive = Number.isFinite(observedAt) &&
    clockNow - observedAt >= 0 && clockNow - observedAt < 25000;

  useEffect(() => {
    if (!auth.authenticated) return;
    void centralDark.recordDiagnostic("monitor", monitoringActive ? "ok" : "pending", "STATUS_STALE");
  }, [auth.authenticated, centralDark, monitoringActive]);

  return (
    <main className="app-shell">
      {auth.authenticated && pairingVerified && probeNotice && (
        <div className="action-receipt pairing-success" role="status">
          <strong>Notificação de teste recebida.</strong>
          <button type="button" onClick={() => setProbeNotice(false)}>Fechar</button>
        </div>
      )}
      {!centralDark.isNative && <div className="action-receipt pending" role="status">
        Visualização no navegador: para vincular o dispositivo e iniciar o atendimento, use o aplicativo instalado.
      </div>}
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.2" focusable="false">
              <circle cx="16" cy="16" r="12" />
              <path d="M5.5 16c5.5-7 15.5-7 21 0-5.5 7-15.5 7-21 0Z" />
              <circle cx="16" cy="16" r="3.7" />
              <path d="M16 1v4m0 22v4M1 16h4m22 0h4" />
            </svg>
          </div>
          <div>
            <span>SEGREDO GSM SERVER</span>
            <strong>Agente Remoto</strong>
          </div>
        </div>
        <div className="topbar-actions">
          <button className="icon-button" type="button" aria-label="Configurações de áudio" aria-expanded={audioSettingsOpen} onClick={() => setAudioSettingsOpen((open) => !open)}><Settings size={18} /></button>
          <button className="icon-button" onClick={() => void runAction("logout", logout)} title={auth.user?.email || ""}>Sair da conta</button>
          <button className="icon-button" onClick={() => void runAction("refresh", refresh)} disabled={loading} aria-label="Atualizar status">
            <RefreshCw size={16} className={loading ? "spin" : ""} />
            {loading ? "Atualizando" : "Atualizar"}
          </button>
        </div>
      </header>

      <section className="hero">
        <div>
          <StatusPill state={bridgeState}>
            {!centralDark.isNative ? "PRÉVIA DEV" : health.reachable ? "CASA CONECTADA" : "CASA SEM RESPOSTA"}
          </StatusPill>
          <h1>Segredo GSM Server.</h1>
          <p>
            Conecte o seu computador e acompanhe cada etapa com segurança.
          </p>
        </div>
        <div className="hero-orbit">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <ObservingEye />
        </div>
      </section>

      <section className="actions">
        <button
          className={`primary-action ${pairingVerified ? "pairing-verified" : ""}`}
          onClick={() =>
            runAction("pair", () => centralDark.pairCasa())
          }
          disabled={pairingVerified || !centralDark.canPair}
          title={!centralDark.canPair ? "Entre na sua conta e ative Permanecer conectado para vincular este dispositivo." : "Autorizar este dispositivo"}
          aria-label={pairingVerified ? "Pareamento verificado com sucesso" : "Vincular dispositivo"}
        >
          {pairingVerified ? <AnimatedDoneIcon size={20} /> : <KeyRound size={20} />}
          <span>
            <strong>{pairingVerified ? "Pareamento verificado com sucesso" : "Vincular dispositivo"}</strong>
            <small>{pairingVerified ? "Este dispositivo está vinculado à sua conta." : "Conecte este computador à sua conta"}</small>
          </span>
        </button>
        <button
          className="secondary-action"
          disabled={!centralDark.canStartBridge}
          title={!centralDark.canStartBridge ? "Atendimento remoto ainda não disponível." : "Iniciar atendimento"}
          onClick={() =>
            runAction("start", () => centralDark.startBridge())
          }
        >
          <Play size={20} />
          <span>
            <strong>Iniciar atendimento</strong>
            <small>{centralDark.canStartBridge ? "Atender com autorização" : "Aguardando ativação do atendimento"}</small>
          </span>
        </button>
        <button
          className="secondary-action"
          onClick={() => void runAction("open-panel", centralDark.openCockpit)}
        >
          <ExternalLink size={20} />
          <span>
            <strong>Abrir painel</strong>
            <small>Painel de controle</small>
          </span>
        </button>
      </section>

      {status.pairing?.state && status.pairing.state !== "UNPAIRED" && !pairingVerified && (
        <div className={`action-receipt ${pairingVerified ? "pairing-success" : ""}`} role="status">
          {pairingVerified ? <AnimatedDoneIcon size={18} /> : <KeyRound size={18} />}
          <span>
            {pairingVerified ? "Pareamento verificado com sucesso" : status.pairing.state === "DEVICE_REPAIR_REQUIRED" ? "Vínculo anterior rejeitado. Clique em Vincular dispositivo para confirmar um novo vínculo." : status.pairing.state === "LOCAL_TOKEN_UNVERIFIED" ? "Verificação do dispositivo pendente" : ["WAITING_OWNER_CONSENT", "PAIRING_PENDING"].includes(status.pairing.state) ? "Aguardando sua confirmação" : "Verificando pareamento"}
            {!pairingVerified && status.pairing.code ? ` · código ${status.pairing.code}` : ""}
            {!pairingVerified && status.pairing.error && status.pairing.error !== status.pairing.state ? ` · ${status.pairing.error === "LOCAL_TOKEN_UNVERIFIED" ? "Verificação do dispositivo pendente" : status.pairing.error}` : ""}
          </span>
        </div>
      )}

      {status.pairing?.code && ["WAITING_OWNER_CONSENT", "PAIRING_PENDING"].includes(status.pairing.state) && (
        <section className="pairing-options" aria-label="Confirmar vínculo do dispositivo">
          <div>
            <strong>Seu código: <code>{status.pairing.code}</code></strong>
            <p>Digite o código na página do MCP. Se fechou a página, use Confirmar vínculo para abri-la novamente.</p>
          </div>
          <div className="pairing-option-buttons"><button disabled={!centralDark.canPair} onClick={() => runAction("confirmar-codigo", (traceId) => centralDark.confirmPair(traceId))}><ShieldCheck size={17} /> Confirmar vínculo</button></div>
        </section>
      )}

      {action && !(pairingVerified && ["pair", "confirmar-codigo"].includes(action.name)) && (
        <div className={`action-receipt ${action.state}`}>
          {action.state === "pass" ? (
            <AnimatedDoneIcon size={18} />
          ) : action.state === "fail" ? (
            <TriangleAlert size={18} />
          ) : (
            <Activity size={18} className="pulse" />
          )}
          <div role={action.state === "fail" ? "alert" : "status"}>
            <strong>{action.text}</strong>
            {action.details && <div>{action.details}</div>}
            {action.reference && <div>Referência do atendimento: <code style={{ overflowWrap: "anywhere" }}>{action.reference}</code></div>}
            {action.state === "fail" && <div className="pairing-option-buttons">
              {action.retry && <button type="button" onClick={action.retry}>Tentar novamente</button>}
              {action.verify && <button type="button" onClick={action.verify}>Verificar vínculo</button>}
              {action.reference && <button type="button" onClick={async () => {
                const reference = action.reference;
                let copied = false;
                try { await window.navigator.clipboard.writeText(reference); copied = true; } catch { /* leitura manual disponível */ }
                setAction((previous) => previous?.reference === reference
                  ? { ...previous, copyStatus: copied ? "Referência copiada." : "Selecione e copie a referência acima." } : previous);
              }}>Copiar referência</button>}
            </div>}
            {action.copyStatus && <div role="status">{action.copyStatus}</div>}
            {action.verificationStatus && <div role="status">{action.verificationStatus}</div>}
          </div>
        </div>
      )}

      <section className="status-grid">
        <StatusCard
          icon={Cable}
          title="Este computador"
          state={bridgeState}
          headline={!centralDark.isNative ? "Sem leitura nativa no navegador" : health.reachable ? "Serviço local disponível" : "Serviço sem resposta"}
          detail={health.reachable
            ? (health.remoteVendor ? "Serviço de suporte disponível." : "Acesso à tela ainda não ativado.")
            : "Não foi possível verificar a conexão local."
          }
        />
        <StatusCard
          icon={Router}
          title="Conexão central"
          state={engineState}
          headline={health.engineConnected ? "Conectada" : "Aguardando conexão"}
          detail={health.receipt
            ? "Última operação autorizada registrada."
            : mcp.reachable
              ? `Conexão central disponível. Atendimento remoto ainda não ativado.`
              : "Aguardando confirmação da conexão central."
          }
        />
        <StatusCard
          icon={Cloud}
          title="Rede privada"
          state={tailscaleState}
          headline={tailscale.available
            ? (tailscale.state === "Running" ? "Conectada" : "Aguardando conexão")
            : "Rede indisponível"
          }
          detail={tailscale.self
            ? `Computador ${tailscale.self}`
            : "Aguardando verificação da rede."
          }
        />
      </section>

      <aside className="remote-orb-area" aria-label="Orbe e configurações de áudio">
        <JarvisParticleOrb size={175} interactive showSettings={audioSettingsOpen} />
      </aside>

      <footer className="status-footer">
        <span className="status-footer-last">
          <Activity size={15} aria-hidden="true" />
          Última verificação:
          <strong>{status.observedAt
            ? new Date(status.observedAt).toLocaleTimeString("pt-BR")
            : "—"}</strong>
        </span>
        <span className="status-footer-session">
          <Clock3 size={15} aria-hidden="true" />
          Tempo da sessão:
          <strong role="timer" aria-live="off">{formatSessionDuration(auth.sessionStartedAt, clockNow)}</strong>
        </span>
        <span className="status-footer-refresh">
          <span className={`live-dot ${loading ? "busy" : monitoringActive ? "online cd-port-dot--pass" : "idle"}`} aria-hidden="true" />
          {loading ? "Verificando conexões…" : monitoringActive ? "Monitoramento ativo" : "Aguardando verificação"}
          <span className="status-footer-separator" aria-hidden="true">·</span>
          A cada 10 segundos
          <span className="status-footer-separator" aria-hidden="true">·</span>
          {broadcastLabel}
        </span>
      </footer>
    </main>
  );
}