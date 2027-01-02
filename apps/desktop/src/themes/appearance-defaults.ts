/* #OBSERVACOES#
 * @owner: desktop-appearance-i18n
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T11:20:46.066Z
 * @escopo: Aparência e idioma por contribuição nativa
 * @implementado: Defaults reversíveis com helper de primeiro texto válido, reduz complexidade sem mudar precedência.
 * @pendente: CI oficial do candidato final.
 * @estado: CC 23→8, helper CC4; 10.000/10.000 equivalentes e 4/4 testes.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { registry } from '@/contrib/registry'

export const APPEARANCE_DEFAULTS_AREA = 'appearance.defaults'

/** Optional fallback appearance. It never overrides a saved user pick. */
export interface AppearanceDefaultsContribution {
  title?: string
  trayOpenLabel?: string
  trayQuitLabel?: string
  locale?: string
  skin?: string
  mode?: 'light' | 'dark' | 'system'
}

function keepFirstStringDefault(defaults: AppearanceDefaultsContribution, key: 'title' | 'trayOpenLabel' | 'trayQuitLabel' | 'locale' | 'skin', value: unknown) {
  if (!defaults[key] && typeof value === 'string' && value.length > 0) {
    defaults[key] = value
  }
}

/** Resolve declarative defaults in registry order; removal restores host defaults. */
export function appearanceDefaults(): AppearanceDefaultsContribution {
  const defaults: AppearanceDefaultsContribution = {}
  for (const { data } of registry.getArea(APPEARANCE_DEFAULTS_AREA)) {
    if (!data || typeof data !== 'object') {
      continue
    }
    const { skin, mode, locale, title, trayOpenLabel, trayQuitLabel } = data as AppearanceDefaultsContribution
    keepFirstStringDefault(defaults, 'title', title)
    keepFirstStringDefault(defaults, 'trayOpenLabel', trayOpenLabel)
    keepFirstStringDefault(defaults, 'trayQuitLabel', trayQuitLabel)
    keepFirstStringDefault(defaults, 'locale', locale)
    keepFirstStringDefault(defaults, 'skin', skin)
    if (!defaults.mode && (mode === 'light' || mode === 'dark' || mode === 'system')) {
      defaults.mode = mode
    }
  }
  return defaults
}
