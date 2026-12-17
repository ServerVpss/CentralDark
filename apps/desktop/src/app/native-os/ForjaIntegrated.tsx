import { useState } from 'react'
import Welcome from '../../../../bootstrap-installer/src/routes/welcome'
import Forja from '../../../../bootstrap-installer/src/routes/forja'
import ReleaseCatalog from '../../../../bootstrap-installer/src/routes/release-catalog'
import '../../../../bootstrap-installer/src/forja-embedded.css'

type Answer = { exit_code: number | null; output: string }
type Bridge = { info: () => Promise<string>; run: (section: number) => Promise<Answer>; plan: () => Promise<Answer> }
const bridge = () => (window as Window & { centraldarkForja?: Bridge }).centraldarkForja
const api = {
  info: () => bridge()?.info() ?? Promise.reject(new Error('Ponte DEV CASA indisponível')),
  run: (section: number, confirmed: boolean, question: string | null) => {
    if (confirmed || question !== null) return Promise.reject(new Error('Modo de consulta: use o instalador nativo para ações de escrita'))
    return bridge()?.run(section) ?? Promise.reject(new Error('Ponte DEV CASA indisponível'))
  }
}
export function ForjaIntegrated() {
  const [page, setPage] = useState<'welcome'|'inventory'|'plan'|'catalog'>('welcome')
  const [result, setResult] = useState<Answer|null>(null)
  const [error, setError] = useState('')
  const plan = () => {
    setPage('plan'); setResult(null); setError('')
    void (bridge()?.plan() ?? Promise.reject(new Error('Ponte DEV CASA indisponível'))).then(setResult).catch(e => setError(String(e)))
  }
  return <div className="centraldark-embedded-forja">
    {page === 'welcome' && <Welcome embedded installLabel="Planejar instalação" onForja={() => setPage('inventory')} onInstall={plan} onCatalog={() => setPage('catalog')} />}
    {page === 'inventory' && <Forja onBack={() => setPage('welcome')} api={api} readOnly />}
    {page === 'catalog' && <ReleaseCatalog onBack={() => setPage('welcome')} loadInventory={undefined} openExternal={async url => { await window.hermesDesktop.openExternal(url) }} />}
    {page === 'plan' && <section className="p-6">
      <button type="button" onClick={() => setPage('welcome')} className="rounded border px-4 py-2">Voltar</button>
      <h1>DEV CASA — plano de instalação</h1>
      <p>Esta etapa consulta as dependências do ambiente configurado. Não inicia instalação nem reinstalação.</p>
      {error ? <p role="alert">{error}</p> : result ? <><p>Código de saída: {result.exit_code}</p><pre className="whitespace-pre-wrap break-words">{result.output}</pre></> : <p>Conferindo o Core...</p>}
    </section>}
  </div>
}