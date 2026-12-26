import React, { useLayoutEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { MousePointer2 } from 'lucide-react'
import { duelSfx } from '../../audio'

interface TourPromptModalProps {
  open: boolean
  onAccept: () => void
  onDecline: () => void
}

interface DockRect {
  left: number
  top: number
  width: number
  height: number
  vw: number
  vh: number
}

export const TourPromptModal: React.FC<TourPromptModalProps> = ({
  open,
  onAccept,
  onDecline,
}) => {
  const [dockRect, setDockRect] = useState<DockRect | null>(null)

  useLayoutEffect(() => {
    if (!open || typeof window === 'undefined') {
      setDockRect(null)
      return
    }

    const measure = () => {
      const el = document.getElementById('tour-phase-dock')
      if (!el) {
        setDockRect(null)
        return
      }
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) {
        setDockRect(null)
        return
      }
      setDockRect({
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
        vw: window.innerWidth,
        vh: window.innerHeight,
      })
    }

    measure()
    const raf = window.requestAnimationFrame(measure)
    const retry = window.setTimeout(measure, 120)
    const retry2 = window.setTimeout(measure, 320)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, { passive: true })

    return () => {
      window.cancelAnimationFrame(raf)
      window.clearTimeout(retry)
      window.clearTimeout(retry2)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure)
    }
  }, [open])

  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onDecline()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onDecline, open])

  if (!open || typeof document === 'undefined') return null

  const isMobileDock = Boolean(dockRect && dockRect.vw < 768)
  const pad = 6
  const holeX = dockRect ? Math.max(2, dockRect.left - pad) : 0
  const holeY = dockRect ? Math.max(2, dockRect.top - pad) : 0
  const holeW = dockRect ? Math.min(dockRect.vw - holeX - 2, dockRect.width + pad * 2) : 0
  const holeH = dockRect ? Math.min(dockRect.vh - holeY - 2, dockRect.height + pad * 2) : 0

  const backdropClipPath = dockRect
    ? `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${holeX}px ${holeY}px, ${holeX + holeW}px ${holeY}px, ${holeX + holeW}px ${holeY + holeH}px, ${holeX}px ${holeY + holeH}px, ${holeX}px ${holeY}px)`
    : undefined

  const dockCenterX = dockRect ? dockRect.left + dockRect.width / 2 : 0
  const badgeStyle: React.CSSProperties = dockRect
    ? isMobileDock
      ? {
          right: Math.max(12, dockRect.vw - dockRect.left - dockRect.width),
          bottom: Math.max(12, dockRect.vh - holeY + 62),
        }
      : {
          left: Math.max(16, Math.min(dockRect.vw - 260, dockCenterX - 122)),
          bottom: Math.max(12, dockRect.vh - holeY + 64),
        }
    : {}

  const arrowStyle: React.CSSProperties = dockRect
    ? {
        left: Math.max(24, Math.min(dockRect.vw - 60, dockCenterX - 26)),
        top: Math.max(16, holeY - 60),
      }
    : {}

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tour-prompt-title"
      className="ygo-backdrop-in fixed inset-0 z-[85] flex items-center justify-center p-4 pb-44 sm:pb-48"
      onClick={onDecline}
    >
      {/* Real frosted blurred backdrop with unblurred spotlight cutout around #tour-phase-dock */}
      <div
        aria-hidden="true"
        style={backdropClipPath ? { clipPath: backdropClipPath, WebkitClipPath: backdropClipPath } : undefined}
        className="pointer-events-none fixed inset-0 bg-[var(--color-surface-canvas)]/76 backdrop-blur-[8px]"
      />

      {dockRect && (
        <>
          {/* Sharp high-contrast spotlight ring around the Navigation Bar */}
          <div
            aria-hidden="true"
            style={{
              left: holeX,
              top: holeY,
              width: holeW,
              height: holeH,
            }}
            className="pointer-events-none fixed rounded-[3px] border-2 border-[var(--color-text-primary)] shadow-[0_0_24px_rgba(15,23,42,0.22)]"
          />

          {/* Big bold rectangular box labeling the Navigation Bar */}
          <div
            aria-hidden="true"
            style={badgeStyle}
            className="pointer-events-none fixed z-10 rounded-none border-2 border-[var(--color-text-primary)] bg-[var(--color-surface-elevated)] px-7 py-3 text-center shadow-xl"
          >
            <p className="whitespace-nowrap text-base font-extrabold tracking-tight text-[var(--color-text-primary)] sm:text-xl">
              Navigation Bar
            </p>
          </div>

          {/* Big high-contrast animated arrow pointing straight down to the Navigation Bar */}
          <div
            aria-hidden="true"
            style={arrowStyle}
            className="ygo-pointer-bob pointer-events-none fixed z-10 text-[var(--color-text-primary)] drop-shadow-[0_4px_10px_rgba(0,0,0,0.2)]"
          >
            <svg width="52" height="54" viewBox="0 0 48 50" fill="none">
              <path
                d="M24 3V37M24 37L10 23M24 37L38 23"
                stroke="currentColor"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </>
      )}

      {/* Bryl-style sharp-corner centered prompt card */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="ygo-modal-summon relative z-20 flex w-full max-w-[360px] flex-col items-center rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] px-7 py-8 text-center shadow-[0_24px_64px_rgba(15,23,42,0.18)]"
      >
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] text-[var(--color-text-primary)]">
          <MousePointer2 className="h-5 w-5" />
        </div>

        <h2
          id="tour-prompt-title"
          className="font-editorial text-[1.75rem] leading-tight text-[var(--color-text-primary)]"
        >
          Want a quick tour?
        </h2>

        <p className="mt-2 text-sm text-[var(--color-text-secondary)] sm:text-[15px]">
          My cursor will show you around the site.
        </p>

        <button
          type="button"
          autoFocus
          onClick={() => {
            duelSfx.playFlip()
            onAccept()
          }}
          className="ui-pressable mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-[2px] bg-[var(--color-action-primary-bg)] px-5 py-2.5 font-mono-tech text-xs font-semibold tracking-wide text-[var(--color-action-primary-fg)] hover:opacity-90 sm:text-[13px]"
        >
          yes, show me
        </button>

        <button
          type="button"
          onClick={() => {
            duelSfx.playHover()
            onDecline()
          }}
          className="ui-pressable mt-2.5 inline-flex min-h-[40px] items-center justify-center rounded-[2px] px-4 py-1.5 font-mono-tech text-xs font-medium text-[var(--color-text-muted)] transition hover:text-[var(--color-text-primary)] sm:text-[12.5px]"
        >
          no thanks
        </button>
      </div>
    </div>,
    document.body,
  )
}

export default TourPromptModal
