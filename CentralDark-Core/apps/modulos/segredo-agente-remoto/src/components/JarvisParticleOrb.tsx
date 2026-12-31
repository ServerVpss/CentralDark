import { useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref } from "react";
import { ChevronDown, Globe, Info, Mic, MicOff, RefreshCw, Smartphone, X } from "lucide-react";
import { invoke } from "@tauri-apps/api/core";

/**
 * CentralDark • Jarvis Particle Orb: canvas particle shell, no new agent/runtime.
 * Audio input: centraldark:jarvis:audio (CustomEvent<{ mode, stream? }>).
 * Speech/TTS owners may supply their REAL MediaStream; no fake waveform on a label.
 * Mic access occurs ONLY after a user clicks "Ativar microfone".
 */
export type JarvisOrbMode = "idle" | "listening" | "speaking" | "processing";
export type JarvisOrbAudioDetail = { mode: JarvisOrbMode; stream?: MediaStream | null };
export const JARVIS_ORB_AUDIO_EVENT = "centraldark:jarvis:audio";

type Dot = { x: number; y: number; z: number; phase: number; weight: number };
type AudioLink = {
  context: AudioContext;
  source: MediaStreamAudioSourceNode;
  analyser: AnalyserNode;
};

function pointsOnSphere(count: number): Dot[] {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / count;
    const radial = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = i * golden;
    return {
      x: Math.cos(theta) * radial,
      y,
      z: Math.sin(theta) * radial,
      phase: ((i * 0.61803398875) % 1) * Math.PI * 2,
      weight: 0.6 + ((i * 37) % 97) / 240,
    };
  });
}

export type JarvisMicControl = { toggleMicrophone: () => Promise<void> };
type JarvisMicState = { active: boolean; busy: boolean; error: string };

export function JarvisParticleOrb({
  size = 240,
  interactive = false,
  label = "JARVIS",
  showSettings = false,
  onSettingsClose,
  controlRef,
  onMicStateChange,
}: {
  size?: number;
  interactive?: boolean;
  label?: string;
  showSettings?: boolean;
  onSettingsClose?: () => void;
  controlRef?: Ref<JarvisMicControl>;
  onMicStateChange?: (state: JarvisMicState) => void;
}) {
  const settingsDialogRef = useRef<HTMLDialogElement>(null);
  const backdropPointer = useRef<number | null>(null);
  const [settingsSection, setSettingsSection] = useState<"audio" | "connection" | "gateway">("audio");
  const [gatewayBusy, setGatewayBusy] = useState(false);
  const [gatewayStatus, setGatewayStatus] = useState("N\u00e3o verificado");
  async function testRemoteGateway() {
    if (gatewayBusy) return;
    if (!("__TAURI_INTERNALS__" in window)) {
      setGatewayStatus("Abra o aplicativo nativo para testar o gateway.");
      return;
    }
    setGatewayBusy(true);
    setGatewayStatus("Verificando gateway remoto...");
    try {
      const result = await invoke<{ reachable: boolean; authRequired: boolean; nativePkce: boolean }>("hermes_remote_gateway_status");
      if (result.reachable !== true || typeof result.authRequired !== "boolean") {
        setGatewayStatus("O gateway n\u00e3o confirmou o estado.");
      } else if (!result.authRequired) {
        setGatewayStatus("Gateway sem autentica\u00e7\u00e3o anunciada. V\u00ednculo n\u00e3o autorizado.");
      } else {
        setGatewayStatus(result.nativePkce
          ? "Gateway dispon\u00edvel. Login nativo exigido; perfil ainda n\u00e3o vinculado."
          : "Gateway dispon\u00edvel. Autentica\u00e7\u00e3o exigida; perfil ainda n\u00e3o vinculado.");
      }
    } catch {
      setGatewayStatus("N\u00e3o foi poss\u00edvel verificar o gateway remoto.");
    } finally {
      setGatewayBusy(false);
    }
  }
  useEffect(() => {
    const dialog = settingsDialogRef.current;
    if (!dialog) return;
    dialog.setAttribute("closedby", "any");
    if (showSettings && !dialog.open) dialog.showModal();
    else if (!showSettings && dialog.open) dialog.close();
  }, [showSettings, interactive]);
  function closeSettings() {
    backdropPointer.current = null;
    onSettingsClose?.();
    settingsDialogRef.current?.close();
  }
  function outsideSettings(dialog: HTMLDialogElement, x: number, y: number) {
    const rect = dialog.getBoundingClientRect();
    return x < rect.left || x > rect.right || y < rect.top || y > rect.bottom;
  }
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const runtimeRef = useRef<AudioLink | null>(null);
  const ownedMicRef = useRef<MediaStream | null>(null);
  const micRequestRef = useRef(false);
  const mountedRef = useRef(true);
  const modeRef = useRef<JarvisOrbMode>("idle");
  const [mode, setMode] = useState<JarvisOrbMode>("idle");
  const [micOn, setMicOn] = useState(false);
  const [micBusy, setMicBusy] = useState(false);
  const [error, setError] = useState("");
  const [inputs, setInputs] = useState<MediaDeviceInfo[]>([]);
  const [inputId, setInputId] = useState("");
  const [activeInput, setActiveInput] = useState("");
  const [devicesChecked, setDevicesChecked] = useState(false);
  const [transport, setTransport] = useState<"wifi" | "usb" | "bluetooth" | "direct">("wifi");

  useImperativeHandle(controlRef, () => ({ toggleMicrophone }));
  useEffect(() => { onMicStateChange?.({ active: micOn, busy: micBusy, error }); }, [micOn, micBusy, error, onMicStateChange]);

  function refreshInputs(isCurrent = () => true) {
    return Promise.resolve()
      .then(() => navigator.mediaDevices?.enumerateDevices())
      .then(found => {
        if (!isCurrent()) return;
        if (!found) {
          setError("Este navegador não oferece seleção de entradas de áudio.");
          return;
        }
        setInputs(found.filter(device => device.kind === "audioinput"));
        setDevicesChecked(true);
        setError("");
      })
      .catch(() => {
        if (isCurrent()) setError("Não foi possível consultar os dispositivos de áudio.");
      });
  }

  useEffect(() => {
    if (!interactive || !navigator.mediaDevices?.enumerateDevices) return;
    let active = true;
    const onDeviceChange = () => {
      void refreshInputs(() => active);
    };
    onDeviceChange();
    navigator.mediaDevices.addEventListener?.("devicechange", onDeviceChange);
    return () => {
      active = false;
      navigator.mediaDevices.removeEventListener?.("devicechange", onDeviceChange);
    };
  }, [interactive]);
  const dots = useMemo(() => pointsOnSphere(size < 150 ? 620 : 1350), [size]);

  useEffect(() => {
    const setActivity = (next: JarvisOrbMode) => {
      modeRef.current = next;
      setMode(next);
    };
    const releaseAudio = () => {
      const link = runtimeRef.current;
      runtimeRef.current = null;
      if (link) {
        try {
          link.source.disconnect();
        } catch {
          /* source already released */
        }
        void link.context.close().catch(() => {});
      }
    };
    const onAudio = (event: Event) => {
      const { mode: next, stream } = (event as CustomEvent<JarvisOrbAudioDetail>).detail ?? {
        mode: "idle" as const,
      };
      releaseAudio();
      if (!stream?.active || (next !== "listening" && next !== "speaking")) {
        setActivity(next ?? "idle");
        return;
      }
      try {
        const context = new AudioContext();
        const source = context.createMediaStreamSource(stream);
        const analyser = context.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.78;
        source.connect(analyser); // Not connected to speakers: never echo the microphone.
        runtimeRef.current = { context, source, analyser };
        setActivity(next);
        void context.resume().catch(() => { if (runtimeRef.current?.context === context) setError("Áudio bloqueado pelo navegador."); });
      } catch {
        setActivity("idle");
        setError("Não foi possível analisar esta fonte de áudio.");
      }
    };
    window.addEventListener(JARVIS_ORB_AUDIO_EVENT, onAudio);
    return () => {
      window.removeEventListener(JARVIS_ORB_AUDIO_EVENT, onAudio);
      releaseAudio();
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let box = 240;
    let dpr = 1;
    let raf = 0;
    let last = -1;
    let energy = 0;
    const bands = new Float32Array(12);
    const resize = () => {
      last = -1;
      box = Math.max(1, Math.round(parent.getBoundingClientRect().width));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(box * dpr);
      canvas.height = Math.round(box * dpr);
      canvas.style.width = box + "px";
      canvas.style.height = box + "px";
    };
    const observer = new ResizeObserver(resize);
    observer.observe(parent);
    resize();

    const paint = (now: number) => {
      raf = requestAnimationFrame(paint);
      if (document.hidden || (!reduce.matches && now - last < 32)) return;
      if (reduce.matches && last >= 0) return;
      const elapsed = last < 0 ? 32 : Math.min(now - last, 100);
      last = now;
      const bandBlend = 1 - Math.pow(0.65, elapsed / 32);
      const energyBlend = 1 - Math.pow(0.85, elapsed / 32);
      const live = runtimeRef.current;
      let target = 0;
      if (live?.context.state === "running") {
        const data = new Uint8Array(live.analyser.frequencyBinCount);
        live.analyser.getByteFrequencyData(data);
        const region = Math.max(1, Math.floor(data.length / bands.length));
        let total = 0;
        for (let i = 0; i < bands.length; i++) {
          let bandTotal = 0;
          for (let j = i * region; j < Math.min(data.length, (i + 1) * region); j++) {
            bandTotal += data[j] ?? 0;
          }
          bands[i] = bands[i]! + (bandTotal / region / 255 - bands[i]!) * bandBlend;
          total += bands[i]!;
        }
        target = Math.min(1, (total / bands.length) * 2.6);
      } else {
        bands.fill(0);
      }
      energy += (target - energy) * energyBlend;
      const t = reduce.matches ? 0 : now / 1000;
      const center = box / 2;
      const radius = center * 0.66;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, box, box);

      const glow = ctx.createRadialGradient(
        center,
        center,
        radius * 0.06,
        center,
        center,
        radius * 1.55,
      );
      glow.addColorStop(0, "rgba(0, 95, 220, 0.15)");
      glow.addColorStop(0.55, "rgba(0, 90, 255, 0.12)");
      glow.addColorStop(1, "rgba(0, 140, 255, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, box, box);
      ctx.globalCompositeOperation = "lighter";

      const cy = Math.cos(t * 0.18);
      const sy = Math.sin(t * 0.18);
      const cx = Math.cos(t * 0.08);
      const sx = Math.sin(t * 0.08);
      for (let i = 0; i < dots.length; i++) {
        const p = dots[i]!;
        const band = bands[(i * 7) % bands.length] ?? 0;
        const turbulence =
          Math.sin(p.x * 7.1 + t * 0.91 + p.phase) *
            Math.sin(p.y * 5.9 - t * 0.73 + p.phase * 0.35) +
          0.5 * Math.sin(p.z * 10.2 + p.y * 6.7 - t * 0.46);
        const ripple = Math.sin(p.phase * 3 + t * 6.3 + p.y * 13) * (band * 0.29 + energy * 0.09);
        const magnitude = 1 + turbulence * 0.075 + ripple;
        const x = p.x * magnitude;
        const y = p.y * magnitude;
        const z = p.z * magnitude;
        const rx = x * cy - z * sy;
        const rz = x * sy + z * cy;
        const ry = y * cx - rz * sx;
        const depth = y * sx + rz * cx;
        const perspective = 2.5 / (2.5 - depth * 0.38);
        const px = center + rx * radius * perspective;
        const py = center + ry * radius * perspective;
        const opacity = Math.min(0.9, Math.max(0.1, (0.26 + (depth + 1) * 0.23) * p.weight));
        const dotRadius = (box < 150 ? 0.5 : 0.75) * (0.73 + perspective * 0.5 + band * 1.2);
        ctx.beginPath();
        ctx.fillStyle = `rgba(${Math.round(28 + band * 80)}, ${Math.round(121 + band * 105)}, 255, ${opacity})`;
        ctx.arc(px, py, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    };
    raf = requestAnimationFrame(paint);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [dots]);

  useEffect(
    () => {
      mountedRef.current = true;
      return () => {
      mountedRef.current = false;
      ownedMicRef.current?.getTracks().forEach((track) => track.stop());
      if (ownedMicRef.current) {
        window.dispatchEvent(
          new CustomEvent<JarvisOrbAudioDetail>(JARVIS_ORB_AUDIO_EVENT, {
            detail: { mode: "idle", stream: null },
          }),
        );
      }
      };
    },
    [],
  );

  async function toggleMicrophone() {
    if (micRequestRef.current) return;
    if (ownedMicRef.current) {
      setError("");
      ownedMicRef.current.getTracks().forEach((track) => track.stop());
      ownedMicRef.current = null;
      setMicOn(false);
      setActiveInput("");
      window.dispatchEvent(
        new CustomEvent<JarvisOrbAudioDetail>(JARVIS_ORB_AUDIO_EVENT, {
          detail: { mode: "idle", stream: null },
        }),
      );
      return;
    }
    micRequestRef.current = true;
    setMicBusy(true);
    try {
      setError("");
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("NOT_SUPPORTED");
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          ...(inputId ? { deviceId: { exact: inputId } } : {}),
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      const track = stream.getAudioTracks()[0];
      if (!track) {
        stream.getTracks().forEach((item) => item.stop());
        throw new Error("NO_AUDIO_TRACK");
      }
      ownedMicRef.current = stream;
      setActiveInput(track.label || "Microfone selecionado");
      track.addEventListener(
        "ended",
        () => {
          if (ownedMicRef.current !== stream) return;
          ownedMicRef.current = null;
          setMicOn(false);
          setActiveInput("");
          window.dispatchEvent(
            new CustomEvent<JarvisOrbAudioDetail>(JARVIS_ORB_AUDIO_EVENT, {
              detail: { mode: "idle", stream: null },
            }),
          );
        },
        { once: true },
      );
      setMicOn(true);
      void refreshInputs();
      window.dispatchEvent(
        new CustomEvent<JarvisOrbAudioDetail>(JARVIS_ORB_AUDIO_EVENT, {
          detail: { mode: "listening", stream },
        }),
      );
    } catch {
      setMicOn(false);
      setActiveInput("");
      setError(
        "Microfone indisponível, desconectado ou permissão recusada. Confira o WO Mic no Windows.",
      );
    } finally {
      micRequestRef.current = false;
      if (mountedRef.current) setMicBusy(false);
    }
  }
  const woMicInputs = inputs.filter((device) => /wo\s*mic/i.test(device.label));
  const stateName: Record<JarvisOrbMode, string> = {
    idle: "RESPIRANDO",
    listening: "OUVINDO",
    speaking: "FALANDO",
    processing: "PROCESSANDO",
  };

  return (
    <div
      data-jarvis-particle-orb
      className="remote-jarvis"
      aria-label={`${label}, orbe de partículas ${stateName[mode].toLowerCase()}`}
    >
      <div className="remote-jarvis-canvas" style={{ width: size, maxWidth: "100%", position: "relative", aspectRatio: "1" }}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Orbe de partículas de ${label}, estado: ${stateName[mode]}`}
        />
        <span className="remote-jarvis-label">
          {interactive ? `${label} · ${stateName[mode]}` : ""}
        </span>
      </div>
      {interactive ? (
        <dialog ref={settingsDialogRef} className="remote-audio-settings" aria-labelledby="remote-settings-title"
          onPointerDown={(event) => {
            const dialog = event.currentTarget;
            backdropPointer.current = !("closedBy" in dialog) && event.isPrimary && event.button === 0 && event.target === dialog && outsideSettings(dialog, event.clientX, event.clientY) ? event.pointerId : null;
          }}
          onPointerCancel={() => { backdropPointer.current = null; }}
          onClick={(event) => {
            const dialog = event.currentTarget;
            const dismiss = !("closedBy" in dialog) && backdropPointer.current !== null && event.target === dialog && outsideSettings(dialog, event.clientX, event.clientY);
            backdropPointer.current = null;
            if (dismiss) closeSettings();
          }}
          onCancel={(event) => { event.preventDefault(); closeSettings(); }} onClose={() => { if (showSettings && !settingsDialogRef.current?.open) onSettingsClose?.(); }}>
          <header className="remote-settings-header">
            <div className="remote-settings-heading">
              <div className="card-icon remote-settings-icon"><svg className="remote-settings-motion" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/><path className="remote-settings-knob remote-settings-knob-one" d="M8 3v6"/><path className="remote-settings-knob remote-settings-knob-two" d="M16 9v6"/><path className="remote-settings-knob remote-settings-knob-three" d="M10 15v6"/></svg></div>
              <div><span className="remote-settings-kicker">CENTRALDARK OS</span><h2 id="remote-settings-title">Configurações</h2><p>{"Gerencie as conex\u00f5es e o \u00e1udio do Agente Remoto."}</p></div>
            </div>
            <button type="button" className="remote-settings-icon-button" aria-label="Fechar configurações" autoFocus onClick={closeSettings}><X size={19} aria-hidden="true" /></button>
          </header>
          <div className="remote-settings-layout">
            <nav className="remote-settings-nav" aria-label="Categorias de configuração">
              <span className="remote-settings-nav-label">PREFERÊNCIAS</span>
              <button type="button" aria-pressed={settingsSection === "audio"} onClick={() => setSettingsSection("audio")}><Mic size={17} aria-hidden="true" /> Áudio</button>
              <button type="button" aria-pressed={settingsSection === "connection"} onClick={() => setSettingsSection("connection")}><Smartphone size={17} aria-hidden="true" /> WO Mic</button>
              <button type="button" aria-pressed={settingsSection === "gateway"} onClick={() => setSettingsSection("gateway")}><Globe size={17} aria-hidden="true" /> Gateways</button>
            </nav>
            <div className="remote-settings-content">
              <section hidden={settingsSection !== "audio"} aria-labelledby="remote-settings-audio">
                <h3 id="remote-settings-audio">Áudio e microfone</h3>
                <p className="remote-settings-description">Escolha a entrada e controle a captura local do JARVIS.</p>
                <div className="remote-settings-card">
                  <div className="remote-settings-field-head">
                  <label className="remote-settings-field-label" htmlFor="jarvis-audio-input">Entrada de microfone</label>
                    <button type="button" className="remote-settings-icon-button" title="Atualizar entradas" onClick={() => void refreshInputs()} aria-label="Atualizar entradas de áudio"><RefreshCw size={17} aria-hidden="true" /></button>
                  </div>
            <div className="remote-settings-select-wrap">
            <select
              id="jarvis-audio-input"
              aria-label="Escolher microfone para o JARVIS"
              className="remote-settings-select"
              value={inputId}
              onChange={(event) => setInputId(event.target.value)}
              disabled={micOn || micBusy}
            >
              <option value="">Microfone padrão do Windows</option>
              {inputs
                .filter((device) => device.deviceId && device.deviceId !== "default")
                .map((device, index) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label || "Entrada de áudio " + (index + 1)}
                  </option>
                ))}
            </select>
              <ChevronDown size={17} aria-hidden="true" />
            </div>
                  <div className="remote-settings-device-row">
                    <span role="status" className="remote-settings-device-status" data-active={micOn}><span className="remote-settings-status-dot" aria-hidden="true" />{micOn
                  ? "Captura ativa: " + activeInput
                  : woMicInputs.length
                    ? "WO Mic detectado no Windows — transmissão não verificada"
                    : devicesChecked
                      ? "WO Mic não identificado nesta lista"
                      : "Dispositivos ainda não verificados"}</span>

                  </div>
                  {micOn ? <p className="remote-settings-note">Desligue o microfone antes de trocar a entrada.</p> : null}
                </div>
                <div className="remote-settings-card remote-settings-capture">
                  <div className="remote-settings-capture-copy"><strong>Captura local</strong><p className="remote-settings-description" role="status">{micOn ? "Microfone ativo" : "Microfone desativado"}</p></div>
                  <button type="button" className="remote-settings-primary" aria-pressed={micOn} disabled={micBusy} onClick={() => void toggleMicrophone()}>{micOn ? <MicOff size={17} aria-hidden="true" /> : <Mic size={17} aria-hidden="true" />}{micOn ? "Desligar microfone" : "Ativar microfone"}</button>
                </div>
                <div className="remote-settings-info"><Info size={16} aria-hidden="true" /><p className="remote-settings-note">A esfera reage ao áudio capturado localmente. A fala depende do áudio real do motor de voz. O indicador não comprova a conexão do celular com o PC.</p></div>
              </section>
              <section hidden={settingsSection !== "connection"} aria-labelledby="remote-settings-connection">
                <h3 id="remote-settings-connection">Conectar WO Mic</h3>
                <p className="remote-settings-description">Use o celular como microfone do Windows.</p>
                <div className="remote-settings-card">
            <label className="remote-settings-field-label" htmlFor="jarvis-wo-mic-transport">
              Transporte
            </label>
            <div className="remote-settings-select-wrap">
            <select
              id="jarvis-wo-mic-transport"
              className="remote-settings-select"
              value={transport}
              onChange={(event) => setTransport(event.target.value as typeof transport)}
            >
              <option value="wifi">Wi-Fi (Android / iPhone)</option>
              <option value="usb">USB (Android)</option>
              <option value="bluetooth">Bluetooth (Android)</option>
              <option value="direct">Wi-Fi Direct (Android)</option>
            </select>
              <ChevronDown size={17} aria-hidden="true" />
            </div>
            <ol className="remote-settings-steps">
              <li>Abra WO Mic no telefone, selecione o mesmo transporte e inicie o servidor.</li>
              <li>
                {transport === "wifi"
                  ? "Com os dois aparelhos na mesma rede Wi-Fi, anote o IP exibido no TELEFONE."
                  : transport === "usb"
                    ? "Conecte o telefone Android por USB e conclua a configuração exigida pelo aplicativo."
                    : transport === "bluetooth"
                      ? "Emparelhe o telefone Android e o PC pelo Bluetooth."
                      : "Conecte o Windows à rede Wi-Fi Direct criada pelo telefone Android."}
              </li>
              <li>
                No WO Mic Client do Windows, vá em Connection → Connect e use o transporte e destino
                do telefone.
              </li>
              <li>
                Quando o cliente indicar Connected, atualize as entradas acima e escolha WO Mic
                Device.
              </li>
              <li>
                Clique em Ativar microfone e conceda permissão ao navegador para testar a esfera.
              </li>
            </ol>
            <a
              className="remote-settings-link"
              href="https://wolicheng.com/womic/tutorial.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instruções do fabricante
            </a>
            <p className="remote-settings-note">
              O navegador não controla o aplicativo WO Mic nem instala drivers. Nenhum áudio é
              enviado para a VPS por este controle.
            </p>
                </div>
              </section>
              <section hidden={settingsSection !== "gateway"} aria-labelledby="remote-settings-gateway">
                <h3 id="remote-settings-gateway">Gateway remoto</h3>
                <p className="remote-settings-description">{"Conex\u00e3o com o Hermes existente na Contabo."}</p>
                <div className="remote-settings-card">
                  <label className="remote-settings-field-label" htmlFor="remote-gateway-origin">URL remota</label>
                  <input id="remote-gateway-origin" className="remote-settings-select" value="https://api.centralldark.com" readOnly />
                  <div className="remote-settings-device-row">
                    <span role="status" className="remote-settings-device-status">{gatewayStatus}</span>
                  </div>
                  <button type="button" className="remote-settings-primary" disabled={gatewayBusy} onClick={() => void testRemoteGateway()}>
                    <RefreshCw size={17} aria-hidden="true" /> {gatewayBusy ? "Verificando..." : "Testar remoto"}
                  </button>
                </div>
                <div className="remote-settings-card">
                  <strong>Perfil de atendimento</strong>
                  <p className="remote-settings-description">Segredo GSM Server</p>
                  <p className="remote-settings-note">{"V\u00ednculo do perfil e sess\u00e3o do gateway pendentes. A conta autenticada determina as permiss\u00f5es."}</p>
                </div>
              </section>
              {error ? <p role="status" className="remote-settings-error">{error}</p> : null}
            </div>
          </div>
          <footer className="remote-settings-footer"><span>Alterações aplicadas na hora.</span><button type="button" className="remote-settings-done" onClick={closeSettings}>Concluído</button></footer>
        </dialog>
      ) : null}
    </div>
  );
}
