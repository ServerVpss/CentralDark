import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { createVisualPreferences, VisualCursor, VisualSettings } from './visual-settings'

vi.mock('./cursor/components/RagnarokCursor', () => ({
  RagnarokCursor: () => <span data-testid="cursor-active" />
}))
afterEach(cleanup)

describe('preferências nativas da CentralDark', () => {
  it('desliga e religa somente o cursor, guarda a escolha, e não exige outra extensão', () => {
    let stored: unknown
    const storage = {
      get<T>(_key: string, fallback: T): T { return (stored ?? fallback) as T },
      set(_key: string, value: unknown) { stored = value },
      remove() { stored = undefined }
    }
    const preferences = createVisualPreferences(storage)
    const { rerender } = render(<><VisualSettings preferences={preferences} /><VisualCursor preferences={preferences} /></>)
    expect(screen.getByTestId('cursor-active')).toBeTruthy()
    fireEvent.click(screen.getByRole('switch', { name: 'Cursor Ragnarok' }))
    expect(screen.queryByTestId('cursor-active')).toBeNull()
    expect(stored).toBe(false)
    const restored = createVisualPreferences(storage)
    rerender(<><VisualSettings preferences={restored} /><VisualCursor preferences={restored} /></>)
    expect(screen.queryByTestId('cursor-active')).toBeNull()
    fireEvent.click(screen.getByRole('switch', { name: 'Cursor Ragnarok' }))
    expect(screen.getByTestId('cursor-active')).toBeTruthy()
    expect(stored).toBe(true)
  })
})
