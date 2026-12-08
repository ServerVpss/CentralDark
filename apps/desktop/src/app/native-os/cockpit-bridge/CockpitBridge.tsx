import { Button } from "./workspaces/button";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ExternalLink, Grid2X2, Star } from "lucide-react";
import inventory from "./preview-inventory.json";
import { CockpitWorkspaceArea } from "./workspaces/CockpitWorkspaceArea";
import { CockpitControlArea } from "./control-room/CockpitControlArea";
import "./cockpit-bridge.css";
import { cockpitIds } from "./sector-ids";

/** Same Cockpit sectors inside the native Hermes desktop shell; no second runtime. */
const mapped = cockpitIds;
// Presentation metadata copied from the Cockpit reference's mod owner (cockpit-live.jsx).
const originalHeaders: Record<string, { title: string; intro: string }> = {
  "geral": {
    "title": "Sala de Controle",
    "intro": "Um centro de comando para todas as superfícies do CentralDark."
  },
  "visao": {
    "title": "Resumo",
    "intro": "Consolide prioridades, histórico e organização da operação."
  },
  "jornada": {
    "title": "Aprender jogando",
    "intro": "Domine o fluxo CentralDark, da intenção à conquista."
  },
  "portal": {
    "title": "Portal",
    "intro": "Produtos, serviços e canais de atendimento em uma superfície."
  },
  "sistema": {
    "title": "Saúde do sistema",
    "intro": "Infraestrutura, capacidade e sinais operacionais."
  },
  "admin": {
    "title": "Administração",
    "intro": "Gerencie identidade, acesso, infraestrutura e integrações."
  },
  "sync": {
    "title": "Minha oficina",
    "intro": "Organize mudanças, revisões e sincronização do código."
  },
  "recibos": {
    "title": "Comprovantes",
    "intro": "Consulte evidências e organize registros verificáveis."
  },
  "raioxvivo": {
    "title": "Raio-X",
    "intro": "Inspecione a arquitetura e a saúde das camadas operacionais."
  },
  "builder-bolt": {
    "title": "Construtor",
    "intro": "Organize projetos, componentes e o fluxo de construção."
  },
  "centraldarkbot": {
    "title": "Estúdio",
    "intro": "Organize conversas e filas do CentralDarkBot."
  },
  "design": {
    "title": "Aparência",
    "intro": "Aplique as peles oficiais e confira a biblioteca do Design System."
  },
  "arquitetura": {
    "title": "Mapa do sistema",
    "intro": "Entenda como as superfícies compartilham o mesmo núcleo."
  },
  "agent-mode": {
    "title": "Modo assistente",
    "intro": "Prepare intenções, tarefas e fluxos para execução coordenada."
  },
  "html-consolidation": {
    "title": "Histórico de páginas",
    "intro": "Navegue pela estrutura e organize revisões de interface."
  },
  "forja": {
    "title": "Forja",
    "intro": "Oficina de construção, validação e revisão de código."
  },
  "forja-regras": {
    "title": "Regras",
    "intro": "Consulte os contratos canônicos de trabalho."
  },
  "forja-inventario": {
    "title": "Inventário",
    "intro": "Organize os recursos, componentes e ambientes existentes."
  },
  "gram-permissions": {
    "title": "Permissões",
    "intro": "Mapeie perfis, escopos e recursos com acesso controlado."
  },
  "hermes": {
    "title": "Hermes",
    "intro": "Organize o trabalho do executor, agentes e tarefas."
  },
  "goals": {
    "title": "Metas",
    "intro": "Organize prioridades e acompanhe seu progresso local."
  },
  "dream-reviewer": {
    "title": "Revisão noturna",
    "intro": "Organize descobertas, aprendizados e próximos passos."
  },
  "genesis": {
    "title": "Gênesis",
    "intro": "Acompanhe a evolução, os critérios e as descobertas do organismo."
  },
  "obsidian": {
    "title": "Obsidian",
    "intro": "Navegue pela organização da memória e das referências."
  },
  "pr1873": {
    "title": "Mapa de mudanças",
    "intro": "Organize revisões, PRs e mudanças por área."
  },
  "gram": {
    "title": "Mensagens",
    "intro": "Organize conversas, contatos, canais e rascunhos."
  },
  "unigram": {
    "title": "Unigram",
    "intro": "Acesso à organização do aplicativo original de mensagens."
  },
  "downloads": {
    "title": "Baixar arquivos",
    "intro": "Organize os pacotes e referências das superfícies CentralDark."
  },
  "centraldark-halo": {
    "title": "CentralDark Halo",
    "intro": "Visualize a superfície de overlay e seus controles."
  }
};
const localStateKey = "centraldark-harness-cockpit-tabs-v1";
const sectionKey = "centraldark-harness-cockpit-favorites-v1";
// Tabs not stored in the inventory were declared by the Cockpit mod[id].tabs owner.
const originalTabs: Record<string, string[]> = {
  visao: ["Visão executiva", "Atividade local", "Prioridades"],
  sync: ["Revisões", "Sincronização", "Histórico"],
  raioxvivo: ["Ambientes", "Processos", "Conectores", "Evidências"],
  "agent-mode": ["Tarefas", "Agentes", "Fluxos"],
  forja: ["Executor", "Projetos", "Validação", "Inventário"],
  "gram-permissions": ["Perfis", "Escopos", "Recursos", "Auditoria"],
  goals: ["Minhas metas", "Acompanhamento", "Histórico"],
  obsidian: ["Cofre", "Notas locais", "Referências", "Estação Dot", "Checklist Diário"]
};
const knownTabs = (route: string): string[] =>
  [...new Set([
    ...((inventory.subs as Record<string, string[]>)[route] || []),
    ...(originalTabs[route] || [])
  ])];
const firstTab = (route: string) => knownTabs(route)[0] || "";
function readStored(key: string): string {
  try { return localStorage.getItem(key) || ""; } catch { return ""; }
}
function setStored(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* local-only */ }
}
function shouldShowControlRoom(route: string, active: string) {
  if (route === "geral") return true;
  if (route === "visao") return active !== "Prioridades";
  if (route === "agent-mode") return active !== "Fluxos";
  if (route === "raioxvivo") return ["Ambientes", "Processos"].includes(active);
  if (route === "sistema") return ["Mega Painel", "Status", "Runtime / Capabilities", "Radar"].includes(active);
  if (route === "admin") return ["Visão geral", "Contas / Conexões"].includes(active);
  return route === "portal" && active === "Financeiro";
}
// Route identities are owned by sector-ids.ts.
export function CockpitBridge({ route, onNavigate, skin, onSkin }: {
  route: string; onNavigate: (target: string) => void; skin: string; onSkin: (skin: string) => void;
}) {
  const info = inventory.items.find(item => item.id === route);
  const group = inventory.groups.find(group => group.ids.includes(route));
  const heading = originalHeaders[route];
  const tabs = useMemo(() => knownTabs(route), [route]);
  const [active, setActive] = useState(() => {
    const saved = readStored(localStateKey + ":" + route);
    return saved && knownTabs(route).includes(saved) ? saved : firstTab(route);
  });
  const [favorite, setFavorite] = useState(() => readStored(sectionKey + ":" + route) === "true");
  useEffect(() => {
    const stored = readStored(localStateKey + ":" + route);
    setActive(stored && knownTabs(route).includes(stored) ? stored : firstTab(route));
    setFavorite(readStored(sectionKey + ":" + route) === "true");
  }, [route]);
  const selectTab = (tab: string) => {
    if (!tabs.includes(tab)) return;
    setActive(tab);
    setStored(localStateKey + ":" + route, tab);
  };
  const onTarget = (target: string) => {
    const raw = String(target || "");
    if (!raw) return;
    if (raw === "admin/contas") {
      setStored(localStateKey + ":admin", "Contas / Conexões");
      if (route === "admin") selectTab("Contas / Conexões");
      else onNavigate("cd:admin");
      return;
    }
    const colon = raw.indexOf(":");
    const id = colon >= 0 ? raw.slice(0, colon) : raw;
    const tab = colon >= 0 ? raw.slice(colon + 1) : "";
    if (!mapped.has(id)) {
      if (id === "hermes" || id === "os") onNavigate("hermes");
      return;
    }
    if (tab && knownTabs(id).includes(tab)) setStored(localStateKey + ":" + id, tab);
    if (route === id && tab) selectTab(tab);
    else if (id !== route) onNavigate("cd:" + id);
  };
  if (!info) return null;
  return <section className="cdos-cockpit-bridge" data-cockpit-route={route}>
    <div className="cdos-cockpit-bridge-heading">
      <div>
        <span className="cdos-eyebrow">{group?.name} / CentralDark OS</span>
        <h1>{heading?.title ?? info.name}</h1>
        <p>{heading?.intro ?? info.desc}</p>
      </div>
      <div className="cdos-cockpit-bridge-actions">
        <Button variant="outline" type="button" aria-pressed={favorite}
          onClick={() => { setFavorite(!favorite); setStored(sectionKey + ":" + route, String(!favorite)); }}>
          <Star className={favorite ? "star-filled" : ""} />{favorite ? "Fixado" : "Fixar"}
        </Button>
        <Button variant="ghost" type="button" onClick={() => onNavigate("overview")}><Grid2X2/>Visão geral</Button>
      </div>
    </div>
    {tabs.length > 0 && <nav className="cdos-cockpit-bridge-tabs" role="tablist"
      aria-label={"Abas de " + info.name}>
      {tabs.map(tab => <button role="tab" key={tab} type="button"
        aria-selected={active === tab} className={active === tab ? "selected" : ""}
        onClick={() => selectTab(tab)}>{tab}</button>)}
    </nav>}
    <div className="cdos-cockpit-bridge-content">
      {shouldShowControlRoom(route, active) ?
        <CockpitControlArea key={route + "|" + active} route={route} active={active} onTarget={onTarget} skin={skin} onSkin={onSkin} /> :
        <CockpitWorkspaceArea key={route + "|" + active} route={route} active={active} onTarget={onTarget} skin={skin} onSkin={onSkin} />}
    </div>
    <div className="cdos-cockpit-bridge-foot">
      {/* Integration metadata: imported fixture data is demonstrative, not production telemetry. */}
      <span>CentralDark OS · Instinto Superior</span>
      <span>Organização local · {inventory.items.length} destinos</span>
      <a href="https://github.com/ServerVpss/CentralDark" target="_blank" rel="noreferrer">
        Fonte canônica <ExternalLink size={13}/>
      </a>
      <button type="button" onClick={() => onNavigate("cd:forja")}>Abrir Forja <ArrowRight size={13}/></button>
    </div>
  </section>;
}
