import path from 'node:path'

export const UNIGRAM_WINDOWS_APP_ID = '38833FF26BA1D.UnigramPreview_g9c9v27vpyspw!App'

type UnigramCommand = { executable: string; args: string[] }

type TrustedRendererInput = {
  senderId: number
  ownerId: number
  isMainFrame: boolean
  senderUrl: string
  rendererUrl: string
}

export function unigramLaunchCommand(platform: NodeJS.Platform, windir: string | undefined): UnigramCommand | null {
  if (platform !== 'win32') {
    return null
  }

  return {
    executable: path.win32.join(windir || 'C:\\Windows', 'explorer.exe'),
    args: [`shell:AppsFolder\\${UNIGRAM_WINDOWS_APP_ID}`]
  }
}

export function trustedUnigramRenderer(input: TrustedRendererInput): boolean {
  if (input.senderId !== input.ownerId || !input.isMainFrame) {
    return false
  }

  try {
    return new URL(input.senderUrl).origin === new URL(input.rendererUrl).origin
  } catch {
    return false
  }
}
