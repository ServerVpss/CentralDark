import { invoke, isTauri } from '@tauri-apps/api/core'
import { useState } from 'react'
import { BrandMark } from './components/brand-mark'

type Phase = 'ready' | 'installing' | 'done' | 'failed'

export function RemoteSetup({ onInstalling }: { onInstalling: (value: boolean) => void }) {
  const [phase, setPhase] = useState<Phase>('ready')
  const [location, setLocation] = useState('')
  const [error, setError] = useState('')
  const [launch, setLaunch] = useState(true)
  const native = isTauri()
  async function chooseFolder() {
    try {
      const folder = await invoke<string | null>('remote_setup_choose_folder')
      if (folder) setLocation(folder)
    } catch { setError('Não consegui abrir o seletor de pasta.') }
  }
  async function install() {
    onInstalling(true)
    setError('')
    setPhase('installing')
    try {
      await invoke('remote_setup_install', { destination: location || null })
      setPhase('done')
    } catch (cause) {
      setError(typeof cause === 'string' ? cause : 'A instalação não foi confirmada.')
      setPhase('failed')
    } finally { onInstalling(false) }
  }
  async function finish() {
    try { await invoke('remote_setup_finish', { launch }) }
    catch { setError('O aplicativo foi instalado, mas não conseguiu abrir. Use o atalho do menu Iniciar.') }
  }
  return (
    <section className="remote-setup" aria-labelledby="remote-title">
      <BrandMark className="remote-setup-eye" />
      <p className="remote-eyebrow">CENTRALDARK · INSTALAÇÃO</p>
      <h1 id="remote-title">Segredo Agente Remoto</h1>
      {(phase === 'ready' || phase === 'failed') && (
        <>
          <p>Instale o aplicativo para sua conta neste computador.</p>
          <div className="remote-destination">
            <span><strong>Local de instalação</strong><br />{location || 'Manter pasta atual ou usar a pasta padrão'}</span>
            <button type="button" disabled={!native} onClick={() => void chooseFolder()}>Escolher pasta</button>
          </div>
          <button className="remote-primary" type="button" disabled={!native} onClick={() => void install()}>Instalar</button>
          {!native && <p>Prévia visual. A instalação exige o aplicativo Windows.</p>}
        </>
      )}
      {phase === 'installing' && (
        <div aria-live="polite">
          <p>Instalando e conferindo os arquivos do aplicativo…</p>
          <progress aria-label="Instalação em andamento" />
        </div>
      )}
      {phase === 'done' && (
        <>
          <p role="status">Instalação concluída.</p>
          <label><input type="checkbox" checked={launch} onChange={event => setLaunch(event.target.checked)} /> Abrir o Segredo Agente Remoto</label>
          <button type="button" className="remote-primary" onClick={() => void finish()}>Concluir</button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  )
}
