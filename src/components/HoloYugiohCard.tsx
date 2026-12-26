import React, { useEffect, useRef, useState } from 'react'
import { RefreshCw, ZoomIn } from 'lucide-react'
import { duelSfx } from '../audio'
import frontCardUrl from '../cards/Michael Hans Magbojos-yugioh-card.jpeg'
import backCardUrl from '../cards/back-image-yugioh.jpg'
import frontCardMobileUrl from '../cards/mobile/michael-hans-ace.webp'
import { useCardHoloTilt } from '../hooks/useCardHoloTilt'
import '../styles/cards.css'

export { frontCardUrl, frontCardMobileUrl, backCardUrl }

interface HoloYugiohCardProps {
  flippable?: boolean
  disableTilt?: boolean
  className?: string
  showBackFirst?: boolean
  onInspect?: (originEl: HTMLElement | null) => void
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
  const flipTimerRef = useRef<number | null>(null)
  const [flipped, setFlipped] = useState(showBackFirst)
  const [flipping, setFlipping] = useState(false)

  const { cardRef, interacting, tiltHandlers, consumeDragSuppression } = useCardHoloTilt({
    disableTilt,
    maxRotX: 22,
    maxRotY: 24,
  })

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current)
    }
  }, [])

  const triggerFlip = () => {
    if (!flippable) return
    duelSfx.playFlip()
    setFlipping(true)
    if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current)
    flipTimerRef.current = window.setTimeout(() => setFlipping(false), 680)
    setFlipped((prev) => !prev)
  }

  const handleClick = () => {
    if (consumeDragSuppression()) return
    if (onInspect) {
      duelSfx.playHover()
      onInspect(cardRef.current)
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
        data-no-phase-swipe={!disableTilt ? 'true' : undefined}
        {...tiltHandlers}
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
          !disableTilt ? 'touch-pan-y ' : ''
        }${
          interactive
            ? 'cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-primary)]'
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
              fetchPriority="high"
              decoding="async"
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
              loading="lazy"
              decoding="async"
              className="card-crisp-img h-full w-full object-cover"
              draggable={false}
            />
            <div className="holo-glare absolute inset-0 rounded-[2px]" />
          </div>
        </div>
      </div>

      {onInspect && (
        <div className="mt-2.5 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              duelSfx.playHover()
              onInspect(cardRef.current)
            }}
            aria-label="Zoom Hero Ace Card"
            className="ui-pressable inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] px-3 py-1.5 text-[11px] font-medium text-[var(--color-text-secondary)] shadow-xs hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)]"
          >
            <ZoomIn className="h-3.5 w-3.5" />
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
              className="ui-pressable inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] px-3 py-1.5 text-[11px] font-medium text-[var(--color-text-secondary)] shadow-xs hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Flip</span>
            </button>
          )}
        </div>
      )}
    </div>
  )
}
