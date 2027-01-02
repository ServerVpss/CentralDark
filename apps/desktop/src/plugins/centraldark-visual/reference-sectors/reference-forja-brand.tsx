import { cn } from '@hermes/plugin-sdk'

// CentralDark ROV brand vector. Geometry is intentionally symmetric around
// (16,16); motion is applied only by the standalone installer hero styles.
export function BrandMark({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      aria-label="CentralDark · OS"
      className={cn('inline-flex shrink-0 items-center justify-center', className || 'size-14')}
      role="img"
      {...props}
    >
      <span className="centraldark-rov-mark grid place-items-center">
        <svg aria-hidden="true" className="centraldark-rov-eye" fill="none" viewBox="0 0 32 32">
          <g className="centraldark-rov-reticle" stroke="currentColor" strokeWidth={1.2}>
            <circle cx="16" cy="16" r="11.8" />
            <path d="M16 1.8V6M16 26V30.2M1.8 16H6M26 16H30.2" strokeLinecap="round" />
          </g>
          <path
            className="centraldark-rov-lid"
            d="M5.2 16c5.7-7 15.9-7 21.6 0-5.7 7-15.9 7-21.6 0Z"
            stroke="currentColor"
            strokeWidth={1.35}
          />
          <g className="centraldark-rov-gaze">
            <circle cx="16" cy="16" r="4.1" stroke="currentColor" strokeWidth={1.35} />
            <circle cx="16" cy="16" fill="currentColor" r="1.65" />
          </g>
        </svg>
      </span>
    </span>
  )
}
