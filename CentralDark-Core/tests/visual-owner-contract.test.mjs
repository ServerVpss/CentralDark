import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import test from 'node:test';

const core = fileURLToPath(new URL('../', import.meta.url));
const source = (path) => readFileSync(resolve(core, path), 'utf8');

test('retired Bolt cannot return as a visual runtime owner', () => {
  assert.equal(existsSync(resolve(core, 'apps/modulos/Bolt')), false);
  const contract = source('docs/CONSCIENCIA/ARQUITETURA/DESIGN-SISTEMA.md');
  assert.match(contract, /Bolt e HUB foram aposentados/);
  assert.match(contract, /GLOBAL_COVERAGE/);
  assert.match(contract, /PARTIAL_COVERAGE/);
  for (const id of ['emerald', 'operational', 'forge']) {
    assert.ok(contract.includes(id), 'missing institutional theme ' + id);
  }
});

test('Hermes Desktop resolves persisted skin and mode and paints semantic tokens', () => {
  const context = source('../apps/desktop/src/themes/context.tsx');
  const presets = source('../apps/desktop/src/themes/presets.ts');
  const styles = source('../apps/desktop/src/styles.css');
  assert.match(presets, /export const DEFAULT_SKIN_NAME = ['"][^'"]+['"]/);
  assert.ok(context.includes('resolveTheme(name) && !RETIRED_SKINS.has(name) ? name : DEFAULT_SKIN_NAME'));
  assert.ok(context.includes('profilePref(PROFILE_SKINS_KEY, SKIN_KEY, normalizeSkin)'));
  assert.ok(context.includes('profilePref(PROFILE_MODES_KEY, MODE_KEY, normalizeMode)'));
  assert.ok(context.includes('renderedModeFor(c, mode)'));
  assert.ok(context.includes("root.classList.toggle('dark', isDark)"));
  assert.ok(context.includes("'--theme-primary': c.primary"));
  assert.ok(context.includes('root.style.setProperty(k, v)'));
  assert.ok(styles.includes('--dt-primary: var(--theme-primary)'));
});

test('native shell terminal inherits its existing surface, not a parallel palette', () => {
  const css = source('../apps/desktop/src/app/native-os/native-shell.css');
  const design = source('../apps/desktop/DESIGN.md');
  assert.ok(css.includes('--ui-terminal-surface-background: var(--cdos-bg)'));
  assert.ok(design.includes('Do not force a new terminal palette or change PTY behavior.'));
});
