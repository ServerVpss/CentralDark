// CentralDark Plugin — ponto de entrada único; Grafo Vivo permanece módulo existente.
// Registra views, comandos, Hub de conhecimento e autoatualizador.

import { FileSystemAdapter, ItemView, Modal, normalizePath, Notice, Platform, Plugin, requestUrl, TFile, WorkspaceLeaf } from "obsidian";
import { GrafoVivoView, VIEW_TYPE_GRAFO_VIVO } from "./view";
import { Grafo3DView, VIEW_TYPE_GRAFO_3D } from "./view3d";
import { DEFAULT_SETTINGS, GrafoVivoSettings, GrafoVivoSettingTab } from "./settings";
import { AutoAtualizador } from "./autoUpdater";
import { SemanticClient } from "./semantic";
import { KnowledgeHubClient } from "./knowledgeHub";
import { installCentralDarkDateFormatting } from "../../../../central-horario/frontend";

installCentralDarkDateFormatting();

const VIEW_TYPE_STATION_DOT = "centraldark-estacao-dot";
const DAILY_NOTE = "00-MAPA-SISTEMA/CHECK-LIST-DIARIO.md";

class StationDotView extends ItemView {
  private readonly gatewayUrl = "https://admin.centralldark.com/";
  private timer: number | undefined;
  private generation = 0;
  private guest: HTMLElement | null = null;
  private livePane: HTMLElement | null = null;
  private offlinePane: HTMLElement | null = null;
  private offlineRendered = false;
  private networkFailed = false;

  constructor(leaf: WorkspaceLeaf, private readonly plugin: GrafoVivoPlugin) {
    super(leaf);
  }

  getViewType() { return VIEW_TYPE_STATION_DOT; }
  getDisplayText() { return "CentralDark"; }

  async onOpen() {
    this.contentEl.empty();
    this.contentEl.style.cssText = "padding:0;display:flex;flex-direction:column;overflow:hidden;height:100%";
    this.livePane = this.contentEl.createDiv();
    this.livePane.style.cssText = "flex:1;min-height:0;display:none";
    this.offlinePane = this.contentEl.createDiv();
    this.offlinePane.style.cssText = "flex:1;min-height:0;overflow:auto;display:none";
    const generation = ++this.generation;
    let wasOnline: boolean | undefined;
    const check = async () => {
      let online = false;
      try {
        const response = await requestUrl({ url: new URL("/api/status", this.gatewayUrl).href, method: "GET", throw: false });
        online = response.status === 200 && response.json?.gateway_running === true;
      } catch {}
      if (generation !== this.generation) return;
      if (online && Platform.isDesktopApp) {
        if (!this.guest) {
          const guest = document.createElement("webview");
          guest.setAttribute("partition", "persist:centraldark-gateway");
          guest.setAttribute("webpreferences", "contextIsolation=yes,sandbox=yes,nodeIntegration=no");
          guest.setAttribute("src", this.gatewayUrl);
          guest.style.cssText = "display:flex;width:100%;height:100%;border:0";
          this.registerDomEvent(guest, "did-fail-load" as keyof HTMLElementEventMap, (event) => {
            const failure = event as Event & { isMainFrame?: boolean; errorCode?: number };
            if (failure.isMainFrame && failure.errorCode !== -3) {
              this.networkFailed = true;
              void this.showOffline();
            }
          });
          this.guest = guest;
          this.livePane?.appendChild(guest);
        } else if (wasOnline === false && this.networkFailed) {
          this.networkFailed = false;
          this.guest.setAttribute("src", this.gatewayUrl);
        }
        if (!this.networkFailed) this.showLive();
      } else {
        await this.showOffline();
      }
      wasOnline = online;
      if (generation === this.generation) this.timer = window.setTimeout(() => void check(), 10000);
    };
    await check();
  }

  private showLive() {
    if (this.livePane) this.livePane.style.display = "flex";
    if (this.offlinePane) this.offlinePane.style.display = "none";
  }

  private async showOffline() {
    if (this.livePane) this.livePane.style.display = "none";
    const pane = this.offlinePane;
    if (!pane) return;
    pane.style.display = "block";
    if (!this.offlineRendered) {
      this.offlineRendered = true;
      await this.plugin.renderOfflineStation(pane);
    }
  }

  connectGateway() {
    if (!this.guest) { new Notice("Admin indisponível."); return; }
    const modal = new Modal(this.app);
    modal.setTitle("Conectar ao Hermes");
    modal.contentEl.createEl("p", { text: "Cole o link temporário do comando hermes webapp --no-open. Ele não será salvo." });
    const input = modal.contentEl.createEl("input", { attr: { type: "password", autocomplete: "off", placeholder: "Link de entrada do Hermes" } });
    input.style.width = "100%";
    const button = modal.contentEl.createEl("button", { text: "Conectar", attr: { type: "button" } });
    modal.onClose = () => { input.value = ""; modal.contentEl.empty(); };
    button.addEventListener("click", () => {
      try {
        const target = new URL(input.value.trim());
        if (target.origin !== new URL(this.gatewayUrl).origin || target.pathname !== "/webapp/launch" || !target.hash || target.username || target.password) throw new Error("invalid");
        input.value = "";
        this.networkFailed = false;
        this.guest?.setAttribute("src", target.href);
        this.showLive();
        modal.close();
      } catch { new Notice("Use somente o link de entrada oficial do Hermes no Admin."); }
    });
    modal.open();
    input.focus();
  }

  async onClose() {
    this.generation++;
    if (this.timer !== undefined) window.clearTimeout(this.timer);
    this.timer = undefined;
    this.guest?.remove();
    this.guest = null;
    this.contentEl.empty();
  }
  private async renderChecklist(container: HTMLElement) {
    container.empty();
    const view = container.createDiv();
    view.createEl("h2", { text: "Checklist Diário" });
    const vault = this.app.vault;
    const candidates = [DAILY_NOTE, "docs/BRAIN/" + DAILY_NOTE, "CentralDark-Core/docs/BRAIN/" + DAILY_NOTE]
      .map((relative) => vault.getAbstractFileByPath(normalizePath(relative)))
      .filter((file): file is TFile => file instanceof TFile);
    if (candidates.length !== 1) {
      view.createEl("p", { text: candidates.length ? "Mais de uma origem encontrada. Confirme o cofre correto." : "Nota canônica não encontrada neste cofre." });
      return;
    }
    const file = candidates[0];
    try {
      const note = await vault.read(file);
      view.createEl("p", { text: "Histórico do cofre · " + file.path + " · modificado em " + new Date(file.stat.mtime).toLocaleString() + ". Não representa o HUD ao vivo." });
      const entries = note.split(/\r?\n/).filter((line) => /^\s*[-*]\s+\[[ xX]\]\s+/.test(line));
      if (!entries.length) {
        view.createEl("p", { text: "A nota não contém itens marcados como checklist." });
        return;
      }
      const list = view.createEl("ul");
      for (const entry of entries) list.createEl("li", { text: entry.trim().replace(/^[-*]\s+/, "") });
    } catch {
      view.createEl("p", { text: "Não foi possível ler a nota canônica." });
    }
  }
}

export default class GrafoVivoPlugin extends Plugin {
  settings: GrafoVivoSettings = DEFAULT_SETTINGS;
  autoUpdater!: AutoAtualizador;
  semanticClient: SemanticClient | null = null;
  knowledgeHubClient: KnowledgeHubClient | null = null;
  private pendingKnowledgeSync = new Map<string, number>();
  private stationOpening = false;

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

    this.registerView(VIEW_TYPE_STATION_DOT, (leaf) => new StationDotView(leaf, this));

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
      id: "abrir-estacao-dot",
      name: "Abrir CentralDark",
      callback: () => this.ativarStation(),
    });

    this.addCommand({
      id: "conectar-gateway-local",
      name: "Conectar sessão Hermes",
      callback: async () => {
        await this.ativarStation();
        const view = this.app.workspace.getLeavesOfType(VIEW_TYPE_STATION_DOT)[0]?.view;
        if (view instanceof StationDotView) view.connectGateway();
      },
    });
    this.addCommand({
      id: "abrir-estacao-dot-offline",
      name: "Abrir Estação Dot offline",
      callback: async () => {
        const modal = new Modal(this.app);
        modal.setTitle("Estação Dot · offline");
        modal.modalEl.style.width = "min(96vw, 1280px)";
        modal.onClose = () => modal.contentEl.empty();
        await this.renderOfflineStation(modal.contentEl);
        modal.open();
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

  async ativarStation() {
    if (this.stationOpening) return;
    this.stationOpening = true;
    try {
      const workspace = this.app.workspace;
      let leaf = workspace.getLeavesOfType(VIEW_TYPE_STATION_DOT)[0];
      if (!leaf) {
        leaf = workspace.getLeaf("tab");
        await leaf.setViewState({ type: VIEW_TYPE_STATION_DOT, active: true });
      }
      await workspace.revealLeaf(leaf);
    } finally {
      this.stationOpening = false;
    }
  }

  async renderOfflineStation(container: HTMLElement) {
    container.empty();
    const view = container.createDiv();
    const asset = this.pluginAssetPath("index.html");
    if (!asset) {
      view.createEl("p", { text: "Pasta do CentralDark Plugin indisponível." });
      return;
    }
    try {
      const html = await this.app.vault.adapter.read(asset);
      if (html.length > 1024 * 1024 || !/<head\s*>/i.test(html)) {
        view.createEl("p", { text: "O index.html não é um painel offline válido." });
        return;
      }
      const frame = view.createEl("iframe", {
        title: "Estação Dot offline",
        attr: { sandbox: "allow-scripts allow-downloads", referrerpolicy: "no-referrer" },
      });
      frame.style.cssText = "width:100%;height:76vh;border:0";
      const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'";
      frame.srcdoc = html.replace(/<head\s*>/i, (head) => head + '<meta http-equiv="Content-Security-Policy" content="' + policy + '">');
    } catch {
      view.createEl("p", { text: "Não consegui ler o index.html da Estação na pasta do plugin." });
    }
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
