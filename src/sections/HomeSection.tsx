import React, { useState } from 'react'
import { ArrowRight, ArrowUpRight, FileDown, Github, Linkedin, Mail, Phone } from 'lucide-react'
import { duelSfx } from '../audio'
import { backCardUrl, frontCardUrl, HoloYugiohCard } from '../components/HoloYugiohCard'
import { TechToolkit } from '../components/TechToolkit'
import { TopAchievementsShowcase } from '../components/TopAchievementsShowcase'
import { ZoomLightbox } from '../components/ZoomLightbox'
import { DeckCategory, EDUCATION_INFO, PROFILE } from '../data'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { captureOriginRect, OriginRect } from '../motion/tokens'

interface HomeSectionProps {
  onOpenCard: (cardId: string, originEl?: HTMLElement | null) => void
  onOpenDeckCategory: (category: DeckCategory) => void
  onGoContact: () => void
}

export const HomeSection: React.FC<HomeSectionProps> = ({
  onOpenCard,
  onOpenDeckCategory,
  onGoContact,
}) => {
  const [aceZoomOrigin, setAceZoomOrigin] = useState<OriginRect | null>(null)
  const [aceZoomOpen, setAceZoomOpen] = useState(false)

  const achievementsReveal = useScrollReveal<HTMLElement>(0.08)
  const educationReveal = useScrollReveal<HTMLElement>(0.1)
  const toolkitReveal = useScrollReveal<HTMLDivElement>(0.08)

  const getEducationCardId = (honor: string): string | null => {
    if (honor.includes('DOST-SEI')) return 'dost-scholar'
    if (honor.includes('Ad Astra')) return 'ad-astra'
    return null
  }

  return (
    <div className="space-y-12 sm:space-y-16 lg:space-y-[4.5rem]">
      <section className="grid items-center gap-6 sm:gap-10 lg:grid-cols-[312px_1fr] lg:gap-12">
        <div
          id="tour-hero-card"
          className="mx-auto w-[min(276px,76vw)] sm:w-[288px] lg:w-[312px]"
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
          <div className="space-y-2.5 sm:space-y-3">
            <p className="text-base font-semibold tracking-tight text-[var(--color-accent-primary)] sm:text-lg">
              {PROFILE.heroHeadline}
            </p>

            <h1 className="font-editorial text-[1.65rem] leading-[1.22] text-[var(--color-text-primary)] sm:text-[2.1rem] lg:text-[2.3rem]">
              {PROFILE.heroHook}
            </h1>

            <p className="max-w-2xl text-[14.5px] leading-[1.74] text-[var(--color-text-secondary)] sm:text-base">
              I&rsquo;m a 4th-year BSIT student at FAITH Colleges (
              <strong className="ygo-emphasis">95.36% GWA</strong>,{' '}
              <strong className="ygo-emphasis">DOST-SEI scholar</strong>). Most recently, our team took{' '}
              <strong className="ygo-emphasis">1st Runner-Up nationwide</strong> at DICT HackForGov 5
              National Finals after tying for #1 at{' '}
              <strong className="ygo-emphasis">3,450 points</strong>. Before that, I shipped internal
              ASP.NET Core and MariaDB systems during my internship at{' '}
              <strong className="ygo-emphasis">Moriroku Philippines</strong>.
            </p>
          </div>

          <div className="grid w-full grid-cols-2 gap-2 pt-1 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-2.5 lg:justify-start">
            <button
              type="button"
              onClick={() => {
                duelSfx.playHover()
                onOpenDeckCategory('all')
              }}
              className="ui-pressable col-span-2 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[2px] bg-[var(--color-action-primary-bg)] px-4.5 py-2.5 text-xs font-semibold text-[var(--color-action-primary-fg)] hover:opacity-90 sm:w-auto sm:text-[13.5px]"
            >
              <span>View Full Deck</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={onGoContact}
              className="ui-pressable inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-[2px] border border-[var(--color-border-hover)] bg-[var(--color-surface-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-accent-primary)] sm:w-auto sm:text-[13.5px]"
            >
              <Mail className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent-primary)]" />
              <span>Contact</span>
            </button>

            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="ui-pressable inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--color-text-primary)] hover:border-[var(--color-border-hover)] sm:w-auto sm:text-[13.5px]"
            >
              <FileDown className="h-3.5 w-3.5 shrink-0" />
              <span>Resume</span>
            </a>

            <a
              href={PROFILE.githubMain}
              target="_blank"
              rel="noreferrer"
              className="ui-pressable inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--color-text-primary)] hover:border-[var(--color-border-hover)] sm:w-auto sm:text-[13.5px]"
            >
              <Github className="h-3.5 w-3.5 shrink-0" />
              <span>GitHub</span>
            </a>

            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="ui-pressable inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--color-text-primary)] hover:border-[var(--color-border-hover)] sm:w-auto sm:text-[13.5px]"
            >
              <Linkedin className="h-3.5 w-3.5 shrink-0" />
              <span>LinkedIn</span>
            </a>

            <a
              href={`tel:${PROFILE.phoneTel}`}
              className="ui-pressable col-span-2 inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] px-3 py-2 font-mono-tech text-xs font-medium text-[var(--color-text-primary)] hover:border-[var(--color-border-hover)] sm:w-auto sm:px-3.5 sm:text-[13px]"
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent-primary)]" />
              <span>{PROFILE.phone}</span>
            </a>
          </div>
        </div>
      </section>

      <section
        ref={achievementsReveal.ref}
        data-visible={achievementsReveal.visible ? 'true' : 'false'}
        className="ygo-reveal border-t border-[var(--color-border-subtle)] pt-8 sm:pt-12"
      >
        <TopAchievementsShowcase
          onOpenCard={onOpenCard}
          onViewAllAchievements={() => onOpenDeckCategory('achievements')}
        />
      </section>

      <section
        ref={educationReveal.ref}
        data-visible={educationReveal.visible ? 'true' : 'false'}
        className="ygo-reveal space-y-5 border-t border-[var(--color-border-subtle)] pt-8 sm:pt-12"
      >
        <h2 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-3xl lg:text-[2rem]">
          Education
        </h2>

        <div className="grid gap-5 md:grid-cols-[1.2fr_1fr] md:gap-8">
          <div className="space-y-1.5">
            <h3 className="text-xl font-bold leading-snug tracking-tight text-[var(--color-text-primary)] sm:text-[1.4rem]">
              {EDUCATION_INFO.institution}
            </h3>
            <p className="text-sm text-[var(--color-text-secondary)] sm:text-base">
              {EDUCATION_INFO.degree}
            </p>
            <p className="text-sm text-[var(--color-text-muted)]">
              {EDUCATION_INFO.location}
            </p>
            <p className="pt-1 text-sm font-semibold text-[var(--color-accent-primary)] sm:text-[15px]">
              {PROFILE.ojtWindow}
            </p>
          </div>

          <ul className="space-y-2.5 text-[14px] leading-relaxed text-[var(--color-text-secondary)] sm:text-[15.5px]">
            {EDUCATION_INFO.honors.map((h) => {
              const cardId = getEducationCardId(h)
              return (
                <li key={h} className="flex items-start gap-2.5">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-[var(--color-accent-primary)]" />
                  {cardId ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        duelSfx.playHover()
                        onOpenCard(cardId, e.currentTarget)
                      }}
                      className="group text-left font-semibold text-[var(--color-text-primary)] underline decoration-[var(--color-border-hover)] underline-offset-4 transition hover:decoration-[var(--color-text-primary)]"
                    >
                      <span>{h}</span>
                      <ArrowUpRight className="ml-1 inline h-3.5 w-3.5 shrink-0 translate-y-[-1px] text-[var(--color-text-muted)] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-text-primary)]" />
                    </button>
                  ) : (
                    <span>{h}</span>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <div
        ref={toolkitReveal.ref}
        data-visible={toolkitReveal.visible ? 'true' : 'false'}
        className="ygo-reveal border-t border-[var(--color-border-subtle)] pt-8 sm:pt-12"
      >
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
    </div>
  )
}

export default HomeSection
