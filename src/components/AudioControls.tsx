import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, Minus, Music, Plus, Volume2, VolumeX, X } from 'lucide-react'
import { BGM_TRACKS, BgmMode, BgmTrackId } from '../audio'
import { useIsMobileViewport } from '../hooks/useIsMobileViewport'

interface AudioControlsProps {
  bgmMuted: boolean
  bgmVolume: number
  bgmMode: BgmMode
  activeTrackId: BgmTrackId
  sfxEnabled: boolean
  onToggleBgmMute: () => void
  onChangeBgmVolume: (vol: number) => void
  onChangeBgmMode: (mode: BgmMode) => void
  onSelectTrack: (trackId: BgmTrackId) => void
  onToggleSfx: () => void
  compact?: boolean
}

export function AudioControls({
  bgmMuted,
  bgmVolume,
  bgmMode,
  activeTrackId,
  sfxEnabled,
  onToggleBgmMute,
  onChangeBgmVolume,
  onChangeBgmMode,
  onSelectTrack,
  onToggleSfx,
  compact = false,
}: AudioControlsProps) {
  const [open, setOpen] = useState(false)
  const isMobile = useIsMobileViewport()
  const containerRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (containerRef.current?.contains(target) || sheetRef.current?.contains(target)) {
        return
      }
      setOpen(false)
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

  const effectiveBgmPct = bgmMuted ? 0 : Math.round(bgmVolume * 100)
  const isAllMuted = bgmMuted && !sfxEnabled
  const activeTrack = BGM_TRACKS.find((t) => t.id === activeTrackId) ?? BGM_TRACKS[0]

  const mixerContent = (
    <>
      {/* Active BGM Volume & Mute */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text-primary)]">
              <Music className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent-primary)]" />
              <span className="truncate">{activeTrack.label}</span>
            </div>
            <p className="truncate pl-5 font-mono-tech text-[10px] text-[var(--color-text-muted)]">
              {bgmMode === 'auto-phase' ? 'Auto by Phase' : 'Manual Pick'}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleBgmMute}
            aria-label="Toggle BGM mute"
            className={`shrink-0 rounded-[2px] border px-2.5 py-1 font-mono-tech text-[10px] font-medium transition sm:px-2 sm:py-0.5 ${
              bgmMuted
                ? 'border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]'
                : 'border-[var(--color-accent-primary)] bg-[var(--color-surface-muted)] text-[var(--color-text-primary)]'
            }`}
          >
            {bgmMuted ? 'Muted' : 'Playing'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeBgmVolume(Math.max(0, +(bgmVolume - 0.1).toFixed(2)))}
            aria-label="Decrease BGM volume"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] transition hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)] sm:h-7 sm:w-7"
          >
            <Minus className="h-3.5 w-3.5 sm:h-3 sm:w-3" />
          </button>

          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={effectiveBgmPct}
            onChange={(e) => onChangeBgmVolume(Number(e.target.value) / 100)}
            aria-label="BGM volume"
            className="h-2 flex-1 cursor-pointer accent-[var(--color-accent-primary)] sm:h-1.5"
          />

          <button
            type="button"
            onClick={() => onChangeBgmVolume(Math.min(1, +(bgmVolume + 0.1).toFixed(2)))}
            aria-label="Increase BGM volume"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] transition hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)] sm:h-7 sm:w-7"
          >
            <Plus className="h-3.5 w-3.5 sm:h-3 sm:w-3" />
          </button>

          <span className="w-9 text-right font-mono-tech text-[11px] text-[var(--color-text-secondary)]">
            {effectiveBgmPct}%
          </span>
        </div>
      </div>

      {/* OST Mode & Track Selector */}
      <div className="mt-3.5 space-y-2 border-t border-[var(--color-border-subtle)] pt-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono-tech text-[10px] font-semibold tracking-wider text-[var(--color-text-muted)] uppercase">
            OST Selection
          </span>
          <div className="inline-flex rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] p-0.5 text-[10px]">
            <button
              type="button"
              onClick={() => onChangeBgmMode('auto-phase')}
              className={`rounded-[1px] px-2.5 py-1 font-medium transition sm:px-2 sm:py-0.5 ${
                bgmMode === 'auto-phase'
                  ? 'bg-[var(--color-action-primary-bg)] text-[var(--color-action-primary-fg)]'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              Auto Phase
            </button>
            <button
              type="button"
              onClick={() => onChangeBgmMode('manual')}
              className={`rounded-[1px] px-2.5 py-1 font-medium transition sm:px-2 sm:py-0.5 ${
                bgmMode === 'manual'
                  ? 'bg-[var(--color-action-primary-bg)] text-[var(--color-action-primary-fg)]'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              Pick Track
            </button>
          </div>
        </div>

        <div className="space-y-1">
          {BGM_TRACKS.map((track) => {
            const isSelected = track.id === activeTrackId
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onSelectTrack(track.id)}
                className={`flex min-h-[42px] w-full items-center justify-between gap-2 rounded-[2px] border px-2.5 py-1.5 text-left transition sm:min-h-0 ${
                  isSelected
                    ? 'border-[var(--color-accent-primary)] bg-[var(--color-surface-muted)] text-[var(--color-text-primary)]'
                    : 'border-transparent bg-transparent text-[var(--color-text-secondary)] hover:border-[var(--color-border-subtle)] hover:bg-[var(--color-surface-muted)]/50 hover:text-[var(--color-text-primary)]'
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium">{track.label}</p>
                  <p className="truncate font-mono-tech text-[10px] text-[var(--color-text-muted)]">
                    {track.subtitle}
                  </p>
                </div>
                {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent-primary)]" />}
              </button>
            )
          })}
        </div>
      </div>

      {/* Independent Sound Effects Toggle (Default ON) */}
      <div className="mt-3.5 flex items-center justify-between border-t border-[var(--color-border-subtle)] pt-3">
        <div>
          <p className="text-xs font-semibold text-[var(--color-text-primary)]">Card Sound Effects</p>
          <p className="text-[10px] text-[var(--color-text-muted)]">Draw &amp; reveal SFX (Default On)</p>
        </div>
        <button
          type="button"
          onClick={onToggleSfx}
          aria-label="Toggle sound effects"
          className={`min-h-[36px] rounded-[2px] border px-3 py-1 font-mono-tech text-[11px] font-semibold transition sm:min-h-0 sm:px-2.5 ${
            sfxEnabled
              ? 'border-[var(--color-text-primary)] bg-[var(--color-action-primary-bg)] text-[var(--color-action-primary-fg)]'
              : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]'
          }`}
        >
          {sfxEnabled ? 'On' : 'Off'}
        </button>
      </div>
    </>
  )

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Audio & BGM controls"
        aria-expanded={open}
        title="OST Selector, BGM Volume & Sound Effects"
        className={`inline-flex items-center justify-center rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] text-[var(--color-text-secondary)] transition hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)] ${
          compact ? 'h-11 w-11 sm:h-8 sm:w-8' : 'h-11 w-11 shadow-sm sm:h-9 sm:w-9'
        }`}
      >
        {isAllMuted ? (
          <VolumeX className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
        ) : (
          <Volume2
            className={`h-4 w-4 sm:h-3.5 sm:w-3.5 ${
              !bgmMuted && bgmVolume > 0 ? 'text-[var(--color-accent-primary)]' : ''
            }`}
          />
        )}
      </button>

      {open && isMobile && typeof document !== 'undefined' &&
        createPortal(
          <div
            className="ygo-backdrop-in fixed inset-0 z-[70] flex items-end bg-black/52 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          >
            <div
              ref={sheetRef}
              role="dialog"
              aria-label="Audio mixer"
              onClick={(e) => e.stopPropagation()}
              className="ygo-modal-summon max-h-[82dvh] w-full overflow-y-auto rounded-t-[14px] border-t border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] px-4 pt-2.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl"
            >
              <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-[var(--color-border-hover)]" aria-hidden="true" />
              <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-2.5">
                <span className="font-mono-tech text-[11px] font-bold tracking-[0.16em] text-[var(--color-text-primary)] uppercase">
                  Audio &amp; OST
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close audio mixer"
                  className="ui-pressable inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {mixerContent}
            </div>
          </div>,
          document.body,
        )}

      {open && !isMobile && (
        <div
          role="dialog"
          aria-label="Audio mixer"
          className="ygo-modal-summon absolute right-0 top-full z-50 mt-2 max-h-[76dvh] w-72 overflow-y-auto rounded-[3px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] p-4 shadow-xl"
        >
          {mixerContent}
        </div>
      )}
    </div>
  )
}
