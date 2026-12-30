import { useStore } from '@nanostores/react'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'

import { $petInfo, type PetInfo } from '@/store/pet'

import { DEFAULT_STATE_ROWS, PetSprite } from './pet-sprite'

const asset = `${import.meta.env.BASE_URL}centraldark-visual/gojo-neon-segredo.webp`

/** Decorative preview only. The existing FloatingPet remains the operational owner. */
export function CentralDarkVisualPreview() {
  const { pathname } = useLocation()
  const operationalPet = useStore($petInfo)
  const [sheet, setSheet] = useState<string | null>(null)

  useEffect(() => {
    if (pathname !== '/sala-de-controle' || operationalPet.enabled || sheet) {
      return
    }
    const controller = new AbortController()
    fetch(asset, { signal: controller.signal })
      .then(response => {
        if (!response.ok) {
          throw new Error(`Mascot asset: ${response.status}`)
        }
        return response.blob()
      })
      .then(
        blob =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
            reader.onerror = () => reject(reader.error)
            reader.readAsDataURL(blob)
          })
      )
      .then(base64 => {
        if (!controller.signal.aborted) {
          setSheet(base64)
        }
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          console.warn('[centraldark-visual] Mascot preview unavailable', error)
        }
      })
    return () => controller.abort()
  }, [operationalPet.enabled, pathname, sheet])

  if (pathname !== '/sala-de-controle' || operationalPet.enabled || !sheet) {
    return null
  }

  const preview: PetInfo = {
    enabled: true,
    slug: 'gojo-neon-segredo',
    displayName: 'Gojo Neon Segredo',
    mime: 'image/webp',
    spritesheetBase64: sheet,
    frameW: 192,
    frameH: 208,
    framesPerState: 6,
    scale: 0.75,
    loopMs: 1100,
    stateRows: DEFAULT_STATE_ROWS
  }

  return (
    <div aria-hidden="true" className="cdv-mascot-preview">
      <PetSprite info={preview} pauseWhenUnfocused stateOverride="idle" />
    </div>
  )
}
