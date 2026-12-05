export const MOTION_DURATION_SEC = {
  instant: 0.09,
  fast: 0.18,
  ui: 0.24,
  emphasis: 0.36,
  cinematic: 0.62,
  staggerStep: 0.035,
} as const

export const MOTION_DURATION_MS = {
  instant: 90,
  fast: 180,
  ui: 240,
  emphasis: 360,
  dohertyCeiling: 400,
  cinematic: 620,
} as const

export const MOTION_EASE = {
  gsapOut: 'power3.out',
  gsapInOut: 'power3.inOut',
  gsapSpring: 'back.out(1.28)',
  gsapElastic: 'elastic.out(1, 0.65)',
  gsapAnticipate: 'power2.in',
} as const

export const INTERACTION_THRESHOLD = {
  pullDrawMinPx: 65,
  pullDrawMaxPx: 105,
  pullDrawViewportRatio: 0.12,
  clickTapMaxDeltaPx: 14,
  swipeCommitPx: 64,
  minTouchTargetPx: 44,
} as const

export interface OriginRect {
  left: number
  top: number
  width: number
  height: number
  centerX: number
  centerY: number
}

export function captureOriginRect(el: HTMLElement | null): OriginRect | null {
  if (!el || typeof window === 'undefined') return null
  const rect = el.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return null
  return {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
    centerX: rect.left + rect.width / 2,
    centerY: rect.top + rect.height / 2,
  }
}

export function computeOriginCssPercent(
  origin: OriginRect | null,
  vw: number,
  vh: number,
): { originX: string; originY: string } {
  if (!origin || vw <= 0 || vh <= 0) {
    return { originX: '50%', originY: '50%' }
  }
  const pctX = Math.max(4, Math.min(96, (origin.centerX / vw) * 100))
  const pctY = Math.max(4, Math.min(96, (origin.centerY / vh) * 100))
  return {
    originX: `${pctX.toFixed(1)}%`,
    originY: `${pctY.toFixed(1)}%`,
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
