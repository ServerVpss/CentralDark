import type { HostTelemetry, InfrastructureTelemetry } from "../../../electron/infrastructure-telemetry";

import { HOSTS, isFresh } from "./infrastructure-telemetry-store";

const repo = "https://github.com/ServerVpss/CentralDark";
const owner = repo + "/blob/main/CentralDark-Core/scripts/hermes/verified-checkpoint.py";

export const readingLabel = {
  confirmed: "Confirmado",
  missing: "Indisponível",
  stale: "Fora de prazo",
} as const;
export type ReadingState = keyof typeof readingLabel;
export type Reading = {
  name: string;
  expected: string;
  observed: string;
  state: ReadingState;
  source: string;
  at?: string;
  link?: string;
};

export type PreviewReceipt = { head: string; at: string; mission?: string; writer?: string };
export type VerifiedCheckpoint = {
  mission: string;
  intent: string;
  owner: string;
  last_step: string;
  next_cursor: string;
  receipt_sha256: string;
  at: string;
};

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short", timeStyle: "medium", timeZone: "America/Bahia",
});

export function readingTime(at: string | undefined) {
  return at && Number.isFinite(Date.parse(at)) ? dateFormat.format(new Date(at)) + " · Bahia" : "Sem horário verificado";
}

const sha = /^[a-f0-9]{40}$/i;
const sha256 = /^[a-f0-9]{64}$/i;
const nonempty = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;

const timestamp = (value: unknown): value is string =>
  nonempty(value) && /(?:Z|[+-]\d\d:\d\d)$/.test(value) && Number.isFinite(Date.parse(value));

const parse = (raw: unknown): Record<string, unknown> | null => {
  if (typeof raw !== "string" || raw.length > 32000) {return null;}

  try {
    const value: unknown = JSON.parse(raw);

    return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
  } catch {
    return null;
  }
};

export function readPreviewReceipt(raw: unknown): PreviewReceipt | undefined {
  const value = parse(raw);

  if (!value || !nonempty(value.head) || !sha.test(value.head) || !timestamp(value.at)) {return;}

  return {
    head: value.head, at: value.at,
    mission: nonempty(value.mission) ? value.mission : undefined,
    writer: nonempty(value.writer) ? value.writer : undefined,
  };
}

export function readVerifiedCheckpoint(raw: unknown): VerifiedCheckpoint | undefined {
  const d = parse(raw);

  if (!d || d.ok !== true || d.state !== "VERIFIED_CHECKPOINT_FOUND"
      || !nonempty(d.mission) || !nonempty(d.last_step) || !nonempty(d.next_cursor)
      || !nonempty(d.receipt_sha256) || !sha256.test(d.receipt_sha256)
      || d.owner !== "scripts/hermes/verified-checkpoint.py" || !timestamp(d.at)) {return;}

  return {mission: d.mission, last_step: d.last_step, next_cursor: d.next_cursor,
    receipt_sha256: d.receipt_sha256, owner: d.owner, at: d.at, intent: nonempty(d.intent) ? d.intent : ""};
}

export const checkpointEvidence = owner;
// A verificação de integridade do recibo é feita pelo owner. A janela aqui só classifica a atualidade.
const checkpointMaxAge = 15 * 60 * 1000;

export function receiptState(at: string | undefined, now: number, maxAge: number): ReadingState {
  const observed = at ? Date.parse(at) : NaN;

  if (!Number.isFinite(observed) || observed > now + 15_000) {return "missing";}

  return now - observed <= maxAge ? "confirmed" : "stale";
}

export function checkpointState(checkpoint: VerifiedCheckpoint | undefined, now: number) {
  return receiptState(checkpoint?.at, now, checkpointMaxAge);
}

const pendingSources = [
  ["PRs / CI", "PR, SHA e resultados dos checks", "GitHub · PRs e Actions", repo + "/actions"],
  ["Runners", "Runner e última leitura do executor", "Inventário de runners · GitHub Actions", repo + "/actions"],
  ["MCPs", "Saúde e catálogo da instância", "MCP CentralDark · snapshot operacional", repo + "/blob/main/CentralDark-Core/docs/HUD/README.md"],
  ["Skills", "Revisão carregada e prova de consumo", "Skill Mãe · repositório canônico", repo + "/blob/main/CentralDark-Core/.agents/skills/centraldark-operational-method/SKILL.md"],
  ["Deploys", "Artefato, destino e revisão observada", "GitHub · deploys", repo + "/deployments"],
] as const;

function hostReading(name: string, sample: HostTelemetry | undefined, now: number, ttl: number): Reading {
  const availability = receiptState(sample?.observedAt, now, ttl);

  const state = availability === "missing" || sample?.state === "unavailable" ? "missing"
    : isFresh(sample, now, ttl) ? "confirmed" : "stale";

  const observed = state === "missing" ? "Sem leitura utilizável da ponte nativa"
    : sample?.git ? "Revisão reportada " + sample.git : "Amostra de infraestrutura recebida";

  return {name, expected: "Amostra recente do host", observed, state,
    at: availability !== "missing" ? sample?.observedAt : undefined, source: "Telemetria nativa do Desktop"};
}

export function overviewReadings(data: InfrastructureTelemetry | null, now: number, preview?: PreviewReceipt): Reading[] {
  const state = receiptState(preview?.at, now, checkpointMaxAge);
  const hermes = data?.contabo?.hermes;
  const contabo = hostReading("Contabo", data?.contabo, now, HOSTS[2][2]);

  const hermesState = hermes && Number.isInteger(hermes.running) && Number.isInteger(hermes.desired)
    && hermes.running >= 0 && hermes.desired >= 0 ? contabo.state : "missing";

  return [
    {name: "Baseline da bancada", expected: "HEAD do checkout desta prévia", state,
      observed: preview && state !== "missing" ? preview.head : "Sem leitura da revisão local",
      at: state === "missing" ? undefined : preview?.at, source: "Git da bancada",
      link: preview && state !== "missing" ? repo + "/commit/" + preview.head : undefined},
    {name: "MAIN", expected: "HEAD remoto do repositório", state: "missing",
      observed: "Sem leitura da referência remota", source: "GitHub · MAIN", link: repo + "/tree/main"},
    ...HOSTS.map(([key, name, ttl]) => hostReading(name, data?.[key], now, ttl)),
    {name: "Hermes", expected: "Réplicas reportadas na Contabo e sessão do gateway",
      observed: hermesState !== "missing" && hermes
        ? hermes.running + "/" + hermes.desired + " réplicas · sessão do gateway indisponível"
        : "Sem leitura de réplicas ou sessão", state: hermesState, source: "Telemetria nativa da Contabo",
      at: hermesState === "missing" ? undefined : contabo.at},
    ...pendingSources.map(([name, expected, source, link]): Reading => ({
      name, expected, source, link, state: "missing", observed: "Origem sem leitura nesta superfície",
    })),
  ];
}
