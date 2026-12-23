// CANDIDATE: extracted from Desktop NativePages.tsx @ b0ff46b87b2597b130b0b10df9b46a5bb85f64a6; not a new engine.
import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { ShieldCheck, CheckCircle2, AlertTriangle, Settings2, ChevronDown, Check, Mic, MicOff, ArrowUp, AudioLines, ExternalLink } from "lucide-react";
import "./NativeConversation.css";
// CENTRALDARK · OS — Chat compositor, faithful React port of the original HTML.
// Presentation-only controls do not change system permissions or start recording.
const CHAT_INTELLIGENCE = ["Instantânea", "Média", "Alta"];
const CHAT_APPROVALS = [
  { name: "Solicitar aprovação", description: "Sempre pedir aprovação para editar arquivos externos e usar a internet", Icon: ShieldCheck },
  { name: "Aprovar por mim", description: "Solicitar aprovação apenas para ações detectadas como potencialmente inseguras", Icon: CheckCircle2 },
  { name: "Acesso completo", description: "Acesso irrestrito à internet e a qualquer arquivo no seu computador", Icon: AlertTriangle },
  { name: "Personalizado", description: "Usa as permissões definidas em config.toml", Icon: Settings2 }
];

// Mirrors the three read-only / local mode commands already supported by the Rust dispatcher.
const TYPED_SLASH_COMMANDS = [
  { command: "/htstatus", label: "Estado do Hermes", description: "Mostra se o modo tipado está ligado." },
  { command: "/hton", label: "Ligar Hermes Tipado", description: "Ativa o dispatcher tipado da Casa." },
  { command: "/htprobe", label: "Testar sem IA", description: "Pré-verificação; 0 chamadas ao modelo, sem executar receita." }
];

export default function NativeConversation({ openDesktop, compact = false, jarvisMic, audioSettingsOpen = false, onAudioSettings, onVoiceToggle }) {
  const [value, setValue] = useState("");
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const [waitSeconds, setWaitSeconds] = useState(0);
  const nativeChat = "__TAURI_INTERNALS__" in window;
  const [mode, setMode] = useState("Instantânea");
  const [typedMode, setTypedMode] = useState(null);
  const [typedSwitching, setTypedSwitching] = useState(false);
  const [approval, setApproval] = useState("Personalizado");
  const [menu, setMenu] = useState(null);
  const [slashIndex, setSlashIndex] = useState(0);
  const [slashDismissed, setSlashDismissed] = useState(false);
  const [hint, setHint] = useState("");
  const [launchState, setLaunchState] = useState("");
  const composerRef = useRef(null);
  const inputRef = useRef(null);
  const messagesRef = useRef(null);
  const slashMatches = !slashDismissed && !sending && value.startsWith("/") && !/\s/.test(value)
    ? TYPED_SLASH_COMMANDS.filter(item => item.command.startsWith(value.toLowerCase()))
    : [];
  const activeSlashIndex = Math.min(slashIndex, Math.max(0, slashMatches.length - 1));

  useEffect(() => {
    if (!compact) inputRef.current?.focus();
  }, [compact]);

  // Reflect the actual Rust dispatcher state; do not guess from a UI-only default.
  useEffect(() => {
    if (!nativeChat) return undefined;
    let mounted = true;
    // Keep only this non-sensitive, user-selected mode preference across app restarts.
    let preferred = null;
    try {
      const saved = window.localStorage.getItem("centraldark.hermes.typedMode");
      if (saved === "true") preferred = true;
      if (saved === "false") preferred = false;
    } catch (_error) { /* fallback to backend state */ }
    invoke("hermes_typed_mode", { enabled: preferred })
      .then(active => { if (mounted) setTypedMode(active === true); })
      .catch(() => { if (mounted) setTypedMode(null); });
    return () => { mounted = false; };
  }, [nativeChat]);

  useEffect(() => {
    if (!menu) return undefined;
    const closeOutside = event => {
      if (!composerRef.current?.contains(event.target)) setMenu(null);
    };
    const closeEscape = event => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setMenu(null);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeEscape);
    };
  }, [menu]);

  // Pending mirrors the real Hermes IPC call, not simulated reasoning.
  useEffect(() => {
    if (!sending) {
      setWaitSeconds(0);
      return undefined;
    }
    const timer = window.setInterval(() => setWaitSeconds(seconds => seconds + 1), 1000);
    return () => window.clearInterval(timer);
  }, [sending]);

  useEffect(() => {
    if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages, sending]);

  // Reuses the existing in-process typed dispatcher; it is not an LLM-model switch.
  const selectHermesMode = async next => {
    if (!nativeChat) {
      setHint("Seleção disponível somente no aplicativo nativo.");
      return;
    }
    if (sending || typedSwitching) return;
    if (typedMode === next) {
      setMenu(null);
      return;
    }
    setTypedSwitching(true);
    try {
      const actual = await invoke("hermes_typed_mode", { enabled: next });
      if (actual !== next) throw new Error("HERMES_TYPED_MODE_MISMATCH");
      setTypedMode(actual);
      try { window.localStorage.setItem("centraldark.hermes.typedMode", String(actual)); } catch (_error) { /* nonessential */ }
      setHint(actual
        ? "Hermes Tipado ativo · comandos determinísticos; conversa livre segue para a IA."
        : "Hermes Normal ativo · respostas pelo modelo configurado no Hermes.");
      setMenu(null);
    } catch (_error) {
      setHint("Não foi possível mudar o modo do Hermes. Estado anterior preservado.");
    } finally {
      setTypedSwitching(false);
    }
  };

  const submitMessage = async event => {
    event?.preventDefault();
    if (sending) return;
    const message = value.trim();
    if (!message) {
      setHint("Digite sua mensagem.");
      return;
    }
    setMessages(previous => [...previous, { role: "Você", content: message }]);
    setValue("");
    setSlashDismissed(false);
    setSlashIndex(0);
    inputRef.current?.focus();
    if (!nativeChat) {
      setHint("Prévia web: mensagem local, sem envio ao Hermes.");
      return;
    }
    setSending(true);
    setHint("Consultando o Hermes em modo somente conversa…");
    try {
      const reply = await invoke("hermes_chat_reply", { message });
      if (typeof reply !== "string" || !reply.trim()) throw new Error("HERMES_CHAT_EMPTY_RESPONSE");
      setMessages(previous => [...previous, { role: "Hermes", content: reply.trim() }]);
      setHint("Resposta real do Hermes · sem ferramentas locais.");
    } catch (error) {
      const raw = typeof error === "string" ? error : error?.message || "";
      const code = /^HERMES_[A-Z0-9_]+$/.test(raw) ? raw : "HERMES_CHAT_FAILED";
      setMessages(previous => [...previous, { role: "Sistema", content: "Hermes não respondeu (" + code + ")." }]);
      setHint("Falha de comunicação com o Hermes; nenhuma resposta simulada.");
    } finally {
      if (nativeChat) {
        try {
          const current = await invoke("hermes_typed_mode", { enabled: null });
          setTypedMode(current === true);
          try { window.localStorage.setItem("centraldark.hermes.typedMode", String(current === true)); } catch (_error) { /* nonessential */ }
        } catch (_error) {
          setTypedMode(null);
        }
      }
      setSending(false);
    }
  };

  const completeSlash = command => {
    setValue(command);
    setSlashIndex(0);
    setSlashDismissed(true);
    setHint("");
    inputRef.current?.focus();
  };

  const keyComposer = event => {
    if (event.nativeEvent.isComposing) return;
    if (slashMatches.length > 0) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setSlashIndex(current => (current + 1) % slashMatches.length);
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setSlashIndex(current => (current - 1 + slashMatches.length) % slashMatches.length);
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        setSlashDismissed(true);
        return;
      }
      if ((event.key === "Enter" && !event.shiftKey) || event.key === "Tab") {
        event.preventDefault();
        completeSlash(slashMatches[activeSlashIndex].command);
        return;
      }
    }
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submitMessage();
    }
  };
  const launch = async () => {
    try {
      const result = await openDesktop();
      setLaunchState(result?.ready
        ? "CENTRALDARK · OS aberto."
        : "Abertura solicitada no aplicativo existente.");
    } catch (error) {
      setLaunchState(error?.message || "Não foi possível abrir o sistema.");
    }
  };

  return <section className="cdos-chat" aria-label="Conversa CENTRALDARK · OS">
    <div className="cdos-chat-hero">
      <span className="cdos-eyebrow">CENTRALDARK · CONVERSA</span>
      {!compact && <><h1>Como posso ajudar?</h1><p>Converse com a CentralDark · OS.</p></>}
    </div>

    <div ref={messagesRef} className="cdos-chat-messages" role="log" aria-live="polite" aria-label="Mensagens da conversa">
      {messages.map((message, index) =>
        <article key={index} className={"cdos-chat-bubble" + (message.role === "Hermes" ? " is-hermes" : message.role === "Sistema" ? " is-system" : "")}>
          <strong>{message.role}</strong>
          <p>{message.content}</p>
        </article>)}
      {sending && nativeChat && <article className="cdos-chat-bubble is-hermes is-pending" role="status" aria-label="Hermes aguardando resposta">
        <strong>Hermes</strong>
        <span className="cdos-chat-pending-line">
          <span>Preparando resposta</span>
          <span className="cdos-chat-pending-dots" aria-hidden="true"><i /><i /><i /></span>
          <small className="cdos-chat-pending-time" aria-hidden="true">{waitSeconds}s</small>
        </span>
      </article>}
    </div>

    <div className="cdos-chat-bottom" ref={composerRef}>
      <form className="cdos-chat-compose" onSubmit={submitMessage}>
        {slashMatches.length > 0 && <div id="cdos-chat-slash-menu" className="cdos-chat-slash-menu"
          role="listbox" aria-label="Atalhos de comandos do Hermes">
          <div className="cdos-chat-slash-header">
            <strong>Comandos do Hermes</strong>
            <small>↑ ↓ navegar · Enter inserir</small>
          </div>
          {slashMatches.map((item, index) =>
            <button key={item.command} id={"cdos-chat-slash-" + index}
              type="button" role="option" aria-selected={index === activeSlashIndex}
              onMouseDown={event => event.preventDefault()}
              onClick={() => completeSlash(item.command)}>
              <span className="cdos-chat-slash-item">
                <code>{item.command}</code>
                <small>{item.label} · {item.description}</small>
              </span>
              {index === activeSlashIndex && <span className="cdos-chat-slash-enter" aria-hidden="true">↵</span>}
            </button>)}
          <div className="cdos-chat-slash-footer">Selecione e pressione Enter novamente para executar.</div>
        </div>}
        <textarea ref={inputRef} aria-label="Sua mensagem"
          placeholder="Escreva uma mensagem..." value={value} rows={3}
          aria-haspopup="listbox" aria-expanded={slashMatches.length > 0}
          aria-controls={slashMatches.length > 0 ? "cdos-chat-slash-menu" : undefined}
          aria-activedescendant={slashMatches.length > 0 ? "cdos-chat-slash-" + activeSlashIndex : undefined}
          aria-autocomplete="list"
          onChange={event => {
            setValue(event.target.value);
            setHint("");
            setSlashDismissed(false);
            setSlashIndex(0);
            if (event.target.value.startsWith("/")) setMenu(null);
          }}
          onKeyDown={keyComposer} />
        <div className="cdos-chat-toolbar">
          <div className="cdos-chat-approval">
            <button type="button" className="cdos-chat-approval-trigger"
              title="Como as ações devem ser aprovadas"
              aria-haspopup="menu" aria-expanded={menu === "approval"}
              onClick={() => setMenu(previous => previous === "approval" ? null : "approval")}>
              <ShieldCheck size={17} aria-hidden="true" />
              <span className="cdos-chat-approval-label">{approval}</span>
              <ChevronDown size={15} aria-hidden="true" />
            </button>
            {menu === "approval" && <div role="menu" className="cdos-chat-approval-menu"
                aria-label="Como as ações são aprovadas">
              <div className="cdos-chat-menu-title">Como as ações devem ser aprovadas?</div>
              {CHAT_APPROVALS.map(item => {
                const Icon = item.Icon;
                return <button key={item.name} type="button" role="menuitemradio"
                  aria-checked={approval === item.name}
                  className={item.name === "Acesso completo" ? "cdos-approval-unrestricted" : ""}
                  onClick={() => {
                    setApproval(item.name);
                    setMenu(null);
                    setHint("Modo selecionado nesta interface; nenhuma permissão real foi alterada.");
                  }}>
                  <Icon size={19} aria-hidden="true" className="cdos-approval-option-icon" />
                  <span className="cdos-approval-option-copy">
                    <strong>{item.name}</strong>
                    <small>{item.description}</small>
                  </span>
                  {approval === item.name && <Check size={17} aria-hidden="true" className="cdos-chat-check" />}
                </button>;
              })}
            </div>}
          </div>

          <div className="cdos-chat-actions">
            <div className="cdos-chat-intelligence">
              <button type="button" className="cdos-chat-intelligence-trigger"
                aria-haspopup="menu" aria-expanded={menu === "intelligence"}
                onClick={() => setMenu(previous => previous === "intelligence" ? null : "intelligence")}>
                Inteligência · <strong>{mode}</strong>
                {nativeChat && <span className="cdos-chat-typed-tag">{typedMode === true ? "Tipado" : typedMode === false ? "Normal" : "..."}</span>}
                <ChevronDown size={14} aria-hidden="true" />
              </button>
              {menu === "intelligence" && <div role="menu"
                  aria-label="Escolher nível de inteligência" className="cdos-chat-intelligence-menu">
                <div className="cdos-chat-menu-title">Inteligência</div>
                {CHAT_INTELLIGENCE.map(option =>
                  <button type="button" role="menuitemradio" key={option}
                    aria-checked={mode === option}
                    onClick={() => {
                      setMode(option);
                      setMenu(null);
                      setHint("Nível de inteligência selecionado nesta interface.");
                    }}>
                    <span>{option}</span>
                    {mode === option && <Check size={16} aria-hidden="true" className="cdos-chat-check" />}
                  </button>)}
                <div className="cdos-chat-menu-divider" />
                <div className="cdos-chat-menu-title">Modelos internos</div>
                {[
                  { label: "Hermes Normal", desc: "Conversa com o modelo configurado.", enabled: false },
                  { label: "Hermes Tipado", desc: "Comandos locais primeiro; IA como fallback.", enabled: true }
                ].map(option =>
                  <button type="button" role="menuitemradio" key={option.label}
                    aria-checked={typedMode === option.enabled}
                    disabled={!nativeChat || sending || typedSwitching}
                    onClick={() => void selectHermesMode(option.enabled)}>
                    <span className="cdos-approval-option-copy">
                      <strong>{option.label}</strong>
                      <small>{option.desc}</small>
                    </span>
                    {typedMode === option.enabled && <Check size={16} aria-hidden="true" className="cdos-chat-check" />}
                  </button>)}
                <div className="cdos-chat-model-managed">
                  {nativeChat
                    ? "Alterna o dispatcher do Hermes; não muda o modelo de IA nem as permissões."
                    : "Disponível somente no aplicativo nativo."}
                </div>
              </div>}
            </div>
            <button type="button" className="cdos-chat-icon-btn"
              aria-label="Microfone" title="Configurações de áudio do Jarvis"
              aria-expanded={onAudioSettings ? audioSettingsOpen : undefined}
              onClick={onAudioSettings || (() => setHint("Microfone não conectado. Nenhum áudio foi capturado."))}>
              <Mic size={19} aria-hidden="true" />
            </button>
            <button type={value.trim() ? "submit" : "button"}
              className={"cdos-chat-send" + (value.trim() ? " has-text" : "")}
              aria-label={value.trim() ? nativeChat ? "Enviar mensagem ao Hermes" : "Adicionar mensagem local" : jarvisMic?.active ? "Desligar microfone do Jarvis" : "Ligar microfone do Jarvis"}
              title={value.trim() ? nativeChat ? "Enviar ao Hermes (somente conversa)" : "Adicionar mensagem local" : jarvisMic?.active ? "Desligar Jarvis (captura local)" : "Ligar Jarvis (captura local)"}
              aria-pressed={!value.trim() && onVoiceToggle ? Boolean(jarvisMic?.active) : undefined}
              disabled={sending || (!value.trim() && Boolean(jarvisMic?.busy))}
              onClick={!value.trim() ? (onVoiceToggle || (() => setHint("Voz não conectada. Nenhuma gravação iniciada."))) : undefined}>
              {value.trim() ? <ArrowUp size={19} aria-hidden="true" /> : jarvisMic?.active ?
                <MicOff size={20} aria-hidden="true" /> : <AudioLines size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
        {hint && <div className="cdos-chat-hint" role="status">{hint}</div>}
      </form>
      <div className="cdos-chat-caption">
        <span role="status">{jarvisMic?.busy ? "Aguardando permissão do microfone do Jarvis." : jarvisMic?.active ? "Jarvis ouvindo neste dispositivo · sem envio ao Hermes." : jarvisMic?.error ? jarvisMic.error : (nativeChat ? sending ? "Hermes respondendo · somente texto, sem ferramentas." : "Hermes: conversa nativa de teste · sem ferramentas locais." : "Prévia web: mensagens locais, sem envio ao Hermes.")}</span>
        {openDesktop && <button type="button" className="cdos-chat-open-agent" onClick={launch}>
          Abrir CENTRALDARK · OS <ExternalLink size={13} aria-hidden="true" />
        </button>}
      </div>
      {launchState && <small className="cdos-chat-launch-state" role="status">{launchState}</small>}
    </div>
  </section>;
}
