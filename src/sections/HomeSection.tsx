import React, { useState } from 'react'
import { ArrowUpRight, FileDown, Github, Linkedin, Mail, Maximize2, Phone } from 'lucide-react'
import { duelSfx } from '../audio'
import { backCardUrl, frontCardUrl, HoloYugiohCard } from '../components/HoloYugiohCard'
import { TechToolkit } from '../components/TechToolkit'
import { ZoomLightbox } from '../components/ZoomLightbox'
import {
  EDUCATION_INFO,
  LATEST_ACHIEVEMENT_SPOTLIGHT,
  PROFILE,
  STANDOUT_HIGHLIGHTS,
} from '../data'
import { captureOriginRect, OriginRect } from '../motion/tokens'

interface HomeSectionProps {
  onOpenCard: (cardId: string, originEl?: HTMLElement | null) => void
  onGoContact: () => void
}

export const HomeSection: React.FC<HomeSectionProps> = ({ onOpenCard, onGoContact }) => {
  const [aceZoomOrigin, setAceZoomOrigin] = useState<OriginRect | null>(null)
  const [aceZoomOpen, setAceZoomOpen] = useState(false)
  const [spotlightZoomIdx, setSpotlightZoomIdx] = useState<number | null>(null)
  const [spotlightZoomOrigin, setSpotlightZoomOrigin] = useState<OriginRect | null>(null)

  const secondaryHighlights = STANDOUT_HIGHLIGHTS.filter(
    (item) => item.id !== 'st-hackforgov-nationals',
  )
  const [leadPhoto, ...galleryPhotos] = LATEST_ACHIEVEMENT_SPOTLIGHT.photos

  const openSpotlightPhoto = (idx: number, originEl?: HTMLElement | null) => {
    duelSfx.playHover()
    setSpotlightZoomOrigin(captureOriginRect(originEl ?? null))
    setSpotlightZoomIdx(idx)
  }

  return (
    <div className="space-y-10 sm:space-y-14 lg:space-y-16">
      <section className="grid items-center gap-6 sm:gap-10 lg:grid-cols-[308px_1fr] lg:gap-12">
        <div
          id="tour-hero-card"
          className="mx-auto w-[min(276px,76vw)] sm:w-[284px] lg:w-[308px]"
        >
          <HoloYugiohCard
            flippable
            showFlipButton
            onInspect={(originEl) => {
              setAceZoomOrigin(captureOriginRect(originEl))
              setAceZoomOpen(true)
            }}
          />
        </div>

        <div className="min-w-0 space-y-4 text-left sm:space-y-5">
          <div className="space-y-3">
            <h1 className="font-editorial text-[1.75rem] leading-[1.15] text-[var(--color-text-primary)] sm:text-[2.6rem]">
              {PROFILE.heroHeadline}
            </h1>
            <p className="max-w-2xl text-[14.5px] leading-[1.75] text-[var(--color-text-secondary)] sm:text-[15.5px]">
              {PROFILE.heroBio}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1 sm:gap-2.5 lg:justify-start">
            <button
              type="button"
              onClick={onGoContact}
              className="ui-pressable inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-[2px] bg-[var(--color-action-primary-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--color-action-primary-fg)] hover:opacity-90 sm:w-auto sm:py-2"
            >
              <Mail className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{PROFILE.emailPersonal}</span>
            </button>

            <a
              href={`tel:${PROFILE.phoneTel}`}
              className="ui-pressable inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] px-2.5 py-2 font-mono-tech text-xs font-medium text-[var(--color-text-primary)] hover:border-[var(--color-border-hover)] sm:flex-none sm:px-3.5"
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent-primary)]" />
              <span>{PROFILE.phone}</span>
            </a>

            <a
              href={PROFILE.githubMain}
              target="_blank"
              rel="noreferrer"
              className="ui-pressable inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] px-2.5 py-2 text-xs font-medium text-[var(--color-text-primary)] hover:border-[var(--color-border-hover)] sm:flex-none sm:px-3.5"
            >
              <Github className="h-3.5 w-3.5 shrink-0" />
              <span>GitHub</span>
            </a>

            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="ui-pressable inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] px-2.5 py-2 text-xs font-medium text-[var(--color-text-primary)] hover:border-[var(--color-border-hover)] sm:flex-none sm:px-3.5"
            >
              <Linkedin className="h-3.5 w-3.5 shrink-0" />
              <span>LinkedIn</span>
            </a>

            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="ui-pressable inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] px-2.5 py-2 text-xs font-medium text-[var(--color-text-primary)] hover:border-[var(--color-border-hover)] sm:flex-none sm:px-3.5"
            >
              <FileDown className="h-3.5 w-3.5 shrink-0" />
              <span>Resume</span>
            </a>
          </div>
        </div>
      </section>

      <section className="space-y-5 border-t border-[var(--color-border-subtle)] pt-8 sm:space-y-6 sm:pt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-mono-tech text-xs font-semibold tracking-[0.14em] text-[var(--color-accent-primary)] uppercase">
            Standout Achievements
          </h2>
          <span className="font-mono-tech text-[11px] text-[var(--color-text-muted)]">
            Latest Highlight &amp; Proof
          </span>
        </div>

        <article className="overflow-hidden rounded-[3px] border border-[var(--color-accent-primary)]/45 bg-[var(--color-surface-elevated)] shadow-sm">
          <div className="grid gap-5 p-4 sm:p-5 md:grid-cols-[minmax(0,320px)_1fr] md:gap-6 lg:grid-cols-[minmax(0,360px)_1fr]">
            <div className="space-y-2">
              <button
                type="button"
                onClick={(e) => openSpotlightPhoto(0, e.currentTarget)}
                aria-label={`Zoom ${leadPhoto.label}`}
                className="ui-pressable group relative block aspect-[4/3] w-full overflow-hidden rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)]"
              >
                <img
                  src={leadPhoto.src}
                  alt={leadPhoto.alt}
                  className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                />
                <span className="pointer-events-none absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-[2px] bg-black/75 px-2 py-1 font-mono-tech text-[10px] font-medium text-white backdrop-blur-xs">
                  <Maximize2 className="h-3 w-3" />
                  <span>{leadPhoto.label}</span>
                </span>
              </button>

              <div className="grid grid-cols-3 gap-2">
                {galleryPhotos.map((photo, offset) => {
                  const idx = offset + 1
                  return (
                    <button
                      key={photo.label}
                      type="button"
                      onClick={(e) => openSpotlightPhoto(idx, e.currentTarget)}
                      aria-label={`Zoom ${photo.label}`}
                      className="ui-pressable group relative aspect-[16/10] overflow-hidden rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] hover:border-[var(--color-accent-primary)]"
                    >
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition duration-200 group-hover:scale-[1.04]"
                      />
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-[2px] bg-[var(--color-action-primary-bg)] px-2 py-0.5 font-mono-tech text-[10px] font-semibold tracking-[0.12em] text-[var(--color-action-primary-fg)] uppercase">
                    {LATEST_ACHIEVEMENT_SPOTLIGHT.eyebrow}
                  </span>
                  <span className="font-mono-tech text-[11px] font-semibold text-[var(--color-accent-primary)]">
                    {LATEST_ACHIEVEMENT_SPOTLIGHT.metric}
                  </span>
                </div>

                <h3 className="font-editorial text-xl leading-snug text-[var(--color-text-primary)] sm:text-2xl">
                  {LATEST_ACHIEVEMENT_SPOTLIGHT.title}
                </h3>

                <p className="text-xs font-medium text-[var(--color-text-muted)]">
                  {LATEST_ACHIEVEMENT_SPOTLIGHT.issuer}
                </p>

                <p className="text-[13.5px] leading-relaxed text-[var(--color-text-secondary)] sm:text-sm">
                  {LATEST_ACHIEVEMENT_SPOTLIGHT.summary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={(e) => onOpenCard(LATEST_ACHIEVEMENT_SPOTLIGHT.cardId, e.currentTarget)}
                  className="ui-pressable inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] bg-[var(--color-action-primary-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--color-action-primary-fg)] hover:opacity-90"
                >
                  <span>Inspect Card &amp; Writeups</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={(e) => openSpotlightPhoto(0, e.currentTarget)}
                  className="ui-pressable inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-canvas)] px-3.5 py-2 text-xs font-medium text-[var(--color-text-primary)] hover:border-[var(--color-border-hover)]"
                >
                  <Maximize2 className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent-primary)]" />
                  <span>Zoom Photos ({LATEST_ACHIEVEMENT_SPOTLIGHT.photos.length})</span>
                </button>
              </div>
            </div>
          </div>
        </article>

        <div className="divide-y divide-[var(--color-border-subtle)] border-y border-[var(--color-border-subtle)]">
          {secondaryHighlights.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={(e) => onOpenCard(item.cardId, e.currentTarget)}
              className="ui-pressable group flex w-full flex-col gap-1 py-3.5 text-left sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:py-4"
            >
              <div>
                <p className="text-sm font-semibold text-[var(--color-text-primary)] group-hover:text-[var(--color-accent-primary)] sm:text-[15px]">
                  {item.title}
                </p>
                <p className="text-xs text-[var(--color-text-muted)]">{item.issuer}</p>
              </div>
              <span className="shrink-0 font-mono-tech text-[11px] font-medium text-[var(--color-accent-primary)] sm:text-xs sm:text-[var(--color-text-secondary)]">
                {item.metric}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-4 border-t border-[var(--color-border-subtle)] pt-8 sm:pt-12">
        <h2 className="font-mono-tech text-xs font-semibold tracking-[0.14em] text-[var(--color-accent-primary)] uppercase">
          Education
        </h2>

        <div className="grid gap-5 md:grid-cols-[1.2fr_1fr] md:gap-6">
          <div className="space-y-1.5">
            <h3 className="font-editorial text-xl leading-snug text-[var(--color-text-primary)] sm:text-2xl">
              {EDUCATION_INFO.institution}
            </h3>
            <p className="text-sm text-[var(--color-text-secondary)]">{EDUCATION_INFO.degree}</p>
            <p className="text-xs text-[var(--color-text-muted)]">{EDUCATION_INFO.location}</p>
            <p className="text-xs text-[var(--color-text-muted)]">{PROFILE.ojtWindow}</p>
          </div>

          <ul className="space-y-2 text-[13px] text-[var(--color-text-secondary)] sm:text-sm">
            {EDUCATION_INFO.honors.map((h) => (
              <li key={h} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--color-accent-primary)]" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="border-t border-[var(--color-border-subtle)] pt-8 sm:pt-12">
        <TechToolkit onOpenCard={onOpenCard} />
      </div>

      <ZoomLightbox
        open={aceZoomOpen}
        originRect={aceZoomOrigin}
        items={[
          {
            src: frontCardUrl,
            flipSrc: backCardUrl,
            alt: 'Michael Hans Magbojos Yu-Gi-Oh Developer Card',
            label: 'Michael Hans Magbojos (LINK-8 Ace Card)',
          },
        ]}
        onClose={() => setAceZoomOpen(false)}
      />

      <ZoomLightbox
        open={spotlightZoomIdx !== null}
        initialIndex={spotlightZoomIdx ?? 0}
        originRect={spotlightZoomOrigin}
        items={LATEST_ACHIEVEMENT_SPOTLIGHT.photos.map((photo) => ({
          src: photo.src,
          alt: photo.alt,
          label: photo.label,
        }))}
        onClose={() => setSpotlightZoomIdx(null)}
      />
    </div>
  )
}

export default HomeSection
