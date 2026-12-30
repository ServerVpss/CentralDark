import { forwardRef, type SVGProps } from 'react'

export function isSquareAlertGlyph(name: unknown): boolean {
  return name === 'square-alert' || name === 'warning-diamond'
}

type SquareAlertIconProps = Omit<SVGProps<SVGSVGElement>, 'ref' | 'stroke'> & {
  size?: number | string
  stroke?: number | string
  title?: string
}

/** Canonical CentralDark alert: the CHEFE's 64-unit impact SVG.
 * Preserve the exact geometry and cycle; inherit each caller's semantic ink.
 * No JS timers, duplicated SVG styles, or change to the alert's real state. */
export const SquareAlertIcon = forwardRef<SVGSVGElement, SquareAlertIconProps>(function SquareAlertIcon(
  { size = 20, width = size, height = size, stroke: _stroke, title, ...props },
  ref
) {
  return (
    <svg
      aria-hidden={props['aria-label'] || props['aria-labelledby'] || title ? undefined : true}
      fill="none"
      focusable="false"
      {...props}
      data-cd-alert=""
      height={height}
      ref={ref}
      viewBox="0 0 64 64"
      width={width}
    >
      {title && <title>{title}</title>}
      <g data-cd-alert-burst="" fill="currentColor">
        <path d="M12 7L20 17L15 19Z M53 10L44 19L43 13Z M4 31L15 28L14 34Z M60 30L49 34L49 28Z M9 52L19 44L18 50Z M51 54L44 45L50 47Z" />
        <path d="M32 3L34 12L30 12Z M33 61L30 51L34 51Z" fill="color-mix(in srgb, currentColor 65%, white)" />
      </g>
      <g data-cd-alert-core="">
        <rect
          fill="var(--dt-card, #151820)"
          height="28"
          rx="6"
          stroke="currentColor"
          strokeWidth="2.8"
          width="28"
          x="18"
          y="18"
        />
        <path d="M32 24L32 34" stroke="currentColor" strokeLinecap="round" strokeWidth="3.6" />
        <circle cx="32" cy="40" fill="currentColor" r="2" />
      </g>
    </svg>
  )
})
