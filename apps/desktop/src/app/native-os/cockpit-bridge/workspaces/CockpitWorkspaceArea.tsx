import { useEffect, useState, type FormEvent } from "react";
import { CompactMarkdown } from "@/components/chat/compact-markdown";
import { Button } from "./button";
import { BookOpen, Check, Plus, RefreshCw, Save } from "lucide-react";
import { CentralDarkEye } from "@/components/brand-mark";
import inventory from "../preview-inventory.json";
import Workspaces from "./CockpitWorkspaces";
import "./native-workspace.css";

const KEY = "centraldark-harness-cockpit-workspaces-v1";
const FAVORITES = "centraldark-harness-cockpit-favorites-v1:";
type Activity = { action: string; time: string };
type Task = { id: number; name: string; done: boolean };
type Local = {
  checks: Record<string, boolean>;
  logs: Activity[];
  tasks: Record<string, Task[]>;
  notes: Record<string, string>;
  haloOn: boolean;
  haloMode: string;
  haloMotion: boolean;
};
const defaults: Local = {
  checks: {}, logs: [], tasks: {}, notes: {},
  haloOn: false, haloMode: "Atenção", haloMotion: false
};
function restore(): Local {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "null");
    return v && typeof v === "object" ? { ...defaults, ...v } : defaults;
  } catch { return defaults; }
}
function Eye({ large }: { large?: boolean }) {
  return <CentralDarkEye size={large ? 105 : 26} className={large ? "rov big" : "rov"} />;
}
// Read the two existing vault artifacts through Hermes Desktop's native file preview.
// The device-specific binding is a UI preference, never a second copy of the memory.
const VAULT_BINDING = "centraldark-harness-obsidian-vault";
const VAULT_ARTIFACTS = {
  station: ".obsidian/plugins/centraldark-grafo-vivo/index.html",
  checklist: "00-MAPA-SISTEMA/CHECK-LIST-DIARIO.md"
} as const;
type VaultView = keyof typeof VAULT_ARTIFACTS;
function readVaultBinding() {
  try { return localStorage.getItem(VAULT_BINDING) || ""; } catch { return ""; }
}
function vaultArtifact(root: string, view: VaultView) {
  return root.replace(/[\\/]+$/, "") + "/" + VAULT_ARTIFACTS[view];
}
function offlineDocument(html: string) {
  // Opaque-origin frame: no Electron bridge, parent access, network or forms.
  // Retain the original page and its inline offline controls.
  const policy = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">';
  if (!/<head(?:\s[^>]*)?>/i.test(html)) throw new Error("Página offline inválida");
  return html.replace(/<head(?:\s[^>]*)?>/i, head => head + policy);
}
function VaultArtifactView({ view }: { view: VaultView }) {
  const [root, setRoot] = useState(readVaultBinding);
  const [revision, setRevision] = useState(0);
  const [record, setRecord] = useState<{ text: string; bytes: number; sha: string; readAt: string } | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const station = view === "station";
  useEffect(() => {
    let current = true;
    setRecord(null); setError(""); setLoading(false);
    if (!root) return () => { current = false; };
    setLoading(true);
    void (async () => {
      try {
        const response = await window.hermesDesktop.readFileText(vaultArtifact(root, view));
        if (!("text" in response) || typeof response.text !== "string" || !response.text || response.binary || response.truncated)
          throw new Error("Arquivo ausente ou leitura incompleta");
        if (station) offlineDocument(response.text);
        const bytes = new TextEncoder().encode(response.text);
        if (response.byteSize !== undefined && response.byteSize !== bytes.byteLength)
          throw new Error("Leitura não corresponde ao tamanho do arquivo");
        const hash = await crypto.subtle.digest("SHA-256", bytes);
        const sha = Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, "0")).join("");
        if (current) setRecord({ text: response.text, bytes: bytes.byteLength, sha, readAt: new Date().toLocaleString("pt-BR") });
      } catch {
        if (current) setError("Não foi possível ler o arquivo completo do cofre. Confira a pasta BRAIN e tente novamente.");
      } finally { if (current) setLoading(false); }
    })();
    return () => { current = false; };
  }, [root, view, revision, station]);
  const chooseVault = async () => {
    try {
      const [selected] = await window.hermesDesktop.selectPaths({
        title: "Selecionar cofre BRAIN do Obsidian", directories: true, multiple: false,
        ...(root ? { defaultPath: root } : {})
      });
      if (!selected) return;
      const proof = await window.hermesDesktop.readFileText(vaultArtifact(selected, "checklist"));
      if (!("text" in proof) || !proof.text || proof.binary || proof.truncated) throw new Error("Cofre inválido");
      localStorage.setItem(VAULT_BINDING, selected);
      setRoot(selected); setRevision(v => v + 1);
    } catch { setError("Selecione o cofre BRAIN que contém a nota canônica."); }
  };
  return <section className="ws-root" data-vault-view={view}>
    <div className="ws-context">
      <div>
        <span className="eyebrow">CENTRALDARK · {station ? "GUARDIÃO DA MEMÓRIA" : "CONTINUIDADE OPERACIONAL"}</span>
        <h2>{station ? "Estação Dot" : "Checklist Diário"}</h2>
        <p>{station ? "Página original do cofre · leitura offline, sem telemetria ao vivo." : "Nota canônica do vault BRAIN · somente leitura."}</p>
      </div>
      <div className="ws-inline-actions">
        <Button variant="outline" size="sm" onClick={() => void chooseVault()}>Selecionar cofre</Button>
        <Button variant="outline" size="sm" disabled={!root || loading} onClick={() => setRevision(v => v + 1)}><RefreshCw size={15}/>Atualizar leitura</Button>
      </div>
    </div>
    {!root && <p className="ws-muted">Selecione a pasta do cofre BRAIN existente.</p>}
    {loading && <p role="status" className="ws-muted">Lendo o arquivo real do cofre...</p>}
    {error && <p role="alert" className="ws-muted">{error}</p>}
    {record && <>
      {station
        ? <iframe title="Estação Dot — Guardião da Memória" sandbox="allow-scripts allow-downloads" referrerPolicy="no-referrer" srcDoc={offlineDocument(record.text)} style={{width:"100%",height:"clamp(560px, 78vh, 1100px)",border:0,borderRadius:"var(--radius-xl)",background:"var(--background)"}}/>
        : <article className="ws-panel" style={{padding:20,minWidth:0}}><CompactMarkdown text={record.text} /></article>}
      <p className="ws-muted" data-vault-sha={record.sha}>Origem: cofre local · {record.bytes.toLocaleString("pt-BR")} bytes · Leitura: {record.readAt} · SHA-256 {record.sha.slice(0,12)} · Sincronização com a MAIN não verificada nesta leitura.</p>
    </>}
  </section>;
}

/** Cockpit workspace logic mounted inside the existing Hermes Desktop shell.
 *  Local notes, tasks and checks remain local; no secrets, gateway writes or SSH. */
export function CockpitWorkspaceArea({ route, active, onTarget, skin, onSkin }: {
  route: string; active?: string; onTarget: (target: string) => void; skin: string; onSkin: (skin: string) => void;
}) {
  const [state, setState] = useState<Local>(restore);
  const [toast, setToast] = useState("");
  const [taskText, setTaskText] = useState("");
  const [noteText, setNoteText] = useState(() => state.notes[route] || "");
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }, [state]);
  useEffect(() => { setNoteText(state.notes[route] || ""); setTaskText(""); }, [route]);
  const record = (action: string) => {
    setState(prev => ({
      ...prev, logs: [{ action, time: new Date().toISOString() }, ...prev.logs].slice(0, 80)
    }));
  };
  const toggleCheck = (id: string) => {
    setState(prev => ({ ...prev, checks: { ...prev.checks, [id]: !prev.checks[id] } }));
  };
  const setHaloOn = (updater: boolean | ((prev: boolean) => boolean)) =>
    setState(prev => ({ ...prev, haloOn: typeof updater === "function" ? updater(prev.haloOn) : updater }));
  const setHaloMotion = (updater: boolean | ((prev: boolean) => boolean)) =>
    setState(prev => ({ ...prev, haloMotion: typeof updater === "function" ? updater(prev.haloMotion) : updater }));
  const setHaloMode = (haloMode: string) => setState(prev => ({ ...prev, haloMode }));
  const addTask = (event: FormEvent) => {
    event.preventDefault();
    const name = taskText.trim();
    if (!name) return;
    const task: Task = { id: Date.now(), name, done: false };
    setState(prev => ({
      ...prev, tasks: { ...prev.tasks, [route]: [...(prev.tasks[route] || []), task] }
    }));
    setTaskText("");
    record("Adicionou item local em " + route);
  };
  const toggleTask = (id: number) => {
    setState(prev => ({
      ...prev, tasks: { ...prev.tasks,
        [route]: (prev.tasks[route] || []).map(task => task.id === id ? { ...task, done: !task.done } : task)
      }
    }));
    record("Atualizou etapa de tarefa local em " + route);
  };
  const tasks = state.tasks[route] || [];
  const taskBoard = () => <div className="cdos-cockpit-native-tasks">
    <form onSubmit={addTask}>
      <input value={taskText} onChange={e => setTaskText(e.target.value)}
        placeholder="Adicionar item de organização" aria-label="Novo item" />
      <button type="submit" disabled={!taskText.trim()}><Plus size={15}/> Adicionar</button>
    </form>
    <div className="cdos-cockpit-native-task-columns">
      {([{ label: "A organizar", done: false }, { label: "Revisado", done: true }]).map(column =>
        <section key={column.label}>
          <h3>{column.label}<span>{tasks.filter(task => task.done === column.done).length}</span></h3>
          {tasks.filter(task => task.done === column.done).map(task =>
            <div className="cdos-cockpit-native-task" key={task.id}>
              <span>{task.name}</span>
              <button type="button" onClick={() => toggleTask(task.id)}
                aria-label={"Alterar etapa de " + task.name}>{task.done ? <RefreshCw size={16}/> : <Check size={16}/>}</button>
            </div>)}
          {!tasks.some(task => task.done === column.done) &&
            <p className="cdos-cockpit-task-empty">Sem itens nesta coluna</p>}
        </section>)}
    </div>
  </div>;
  const notesEditor = () => <div className="cdos-cockpit-native-notes">
    <div><BookOpen size={17}/><span>Anotações locais — não insira credenciais</span>
      <button type="button" onClick={() => {
        setState(prev => ({ ...prev, notes: { ...prev.notes, [route]: noteText } }));
        record("Salvou anotações locais em " + route);
        setToast("Anotações salvas neste dispositivo");
      }}><Save size={15}/> Salvar</button>
    </div>
    <textarea value={noteText} onChange={e => setNoteText(e.target.value)}
      aria-label="Anotações locais" placeholder="Escreva ideias ou instruções da área..." rows={5}/>
  </div>;
  const stars = inventory.items.filter(item => {
    try { return localStorage.getItem(FAVORITES + item.id) === "true"; } catch { return false; }
  }).map(item => item.id);
  if (route === "obsidian" && (active === "Estação Dot" || active === "Checklist Diário")) {
    return <VaultArtifactView view={active === "Estação Dot" ? "station" : "checklist"} />;
  }
  return <>
    <Workspaces
      route={route}
      active={active || ""}
      inventory={inventory}
      checks={state.checks}
      logs={state.logs}
      stars={stars}
      goTarget={onTarget}
      toggleCheck={toggleCheck}
      record={record}
      setToast={setToast}
      taskBoard={taskBoard}
      notesEditor={notesEditor}
      skin={skin}
      setSkin={onSkin}
      ROV={Eye}
      haloOn={state.haloOn}
      setHaloOn={setHaloOn}
      haloMode={state.haloMode}
      setHaloMode={setHaloMode}
      haloMotion={state.haloMotion}
      setHaloMotion={setHaloMotion}
    />
    {toast && <div className="cdos-cockpit-toast" role="status">
      {toast}<button type="button" onClick={() => setToast("")} aria-label="Fechar aviso">×</button>
    </div>}
  </>;
}
