import { type CSSProperties } from 'react'

import { BrandMark } from '../components/brand-mark'
import { HackeryButton } from '../components/hackery-button'

/*
 * Welcome screen.
 *
 * Mirrors the desktop's chat intro (apps/desktop/src/components/chat/intro.tsx):
 *   - HERMES AGENT wordmark rendered in Collapse Bold, uppercase, tracked
 *   - mix-blend-plus-lighter so the type "glows" on the canvas
 *   - fit-text utility so the wordmark sizes itself to the column
 *
 * No install-path footer. The default install location is correct for
 * 99% of users; the rest will use the CLI installer with a -HermesHome
 * flag. Showing %LOCALAPPDATA% to grandma is developer-brain.
 */
export default function Welcome({ onForja, onInstall, onCatalog, installLabel = "Instalar", embedded = false }: { onForja: () => void; onInstall: () => void; onCatalog?: () => void; installLabel?: string; embedded?: boolean }) {
  return (
    <div className="centraldark-install-screen hermes-fade-in flex h-full flex-col items-center justify-center gap-10 px-12 py-10">
      {/* Hero — same recipe the desktop's chat/intro.tsx uses */}
      <div className="centraldark-install-card w-full max-w-2xl min-w-0 text-center">
        <BrandMark className="centraldark-install-mark mx-auto mb-6" />
        <p
          className="centraldark-install-title fit-text mx-auto mb-4 w-full font-['Collapse'] font-bold uppercase leading-[0.9] tracking-[0.08em] text-midground mix-blend-plus-lighter dark:text-foreground/90"
          style={
            {
              '--fit-text-line-height': '0.9',
              '--fit-text-max': '6rem',
              '--fit-text-min': '2.5rem'
            } as CSSProperties
          }
        >
          <span>
            <span>CENTRALDARK-OS</span>
          </span>
          <span aria-hidden="true">CENTRALDARK-OS</span>
        </p>

        <p className="m-0 text-center text-base leading-normal tracking-tight text-muted-foreground">
          {embedded ? "Ambiente Linux opcional. Consulte o inventário e o plano incremental antes de instalar." : "O agente que cresce com você. Configuraremos tudo em segundo plano — leva apenas alguns minutos."}
        </p>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <HackeryButton className="centraldark-install-button" label={installLabel} onClick={onInstall} />
          <HackeryButton className="centraldark-install-button" label="Inventário / Forja" onClick={onForja} />
        </div>
        {onCatalog && <HackeryButton className="centraldark-install-button mt-3 w-full justify-center" label="Central de releases" onClick={onCatalog} />}
      </div>
    </div>
  )
}
