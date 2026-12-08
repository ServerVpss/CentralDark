import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { SupabaseClient } from "@supabase/supabase-js";
import { MCP_HEALTH_URL, mcpCatalogUrl } from "./mcp-admin.functions";

const CONNECTIONS_SOURCE = "Supabase CentralDark · Contas / Conexões";

type Provider = {
  id: string;
  display_name: string;
  auth_type?: "oauth" | "api_key";
  tier?: number;
};

type Connection = {
  id: string;
  provider_id: string;
  account_label: string | null;
  status: string;
  last_test_status: string | null;
  last_test_at: string | null;
  expires_at: string | null;
};

export type EstadoConexoesCentralDark = {
  estado: "PASS" | "FAIL" | "UNKNOWN";
  fonte: string;
  medidoEm: string;
  userId: string;
  providers: Provider[];
  connections: Connection[];
  erro: string | null;
};

export const lerConexoesCentralDark = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<EstadoConexoesCentralDark> => {
    const { data: papel, error: erroPapel } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();

    if (erroPapel || !papel) throw new Response("Proibido", { status: 403 });

    // O Hub e um setor do Cockpit, nao um dominio ou broker publico de leitura.
    // O cliente Supabase da sessao e administrado pelo middleware + RLS existente.
    // O esquema gerado ainda nao contem estas tabelas: a consulta e tipada no limite.
    const banco = context.supabase as unknown as SupabaseClient;
    try {
      const [provedores, conexoes] = await Promise.all([
        banco.from("oauth_providers")
          .select("id,display_name,auth_type,tier")
          .eq("enabled", true).order("display_name"),
        banco.from("oauth_connections")
          .select("id,provider_id,account_label,status,last_test_status,last_test_at,expires_at")
          .eq("user_id", context.userId).order("consent_at", { ascending: false }),
      ]);
      if (provedores.error || conexoes.error) {
        return {
          estado: "FAIL", fonte: CONNECTIONS_SOURCE,
          medidoEm: new Date().toISOString(), userId: context.userId,
          providers: [], connections: [], erro: "CONTAS_SUPABASE_READ_FAILED",
        };
      }
      return {
        estado: "PASS", fonte: CONNECTIONS_SOURCE,
        medidoEm: new Date().toISOString(), userId: context.userId,
        providers: (provedores.data ?? []) as Provider[],
        connections: (conexoes.data ?? []) as Connection[],
        erro: null,
      };
    } catch {
      return {
        estado: "UNKNOWN", fonte: CONNECTIONS_SOURCE,
        medidoEm: new Date().toISOString(), userId: context.userId,
        providers: [], connections: [], erro: "CONTAS_SUPABASE_UNREACHABLE",
      };
    }
  });

/** Sonda ADMIN read-only: catálogo interno de contas e MCP, jamais credenciais.
 * HTTP 200 isolado nao equivale a integracao funcional nem a receita P0 ativa.
 */
export const lerSaudeInfraCentralDark = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: papel, error } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();
    if (error || !papel) throw new Response("Proibido", { status: 403 });

    type Readback = {
      estado: "ONLINE" | "OFFLINE" | "UNKNOWN";
      statusHttp: number | null;
      body: Record<string, unknown> | null;
    };
    const ler = async (url: string): Promise<Readback> => {
      const abort = new AbortController();
      const timeout = setTimeout(() => abort.abort(), 3500);
      try {
        const resposta = await fetch(url, {
          signal: abort.signal,
          cache: "no-store",
          headers: { Accept: "application/json" },
        });
        if (!resposta.ok)
          return { estado: "OFFLINE", statusHttp: resposta.status, body: null };
        const raw: unknown = await resposta.json().catch(() => null);
        const body = raw && typeof raw === "object" && !Array.isArray(raw)
          ? raw as Record<string, unknown> : null;
        const estado = body?.["ok"] === true || body?.["status"] === "ok"
          || body?.["status"] === "healthy" ? "ONLINE" : "UNKNOWN";
        return { estado, statusHttp: resposta.status, body };
      } catch {
        return { estado: "UNKNOWN", statusHttp: null, body: null };
      } finally {
        clearTimeout(timeout);
      }
    };

    const banco = context.supabase as unknown as SupabaseClient;
    const [contasRead, mcpHealth, mcpTools] = await Promise.all([
      banco.from("oauth_providers").select("id", { count: "exact", head: true }).eq("enabled", true),
      ler(MCP_HEALTH_URL),
      ler(mcpCatalogUrl()),
    ]);
    const contasEstado = contasRead.error ? "UNKNOWN" as const : "ONLINE" as const;

    const health = mcpHealth.body;
    const catalog = mcpTools.body;
    const catalogCount = catalog?.["toolCount"];
    const healthCount = health?.["toolCount"];
    const catalogVersion = catalog?.["catalogVersion"];
    const healthVersion = health?.["catalogVersion"];
    const names = Array.isArray(catalog?.["toolNames"])
      ? (catalog["toolNames"] as unknown[]) : [];
    const catalogo = mcpHealth.estado === "ONLINE" && mcpTools.statusHttp === 200
      && typeof catalogCount === "number" && catalogCount > 0
      && healthCount === catalogCount
      && typeof catalogVersion === "string" && catalogVersion === healthVersion
      && names.includes("centraldark_deploy_micro_fallback")
        ? "PASS" as const : "UNKNOWN" as const;

    const recipeRaw = health?.["recipeFirst"];
    const recipe = recipeRaw && typeof recipeRaw === "object" && !Array.isArray(recipeRaw)
      ? recipeRaw as Record<string, unknown> : null;
    // So a resposta de runtime COM guarda, receita P0 e alias da mesma build
    // autoriza verde. tool no catálogo ou arquivo em GitHub nao bastam.
    const recipePass = catalogo === "PASS" && recipe?.["scope"] === "MCP_HTTP_ONLY"
      && recipe?.["status"] === "PASS"
      && recipe?.["codeStatus"] === "RECIPE_FIRST_MATCHED"
      && recipe?.["priority"] === 0
      && recipe?.["hostedDispatchLocked"] === true
      && recipe?.["adminAliasLoaded"] === true;
    const mcpRecipe = !recipe ? "UNKNOWN" as const
      : recipePass ? "PASS" as const : "DRIFT" as const;

    return {
      hub: contasEstado, // campo legado: mede o catálogo interno de contas, não um domínio Hub
      mcp: mcpHealth.estado,
      hubHttp: null, // não há chamada HTTP ao subdomínio legado
      mcpHttp: mcpHealth.statusHttp,
      mcpCatalogo: catalogo,
      mcpCatalogVersion: typeof healthVersion === "string" ? healthVersion : null,
      mcpToolCount: typeof healthCount === "number" ? healthCount : null,
      mcpRecipe,
      mcpRecipeStatus: typeof recipe?.["codeStatus"] === "string"
        ? recipe["codeStatus"] : "SEM_READBACK_P0",
      mcpRecipeEscopo: "MCP_HTTP_ONLY" as const,
      medidoEm: new Date().toISOString(),
    };
  });
