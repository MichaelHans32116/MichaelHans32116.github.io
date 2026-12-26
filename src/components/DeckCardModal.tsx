import React, { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { Download, ExternalLink, Github, Lock, Smartphone, X, ZoomIn } from 'lucide-react'
import { duelSfx } from '../audio'
import { DeckCardItem } from '../data'
import { useIsMobileViewport } from '../hooks/useIsMobileViewport'
import { useModalDialog } from '../hooks/useModalDialog'
import {
  captureOriginRect,
  MOTION_DURATION_SEC,
  MOTION_EASE,
  OriginRect,
  prefersReducedMotion,
} from '../motion/tokens'
import { DeckCard, getDeckCardImageUrl } from './DeckCard'
import { CarouselSlide, MediaCarousel } from './MediaCarousel'
import { ZoomLightbox } from './ZoomLightbox'

interface DeckCardModalProps {
  item: DeckCardItem | null
  originRect?: OriginRect | null
  onClose: () => void
}

export const DeckCardModal: React.FC<DeckCardModalProps> = ({ item, originRect = null, onClose }) => {
  const isMobile = useIsMobileViewport()
  const [videoFailed, setVideoFailed] = useState(false)
  const [mediaIdx, setMediaIdx] = useState(0)
  const [cardZoomOrigin, setCardZoomOrigin] = useState<OriginRect | null>(null)
  const [cardZoomOpen, setCardZoomOpen] = useState(false)

  useEffect(() => {
    setVideoFailed(false)
    setMediaIdx(0)
    setCardZoomOpen(false)
    setCardZoomOrigin(null)
  }, [item?.id])

  const cardFullUrl = item ? getDeckCardImageUrl(item.id) : undefined

  const mediaList: CarouselSlide[] = useMemo(() => {
    if (!item) return []
    const entries: CarouselSlide[] = []
    if (item.previewImages && item.previewImages.length > 0) {
      for (const img of item.previewImages) {
        entries.push({ kind: 'image', src: img.src, label: img.label })
      }
    } else if (item.supportingImage) {
      entries.push({
        kind: 'image',
        src: item.supportingImage,
        label: item.supportingCaption || item.title,
      })
    }
    if (item.videoSrc && !videoFailed) {
      entries.push({ kind: 'video', src: item.videoSrc, label: 'Demo Video' })
    }
    return entries
  }, [item, videoFailed])

  const stepSlide = useCallback(
    (delta: -1 | 1) => {
      if (mediaList.length <= 1) return
      setMediaIdx((prev) => (prev + delta + mediaList.length) % mediaList.length)
    },
    [mediaList.length],
  )

  const { modalRef } = useModalDialog({
    open: Boolean(item),
    onClose,
    onStepSlide: mediaList.length > 1 ? stepSlide : undefined,
  })

  useLayoutEffect(() => {
    if (!item || !modalRef.current || prefersReducedMotion()) return
    const dialogEl = modalRef.current
    gsap.killTweensOf(dialogEl)
    if (isMobile) {
      gsap.fromTo(
        dialogEl,
        { y: 44, opacity: 0.6 },
        {
          y: 0,
          opacity: 1,
          duration: MOTION_DURATION_SEC.ui,
          ease: MOTION_EASE.gsapOut,
          clearProps: 'transform,opacity',
        },
      )
      return
    }
    if (originRect) {
      const targetRect = dialogEl.getBoundingClientRect()
      if (targetRect.width > 0 && targetRect.height > 0) {
        const dx = originRect.centerX - (targetRect.left + targetRect.width / 2)
        const dy = originRect.centerY - (targetRect.top + targetRect.height / 2)
        gsap.fromTo(
          dialogEl,
          { x: dx, y: dy, scale: 0.42, opacity: 0.35 },
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            duration: MOTION_DURATION_SEC.ui,
            ease: MOTION_EASE.gsapOut,
            clearProps: 'transform,opacity',
          },
        )
        return
      }
    }
    gsap.fromTo(
      dialogEl,
      { y: 16, scale: 0.96, opacity: 0 },
      {
        y: 0,
        scale: 1,
        opacity: 1,
        duration: MOTION_DURATION_SEC.ui,
        ease: MOTION_EASE.gsapOut,
        clearProps: 'transform,opacity',
      },
    )
  }, [isMobile, item?.id, modalRef, originRect])

  if (!item || typeof document === 'undefined') return null

  return createPortal(
    <div
      className="ygo-backdrop-in fixed inset-0 z-[80] flex items-end justify-center bg-black/68 p-0 backdrop-blur-sm md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deck-modal-title"
      onClick={() => {
        duelSfx.playHover()
        onClose()
      }}
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className="relative flex max-h-[90dvh] w-full flex-col overflow-y-auto overscroll-contain rounded-t-[14px] rounded-b-none border border-x-0 border-b-0 border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] pb-[env(safe-area-inset-bottom)] shadow-2xl focus:outline-none md:grid md:h-[min(78dvh,680px)] md:max-h-none md:w-[min(1160px,94vw)] md:grid-cols-[330px_1fr] md:grid-rows-[minmax(0,1fr)] md:overflow-hidden md:rounded-[3px] md:border md:pb-0 lg:grid-cols-[360px_1fr]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-20 shrink-0 border-b border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)]/96 px-4 pt-2 pb-3 backdrop-blur-md md:hidden">
          <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-[var(--color-border-hover)]" aria-hidden="true" />
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={!cardFullUrl}
              onClick={(e) => {
                if (!cardFullUrl) return
                duelSfx.playHover()
                setCardZoomOrigin(captureOriginRect(e.currentTarget))
                setCardZoomOpen(true)
              }}
              aria-label={cardFullUrl ? `Zoom ${item.title} card` : item.title}
              className={`relative w-[50px] shrink-0 overflow-hidden rounded-[3px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] ${
                cardFullUrl ? 'ui-pressable cursor-zoom-in' : ''
              }`}
            >
              {cardFullUrl ? (
                <img
                  src={cardFullUrl}
                  alt={item.title}
                  className="aspect-[59/86] w-full object-cover object-top"
                />
              ) : (
                <DeckCard item={item} disableTilt />
              )}
              {cardFullUrl && (
                <span className="pointer-events-none absolute right-0.5 bottom-0.5 inline-flex h-4 w-4 items-center justify-center rounded-[2px] bg-black/70 text-white">
                  <ZoomIn className="h-2.5 w-2.5" />
                </span>
              )}
            </button>

            <div className="min-w-0 flex-1 space-y-0.5">
              <h2
                id={isMobile ? 'deck-modal-title' : undefined}
                className="font-editorial text-lg leading-tight text-[var(--color-text-primary)]"
              >
                {item.title}
              </h2>
              <p className="truncate text-[11.5px] text-[var(--color-text-muted)]">
                {item.roleOrIssuer}, {item.period}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                duelSfx.playHover()
                onClose()
              }}
              className="ui-pressable inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)]"
              aria-label="Close card details"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <aside className="hidden shrink-0 flex-col items-center justify-center border-r border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)]/45 p-7 md:flex md:min-h-0 md:overflow-y-auto">
          <div className="w-full">
            <DeckCard
              item={item}
              disableTilt
              onClick={
                cardFullUrl
                  ? (originEl) => {
                      setCardZoomOrigin(captureOriginRect(originEl))
                      setCardZoomOpen(true)
                    }
                  : undefined
              }
            />
          </div>
          {cardFullUrl && (
            <button
              type="button"
              onClick={(e) => {
                duelSfx.playHover()
                setCardZoomOrigin(captureOriginRect(e.currentTarget))
                setCardZoomOpen(true)
              }}
              aria-label={`Zoom ${item.title} card`}
              className="ui-pressable mt-2.5 inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] px-3 py-1.5 text-[11px] font-medium text-[var(--color-text-secondary)] shadow-xs hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)]"
            >
              <ZoomIn className="h-3.5 w-3.5" />
              <span>Tap card to zoom</span>
            </button>
          )}
        </aside>

        <div className="min-h-0 flex-1 p-4 sm:p-7 lg:p-10 md:overflow-y-auto md:overscroll-contain">
          <div className="hidden items-start justify-between gap-4 border-b border-[var(--color-border-subtle)] pb-5 md:flex">
            <div className="min-w-0 flex-1 space-y-1">
              <h2
                id={!isMobile ? 'deck-modal-title' : undefined}
                className="font-editorial text-3xl leading-snug text-[var(--color-text-primary)]"
              >
                {item.title}
              </h2>
              <p className="text-sm text-[var(--color-text-muted)]">
                {item.roleOrIssuer}, {item.period}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                duelSfx.playHover()
                onClose()
              }}
              className="ui-pressable inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)]"
              aria-label="Close card details"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="modal-follow-through space-y-4 sm:space-y-6 md:mt-6">
            {(item.links.length > 0 || cardFullUrl) && (
              <div className="flex flex-wrap items-center gap-2 md:hidden">
                {item.links.map((link) => (
                  <a
                    key={`quick-${link.url}`}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="ui-pressable inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] bg-[var(--color-action-primary-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--color-action-primary-fg)] transition hover:opacity-90"
                  >
                    {link.kind === 'github' && <Github className="h-3.5 w-3.5" />}
                    {link.kind === 'live' && <ExternalLink className="h-3.5 w-3.5" />}
                    {link.kind === 'mobile' && <Smartphone className="h-3.5 w-3.5" />}
                    {link.kind === 'zip' && <Download className="h-3.5 w-3.5" />}
                    <span>{link.label}</span>
                  </a>
                ))}
                {cardFullUrl && (
                  <button
                    type="button"
                    onClick={(e) => {
                      duelSfx.playHover()
                      setCardZoomOrigin(captureOriginRect(e.currentTarget))
                      setCardZoomOpen(true)
                    }}
                    className="ui-pressable inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text-primary)]"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                    <span>Zoom Card</span>
                  </button>
                )}
              </div>
            )}
            {mediaList.length > 0 && (
              <MediaCarousel
                slides={mediaList}
                activeIdx={mediaIdx}
                onChangeIdx={setMediaIdx}
                altPrefix={item.title}
                showSlideLabel
                stageClassName="rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)]/55 p-2"
                imgClassName="max-h-[220px] sm:max-h-[300px]"
                onVideoError={() => {
                  setVideoFailed(true)
                  setMediaIdx(0)
                }}
              />
            )}

            <div className="space-y-3 text-[13.5px] leading-relaxed text-[var(--color-text-secondary)] sm:space-y-4 sm:text-[15px]">
              <p className="font-medium text-[var(--color-text-primary)]">{item.cardEffect}</p>
              <p>{item.details.bodyA}</p>
              <p>{item.details.bodyB}</p>
            </div>

            {item.details.bullets.length > 0 && (
              <ul className="space-y-2 border-t border-[var(--color-border-subtle)] pt-4 text-[13px] text-[var(--color-text-secondary)] sm:text-sm">
                {item.details.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--color-accent-primary)]" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap items-center gap-2.5 border-t border-[var(--color-border-subtle)] pt-4 sm:pt-5">
              {item.links.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-[2px] bg-[var(--color-action-primary-bg)] px-4 py-2 text-xs font-semibold text-[var(--color-action-primary-fg)] transition hover:opacity-90"
                >
                  {link.kind === 'github' && <Github className="h-3.5 w-3.5" />}
                  {link.kind === 'live' && <ExternalLink className="h-3.5 w-3.5" />}
                  {link.kind === 'mobile' && <Smartphone className="h-3.5 w-3.5" />}
                  {link.kind === 'zip' && <Download className="h-3.5 w-3.5" />}
                  <span>{link.label}</span>
                </a>
              ))}

              {item.note && (
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
                  <Lock className="h-3.5 w-3.5" />
                  <span>{item.note}</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <ZoomLightbox
        open={cardZoomOpen && Boolean(cardFullUrl)}
        originRect={cardZoomOrigin}
        items={
          cardFullUrl
            ? [{ src: cardFullUrl, alt: item.title, label: `${item.title} (${item.typeTag})` }]
            : []
        }
        onClose={() => setCardZoomOpen(false)}
      />
    </div>,
    document.body,
  )
}

export default DeckCardModal
