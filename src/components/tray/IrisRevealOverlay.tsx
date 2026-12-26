import { useEffect, useId, useRef } from 'react'
import gsap from 'gsap'
import { DeckCategory, PortfolioPhase } from '../../data'
import { MOTION_EASE, prefersReducedMotion } from '../../motion/tokens'

export interface IrisRevealState {
  phase: PortfolioPhase
  deckFilter?: DeckCategory
  key: number
}

interface IrisRevealOverlayProps {
  transition: IrisRevealState | null
  isLight: boolean
  onCommit: (phase: PortfolioPhase, deckFilter?: DeckCategory) => void
  onDone: () => void
}

export function IrisRevealOverlay({
  transition,
  isLight,
  onCommit,
  onDone,
}: IrisRevealOverlayProps) {
  const maskId = `btn-iris-mask-${useId().replace(/:/g, '')}`
  const svgRef = useRef<SVGSVGElement>(null)
  const maskCircleRef = useRef<SVGCircleElement>(null)
  const ringRef = useRef<SVGCircleElement>(null)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  const onCommitRef = useRef(onCommit)
  const onDoneRef = useRef(onDone)

  onCommitRef.current = onCommit
  onDoneRef.current = onDone

  useEffect(() => {
    if (!transition) return

    if (prefersReducedMotion()) {
      onCommitRef.current(transition.phase, transition.deckFilter)
      onDoneRef.current()
      return
    }

    const svgEl = svgRef.current
    const maskCircleEl = maskCircleRef.current
    const ringEl = ringRef.current
    if (!svgEl || !maskCircleEl || !ringEl) {
      onCommitRef.current(transition.phase, transition.deckFilter)
      onDoneRef.current()
      return
    }

    const vw = window.innerWidth
    const vh = window.innerHeight
    const maxR = Math.ceil(Math.hypot(vw / 2, vh / 2)) + 24

    gsap.set(svgEl, { opacity: 0 })
    gsap.set([maskCircleEl, ringEl], { attr: { r: 0, cx: vw / 2, cy: vh / 2 } })
    gsap.set(ringEl, { opacity: 0 })

    let committed = false
    const tl = gsap.timeline({
      onComplete: () => {
        timelineRef.current = null
        onDoneRef.current()
      },
    })
    timelineRef.current = tl

    tl.to(svgEl, { opacity: 1, duration: 0.13, ease: MOTION_EASE.gsapInOut })
      .set(ringEl, { opacity: 0.95 })
      .to([maskCircleEl, ringEl], { attr: { r: 20 }, duration: 0.08, ease: 'power2.out' })
      .call(() => {
        if (committed) return
        committed = true
        onCommitRef.current(transition.phase, transition.deckFilter)
      })
      .to([maskCircleEl, ringEl], { attr: { r: maxR }, duration: 0.46, ease: 'power2.inOut' }, 'iris')
      .to(ringEl, { opacity: 0, duration: 0.24, ease: MOTION_EASE.gsapOut }, 'iris+=0.22')

    return () => {
      tl.kill()
      timelineRef.current = null
      if (!committed) {
        onCommitRef.current(transition.phase, transition.deckFilter)
      }
    }
  }, [transition])

  if (!transition) return null

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800

  return (
    <div
      aria-hidden="true"
      onClick={() => timelineRef.current?.progress(1)}
      className="pointer-events-auto fixed inset-0 z-[72] cursor-pointer"
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${vw} ${vh}`}
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <defs>
          <mask id={maskId}>
            <rect x="0" y="0" width={vw} height={vh} fill="white" />
            <circle ref={maskCircleRef} cx={vw / 2} cy={vh / 2} r={0} fill="black" />
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width={vw}
          height={vh}
          fill={isLight ? '#f6f4ee' : '#0b0e14'}
          mask={`url(#${maskId})`}
        />
        <circle
          ref={ringRef}
          cx={vw / 2}
          cy={vh / 2}
          r={0}
          fill="none"
          stroke={isLight ? '#647081' : '#e2e8f0'}
          strokeWidth="6"
          style={{
            filter: isLight
              ? 'drop-shadow(0 0 8px rgba(100,112,129,0.55))'
              : 'drop-shadow(0 0 12px rgba(226,232,240,0.75))',
          }}
        />
      </svg>
    </div>
  )
}
