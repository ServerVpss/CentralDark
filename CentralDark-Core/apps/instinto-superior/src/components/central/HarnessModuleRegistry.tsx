/*
 * #OBSERVACOES# | CENTRALDARK.HARNESS.MODULE_REGISTRY.CARD
 * @owner: apps/instinto-superior/config/harness-module-registry.json
 * @doc_ref: docs/ARQUITETURA/INSTINTO-SUPERIOR-HARNESS-MODULOS.md
 * @last_updated: 2026-10-23T03:05:00.000Z
 * @scope: card dos módulos; PROVEN travado (🟢🔒) separado da sessão ao vivo.
 */
import { ExternalLink, CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";

type HarnessModule = {
  id: string;
  label: string;
  owner: string;
  transport: string;
  status: "PROVEN" | "UNKNOWN";
  runtimeUrl?: string;
  evidence?: string;
  lastObserved?: "OFFLINE_2026_10_17";
  locked?: boolean;
  liveNote?: string;
};

const MODULES: HarnessModule[] = [
  { id: "centraldark-halo", label: "Segredo Agente Remoto", owner: "apps/modulos/segredo-agente-remoto", transport: "import nativo no CockpitShell · Hermes/Cua preservados", status: "UNKNOWN", evidence: "apps/instinto-superior/src/components/central/CentralDarkHaloHarness.tsx" },
  { id: "hermes", label: "Hermes", owner: "apps/modulos/HERMES-CORE", transport: "MCP/RDC", status: "PROVEN" },
  { id: "claude-code", label: "Claude Code", owner: "owner externo / VS Code", transport: "VS Code/SSH", status: "UNKNOWN" },
  { id: "chatgpt-cowork", label: "ChatGPT / Cowork", owner: "owner externo / Work", transport: "Work/browser", status: "UNKNOWN" },
  { id: "vscode", label: "VS Code", owner: "apps/modulos/HERMES-CORE/extensions/hermes-vscode-router-provider", transport: "VS Code Remote", status: "PROVEN" },
  { id: "figma", label: "Figma", owner: "Figma connector", transport: "MCP", status: "PROVEN" },
  { id: "obsidian", label: "Obsidian", owner: "apps/modulos/obsidian-plugin-grafo-vivo", transport: "Grafo Vivo", status: "UNKNOWN" },
  { id: "notifications-recipe", label: "Notificações e receitas", owner: "apps/instinto-superior/src/components/central/CentralNotificacoes.tsx", transport: "Supabase/RLS · comando ao abrir · broker pendente", status: "UNKNOWN" },
  { id: "voice-semantic", label: "Classificador de voz", owner: ".claude/skills/synced/voice-semantic-classifier/SKILL.md", transport: "Fala → intenção → agente autorizado", status: "UNKNOWN" },
  { id: "screenpipe-audio-casa", label: "Screenpipe · áudio da Casa", owner: ".agents/skills/screenpipe-live-observer/SKILL.md", transport: "Tailscale/Screenpipe · áudio degradado na última medição", status: "UNKNOWN" },
  { id: "casa-vps-ssh", label: "Casa → VPS · Tailscale SSH", owner: "scripts/remote-bridge/canonical/CENTRALDARK-VPS-UPDATE.ps1", transport: "100.90.199.124:22 · host key estrita · fallback público existente", status: "PROVEN", lastObserved: "OFFLINE_2026_10_17", evidence: "docs/receipts/SSH-CASA-VPS-LOCK-20261014.md" },
  { id: "vscode-restore", label: "CentralDark VS Code Restore 0.1.4", owner: "VS Code · Casa SEGREDO", transport: "Extensão instalada · prova em sessão histórica", status: "PROVEN", lastObserved: "OFFLINE_2026_10_17", evidence: "Captura de sessão Windows/VS Code fornecida pelo CHEFE em 17/10" },
  { id: "vscode-remote-ssh", label: "VS Code Remote-SSH 0.128.0", owner: "VS Code · Casa SEGREDO", transport: "Remote-SSH oficial · transporte Casa → VPS", status: "PROVEN", lastObserved: "OFFLINE_2026_10_17", evidence: "Captura de sessão Windows/VS Code fornecida pelo CHEFE em 17/10" },
  { id: "casa-jea-winrm", label: "Casa JEA · WinRM 5985 via Tailscale", owner: "Hermes skill devops/centraldark-casa-jea", transport: "VPS 100.90.199.124 → Tailscale → Casa 100.123.93.25:5985 → JEA CentralDark-Harness · VER/PEDIR/MEXER/allow 🟢🔒", status: "PROVEN", locked: true, evidence: "apps/instinto-superior/config/harness-module-registry.json#casa-jea-winrm · provado 22/10/2026 23:38:13 BRT", liveNote: "SESSÃO AO VIVO · só pelo sensor scripts/lupa/validar-harness-casa-jea.mjs; ⚠️ com causa não rebaixa o PROVEN" },
  { id: "terminal-visivel-sol-casa", label: "Terminal visível SOL → Casa", owner: "Desktop Commander · Casa SEGREDO", transport: "Dispatch → Cowork → Desktop Commander → conhost.exe → PowerShell visível (sessão 1) · só leitura 🟢🔒", status: "PROVEN", locked: true, evidence: "apps/instinto-superior/config/harness-module-registry.json#terminal-visivel-sol-casa · 22/10/2026 23:47 BRT · foto confirmada pelo CHEFE", liveNote: "SESSÃO AO VIVO · não medida nesta tela; receita: Start-Process conhost.exe (nunca Start-Process powershell)" },
];

export function HarnessModuleRegistry() {
  return (
    <section aria-labelledby="harness-module-registry" className="rounded-lg border border-border p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 id="harness-module-registry" className="font-semibold">🧩 Módulos do Harness</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            O cockpit orquestra; cada motor continua no seu owner e transporte.
            Verde representa prova documentada; sessão atual é uma camada separada.
          </p>
        </div>
        <span className="font-mono text-[10px] text-muted-foreground">ONE_SYSTEM_ONLY</span>
      </div>
      <div className="mt-3 rounded-md border border-border bg-muted/10 p-2 text-xs" aria-label="Funil canônico de execução">
        <strong>🪡 Funil Michelin · 3 provas independentes</strong>
        <p className="mt-1 text-muted-foreground">
          1. Fonte/skill e owner → 2. Transporte autenticado e sessão → 3. Execução, readback, CI e efeito no runtime.
        </p>
        <p className="mt-1 text-muted-foreground">
          Plugin, extensão, SSH e Tailscale são transportes ou capacidades da mesma família; não substituem o executor Hermes.
        </p>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {MODULES.map((modulo) => (
          <article key={modulo.id} className="rounded-md border border-border bg-muted/10 p-3">
            <div className="flex items-center justify-between gap-2">
              <strong className="text-sm">{modulo.label}</strong>
              <span className={modulo.status === "PROVEN" ? "text-xs text-emerald-500" : "text-xs text-amber-500"}>
                {modulo.status === "PROVEN" ? (modulo.locked ? "🟢🔒 EVIDÊNCIA PROVADA · TRAVADA" : "EVIDÊNCIA PROVADA") : "SEM PROVA DE RUNTIME"}
              </span>
            </div>
            <p className="mt-1 break-all font-mono text-[10px] text-muted-foreground">OWNER · {modulo.owner}</p>
            <p className="mt-1 text-xs text-muted-foreground">TRANSPORTE · {modulo.transport}</p>
            {modulo.evidence ? <p className="mt-1 break-all text-[10px] text-muted-foreground">RECIBO · {modulo.evidence}</p> : null}
            <p className="mt-1 text-[10px] text-muted-foreground">
              {modulo.liveNote ?? "SESSÃO AO VIVO · NÃO MEDIDA NESTA TELA"}{modulo.lastObserved ? " · ÚLTIMA CONSULTA 17/10: CONECTOR OFFLINE" : ""}
            </p>
            {modulo.runtimeUrl ? (
              <Button asChild size="sm" variant="outline" className="mt-2">
                <a href={modulo.runtimeUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="mr-1 size-3" /> Abrir runtime
                </a>
              </Button>
            ) : (
              <Button size="sm" variant="outline" className="mt-2" disabled title="Rota de runtime ainda não comprovada">
                <CircleHelp className="mr-1 size-3" /> Runtime UNKNOWN
              </Button>
            )}
          </article>
        ))}
      </div>
      <p className="mt-3 text-[11px] text-muted-foreground">
        Regra: intenção entra pela porta CentralDark; despacho só ocorre com owner, transporte,
        sessão e receipt comprovados. UNKNOWN não vira PASS.
      </p>
    </section>
  );
}
