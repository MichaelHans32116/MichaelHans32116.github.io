import { useEffect, useRef, useState } from 'react'
import { Briefcase, Home, Layers, Mail, User, X } from 'lucide-react'
import { duelSfx } from '../../audio'
import { PortfolioPhase } from '../../data'
import '../../styles/mobile-nav.css'

interface MobileBottomNavProps {
  activePhase: PortfolioPhase
  theme: 'light' | 'dark'
  onSelectPhase: (phase: PortfolioPhase) => void
}

const MOBILE_HAND_CARDS: {
  id: PortfolioPhase
  code: string
  label: string
  frameColor: string
  fanRotate: number
  fanDropY: number
  Icon: typeof Home
}[] = [
  { id: 'standby', code: 'SP', label: 'Home', frameColor: '#2563eb', fanRotate: -10, fanDropY: 14, Icon: Home },
  { id: 'main', code: 'MP1', label: 'Deck', frameColor: '#0f766e', fanRotate: -5, fanDropY: 4, Icon: Layers },
  { id: 'battle', code: 'BP', label: 'Work', frameColor: '#a22c6a', fanRotate: 0, fanDropY: 0, Icon: Briefcase },
  { id: 'main2', code: 'MP2', label: 'About', frameColor: '#6d28d9', fanRotate: 5, fanDropY: 4, Icon: User },
  { id: 'end', code: 'EP', label: 'Contact', frameColor: '#b45309', fanRotate: 10, fanDropY: 14, Icon: Mail },
]

export function MobileBottomNav({ activePhase, theme, onSelectPhase }: MobileBottomNavProps) {
  const isLight = theme === 'light'
  const [handOpen, setHandOpen] = useState(false)
  const [hoveredPhase, setHoveredPhase] = useState<PortfolioPhase | null>(null)
  const [scrollingDown, setScrollingDown] = useState(false)

  const holdTimerRef = useRef<number | null>(null)
  const scrollIdleTimerRef = useRef<number | null>(null)
  const holdModeRef = useRef(false)
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null)
  const lastHoveredRef = useRef<PortfolioPhase | null>(null)
  const cardBtnRefs = useRef<Partial<Record<PortfolioPhase, HTMLButtonElement | null>>>({})

  const activeMeta =
    MOBILE_HAND_CARDS.find((card) => card.id === activePhase) ?? MOBILE_HAND_CARDS[0]
  const ActiveIcon = activeMeta.Icon

  useEffect(() => {
    let lastY = window.scrollY
    const onScroll = () => {
      const nextY = window.scrollY
      const delta = nextY - lastY
      lastY = nextY
      if (delta > 6 && nextY > 60) {
        setScrollingDown(true)
      } else if (delta < -6 || nextY <= 40) {
        setScrollingDown(false)
      }
      if (scrollIdleTimerRef.current) window.clearTimeout(scrollIdleTimerRef.current)
      scrollIdleTimerRef.current = window.setTimeout(() => setScrollingDown(false), 240)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (scrollIdleTimerRef.current) window.clearTimeout(scrollIdleTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (handOpen && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('mh-dismiss-tour'))
    }
  }, [handOpen])

  useEffect(() => {
    const onTourStart = () => {
      setHandOpen(false)
      setHoveredPhase(null)
    }
    window.addEventListener('mh-tour-start', onTourStart)
    return () => window.removeEventListener('mh-tour-start', onTourStart)
  }, [])

  useEffect(() => {
    if (!handOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setHandOpen(false)
        setHoveredPhase(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handOpen])

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current)
    }
  }, [])

  const commitPhase = (targetId: PortfolioPhase) => {
    setHandOpen(false)
    setHoveredPhase(null)
    holdModeRef.current = false
    lastHoveredRef.current = null
    duelSfx.playFlip()

    if (targetId === activePhase) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      window.dispatchEvent(new CustomEvent('mh-reveal-topbar'))
      return
    }
    onSelectPhase(targetId)
  }

  const findPhaseAtPoint = (clientX: number, clientY: number): PortfolioPhase | null => {
    if (typeof window === 'undefined') return null
    for (const card of MOBILE_HAND_CARDS) {
      const btn = cardBtnRefs.current[card.id]
      if (!btn) continue
      const r = btn.getBoundingClientRect()
      if (clientX >= r.left - 4 && clientX <= r.right + 4 && clientY >= r.top - 26 && clientY <= r.bottom + 24) {
        return card.id
      }
    }
    if (clientY >= window.innerHeight - 250) {
      let bestId: PortfolioPhase | null = null
      let bestDist = 72
      for (const card of MOBILE_HAND_CARDS) {
        const btn = cardBtnRefs.current[card.id]
        if (!btn) continue
        const r = btn.getBoundingClientRect()
        const dist = Math.abs(clientX - (r.left + r.width / 2))
        if (dist < bestDist) {
          bestDist = dist
          bestId = card.id
        }
      }
      return bestId
    }
    return null
  }

  const updateHoldTarget = (clientX: number, clientY: number) => {
    const next = findPhaseAtPoint(clientX, clientY)
    if (next && next !== lastHoveredRef.current) {
      duelSfx.playHover()
    }
    lastHoveredRef.current = next
    setHoveredPhase(next)
  }

  return (
    <>
      {handOpen && (
        <div
          aria-hidden="true"
          onClick={() => {
            if (!holdModeRef.current) {
              setHandOpen(false)
              setHoveredPhase(null)
            }
          }}
          className="fixed inset-0 z-40 bg-black/52 backdrop-blur-[2px]"
        />
      )}

      {handOpen && (
        <div className="mobile-duel-hand-arc pointer-events-none fixed inset-x-0 bottom-0 z-50 mx-auto flex max-w-[390px] flex-col items-center px-2">
          <div
            className={`pointer-events-auto mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-medium shadow-lg backdrop-blur-md ${
              isLight
                ? 'border-[#cbd5e1] bg-white/95 text-[#181a1f]'
                : 'border-white/20 bg-[#0d1322]/95 text-slate-100'
            }`}
          >
            <span>
              {hoveredPhase
                ? MOBILE_HAND_CARDS.find((c) => c.id === hoveredPhase)?.label
                : 'Slide & release, or tap a card'}
            </span>
            <button
              type="button"
              onClick={() => {
                setHandOpen(false)
                setHoveredPhase(null)
              }}
              aria-label="Close Duel Hand navigation"
              className="rounded-full p-0.5 opacity-75 transition hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <nav
            aria-label="Mobile Navigation"
            data-no-phase-swipe="true"
            className="pointer-events-auto flex items-end justify-center pb-2"
          >
            {MOBILE_HAND_CARDS.map((card, idx) => {
              const isActive = card.id === activePhase
              const isHighlighted = hoveredPhase ? hoveredPhase === card.id : isActive
              const Icon = card.Icon
              const arcTransform = isHighlighted
                ? 'translateY(-14px) scale(1.09) rotate(0deg)'
                : `translateY(${card.fanDropY}px) rotate(${card.fanRotate}deg)`

              return (
                <div
                  key={card.id}
                  style={{ animationDelay: `${idx * 25}ms` }}
                  className={`mobile-hand-card -mx-1 transition-all duration-150 ${
                    isHighlighted ? 'z-20' : 'z-10'
                  }`}
                >
                  <button
                    ref={(el) => {
                      cardBtnRefs.current[card.id] = el
                    }}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => commitPhase(card.id)}
                    style={{ transform: arcTransform }}
                    className={`relative flex aspect-[59/84] w-[72px] flex-col justify-between overflow-hidden rounded-[4px] border p-1.5 text-left transition-transform duration-150 ${
                      isHighlighted
                        ? isLight
                          ? 'border-[#0f172a] bg-white text-[#0f172a] ring-2 ring-[#475569]/45 shadow-[0_14px_28px_rgba(15,23,42,0.28)]'
                          : 'border-[#f1f5f9] bg-[#162036] text-white ring-2 ring-sky-300/45 shadow-[0_14px_30px_rgba(0,0,0,0.68)]'
                        : isLight
                          ? 'border-[#cbd5e1] bg-[#f8f6f0] text-[#334155] shadow-md'
                          : 'border-white/20 bg-[#0e1424] text-slate-200 shadow-lg'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-[3px] w-full rounded-[1px]"
                      style={{ backgroundColor: card.frameColor }}
                    />

                    <div className="flex items-center justify-between gap-1 pt-0.5">
                      <span className="font-mono-tech text-[9px] font-bold tracking-wider opacity-75">
                        {card.code}
                      </span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rotate-45 rounded-[0.5px]"
                          style={{ backgroundColor: card.frameColor }}
                        />
                      )}
                    </div>

                    <div className="my-auto flex flex-col items-center justify-center gap-1 py-0.5 text-center">
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-[3px] border border-current/15"
                        style={{
                          backgroundColor: isLight ? 'rgba(15,23,42,0.04)' : 'rgba(255,255,255,0.06)',
                        }}
                      >
                        <Icon className="h-4 w-4 stroke-[2]" />
                      </span>
                      <span className="text-[11px] leading-none font-bold tracking-tight">
                        {card.label}
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className="h-[2px] w-full rounded-[1px] opacity-60"
                      style={{ backgroundColor: card.frameColor }}
                    />
                  </button>
                </div>
              )
            })}
          </nav>
        </div>
      )}

      {/* Tucked Bottom-Right Duel Hand Stack Button */}
      {!handOpen && (
        <div
          className={`fixed right-3.5 bottom-[max(0.95rem,env(safe-area-inset-bottom))] z-40 transition-all duration-200 ${
            scrollingDown ? 'scale-95 opacity-65' : 'scale-100 opacity-100'
          }`}
        >
          <button
            id="tour-phase-dock"
            type="button"
            aria-label="Open Duel Hand navigation"
            aria-expanded={handOpen}
            data-no-phase-swipe="true"
            onPointerDown={(e) => {
              pointerDownPosRef.current = { x: e.clientX, y: e.clientY }
              holdModeRef.current = false
              if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current)
              try {
                e.currentTarget.setPointerCapture(e.pointerId)
              } catch {
                // ignore synthetic pointer events
              }
              holdTimerRef.current = window.setTimeout(() => {
                holdModeRef.current = true
                duelSfx.playHover()
                setHandOpen(true)
              }, 160)
            }}
            onPointerMove={(e) => {
              const start = pointerDownPosRef.current
              if (!start) return
              if (!holdModeRef.current && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) {
                if (holdTimerRef.current) {
                  window.clearTimeout(holdTimerRef.current)
                  holdTimerRef.current = null
                }
                holdModeRef.current = true
                duelSfx.playHover()
                setHandOpen(true)
              }
              if (holdModeRef.current) {
                updateHoldTarget(e.clientX, e.clientY)
              }
            }}
            onPointerUp={(e) => {
              if (holdTimerRef.current) {
                window.clearTimeout(holdTimerRef.current)
                holdTimerRef.current = null
              }
              const wasHold = holdModeRef.current
              pointerDownPosRef.current = null
              try {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId)
                }
              } catch {
                // ignore
              }
              if (wasHold) {
                const target = findPhaseAtPoint(e.clientX, e.clientY) ?? lastHoveredRef.current
                if (target) {
                  commitPhase(target)
                } else {
                  setHandOpen(false)
                  setHoveredPhase(null)
                  holdModeRef.current = false
                }
              }
            }}
            onPointerCancel={() => {
              if (holdTimerRef.current) {
                window.clearTimeout(holdTimerRef.current)
                holdTimerRef.current = null
              }
              pointerDownPosRef.current = null
              holdModeRef.current = false
            }}
            onClick={() => {
              if (holdModeRef.current) {
                holdModeRef.current = false
                return
              }
              duelSfx.playHover()
              setHandOpen(true)
            }}
            className="group relative touch-none select-none pr-1.5 pt-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-primary)]"
          >
            {/* Layered stacked mini Yu-Gi-Oh! card backs peeking behind */}
            <span
              aria-hidden="true"
              className="mobile-cardback-mini pointer-events-none absolute right-0 top-0 h-[62px] w-[46px] rotate-[7deg] rounded-[3px] border border-[#d4af37]/60 shadow-md"
            />
            <span
              aria-hidden="true"
              className="mobile-cardback-mini pointer-events-none absolute right-1 top-0.5 h-[62px] w-[46px] rotate-[2deg] rounded-[3px] border border-[#d4af37]/75 shadow-md"
            />

            {/* Top face card showing current phase */}
            <span
              className={`relative flex h-[62px] w-[52px] flex-col items-center justify-between rounded-[3px] border p-1.5 shadow-[0_10px_24px_rgba(0,0,0,0.34)] transition-transform active:scale-95 ${
                isLight
                  ? 'border-[#475569] bg-white text-[#0f172a]'
                  : 'border-[#cbd5e1]/80 bg-[#0d1322] text-slate-100'
              }`}
            >
              <span
                aria-hidden="true"
                className="h-[2.5px] w-full rounded-[1px]"
                style={{ backgroundColor: activeMeta.frameColor }}
              />
              <ActiveIcon className="h-4 w-4 stroke-[2.2]" />
              <span className="text-[10px] leading-none font-bold tracking-tight">
                {activeMeta.label}
              </span>
            </span>
          </button>
        </div>
      )}
    </>
  )
}

export default MobileBottomNav
