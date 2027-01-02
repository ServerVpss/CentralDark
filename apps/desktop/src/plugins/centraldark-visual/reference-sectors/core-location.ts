// Reuse native install discovery and the existing user-selected binding.
import { useEffect, useState } from 'react'

import { coreDirectory, type CoreDirectory } from './core-directory'
function storedBinding(key: string): string {
  try {
    return localStorage.getItem(key) || ''
  } catch {
    return ''
  }
}
export function useCoreBinding(key: string, relative: CoreDirectory) {
  const [root, setRoot] = useState(() => storedBinding(key))
  useEffect(() => {
    let current = true
    if (storedBinding(key)) {
      return
    }
    void (async () => {
      try {
        const info = await window.hermesDesktop.getVersion()
        if (current) {
          setRoot(previous => previous || coreDirectory(info.hermesRoot, relative))
        }
      } catch {
        /* No local install: retain the native directory chooser. */
      }
    })()
    return () => {
      current = false
    }
  }, [key, relative])
  return [root, setRoot] as const
}
