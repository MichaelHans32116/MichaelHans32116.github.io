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

    let raf = 0
    const timers: number[] = []

    const measure = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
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
      // Reject stale off-bottom or unmounted positions
      if (r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) {
        setDockRect(null)
        return
      }
      setDockRect({
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
        vw,
        vh,
      })
    }

    const scheduleMeasure = () => {
      window.cancelAnimationFrame(raf)
      raf = window.requestAnimationFrame(measure)
    }

    const scheduleBurst = () => {
      scheduleMeasure()
      timers.push(window.setTimeout(measure, 60))
      timers.push(window.setTimeout(measure, 200))
    }

    measure()
    scheduleBurst()

    const mq = window.matchMedia('(max-width: 767px)')
    const vv = window.visualViewport

    const mutationObserver =
      typeof MutationObserver !== 'undefined' ? new MutationObserver(scheduleMeasure) : null
    mutationObserver?.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['id', 'class', 'style'],
    })

    window.addEventListener('resize', scheduleBurst)
    window.addEventListener('scroll', scheduleMeasure, { passive: true })
    mq.addEventListener('change', scheduleBurst)
    vv?.addEventListener('resize', scheduleBurst)
    vv?.addEventListener('scroll', scheduleMeasure)

    return () => {
      window.cancelAnimationFrame(raf)
      for (const id of timers) window.clearTimeout(id)
      mutationObserver?.disconnect()
      window.removeEventListener('resize', scheduleBurst)
      window.removeEventListener('scroll', scheduleMeasure)
      mq.removeEventListener('change', scheduleBurst)
      vv?.removeEventListener('resize', scheduleBurst)
      vv?.removeEventListener('scroll', scheduleMeasure)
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

  // Guarantee the modal fits comfortably above the callout + arrow without top clipping on zoom
  const availableAboveCallout = dockRect ? Math.max(0, holeY - 108) : 9999
  const showCallout = Boolean(dockRect && availableAboveCallout >= 290)

  const dockCenterX = dockRect ? dockRect.left + dockRect.width / 2 : 0

  const badgeStyle: React.CSSProperties = dockRect
    ? isMobileDock
      ? {
          minWidth: 168,
          right: Math.max(12, dockRect.vw - (dockRect.left + dockRect.width)),
          bottom: Math.max(12, dockRect.vh - holeY + 46),
        }
      : {
          left: Math.max(12, Math.min(dockRect.vw - dockRect.width - 12, dockRect.left)),
          width: Math.min(dockRect.vw - 24, Math.max(180, dockRect.width)),
          bottom: Math.max(12, dockRect.vh - holeY + 50),
        }
    : {}

  const arrowStyle: React.CSSProperties = dockRect
    ? {
        left: Math.max(16, Math.min(dockRect.vw - 54, dockCenterX - 19)),
        top: Math.max(8, holeY - 46),
      }
    : {}

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tour-prompt-title"
      className="ygo-backdrop-in fixed inset-0 z-[85]"
      onClick={onDecline}
    >
      {/* Deeper frosted blurred backdrop with unblurred spotlight cutout around #tour-phase-dock */}
      <div
        aria-hidden="true"
        style={
          backdropClipPath
            ? { clipPath: backdropClipPath, WebkitClipPath: backdropClipPath }
            : undefined
        }
        className="pointer-events-none fixed inset-0 bg-[var(--color-surface-canvas)]/68 backdrop-blur-[12px]"
      />

      {dockRect && (
        <div
          aria-hidden="true"
          style={{
            left: holeX,
            top: holeY,
            width: holeW,
            height: holeH,
          }}
          className="pointer-events-none fixed rounded-[3px] border border-[var(--color-text-primary)]/80 shadow-[0_0_20px_rgba(15,23,42,0.16)]"
        />
      )}

      {showCallout && dockRect && (
        <>
          {/* Matching-width, refined non-bold Navigation Bar rectangle */}
          <div
            aria-hidden="true"
            style={badgeStyle}
            className="pointer-events-none fixed z-10 rounded-[2px] border border-[var(--color-border-hover)] bg-[var(--color-surface-elevated)] px-4 py-2.5 text-center shadow-md"
          >
            <p className="whitespace-nowrap text-sm font-medium tracking-wide text-[var(--color-text-primary)] sm:text-[15px]">
              Navigation Bar
            </p>
          </div>

          {/* Sleek downward arrow pointing directly to #tour-phase-dock */}
          <div
            aria-hidden="true"
            style={arrowStyle}
            className="ygo-pointer-bob pointer-events-none fixed z-10 text-[var(--color-text-primary)]"
          >
            <svg width="38" height="42" viewBox="0 0 38 42" fill="none">
              <path
                d="M19 3V33M19 33L8 22M19 33L30 22"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </>
      )}

      {/* Upper flex region guarantees zero top clipping when zoomed or on short viewports */}
      <div
        style={showCallout ? { height: availableAboveCallout } : undefined}
        className={`pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-center p-4 ${
          showCallout ? '' : 'bottom-0'
        }`}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="ygo-modal-summon pointer-events-auto flex max-h-[calc(100dvh-24px)] w-full max-w-[360px] flex-col items-center overflow-y-auto rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] px-7 py-7 text-center shadow-[0_24px_64px_rgba(15,23,42,0.18)]"
        >
          <div className="mb-3.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] text-[var(--color-text-primary)]">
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
            className="ui-pressable mt-6 inline-flex min-h-[44px] w-full shrink-0 items-center justify-center rounded-[2px] bg-[var(--color-action-primary-bg)] px-5 py-2.5 font-mono-tech text-xs font-semibold tracking-wide text-[var(--color-action-primary-fg)] hover:opacity-90 sm:text-[13px]"
          >
            yes, show me
          </button>

          <button
            type="button"
            onClick={() => {
              duelSfx.playHover()
              onDecline()
            }}
            className="ui-pressable mt-2.5 inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-[2px] px-4 py-1.5 font-mono-tech text-xs font-medium text-[var(--color-text-muted)] transition hover:text-[var(--color-text-primary)] sm:text-[12.5px]"
          >
            no thanks
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default TourPromptModal
