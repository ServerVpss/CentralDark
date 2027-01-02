import './jarvis-page.css'

import { Tip, host, useValue, type PluginStorage } from '@hermes/plugin-sdk'
import { AlertTriangle, ArrowUp, AudioLines, Check, CheckCircle2, ChevronDown, ExternalLink, Mic, MicOff, Network, Settings2, ShieldCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent as ReactKeyboardEvent } from 'react'

import { ReferenceTopTools } from './followup-reference'
import { type JarvisMicControl, JarvisParticleOrb } from './JarvisParticleOrb'
import { JarvisTerminalCanvas } from './jarvis-terminal-canvas'
import { useJarvisChat } from './jarvis-chat-connection'

// CentralDark visual chat, attached to the native canonical JARVIS Bot Chat.
const CHAT_INTELLIGENCE = ["Instantânea", "Média", "Alta"];
const CHAT_APPROVALS = [
  { name: "Solicitar aprovação", description: "Sempre pedir aprovação para editar arquivos externos e usar a internet", Icon: ShieldCheck },
  { name: "Aprovar por mim", description: "Solicitar aprovação apenas para ações detectadas como potencialmente inseguras", Icon: CheckCircle2 },
  { name: "Acesso completo", description: "Acesso irrestrito à internet e a qualquer arquivo no seu computador", Icon: AlertTriangle },
  { name: "Personalizado", description: "Usa as permissões definidas em config.toml", Icon: Settings2 }
];

function Chat({ canvasMode, storage }: { canvasMode: boolean; storage:PluginStorage }) {
  const connectionScope=useValue(host.state.connectionId) ?? host.activeConnectionId() ?? "local";
  const [value, setValue] = useState("");
  const connection = useJarvisChat();
  const messages = connection.messages;
  const [mode, setMode] = useState("Instantânea");
  const [approval, setApproval] = useState("Personalizado");
  const [menu, setMenu] = useState<"approval" | "intelligence" | null>(null);
  const [hint, setHint] = useState("");
  const [launchState, setLaunchState] = useState("");
  const [audioSettingsOpen, setAudioSettingsOpen] = useState(false);
  const jarvisControl = useRef<JarvisMicControl>(null);
  const [jarvisMic, setJarvisMic] = useState({ active: false, busy: false, error: "" });
  const onAudioSettings = () => setAudioSettingsOpen(open => !open);
  const onVoiceToggle = () => void jarvisControl.current?.toggleMicrophone();
  const composerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!menu) {return undefined;}
    const closeOutside = (event: PointerEvent) => {
      if (!(event.target instanceof Node && composerRef.current?.contains(event.target))) {setMenu(null);}
    };
    const closeEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") {return;}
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

  const submitNative = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    const message = value.trim();
    if (!message || !connection.connected || connection.sending) return;
    if (await connection.send(message)) { setValue(current => current === value ? "" : current); setHint(""); }
    inputRef.current?.focus();
  };

  const keyComposer = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submitNative();
    }
  };

  const launch = async () => {
    try {
      const result = await connection.openNative();
      setLaunchState(result?.ready
        ? "CENTRALDARK · OS aberto."
        : "Abertura solicitada no aplicativo existente.");
    } catch (error) {
      setLaunchState((error instanceof Error ? error.message : "") || "Não foi possível abrir o sistema.");
    }
  };

  return <section aria-label="Conversa CENTRALDARK · OS" className="cdos-chat" data-cdos-conversation="halo" data-canvas-mode={canvasMode}>
    <div className="cdos-chat-hero"><div className="cdos-chat-hero-content">
      <span className="cdos-eyebrow">CENTRALDARK · CONVERSA</span>
      <h1>Como posso ajudar?</h1>
      <p>Converse com a CentralDark · OS.</p>
    </div></div>

    <div className="cdos-chat-stage" data-has-messages={messages.length > 0}>
    <div aria-label="Mensagens da conversa" aria-live="polite" className="cdos-chat-messages" role="log" hidden={canvasMode}>
      {[...messages, ...(connection.stream ? [{role:"JARVIS", content:connection.stream}] : [])].map((message, index) =>
        <article className="cdos-chat-bubble" key={index}>
          <strong>{message.role}</strong>
          <p>{message.content}</p>
        </article>)}
    </div>
    {canvasMode && <JarvisTerminalCanvas key={connectionScope} scope={connectionScope} storage={storage} jarvisConnected={connection.connected} jarvisRows={connection.rows} jarvisOutput={connection.stream || messages.filter(m => m.role === "JARVIS").at(-1)?.content || ""} />}
    <aside aria-label="Orbe e configurações de áudio" className="remote-orb-area">
      <JarvisParticleOrb controlRef={jarvisControl} interactive onMicStateChange={setJarvisMic} showSettings={audioSettingsOpen} size={175} />
    </aside>
    </div>

    <div className="cdos-chat-bottom-row">
    <div className="cdos-chat-bottom" ref={composerRef}>
      <form className="cdos-chat-compose" onSubmit={submitNative}>
        <textarea aria-label="Sua mensagem" onChange={event => { setValue(event.target.value); setHint(""); }}
          onKeyDown={keyComposer} placeholder="Escreva uma mensagem..." ref={inputRef}
          rows={3}
          value={value} />
        <div className="cdos-chat-toolbar">
          <div className="cdos-chat-approval">
            <Tip label="Como as ações devem ser aprovadas"><button aria-expanded={menu === "approval"} aria-haspopup="menu"
              className="cdos-chat-approval-trigger"
              onClick={() => setMenu(previous => previous === "approval" ? null : "approval")}
              type="button">
              <ShieldCheck aria-hidden="true" size={17} />
              <span className="cdos-chat-approval-label">{approval}</span>
              <ChevronDown aria-hidden="true" size={15} />
            </button></Tip>
            {menu === "approval" && <div aria-label="Como as ações são aprovadas" className="cdos-chat-approval-menu"
                role="menu">
              <div className="cdos-chat-menu-title">Como as ações devem ser aprovadas?</div>
              {CHAT_APPROVALS.map(item => {
                const Icon = item.Icon;
                return <button aria-checked={approval === item.name} className={item.name === "Acesso completo" ? "cdos-approval-unrestricted" : ""} key={item.name}
                  onClick={() => {
                    setApproval(item.name);
                    setMenu(null);
                    setHint("Modo selecionado nesta interface; nenhuma permissão real foi alterada.");
                  }}
                  role="menuitemradio"
                  type="button">
                  <Icon aria-hidden="true" className="cdos-approval-option-icon" size={19} />
                  <span className="cdos-approval-option-copy">
                    <strong>{item.name}</strong>
                    <small>{item.description}</small>
                  </span>
                  {approval === item.name && <Check aria-hidden="true" className="cdos-chat-check" size={17} />}
                </button>;
              })}
            </div>}
          </div>

          <div className="cdos-chat-actions">
            <div className="cdos-chat-intelligence">
              <button aria-expanded={menu === "intelligence"} aria-haspopup="menu"
                className="cdos-chat-intelligence-trigger" onClick={() => setMenu(previous => previous === "intelligence" ? null : "intelligence")}
                type="button">
                Inteligência · <strong>{mode}</strong>
                <ChevronDown aria-hidden="true" size={14} />
              </button>
              {menu === "intelligence" && <div aria-label="Escolher nível de inteligência"
                  className="cdos-chat-intelligence-menu" role="menu">
                <div className="cdos-chat-menu-title">Inteligência</div>
                {CHAT_INTELLIGENCE.map(option =>
                  <button aria-checked={mode === option} key={option} onClick={() => {
                      setMode(option);
                      setMenu(null);
                      setHint("Nível de inteligência selecionado nesta interface.");
                    }}
                    role="menuitemradio"
                    type="button">
                    <span>{option}</span>
                    {mode === option && <Check aria-hidden="true" className="cdos-chat-check" size={16} />}
                  </button>)}
                <div className="cdos-chat-menu-divider" />
                <div className="cdos-chat-menu-title">Modelos internos</div>
                <div className="cdos-chat-model-managed">Gerenciados pelo Hermes</div>
              </div>}
            </div>
            <Tip label="Configurações de áudio do Jarvis"><button aria-expanded={audioSettingsOpen} aria-label="Microfone"
              className="cdos-chat-icon-btn" onClick={onAudioSettings || (() => setHint("Microfone não conectado. Nenhum áudio foi capturado."))}
              type="button">
              <Mic aria-hidden="true" size={19} />
            </button></Tip>
            <Tip label={value.trim() ? "Enviar mensagem ao JARVIS" : jarvisMic?.active ? "Desligar Jarvis (captura local)" : "Ligar Jarvis (captura local)"}><button aria-label={value.trim() ? "Enviar mensagem ao JARVIS" : jarvisMic?.active ? "Desligar microfone do Jarvis" : "Ligar microfone do Jarvis"}
              aria-pressed={!value.trim() ? Boolean(jarvisMic?.active) : undefined}
              className={"cdos-chat-send" + (value.trim() ? " has-text" : "")}
              disabled={value.trim() ? !connection.connected || connection.sending : Boolean(jarvisMic?.busy)}
              onClick={!value.trim() ? (onVoiceToggle || (() => setHint("Voz não conectada. Nenhuma gravação iniciada."))) : undefined}
              type={value.trim() ? "submit" : "button"}>
              {value.trim() ? <ArrowUp aria-hidden="true" size={19} /> : jarvisMic?.active ?
                <MicOff aria-hidden="true" size={20} /> : <AudioLines aria-hidden="true" size={20} />}
            </button></Tip>
          </div>
        </div>
        {hint && <div className="cdos-chat-hint" role="status">{hint}</div>}
      </form>
      <div className="cdos-chat-caption">
        <span role="status">{jarvisMic?.busy ? "Aguardando permissão do microfone do Jarvis." : jarvisMic?.active ? "Jarvis ouvindo neste dispositivo · voz sem envio ao Hermes." : jarvisMic?.error ? jarvisMic.error : connection.state}</span>{!connection.connected && <button className="cdos-chat-open-agent" type="button" onClick={connection.retry}>Reconectar</button>}
        <button className="cdos-chat-open-agent" onClick={launch} type="button">
          Abrir chat nativo de JARVIS <ExternalLink aria-hidden="true" size={13} />
        </button>
      </div>
      {launchState && <small className="cdos-chat-launch-state" role="status">{launchState}</small>}
    </div>
    </div>
  </section>;
}

export function JarvisPage({onSearch,storage}:{onSearch:()=>void;storage:PluginStorage}) {
  const [accent, setAccent] = useState("default");
  const [canvasMode, setCanvasMode] = useState(false);
  return <section aria-label="SEGREDO AGENTE/JARVIS" className="cdos-followup-preview cdos-jarvis-preview" data-page-surface="">
    <main className="cdos-page" data-pele-cockpit={accent}>
      <header className="cdos-breadcrumb"><span>CENTRALDARK</span><b>/</b><strong>NOVO CHAT</strong><Tip label={canvasMode ? "Voltar à conversa" : "Ativar modo Canvas"}><button type="button" className="cdos-canvas-toggle" aria-pressed={canvasMode} aria-label={canvasMode ? "Desativar modo Canvas" : "Ativar modo Canvas"} onClick={() => setCanvasMode(on => !on)}><Network size={16} aria-hidden="true"/><span>Canvas</span><i aria-hidden="true"/></button></Tip><ReferenceTopTools accent={accent} onAccent={setAccent} onSearch={onSearch}/></header>
      <div className="cdos-page-body"><Chat canvasMode={canvasMode} storage={storage} /></div>
    </main>
  </section>;
}
