import { Switch, type PluginContext } from '@hermes/plugin-sdk'
import { useSyncExternalStore } from 'react'

import { RagnarokCursor } from './cursor/components/RagnarokCursor'

// This store exists only for the current plugin registration. Its preference
// lives in the SDK's namespaced storage, never in Hermes' global settings.
export function createVisualPreferences(storage: PluginContext['storage']) {
  let enabled = storage.get('ragnarokEnabled', true) === true
  const listeners = new Set<() => void>()
  return {
    get: () => enabled,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    set(value: boolean) {
      if (enabled === value) { return }
      storage.set('ragnarokEnabled', value)
      enabled = value
      listeners.forEach(listener => listener())
    }
  }
}

type VisualPreferences = ReturnType<typeof createVisualPreferences>
function useRagnarok(preferences: VisualPreferences) {
  return useSyncExternalStore(preferences.subscribe, preferences.get, preferences.get)
}

export function VisualCursor({ preferences }: { preferences: VisualPreferences }) {
  const enabled = useRagnarok(preferences)
  return enabled ? <RagnarokCursor scope="body" /> : null
}

export function VisualSettings({ preferences }: { preferences: VisualPreferences }) {
  const enabled = useRagnarok(preferences)
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">Aparência CentralDark</h2>
      <div className="flex items-center justify-between gap-4 rounded-lg border p-4">
        <div>
          <p className="font-medium">Cursor Ragnarok</p>
          <p className="text-sm text-muted-foreground">Usar o cursor animado enquanto a Sala de Controle estiver ativa.</p>
        </div>
        <Switch aria-label="Cursor Ragnarok" checked={enabled} onCheckedChange={preferences.set} />
      </div>
      <p className="text-sm text-muted-foreground">Desative a Sala de Controle no Hermes Market para voltar ao visual original. O mascote nativo é independente.</p>
    </section>
  )
}
