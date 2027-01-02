/* #OBSERVACOES#
 * @owner: hermes-desktop
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T10:38:55.464Z
 * @escopo: Gate integral sem regressão.
 * @implementado: Teste nativo do cron: isolar cache de módulo para que o mock RPC real do teste seja aplicado; assertivas preservadas.
 * @pendente: Contraprova no gate completo.
 * @estado: Correção focal local.
 * @next_cursor: Retestar apenas suites afetadas.
 */
import { openExternalLink } from '@hermes/plugin-sdk'
import { useNativeVisualRest } from "@hermes/plugin-sdk";
import { Mic, MicOff, RefreshCw } from "lucide-react";
// CentralDark Desktop consumer of Halo JarvisParticleOrb.tsx.
// Source blob: 80ad32f7ade491421bd75cb3018663216197c862 (Casa, 29/11/2026).
// Cross-package shared source consolidation remains a separate scope.
import { type Ref, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
const Button = ({ children, size, variant, ...props }: any) => <button {...props}>{children}</button>;

/**
 * CentralDark • Jarvis Particle Orb: canvas particle shell, no new agent/runtime.
 * Audio input: centraldark:jarvis:audio (CustomEvent<{ mode, stream? }>).
 * Speech/TTS owners may supply their REAL MediaStream; no fake waveform on a label.
 * Mic access occurs ONLY after a user clicks "Ativar microfone".
 */
export type JarvisOrbMode = "idle" | "listening" | "speaking" | "processing";
export type JarvisOrbAudioDetail = { mode: JarvisOrbMode; stream?: MediaStream | null };
export const JARVIS_ORB_AUDIO_EVENT = "centraldark:jarvis:audio";
export function readOrbNativeAudioLevel(mode: JarvisOrbMode, read?: () => number): number {
  // The composer waveform owns the user microphone; the blue sphere owns assistant output.
  if (!read || mode !== "speaking") {return 0;}
  let level = 0;
  try {level = read();} catch {return 0;}
  return Number.isFinite(level) ? Math.min(1, Math.max(0, level)) : 0;
}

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
  controlRef,
  onMicStateChange,
  nativeVoiceOnly = false,
  nativeActivity = "idle",
  nativeAudioLevel,
}: {
  size?: number;
  interactive?: boolean;
  label?: string;
  showSettings?: boolean;
  controlRef?: Ref<JarvisMicControl>;
  onMicStateChange?: (state: JarvisMicState) => void;
  /** Native Hermes owns the recorder; the orb only projects its real state. */
  nativeVoiceOnly?: boolean;
  nativeActivity?: JarvisOrbMode;
  /** Read only the native owner-bound meter. No extra capture or audio graph here. */
  nativeAudioLevel?: () => number;
}) {
  const paused = useNativeVisualRest();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const runtimeRef = useRef<AudioLink | null>(null);
  const ownedMicRef = useRef<MediaStream | null>(null);
  const micRequestRef = useRef(false);
  const externalModeRef = useRef(nativeVoiceOnly);
  externalModeRef.current = nativeVoiceOnly;
  const nativeLevelRef = useRef(nativeAudioLevel);
  nativeLevelRef.current = nativeAudioLevel;
  const mountedRef = useRef(true);
  const nativeActivityRef = useRef(nativeActivity);
  nativeActivityRef.current = nativeActivity;
  const [legacyMode, setMode] = useState<JarvisOrbMode>("idle");
  const mode = nativeVoiceOnly ? nativeActivity : legacyMode;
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

  async function refreshInputs() {
    if (!navigator.mediaDevices?.enumerateDevices) {
      setError("Este navegador não oferece seleção de entradas de áudio.");
      return;
    }
    try {
      const found = (await navigator.mediaDevices.enumerateDevices()).filter(
        (device) => device.kind === "audioinput",
      );
      setInputs(found);
      setDevicesChecked(true);
      setError("");
    } catch {
      setError("Não foi possível consultar os dispositivos de áudio.");
    }
  }

  useEffect(() => {
    if (!interactive || nativeVoiceOnly || !navigator.mediaDevices?.enumerateDevices) {return;}
    void refreshInputs();
    const onDeviceChange = () => {
      void refreshInputs();
    };
    navigator.mediaDevices.addEventListener?.("devicechange", onDeviceChange);
    return () => navigator.mediaDevices.removeEventListener?.("devicechange", onDeviceChange);
  }, [interactive, nativeVoiceOnly]);
  const dots = useMemo(() => pointsOnSphere(size < 150 ? 620 : 1350), [size]);

  // eslint-disable-next-line hermes-desktop/no-atom-mirrored-ref -- audio resource ownership and event payloads, not mirrored reactive values
  useEffect(() => {
    const setActivity = (next: JarvisOrbMode) => {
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
      if (nativeVoiceOnly) {return;}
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
        void context.resume().catch(() => { if (runtimeRef.current?.context === context) {setError("Áudio bloqueado pelo navegador.");} });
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
  }, [nativeVoiceOnly]);

  // eslint-disable-next-line hermes-desktop/no-atom-mirrored-ref -- microphone resource release on native mode entry; not an atom mirror
  useEffect(() => {
    if (!nativeVoiceOnly) {return;}
    if (ownedMicRef.current) {
      ownedMicRef.current.getTracks().forEach(track => track.stop());
      ownedMicRef.current = null;
      setMicOn(false);
      setActiveInput("");
    }
  }, [nativeVoiceOnly]);

  useEffect(() => {
    if (paused) {return;}
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) {return;}
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) {return;}
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let box = 240;
    let dpr = 1;
    let raf = 0;
    let last = -1;
    let energy = 0;
    let bands = new Float32Array(12);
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
      if (document.hidden || (!reduce.matches && now - last < 32)) {return;}
      if (reduce.matches && last >= 0) {return;}
      const elapsed = last < 0 ? 32 : Math.min(now - last, 100);
      last = now;
      const bandBlend = 1 - Math.pow(0.65, elapsed / 32);
      const energyBlend = 1 - Math.pow(0.85, elapsed / 32);
      const live = runtimeRef.current;
      let target = 0;
      if (externalModeRef.current) {
        target = Math.sqrt(readOrbNativeAudioLevel(nativeActivityRef.current, nativeLevelRef.current));
        // Native Hermes meters supply amplitude, not frequency bins. Spread
        // the measured level across the shell without inventing a spectrum.
        for (let i = 0; i < bands.length; i++) {
          bands[i] = bands[i]! + (target * 0.72 - bands[i]!) * bandBlend;
        }
      } else if (live?.context.state === "running") {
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

      // Subtle, continuously drifting interior light. Reuse the particle clock,
      // canvas and reduced-motion guard; never create a second animation loop.
      ctx.save();
      ctx.beginPath();
      ctx.arc(center, center, radius * 0.94, 0, Math.PI * 2);
      ctx.clip();
      for (let i = 0; i < 3; i++) {
        const phase = i * 2.094395102;
        // Incommensurate frequencies yield smooth changes of direction.
        const x = center + radius * (0.28 * Math.sin(t * 0.21 + phase) + 0.13 * Math.sin(t * 0.37 - phase));
        const y = center + radius * (0.32 * Math.cos(t * 0.17 + phase) + 0.14 * Math.sin(t * 0.29 + phase));
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(phase + 0.8 * Math.sin(t * 0.19 + phase));
        ctx.scale(radius * 0.91, radius * 0.43);
        const mist = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        mist.addColorStop(0, i === 0 ? "rgba(174, 218, 255, 0.15)" : "rgba(70, 155, 255, 0.11)");
        mist.addColorStop(0.48, "rgba(91, 166, 255, 0.075)");
        mist.addColorStop(1, "rgba(91, 166, 255, 0)");
        ctx.fillStyle = mist;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
      }
      ctx.restore();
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
  }, [dots, paused]);

  useEffect(
    // eslint-disable-next-line hermes-desktop/no-atom-mirrored-ref -- mounted lifetime guard for pending microphone requests, not a mirrored reactive value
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
    if (nativeVoiceOnly || micRequestRef.current) {return;}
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
      if (!navigator.mediaDevices?.getUserMedia) {throw new Error("NOT_SUPPORTED");}
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          ...(inputId ? { deviceId: { exact: inputId } } : {}),
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      if (!mountedRef.current || externalModeRef.current) {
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
          if (ownedMicRef.current !== stream) {return;}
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
      if (mountedRef.current) {setMicBusy(false);}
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
      aria-label={`${label}, orbe de partículas ${stateName[mode].toLowerCase()}`}
      className="remote-jarvis"
      data-jarvis-particle-orb
    >
      <div className="remote-jarvis-canvas" style={{ width: size, maxWidth: "100%", position: "relative", aspectRatio: "1" }}>
        <canvas
          aria-label={`Orbe de partículas de ${label}, estado: ${stateName[mode]}`}
          ref={canvasRef}
          role="img"
        />
        <span className="remote-jarvis-label">
          {interactive ? `${label} · ${stateName[mode]}` : ""}
        </span>
      </div>
      {interactive && !nativeVoiceOnly ? (
        <div className="remote-audio-settings" hidden={!showSettings}>
          <div className="w-full rounded-md border border-sky-500/20 p-2 text-xs">
            <label className="mb-1 block text-sky-200" htmlFor="jarvis-audio-input">
              Entrada de microfone
            </label>
            <select
              aria-label="Escolher microfone para o JARVIS"
              className="w-full rounded border border-sky-500/30 bg-background p-2 text-foreground"
              disabled={micOn || micBusy}
              id="jarvis-audio-input"
              onChange={(event) => setInputId(event.target.value)}
              value={inputId}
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
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="text-muted-foreground" role="status">
                {micOn
                  ? "Captura ativa: " + activeInput
                  : woMicInputs.length
                    ? "WO Mic detectado no Windows — transmissão não verificada"
                    : devicesChecked
                      ? "WO Mic não identificado nesta lista"
                      : "Dispositivos ainda não verificados"}
              </span>
              <Button
                aria-label="Atualizar entradas de áudio"
                onClick={() => void refreshInputs()}
                size="sm"
                type="button"
                variant="ghost"
              >
                <RefreshCw className="size-4" />
              </Button>
            </div>
            {micOn ? (
              <p className="mt-1 text-ds-warning">Desligue o microfone antes de trocar a entrada.</p>
            ) : null}
          </div>
          <Button
            aria-pressed={micOn}
            disabled={micBusy}
            onClick={() => void toggleMicrophone()}
            size="sm"
            type="button"
            variant="outline"
          >
            {micOn ? <MicOff className="mr-2 size-4" /> : <Mic className="mr-2 size-4" />}
            {micOn ? "Desligar microfone" : "Ativar microfone"}
          </Button>
          <p className="max-w-64 text-center text-[11px] leading-relaxed text-muted-foreground">
            Ocioso: animação. Ouvindo: FFT da entrada selecionada, apenas neste navegador. Falando:
            requer o áudio real do motor de voz. O indicador não prova conexão celular → PC.
          </p>
          <details className="w-full rounded-md border border-sky-500/20 p-2 text-xs">
            <summary className="cursor-pointer font-medium text-sky-200">
              Conectar WO Mic (celular → Windows)
            </summary>
            <label className="mt-2 block" htmlFor="jarvis-wo-mic-transport">
              Transporte
            </label>
            <select
              className="mt-1 w-full rounded border border-sky-500/30 bg-background p-2 text-foreground"
              id="jarvis-wo-mic-transport"
              onChange={(event) => setTransport(event.target.value as typeof transport)}
              value={transport}
            >
              <option value="wifi">Wi-Fi (Android / iPhone)</option>
              <option value="usb">USB (Android)</option>
              <option value="bluetooth">Bluetooth (Android)</option>
              <option value="direct">Wi-Fi Direct (Android)</option>
            </select>
            <ol className="mt-2 list-inside list-decimal space-y-1 text-muted-foreground">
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
              className="mt-2 inline-block text-sky-300 underline underline-offset-2"
              href="https://wolicheng.com/womic/tutorial.html"
              onClick={event => { event.preventDefault(); openExternalLink(event.currentTarget.href) }} rel="noopener noreferrer"
              target="_blank"
            >
              Instruções do fabricante
            </a>
            <p className="mt-2 text-muted-foreground">
              O navegador não controla o aplicativo WO Mic nem instala drivers. Nenhum áudio é
              enviado para a VPS por este controle.
            </p>
          </details>
          {error ? (
            <p className="text-xs text-ds-warning" role="status">
              {error}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
