import { useEffect, useState } from "react";
import { Copy, Minus, Square, X } from "lucide-react";
import { getCurrentWindow } from "@tauri-apps/api/window";

type ResizeDirection = "East" | "North" | "NorthEast" | "NorthWest" | "South" | "SouthEast" | "SouthWest" | "West";
import { CentralOverlay } from "./components/CentralOverlay";
import { useStateManager } from "./state/useStateManager";
import { RemoteAgentLogin } from "./components/RemoteAgentLogin";
import { RagnarokCursor } from "./components/RagnarokCursor";
import { recordDiagnostic, observeDiagnostic } from "./agentDiagnostics";

/**
 * @rastro Janela interativa de atendimento dentro do unico WebView Tauri.
 * POR_QUE: substitui a moldura Windows sem abrir outra instancia ou usar Electron.
 * CONTRATO: somente agent-control possui controles nativos; overlay-* continua
 * transparente, sem foco e sem acesso ao cofre. X oculta, nao encerra o agente.
 * PROVA: conferir minimizar, maximizar, restaurar e ocultar para bandeja na UI.
 */
function AgentWindowChrome() {
  const [maximized, setMaximized] = useState(false);
  const [windowError, setWindowError] = useState("");

  useEffect(() => {
    const nativeWindow = getCurrentWindow();
    let mounted = true;
    let unlisten: (() => void) | null = null;
    const syncMaximized = () => {
      void observeDiagnostic("window-status", nativeWindow.isMaximized()).then((value) => {
        if (mounted) setMaximized(value);
      }).catch(() => {
        if (mounted) setWindowError("Não foi possível consultar o estado da janela.");
      });
    };
    syncMaximized();
    void observeDiagnostic("window-listener", nativeWindow.onResized(syncMaximized)).then((stop) => {
      if (mounted) unlisten = stop;
      else stop();
    }).catch(() => {
      if (mounted) setWindowError("Não foi possível acompanhar o estado da janela.");
    });
    return () => {
      mounted = false;
      unlisten?.();
    };
  }, []);

  const control = (name: string, action: () => Promise<void>) => {
    setWindowError("");
    void recordDiagnostic(name, "start");
    void action().then(() => recordDiagnostic(name, "ok")).catch(() => {
      void recordDiagnostic(name, "error", "WINDOW_CONTROL_FAILED");
      setWindowError("Não foi possível controlar a janela. Tente novamente.");
    });
  };
  const resize = (direction: ResizeDirection) => {
    control("window-resize", () => getCurrentWindow().startResizeDragging(direction));
  };

  const edges: { direction: ResizeDirection; className: string }[] = [
    { direction: "North", className: "north" },
    { direction: "South", className: "south" },
    { direction: "East", className: "east" },
    { direction: "West", className: "west" },
    { direction: "NorthEast", className: "north-east" },
    { direction: "NorthWest", className: "north-west" },
    { direction: "SouthEast", className: "south-east" },
    { direction: "SouthWest", className: "south-west" },
  ];

  return (
    <div className="agent-native-shell">
      <RagnarokCursor />
      <header className="agent-native-titlebar">
        <div
          className="agent-titlebar-drag"
          data-tauri-drag-region
          onDoubleClick={() => control("window-maximize", () => getCurrentWindow().toggleMaximize())}
          title="Arraste para mover; dois cliques para maximizar"
        >
          <span className="agent-titlebar-icon" data-tauri-drag-region>
            <svg width="25" height="25" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.2" focusable="false" aria-hidden="true">
              <circle cx="16" cy="16" r="12" />
              <path d="M5.5 16c5.5-7 15.5-7 21 0-5.5 7-15.5 7-21 0Z" />
              <circle cx="16" cy="16" r="3.7" />
              <path d="M16 1v4m0 22v4M1 16h4m22 0h4" />
            </svg>
          </span>
          <span className="agent-titlebar-wordmark" data-tauri-drag-region>
            <span className="agent-titlebar-eyebrow" data-tauri-drag-region>SEGREDO GSM SERVER</span>
            <strong data-tauri-drag-region>Agente Remoto</strong>
          </span>

        </div>
        {windowError && <span className="agent-titlebar-error" role="alert">{windowError}</span>}
        <div className="agent-titlebar-controls" aria-label="Controles da janela">
          <button type="button" className="agent-chrome-button" title="Minimizar"
            aria-label="Minimizar janela" onClick={() => control("window-minimize", () => getCurrentWindow().minimize())}>
            <Minus size={17} aria-hidden="true" />
          </button>
          <button type="button" className="agent-chrome-button" title={maximized ? "Restaurar" : "Maximizar"}
            aria-label={maximized ? "Restaurar janela" : "Maximizar janela"}
            onClick={() => control("window-maximize", () => getCurrentWindow().toggleMaximize())}>
            {maximized ? <Copy size={15} aria-hidden="true" /> : <Square size={14} aria-hidden="true" />}
          </button>
          <button type="button" className="agent-chrome-button agent-chrome-close"
            title="Ocultar na bandeja (não encerra o agente)"
            aria-label="Ocultar janela na bandeja"
            onClick={() => control("window-hide", () => getCurrentWindow().hide())}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      </header>
      <div className="agent-native-body">
        <RemoteAgentLogin />
      </div>
      {!maximized && edges.map((edge) => (
        <div key={edge.direction} className={`agent-resize-handle ${edge.className}`}
          role="presentation" onMouseDown={(event) => {
            if (event.button !== 0) return;
            event.preventDefault();
            resize(edge.direction);
          }} />
      ))}
    </div>
  );
}

/**
 * @rastro Roteador visual entre a janela do agente e os overlays do Halo.
 * POR_QUE: preservar uma unica entrada React e reutilizar os efeitos antigos.
 * CONTRATO: hash #overlay so renderiza Halo, sem login nem controle de janela.
 * PROVA: comparar janela agent-control e overlays em todos os monitores.
 */
function App() {
  const { currentState, theme } = useStateManager();
  const native = "__TAURI_INTERNALS__" in window;
  const isOverlay = native
    ? window.location.hash === "#overlay"
    : new URLSearchParams(window.location.search).has("state");

  if (!isOverlay) {
    return native ? <AgentWindowChrome /> : <RemoteAgentLogin />;
  }

  return (
    <main className="halo-root" aria-hidden="true">
      <CentralOverlay state={currentState} themeId={theme} />
    </main>
  );
}

export default App;