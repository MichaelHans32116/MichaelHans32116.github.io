import React, { useMemo, useState } from 'react'
import { Download, ExternalLink, Github, Maximize2, Smartphone } from 'lucide-react'
import { DeckCard } from '../components/DeckCard'
import { DuelDeckBoxCard } from '../components/DuelDeckBoxCard'
import { ZoomLightbox } from '../components/ZoomLightbox'
import { duelSfx } from '../audio'
import {
  DECK_BOX_COVERS,
  DECK_CARDS,
  DeckCardItem,
  DeckCategory,
  SIDE_WORK_ARCHIVE,
} from '../data'
import { captureOriginRect, OriginRect } from '../motion/tokens'

interface DeckSectionProps {
  deckFilter: DeckCategory
  onChangeFilter: (next: DeckCategory) => void
  onSelectCard: (card: DeckCardItem, originEl?: HTMLElement | null) => void
  trapCards: DeckCardItem[]
  spellCards: DeckCardItem[]
  monsterCards: DeckCardItem[]
}

export const DeckSection: React.FC<DeckSectionProps> = ({
  deckFilter,
  onChangeFilter,
  onSelectCard,
  trapCards,
  spellCards,
  monsterCards,
}) => {
  const [sideZoomIdx, setSideZoomIdx] = useState<number | null>(null)
  const [sideZoomOrigin, setSideZoomOrigin] = useState<OriginRect | null>(null)
  const sideLightboxItems = useMemo(
    () =>
      SIDE_WORK_ARCHIVE.map((item) => ({
        src: item.image,
        alt: item.title,
        label: `${item.title} (${item.role})`,
      })),
    [],
  )
  const isCarouselMode = deckFilter === 'all'

  const renderDeckShelf = (title: string, cards: DeckCardItem[]) => (
    <section className="space-y-4 sm:space-y-6">
      <div className="flex items-baseline justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-2.5">
        <h2 className="font-editorial text-xl leading-snug text-[var(--color-text-primary)] sm:text-2xl">
          {title}
        </h2>
        <div className="flex shrink-0 items-center gap-2 font-mono-tech text-xs text-[var(--color-text-muted)]">
          {isCarouselMode && cards.length > 1 && (
            <span className="text-[10.5px] opacity-80 md:hidden">Swipe →</span>
          )}
          <span>{cards.length}</span>
        </div>
      </div>

      <div
        data-no-phase-swipe={isCarouselMode ? 'true' : undefined}
        className={
          isCarouselMode
            ? '-mx-4 flex flex-nowrap snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:flex-wrap md:justify-center md:gap-8 md:overflow-visible md:px-0 md:pb-0 lg:gap-9'
            : 'flex flex-wrap justify-center gap-6 sm:gap-8 lg:gap-9'
        }
      >
        {cards.map((card) => {
          const directLinks = card.links.filter((l) => !l.url.startsWith('mailto:'))
          return (
            <div
              key={card.id}
              className={
                isCarouselMode
                  ? 'ygo-deck-slot flex w-[min(248px,74vw)] shrink-0 snap-start flex-col md:w-[272px] md:shrink md:snap-align-none lg:w-[296px]'
                  : 'ygo-deck-slot flex w-[min(276px,82vw)] flex-col sm:w-[272px] lg:w-[296px]'
              }
            >
              <DeckCard
                item={card}
                allowHorizontalScroll={isCarouselMode}
                onClick={(originEl) => onSelectCard(card, originEl)}
              />
              <p className="mt-2.5 text-center text-sm leading-snug font-medium text-[var(--color-text-primary)]">
                {card.title}
              </p>
              {directLinks.length > 0 && (
                <div className="mt-1.5 flex flex-wrap items-center justify-center gap-1.5">
                  {directLinks.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="ui-pressable inline-flex items-center gap-1 rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] px-2 py-1 font-mono-tech text-[10.5px] font-medium text-[var(--color-accent-primary)] transition hover:border-[var(--color-accent-primary)] hover:text-[var(--color-text-primary)]"
                    >
                      {link.kind === 'github' && <Github className="h-3 w-3 shrink-0" />}
                      {link.kind === 'live' && <ExternalLink className="h-3 w-3 shrink-0" />}
                      {link.kind === 'mobile' && <Smartphone className="h-3 w-3 shrink-0" />}
                      {link.kind === 'zip' && <Download className="h-3 w-3 shrink-0" />}
                      <span>{link.label}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )

  return (
    <div className="space-y-8 sm:space-y-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-border-subtle)] pb-5">
        <div className="space-y-1">
          <h1 className="font-editorial text-3xl text-[var(--color-text-primary)] sm:text-4xl">The Deck</h1>
          <p className="font-mono-tech text-[11px] text-[var(--color-text-muted)]">
            {DECK_CARDS.length} Main Deck Cards, {SIDE_WORK_ARCHIVE.length} Side Deck
          </p>
        </div>

        <button
          type="button"
          aria-pressed={deckFilter === 'all'}
          onClick={() => {
            duelSfx.playHover()
            onChangeFilter('all')
          }}
          className={`ui-pressable hidden min-h-[38px] rounded-[2px] border px-3.5 py-2 text-xs font-medium md:inline-flex ${
            deckFilter === 'all'
              ? 'border-[var(--color-text-primary)] bg-[var(--color-action-primary-bg)] text-[var(--color-action-primary-fg)]'
              : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          Show All ({DECK_CARDS.length + SIDE_WORK_ARCHIVE.length})
        </button>
      </div>

      <div
        id="tour-deck-boxes"
        className="sticky top-[var(--mobile-sticky-top,56px)] z-20 -mx-4 border-b border-[var(--color-border-subtle)]/80 bg-[var(--color-surface-canvas)]/92 px-4 py-2.5 backdrop-blur-md transition-[top] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] md:static md:z-auto md:mx-0 md:border-b-0 md:bg-transparent md:p-0 md:backdrop-blur-none"
      >
        {/* Mobile: compact 1-row filter chips so cards stay immediately visible above the fold */}
        <div
          data-no-phase-swipe="true"
          role="tablist"
          aria-label="Mobile Deck Filters"
          className="flex gap-2 overflow-x-auto pb-0.5 md:hidden"
        >
          {(
            [
              { id: 'all', label: 'All', count: DECK_CARDS.length + SIDE_WORK_ARCHIVE.length },
              { id: 'projects', label: 'Projects', count: trapCards.length },
              { id: 'achievements', label: 'Achievements', count: spellCards.length },
              { id: 'references', label: 'References', count: monsterCards.length },
              { id: 'side', label: 'Side', count: SIDE_WORK_ARCHIVE.length },
            ] as const
          ).map((chip) => {
            const isActive = deckFilter === chip.id
            return (
              <button
                key={chip.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  duelSfx.playHover()
                  onChangeFilter(chip.id)
                }}
                className={`ui-pressable inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-[3px] border px-3 py-1.5 text-xs font-semibold ${
                  isActive
                    ? 'border-[var(--color-text-primary)] bg-[var(--color-action-primary-bg)] text-[var(--color-action-primary-fg)] shadow-xs'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] text-[var(--color-text-secondary)]'
                }`}
              >
                <span>{chip.label}</span>
                <span className="font-mono-tech text-[10px] opacity-75">{chip.count}</span>
              </button>
            )
          })}
        </div>

        {/* Desktop: 4 compact 3D Yu-Gi-Oh! Deck Boxes */}
        <div
          className="hidden grid-cols-2 gap-2.5 sm:gap-3.5 md:grid lg:grid-cols-4"
          role="tablist"
          aria-label="Deck Boxes"
        >
        {(
          [
            {
              id: 'projects',
              title: 'Projects Deck',
              deckTypeLabel: 'TRAP DECK',
              boxCode: 'TRAP',
              countSummary: `${trapCards.length} Trap Cards`,
              tagline: 'Production apps & systems',
              coverSrc: DECK_BOX_COVERS.projects,
              accent: '#a22c6a',
            },
            {
              id: 'achievements',
              title: 'Achievements Deck',
              deckTypeLabel: 'SPELL DECK',
              boxCode: 'SPELL',
              countSummary: `${spellCards.length} Spell Cards`,
              tagline: 'Certifications, CTF & scholarships',
              coverSrc: DECK_BOX_COVERS.achievements,
              accent: '#157766',
            },
            {
              id: 'references',
              title: 'References Deck',
              deckTypeLabel: 'MONSTER DECK',
              boxCode: 'MNSTR',
              countSummary: `${monsterCards.length} Monster Cards`,
              tagline: 'Supervisors, coaches & panelists',
              coverSrc: DECK_BOX_COVERS.references,
              accent: '#b56831',
            },
            {
              id: 'side',
              title: 'Side Deck',
              deckTypeLabel: 'SIDE DECK',
              boxCode: 'SIDE',
              countSummary: `${SIDE_WORK_ARCHIVE.length} Side Cards`,
              tagline: 'Coursework tools & web games',
              coverSrc: DECK_BOX_COVERS.side,
              accent: '#475569',
            },
          ] as const
        ).map((box) => {
          const isActive = deckFilter === box.id
          return (
            <DuelDeckBoxCard
              key={box.id}
              title={box.title}
              deckTypeLabel={box.deckTypeLabel}
              boxCode={box.boxCode}
              countSummary={box.countSummary}
              tagline={box.tagline}
              coverSrc={box.coverSrc}
              accent={box.accent}
              active={isActive}
              compact
              onClick={() => {
                duelSfx.playHover()
                onChangeFilter(isActive ? 'all' : box.id)
              }}
            />
          )
        })}
        </div>
      </div>

      <div id="tour-deck-cards" className="space-y-10 sm:space-y-14">
        {(deckFilter === 'all' || deckFilter === 'projects') &&
          renderDeckShelf('Trap Cards (Projects)', trapCards)}

        {(deckFilter === 'all' || deckFilter === 'achievements') &&
          renderDeckShelf('Spell Cards (Achievements & Scholarships)', spellCards)}

        {(deckFilter === 'all' || deckFilter === 'references') &&
          renderDeckShelf('Monster Cards (Character References)', monsterCards)}

        {(deckFilter === 'all' || deckFilter === 'side') && (
          <section className="space-y-4 border-t border-dashed border-[var(--color-border-hover)] pt-8 sm:space-y-6 sm:pt-10">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-2.5">
              <h2 className="font-editorial text-xl leading-snug text-[var(--color-text-primary)] sm:text-2xl">
                Side Deck: Tools, Coursework &amp; Collaborations
              </h2>
              <div className="flex shrink-0 items-center gap-2 font-mono-tech text-xs text-[var(--color-text-muted)]">
                {isCarouselMode && SIDE_WORK_ARCHIVE.length > 1 && (
                  <span className="text-[10.5px] opacity-80 md:hidden">Swipe →</span>
                )}
                <span>{SIDE_WORK_ARCHIVE.length}</span>
              </div>
            </div>

            <div
              data-no-phase-swipe={isCarouselMode ? 'true' : undefined}
              className={
                isCarouselMode
                  ? '-mx-4 flex flex-nowrap snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:flex-wrap md:justify-center md:gap-6 md:overflow-visible md:px-0 md:pb-0'
                  : 'flex flex-wrap justify-center gap-5 sm:gap-6'
              }
            >
              {SIDE_WORK_ARCHIVE.map((item, idx) => (
                <article
                  key={item.id}
                  className={
                    isCarouselMode
                      ? 'group relative flex w-[min(296px,80vw)] shrink-0 snap-start flex-col overflow-hidden rounded-[2px] border border-[var(--color-border-hover)] bg-[var(--color-surface-elevated)] p-2.5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[var(--color-accent-primary)] hover:shadow-lg md:w-[290px] md:shrink md:snap-align-none lg:w-[300px]'
                      : 'group relative flex w-[min(320px,88vw)] flex-col overflow-hidden rounded-[2px] border border-[var(--color-border-hover)] bg-[var(--color-surface-elevated)] p-2.5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[var(--color-accent-primary)] hover:shadow-lg sm:w-[290px] lg:w-[300px]'
                  }
                >
                  <div className="mb-2 flex items-center justify-between gap-2 rounded-[1px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] px-2.5 py-1">
                    <span className="truncate font-mono-tech text-[10px] font-semibold tracking-wider text-[var(--color-accent-primary)] uppercase">
                      SIDE-{String(idx + 1).padStart(3, '0')}
                    </span>
                    <span className="flex items-center gap-1.5 font-mono-tech text-[10px] text-[var(--color-text-muted)]">
                      <span className="h-2 w-2 rotate-45 rounded-[1px] bg-[var(--color-accent-primary)]" />
                      SIDE DECK
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      duelSfx.playHover()
                      setSideZoomOrigin(captureOriginRect(e.currentTarget))
                      setSideZoomIdx(idx)
                    }}
                    aria-label={`Zoom ${item.title} screenshot`}
                    className="ui-pressable relative aspect-[16/9] w-full cursor-zoom-in overflow-hidden rounded-[1px] border border-[var(--color-border-hover)] bg-[var(--color-surface-muted)] text-left"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                    />
                    <span className="pointer-events-none absolute right-2 top-2 z-10 inline-flex items-center gap-1 rounded-[2px] border border-white/20 bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
                      <Maximize2 className="h-2.5 w-2.5" />
                    </span>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-all duration-500 group-hover:left-[150%]"
                    />
                  </button>

                  <div className="mt-2.5 flex flex-1 flex-col justify-between rounded-[1px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)]/45 p-3">
                    <div>
                      <p className="font-mono-tech text-[10px] text-[var(--color-text-muted)]">
                        {item.role}
                      </p>
                      <h3 className="mt-0.5 text-sm font-semibold text-[var(--color-text-primary)]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                        {item.summary}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-3 border-t border-[var(--color-border-subtle)] pt-2.5">
                      {item.links.map((link) => (
                        <a
                          key={link.url}
                          href={link.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-accent-primary)] hover:underline"
                        >
                          {link.kind === 'github' && <Github className="h-3.5 w-3.5" />}
                          {link.kind === 'live' && <ExternalLink className="h-3.5 w-3.5" />}
                          {link.kind === 'zip' && <Download className="h-3.5 w-3.5" />}
                          <span>{link.label}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      <ZoomLightbox
        open={sideZoomIdx !== null}
        originRect={sideZoomOrigin}
        items={sideLightboxItems}
        initialIndex={sideZoomIdx ?? 0}
        onClose={() => setSideZoomIdx(null)}
      />
    </div>
  )
}

export default DeckSection
