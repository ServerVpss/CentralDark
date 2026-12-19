// Interface Bridge existente portada ao unico app Tauri. Login unico em RemoteAgentLogin.
// @owner: source_remote_bridge/ui/src/App.jsx
// @responsabilidade: UI/Tray e pareamento na instancia existente
// @pode: executar apenas funcoes ja autorizadas, respeitar contrato, isolamento e estado atual.
// @nao_pode: duplicar executor, quebrar consumidores, expor credenciais, mudar rede ou permissao por conta propria.
// @criterio: validar sintaxe/testes/readback; UNKNOWN nao e PASS; migracao nao ativa automaticamente outro runtime.

// #OBSERVACOES#
// @owner scripts/remote-bridge/ui/src/App.jsx
// @doc_ref scripts/remote-bridge/CORPO-UNICO-CAPACIDADES.md
// @last_updated 2026-12-19T05:25:00Z
// @implementado HUD sem código duplicado; desafio pendente reutilizado; confirmação humana preservada
// @estado SOURCE_EDITED_BUILD_PENDING
// @next_cursor testar prefill por fragmento, desafio pendente e confirmação humana no pacote

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import "./BridgePanel.css";
import NativeConversation from "./NativeConversation";
import packageInfo from "../../package.json";
import { JarvisParticleOrb } from "./JarvisParticleOrb";
import {
  Activity,
  Cable,
  Clock3,
  Cloud,
  ExternalLink,
  KeyRound,
  LogOut,
  Monitor,
  RefreshCw,
  Router,
  Settings,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";

function pairingMessagePtBr(state) {
  switch (state) {
    case "PAIRED_VERIFIED": return "Pareamento confirmado";
    case "AUTH_RESULT_PENDING":
    case "WAITING_OWNER_CONSENT": return "Aguardando confirmação do pareamento";
    case "LOCAL_TOKEN_UNVERIFIED": return "Não foi possível confirmar o pareamento";
    case "DEVICE_REPAIR_REQUIRED": return "O dispositivo precisa ser pareado de novo";
    default: return "Pareamento ainda não confirmado";
  }
}

function realtimeMessagePtBr(state) {
  switch (state) {
    case "CONNECTING": return "Conectando às notificações";
    case "SUBSCRIBED": return "Notificações conectadas";
    case "CHANNEL_ERROR": return "Falha na conexão das notificações";
    case "TIMED_OUT": return "As notificações demoraram demais para conectar";
    case "CLOSED": return "Conexão das notificações encerrada";
    case "SESSION_UNAVAILABLE": return "Sessão indisponível para receber notificações";
    case "CONFIG_UNAVAILABLE": return "Configuração das notificações indisponível";
    case "CHANNEL_UNAVAILABLE": return "Canal de notificações indisponível";
    default: return "Notificações aguardando conexão";
  }
}


const initialState = {
  observedAt: null,
  health: { reachable: false },
  tailscale: { available: false, state: "UNKNOWN" },
  pairing: { state: "UNPAIRED", code: null, deviceId: null },
};

// A leitura local de saúde não representa assinatura Supabase Realtime.
const HEALTH_FALLBACK_MS = 10000;
const CONTROL_HEARTBEAT_MS = 60000;
const LIVE_LOG_DEFAULT_HEIGHT = 218;
const LIVE_LOG_MIN_HEIGHT = 58;
const LIVE_LOG_MAX_HEIGHT = 620;
const LIVE_LOG_HEIGHT_STORAGE_KEY = "centraldark.remote.live-log-height";

function readSavedLiveLogHeight() {
  try {
    const saved = Number(window.localStorage.getItem(LIVE_LOG_HEIGHT_STORAGE_KEY));
    return Number.isFinite(saved) && saved >= LIVE_LOG_MIN_HEIGHT ? Math.min(LIVE_LOG_MAX_HEIGHT, saved) : LIVE_LOG_DEFAULT_HEIGHT;
  } catch {
    return LIVE_LOG_DEFAULT_HEIGHT;
  }
}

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
    <article className="status-card" title={`${headline} · ${detail}`}>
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
  const refreshInFlight = useRef(null);
  const lastHealthEvent = useRef("");
  const lastPairingEvent = useRef("");
  const [realtimeState, setRealtimeState] = useState("PENDING");
  const [healthStream, setHealthStream] = useState({ connected: false, observedAt: null, health: null });
  const healthStreamRef = useRef(false);
  const [action, setAction] = useState(null);
  const [clockNow, setClockNow] = useState(0);
  const [audioSettingsOpen, setAudioSettingsOpen] = useState(false);
  const [pairingDialogOpen, setPairingDialogOpen] = useState(false);
  const jarvisControl = useRef(null);
  const [jarvisMic, setJarvisMic] = useState({ active: false, busy: false, error: "" });
  // Temporário: trilha visível de leituras realmente feitas pelo app nativo.
  const [liveEvents, setLiveEvents] = useState([]);
  const [probeNotice, setProbeNotice] = useState(false);
  const [liveLogHeight, setLiveLogHeight] = useState(readSavedLiveLogHeight);
  const [isResizingLiveLog, setIsResizingLiveLog] = useState(false);
  const liveLogPanelRef = useRef(null);
  const liveLogFeedRef = useRef(null);
  const liveLogResizeRef = useRef(null);
  const [liveLogBounds, setLiveLogBounds] = useState({ min: 180, max: LIVE_LOG_MAX_HEIGHT, actual: LIVE_LOG_DEFAULT_HEIGHT });

  // Keep a preferred height, bounded by the actual shared viewport and chat reserve.
  const measureLiveLogBounds = useCallback(() => {
    const panel = liveLogPanelRef.current;
    const shell = panel?.parentElement;
    const chat = shell?.querySelector(".remote-conversation");
    if (!panel || !chat) return { min: 180, max: LIVE_LOG_MAX_HEIGHT, actual: LIVE_LOG_DEFAULT_HEIGHT };
    const actual = Math.round(panel.getBoundingClientRect().height);
    const min = Math.max(LIVE_LOG_MIN_HEIGHT, Math.ceil(parseFloat(getComputedStyle(panel).minHeight) || LIVE_LOG_MIN_HEIGHT));
    const reserve = Math.ceil(parseFloat(getComputedStyle(chat).minHeight) || 0);
    const available = actual + Math.max(0, chat.getBoundingClientRect().height - reserve);
    return { min, max: Math.max(min, Math.min(LIVE_LOG_MAX_HEIGHT, Math.floor(available))), actual };
  }, []);

  const clampLiveLogHeight = useCallback((candidate) => {
    const { min, max } = measureLiveLogBounds();
    return Math.round(Math.min(max, Math.max(min, candidate)));
  }, [measureLiveLogBounds]);

  const persistLiveLogHeight = useCallback((height) => {
    try {
      window.localStorage.setItem(LIVE_LOG_HEIGHT_STORAGE_KEY, String(height));
    } catch {
      // Memória de sessão continua funcional quando o armazenamento não está disponível.
    }
  }, []);

  const appendLiveEvent = useCallback((level, message) => {
    setLiveEvents((previous) => [
      ...previous,
      { id: globalThis.crypto.randomUUID(), at: Date.now(), level, message },
    ].slice(-200));
  }, []);

  // Mesmo contrato da sidebar: captura o ponteiro, mede o delta e só persiste ao soltar.
  useLayoutEffect(() => {
    const feed = liveLogFeedRef.current;
    if (!feed) return undefined;
    const scrollToLatest = () => { feed.scrollTop = feed.scrollHeight; };
    scrollToLatest();
    const frame = window.requestAnimationFrame(scrollToLatest);
    return () => window.cancelAnimationFrame(frame);
  }, [liveEvents, liveLogHeight, auth.authenticated]);

  const beginLiveLogResize = useCallback((event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    liveLogResizeRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startHeight: Math.round(liveLogPanelRef.current.getBoundingClientRect().height),
      height: Math.round(liveLogPanelRef.current.getBoundingClientRect().height),
    };
    setIsResizingLiveLog(true);
  }, []);

  const moveLiveLogResize = useCallback((event) => {
    const resize = liveLogResizeRef.current;
    if (!resize || resize.pointerId !== event.pointerId) return;
    const height = clampLiveLogHeight(resize.startHeight + event.clientY - resize.startY);
    resize.height = height;
    setLiveLogHeight(height);
  }, [clampLiveLogHeight]);

  const endLiveLogResize = useCallback((event) => {
    const resize = liveLogResizeRef.current;
    if (!resize || resize.pointerId !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    persistLiveLogHeight(resize.height);
    liveLogResizeRef.current = null;
    setIsResizingLiveLog(false);
  }, [persistLiveLogHeight]);

  const restoreLiveLogHeight = useCallback(() => {
    setLiveLogHeight(LIVE_LOG_DEFAULT_HEIGHT);
    persistLiveLogHeight(LIVE_LOG_DEFAULT_HEIGHT);
  }, [persistLiveLogHeight]);

  useEffect(() => {
    const panel = liveLogPanelRef.current;
    if (!panel) return undefined;
    const chat = panel.parentElement?.querySelector(".remote-conversation");
    const sync = () => {
      const next = measureLiveLogBounds();
      setLiveLogBounds(previous => previous.min === next.min && previous.max === next.max && previous.actual === next.actual ? previous : next);
    };
    const observer = new ResizeObserver(sync);
    observer.observe(panel);
    if (chat) observer.observe(chat);
    sync();
    return () => observer.disconnect();
  }, [measureLiveLogBounds]);

  // Fluxo nativo em tempo real do mesmo log sanitizado do CentralDark Casa Commander.
  useEffect(() => {
    if (!centralDark.isNative) return undefined;
    let active = true;
    const receive = (payload) => {
      const event = payload && typeof payload === "object" ? payload : {};
      appendLiveEvent(
        ["ok", "warn", "error"].includes(event.level) ? event.level : "info",
        typeof event.message === "string" ? event.message : "Evento do motor local",
      );
    };
    if (typeof centralDark.getLiveLogs === "function") {
      void centralDark.getLiveLogs().then((lines) => {
        if (!active || !Array.isArray(lines)) return;
        lines.forEach((message) => receive({ level: "info", message }));
      }).catch(() => undefined);
    }
    const unlisten = listen("remote-bridge-log", (event) => {
      if (active) receive(event.payload);
    });
    return () => {
      active = false;
      void unlisten.then((stop) => stop());
    };
  }, [centralDark, appendLiveEvent]);

  // Contagem local a cada segundo; nenhuma nova requisição ao backend.
  useEffect(() => {
    if (!auth.authenticated) return;
    const timer = window.setInterval(() => setClockNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [auth.authenticated]);

  // @rastro Atualizar dados do owner de status, sem deduzir PASS por HTTP isolado.
  const refresh = useCallback(async () => {
    if (refreshInFlight.current) return refreshInFlight.current;
    const task = (async () => {
      setLoading(true);
      try {
        const next = await centralDark.getStatus(healthStreamRef.current);
        setStatus(next);
        setClockNow(Date.now());
        const mqtt = next.health?.mqtt || {};
        const mqttSummary = mqtt.enabled
          ? (mqtt.connected ? "MQTT conectado" : "MQTT aguardando")
          : "MQTT opcional desativado";
        const healthMessage = next.health?.reachable
          ? `Motor local respondeu · engine ${next.health?.engineConnected ? "conectado" : "aguardando"} · ${mqttSummary}`
          : `Motor local ainda não respondeu · ${mqttSummary}`;
        if (!healthStreamRef.current && lastHealthEvent.current !== healthMessage) {
          lastHealthEvent.current = healthMessage;
          appendLiveEvent(next.health?.reachable ? "ok" : "warn", healthMessage);
        }
        const pairingMessage = pairingMessagePtBr(next.pairing?.state);
        if (lastPairingEvent.current !== pairingMessage) {
          lastPairingEvent.current = pairingMessage;
          appendLiveEvent(next.pairing?.state === "PAIRED_VERIFIED" ? "ok" : "warn", pairingMessage);
        }
        void centralDark.recordDiagnostic("monitor-refresh", "ok");
        return next;
      } catch (error) {
        const message = "Falha ao consultar o motor local";
        if (lastHealthEvent.current !== message) {
          lastHealthEvent.current = message;
          appendLiveEvent("error", message);
        }
        throw error;
      } finally {
        setLoading(false);
      }
    })();
    refreshInFlight.current = task;
    try { return await task; }
    finally { if (refreshInFlight.current === task) refreshInFlight.current = null; }
  }, [centralDark, appendLiveEvent]);

  useEffect(() => {
    let live = true;
    const bridge = centralDark;

    bridge.getAuthStatus().then((data) => {
      if (!live) return;
      setAuth({ ...data, checking: false });
      appendLiveEvent(data.authenticated ? "ok" : "warn",
        data.authenticated ? "Sessão local confirmada" : "Sessão local indisponível");
    }).catch(() => {
      if (!live) return;
      setAuth({ authenticated: false, checking: false });
      appendLiveEvent("error", "Não foi possível ler a sessão local");
    });
    return () => { live = false; };
  }, [centralDark, appendLiveEvent]);

  useEffect(() => {
    if (!auth.authenticated) return;
    const refreshInBackground = () => { void refresh().catch((error) => centralDark.recordDiagnostic("monitor-refresh", "error", error)); };
    const kickoff = window.setTimeout(refreshInBackground, 0);
    // Amostragem local de saúde; eventos do agente continuam no fluxo nativo.
    const timer = window.setInterval(refreshInBackground,
      healthStream.connected ? CONTROL_HEARTBEAT_MS : HEALTH_FALLBACK_MS);
    return () => { window.clearTimeout(kickoff); window.clearInterval(timer); };
  }, [refresh, auth.authenticated, centralDark, healthStream.connected]);

  useEffect(() => {
    if (!auth.authenticated || !centralDark.subscribeLocalHealth) return;
    return centralDark.subscribeLocalHealth((event) => {
      const connected = event.state === "CONNECTED";
      healthStreamRef.current = connected;
      setHealthStream(previous => ({
        connected, observedAt: event.observedAt || previous.observedAt,
        health: connected ? event.health : null,
      }));
      if (event.health) {
        const message = event.health.engineConnected ? "Motor local conectado" : "Motor local aguardando";
        if (lastHealthEvent.current !== message) {
          lastHealthEvent.current = message;
          appendLiveEvent(event.health.engineConnected ? "ok" : "info", message);
        }
      } else if (lastHealthEvent.current !== "Fluxo local interrompido") {
        lastHealthEvent.current = "Fluxo local interrompido";
        appendLiveEvent("info", "Fluxo local interrompido; verificacao de contingencia");
      }
    });
  }, [auth.authenticated, centralDark, appendLiveEvent]);

  // O mesmo refresh confirma pareamento e saude; sem segundo temporizador.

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
        text: result.state === "AUTH_RESULT_PENDING" ? "Confirmação enviada. Aguardando o dispositivo concluir o vínculo."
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

  const health = healthStream.connected ? (healthStream.health || initialState.health) : (status.health || initialState.health);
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
    let previous = "";
    return subscribeRealtime(deviceId, (state) => {
      setRealtimeState(state);
      if (previous !== state) {
        previous = state;
        appendLiveEvent(state === "SUBSCRIBED" ? "ok" : "info", realtimeMessagePtBr(state));
      }
    }, () => {
      setProbeNotice(true);
      appendLiveEvent("ok", "Notificação de teste recebida.");
    });
  }, [auth.authenticated, pairingVerified, deviceId, subscribeRealtime, appendLiveEvent]);
  const broadcastLabel = pairingVerified && realtimeState === "SUBSCRIBED"
    ? "Notificações conectadas" : "Notificações aguardando conexão";
  // Atendimento automatico: conta conectada + pareamento confirmado por heartbeat.
  // Disponibilidade nao autoriza controle remoto sem consentimento proprio.
  const atendimentoDisponivel = auth.authenticated && pairingVerified;
  const observedAt = status.observedAt ? Date.parse(status.observedAt) : NaN;
  const monitoringActive = auth.authenticated && (healthStream.connected ||
    (Number.isFinite(observedAt) && clockNow - observedAt >= 0 && clockNow - observedAt < 25000));

  useEffect(() => {
    if (!auth.authenticated) return;
    void centralDark.recordDiagnostic("monitor", monitoringActive ? "ok" : "pending", "STATUS_STALE");
  }, [auth.authenticated, centralDark, monitoringActive]);

  return (
    <main className="app-shell">
      {probeNotice && <div className="action-receipt pairing-success" role="status">
        <strong>Notificação de teste recebida.</strong>
        <p>Enviada para esta conta. Nenhum atendimento foi iniciado.</p>
        <button type="button" onClick={() => setProbeNotice(false)}>Fechar aviso</button>
      </div>}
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
        <span className="remote-product-version">CentralDark OS · Agente Remoto v{packageInfo.version}</span>
        <div className="topbar-actions">
          <button className="icon-button" type="button" aria-label="Configurações de áudio" aria-expanded={audioSettingsOpen} onClick={() => setAudioSettingsOpen((open) => !open)}><Settings size={18} aria-hidden="true" /><span>Configurações</span></button>
          <button className="icon-button" onClick={() => void runAction("logout", logout)} title={auth.user?.email || ""}><LogOut size={16} aria-hidden="true" />Sair da conta</button>
          <button className="icon-button" onClick={() => void runAction("refresh", refresh)} disabled={loading} aria-label="Atualizar status">
            <RefreshCw size={16} className={loading ? "spin" : ""} />
            {loading ? "Atualizando" : "Atualizar"}
          </button>
        </div>
      </header>

      <div className="remote-overview">
      <section className="hero">
        <div>
          <StatusPill state={bridgeState}>
            {!centralDark.isNative ? "PRÉVIA DEV" : health.reachable ? "CASA CONECTADA" : "CASA SEM RESPOSTA"}
          </StatusPill>
          <h1>Segredo GSM Server</h1>
          <p>
            Conecte o seu computador e acompanhe cada etapa com segurança.
          </p>
          <div className="hero-meta" aria-label="Informações da sessão">
            <span><Monitor size={16} aria-hidden="true" />Dispositivo: <strong>{typeof tailscale.self === "string" && tailscale.self ? tailscale.self : "Não identificado"}</strong></span>
            <span><Clock3 size={16} aria-hidden="true" />Sessão: <strong>{formatSessionDuration(auth.sessionStartedAt, clockNow)}</strong></span>
            <span><span className={"live-dot " + (monitoringActive && health.reachable ? "online cd-port-dot--pass" : "idle")} aria-hidden="true" />Monitoramento: <strong>{monitoringActive && health.reachable ? "Ativo" : "Aguardando"}</strong></span>
          </div>
        </div>
        <div className="hero-orbit">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <ObservingEye />
        </div>
      </section>

      <section className="remote-section" aria-labelledby="remote-actions-title">
        <h2 id="remote-actions-title">Ações rápidas</h2>
        <div className="actions">
        <button
          className={`primary-action ${pairingVerified ? "pairing-verified" : ""}`}
          onClick={() => {
            setPairingDialogOpen(true);
            if (["WAITING_OWNER_CONSENT", "PAIRING_PENDING"].includes(status.pairing?.state)
                || (action?.name === "pair" && action.state === "running"
                  && !["DEVICE_REPAIR_REQUIRED", "LOCAL_TOKEN_UNVERIFIED"].includes(status.pairing?.state))) return;
            void runAction("pair", () => centralDark.pairCasa());
          }}
          disabled={pairingVerified || !centralDark.canPair}
          title={!centralDark.canPair ? "Entre na sua conta e ative Permanecer conectado para vincular este dispositivo." : "Autorizar este dispositivo"}
          aria-label={pairingVerified ? "Pareamento verificado com sucesso" : "Vincular dispositivo"}
        >
          <span className="card-icon" aria-hidden="true">{pairingVerified ? <AnimatedDoneIcon size={20} /> : <KeyRound size={20} />}</span>
          <span>
            <strong>{pairingVerified ? "Pareamento verificado com sucesso" : "Vincular dispositivo"}</strong>
            <small>{pairingVerified ? "Este dispositivo está vinculado à sua conta." : "Conecte este computador à sua conta"}</small>
          </span>
        </button>
        <div
          className={`secondary-action attendance-readiness ${atendimentoDisponivel ? "is-available" : "is-pending"}`}
          role="status"
          aria-live="polite"
          aria-label={atendimentoDisponivel ? "Atendimento disponivel automaticamente" : "Atendimento aguardando pareamento"}
        >
          <span className="card-icon" aria-hidden="true"><Activity size={20} /></span>
          <span>
            <strong>{atendimentoDisponivel ? "Atendimento disponível" : "Atendimento automático"}</strong>
            <small>{atendimentoDisponivel
              ? "Disponível enquanto a conta estiver conectada e o dispositivo pareado."
              : "Fica disponível automaticamente após conectar a conta e parear o dispositivo."}</small>
          </span>
        </div>
        <button
          className="secondary-action"
          onClick={() => void runAction("open-panel", centralDark.openCockpit)}
        >
          <span className="card-icon" aria-hidden="true"><ExternalLink size={20} /></span>
          <span>
            <strong>Abrir painel</strong>
            <small>Painel de controle</small>
          </span>
        </button>
        </div>
      </section>

      {status.pairing?.state && status.pairing.state !== "UNPAIRED" && !pairingVerified && (
        <div className={`action-receipt ${pairingVerified ? "pairing-success" : ""}`} role="status">
          {pairingVerified ? <AnimatedDoneIcon size={18} /> : <KeyRound size={18} />}
          <span>
            {pairingVerified ? "Pareamento verificado com sucesso" : status.pairing.state === "DEVICE_REPAIR_REQUIRED" ? "Vínculo anterior rejeitado. Clique em Vincular dispositivo para confirmar um novo vínculo." : status.pairing.state === "LOCAL_TOKEN_UNVERIFIED" ? "Verificação do dispositivo pendente" : ["WAITING_OWNER_CONSENT", "PAIRING_PENDING"].includes(status.pairing.state) ? "Aguardando sua confirmação" : "Verificando pareamento"}
            {!pairingVerified && !pairingDialogOpen && status.pairing.code ? ` · código ${status.pairing.code}` : ""}
            {!pairingVerified && status.pairing.error && status.pairing.error !== status.pairing.state ? ` · ${status.pairing.error === "LOCAL_TOKEN_UNVERIFIED" ? "Verificação do dispositivo pendente" : status.pairing.error}` : ""}
          </span>
        </div>
      )}

      {pairingDialogOpen && !pairingVerified && (
        <div className="pairing-options" role="dialog" aria-modal="true" aria-label="Confirmar vínculo do dispositivo">
          <div>
            <strong>Confirmar vínculo</strong>
            <p>O código da sessão vigente é preenchido automaticamente pelo MCP.</p>
            {status.pairing?.code && <p>Seu código: <code>{status.pairing.code}</code></p>}
          </div>
          <div className="pairing-option-buttons">
            <button type="button" onClick={() => setPairingDialogOpen(false)}>Cancelar</button>
            <button type="button" disabled={!centralDark.canPair || !status.pairing?.code || (action?.name === "confirmar-codigo" && action.state === "running")} onClick={() => runAction("confirmar-codigo", async (traceId) => {
              await centralDark.confirmPair(traceId);
              const current = await refresh();
              if (current.pairing?.state === "PAIRED_VERIFIED") setPairingDialogOpen(false);
            })}><ShieldCheck size={17} /> Confirmar vínculo</button>
          </div>
        </div>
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

      <section className="remote-section" aria-labelledby="remote-connections-title">
        <h2 id="remote-connections-title">Conexões e serviços</h2>
        <div className="status-grid">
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
        </div>
      </section>
      </div>

      <div className="remote-workspace">
      <section
        ref={liveLogPanelRef}
        className={`live-log-panel ${isResizingLiveLog ? "is-resizing" : ""}`}
        style={{ height: `${liveLogHeight}px` }}
        aria-label="Eventos do motor local"
      >
        <div className="live-log-head">
          <div><span className={"live-dot " + (monitoringActive && health.reachable ? "online cd-port-dot--pass" : "idle")} aria-hidden="true" /><strong>Execução ao vivo</strong></div>
          <small>{healthStream.connected ? "Saude local em tempo real" : "Saude local por verificacao"} · {broadcastLabel}</small>
        </div>
        <div ref={liveLogFeedRef} className="live-log-feed" role="log" aria-live="polite">
          {liveEvents.length === 0 ? (
            <div className="live-log-empty">Aguardando a primeira leitura do motor local…</div>
          ) : liveEvents.map((event) => (
            <div className={`live-log-row ${event.level}`} key={event.id}>
              <time>{new Date(event.at).toLocaleTimeString("pt-BR")}</time>
              <span>{event.message}</span>
            </div>
          ))}
        </div>
        <div
          className="live-log-resize-handle"
          role="separator"
          aria-orientation="horizontal"
          aria-label="Redimensionar altura da execução ao vivo"
          aria-valuemin={liveLogBounds.min}
          aria-valuemax={liveLogBounds.max}
          aria-valuenow={liveLogBounds.actual}
          tabIndex={0}
          aria-description="Arraste para redimensionar; duplo clique restaura a altura original"
          onPointerDown={beginLiveLogResize}
          onPointerMove={moveLiveLogResize}
          onPointerUp={endLiveLogResize}
          onPointerCancel={endLiveLogResize}
          onDoubleClick={restoreLiveLogHeight}
          onKeyDown={(event) => {
            const delta = event.key === "ArrowUp" ? -16 : event.key === "ArrowDown" ? 16 : 0;
            if (!delta && event.key !== "Home" && event.key !== "End") return;
            event.preventDefault();
            const next = clampLiveLogHeight(event.key === "Home" ? liveLogBounds.min : event.key === "End" ? liveLogBounds.max : liveLogBounds.actual + delta);
            setLiveLogHeight(next);
            persistLiveLogHeight(next);
          }}
        />
      </section>

      <div className="remote-bottom-row">
      <footer className="status-footer">
        <span className="status-footer-last">
          <Activity size={15} aria-hidden="true" />
          {healthStream.connected ? "Último estado local:" : "Última verificação:"}
          <strong>{(healthStream.connected ? healthStream.observedAt : status.observedAt)
            ? new Date(healthStream.connected ? healthStream.observedAt : status.observedAt).toLocaleTimeString("pt-BR")
            : "—"}</strong>
        </span>
        <span className="status-footer-session">
          <Clock3 size={15} aria-hidden="true" />
          Tempo da sessão:
          <strong role="timer" aria-live="off">{formatSessionDuration(auth.sessionStartedAt, clockNow)}</strong>
        </span>
        <span className="status-footer-refresh">
          <span className={`live-dot ${loading ? "busy" : monitoringActive && health.reachable ? "online cd-port-dot--pass" : "idle"}`} aria-hidden="true" />
          {healthStream.connected ? "Monitoramento ativo em tempo real" : loading ? "Verificando conexões…" : monitoringActive && health.reachable ? "Monitoramento de contingência" : monitoringActive ? "Monitorando · sem resposta" : "Aguardando verificação"}
          <span className="status-footer-separator" aria-hidden="true">·</span>
          {healthStream.connected ? "Saúde local em tempo real" : "Saúde local · contingência"} · {broadcastLabel}
        </span>
      </footer>
      <aside className="remote-orb-area" aria-label="Orbe e configurações de áudio">
        <JarvisParticleOrb size={175} interactive showSettings={audioSettingsOpen} controlRef={jarvisControl} onMicStateChange={setJarvisMic} />
      </aside>
      </div>
      <section className="remote-conversation" aria-label="Conversa CentralDark">
        <NativeConversation compact jarvisMic={jarvisMic} audioSettingsOpen={audioSettingsOpen} onAudioSettings={() => setAudioSettingsOpen(open => !open)} onVoiceToggle={() => void jarvisControl.current?.toggleMicrophone()} />
      </section>
      </div>
    </main>
  );
}
