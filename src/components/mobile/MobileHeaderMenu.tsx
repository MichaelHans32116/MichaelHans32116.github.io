import { useEffect, useRef, useState } from 'react'
import { Compass, MoreHorizontal, RotateCcw } from 'lucide-react'
import { duelSfx } from '../../audio'

interface MobileHeaderMenuProps {
  onStartTour: () => void
  onReplayDraw: () => void
}

export function MobileHeaderMenu({ onStartTour, onReplayDraw }: MobileHeaderMenuProps) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => {
          duelSfx.playHover()
          setOpen((prev) => !prev)
        }}
        aria-label="More options"
        aria-expanded={open}
        title="More options"
        className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] text-[var(--color-text-secondary)] transition hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)]"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Mobile quick actions"
          className="ygo-modal-summon absolute right-0 top-full z-50 mt-2 w-48 rounded-[3px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] p-1.5 shadow-xl"
        >
          <button
            type="button"
            role="menuitem"
            aria-label="Start guided page tour"
            onClick={() => {
              setOpen(false)
              onStartTour()
            }}
            className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[2px] px-3 py-2.5 text-left text-[13px] font-medium text-[var(--color-text-primary)] transition hover:bg-[var(--color-surface-muted)]"
          >
            <Compass className="h-4 w-4 shrink-0 text-[var(--color-accent-primary)]" />
            <span>Guided Tour</span>
          </button>

          <button
            type="button"
            role="menuitem"
            aria-label="Return to Draw Phase"
            onClick={() => {
              setOpen(false)
              duelSfx.playHover()
              onReplayDraw()
            }}
            className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[2px] px-3 py-2.5 text-left text-[13px] font-medium text-[var(--color-text-primary)] transition hover:bg-[var(--color-surface-muted)]"
          >
            <RotateCcw className="h-4 w-4 shrink-0 text-[var(--color-accent-primary)]" />
            <span>Replay Draw Phase</span>
          </button>
        </div>
      )}
    </div>
  )
}

export default MobileHeaderMenu
