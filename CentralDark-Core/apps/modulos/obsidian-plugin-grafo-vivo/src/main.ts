// CentralDark Plugin — ponto de entrada único; Grafo Vivo permanece módulo existente.
// Registra views, comandos, Hub de conhecimento e autoatualizador.

import { FileSystemAdapter, Modal, normalizePath, Notice, Platform, Plugin, TFile, WorkspaceLeaf } from "obsidian";
import { GrafoVivoView, VIEW_TYPE_GRAFO_VIVO } from "./view";
import { Grafo3DView, VIEW_TYPE_GRAFO_3D } from "./view3d";
import { DEFAULT_SETTINGS, GrafoVivoSettings, GrafoVivoSettingTab } from "./settings";
import { AutoAtualizador } from "./autoUpdater";
import { SemanticClient } from "./semantic";
import { KnowledgeHubClient } from "./knowledgeHub";
import { installCentralDarkDateFormatting } from "../../../../central-horario/frontend";

installCentralDarkDateFormatting();

export default class GrafoVivoPlugin extends Plugin {
  settings: GrafoVivoSettings = DEFAULT_SETTINGS;
  autoUpdater!: AutoAtualizador;
  semanticClient: SemanticClient | null = null;
  knowledgeHubClient: KnowledgeHubClient | null = null;
  private pendingKnowledgeSync = new Map<string, number>();

  async onload() {
    await this.loadSettings();
    this.knowledgeHubClient = new KnowledgeHubClient(this);

    this.registerView(
      VIEW_TYPE_GRAFO_VIVO,
      (leaf) => new GrafoVivoView(leaf, this),
    );

    this.registerView(
      VIEW_TYPE_GRAFO_3D,
      (leaf) => new Grafo3DView(leaf, this),
    );

    this.registerEvent(this.app.vault.on("create", (file) => this.agendarKnowledgeAutoSync(file)));
    this.registerEvent(this.app.vault.on("modify", (file) => this.agendarKnowledgeAutoSync(file)));

    this.addRibbonIcon("git-fork", "Abrir Grafo Vivo CentralDark", () => {
      this.ativarView();
    });

    this.addRibbonIcon("orbit", "Abrir Grafo 3D · Jarvis", () => {
      this.ativarView3D();
    });

    this.addCommand({
      id: "abrir-grafo-3d",
      name: "Abrir Grafo 3D · Jarvis",
      callback: () => this.ativarView3D(),
    });

    this.addCommand({
      id: "abrir-estacao-dot-offline",
      name: "Abrir Estação Dot offline",
      callback: async () => {
        const path = this.pluginAssetPath("index.html");
        if (!path) {
          new Notice("Pasta do CentralDark Plugin indisponível.");
          return;
        }
        try {
          const html = await this.app.vault.adapter.read(path);
          if (html.length > 1024 * 1024 || !/<head\s*>/i.test(html)) {
            new Notice("O index.html não é um painel offline válido.");
            return;
          }
          const modal = new Modal(this.app);
          modal.setTitle("Estação Dot · offline");
          modal.modalEl.style.width = "min(96vw, 1280px)";
          const frame = modal.contentEl.createEl("iframe", {
            title: "Estação Dot offline",
            attr: { sandbox: "allow-scripts allow-downloads", referrerpolicy: "no-referrer" },
          });
          frame.style.cssText = "width:100%;height:76vh;border:0";
          const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'";
          frame.srcdoc = html.replace(/<head\s*>/i, (head) => head + '<meta http-equiv="Content-Security-Policy" content="' + policy + '">');
          modal.onClose = () => modal.contentEl.empty();
          modal.open();
        } catch {
          new Notice("Não consegui ler o index.html da Estação na pasta do plugin.");
        }
      },
    });

    this.addCommand({
      id: "abrir-controle-manutencao",
      name: "Abrir Controle de Manutenção",
      callback: () => {
        const configured = this.settings.maintenancePageUrl;
        const url = typeof configured === "string" ? configured.trim() : "";
        if (!/^https:\/\/chatgpt\.com\/space\/page_[a-f0-9]{32}$/.test(url)) {
          new Notice("Configure o link da Página do ChatGPT nas opções do CentralDark Plugin.");
          return;
        }
        window.open(url, "_blank", "noopener,noreferrer");
      },
    });

    this.addCommand({
      id: "abrir-grafo-vivo",
      name: "Abrir Grafo Vivo CentralDark",
      callback: () => this.ativarView(),
    });

    this.addCommand({
      id: "publicar-nota-no-hub-centraldark",
      name: "Enviar nota ativa para o Hub de conhecimento",
      callback: async () => {
        try {
          const receipt = await this.knowledgeHubClient!.publishActiveNote();
          const eventId = receipt.event_id || "evento aceito";
          const status = receipt.status || "CANDIDATE";
          new Notice(`Hub CentralDark: ${status} · ${eventId}`, 10000);
        } catch (error: any) {
          new Notice(`Hub CentralDark indisponível: ${error?.message || error}`, 10000);
        }
      },
    });

    this.addCommand({
      id: "checar-atualizacao-grafo-vivo",
      name: "Checar atualização do plugin agora",
      callback: () => this.autoUpdater.checarComPrompt(),
    });

    this.addCommand({
      id: "rollback-grafo-vivo",
      name: "Rollback: voltar para a versão anterior do plugin",
      callback: () => this.autoUpdater.fazerRollback(),
    });

    if (Platform.isDesktopApp) {
      const adapter = this.app.vault.adapter;
      const vaultRoot = adapter instanceof FileSystemAdapter ? adapter.getBasePath() : undefined;
      this.semanticClient = new SemanticClient(this.settings, vaultRoot);

      this.addCommand({
        id: "semantic-expand-selection",
        name: "Semântica local: expandir seleção/linha",
        editorCallback: async (editor) => {
          const text = editor.getSelection().trim() || editor.getLine(editor.getCursor().line).trim();
          if (!text) {
            new Notice("Sem texto para expansão semântica.");
            return;
          }
          try {
            const result = await this.semanticClient!.expand(text, 8);
            const terms = Array.isArray(result?.candidates)
              ? result.candidates.map((item: any) => item?.term).filter(Boolean)
              : [];
            new Notice(
              terms.length ? `Semântica local: ${terms.join(", ")}` : "Sem candidatos semânticos conhecidos.",
              10000,
            );
          } catch (error: any) {
            new Notice(`Semântica local indisponível: ${error?.message || error}`, 10000);
          }
        },
      });

      this.addCommand({
        id: "semantic-model-info",
        name: "Semântica local: verificar modelo",
        callback: async () => {
          try {
            const info = await this.semanticClient!.modelInfo();
            new Notice(`${info?.model_id || "modelo desconhecido"} · ${info?.loaded === true ? "LOADED" : "UNKNOWN"}`, 10000);
          } catch (error: any) {
            new Notice(`Semântica local indisponível: ${error?.message || error}`, 10000);
          }
        },
      });
    }

    this.addSettingTab(new GrafoVivoSettingTab(this.app, this));

    this.autoUpdater = new AutoAtualizador(this);
    this.autoUpdater.iniciar();
  }

  async onunload() {
    for (const timeoutId of this.pendingKnowledgeSync.values()) {
      window.clearTimeout(timeoutId);
    }
    this.pendingKnowledgeSync.clear();
    this.semanticClient?.stop();
    this.semanticClient = null;
    this.knowledgeHubClient = null;
    this.autoUpdater?.parar();
  }

  private agendarKnowledgeAutoSync(file: unknown) {
    if (!this.settings.knowledgeHubAutoSyncEnabled) return;
    if (!(file instanceof TFile)) return;
    if (file.extension !== "md") return;
    if (!this.knowledgeHubClient) return;

    const previous = this.pendingKnowledgeSync.get(file.path);
    if (previous) window.clearTimeout(previous);

    const delayMs = Math.max(2, this.settings.knowledgeHubAutoSyncDelaySeconds || 12) * 1000;
    const timeoutId = window.setTimeout(async () => {
      this.pendingKnowledgeSync.delete(file.path);
      try {
        const receipt = await this.knowledgeHubClient!.publishFile(file, {
          kind: "obsidian.note.autosync",
          provenance: "Obsidian Grafo Vivo — auto-sync local por criação/modificação de nota",
          syncMode: "auto",
          metadata: {
            route: "OBSIDIAN_PLUGIN -> MEMORIA_API -> BRAIN_LEDGER",
            manifest_hint: this.settings.brainManifestUrl,
          },
        });
        if (receipt.event_id) {
          console.log(`[CentralDark Grafo Vivo] nota sincronizada: ${file.path} -> ${receipt.event_id}`);
        }
      } catch (error) {
        console.warn("[CentralDark Grafo Vivo] auto-sync falhou", file.path, error);
      }
    }, delayMs);

    this.pendingKnowledgeSync.set(file.path, timeoutId);
  }

  async ativarView() {
    const { workspace } = this.app;
    let leaf: WorkspaceLeaf | null = workspace.getLeavesOfType(VIEW_TYPE_GRAFO_VIVO)[0] ?? null;
    if (!leaf) {
      leaf = workspace.getRightLeaf(false);
      if (leaf) await leaf.setViewState({ type: VIEW_TYPE_GRAFO_VIVO, active: true });
    }
    if (leaf) workspace.revealLeaf(leaf);
  }

  async ativarView3D() {
    const { workspace } = this.app;
    let leaf: WorkspaceLeaf | null = workspace.getLeavesOfType(VIEW_TYPE_GRAFO_3D)[0] ?? null;
    if (!leaf) {
      leaf = workspace.getRightLeaf(false);
      if (leaf) await leaf.setViewState({ type: VIEW_TYPE_GRAFO_3D, active: true });
    }
    if (leaf) workspace.revealLeaf(leaf);
  }

  pluginAssetPath(relative: string): string | null {
    const dir = this.manifest.dir;
    return dir ? normalizePath(dir + "/" + relative) : null;
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
}
