import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CircleAlert, KeyRound, Link2, ShieldCheck, Users } from "lucide-react";
import { SyncActionButton } from "@/components/central/SyncActionButton";
import { rotuloTecnicoHumano } from "@/components/central/EstadoCentralDark";

import { Button } from "@/components/ui/button";
import { lerConexoesCentralDark, lerSaudeInfraCentralDark } from "@/lib/conexoes.functions";
import { supabase } from "@/integrations/supabase/client";

const OAUTH_START_SUPPORTED = new Set([
  "github",
  "notion",
  "gdrive",
  "gmail",
  "tailscale",
  "cloudflare",
]);

function tom(status: string) {
  if (status === "active" || status === "ok")
    return "border-neon-green/30 bg-neon-green/5 text-neon-green";
  if (status === "error" || status === "fail" || status === "expired") {
    return "border-destructive/40 bg-destructive/10 text-destructive";
  }
  return "border-border bg-muted/40 text-muted-foreground";
}

export function ConexoesCentralDark() {
  const ler = useServerFn(lerConexoesCentralDark);
  const q = useQuery({
    queryKey: ["centraldark", "contas-conexoes"],
    queryFn: () => ler(),
    refetchInterval: 60_000,
    retry: false,
  });

  const saudeFn = useServerFn(lerSaudeInfraCentralDark);
  const saude = useQuery({ queryKey: ["centraldark", "saude-hub-mcp"], queryFn: () => saudeFn(), refetchInterval: 60_000, retry: false });
  const dados = q.data;
  const [oauthError, setOauthError] = useState<string | null>(null);
  const agrupadas = useMemo(() => {
    const mapa = new Map<string, NonNullable<typeof dados>["connections"]>();
    for (const conexao of dados?.connections ?? []) {
      const atual = mapa.get(conexao.provider_id) ?? [];
      atual.push(conexao);
      mapa.set(conexao.provider_id, atual);
    }
    return mapa;
  }, [dados]);

  const providers = useMemo(() => new Map((dados?.providers ?? []).map((p) => [p.id, p])), [dados]);

  const ativas = (dados?.connections ?? []).filter((c) => c.status === "active").length;
  const multi = [...agrupadas.values()].filter((lista) => lista.length > 1).length;

  function statusBroker(providerId: string) {
    if (dados?.estado !== "PASS") return "CATÁLOGO DE CONTAS NÃO MEDIDO";
    const contas = agrupadas.get(providerId) ?? [];
    const testeRecente = contas.some((conta) => {
      const teste = (conta.last_test_status ?? "").toLowerCase();
      const em = Date.parse(conta.last_test_at ?? "");
      return conta.status === "active"
        && ["pass", "ok", "success"].includes(teste)
        && Number.isFinite(em) && em <= Date.now() && Date.now() - em < 86_400_000;
    });
    if (testeRecente) return "TESTE RECENTE NO BROKER";
    return contas.some((conta) => conta.status === "active")
      ? "REGISTRO ATIVO · TESTE PENDENTE" : "SEM CONEXÃO COMPROVADA";
  }

  async function conectar(providerId: string) {
    // Transporte OAuth só é acionável quando a consulta viva ao owner retornou PASS.
    if (!dados?.userId || typeof window === "undefined") return;
    // Sem o broker legado, nao redirecionar para hosts externos do Hub.
    if (providerId !== "cloudflare") {
      setOauthError("OAUTH_LEGADO_INDISPONIVEL_NO_COCKPIT");
      return;
    }
    const base = window.location.origin;
    const params = new URLSearchParams({
      user_id: dados.userId,
      redirect_to: window.location.href,
    });
    if (providerId === "cloudflare") {
      // One click; the current CentralDark session binds the OAuth grant to the right user.
      setOauthError(null);
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();
        if (error || !session?.access_token) throw Error("SESSAO_CENTRALDARK_AUSENTE");
        const response = await fetch(`${base}/oauth/cloudflare/start?${params.toString()}`, {
          headers: { Authorization: `Bearer ${session.access_token}`, Accept: "application/json" },
          credentials: "same-origin",
          cache: "no-store",
        });
        const payload = (await response.json().catch(() => ({}))) as {
          status?: string;
          authorize_url?: string;
        };
        if (!response.ok) throw Error(payload.status ?? `HTTP_${response.status}`);
        if (!payload.authorize_url?.startsWith("https://dash.cloudflare.com/oauth2/auth?"))
          throw Error("URL_AUTORIZACAO_INVALIDA");
        window.location.assign(payload.authorize_url);
      } catch (error) {
        setOauthError(error instanceof Error ? error.message : "CLOUDFLARE_OAUTH_START_FAILED");
      }
      return;
    }
  }

  return (
    <section aria-labelledby="contas-conexoes-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] tracking-[0.2em] text-neon-blue uppercase">
            Owner canônico · Supabase CentralDark / Contas
          </p>
          <h3 id="contas-conexoes-title" className="mt-3 text-2xl font-semibold">
            Contas / Conexões
          </h3>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Várias contas podem coexistir. Nada é deduplicado ou desconectado automaticamente:
            primeiro mede, identifica a origem e só depois classifica PRIMARY / SECONDARY / TEST /
            LEGACY.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <SyncActionButton
            label="Atualizar"
            onClick={() => {
              void q.refetch();
              void saude.refetch();
            }}
            isFetching={q.isFetching || saude.isFetching}
          />
          <Button onClick={() => void conectar("cloudflare")} disabled={!dados?.userId}>
            <Link2 />
            Conectar Cloudflare
          </Button>
          <p className="max-w-60 text-xs text-muted-foreground">
            Cloudflare OAuth pelo admin; token guardado no cofre já existente.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3" aria-label="Provedores do Hub de Contas">
        {(
          [
            {
              id: "cloudflare",
              nome: "Cloudflare",
              area: "Segurança · DNS e domínios",
              tipo: "OAuth",
            },
            {
              id: "contabo",
              nome: "Contabo",
              area: "Infraestrutura · VPS e faturas",
              tipo: "Credenciais de API",
            },
            {
              id: "tailscale",
              nome: "Tailscale",
              area: "Rede privada · Dispositivos",
              tipo: "OAuth / API",
            },
          ] as const
        ).map((item) => {
          const contas = agrupadas.get(item.id) ?? [];
          const ativasProvider = contas.filter((c) => c.status === "active").length;
          const oauthDisponivel = OAUTH_START_SUPPORTED.has(item.id);
          const inicioPermitido = Boolean(
            dados?.userId && item.id === "cloudflare",
          );
          return (
            <article key={item.id} className="panel p-5">
              <p className="font-mono text-[10px] uppercase text-neon-blue">{item.area}</p>
              <h4 className="mt-2 font-semibold">{item.nome}</h4>
              <p className="mt-2 text-xs text-muted-foreground">
                {item.tipo} · {contas.length} conta(s) registradas · {ativasProvider} ativa(s)
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                {contas.length === 0
                  ? "Conexão ainda não comprovada no Hub."
                  : "Estado do registro; testar capacidade antes de usar."}
              </p>
              {oauthDisponivel ? (
                <Button
                  className="mt-4"
                  variant="outline"
                  disabled={!inicioPermitido}
                  onClick={() => void conectar(item.id)}
                >
                  <Link2 /> Autorizar no Hub
                </Button>
              ) : (
                <p className="mt-4 rounded border border-border p-2 text-xs text-muted-foreground">
                  Cadastro de credenciais pendente de rota autenticada no backend existente. Nenhuma
                  senha é recebida nesta tela.
                </p>
              )}
            </article>
          );
        })}
      </div>

      <section className="panel mt-6 p-5" aria-label="Integrações GitHub VPS Google Drive e Cofre">
        <p className="font-mono text-[10px] uppercase text-neon-blue">Inventário + contraprova ao vivo</p>
        <h4 className="mt-2 font-semibold">GitHub · VPS · Google Drive · Cofre</h4>
        <p className="mt-2 text-xs text-muted-foreground">
          O registro do Hub e os links históricos não provam sessão ou capacidade. A saúde da VPS
          e a receita P0 são medidas separadamente, sem ler segredos.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <a className="rounded-lg border border-border bg-muted/20 p-4 hover:border-neon-blue" href="https://github.com/ServerVpss/CentralDark" target="_blank" rel="noopener noreferrer">
            <strong className="block text-sm">GitHub</strong>
            <span className="mt-2 block text-xs text-muted-foreground">Contas: {statusBroker("github")}</span>
            <span className="mt-2 block text-[11px] text-neon-blue">Abrir repositório ↗</span>
          </a>
          <div className="rounded-lg border border-border bg-muted/20 p-4">
            <strong className="block text-sm">VPS CentralDark</strong>
            <span className="mt-2 block text-xs text-muted-foreground">MCP: {rotuloTecnicoHumano(saude.data?.mcp)} · Contas: {rotuloTecnicoHumano(saude.data?.hub)}</span>
            <span className="mt-2 block text-xs text-muted-foreground">
              Catálogo: {rotuloTecnicoHumano(saude.data?.mcpCatalogo)} · {saude.data?.mcpToolCount ?? "quantidade não informada"} ferramentas
            </span>
            <span className="mt-2 block text-xs text-muted-foreground">
              Receita P0 (HTTP): {saude.data?.mcpRecipe ?? "UNKNOWN"} · {saude.data?.mcpRecipeStatus ?? "SEM_READBACK"}
            </span>
            <span className="mt-2 block text-[11px] text-gold">
              <button type="button" className="underline" onClick={() => void saude.refetch()} disabled={saude.isFetching}>Verificar agora</button>
            </span>
          </div>
          <a className="rounded-lg border border-border bg-muted/20 p-4 hover:border-neon-blue" href="https://drive.google.com/drive/folders/1eVFHzLZxsDmfjy1yL5-rbD4gO85B-7Uw" target="_blank" rel="noopener noreferrer">
            <strong className="block text-sm">Google Drive</strong>
            <span className="mt-2 block text-xs text-muted-foreground">Contas: {statusBroker("gdrive")}</span>
            <span className="mt-2 block text-[11px] text-neon-blue">Abrir pasta ↗</span>
          </a>
          <div className="rounded-lg border border-border bg-muted/20 p-4">
            <strong className="block text-sm">Cofre da VPS</strong>
            <span className="mt-2 block break-words text-xs text-muted-foreground">Vault-Cofre-CentralDark-20260930T105330Z.tar.gz</span>
            <span className="mt-2 block text-[11px] text-gold">Referência de inventário · disponibilidade atual ainda não verificada</span>
          </div>
        </div>
        <p className="mt-3 text-[11px] text-muted-foreground">
          Fonte: <a className="underline" href="https://github.com/ServerVpss/CentralDark/blob/main/docs/CONSCIENCIA/04-MCP-E-CONECTORES/VAULT-VPS-GITHUB-DRIVE-20261023.md" target="_blank" rel="noopener noreferrer">catálogo canônico na main</a> · MCP medido: {saude.data?.medidoEm ?? "UNKNOWN"} · catálogo: {saude.data?.mcpCatalogVersion ?? "UNKNOWN"} · UNKNOWN_IS_NOT_PASS
        </p>
      </section>

      <p className="mt-3 text-xs text-muted-foreground" role="status">
        A receita P0 só recebe PASS com readback do processo HTTP, catálogo coerente e
        cadeado hospedado ativo. Esse resultado não prova as instâncias STDIO do Hermes,
        OAuth ou sincronização com Google Drive.
      </p>

      <div className="mt-6 grid gap-4 lg:grid-cols-2" aria-label="Modos de conexão GitHub">
        <article className="panel p-5">
          <p className="font-mono text-[10px] uppercase text-neon-blue">GitHub · OAuth App</p>
          <h4 className="mt-2 font-semibold">Autorizar conta</h4>
          <p className="mt-2 text-sm text-muted-foreground">
            Usa Client ID e autorização do usuário. A conexão só será considerada ativa após retorno
            e validação pelo broker existente.
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            Estado:{" "}
            {dados?.connections.some((c) => c.provider_id === "github" && c.status === "active")
              ? "ATIVA NO REGISTRO DO BROKER · VALIDAR SESSÃO"
              : "NÃO COMPROVADA"}
          </p>
          <Button
            className="mt-4"
            variant="outline"
            disabled={true}
            onClick={() => void conectar("github")}
          >
            <Link2 /> Autorizar via OAuth
          </Button>
        </article>
        <article className="panel p-5">
          <p className="font-mono text-[10px] uppercase text-gold">GitHub App · Instalação</p>
          <h4 className="mt-2 font-semibold">Selecionar repositórios</h4>
          <p className="mt-2 text-sm text-muted-foreground">
            Usa App ID para identificar a aplicação. A instalação é autorizada pelo GitHub, com
            seleção de todos ou apenas repositórios específicos e permissões declaradas pela própria
            aplicação.
          </p>
          <p className="mt-3 text-xs text-gold">
            Instalação e permissões ainda não verificadas pelo CentralDark.
          </p>
          <Button className="mt-4" variant="outline" asChild>
            <a href="https://github.com/organizations/ServerVpss/settings/installations" target="_blank" rel="noopener noreferrer">
              <KeyRound /> Gerenciar GitHub App existente
            </a>
          </Button>
        </article>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="panel p-5">
          <KeyRound className="size-5 text-gold" />
          <span className="mt-3 block font-mono text-[10px] text-muted-foreground uppercase">
            Contas
          </span>
          <strong className="mt-1 block text-xl" title={`Estado técnico: ${dados?.estado ?? "UNKNOWN"}`}>{rotuloTecnicoHumano(dados?.estado)}</strong>
        </article>
        <article className="panel p-5">
          <Users className="size-5 text-neon-blue" />
          <span className="mt-3 block font-mono text-[10px] text-muted-foreground uppercase">
            Conexões
          </span>
          <strong className="mt-1 block text-xl">{dados?.connections.length ?? 0}</strong>
        </article>
        <article className="panel p-5">
          <ShieldCheck className="size-5 text-neon-green" />
          <span className="mt-3 block font-mono text-[10px] text-muted-foreground uppercase">
            Ativas
          </span>
          <strong className="mt-1 block text-xl">{ativas}</strong>
        </article>
        <article className="panel p-5">
          <Link2 className="size-5 text-neon-purple" />
          <span className="mt-3 block font-mono text-[10px] text-muted-foreground uppercase">
            Providers multi-conta
          </span>
          <strong className="mt-1 block text-xl">{multi}</strong>
        </article>
      </div>

      {oauthError ? (
        <div role="alert" className="mt-5 rounded-lg border border-gold/30 p-3 text-sm text-gold">
          Autorização de conta: {oauthError}
        </div>
      ) : null}

      {dados?.erro ? (
        <div className="mt-5 flex gap-3 rounded-lg border border-gold/30 bg-gold/5 p-4 text-sm">
          <CircleAlert className="mt-0.5 size-4 shrink-0 text-gold" />
          <div>
            <strong>Não foi possível confirmar todas as conexões.</strong>
            <p className="mt-1 text-muted-foreground">{dados.erro}</p>
          </div>
        </div>
      ) : null}

      <div className="mt-7 space-y-4">
        {[...agrupadas.entries()].map(([providerId, contas]) => {
          const provider = providers.get(providerId);
          return (
            <article key={providerId} className="panel p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] text-muted-foreground uppercase">
                    {providerId}
                  </p>
                  <h4 className="mt-1 font-semibold">{provider?.display_name ?? providerId}</h4>
                </div>
                <span className="rounded-full border border-border px-2 py-1 font-mono text-[10px]">
                  {contas.length} conta(s)
                </span>
              </div>
              <div className="mt-4 grid gap-3 lg:grid-cols-2">
                {contas.map((conta) => (
                  <div
                    key={conta.id}
                    className="rounded-lg border border-border bg-background/50 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <strong className="truncate text-sm">
                        {conta.account_label || "sem rótulo"}
                      </strong>
                      <span
                        className={`rounded-full border px-2 py-1 font-mono text-[9px] ${tom(conta.status)}`}
                      >
                        {rotuloTecnicoHumano(conta.status)}
                      </span>
                    </div>
                    <dl className="mt-3 grid gap-2 text-xs text-muted-foreground">
                      <div className="flex justify-between gap-3">
                        <dt>último teste</dt>
                        <dd>{rotuloTecnicoHumano(conta.last_test_status)}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt>expira</dt>
                        <dd className="font-mono">
                          {conta.expires_at
                            ? new Date(conta.expires_at).toLocaleString("pt-BR")
                            : "Vencimento não informado"}
                        </dd>
                      </div>
                    </dl>
                  </div>
                ))}
              </div>
              {OAUTH_START_SUPPORTED.has(providerId) ? (
                <Button
                  className="mt-4"
                  variant="outline"
                  disabled={
                    !dados?.userId || providerId !== "cloudflare"
                  }
                  onClick={() => void conectar(providerId)}
                >
                  <Link2 />
                  Conectar outra conta
                </Button>
              ) : null}
            </article>
          );
        })}

        {!q.isPending && (dados?.connections.length ?? 0) === 0 ? (
          <div className="panel p-6 text-sm text-muted-foreground">
            Nenhuma conexão apareceu nesta consulta. Use "Atualizar" para verificar novamente.
          </div>
        ) : null}
      </div>

      <details className="panel mt-7 p-5">
        <summary className="cursor-pointer font-semibold">Ver detalhes técnicos das conexões</summary>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          ChatGPT accounts, Secure MCP Tunnels e Remote Desktop Commander não são cadastrados automaticamente como
          conexões do oauth-broker. Eles entram aqui somente quando houver adapter/receipt autorizado.
        </p>
        <p className="mt-3 font-mono text-[10px] text-muted-foreground">
          NO_BLIND_DISCONNECT=true · MULTI_ACCOUNT_ALLOWED=true · UNKNOWN_IS_NOT_PASS=true
        </p>
        <p className="mt-3 font-mono text-[10px] text-muted-foreground">
          Fonte: {dados?.fonte ?? "não informada"} · medido em {dados?.medidoEm ?? "não informado"}
        </p>
      </details>
    </section>
  );
}
