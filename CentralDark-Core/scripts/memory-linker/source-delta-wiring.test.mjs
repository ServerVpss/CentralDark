import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

const ROOT = resolve(process.cwd());
const CONTRACT = readFileSync(resolve(ROOT, 'scripts/memory-linker/SOURCE-DELTA.md'), 'utf8');
const CATALOG_SYNC = readFileSync(resolve(ROOT, 'supabase/functions/catalog-sync/index.ts'), 'utf8');

test('SOURCE_DELTA permanece um só motor com adapters e fonte sem autoridade', () => {
  for (const marker of [
    'ONE_SOURCE_DELTA_ENGINE=true',
    'SOURCE_ADAPTERS_NOT_SEPARATE_MINERS=true',
    'SOURCE_IS_PROVENANCE_NOT_AUTHORITY=true',
    'MINING_WITHIN_ACTIVE_INTENT=AUTOMATIC',
    'NO_NEW_INFORMATION=STOP',
    'NO_SILENT_ERROR=true',
  ]) assert.ok(CONTRACT.includes(marker), `missing ${marker}`);
});

test('catalog-sync é o owner físico do SOURCE_DELTA e usa conditional request', () => {
  for (const marker of [
    "from '../_shared/source-delta.mjs'",
    "from '../_shared/operational-error.mjs'",
    'conditionalHeaders(previous)',
    'response.status === 304',
    "Deno.env.get('SOURCE_GITHUB_REPOS')",
    "github-release:${repo}",
    'pending_refinery',
  ]) assert.ok(CATALOG_SYNC.includes(marker), `missing catalog-sync marker ${marker}`);
});

test('HUB aposentado não volta como dependência do SOURCE_DELTA', () => {
  assert.equal(existsSync(resolve(ROOT, 'apps/modulos/hub')), false);
  assert.match(CONTRACT, /ligação a uma interface substituta permanece PENDENTE/);
  assert.match(CONTRACT, /não reativar o HUB/);
  assert.match(CONTRACT, /segurança\/licença aceitável e escopo autorizado/);
});
