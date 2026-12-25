import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, RefreshCw, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react'
import { duelSfx } from '../audio'
import { computeOriginCssPercent, OriginRect } from '../motion/tokens'
import '../styles/lightbox.css'

export interface LightboxImageItem {
  src: string
  alt: string
  label?: string
  flipSrc?: string
}

interface ZoomLightboxProps {
  open: boolean
  items: LightboxImageItem[]
  initialIndex?: number
  originRect?: OriginRect | null
  onClose: () => void
}

const MIN_SCALE = 1
const MAX_SCALE = 4

function clampScale(next: number): number {
  return Math.max(MIN_SCALE, Math.min(MAX_SCALE, Math.round(next * 100) / 100))
}

function getOffsetBounds(scale: number, vw: number, vh: number) {
  if (scale <= 1.01) return { maxX: 0, maxY: 0 }
  return {
    maxX: Math.max(120, ((scale - 1) * Math.min(vw, 900)) / 2 + 80),
    maxY: Math.max(120, ((scale - 1) * Math.min(vh, 720)) / 2 + 80),
  }
}

function clampOffset(x: number, y: number, scale: number, vw: number, vh: number) {
  if (scale <= 1.01) return { x: 0, y: 0 }
  const { maxX, maxY } = getOffsetBounds(scale, vw, vh)
  return {
    x: Math.max(-maxX, Math.min(maxX, x)),
    y: Math.max(-maxY, Math.min(maxY, y)),
  }
}

function applyRubberBand(value: number, limit: number): number {
  if (Math.abs(value) <= limit) return value
  const sign = value < 0 ? -1 : 1
  return sign * (limit + (Math.abs(value) - limit) * 0.28)
}

function rubberBandOffset(x: number, y: number, scale: number, vw: number, vh: number) {
  if (scale <= 1.01) return { x: 0, y: 0 }
  const { maxX, maxY } = getOffsetBounds(scale, vw, vh)
  return {
    x: applyRubberBand(x, maxX),
    y: applyRubberBand(y, maxY),
  }
}

function touchDistance(a: React.Touch, b: React.Touch): number {
  return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
}

export const ZoomLightbox: React.FC<ZoomLightboxProps> = ({
  open,
  items,
  initialIndex = 0,
  originRect = null,
  onClose,
}) => {
  const [index, setIndex] = useState(initialIndex)
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [flipped, setFlipped] = useState(false)
  const [dragging, setDragging] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)
  const dragStartRef = useRef<{ x: number; y: number; origX: number; origY: number } | null>(null)
  const pinchStartRef = useRef<{ dist: number; scale: number } | null>(null)
  const lastTapRef = useRef<{ time: number; x: number; y: number } | null>(null)

  useEffect(() => {
    if (!open) return
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('mh-dismiss-tour'))
    }
    const safeIdx = Math.max(0, Math.min(items.length - 1, initialIndex))
    setIndex(safeIdx)
    setScale(1)
    setOffset({ x: 0, y: 0 })
    setFlipped(false)
    setDragging(false)
  }, [initialIndex, items.length, open])

  useEffect(() => {
    setScale(1)
    setOffset({ x: 0, y: 0 })
    setFlipped(false)
  }, [index])

  const updateScale = useCallback((nextRaw: number) => {
    const next = clampScale(nextRaw)
    setScale(next)
    if (next <= 1.01) {
      setOffset({ x: 0, y: 0 })
    } else if (typeof window !== 'undefined') {
      setOffset((prev) => clampOffset(prev.x, prev.y, next, window.innerWidth, window.innerHeight))
    }
  }, [])

  const stepItem = useCallback(
    (delta: -1 | 1) => {
      if (items.length <= 1) return
      duelSfx.playHover()
      setIndex((prev) => (prev + delta + items.length) % items.length)
    },
    [items.length],
  )

  useEffect(() => {
    if (!open || typeof document === 'undefined') return
    document.body.dataset.lightboxOpen = 'true'
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.requestAnimationFrame(() => containerRef.current?.focus())

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        duelSfx.playHover()
        onClose()
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault()
        updateScale(scale + 0.5)
      } else if (e.key === '-') {
        e.preventDefault()
        updateScale(scale - 0.5)
      } else if (e.key === '0') {
        e.preventDefault()
        updateScale(1)
      } else if (e.key === 'ArrowLeft' && items.length > 1) {
        e.preventDefault()
        stepItem(-1)
      } else if (e.key === 'ArrowRight' && items.length > 1) {
        e.preventDefault()
        stepItem(1)
      }
    }

    window.addEventListener('keydown', onKey, true)
    return () => {
      delete document.body.dataset.lightboxOpen
      window.removeEventListener('keydown', onKey, true)
      if (prevOverflow) document.body.style.overflow = prevOverflow
      else document.body.style.removeProperty('overflow')
    }
  }, [items.length, onClose, open, scale, stepItem, updateScale])

  if (!open || items.length === 0 || typeof document === 'undefined') return null

  const current = items[index] ?? items[0]
  const displaySrc = flipped && current.flipSrc ? current.flipSrc : current.src
  const pct = Math.round(scale * 100)
  const { originX, originY } = computeOriginCssPercent(
    originRect,
    typeof window !== 'undefined' ? window.innerWidth : 1440,
    typeof window !== 'undefined' ? window.innerHeight : 900,
  )

  const handleToggleDoubleZoom = () => {
    duelSfx.playHover()
    if (scale > 1.15) {
      updateScale(1)
    } else {
      updateScale(2.25)
    }
  }

  return createPortal(
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label="Image zoom viewer"
      tabIndex={-1}
      data-no-phase-swipe="true"
      onClick={() => {
        duelSfx.playHover()
        onClose()
      }}
      className="fixed inset-0 z-[95] flex flex-col bg-black/92 text-white backdrop-blur-md focus:outline-none"
    >
      {/* Top Control Toolbar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex shrink-0 items-center justify-between gap-2 border-b border-white/12 bg-black/55 px-3 py-2.5 sm:px-6 sm:py-3"
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-white sm:text-sm">
            {current.label || current.alt}
          </p>
          <p className="font-mono-tech text-[10px] text-slate-300">
            {items.length > 1 ? `${index + 1} / ${items.length}  |  ` : ''}
            Scroll, pinch, or double-tap to zoom
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            disabled={scale <= MIN_SCALE}
            onClick={() => {
              duelSfx.playHover()
              updateScale(scale - 0.5)
            }}
            aria-label="Zoom out"
            className="ui-pressable inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/15 bg-white/10 text-white hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ZoomOut className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => updateScale(1)}
            aria-label="Reset zoom to 100%"
            className="ui-pressable min-w-[54px] h-10 rounded-[2px] border border-white/15 bg-white/10 px-2.5 text-center font-mono-tech text-[11px] font-semibold text-white hover:bg-white/20"
          >
            {pct}%
          </button>

          <button
            type="button"
            disabled={scale >= MAX_SCALE}
            onClick={() => {
              duelSfx.playHover()
              updateScale(scale + 0.5)
            }}
            aria-label="Zoom in"
            className="ui-pressable inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/15 bg-white/10 text-white hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ZoomIn className="h-4 w-4" />
          </button>

          {scale > 1.01 && (
            <button
              type="button"
              onClick={() => {
                duelSfx.playHover()
                updateScale(1)
              }}
              aria-label="Reset zoom"
              className="ui-pressable hidden h-10 items-center gap-1 rounded-[2px] border border-white/15 bg-white/10 px-3 text-xs font-medium text-white hover:bg-white/20 sm:inline-flex"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}

          {current.flipSrc && (
            <button
              type="button"
              onClick={() => {
                duelSfx.playFlip()
                setFlipped((prev) => !prev)
              }}
              aria-label="Flip card"
              className="ui-pressable inline-flex h-10 items-center gap-1.5 rounded-[2px] border border-white/20 bg-white/12 px-3 text-xs font-medium text-white hover:bg-white/22"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{flipped ? 'Front' : 'Flip'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              duelSfx.playHover()
              onClose()
            }}
            aria-label="Close zoom viewer"
            className="ui-pressable ml-1 inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/20 bg-white/14 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Interactive Zoom & Pan Canvas */}
      <div
        onClick={(e) => e.stopPropagation()}
        onWheel={(e) => {
          e.preventDefault()
          const delta = e.deltaY < 0 ? 0.35 : -0.35
          updateScale(scale + delta)
        }}
        onPointerDown={(e) => {
          if (e.pointerType === 'touch') return
          if (scale <= 1.01) return
          dragStartRef.current = {
            x: e.clientX,
            y: e.clientY,
            origX: offset.x,
            origY: offset.y,
          }
          setDragging(true)
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (e.pointerType === 'touch' || !dragStartRef.current) return
          const dx = e.clientX - dragStartRef.current.x
          const dy = e.clientY - dragStartRef.current.y
          setOffset(
            rubberBandOffset(
              dragStartRef.current.origX + dx,
              dragStartRef.current.origY + dy,
              scale,
              window.innerWidth,
              window.innerHeight,
            ),
          )
        }}
        onPointerUp={() => {
          dragStartRef.current = null
          setDragging(false)
          setOffset((prev) => clampOffset(prev.x, prev.y, scale, window.innerWidth, window.innerHeight))
        }}
        onPointerCancel={() => {
          dragStartRef.current = null
          setDragging(false)
          setOffset((prev) => clampOffset(prev.x, prev.y, scale, window.innerWidth, window.innerHeight))
        }}
        onTouchStart={(e) => {
          if (e.touches.length === 2) {
            dragStartRef.current = null
            setDragging(false)
            pinchStartRef.current = {
              dist: touchDistance(e.touches[0], e.touches[1]),
              scale,
            }
          } else if (e.touches.length === 1) {
            const t = e.touches[0]
            const now = Date.now()
            if (
              lastTapRef.current &&
              now - lastTapRef.current.time < 280 &&
              Math.hypot(t.clientX - lastTapRef.current.x, t.clientY - lastTapRef.current.y) < 32
            ) {
              lastTapRef.current = null
              handleToggleDoubleZoom()
              return
            }
            lastTapRef.current = { time: now, x: t.clientX, y: t.clientY }
            if (scale > 1.01) {
              dragStartRef.current = {
                x: t.clientX,
                y: t.clientY,
                origX: offset.x,
                origY: offset.y,
              }
              setDragging(true)
            }
          }
        }}
        onTouchMove={(e) => {
          if (e.touches.length === 2 && pinchStartRef.current) {
            const nextDist = touchDistance(e.touches[0], e.touches[1])
            const ratio = nextDist / Math.max(1, pinchStartRef.current.dist)
            updateScale(pinchStartRef.current.scale * ratio)
          } else if (e.touches.length === 1 && dragStartRef.current && scale > 1.01) {
            const t = e.touches[0]
            const dx = t.clientX - dragStartRef.current.x
            const dy = t.clientY - dragStartRef.current.y
            setOffset(
              rubberBandOffset(
                dragStartRef.current.origX + dx,
                dragStartRef.current.origY + dy,
                scale,
                window.innerWidth,
                window.innerHeight,
              ),
            )
          }
        }}
        onTouchEnd={() => {
          pinchStartRef.current = null
          dragStartRef.current = null
          setDragging(false)
          setOffset((prev) => clampOffset(prev.x, prev.y, scale, window.innerWidth, window.innerHeight))
        }}
        style={{ '--origin-x': originX, '--origin-y': originY } as React.CSSProperties}
        className={`zoom-lightbox-stage zoom-lightbox-enter relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-3 sm:p-8 ${
          scale > 1.01 ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
        }`}
      >
        <img
          src={displaySrc}
          alt={current.alt}
          onDoubleClick={handleToggleDoubleZoom}
          onClick={(e) => {
            e.stopPropagation()
            if (scale <= 1.01) handleToggleDoubleZoom()
          }}
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
            transition: dragging ? 'none' : 'transform var(--motion-duration-ui) var(--motion-ease-spring)',
          }}
          className="card-crisp-img max-h-[82dvh] max-w-[94vw] rounded-[2px] object-contain shadow-[0_24px_70px_rgba(0,0,0,0.7)] select-none sm:max-h-[84dvh] sm:max-w-[88vw]"
          draggable={false}
        />

        {items.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                stepItem(-1)
              }}
              aria-label="Previous zoomed image"
              className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/65 text-white backdrop-blur-sm transition hover:border-white/60 hover:bg-black/85"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                stepItem(1)
              }}
              aria-label="Next zoomed image"
              className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/65 text-white backdrop-blur-sm transition hover:border-white/60 hover:bg-black/85"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>
    </div>,
    document.body,
  )
}

export default ZoomLightbox
