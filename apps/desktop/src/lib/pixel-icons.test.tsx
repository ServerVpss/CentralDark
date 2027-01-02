/* #OBSERVACOES#
 * @owner: centraldark-visual
 * @doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md
 * @last_updated: 2027-01-02T09:38:14.425Z
 * @escopo: Identidade, sidebar, ROV, cursor e mascote
 * @implementado: Marca, menus, 20 receitas e cursor preservados; preview fixo retirado.
 * @pendente: Aceite visual integral do pacote não concluído.
 * @estado: revisão do recorte comprovado; candidato local, sem publicação.
 * @next_cursor: concluir regressão e conferir checkpoint HERMES-CORE.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { act, cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { Codicon } from '@/components/ui/codicon'
import { ErrorIcon } from '@/components/ui/error-state'
import { PixelIcon } from '@/components/ui/pixel-icon'
import { SquareAlertIcon } from '@/components/ui/square-alert'
import { ToolIcon } from '@/components/ui/tool-icon'
import { registry } from '@/contrib/registry'
import { VISUAL_ICON_AREA, type VisualIconContribution } from '@/contrib/visual-icon'
import { AlertCircle, AlertTriangle, ArrowBarToLeft, Bookmark, BookmarkFilled, Plus, Settings, Square, Zap, ZapFilled } from '@/lib/icons'
import { ImpactAlertIcon } from '@/plugins/centraldark-visual/impact-alert'
import { $shellChoice } from '@/store/shell-variant'

import { CODICON_PIXEL, RTL_MIRRORED } from './pixel-icons'

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..')

/** Every codicon the font defines, read from the installed stylesheet. */
function codiconVocabulary(): Set<string> {
  const css = readFileSync(createRequire(import.meta.url).resolve('@vscode/codicons/dist/codicon.css'), 'utf8')

  return new Set([...css.matchAll(/^\.codicon-([a-z0-9-]+):before/gm)].map(match => match[1]))
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap(entry => {
    const path = join(dir, entry)

    if (statSync(path).isDirectory()) {
      return sourceFiles(path)
    }

    // The mapping modules name pixel glyphs, not codicons.
    return /\.(tsx?|css)$/.test(entry) && !/\.test\.|^pixel-icon/.test(entry) ? [path] : []
  })
}

/** Codicon names the app renders: `name=`/`icon:` literals, `codiconIcon()`, `codicon-*` classes
 *  and the language/file-type table. Derived from the source, so a new icon cannot ship unmapped. */
function codiconsInUse(): Map<string, string> {
  const vocabulary = codiconVocabulary()
  const used = new Map<string, string>()

  const patterns = [
    /(?:name|icon|codicon|iconName)\s*[:=]\s*\{?\s*['"]([a-z0-9-]+)['"]/g,
    /codiconIcon\(\s*['"]([a-z0-9-]+)['"]/g,
    /iconFor\(\s*['"]([a-z0-9-]+)['"]/g,
    /codicon-([a-z0-9-]+)/g,
    /name=\{[^}]*\?\s*['"]([a-z0-9-]+)['"]\s*:\s*['"]([a-z0-9-]+)['"]/g
  ]

  for (const file of sourceFiles(SRC)) {
    const text = readFileSync(file, 'utf8')
    const table = file.endsWith('markdown-code.ts') ? [/:\s*'([a-z0-9-]+)'/g] : []

    for (const pattern of [...patterns, ...table]) {
      for (const match of text.matchAll(pattern)) {
        for (const name of match.slice(1)) {
          if (name && vocabulary.has(name) && !used.has(name)) {
            used.set(name, file.slice(SRC.length + 1))
          }
        }
      }
    }
  }

  return used
}

/** Axis-aligned subpath boxes from a rect-style pixel path (`M x y` + `h|H|v|V …` + `z`). */
function subpathBoxes(d: string): { x1: number; x2: number; y1: number; y2: number }[] {
  const boxes: { x1: number; x2: number; y1: number; y2: number }[] = []

  for (const [, startX, startY, body] of d.matchAll(/[Mm](-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)([^Mm]*)/g)) {
    let x = Number(startX)
    let y = Number(startY)
    const xs = [x]
    const ys = [y]

    for (const [, command, value] of body.matchAll(/([hHvV])(-?\d+(?:\.\d+)?)/g)) {
      const n = Number(value)

      if (command === 'h') {
        x += n
      } else if (command === 'H') {
        x = n
      } else if (command === 'v') {
        y += n
      } else {
        y = n
      }

      xs.push(x)
      ys.push(y)
    }

    boxes.push({ x1: Math.min(...xs), x2: Math.max(...xs), y1: Math.min(...ys), y2: Math.max(...ys) })
  }

  return boxes
}

const disposers: (() => void)[] = []
function registerImpactAlert() {
  const dispose = registry.register({
    area: VISUAL_ICON_AREA, id: 'test:impact-alert', source: 'plugin:test',
    data: { glyphs: ['square-alert', 'warning-diamond'], component: ImpactAlertIcon } satisfies VisualIconContribution
  })
  disposers.push(dispose)
  return dispose
}

afterEach(() => {
  cleanup()
  disposers.splice(0).forEach(dispose => dispose())
  $shellChoice.set(null)
})

describe('pixel icon mapping', () => {
  it('uses the same CentralDark impact alert only while the plugin is active across classic and portal icon routes', () => {
    $shellChoice.set(false)
    const { container } = render(
      <>
        <SquareAlertIcon size={31} />
        <ErrorIcon size="1.25rem" />
        <AlertCircle aria-label="Falha" size={18} />
        <AlertTriangle className="text-ds-warning" size={16} />
        <Codicon name="warning" size="1rem" />
        <Codicon name="alert" />
        <PixelIcon name="warning-diamond" />
      </>
    )
    const check = () => {
      const svgs = [...container.querySelectorAll('svg[data-cd-alert]')]
      expect(svgs).toHaveLength(7)
      expect(container.querySelectorAll('svg')).toHaveLength(7)
      expect(svgs.map(svg => svg.getAttribute('viewBox'))).toEqual(Array(7).fill('0 0 64 64'))
      for (const svg of svgs) {
        expect(svg.querySelectorAll('[data-cd-alert-core]')).toHaveLength(1)
        expect(svg.querySelectorAll('[data-cd-alert-burst]')).toHaveLength(1)
        expect(svg.querySelector('rect')?.getAttribute('stroke')).toBe('currentColor')
        expect(svg.querySelector('[data-cd-alert-core] path')?.getAttribute('d')).toBe('M32 24L32 34')
      }
      expect(svgs[0].getAttribute('width')).toBe('31')
      expect(svgs[1].getAttribute('width')).toBe('1em')
      expect(svgs[2].getAttribute('width')).toBe('18')
      expect(svgs[2].getAttribute('aria-label')).toBe('Falha')
      expect(svgs[2].getAttribute('aria-hidden')).not.toBe('true')
      expect(svgs[3].classList.contains('text-ds-warning')).toBe(true)
      expect(svgs[4].classList.contains('codicon-warning')).toBe(true)
    }
    // Inactive host keeps the original square SVG, classic codicons, and pixel glyphs.
    expect(container.querySelector('svg[data-cd-alert]')).toBeNull()
    expect(container.querySelector('svg[viewBox="0 0 20 20"] rect[x="3.333"][y="1.667"]')).not.toBeNull()
    expect(container.querySelector('i.codicon-warning')).not.toBeNull()
    expect(container.querySelector('svg[data-pixel-icon="warning-diamond"]')).not.toBeNull()
    let stop!: () => void
    act(() => { stop = registerImpactAlert() })
    check()
    act(() => $shellChoice.set(true))
    check()
    act(() => stop())
    expect(container.querySelector('svg[data-cd-alert]')).toBeNull()
    expect(container.querySelector('svg.codicon-warning')).not.toBeNull()
    expect(container.querySelector('svg[viewBox="0 0 20 20"]')).not.toBeNull()
    act(() => { stop = registerImpactAlert() })
    check()
    act(() => $shellChoice.set(false))
    check()
    act(() => stop())
    expect(container.querySelector('svg[data-cd-alert]')).toBeNull()
    expect(container.querySelector('i.codicon-warning')).not.toBeNull()
  })

  it('keeps the original impact timing and reduced motion in the plugin stylesheet', () => {
    const css = readFileSync(join(SRC, 'plugins', 'centraldark-visual', 'impact-alert.css'), 'utf8')
    expect(readFileSync(join(SRC, 'styles.css'), 'utf8')).not.toContain('data-cd-alert')
    expect(css).toContain('animation: cd-alert-core 4.9s cubic-bezier(.25,.6,.3,1) infinite')
    expect(css).toContain('animation: cd-alert-burst 4.9s infinite')
    expect(css).toContain('17% { transform: scale(.82,1.25) rotate(-5deg); }')
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)\s*\{\s*svg\[data-cd-alert\] > \[data-cd-alert-core\],\s*svg\[data-cd-alert\] > \[data-cd-alert-burst\] \{ animation: none; \}/)
  })

  it('maps every codicon the app renders (or keeps its classic glyph on purpose)', () => {
    const unmapped = [...codiconsInUse()].filter(([name]) => !(name in CODICON_PIXEL))

    expect(unmapped.map(([name, file]) => `${name} (${file})`)).toEqual([])
  })
})

describe('shell-aware icons', () => {
  it('draws the codicon font in classic and the pixel glyph in portal, flipping live', () => {
    $shellChoice.set(false)
    const { container } = render(<Codicon name="settings-gear" />)

    expect(container.querySelector('i.codicon.codicon-settings-gear')).not.toBeNull()
    expect(container.querySelector('svg')).toBeNull()

    act(() => $shellChoice.set(true))

    const svg = container.querySelector('svg')

    expect(container.querySelector('i')).toBeNull()
    expect(svg?.dataset.pixelIcon).toBe('settings-cog')
    // The legacy classes stay so codicon sizing/spin rules keep applying.
    expect(svg?.classList.contains('codicon-settings-gear')).toBe(true)
  })

  it('keeps the classic glyph for deliberate brand/language marks in portal', () => {
    $shellChoice.set(true)
    const { container } = render(<Codicon name="python" />)

    expect(container.querySelector('i.codicon-python')).not.toBeNull()
  })

  it('gives star-full its own filled pixel glyph, leaving star-empty the outline', () => {
    $shellChoice.set(true)
    const { container } = render(
      <>
        <Codicon name="star-full" />
        <Codicon name="star-empty" />
      </>
    )

    const [filled, outline] = container.querySelectorAll('svg')

    expect(filled.dataset.pixelIcon).toBe('star-filled')
    expect(outline.dataset.pixelIcon).toBe('star')
    expect(filled.innerHTML).not.toBe(outline.innerHTML)

    // The solid twin fills the outline star's silhouette: the top tip (a 2×2
    // cap at x11–13) and the full-width arms (x1–23 at y7–11) are present, so
    // the glyph reads as a balanced star rather than the old rect blob
    // (#HADESK-579).
    const solid = filled.querySelector('path')?.getAttribute('d') ?? ''

    expect(solid).toContain('M11 1h2v2h-2Z')
    expect(solid).toContain('M1 7h22v4H1Z')
  })

  it('draws the stop control as one solid square, never a hollow box with a centre dot', () => {
    $shellChoice.set(true)

    // `Square` is the composer's stop glyph: in portal it maps to the pixel `stop-solid`.
    const { container } = render(<Square />)
    const svg = container.querySelector('svg')

    expect(svg?.dataset.pixelIcon).toBe('stop-solid')

    const boxes = subpathBoxes(svg?.querySelector('path')?.getAttribute('d') ?? '')

    // Solid: it inks the 24×24 grid's centre (x12,y12) — the set's own `stop-solid` left it blank (#HADESK-580).
    expect(boxes.some(box => box.x1 <= 12 && 12 <= box.x2 && box.y1 <= 12 && 12 <= box.y2)).toBe(true)
    // No subpath nests in another: a nested subpath is what the set's glyph uses to punch the centre out.
    expect(
      boxes.some(a => boxes.some(b => b !== a && b.x1 >= a.x1 && b.x2 <= a.x2 && b.y1 >= a.y1 && b.y2 <= a.y2))
    ).toBe(false)
    // Wide enough to read inside the 36px circle: wider than the set's 16-unit stop frame.
    expect(Math.max(...boxes.map(box => box.x2 - box.x1), 0)).toBeGreaterThanOrEqual(18)
  })

  it('gives bookmark and zap their own filled pixel glyphs, leaving the base aliases hollow', () => {
    $shellChoice.set(true)
    const { container } = render(
      <>
        <BookmarkFilled />
        <Bookmark />
        <ZapFilled />
        <Zap />
      </>
    )

    const [bookmarkFilled, bookmark, zapFilled, zap] = container.querySelectorAll('svg')

    expect(bookmarkFilled.dataset.pixelIcon).toBe('bookmark-filled')
    expect(bookmark.dataset.pixelIcon).toBe('bookmark')
    expect(zapFilled.dataset.pixelIcon).toBe('zap-filled')
    expect(zap.dataset.pixelIcon).toBe('zap')

    // Different geometry, not merely a different class: the filled twins are solid.
    expect(bookmarkFilled.innerHTML).not.toBe(bookmark.innerHTML)
    expect(zapFilled.innerHTML).not.toBe(zap.innerHTML)
    expect(bookmarkFilled.querySelector('path')?.getAttribute('d')).not.toBe(
      bookmark.querySelector('path')?.getAttribute('d')
    )
    expect(zapFilled.querySelector('path')?.getAttribute('d')).not.toBe(zap.querySelector('path')?.getAttribute('d'))
  })

  it('swaps Tabler aliases with the shell and carries size through', () => {
    $shellChoice.set(false)
    const { container } = render(<Plus size={18} />)

    expect(container.querySelector('svg')?.classList.contains('tabler-icon')).toBe(true)

    act(() => $shellChoice.set(true))

    const svg = container.querySelector('svg')

    expect(svg?.dataset.pixelIcon).toBe('plus')
    expect(svg?.getAttribute('width')).toBe('18')
  })

  it('draws tool rows with the pixel set in portal', () => {
    $shellChoice.set(true)
    const { container } = render(<ToolIcon name="terminal" />)

    expect(container.querySelector('svg')?.dataset.pixelIcon).toBe('terminal')
  })

  it('marks only reading-axis glyphs for RTL mirroring', () => {
    $shellChoice.set(true)

    const { container } = render(
      <>
        <ArrowBarToLeft />
        <Settings />
      </>
    )

    const [arrow, settings] = container.querySelectorAll('svg')

    expect(arrow.hasAttribute('data-rtl-mirror')).toBe(true)
    expect(settings.hasAttribute('data-rtl-mirror')).toBe(false)
    expect(RTL_MIRRORED.has('chevron-down')).toBe(false)
  })
})
