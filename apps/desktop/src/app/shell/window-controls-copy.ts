import { redesignCopy } from '@/i18n/redesign-copy'

// Caption actions share the existing copy resolver in every shell. Keep the
// original English labels for locales without an overriding language pack.
export const windowActionsCopy = redesignCopy('windowActions', {
  en: {
    minimize: 'Minimize window',
    maximize: 'Maximize window',
    restore: 'Restore window',
    close: 'Close window'
  }
})
