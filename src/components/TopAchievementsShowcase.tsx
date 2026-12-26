import React, { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Github, Maximize2 } from 'lucide-react'
import { duelSfx } from '../audio'
import { STANDOUT_HIGHLIGHTS, TOP_ACHIEVEMENT_SHOWCASE, TopAchievementShowcaseItem } from '../data'
import { captureOriginRect, MOTION_EASE, OriginRect, prefersReducedMotion } from '../motion/tokens'
import { ZoomLightbox } from './ZoomLightbox'

interface TopAchievementsShowcaseProps {
  onOpenCard: (cardId: string, originEl?: HTMLElement | null) => void
  onViewAllAchievements: () => void
}

const SHOWCASE_CARD_IDS = new Set(TOP_ACHIEVEMENT_SHOWCASE.map((item) => item.cardId))

const LaurelSprig: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <svg
    viewBox="0 0 12 20"
    aria-hidden="true"
    className={`h-3.5 w-2.5 shrink-0 ${side === 'right' ? '-scale-x-100' : ''}`}
    fill="currentColor"
  >
    <path d="M9.5 18.5C5.2 15.8 3.2 12.1 3.2 8.2c0-2.4.8-4.7 2.5-6.7.2-.2.6-.1.6.2-.1 1.3-.3 2.5.6 3.2.3.2.7 0 .7-.3.1-1 .7-2 1.7-2.6.2-.1.5.1.4.4-.5 1.5-.8 2.9-.1 4.1.2.3.6.3.8 0 .5-.8.8-1.5.9-2.2 0-.2.3-.3.4-.1.5 1.4.4 3.1-.6 4.7-.2.3 0 .7.4.6.4-.1.8-.3 1.1-.6.1-.1.4 0 .3.2-.6 1.8-1.9 3.4-3.6 4.4-.3.2-.2.7.2.7.4 0 .8-.1 1.2-.2.2-.1.4.2.2.4-1.3 1.2-2.9 1.8-4.7 1.8 1.4.9 2.9 1.6 4.6 2-.3.2-.7.4-1.1.4Z" />
  </svg>
)

export const TopAchievementsShowcase: React.FC<TopAchievementsShowcaseProps> = ({
  onOpenCard,
  onViewAllAchievements,
}) => {
  const [activeIdx, setActiveIdx] = useState(0)
  const [zoomState, setZoomState] = useState<{
    photos: TopAchievementShowcaseItem['photos']
    idx: number
    origin: OriginRect | null
  } | null>(null)

  const panelRef = useRef<HTMLElement>(null)
  const hasMountedRef = useRef(false)

  const activeItem = TOP_ACHIEVEMENT_SHOWCASE[activeIdx] ?? TOP_ACHIEVEMENT_SHOWCASE[0]
  const [leadPhoto, ...galleryPhotos] = activeItem.photos
  const remainingHighlights = STANDOUT_HIGHLIGHTS.filter(
    (item) => !SHOWCASE_CARD_IDS.has(item.cardId),
  )

  useLayoutEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true
      return
    }
    if (!panelRef.current || prefersReducedMotion()) return
    gsap.killTweensOf(panelRef.current)
    gsap.fromTo(
      panelRef.current,
      { y: 16, opacity: 0, scale: 0.988 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.34,
        ease: MOTION_EASE.gsapOut,
        clearProps: 'transform,opacity',
      },
    )
  }, [activeIdx])

  const selectCard = (idx: number) => {
    if (idx === activeIdx) return
    duelSfx.playFlip()
    setActiveIdx(idx)
  }

  const openPhoto = (
    photos: TopAchievementShowcaseItem['photos'],
    idx: number,
    originEl?: HTMLElement | null,
  ) => {
    duelSfx.playHover()
    setZoomState({
      photos,
      idx,
      origin: captureOriginRect(originEl ?? null),
    })
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-3xl lg:text-[2rem]">
            Standout Achievements
          </h2>
          <p className="text-sm font-semibold text-[var(--color-text-secondary)] sm:text-base">
            Top 4 highlights. Select any card to inspect proof below.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            duelSfx.playHover()
            onViewAllAchievements()
          }}
          className="ui-pressable inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] px-3.5 py-2 font-mono-tech text-xs font-semibold tracking-wider text-[var(--color-text-primary)] uppercase transition hover:border-[var(--color-accent-primary)] sm:text-[12.5px]"
        >
          <span>View All Achievements</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        </button>
      </div>

      {/* Mobile: Clean selectable tabs so nothing clips narrow viewports */}
      <div
        data-no-phase-swipe="true"
        role="tablist"
        aria-label="Top 4 Achievements"
        className="flex gap-2 overflow-x-auto pb-1 md:hidden"
      >
        {TOP_ACHIEVEMENT_SHOWCASE.map((item, idx) => {
          const isCurrent = idx === activeIdx
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => selectCard(idx)}
              className={`ui-pressable inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-[3px] border px-3 py-1.5 text-xs font-semibold ${
                isCurrent
                  ? 'border-[var(--color-accent-primary)] bg-[var(--color-action-primary-bg)] text-[var(--color-action-primary-fg)] shadow-xs'
                  : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] text-[var(--color-text-secondary)]'
              }`}
            >
              <span className="font-mono-tech text-[10.5px] opacity-75">{idx + 1}.</span>
              <span>{item.shortLabel}</span>
            </button>
          )
        })}
      </div>

      {/* Desktop / Tablet: Interactive 4-Card Fanned Deck Stage (3 visible + 4th tucked behind) */}
      <div className="relative mx-auto hidden min-h-[348px] items-center justify-center overflow-x-clip py-7 md:flex lg:min-h-[364px]">
        <button
          type="button"
          onClick={() =>
            selectCard(
              (activeIdx - 1 + TOP_ACHIEVEMENT_SHOWCASE.length) %
                TOP_ACHIEVEMENT_SHOWCASE.length,
            )
          }
          aria-label="Previous achievement card"
          className="ui-pressable absolute left-1 top-1/2 z-40 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-[2px] border border-[var(--color-border-hover)] bg-[var(--color-surface-elevated)]/92 text-[var(--color-text-primary)] shadow-md backdrop-blur-xs transition hover:border-[var(--color-text-primary)] lg:left-2"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        {TOP_ACHIEVEMENT_SHOWCASE.map((item, idx) => {
          const len = TOP_ACHIEVEMENT_SHOWCASE.length
          const rel = (idx - activeIdx + len) % len
          const isCenter = rel === 0
          const isRight = rel === 1
          const isLeft = rel === len - 1
          const isBack = !isCenter && !isRight && !isLeft

          const transformClass = isCenter
            ? 'z-30 translate-x-0 translate-y-0 rotate-0 scale-100 opacity-100 shadow-[0_28px_70px_-14px_rgba(15,23,42,0.24)]'
            : isRight
              ? 'z-10 translate-x-[48%] translate-y-7 rotate-[12deg] scale-[0.88] opacity-80 shadow-lg hover:translate-y-4 hover:opacity-100'
              : isLeft
                ? 'z-10 -translate-x-[48%] translate-y-7 -rotate-[12deg] scale-[0.88] opacity-80 shadow-lg hover:translate-y-4 hover:opacity-100'
                : 'pointer-events-none z-0 translate-x-0 translate-y-8 rotate-0 scale-[0.8] opacity-0'

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectCard(idx)}
              aria-pressed={isCenter}
              aria-hidden={isBack || undefined}
              tabIndex={isBack ? -1 : 0}
              className={`absolute flex w-[min(430px,56vw)] flex-col justify-between rounded-[6px] border bg-[var(--color-surface-elevated)] p-5 text-left transition-all duration-[350ms] ease-[cubic-bezier(0.34,1.28,0.64,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-primary)] lg:w-[460px] lg:p-6 ${
                isCenter
                  ? 'border-[var(--color-border-hover)] ring-1 ring-[var(--color-accent-primary)]/25'
                  : 'cursor-pointer border-[var(--color-border-subtle)]'
              } ${transformClass}`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-[var(--color-action-primary-bg)] bg-[var(--color-action-primary-bg)] px-2.5 py-1 font-mono-tech text-[10.5px] font-bold tracking-[0.06em] text-[var(--color-action-primary-fg)] uppercase shadow-xs">
                  <LaurelSprig side="left" />
                  <span>{item.primaryBadge}</span>
                  <LaurelSprig side="right" />
                </span>
                {item.secondaryBadges.map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center rounded-[3px] border border-[var(--color-border-hover)] bg-[var(--color-surface-canvas)] px-2.5 py-1 font-mono-tech text-[10px] font-semibold tracking-wider text-[var(--color-text-primary)] uppercase"
                  >
                    {badge}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex items-center gap-3.5">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)]">
                  <img
                    src={item.photos[0].src}
                    alt={item.title}
                    className="h-full w-full object-cover object-top"
                    draggable={false}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-editorial text-xl leading-tight text-[var(--color-text-primary)] lg:text-[22px]">
                    {item.title}
                  </h3>
                </div>
              </div>

              <p className="mt-3 line-clamp-3 text-[14px] leading-relaxed text-[var(--color-text-secondary)]">
                {item.cardSummary}
              </p>
            </button>
          )
        })}

        <button
          type="button"
          onClick={() => selectCard((activeIdx + 1) % TOP_ACHIEVEMENT_SHOWCASE.length)}
          aria-label="Next achievement card"
          className="ui-pressable absolute right-1 top-1/2 z-40 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-[2px] border border-[var(--color-border-hover)] bg-[var(--color-surface-elevated)]/92 text-[var(--color-text-primary)] shadow-md backdrop-blur-xs transition hover:border-[var(--color-text-primary)] lg:right-2"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Smooth Animated Detail Drawer Below (Pic 3 style, NO redundant Zoom Photos button) */}
      <article
        ref={panelRef}
        className="overflow-hidden rounded-[6px] border border-[var(--color-border-hover)]/80 bg-[var(--color-surface-elevated)] shadow-sm"
      >
        <div className="grid gap-5 p-4 sm:p-6 md:grid-cols-[minmax(0,330px)_1fr] md:gap-7 lg:grid-cols-[minmax(0,380px)_1fr]">
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={(e) => openPhoto(activeItem.photos, 0, e.currentTarget)}
              aria-label={`Zoom ${leadPhoto.label}`}
              className="ui-pressable group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)]"
            >
              <img
                src={leadPhoto.src}
                alt={leadPhoto.alt}
                className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
              />
              <span className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1.5 rounded-[3px] bg-black/75 px-2.5 py-1 font-mono-tech text-[10.5px] font-medium text-white backdrop-blur-xs">
                <Maximize2 className="h-3 w-3" />
                <span>{leadPhoto.label}</span>
              </span>
            </button>

            {galleryPhotos.length > 0 && (
              <div
                className={`grid gap-2 ${
                  galleryPhotos.length === 1
                    ? 'grid-cols-2'
                    : galleryPhotos.length === 2
                      ? 'grid-cols-2'
                      : 'grid-cols-3'
                }`}
              >
                {galleryPhotos.map((photo, offset) => {
                  const idx = offset + 1
                  return (
                    <button
                      key={photo.label}
                      type="button"
                      onClick={(e) => openPhoto(activeItem.photos, idx, e.currentTarget)}
                      aria-label={`Zoom ${photo.label}`}
                      className="ui-pressable group relative aspect-[16/10] cursor-zoom-in overflow-hidden rounded-[3px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] hover:border-[var(--color-accent-primary)]"
                    >
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition duration-200 group-hover:scale-[1.05]"
                      />
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 md:hidden">
                  <span className="inline-flex items-center gap-1.5 rounded-[3px] bg-[var(--color-action-primary-bg)] px-2.5 py-1 font-mono-tech text-[10px] font-bold tracking-[0.06em] text-[var(--color-action-primary-fg)] uppercase">
                    <LaurelSprig side="left" />
                    <span>{activeItem.primaryBadge}</span>
                    <LaurelSprig side="right" />
                  </span>
                </div>
                <h3 className="font-editorial text-2xl leading-snug text-[var(--color-text-primary)] sm:text-[1.75rem]">
                  {activeItem.title}
                </h3>
              </div>

              <p className="text-[14.5px] leading-[1.72] text-[var(--color-text-secondary)] sm:text-base">
                {activeItem.detailSegments.map((seg, idx) =>
                  seg.highlight ? (
                    <strong key={idx} className="ygo-emphasis">
                      {seg.text}
                    </strong>
                  ) : (
                    <React.Fragment key={idx}>{seg.text}</React.Fragment>
                  ),
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={(e) => onOpenCard(activeItem.cardId, e.currentTarget)}
                className="ui-pressable inline-flex min-h-[42px] items-center gap-1.5 rounded-[2px] bg-[var(--color-action-primary-bg)] px-4 py-2 text-xs font-semibold text-[var(--color-action-primary-fg)] hover:opacity-90 sm:text-[13.5px]"
              >
                <span>Inspect Card &amp; Proof</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </button>

              {activeItem.externalLink && (
                <a
                  href={activeItem.externalLink.url}
                  target="_blank"
                  rel="noreferrer"
                  className="ui-pressable inline-flex min-h-[42px] items-center gap-1.5 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-canvas)] px-4 py-2 text-xs font-medium text-[var(--color-text-primary)] hover:border-[var(--color-border-hover)] sm:text-[13.5px]"
                >
                  <Github className="h-4 w-4 shrink-0 text-[var(--color-accent-primary)]" />
                  <span>{activeItem.externalLink.label}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </article>

      {/* Remaining Achievements List */}
      <div className="divide-y divide-[var(--color-border-subtle)] border-y border-[var(--color-border-subtle)]">
        {remainingHighlights.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={(e) => onOpenCard(item.cardId, e.currentTarget)}
            className="ui-pressable group flex w-full flex-col gap-1.5 py-4 text-left sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:py-4.5"
          >
            <div className="min-w-0">
              <p className="text-[15px] font-semibold text-[var(--color-text-primary)] group-hover:text-[var(--color-accent-primary)] sm:text-[16.5px]">
                {item.title}
              </p>
              <p className="text-xs text-[var(--color-text-muted)] sm:text-[13.5px]">
                {item.issuer}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2 font-mono-tech text-xs font-medium text-[var(--color-accent-primary)] sm:text-[13px] sm:text-[var(--color-text-secondary)]">
              <span>{item.metric}</span>
              <ArrowUpRight className="h-4 w-4 opacity-50 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
            </div>
          </button>
        ))}
      </div>

      <ZoomLightbox
        open={zoomState !== null}
        initialIndex={zoomState?.idx ?? 0}
        originRect={zoomState?.origin ?? null}
        items={(zoomState?.photos ?? []).map((photo) => ({
          src: photo.src,
          alt: photo.alt,
          label: photo.label,
        }))}
        onClose={() => setZoomState(null)}
      />
    </div>
  )
}

export default TopAchievementsShowcase
