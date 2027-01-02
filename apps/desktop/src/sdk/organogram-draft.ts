import {
  getVisibleComposerSurfaceId,
  requestComposerGetDraft,
  requestComposerSetDraft
} from '@/app/chat/composer/focus'
import { startSimplifiedAgentSession } from '@/app/chat/sidebar/simplified-new-session-model'
import { freshDraftScope } from '@/store/composer'
import { notify } from '@/store/notifications'
import { $freshSessionRequest, freshSessionServed } from '@/store/profile'
import { $activeSessionId, $selectedStoredSessionId } from '@/store/session'

// Bind the handoff to the new-chat identity, not the active/legacy draft mirror.
async function prepareOrganogramDraft(request: number, text: string): Promise<boolean> {
  await freshSessionServed(request)
  const scope = freshDraftScope()
  const current = () =>
    $freshSessionRequest.get() === request &&
    freshDraftScope() === scope &&
    !$activeSessionId.get() &&
    !$selectedStoredSessionId.get()
  // The reset acknowledgment precedes React's composer mount. Wait only for
  // this visible, empty fresh draft; never send, overwrite or retry a write.
  for (let attempt = 0; attempt < 30 && current(); attempt++) {
    const surface = getVisibleComposerSurfaceId('main')
    if (surface) {
      const live = await requestComposerGetDraft([scope])
      if (!current() || getVisibleComposerSurfaceId('main') !== surface) {
        return false
      }
      if (live) {
        if (live.text === text) {
          return true
        }
        if (live.text?.trim()) {
          return false
        }
        const written = await requestComposerSetDraft([scope], text)
        if (!written || !current()) {
          return false
        }
        const confirmed = await requestComposerGetDraft([scope])
        return current() && confirmed?.text === text
      }
    }
    await new Promise(resolve => setTimeout(resolve, 50))
  }
  return false
}

/** Prepare the visible, empty composer for explicit human review. */
export async function openOrganogramDraft(
  owner: Parameters<typeof startSimplifiedAgentSession>[0],
  text: string,
  onOpen: () => void,
  options: { notifyOnFailure?: boolean } = {}
): Promise<boolean> {
  startSimplifiedAgentSession(owner)
  const request = $freshSessionRequest.get()
  onOpen()
  const ready = await prepareOrganogramDraft(request, text)

  if (!ready && options.notifyOnFailure && $freshSessionRequest.get() === request) {
    notify({
      kind: 'error',
      message: 'Não foi possível confirmar o rascunho da delegação no Hermes. Nenhuma mensagem foi enviada.'
    })
  }

  return ready
}
