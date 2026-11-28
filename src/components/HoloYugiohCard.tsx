import React, { useEffect, useRef, useState } from 'react'
import { RefreshCw, ZoomIn } from 'lucide-react'
import { duelSfx } from '../audio'
import frontCardUrl from '../cards/Michael Hans Magbojos-yugioh-card.jpeg'
import backCardUrl from '../cards/back-image-yugioh.jpg'
import frontCardMobileUrl from '../cards/mobile/michael-hans-ace.webp'
import '../styles/cards.css'

export { frontCardUrl, frontCardMobileUrl, backCardUrl }

interface HoloYugiohCardProps {
  flippable?: boolean
  disableTilt?: boolean
  className?: string
  showBackFirst?: boolean
  onInspect?: () => void
  showFlipButton?: boolean
}

export const HoloYugiohCard: React.FC<HoloYugiohCardProps> = ({
  flippable = true,
  disableTilt = false,
  className = '',
  showBackFirst = false,
  onInspect,
  showFlipButton = false,
}) => {
  const cardRef = useRef<HTMLDivElement>(null)
  const flipTimerRef = useRef<number | null>(null)
  const [interacting, setInteracting] = useState(false)
  const [flipped, setFlipped] = useState(showBackFirst)
  const [flipping, setFlipping] = useState(false)

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current)
    }
  }, [])

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disableTilt || e.pointerType !== 'mouse' || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))

    const rotY = (px - 0.5) * 24
    const rotX = (0.5 - py) * 22
    const bgX = 25 + px * 50
    const bgY = 25 + py * 50

    const el = cardRef.current
    el.style.setProperty('--pointer-x', `${(px * 100).toFixed(1)}%`)
    el.style.setProperty('--pointer-y', `${(py * 100).toFixed(1)}%`)
    el.style.setProperty('--bg-x', `${bgX.toFixed(1)}%`)
    el.style.setProperty('--bg-y', `${bgY.toFixed(1)}%`)
    el.style.setProperty('--rotate-x', `${rotX.toFixed(2)}deg`)
    el.style.setProperty('--rotate-y', `${rotY.toFixed(2)}deg`)
    el.style.setProperty('--holo-opacity', '1')
    if (!interacting) setInteracting(true)
  }

  const handlePointerLeave = () => {
    if (!cardRef.current) return
    const el = cardRef.current
    el.style.setProperty('--rotate-x', '0deg')
    el.style.setProperty('--rotate-y', '0deg')
    el.style.setProperty('--holo-opacity', '0')
    setInteracting(false)
  }

  const triggerFlip = () => {
    if (!flippable) return
    duelSfx.playFlip()
    setFlipping(true)
    if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current)
    flipTimerRef.current = window.setTimeout(() => setFlipping(false), 680)
    setFlipped((prev) => !prev)
  }

  const handleClick = () => {
    if (onInspect) {
      duelSfx.playHover()
      onInspect()
      return
    }
    triggerFlip()
  }

  const interactive = Boolean(onInspect || flippable)

  return (
    <div className={`holo-stage relative ${className}`}>
      <div
        ref={cardRef}
        data-interacting={interacting ? 'true' : 'false'}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        onKeyDown={(e) => {
          if (interactive && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            handleClick()
          }
        }}
        aria-label={
          onInspect
            ? 'Zoom Michael Hans Magbojos Ace Card'
            : flippable
              ? 'Michael Hans Magbojos card, click to flip'
              : 'Michael Hans Magbojos card'
        }
        className={`holo-card relative aspect-[59/86] w-full select-none ${
          interactive
            ? 'cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-silver)]'
            : ''
        }`}
      >
        <div
          className="holo-flipper relative h-full w-full"
          data-flipped={flipped ? 'true' : 'false'}
          data-flipping={flipping ? 'true' : 'false'}
        >
          {/* FRONT: Pure card image with responsive 640w sharpened srcSet */}
          <div className="holo-face absolute inset-0 overflow-hidden rounded-[2px] shadow-[0_22px_50px_-14px_rgba(0,0,0,0.48)]">
            <img
              src={frontCardUrl}
              srcSet={`${frontCardMobileUrl} 640w, ${frontCardUrl} 1388w`}
              sizes="(max-width: 767px) 78vw, 310px"
              alt="Michael Hans Magbojos Yu-Gi-Oh Developer Card"
              className="card-crisp-img h-[103%] w-full object-cover object-top"
              draggable={false}
            />
            <div className="holo-shine absolute inset-0 rounded-[2px]" />
            <div className="holo-glare absolute inset-0 rounded-[2px]" />
          </div>

          {/* BACK: Pure Yu-Gi-Oh card back */}
          <div className="holo-face holo-face-back absolute inset-0 overflow-hidden rounded-[2px] shadow-[0_22px_50px_-14px_rgba(0,0,0,0.48)]">
            <img
              src={backCardUrl}
              alt="Yu-Gi-Oh Card Back"
              className="card-crisp-img h-full w-full object-cover"
              draggable={false}
            />
            <div className="holo-glare absolute inset-0 rounded-[2px]" />
          </div>
        </div>
      </div>

      {onInspect && (
        <div className="mt-2 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              duelSfx.playHover()
              onInspect()
            }}
            aria-label="Zoom Hero Ace Card"
            className="inline-flex items-center gap-1 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] shadow-xs transition hover:border-[var(--border-hover)] hover:text-[var(--text-main)]"
          >
            <ZoomIn className="h-3 w-3" />
            <span>Zoom card</span>
          </button>

          {flippable && showFlipButton && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                triggerFlip()
              }}
              aria-label="Flip Ace card"
              className="inline-flex items-center gap-1 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] shadow-xs transition hover:border-[var(--border-hover)] hover:text-[var(--text-main)]"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Flip</span>
            </button>
          )}
        </div>
      )}
    </div>
  )
}
