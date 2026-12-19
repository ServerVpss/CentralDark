import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { InfrastructureTelemetry } from "../../../electron/infrastructure-telemetry";

import type * as InfrastructureStore from "./infrastructure-telemetry-store";
import { NativePage } from "./NativePages";
import { checkpointState, readPreviewReceipt, readVerifiedCheckpoint } from "./overview-observations";

vi.mock("./ForjaIntegrated", () => ({ ForjaIntegrated: () => null }));
vi.mock("./ConstructorPage", () => ({ ConstructorPage: () => null }));
vi.mock("./cockpit-bridge/CockpitBridge", () => ({ CockpitBridge: () => null }));
vi.mock("./JarvisParticleOrb", () => ({ JarvisParticleOrb: () => null }));

const fixture = vi.hoisted(() => ({ data: null as InfrastructureTelemetry | null }));
vi.mock("./infrastructure-telemetry-store", async (importOriginal) => {
  const source = await importOriginal<typeof InfrastructureStore>();

  return { ...source, useInfrastructureTelemetry: (enabled: boolean) => ({ data: enabled ? fixture.data : null }) };
});

afterEach(() => {
  cleanup();
  fixture.data = null;
  vi.unstubAllGlobals();
});

describe("Visão geral nativa", () => {
  it("mostra a leitura confirmada, ausente e vencida na rota e filtra sem misturar o histórico", () => {
    const now = Date.now();
    fixture.data = {
      casa: {host: "casa", state: "ok", observedAt: new Date(now).toISOString(), git: "a".repeat(40)},
      forja: {host: "forja", state: "unavailable", observedAt: ""},
      contabo: {host: "contabo", state: "ok", observedAt: new Date(now - 120_000).toISOString()},
    };
    vi.stubGlobal("hermesDesktop", {getInfrastructureTelemetry: vi.fn()});
    render(<NativePage accent="default" onNavigate={vi.fn()} openDesktop={vi.fn()} page="overview" setAccent={vi.fn()} />);
    const table = within(screen.getByRole("table"));
    const casa = table.getByRole("row", {name: /^Casa /});
    expect(within(casa).getByText("Confirmado")).toBeTruthy();
    expect(within(casa).getByText(/Revisão reportada/)).toBeTruthy();
    expect(within(table.getByRole("row", {name: /^Forja /})).getByText("Indisponível")).toBeTruthy();
    expect(within(table.getByRole("row", {name: /^Contabo /})).getByText("Fora de prazo")).toBeTruthy();
    expect(within(table.getByRole("row", {name: /^MAIN /})).getByText("Indisponível")).toBeTruthy();
    expect(screen.getByText("PENDENTE · sem recibo de fechamento")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Situação da leitura"), {target: {value: "stale"}});
    expect(table.getAllByRole("row")).toHaveLength(2);
    expect(table.getByRole("row", {name: /^Contabo /})).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Janela"), {target: {value: "GitHub"}});
    expect(screen.getByRole("heading", {name: /Histórico · 4 registros/})).toBeTruthy();
    fireEvent.click(screen.getByRole("button", {name: "Limpar filtros"}));
    expect(screen.getByRole("heading", {name: /Histórico · 14 registros/})).toBeTruthy();
  });

  it("preserva o cursor e a prova do checkpoint validado e recusa dados sem origem ou horário", () => {
    const now = Date.parse("2026-12-14T13:00:00Z");

    const raw = {ok: true, state: "VERIFIED_CHECKPOINT_FOUND", owner: "scripts/hermes/verified-checkpoint.py",
      at: "2026-12-14T12:55:00Z", mission: "CD-TEST", last_step: "Leitura provada",
      next_cursor: "Conferir a revisão", receipt_sha256: "a".repeat(64)};

    const checkpoint = readVerifiedCheckpoint(JSON.stringify(raw));
    expect(checkpoint?.next_cursor).toBe(raw.next_cursor);
    expect(checkpointState(checkpoint, now)).toBe("confirmed");
    expect(checkpointState(checkpoint, now + 1_000_000)).toBe("stale");
    expect(checkpointState(undefined, now)).toBe("missing");
    expect(readVerifiedCheckpoint(JSON.stringify({...raw, owner: "arquivo desconhecido"}))).toBeUndefined();
    expect(readPreviewReceipt(JSON.stringify({head: "a".repeat(40), at: "ontem"}))).toBeUndefined();
  });
});
