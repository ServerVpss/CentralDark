/* #OBSERVACOES#
 * @owner: desktop-appearance-i18n
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T09:38:14.425Z
 * @escopo: Aparência e idioma por contribuição nativa
 * @implementado: Defaults reversíveis e escolhas explícitas preservadas.
 * @pendente: Título/bandeja e regressão integral do produto.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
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

/** Resolve declarative defaults in registry order; removal restores host defaults. */
export function appearanceDefaults(): AppearanceDefaultsContribution {
  const defaults: AppearanceDefaultsContribution = {}
  for (const { data } of registry.getArea(APPEARANCE_DEFAULTS_AREA)) {
    if (!data || typeof data !== 'object') {
      continue
    }
    const { skin, mode, locale, title, trayOpenLabel, trayQuitLabel } = data as AppearanceDefaultsContribution
    if (!defaults.title && typeof title === 'string' && title.length > 0) {
      defaults.title = title
    }
    if (!defaults.trayOpenLabel && typeof trayOpenLabel === 'string' && trayOpenLabel.length > 0) {
      defaults.trayOpenLabel = trayOpenLabel
    }
    if (!defaults.trayQuitLabel && typeof trayQuitLabel === 'string' && trayQuitLabel.length > 0) {
      defaults.trayQuitLabel = trayQuitLabel
    }
    if (!defaults.locale && typeof locale === 'string' && locale.length > 0) {
      defaults.locale = locale
    }
    if (!defaults.skin && typeof skin === 'string' && skin.length > 0) {
      defaults.skin = skin
    }
    if (!defaults.mode && (mode === 'light' || mode === 'dark' || mode === 'system')) {
      defaults.mode = mode
    }
  }
  return defaults
}
