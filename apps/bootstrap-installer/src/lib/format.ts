/*
 * Duration formatters for the stage list. Pure functions, no React — kept out
 * of progress.tsx so tests-js can exercise them without dragging in the Tauri
 * renderer.
 */

// Duration of a completed stage: ms, then s, then "Xm Ys", then "Xh Ym".
export function formatDuration(ms: number): string {
  if (ms < 1000) {return `${ms}ms`}

  if (ms < 60000) {return `${(ms / 1000).toFixed(1)}s`}
  const m = Math.floor(ms / 60000)
  const s = Math.round((ms % 60000) / 1000)

  if (m < 60) {return `${m}m ${s}s`}
  const h = Math.floor(m / 60)

  return `${h}h ${m - h * 60}m`
}

// Live elapsed for a running stage: bare seconds under a minute, then m:ss,
// then h:mm:ss past an hour. Without the hour rollover a stalled overnight
// stage read as "744:38" — minutes rendered unbounded — which one user
// understandably reported as "744 hours".
export function formatElapsed(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000))

  if (s < 60) {return `${s}s`}
  const m = Math.floor(s / 60)

  if (m < 60) {return `${m}:${String(s - m * 60).padStart(2, '0')}`}
  const h = Math.floor(m / 60)

  return `${h}:${String(m - h * 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

/* Translate only presentation labels. Keep native stage IDs and logs intact. */
const stageTitles = new Map<string, string>([
  ['System prerequisites', 'Pré-requisitos do sistema'],
  ['Download Hermes Agent', 'Baixar CentralDark · OS'],
  ['Create Python environment', 'Criar ambiente Python'],
  ['Install Python dependencies', 'Instalar dependências Python'],
  ['Prepare config and skills', 'Preparar configuração e skills'],
  ['Install command and app + desktop', 'Instalar comando, aplicativo e Desktop'],
  ['Install command and app', 'Instalar comando e aplicativo'],
  ['Configure API keys and settings', 'Configurar chaves de API e preferências'],
  ['Configure gateway service', 'Configurar serviço do gateway'],
  ['Build desktop app', 'Compilar aplicativo Desktop'],
  ['Finish install', 'Concluir instalação'],
  ['Preparing to update', 'Preparar atualização'],
  ['Downloading the latest version', 'Baixar versão mais recente'],
  ['Rebuilding the desktop app', 'Recompilar aplicativo Desktop'],
  ['Installing the update', 'Instalar atualização'],
  ['System packages', 'Pacotes do sistema'],
  ['Python environment', 'Ambiente Python'],
  ['Hermes repository', 'Repositório CentralDark'],
  ['Python dependencies', 'Dependências Python'],
  ['Node runtime', 'Ambiente Node'],
  ['Desktop app', 'Aplicativo Desktop']
])

export function formatStageTitle(title: string): string {
  return stageTitles.get(title) ?? title
}

export function formatFailureMessage(error: string | null, isUpdate: boolean): string {
  const stash = /^could not stash local changes in (.+); commit or move them aside, then rerun$/s.exec(error ?? '')

  if (stash) {
    return `Não foi possível guardar as alterações locais em ${stash[1]}. Registre as alterações em um commit ou mova-as para outro local e tente novamente.`
  }

  if (error === 'Install cancelled.') {return 'Instalação cancelada.'}

  if (error === 'Update cancelled.') {return 'Atualização cancelada.'}

  return isUpdate ? 'Ocorreu um erro durante a atualização.' : 'Ocorreu um erro durante a instalação.'
}
