/* #OBSERVACOES#
 * @owner: centraldark-jarvis-visual
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T11:26:09.615Z
 * @escopo: Compositor, mensagens, rolagem e cartões
 * @implementado: Layout e responsividade; permanece a mesma interface. Separação de renderizações e projeções coesas, mantendo DOM e handlers nativos.
 * @pendente: CI oficial do candidato final.
 * @estado: CC 34/46/70→19/13/19, 32/32 testes.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */

import { Codicon, CyclingPlaceholder, DictationStrip, host, MessageTextContent, NativeChatStatusGlyph, NativeDictationTranscript, NativeSessionApprovals, NativeSessionControls, NativeSessionVoice, type NativeSessionVoiceActivity, NativeToolDetails, NativeToolFullDetails, NativeVoiceCaptionLines, SentAttachmentRows, Tip, type TranscriptActivityPart, useElapsedSeconds, useNativeSessionTimeline, useNativeTranscriptReadAloud } from '@hermes/plugin-sdk'
import { ArrowUp, ChevronDown, ExternalLink, Image as ImageIcon, Mic, MicOff, Paperclip, Plus, Settings2, Square, Volume2, X } from 'lucide-react'
import { Fragment, useEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent as ReactKeyboardEvent } from 'react'

import { ReferenceTopTools } from './followup-reference'
import { useJarvisChat } from './jarvis-chat-connection'
import { useJarvisNativeVoice } from './jarvis-native-voice'
import { JarvisParticleOrb } from './JarvisParticleOrb'

// Native canonical JARVIS Bot Chat via the existing SDK.
const drafts: Map<string, string> = import.meta.hot?.data?.jarvisDrafts ?? new Map<string, string>()
if (import.meta.hot?.data) { import.meta.hot.data.jarvisDrafts = drafts }

type ToolActivity = Omit<Extract<TranscriptActivityPart, { type: 'tool' }>, 'type'> & { startedAt?: number; completedAt?: number }
const TOOL_STATUS: Record<string, string> = { running: 'Executando', success: 'Executado', error: 'Falhou', warning: 'Atenção', notice: 'Aviso', unavailable: 'Resultado indisponível' };

function JarvisToolCard({ tool, sessionKey, target, messageId, fallback }: { tool: ToolActivity; sessionKey: string | null; target: ReturnType<typeof useJarvisChat>["nativeTarget"]; messageId?: string; fallback?: ReturnType<typeof useJarvisChat>["nativeTranscriptReceipt"] }) {
  const running = tool.status === 'running';
  const seconds = useElapsedSeconds(running && tool.startedAt !== undefined, `${sessionKey ?? 'unknown'}:${tool.id}`, tool.startedAt);
  const duration = tool.duration ?? (running && tool.startedAt !== undefined ? `${seconds}s` : undefined);
  const content = tool.stdout || tool.stderr || tool.output;
  const canExpand = Boolean(tool.command || content || tool.exitCode !== undefined || tool.publicDetails || tool.detailsInNativeChat);
  const label = TOOL_STATUS[tool.status] ?? tool.status;
  const title = tool.command || tool.title || tool.name;
  const identity = title === 'tool_call' ? 'Ferramenta sem identificação' : title;
  const glyph = running ? 'working' : tool.status === 'success' ? 'done' : tool.status === 'error' ? 'failed' : 'needs-input';
  const renderSummary = () => (
    <summary aria-label={`${label} · ${identity}`}>
      <span className="cdos-chat-tool-icon"><Codicon name={tool.icon || 'tools'} size={16} /></span>
      <span className="cdos-chat-tool-identity"><span className="cdos-chat-tool-title">{identity}</span>{tool.name && tool.name !== title && tool.name !== 'tool_call' && <small className="cdos-tool-exact-name">{tool.name}</small>}</span>
      <span className="cdos-chat-tool-status" data-status={tool.status}><NativeChatStatusGlyph state={glyph} /><span>{label}</span></span>
      {duration && <small aria-live="off" className="cdos-chat-tool-duration">{duration}</small>}
      {canExpand && <ChevronDown aria-hidden="true" className="cdos-chat-tool-chevron" size={14}/>}
    </summary>
  );
  const renderBody = () => (
    <div className="cdos-chat-tool-body">
      {tool.command && <div className="cdos-chat-tool-command"><code>$ {tool.command}</code>{tool.exitCode !== undefined && <span data-exit-code={tool.exitCode}>exit {tool.exitCode}</span>}</div>}
      {tool.stdout && <pre>{tool.stdout}</pre>}{tool.stderr && <pre aria-label="Saída de erro">{tool.stderr}</pre>}{tool.output && !tool.stdout && !tool.stderr && <pre>{tool.output}</pre>}
      <NativeToolDetails tool={tool} />
      <NativeToolFullDetails fallback={fallback} messageId={messageId} sourceCallId={tool.sourceCallId??tool.id} target={target} toolId={tool.id} />
      {!canExpand && <small>{label}</small>}
    </div>
  );
  return <details className="cdos-chat-tool" data-status={tool.status} data-tool-id={tool.id}>
    {renderSummary()}

    {renderBody()}
  </details>
}

export function JarvisConversation({ connection, speech, voiceActivity }: { connection: ReturnType<typeof useJarvisChat>; speech: ReturnType<typeof useNativeTranscriptReadAloud>; voiceActivity: NativeSessionVoiceActivity }) {
  const waitSeconds = useElapsedSeconds(connection.waiting && connection.waitSince !== null, connection.sessionKey ?? undefined, connection.waitSince ?? undefined);
  const native = useNativeSessionTimeline(connection.nativeTarget);
  const persisted = connection.timeline;
  const projectTimeline = () => {
    // Keep verified history when a native slice has not yet loaded it. Once it
    // overlaps the latest durable row, the native state owns the active turn.
    const durableTail = persisted.at(-1);
    const nativeIds = new Set(native?.messages.map(message => message.id) ?? []);
    const coversHistory = Boolean(native?.messages.length && (persisted.length > 0 ? persisted.every(message => nativeIds.has(message.id)) : native.hydratedLatestPage));
    // A bounded native page may drop older rows. Only append after one exact
    // durable anchor; never discard the confirmed prefix or guess on text.
    const anchorIndex = durableTail && native ? native.messages.findIndex(row=>row.id===durableTail.id) : -1;
    const hasNative = coversHistory || anchorIndex >= 0;
    const timeline = native && coversHistory ? native.messages : native && durableTail && anchorIndex>=0 ? [...persisted.slice(0,-1),...native.messages.slice(anchorIndex)] : persisted;
    return { hasNative, timeline };
  };
  const {hasNative,timeline}=projectTimeline();
  const captionTarget = connection.nativeTarget && connection.sessionKey ? {...connection.nativeTarget,bindingKey:connection.sessionKey} : null;
  const nativeBusy = Boolean(hasNative && native && (native.busy || native.awaitingResponse));
  const voiceStatus = voiceActivity.active ? ({ connecting:'Conectando voz…', transcribing:'Transcrevendo sua fala…', thinking:'Preparando resposta…', speaking:'Respondendo por voz…', idle:'', listening:'' }[voiceActivity.status]) : '';
  const visibleTools = timeline.flatMap(message=>message.parts.filter(part=>part.type==='tool'));
  const storedToolIds = new Set(visibleTools.filter(part=>part.status!=='unavailable' && part.status!=='running').map(part=>part.id));
  const expandedSources = new Set(visibleTools.filter(part=>part.sourceCallId && part.id!==part.sourceCallId).map(part=>part.sourceCallId));
  const qualifiedLive = connection.liveTools.filter(tool => !storedToolIds.has(tool.id) && !(tool.id===tool.sourceCallId && expandedSources.has(tool.sourceCallId)));
  const liveById = new Map(qualifiedLive.map(tool => [tool.id, tool]));
  const displayedIds = new Set(visibleTools.map(part=>part.id));
  const pendingTools = qualifiedLive.filter(tool => !displayedIds.has(tool.id));
  const liveExpanded = new Set(qualifiedLive.filter(tool=>tool.sourceCallId && tool.id!==tool.sourceCallId).map(tool=>tool.sourceCallId));
  const projectProgress = () => {
    const lastMessage = connection.messages.at(-1);
    const lastProjected = timeline.at(-1);
    const lastProjectedText = lastProjected?.parts.filter(part => part.type === 'text').map(part => part.text).join('\n');
    const optimistic = !hasNative && timeline.length > 0 && lastMessage?.role === 'Você' && !(lastProjected?.role === 'user' && lastProjectedText === lastMessage.content) ? lastMessage : null;
    const stream = !hasNative && connection.stream && !(lastProjected?.role === 'assistant' && lastProjectedText === connection.stream) ? connection.stream : '';
    const progressLabel = voiceStatus || (connection.waiting ? `Aguardando ${connection.waitModel || 'Hermes'}` : connection.thinking ? 'Preparando resposta…' : nativeBusy && lastProjected?.role!=='assistant' ? 'Processando…' : '');
    return {optimistic,stream,progressLabel};
  };
  const {optimistic,stream,progressLabel}=projectProgress();
  const renderLiveTurn = () => (
    (progressLabel || pendingTools.length > 0 || stream) && <article className="cdos-chat-bubble cdos-chat-live" data-author="assistant" key="live-turn"><strong>JARVIS</strong>
      {progressLabel && <div aria-label={progressLabel} aria-live="polite" className="cdos-chat-progress" role="status"><NativeChatStatusGlyph state="working" /><span>{progressLabel}</span>{connection.waiting && connection.waitSince !== null && <small aria-live="off">{waitSeconds}s</small>}</div>}
      {pendingTools.map(tool => <JarvisToolCard fallback={connection.nativeTranscriptReceipt} key={tool.id} sessionKey={connection.sessionKey} target={connection.nativeTarget} tool={tool}/>)}
      {stream && <div className="cdos-chat-markdown"><MessageTextContent media={false} previewOnly text={stream} /></div>}
    </article>
  );
  return <>
    <NativeVoiceCaptionLines className="cdos-chat-voice-caption" fallbackMessages={persisted} placement="opening" target={captionTarget} />
    {timeline.length ? timeline.map((message,index) => {
      const prompt = message.role === 'user' ? message : timeline.slice(0,index).findLast(row=>row.role==='user');
      const endOfAnswer = index===timeline.length-1 || timeline[index+1].role==='user';
      return <Fragment key={message.id}><article className="cdos-chat-bubble" data-author={message.role}>
      <div className="cdos-chat-message-head"><strong>{message.role === 'user' ? 'Você' : 'JARVIS'}</strong>
        {message.role === 'assistant' && message.parts.some(part => part.type === 'text') && !('pending' in message && message.pending) && speech.available &&
          <Tip label={speech.activeMessageId===message.id?'Parar leitura':'Ouvir resposta'}><button aria-label={speech.activeMessageId===message.id?'Parar leitura':'Ouvir resposta'} className="cdos-chat-read-aloud" data-playing={speech.activeMessageId===message.id} disabled={speech.busy && speech.activeMessageId!==message.id} onClick={()=>{if(speech.activeMessageId===message.id){speech.stop()}else{void speech.read(message.id)}}} type="button">
            {speech.activeMessageId===message.id?<Square aria-hidden="true" size={13}/>:<Volume2 aria-hidden="true" size={15}/>}
          </button></Tip>}
      </div>
      {message.role === 'user' && <SentAttachmentRows onOpenNative={connection.openNative} owner={connection.attachmentOwner} refs={message.attachmentRefs} withheldCount={message.withheldAttachmentCount}/> }
      {message.parts.filter(part=>part.type!=='tool'||!(part.name==='tool_call'&&part.id===part.sourceCallId&&liveExpanded.has(part.sourceCallId))).map(part => part.type === 'text' ? (message.role === 'user' ? <p key={part.id}>{part.text}</p> : <div className="cdos-chat-markdown" key={part.id}><MessageTextContent media={false} previewOnly text={part.text} /></div>) : part.type === 'reasoning' ? <small className="cdos-chat-thought" key={part.id}>{nativeBusy && index===timeline.length-1 ? 'Preparando resposta…' : 'Refletiu antes de responder'}</small> : <JarvisToolCard fallback={connection.nativeTranscriptReceipt} key={part.id} messageId={message.id} sessionKey={connection.sessionKey} target={connection.nativeTarget} tool={liveById.get(part.id) ?? part} />)}
    </article>
    {message.role==='user' && <NativeVoiceCaptionLines className="cdos-chat-voice-caption" fallbackMessages={persisted} messageId={message.id} placement="work" submissionId={message.submissionId} target={captionTarget} />}
    {endOfAnswer && prompt && <NativeVoiceCaptionLines className="cdos-chat-voice-caption" fallbackMessages={persisted} messageId={prompt.id} placement="after" submissionId={prompt.submissionId} target={captionTarget} />}
    </Fragment>}) : connection.messages.map((message,index) => <article className="cdos-chat-bubble" data-author={message.role === 'Você' ? 'user' : 'assistant'} key={`fallback:${index}`}><strong>{message.role}</strong>{message.role === 'Você' ? <p>{message.content}</p> : <div className="cdos-chat-markdown"><MessageTextContent media={false} previewOnly text={message.content} /></div>}</article>)}
    {optimistic && <article className="cdos-chat-bubble" data-author="user" key="pending-user"><strong>Você</strong><p>{optimistic.content}</p></article>}
    {renderLiveTurn()}

    <NativeSessionApprovals className="cdos-chat-native-approvals" target={connection.connected ? connection.nativeTarget : null} />
  </>
}

function Chat() {
  const [value, setValue] = useState("");
  const connection = useJarvisChat();
  const messages = connection.messages;
  const hasContent = Boolean(value.trim() || connection.attachments.length);
  const [placeholderTouched, setPlaceholderTouched] = useState(false);
  const [composing, setComposing] = useState(false);
  useEffect(() => { setPlaceholderTouched(false); setComposing(false); }, [connection.draftOwner]);
  useEffect(() => { setValue(drafts.get(connection.draftOwner) ?? ''); }, [connection.draftOwner]);
  const [menu, setMenu] = useState<"attachments" | null>(null);
  const [hint, setHint] = useState("");
  const [conversationVoice,setConversationVoice] = useState<NativeSessionVoiceActivity>({active:false,status:'idle'});
  const [launchState, setLaunchState] = useState("");
  const historyRef = useRef<HTMLDivElement>(null);
  const historyPinned = useRef(true);
  const [historyEdges, setHistoryEdges] = useState({top:false,bottom:false});
  // DOM scroll bookkeeping, not a mirror of reactive atom state.
  // eslint-disable-next-line hermes-desktop/no-atom-mirrored-ref
  useEffect(() => {
    const el = historyRef.current;
    const content = el?.querySelector('.cdos-chat-history');
    if (!el || !content) {return;}
    const measure = () => {
      const max = Math.max(0,el.scrollHeight - el.clientHeight);
      const top = el.scrollTop > 2, bottom = max - el.scrollTop > 2;
      historyPinned.current = max - el.scrollTop < 36;
      setHistoryEdges(previous => previous.top === top && previous.bottom === bottom ? previous : {top,bottom});
    };
    const resize = () => {
      if (historyPinned.current) {el.scrollTo({top:el.scrollHeight,behavior:'instant'});}
      measure();
    };
    el.addEventListener('scroll',measure,{passive:true});
    const observer = new ResizeObserver(resize);
    observer.observe(el); observer.observe(content); resize();
    return () => {el.removeEventListener('scroll',measure);observer.disconnect();};
  }, [connection.sessionKey]);
  const composerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [composerExpanded, setComposerExpanded] = useState(false);
  useEffect(() => {
    const input = inputRef.current;
    const form = input?.closest('form');
    const toolbar = form?.querySelector('.cdos-chat-toolbar');
    if (!input || !form || !toolbar) {return;}
    const context = document.createElement('canvas').getContext('2d');
    const measure = () => {
      if (!value) {setComposerExpanded(false); return;}
      if (value.includes('\n')) {setComposerExpanded(true); return;}
      const inputStyle = getComputedStyle(input), formStyle = getComputedStyle(form);
      const toolbarStyle = getComputedStyle(toolbar);
      const addWidth = form.querySelector('.cdos-chat-attachment-add')?.getBoundingClientRect().width ?? 0;
      const width = addWidth + Array.from(toolbar.children).reduce((sum, child) => sum + child.getBoundingClientRect().width, 0) + (Number.parseFloat(toolbarStyle.columnGap) || 0);
      const available = Math.max(0, form.clientWidth - width - (parseFloat(formStyle.paddingLeft) || 0) - (parseFloat(formStyle.paddingRight) || 0) - 12 - (parseFloat(inputStyle.paddingLeft) || 0) - (parseFloat(inputStyle.paddingRight) || 0));
      if (context) {context.font = inputStyle.font; setComposerExpanded(context.measureText(value).width > available);}
      else {setComposerExpanded(input.scrollHeight > 40);}
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(form); observer.observe(toolbar);
    return () => observer.disconnect();
  }, [value, connection.attachments.length]);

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

  const submitNative = async (event?: FormEvent<HTMLFormElement>, override?: string) => {
    event?.preventDefault();
    const submitted = override ?? value;
    const message = submitted.trim();
    if (conversationVoice.active || (override === undefined && voice.status !== 'idle')) {return;}
    if ((!message && !connection.attachments.length) || !connection.connected || connection.sending || connection.pickingAttachments) {return;}
    if (await connection.send(message)) {
      if (drafts.get(connection.draftOwner) === submitted) { drafts.delete(connection.draftOwner); }
      setValue(current => current === submitted ? "" : current);
      setHint("");
      inputRef.current?.focus();
    }
  };
  const appendDictation = (text: string) => {
    const previous = drafts.get(connection.draftOwner) ?? value;
    const next = [previous.trimEnd(),text.trim()].filter(Boolean).join(' ');
    drafts.set(connection.draftOwner,next); setValue(next); setPlaceholderTouched(true);
    return next;
  };
  const voice = useJarvisNativeVoice({draftOwner:connection.draftOwner,sessionKey:connection.sessionKey,
    connected:connection.connected,disabled:connection.sending||connection.pickingAttachments||conversationVoice.active,
    focusInput:()=>inputRef.current?.focus(), onTranscript:appendDictation,
    onTranscriptAndSend:text=>{void submitNative(undefined,appendDictation(text));}});
  const speechScope = connection.nativeTarget && connection.sessionKey ? { ...connection.nativeTarget, bindingKey: connection.sessionKey } : null;
  const speech = useNativeTranscriptReadAloud(speechScope, connection.connected && voice.status==='idle' && !connection.sending && !conversationVoice.active);
  // Sample existing source-owned meters only from the orb animation frame.
  const readOrbAudioLevel = () => conversationVoice.active
    ? (conversationVoice.status === "speaking" ? (conversationVoice.readOutputLevel?.() ?? 0) : 0)
    : speech.status === "speaking" ? (speech.readAudioLevel() ?? 0) : 0;
  const keyComposer = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    setPlaceholderTouched(true);
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void submitNative();
    }
  };

  const launch = async () => {
    try {
      if (connection.canOpenNew) { await connection.openNewNative(); return; }
      if (!connection.canOpenNative) { host.navigate('/connections'); return; }
      const result = await connection.openNative();
      setLaunchState(result?.ready
        ? "CENTRALDARK · OS aberto."
        : "Abertura solicitada no aplicativo existente.");
    } catch (error) {
      setLaunchState((error instanceof Error ? error.message : "") || "Não foi possível abrir o sistema.");
    }
  };

  const transportBlocked = !connection.connected || connection.sending || connection.pickingAttachments;
  const composerBlocked = transportBlocked || voice.status !== 'idle';
  const composerHint = connection.attachmentError || speech.error || hint;
  // Render these existing subtrees directly, keeping the native controls mounted at the same position.
  const renderToolbar = () => (
    <div className="cdos-chat-toolbar">
          <NativeSessionControls disabled={composerBlocked || conversationVoice.active} target={connection.nativeTarget}/>
          <div className="cdos-chat-actions">
            <Tip label="Configurações de voz"><button aria-label="Configurações de voz" className="cdos-chat-icon-btn cdos-chat-voice-settings" disabled={!voice.available || voice.status !== 'idle' || speech.busy || conversationVoice.active} onClick={voice.openVoiceSettings} type="button"><Settings2 aria-hidden="true" size={17}/></button></Tip>
            <Tip label={voice.status === 'recording' ? 'Parar ditado' : 'Ditar com Hermes'}><button aria-label={voice.status === 'recording' ? 'Parar ditado' : 'Ditar com Hermes'} aria-pressed={voice.status === 'recording'}
              className="cdos-chat-icon-btn" disabled={!voice.available || voice.status === 'transcribing' || connection.sending || connection.pickingAttachments || speech.busy || conversationVoice.active} onClick={voice.toggle} type="button">
              {voice.status === 'recording' ? <MicOff aria-hidden="true" size={19}/> : <Mic aria-hidden="true" size={19}/>}
            </button></Tip>
            {hasContent && !conversationVoice.active && <Tip label="Enviar ao JARVIS"><button aria-label="Enviar ao JARVIS" className="cdos-chat-send has-text" disabled={composerBlocked} type="submit"><ArrowUp aria-hidden="true" size={19}/></button></Tip>}
            <div className="cdos-chat-voice-host">
              <NativeSessionVoice className="cdos-chat-send" disabled={composerBlocked || speech.busy} focusInput={()=>inputRef.current?.focus()} onActivityChange={setConversationVoice} onParkText={appendDictation} showTrigger={!hasContent} target={speechScope}/>
            </div>
          </div>
        </div>
  );
  const renderInput = () => (
    <div className="cdos-chat-input-field">
        <CyclingPlaceholder agent="JARVIS" scopeKey={connection.draftOwner} stopped={placeholderTouched || connection.attachments.length > 0 || value.length > 0 || messages.length > 0 || connection.sending || Boolean(connection.stream) || voice.status !== 'idle'} visible={value.length === 0 && !composing && voice.status === 'idle'} />
        <textarea aria-label="Sua mensagem" onChange={event => { setPlaceholderTouched(true); setValue(event.target.value); drafts.set(connection.draftOwner, event.target.value); setHint(""); }}
          onCompositionEnd={() => setComposing(false)} onCompositionStart={() => { setComposing(true); setPlaceholderTouched(true); }} onKeyDown={keyComposer}
          onPointerDown={() => setPlaceholderTouched(true)} placeholder="Escreva uma mensagem..." ref={inputRef}
          rows={1}
          value={value} />
        </div>
  );
  const renderCaption = () => (
    <div className="cdos-chat-caption">
        <span role="status">{conversationVoice.active ? (conversationVoice.status === 'listening' ? 'Hermes ouvindo' : conversationVoice.status === 'speaking' ? 'Hermes falando' : conversationVoice.status === 'transcribing' ? 'Transcrevendo...' : conversationVoice.status === 'connecting' ? 'Conectando voz...' : 'Conversa por voz') : voice.status === 'recording' ? 'Hermes ouvindo' : voice.status === 'transcribing' ? 'Transcrevendo...' : connection.state}</span>{!connection.connected && connection.canRetry && <button className="cdos-chat-open-agent" onClick={connection.retry} type="button">Reconectar</button>}
        <button className="cdos-chat-open-agent" onClick={launch} type="button">
          {connection.canOpenNative ? "Abrir CENTRALDARK · OS" : connection.canOpenNew ? "Nova conversa Hermes" : "Abrir Conexões"} <ExternalLink aria-hidden="true" size={13} />
        </button>
      </div>
  );
  const renderAttachments = () => (
    connection.attachments.length > 0 && <div aria-label="Anexos selecionados" className="cdos-chat-attachment-list">
          {connection.attachments.map(item => <div className="cdos-chat-attachment-chip" data-state={item.state} key={item.id}>
            {item.kind === 'image' ? <ImageIcon aria-hidden="true" size={17}/> : <Paperclip aria-hidden="true" size={17}/>}
            <span><strong>{item.label}</strong><small>{item.state === 'uploading' ? 'Preparando...' : item.state === 'ready' ? 'Pronto' : item.state === 'error' ? 'Falhou' : 'Anexado'}</small></span>
            <button aria-label={`Remover ${item.label}`} disabled={connection.sending || connection.pickingAttachments} onClick={() => connection.removeAttachment(item.id)} type="button"><X aria-hidden="true" size={15}/></button>
          </div>)}
        </div>
  );
  const renderAttachmentAdd = () => (
    <div className="cdos-chat-attachment-add">
          <Tip label="Adicionar"><button aria-expanded={menu === 'attachments'} aria-haspopup="menu" aria-label="Adicionar" className="cdos-chat-icon-btn cdos-chat-attach-trigger" disabled={transportBlocked || conversationVoice.active} onClick={() => setMenu(previous => previous === 'attachments' ? null : 'attachments')} type="button"><Plus aria-hidden="true" size={20}/></button></Tip>
          {menu === 'attachments' && <div aria-label="Adicionar" className="cdos-chat-attachment-menu" role="menu">
            <div className="cdos-chat-menu-title">Adicionar</div>
            <button onClick={() => {setMenu(null); void connection.pickAttachments();}} role="menuitem" type="button"><Paperclip aria-hidden="true" size={17}/><span>Adicionar fotos e arquivos</span></button>
          </div>}
        </div>
  );
  const renderOrb = () => (
    <aside aria-label="Orbe e configurações de áudio" className="remote-orb-area">
      <JarvisParticleOrb interactive nativeActivity={conversationVoice.active ? (conversationVoice.status === 'listening' ? 'listening' : conversationVoice.status === 'speaking' ? 'speaking' : 'processing') : speech.status === 'speaking' ? 'speaking' : voice.orbMode} nativeAudioLevel={readOrbAudioLevel} nativeVoiceOnly size={175} />
    </aside>
  );
  return <section aria-label="Conversa CENTRALDARK · OS" className="cdos-chat" data-cdos-conversation="halo">
    <div className="cdos-chat-hero">
      <span className="cdos-eyebrow">CENTRALDARK · CONVERSA</span>
      <h1>Como posso ajudar?</h1>
      <p>Converse com a CentralDark · OS.</p>
    </div>

    <div className="cdos-chat-stage" data-has-messages={messages.length > 0 || Boolean(connection.stream)}>
    <div className="cdos-chat-history-shell" data-fade-bottom={historyEdges.bottom} data-fade-top={historyEdges.top}>
      <div aria-label="Mensagens da conversa" aria-live="polite" className="cdos-chat-messages" ref={historyRef} role="log" tabIndex={0}>
        <div className="cdos-chat-history"><JarvisConversation connection={connection} speech={speech} voiceActivity={conversationVoice} /></div>
      </div>
    </div>
    {renderOrb()}

    </div>

    <div className="cdos-chat-bottom-row">
    <div className="cdos-chat-bottom" ref={composerRef}>
      <form className="cdos-chat-compose" data-dictating={voice.status !== 'idle'} data-expanded={composerExpanded || voice.status !== 'idle'} data-portal-composer="" data-voice-active={conversationVoice.active} onSubmit={submitNative}>
        {renderAttachments()}

        {renderAttachmentAdd()}
        {renderInput()}
        {voice.status !== 'idle' && <div className="cdos-chat-native-dictation" data-slot="jarvis-dictation">
          <NativeDictationTranscript live={voice.status === 'recording'} partial={voice.activity.partial}/>
          <DictationStrip activity={voice.activity} cancel={voice.cancel} onStop={voice.toggle} onStopAndSend={voice.stopAndSend}/>
        </div>}
        {renderToolbar()}

        {composerHint && <div className="cdos-chat-hint" role="status">{composerHint}</div>}
      </form>
      {renderCaption()}
      {launchState && <small className="cdos-chat-launch-state" role="status">{launchState}</small>}
    </div>
    </div>
  </section>;
}

export function JarvisPage() {
  const [accent, setAccent] = useState("default");
  return <section aria-label="SEGREDO AGENTE/JARVIS" className="cdos-followup-preview cdos-jarvis-preview" data-page-surface="">
    <main className="cdos-page" data-pele-cockpit={accent}>
      <header className="cdos-breadcrumb"><span>CENTRALDARK</span><b>/</b><strong>NOVO CHAT</strong><ReferenceTopTools accent={accent} onAccent={setAccent}/></header>
      <div className="cdos-page-body"><Chat /></div>
    </main>
  </section>;
}
