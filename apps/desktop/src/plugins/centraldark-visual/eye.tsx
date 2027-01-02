import { useNativeVisualRest } from '@hermes/plugin-sdk'
import { useEffect, useState } from 'react'

export function CentralDarkEye({
  size = 25,
  className,
  animated = false,
  centerDot = false
}: {
  size?: number | string
  className?: string
  animated?: boolean
  centerDot?: boolean
}) {
  const resting = useNativeVisualRest()
  const [blink, setBlink] = useState(false)
  const [gaze, setGaze] = useState(0)
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    if (!animated || resting) {
      return
    }
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let blinkTimer: number | undefined,
      openTimer: number | undefined,
      gazeTimer: number | undefined,
      focusTimer: number | undefined,
      returnTimer: number | undefined
    const scheduleBlink = () => {
      blinkTimer = window.setTimeout(
        () => {
          setBlink(true)
          openTimer = window.setTimeout(() => {
            setBlink(false)
            scheduleBlink()
          }, 180)
        },
        4500 + Math.random() * 6500
      )
    }
    const scheduleGaze = () => {
      gazeTimer = window.setTimeout(
        () => {
          setFocused(false)
          setGaze(Math.random() < 0.5 ? -0.8 : 0.8)
          focusTimer = window.setTimeout(() => setFocused(true), 800)
          returnTimer = window.setTimeout(() => setGaze(0), 1400 + Math.random() * 800)
          scheduleGaze()
        },
        3000 + Math.random() * 5000
      )
    }
    const updateMotion = () => {
      window.clearTimeout(blinkTimer)
      window.clearTimeout(openTimer)
      window.clearTimeout(gazeTimer)
      window.clearTimeout(focusTimer)
      window.clearTimeout(returnTimer)
      setFocused(false)
      setBlink(false)
      setGaze(0)
      if (!motion.matches) {
        scheduleBlink()
        scheduleGaze()
      }
    }
    updateMotion()
    motion.addEventListener('change', updateMotion)
    return () => {
      motion.removeEventListener('change', updateMotion)
      window.clearTimeout(blinkTimer)
      window.clearTimeout(openTimer)
      window.clearTimeout(gazeTimer)
      window.clearTimeout(focusTimer)
      window.clearTimeout(returnTimer)
    }
  }, [animated, resting])

  const iris = (
    <>
      <path d="M5.5 16c5.5-7 15.5-7 21 0-5.5 7-15.5 7-21 0Z" />
      <circle
        className="rov-pupil"
        cx="16"
        cy="16"
        r={animated && focused ? 3.45 : 3.7}
        style={
          animated
            ? { transform: `translateX(${gaze}px)`, transition: 'transform 700ms ease-in-out, r 450ms ease-in-out' }
            : undefined
        }
      />
      {/* Decorative center dot; reuse the existing breathing animation. */}
      {animated && centerDot && (
        <g style={{ transform: 'translateX(' + gaze + 'px)', transition: 'transform 700ms ease-in-out' }}>
          <circle
            className="rov-pupil-dot"
            cx="16"
            cy="16"
            fill="currentColor"
            r="1.2"
            stroke="none"
            style={{
              transformBox: 'fill-box',
              transformOrigin: 'center',
              animation: 'cd-port-breathe 2.6s ease-in-out infinite'
            }}
          />
        </g>
      )}
    </>
  )

  return (
    <svg
      aria-hidden="true"
      className={className}
      data-centraldark-eye="official"
      fill="none"
      focusable="false"
      height={size}
      stroke="currentColor"
      strokeWidth="1.2"
      viewBox="0 0 32 32"
      width={size}
    >
      <circle cx="16" cy="16" r="12" />
      {animated ? (
        <g
          style={{
            transformOrigin: '16px 16px',
            transform: blink ? 'scaleY(0.08)' : 'scaleY(1)',
            transition: 'transform 90ms ease-in-out'
          }}
        >
          {iris}
        </g>
      ) : (
        iris
      )}
      <path d="M16 1v4m0 22v4M1 16h4m22 0h4" />
    </svg>
  )
}
