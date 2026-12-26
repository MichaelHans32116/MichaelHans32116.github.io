import React from 'react'
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react'
import { duelSfx } from '../audio'
import { EXPERIENCE_HIGHLIGHTS, OJT_EXPERIENCE_PHOTOS } from '../data'

interface ExperienceSectionProps {
  onOpenCard: (cardId: string, originEl?: HTMLElement | null) => void
}

export const ExperienceSection: React.FC<ExperienceSectionProps> = ({ onOpenCard }) => {
  return (
    <div className="space-y-10 sm:space-y-14">
      <div className="space-y-2 border-b border-[var(--color-border-subtle)] pb-5 sm:pb-6">
        <h1 className="font-editorial text-3xl text-[var(--color-text-primary)] sm:text-4xl">
          Experience &amp; Field Record
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Enterprise internship delivery at Moriroku Philippines, startup engineering at BuildBid, and field deployments.
        </p>
      </div>

      <div id="tour-exp-list" className="grid gap-5 sm:gap-6 md:grid-cols-2">
        {EXPERIENCE_HIGHLIGHTS.map((exp) => (
          <article
            key={exp.id}
            className="flex flex-col rounded-[3px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] p-5 sm:p-7"
          >
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-[var(--color-text-primary)] sm:text-lg">
                {exp.role}
              </h2>
              <p className="text-sm text-[var(--color-text-secondary)]">
                {exp.company}, {exp.location}
              </p>
              <p className="font-mono-tech text-xs text-[var(--color-text-muted)]">
                {exp.period}
              </p>
            </div>
            <ul className="mt-4 flex-1 space-y-2 text-[13px] leading-relaxed text-[var(--color-text-secondary)] sm:text-sm">
              {exp.points.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--color-accent-primary)]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            {(exp.links?.length || exp.cardId) && (
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--color-border-subtle)] pt-4">
                {exp.links?.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className={
                      link.kind === 'live'
                        ? 'ui-pressable inline-flex min-h-[34px] items-center gap-1.5 rounded-[2px] bg-[var(--color-action-primary-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--color-action-primary-fg)] hover:opacity-90'
                        : 'ui-pressable inline-flex min-h-[34px] items-center gap-1.5 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-primary)] hover:border-[var(--color-border-hover)]'
                    }
                  >
                    {link.kind === 'github' ? (
                      <Github className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>{link.label}</span>
                  </a>
                ))}
                {exp.cardId && (
                  <button
                    type="button"
                    onClick={(e) => {
                      duelSfx.playHover()
                      onOpenCard(exp.cardId!, e.currentTarget)
                    }}
                    className="ui-pressable inline-flex min-h-[34px] items-center gap-1.5 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-accent-primary)] hover:text-[var(--color-text-primary)]"
                  >
                    <span>Inspect Card</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                  </button>
                )}
              </div>
            )}
          </article>
        ))}
      </div>

      <section
        id="tour-ojt-strip"
        className="space-y-4 border-t border-[var(--color-border-subtle)] pt-8 sm:space-y-5"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-mono-tech text-xs font-semibold tracking-[0.14em] text-[var(--color-accent-primary)] uppercase">
            Moriroku Philippines OJT Moments
          </h2>
          <span className="text-xs text-[var(--color-text-muted)]">Click any photo to open its card</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {OJT_EXPERIENCE_PHOTOS.map((shot) => (
            <button
              key={shot.id}
              type="button"
              onClick={(e) => onOpenCard(shot.cardId, e.currentTarget)}
              className="ui-pressable group flex flex-col overflow-hidden rounded-[3px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] text-left hover:-translate-y-0.5 hover:border-[var(--color-accent-primary)] hover:shadow-md"
            >
              <div className="aspect-[4/3] w-full overflow-hidden border-b border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)]">
                <img
                  src={shot.src}
                  alt={shot.label}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-3.5">
                <p className="text-sm font-semibold text-[var(--color-text-primary)]">{shot.label}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                  {shot.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}

export default ExperienceSection
