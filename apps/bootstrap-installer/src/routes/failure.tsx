import { useStore } from '@nanostores/react'
import { FileText, RefreshCw } from 'lucide-react'

import { BrandMark } from '../components/brand-mark'
import { Button } from '../components/button'
import { formatFailureMessage } from '../lib/format'
import {
  $logPath,
  $mode,
  type BootstrapStateModel,
  openLogDir,
  startInstall,
  startUpdate
} from '../store'

interface FailureProps {
  bootstrap: BootstrapStateModel
}

// Use the existing CentralDark installer shell, card, brand and button tokens.
// Preserve the original diagnostic and all native retry/log actions.
export default function Failure({ bootstrap }: FailureProps) {
  const logPath = useStore($logPath)
  const mode = useStore($mode)
  const isUpdate = mode === 'update'

  return (
    <div className="centraldark-install-screen hermes-fade-in flex h-full flex-col items-center justify-center overflow-y-auto">
      <div className="centraldark-install-card my-auto w-full max-w-2xl min-w-0 text-center">
        <BrandMark className="centraldark-install-mark mx-auto mb-4" />
        <h1 className="mb-3 text-2xl font-semibold tracking-tight text-destructive">
          {isUpdate ? 'Atualização não concluída' : 'Instalação não concluída'}
        </h1>

        <p className="m-0 mx-auto max-w-xl break-words text-sm leading-normal text-muted-foreground">
          {formatFailureMessage(bootstrap.error, isUpdate)}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button className="gap-1.5" onClick={() => void (isUpdate ? startUpdate() : startInstall())}>
            <RefreshCw />
            {isUpdate ? 'Tentar atualizar novamente' : 'Tentar instalar novamente'}
          </Button>
          <Button className="gap-1.5" onClick={() => void openLogDir()} variant="text">
            <FileText />
            Abrir registros
          </Button>
        </div>

        {bootstrap.error && (
          <details className="mt-4 text-left text-xs text-muted-foreground">
            <summary className="cursor-pointer">Detalhes técnicos</summary>
            <p className="mt-2 whitespace-pre-wrap break-words font-mono">{bootstrap.error}</p>
          </details>
        )}

        {logPath && (
          <p className="mt-4 break-all text-center text-xs text-muted-foreground">
            Registro: <code className="font-mono">{logPath}</code>
          </p>
        )}
      </div>
    </div>
  )
}
