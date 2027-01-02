import { lazy, Suspense, useCallback, useEffect, useEffectEvent, useRef, useState, type FormEvent } from "react";
import { RealtimeClient } from "@supabase/realtime-js";

const BridgePanel = lazy(() => import("./BridgePanel"));
import { invoke, isTauri } from "@tauri-apps/api/core";
import "./RemoteAgentLogin.css";
import { recordDiagnostic, observeDiagnostic } from "../agentDiagnostics";

type AuthConfig = { url: string; publishableKey: string; mode?: "official" | "dev-local" };
type AgentRealtimeSession = { access_token?: string; refresh_token?: string; user?: { id?: string } };
type RealtimeStateListener = (state: string) => void;
type DevicePresenceState = "PRESENT" | "ABSENT" | "UNKNOWN";
const REALTIME_ORIGIN = "https://supabase.centralldark.com";

function isOfficialOrigin(url: string): boolean {
  return url === REALTIME_ORIGIN;
}
const DEV_LOCAL_ORIGIN = "http://127.0.0.1:54321";

function accessExpiry(token: string): number {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const body = JSON.parse(atob(part.padEnd(Math.ceil(part.length / 4) * 4, "=")));
    return Number(body.exp) * 1000;
  } catch { return 0; }
}
type Mode = "login" | "signup";
type LoginStatus = "idle" | "pending" | "success";
const AUTH_CONFIG_PATH = "/centraldark-auth-public.json";

/**
 * @rastro Carregar somente a configuracao PUBLICA do Supabase.
 * POR_QUE: bloquear endpoint inesperado e jamais usar chave service-role no React.
 * CONTRATO: aceita apenas a autoridade HTTPS CentralDark e chave publica; nao pareia aparelho.
 */
async function publicConfig(): Promise<AuthConfig> {
  if (isTauri()) {
    const config = await invoke<AuthConfig>("agent_supabase_public_config");
    const official = config.mode === "official" && isOfficialOrigin(config.url) &&
      /^(sb_publishable_|eyJ)/.test(config.publishableKey);
    const local = config.mode === "dev-local" && config.url === DEV_LOCAL_ORIGIN &&
      /^sb_publishable_[A-Za-z0-9_-]+$/.test(config.publishableKey);
    if (!official && !local) throw new Error("SUPABASE_AUTH_ORIGIN_INVALID");
    return config;
  }
  const response = await fetch(AUTH_CONFIG_PATH, { cache: "no-store" });
  if (!response.ok) throw new Error("Configuração pública do Supabase indisponível.");
  const config: AuthConfig = await response.json();
  if (!isOfficialOrigin(config.url) ||
      !/^(sb_publishable_|eyJ)/.test(config.publishableKey)) {
    throw new Error("Configuração pública do Supabase inválida.");
  }
  return config;
}

/**
 * @rastro Transformar erros de autenticacao em mensagens seguras para clientes.
 * POR_QUE: nao exibir payload bruto, cabecalhos ou dados de sessao.
 */
function friendlyError(error: unknown): string {
  if (error instanceof Error && error.message.startsWith("Configuração")) return error.message;
  if (error instanceof Error && error.message === "Failed to fetch")
    return "Não foi possível acessar o Supabase. Confira a conexão.";
  const code = error instanceof Error ? error.message : "";
  switch (code) {
    case "email_exists": case "user_already_exists": return "Este e-mail já possui cadastro.";
    case "signup_disabled": return "O cadastro está desabilitado neste projeto.";
    case "over_email_send_rate_limit": case "over_request_rate_limit": return "Muitas tentativas. Aguarde alguns minutos.";
    case "weak_password": return "Escolha uma senha mais forte.";
    case "SIGNUP_NAME_INVALID": return "O nome de usuário deve ter entre 3 e 60 caracteres.";
    case "SIGNUP_PASSWORD_TOO_SHORT": return "A senha precisa ter pelo menos 8 caracteres.";
    case "invalid_credentials": return "E-mail ou senha incorretos.";
    case "email_not_confirmed": return "Confirme seu e-mail antes de entrar.";
    case "SUPABASE_AUTH_TIMEOUT": return "O Supabase demorou a responder. Verifique a conexão e tente novamente.";
    case "SUPABASE_AUTH_NETWORK_UNAVAILABLE": return "Não foi possível estabelecer a conexão HTTPS com o Supabase.";
    case "SUPABASE_AUTH_NATIVE_UNAVAILABLE": case "SUPABASE_AUTH_CLIENT_UNAVAILABLE":
      return "Falha no acesso HTTPS nativo do aplicativo.";
    case "SUPABASE_AUTH_CONFIG_INVALID": case "SUPABASE_AUTH_ORIGIN_INVALID":
    case "SUPABASE_AUTH_PUBLIC_KEY_MISSING": case "DEV_LOCAL_AUTH_CONFIG_INVALID": case "DEV_LOCAL_AUTH_PROFILE_REQUIRED":
      return "Configuração pública do Supabase inválida.";
    default: return "Operação não concluída. Confira os dados e tente novamente.";
  }
}

/**
 * @rastro Requisicao de identidade ao Supabase com limite de tempo.
 * POR_QUE: centralizar host, chave publica e erros sem duplicar fluxo de login.
 * CONTRATO: HTTPS e timeout; sucesso de conta nao autoriza controle remoto.
 */
async function authRequest(path: string, payload: Record<string, unknown>) {
  // !RASTRO: no .exe, usar o cliente HTTPS nativo ja presente no Rust.
  // Evita a dependencia do fetch/WebView2 para carregar config e autenticar.
  // O Rust le a mesma config PUBLICA do frontend e restringe as rotas.
  if (isTauri()) {
    try {
      return await invoke<Record<string, unknown>>("agent_supabase_auth_request", { route: path, payload });
    } catch (error) {
      throw new Error(typeof error === "string" ? error : "SUPABASE_AUTH_NATIVE_UNAVAILABLE", { cause: error });
    }
  }
  const { url, publishableKey } = await publicConfig();
  const response = await fetch(url + "/auth/v1/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: publishableKey },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof result.code === "string" ? result.code : "unknown");
  return result;
}

/** One restore per live renderer. Effect cleanup must not discard a rotated refresh token. */
let restoreInFlight: Promise<boolean> | null = null;
function restoreProtectedSession(): Promise<boolean> {
  if (restoreInFlight) return restoreInFlight;
  const task = (async () => {
    const session = await observeDiagnostic("vault-ipc", invoke<AgentRealtimeSession | null>("load_agent_session"));
    if (!session) return false;
    if (!session.user?.id || typeof session.refresh_token !== "string") throw new Error("INVALID_REFRESH_SESSION");
    const renewed: AgentRealtimeSession = await authRequest("token?grant_type=refresh_token", { refresh_token: session.refresh_token });
    if (renewed.user?.id !== session.user.id || !renewed.access_token || !renewed.refresh_token) {
      throw new Error("INVALID_REFRESH_SESSION");
    }
    // Save the rotated credential even if the React effect was remounted.
    await invoke("save_agent_session", { session: renewed });
    return true;
  })();
  restoreInFlight = task;
  const clear = () => { if (restoreInFlight === task) restoreInFlight = null; };
  void task.then(clear, clear);
  return task;
}

/**
 * @rastro Fluxo unico de entrada do Agente Remoto para conta Supabase.
 * POR_QUE: reusar a sessao autenticada, com DPAPI opt-in no app Windows.
 * CONTRATO: renovar e validar sessao antes de mostrar painel; falha de rede
 * nao apaga o cofre nem concede autenticacao; pairing exige aprovacao a parte.
 * PROVA: login, reinicio, refresh, logout e consentimento no Tauri nativo.
 */
export function RemoteAgentLogin() {
  const [mode, setMode] = useState<Mode>("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [vaultReady, setVaultReady] = useState(false);
  const [status, setStatus] = useState<LoginStatus>("idle");
  const [message, setMessage] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [restoringSession, setRestoringSession] = useState(() => isTauri());
  const [authOriginMode, setAuthOriginMode] = useState<"official" | "dev-local" | "pending">("pending");
  const [sessionStartedAt] = useState(() => Date.now());
  const realtimeStop = useRef<(() => void) | null>(null);
  const realtimeRenewal = useRef<Promise<AgentRealtimeSession> | null>(null);

  useEffect(() => () => realtimeStop.current?.(), []);

  useEffect(() => {
    let active = true;
    void publicConfig().then((config) => {
      if (active) setAuthOriginMode(config.mode === "dev-local" ? "dev-local" : "official");
    }).catch(() => {
      if (active) setAuthOriginMode("pending");
    });
    return () => { active = false; };
  }, []);

  // Mount/refresh is a lifecycle event, not a reaction to login or logout.
  const isAuthenticatedForRestore = useEffectEvent(() => signedIn);
  useEffect(() => {
    if (!isTauri()) return;
    let active = true;
    // Let a discarded Strict Mode/Fast Refresh effect cancel before restoring.
    void Promise.resolve().then(async () => {
      if (!active) return;
      // Preserve an authenticated component across React Fast Refresh.
      if (isAuthenticatedForRestore()) { setRestoringSession(false); return; }
      setRestoringSession(true);
      try {
        void recordDiagnostic("restore", "start");
        const restored = await restoreProtectedSession();
        if (!active) return;
        setVaultReady(true);
        if (!restored) {
          void recordDiagnostic("restore", "pending", "SESSION_NOT_FOUND");
          return;
        }
        setRemember(true);
        setSignedIn(true);
        setStatus("success");
        setMessage("Sess\u00e3o recuperada e renovada pelo Supabase com prote\u00e7\u00e3o do Windows.");
        void recordDiagnostic("restore", "ok");
      } catch (error) {
        if (!active) return;
        void recordDiagnostic("restore", "error", error);
        setRemember(true);
        setSignedIn(false);
        setMessage("Sess\u00e3o protegida preservada. N\u00e3o foi poss\u00edvel valid\u00e1-la agora.");
      } finally {
        if (active) setRestoringSession(false);
      }
    });
    return () => { active = false; };
  }, []);
  const createAccount = mode === "signup";
  const busy = status === "pending";

  /**
   * @rastro Enviar login/cadastro a partir de acao humana no formulario.
   * CONTRATO: nao gravar senha; persistir sessao somente por escolha explicita.
   * EFEITO: chama Supabase e, se autorizado, salva no cofre nativo.
   */
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setMessage("");
    setStatus("pending");
    void recordDiagnostic(mode, "start");
    try {
      if (createAccount) {
        const name = username.trim();
        if (name.length < 3 || name.length > 60)
          throw new Error("SIGNUP_NAME_INVALID");
        if (password.length < 8)
          throw new Error("SIGNUP_PASSWORD_TOO_SHORT");
        await authRequest("signup", {
          email: email.trim().toLowerCase(),
          password,
          data: { username: name, full_name: name },
        });
        setPassword("");
        setMode("login");
        setStatus("success");
        setMessage("Cadastro enviado ao Supabase. Verifique seu e-mail para confirmar a conta, se solicitado.");
      } else {
        const result = await authRequest("token?grant_type=password", {
          email: email.trim().toLowerCase(), password,
        });
        if (!result.user?.id || !result.access_token)
          throw new Error("MISSING_SESSION");
        if (remember) {
          if (!isTauri() || !vaultReady) throw new Error("VAULT_NOT_READY");
          if (!result.refresh_token) throw new Error("INVALID_REFRESH_SESSION");
          await invoke("save_agent_session", { session: result });
        } else if (isTauri()) {
          await invoke("clear_agent_session");
        }
        setPassword("");
        setSignedIn(true);
        setStatus("success");
        setMessage("Conta autenticada. Pareamento e cofre de sessão nativos ainda não integrados.");
      }
      void recordDiagnostic(mode, "ok");
    } catch (error) {
      void recordDiagnostic(mode, "error", error);
      setStatus("idle");
      setMessage(friendlyError(error));
    }
  }

  /** @rastro Alternar login/cadastro sem reaproveitar dados secretos do modo anterior. */
  function changeMode() {
    setMode(createAccount ? "login" : "signup");
    setPassword("");
    setMessage("");
    setStatus("idle");
  }

  // /Bridge.html e / recebem o mesmo index.html no Vite.
  useEffect(() => {
    if (signedIn && window.location.pathname.toLowerCase() === "/bridge.html") {
      window.history.replaceState(window.history.state, "", "/");
    }
  }, [signedIn]);

  // Same private Broadcast topic/event used by the existing Commander.
  // The native session owner remains responsible for login and token renewal.
  // This subscription receives notifications only; it does not grant tool access.
  const subscribeRealtime = useCallback((deviceId: string, report: RealtimeStateListener, onProbe?: () => void, onPresence?: (state: DevicePresenceState) => void, onQueueWake?: () => void): (() => void) => {
    realtimeStop.current?.();
    let active = true;
    let client: RealtimeClient | null = null;
    let ownerId: string | undefined;
    let lastState = "";
    let lastProbeId = "";
    let presencePending = false;
    let presenceFailures = 0;
    let nextPresenceAttemptAt = 0;
    let presenceGeneration = 0;
    let lastPresence: DevicePresenceState = "UNKNOWN";
    const reportPresence = (state: DevicePresenceState) => {
      if (!active || state === lastPresence) return;
      lastPresence = state;
      onPresence?.(state);
    };
    const emit = (state: string) => {
      if (!active || lastState === state) return;
      lastState = state;
      report(state);
      const outcome =
        state === "SUBSCRIBED" ? "ok" :
        state === "CONNECTING" || state === "CLOSED" ? "pending" : "error";
      void recordDiagnostic("realtime", outcome, state);
    };
    const getSession = async (): Promise<AgentRealtimeSession> => {
      if (!active) throw new Error("REALTIME_STOPPED");
      if (realtimeRenewal.current) return realtimeRenewal.current;
      const task = (async () => {
        const saved = await invoke<AgentRealtimeSession | null>("load_agent_session");
        const identity = saved?.user?.id;
        if (!identity || !saved?.access_token || (ownerId && identity !== ownerId))
          throw new Error("REALTIME_SESSION_REQUIRED");
        if (accessExpiry(saved.access_token) > Date.now() + 90000) return saved;
        if (!saved.refresh_token) throw new Error("REALTIME_SESSION_EXPIRED");
        const renewed: AgentRealtimeSession = await authRequest("token?grant_type=refresh_token", {
          refresh_token: saved.refresh_token,
        });
        if (renewed.user?.id !== identity || !renewed.access_token || !renewed.refresh_token || !active)
          throw new Error("REALTIME_SESSION_INVALID");
        await invoke("save_agent_session", { session: renewed });
        return renewed;
      })();
      realtimeRenewal.current = task;
      try { return await task; }
      finally { if (realtimeRenewal.current === task) realtimeRenewal.current = null; }
    };
    const stop = () => {
      reportPresence("UNKNOWN");
      active = false;
      presenceGeneration++;
      client?.disconnect();
      client = null;
      if (realtimeStop.current === stop) realtimeStop.current = null;
    };
    realtimeStop.current = stop;
    emit("CONNECTING");
    let failureStage = "CONFIG_UNAVAILABLE";
    void (async () => {
      try {
        const config = await publicConfig();
        failureStage = "SESSION_UNAVAILABLE";
        if (!isOfficialOrigin(config.url) &&
            !(isTauri() && config.mode === "dev-local" && config.url === DEV_LOCAL_ORIGIN))
          throw new Error("REALTIME_ORIGIN_INVALID");
        const session = await getSession();
        ownerId = session.user?.id;
        if (!active) return;
        if (!ownerId) throw new Error("REALTIME_SESSION_OWNER_MISSING");
        failureStage = "CHANNEL_UNAVAILABLE";
        client = new RealtimeClient(config.url.replace(/^http(s?):/, (_match, secure) => secure ? "wss:" : "ws:") + "/realtime/v1", {
          params: { apikey: config.publishableKey },
          accessToken: async () => {
            try {
              const current = await getSession();
              return active && current.user?.id === ownerId ? current.access_token || null : null;
            } catch {
              emit("SESSION_UNAVAILABLE");
              return null;
            }
          },
        });
        await client.setAuth();
        if (!active || !client) return;
        // Same owner-scoped private channel and event-driven Presence used by our fork.
        // Presence is display-only: it never grants tool calls or replaces the authenticated lease.
        const channel = client.channel("user:" + ownerId, { config: { private: true, presence: { key: deviceId, enabled: true } } });
        channel.on("presence", { event: "sync" }, () => {
            if (!active || lastState !== "SUBSCRIBED") return;
            const own = channel.presenceState<{ device_id?: string }>()[deviceId] || [];
            reportPresence(own.some(meta => meta.device_id === deviceId) ? "PRESENT" : "ABSENT");
          })
          .on("broadcast", { event: "new_call" }, ({ payload }) => {
            if (active && lastState === "SUBSCRIBED" && payload?.device_id === deviceId && typeof payload?.call_id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(payload.call_id)) {
              void recordDiagnostic("realtime-broadcast", "ok", "EVENT_RECEIVED");
              // Notification is a wake only. Native status fetch and its signed
              // reservation/claim journal remain the sole execution authority.
              onQueueWake?.();
            }
          })
          .on("broadcast", { event: "diagnostic_probe" }, ({ payload }) => {
            if (active && lastState === "SUBSCRIBED" && payload?.device_id === deviceId &&
                typeof payload?.probe_id === "string" && /^[0-9a-f]{32}$/.test(payload.probe_id)) {
              if (lastProbeId === payload.probe_id) return;
              lastProbeId = payload.probe_id;
              onProbe?.();
              void recordDiagnostic("realtime-probe", "ok", "EVENT_RECEIVED");
            }
          })
          .subscribe((state) => {
            const rejoined = state === "SUBSCRIBED" && lastState !== "SUBSCRIBED";
            emit(state);
            if (!active) return;
            if (state !== "SUBSCRIBED") {
              presenceGeneration++;
              reportPresence("UNKNOWN");
              return;
            }
            if (rejoined) onQueueWake?.();
            // Track once on channel join/rejoin, not on a polling interval.
            // Inherit the fork cooldown after an error so Presence cannot create a reconnect storm.
            if (presencePending || performance.now() < nextPresenceAttemptAt) return;
            const generation = ++presenceGeneration;
            presencePending = true;
            void (async () => {
              let ok = false;
              try {
                ok = await channel.track({ device_id: deviceId, runtime: "tauri-rust" }) === "ok";
              } catch { /* Presence is best effort; do not invalidate Broadcast or pairing. */ }
              finally { presencePending = false; }
              if (!active) return;
              if (ok) {
                presenceFailures = 0;
                nextPresenceAttemptAt = 0;
              } else {
                presenceFailures++;
                nextPresenceAttemptAt = performance.now() + Math.min(60 * 60_000, 5 * 60_000 * 2 ** Math.min(presenceFailures - 1, 4));
                if (generation === presenceGeneration) reportPresence("UNKNOWN");
              }
            })();
          });
      } catch {
        emit(failureStage);
        client?.disconnect();
      }
    })();
    return stop;
  }, []);

  if (restoringSession && !signedIn) {
    return <main className="cd-agent-login">Abrindo o Agente Remoto...</main>;
  }

  if (signedIn) {
    const native = isTauri();
    const centralDark = {
      isNative: native,
      authOriginMode,
      canPair: native && remember,
      getAuthStatus: async () => ({
        authenticated: true, checking: false, sessionStartedAt, user: { email },
      }),
      getStatus: async () => {
        const pairing = native && remember
          ? await observeDiagnostic("pairing-ipc", invoke<Record<string, unknown>>("remote_pairing_status"))
              .catch(() => ({ state: "LOCAL_TOKEN_UNVERIFIED" }))
          : { state: native ? "VAULT_NOT_ENABLED" : "DEV_WEB_PREVIEW" };
        const networking = native
          ? await observeDiagnostic("network-ipc", invoke<{ deviceName?: string; mcp: Record<string, unknown> }>("remote_network_status"))
              .catch(() => ({ deviceName: undefined, mcp: { reachable: false } }))
          : { deviceName: undefined, mcp: { reachable: false } };
        let mcp: Record<string, unknown> = networking.mcp;
        // Live editing only: an older native binary may not forward the public version yet.
        // The installed build uses the existing remote_network_status IPC, never this fallback.
        if (import.meta.env.DEV && native && mcp.reachable === true && !("version" in mcp)) {
          try {
            const response = await fetch("https://api.centralldark.com/mcp/health", {
              cache: "no-store", credentials: "omit", redirect: "error", signal: AbortSignal.timeout(3500),
            });
            if (response.ok) {
              const payload = await response.json();
              if (payload.ok === true && payload.service === "mcp-centraldark" && typeof payload.version === "string") {
                mcp = { ...mcp, version: payload.version };
              }
            }
          } catch { /* Do not invent a version when the public sensor is unavailable. */ }
        }
        const motor = native
          ? await invoke<Record<string, unknown>>("managed_motor_status").catch(() => ({
              state: "MOTOR_NOT_LINKED", handshakeVerified: false, toolsListReceipt: false, receipt: false, remoteExecution: false,
            }))
          : { state: "MOTOR_NOT_LINKED", handshakeVerified: false, toolsListReceipt: false, receipt: false, remoteExecution: false };
        return {
          observedAt: new Date().toISOString(),
          pairing, motor,
          deviceName: networking.deviceName,
          mcp,
        };
      },
      pairCasa: () => native && remember
        ? invoke("start_remote_pairing")
        : Promise.reject(new Error("PAREAMENTO_REQUER_TAURI_E_COFRE_NATIVO")),
      confirmPair: (traceId: string, persistentBinding = false) => native && remember
        ? invoke("approve_remote_pairing", { traceId, persistentBinding })
        : Promise.reject(new Error("AUTORIZACAO_REQUER_TAURI_E_COFRE_NATIVO")),
      recordDiagnostic,
      getLiveLogs: () => native
        ? invoke<{ generation: number | null; events: Array<{ sequence: number; at: number; level: string; message: string; generation?: number }> }>("recent_remote_bridge_logs")
        : Promise.resolve({ generation: null, events: [] }),
      openCockpit: async () => {
        if (native) {
          // URL fixa; Explorer abre no navegador padrao, sem segundo WebView.
          await invoke("open_cockpit_in_browser");
        } else {
          window.open("https://admin.centralldark.com", "_blank", "noopener,noreferrer");
        }
      },
      subscribeRealtime: native && remember ? subscribeRealtime : undefined,
      logout: async () => {
        realtimeStop.current?.();
        await realtimeRenewal.current?.catch(() => undefined);
        if (native) await invoke("logout_agent_and_revoke_device");
        setSignedIn(false); setRemember(false); setEmail(""); setPassword("");
        setStatus("idle"); setMessage("");
      },
    };
    return (
      <Suspense fallback={<main className="cd-agent-login">Abrindo o Agente Remoto...</main>}>
        <BridgePanel centralDark={centralDark} />
      </Suspense>
    );
  }
  return (
    <main className="cd-agent-login">
      <section className="cd-agent-card">
        <div className="cd-agent-emblem" aria-hidden="true">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
            <path d="m12 2 8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z" />
            <path d="m8.5 12 2.5 2.5 4.5-5" />
          </svg>
        </div>
        <span className="cd-agent-eyebrow">CENTRALDARK · ACESSO SEGURO</span>
        {authOriginMode === "dev-local" && <p className="cd-agent-warning" role="status">Modo DEV/teste · origem local selecionada. Pareamento depende do MCP DEV e da sua confirmação.</p>}
        {isTauri() && authOriginMode === "pending" && <p className="cd-agent-warning" role="status">Origem de autenticação pendente de verificação.</p>}
        {(
          <>
            <h1>{createAccount ? "Criar conta" : "Entrar no Agente Remoto"}</h1>
            <p>{createAccount
              ? "Crie sua conta CentralDark com nome de usuário, e-mail e senha."
              : "Use sua conta para conectar este computador. Você decide quando autorizar o acesso."}</p>
            <form className="cd-agent-form" onSubmit={submit}>
              {createAccount && <label>Nome de usuário
                <input type="text" autoComplete="username" minLength={3} maxLength={60}
                  value={username} onChange={(event) => setUsername(event.target.value)}
                  required placeholder="Seu nome de usuário" disabled={busy} />
              </label>}
              <label>E-mail
                <input type="email" autoComplete="email" required disabled={busy}
                  value={email} onChange={(event) => setEmail(event.target.value)}
                  placeholder="seuemail@exemplo.com" />
              </label>
              <label>Senha
                <input type="password" autoComplete={createAccount ? "new-password" : "current-password"}
                  required minLength={createAccount ? 8 : undefined} disabled={busy}
                  value={password} onChange={(event) => setPassword(event.target.value)}
                  placeholder="Digite sua senha" />
              </label>
              {!createAccount && <label className="cd-agent-remember">
                <input type="checkbox" checked={remember} disabled={!vaultReady || busy}
                  onChange={(event) => setRemember(event.target.checked)} />
                <span>Permanecer conectado <small>{vaultReady ? "Sessão protegida neste dispositivo" : "Disponível no aplicativo instalado"}</small></span>
              </label>}
              <button className="cd-agent-submit" type="submit" disabled={busy}>
                {busy ? "Aguarde..." : createAccount ? "Criar minha conta" : "Entrar com segurança"}
              </button>
            </form>
            <button className="cd-agent-change-mode" type="button" onClick={changeMode} disabled={busy}>
              {createAccount ? "Já tenho uma conta · Entrar" : "Criar conta"}
            </button>
            <p className="cd-agent-note">Pareamento somente com sua autorização.</p>
          </>
        )}
        {message && <p className={status === "success" ? "cd-agent-success" : "cd-agent-warning"} role="status">{message}</p>}
      </section>
    </main>
  );
}
