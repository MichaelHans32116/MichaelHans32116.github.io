import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { Compass, RotateCcw } from 'lucide-react'
import { duelSfx } from './audio'
import { AudioControls } from './components/AudioControls'
import { DuelFieldBg } from './components/DuelFieldBg'
import { MobileHeaderMotion } from './components/MobileHeaderMotion'
import { ThemeFlipButton } from './components/ThemeFlipButton'
import { ThemeFlipOverlay } from './components/ThemeFlipOverlay'
import { YgoBrandEmblem } from './components/YgoBrandEmblem'
import {
  DECK_CARDS,
  DeckCardItem,
  DeckCategory,
  PORTFOLIO_TOUR_KEY,
  PortfolioPhase,
  PROFILE,
  TOUR_STEPS_BY_PHASE,
} from './data'
import { useDuelAudio } from './hooks/useDuelAudio'
import { useIsMobileViewport } from './hooks/useIsMobileViewport'
import { usePhaseSwipe } from './hooks/usePhaseSwipe'
import { useThemeMode } from './hooks/useThemeMode'
import { captureOriginRect, MOTION_DURATION_SEC, MOTION_EASE, OriginRect, prefersReducedMotion } from './motion/tokens'

const DrawPhase = lazy(() => import('./components/draw/DrawPhase'))
const PhaseCardTray = lazy(() => import('./components/tray/PhaseCardTray'))
const MobileBottomNav = lazy(() => import('./components/mobile/MobileBottomNav'))
const MobileHeaderMenu = lazy(() => import('./components/mobile/MobileHeaderMenu'))
const DeckCardModal = lazy(() => import('./components/DeckCardModal'))
const DuelGuideTour = lazy(() => import('./components/walkthrough/DuelGuideTour'))
const HomeSection = lazy(() => import('./sections/HomeSection'))
const DeckSection = lazy(() => import('./sections/DeckSection'))
const ExperienceSection = lazy(() => import('./sections/ExperienceSection'))
const AboutSection = lazy(() => import('./sections/AboutSection'))
const ContactSection = lazy(() => import('./sections/ContactSection'))

const NAV_PHASES: { id: PortfolioPhase; code: string; label: string; banner: string }[] = [
  { id: 'standby', code: 'SP', label: 'Home', banner: 'STANDBY PHASE' },
  { id: 'main', code: 'MP1', label: 'Deck', banner: 'MAIN PHASE 1' },
  { id: 'battle', code: 'BP', label: 'Experience', banner: 'BATTLE PHASE' },
  { id: 'main2', code: 'MP2', label: 'About Me', banner: 'MAIN PHASE 2' },
  { id: 'end', code: 'EP', label: 'Contact', banner: 'END PHASE' },
]

const getPhaseTourKey = (phase: PortfolioPhase) => `${PORTFOLIO_TOUR_KEY}:${phase}`

export function App() {
  const [activeStage, setActiveStage] = useState<'draw' | 'portfolio'>('draw')
  const [activePhase, setActivePhase] = useState<PortfolioPhase>('standby')
  const [deckFilter, setDeckFilter] = useState<DeckCategory>('all')
  const [selectedCardModal, setSelectedCardModal] = useState<{
    item: DeckCardItem
    originRect: OriginRect | null
  } | null>(null)
  const [portfolioTourOpen, setPortfolioTourOpen] = useState(false)
  const [phaseBanner, setPhaseBanner] = useState<{
    code: string
    banner: string
    key: number
  } | null>(null)

  const isMobile = useIsMobileViewport()
  const { theme, themeFlipDir, toggleTheme } = useThemeMode()
  const {
    sfxEnabled,
    bgmMuted,
    bgmVolume,
    bgmMode,
    activeTrackId,
    setActiveTrackId,
    toggleSfx,
    toggleBgmMute,
    changeBgmVolume,
    changeBgmMode,
    selectBgmTrack,
  } = useDuelAudio()

  const phaseContainerRef = useRef<HTMLDivElement>(null)
  const bannerTimerRef = useRef<number | null>(null)

  const handleEnterPortfolio = useCallback(() => {
    duelSfx.leaveSplashStage()
    setActivePhase('standby')
    setActiveStage('portfolio')
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [])

  const handleReplayDraw = useCallback(() => {
    setSelectedCardModal(null)
    setPortfolioTourOpen(false)
    setActiveStage('draw')
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [])

  const switchPhase = useCallback(
    (nextPhase: PortfolioPhase) => {
      setSelectedCardModal(null)
      setPortfolioTourOpen(false)
      setActivePhase(nextPhase)
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
      if (isMobile) {
        if (bannerTimerRef.current) {
          window.clearTimeout(bannerTimerRef.current)
        }
        setPhaseBanner(null)
        return
      }
      const meta = NAV_PHASES.find((p) => p.id === nextPhase)
      if (meta) {
        if (bannerTimerRef.current) {
          window.clearTimeout(bannerTimerRef.current)
        }
        setPhaseBanner({ code: meta.code, banner: meta.banner, key: Date.now() })
        bannerTimerRef.current = window.setTimeout(() => {
          setPhaseBanner(null)
        }, 720)
      }
    },
    [isMobile],
  )

  const currentPhaseIdx = NAV_PHASES.findIndex((p) => p.id === activePhase)

  const stepPortfolioPhase = useCallback(
    (delta: -1 | 1) => {
      const idx = NAV_PHASES.findIndex((p) => p.id === activePhase)
      if (idx === -1) return
      const next = NAV_PHASES[idx + delta]
      if (next) switchPhase(next.id)
    },
    [activePhase, switchPhase],
  )

  const { swipeHint, clearSwipeHint, swipeHandlers } = usePhaseSwipe({
    currentIdx: currentPhaseIdx,
    phases: NAV_PHASES,
    disabled: Boolean(selectedCardModal) || portfolioTourOpen,
    onStep: stepPortfolioPhase,
  })

  const handleSelectPhaseFromTray = useCallback(
    (phase: PortfolioPhase) => {
      clearSwipeHint()
      switchPhase(phase)
    },
    [clearSwipeHint, switchPhase],
  )

  const startPortfolioTour = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('mh-tour-start'))
    }
    setPortfolioTourOpen(true)
  }, [])

  const closePortfolioTour = useCallback(() => {
    setPortfolioTourOpen(false)
    try {
      window.localStorage.setItem(getPhaseTourKey(activePhase), 'done')
    } catch {
      // ignore storage failure
    }
  }, [activePhase])

  useEffect(() => {
    if (!portfolioTourOpen) return
    const onDismissTour = () => closePortfolioTour()
    window.addEventListener('mh-dismiss-tour', onDismissTour)
    return () => window.removeEventListener('mh-dismiss-tour', onDismissTour)
  }, [closePortfolioTour, portfolioTourOpen])

  useEffect(() => {
    if (activeStage !== 'portfolio' || selectedCardModal) return
    const phaseSteps = TOUR_STEPS_BY_PHASE[activePhase]
    if (!phaseSteps || phaseSteps.length === 0) return
    let seen = false
    try {
      seen = window.localStorage.getItem(getPhaseTourKey(activePhase)) === 'done'
    } catch {
      seen = false
    }
    if (seen) return
    const delay = activePhase === 'standby' ? 600 : 680
    const timer = window.setTimeout(() => {
      setPortfolioTourOpen(true)
    }, delay)
    return () => window.clearTimeout(timer)
  }, [activePhase, activeStage, selectedCardModal])

  useEffect(() => {
    return () => {
      if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (activeStage === 'portfolio') {
      duelSfx.setPhaseBgm(activePhase)
      setActiveTrackId(duelSfx.getActiveTrackId())
    }
  }, [activePhase, activeStage, setActiveTrackId])

  useEffect(() => {
    if (activeStage === 'portfolio' && phaseContainerRef.current) {
      if (prefersReducedMotion()) return
      if (isMobile) {
        gsap.fromTo(
          phaseContainerRef.current,
          { opacity: 0 },
          {
            opacity: 1,
            duration: MOTION_DURATION_SEC.fast,
            ease: 'power1.out',
            clearProps: 'opacity',
          },
        )
        return
      }
      gsap.fromTo(
        phaseContainerRef.current,
        { opacity: 0, y: 14, scale: 0.994 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: MOTION_DURATION_SEC.ui,
          ease: MOTION_EASE.gsapOut,
          clearProps: 'transform',
        },
      )
    }
  }, [activePhase, activeStage, isMobile])

  useEffect(() => {
    if (activeStage !== 'portfolio' || activePhase !== 'main') return
    if (prefersReducedMotion()) return
    const slots = document.querySelectorAll('.ygo-deck-slot')
    if (slots.length === 0) return
    gsap.fromTo(
      slots,
      { opacity: 0, y: 18, scale: 0.96 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: MOTION_DURATION_SEC.ui,
        stagger: MOTION_DURATION_SEC.staggerStep,
        ease: MOTION_EASE.gsapOut,
        clearProps: 'transform',
      },
    )
  }, [activePhase, activeStage, deckFilter])

  const trapCards = useMemo(() => DECK_CARDS.filter((c) => c.category === 'projects'), [])
  const spellCards = useMemo(() => DECK_CARDS.filter((c) => c.category === 'achievements'), [])
  const monsterCards = useMemo(() => DECK_CARDS.filter((c) => c.category === 'references'), [])

  const handleOpenCard = useCallback(
    (card: DeckCardItem, originEl?: HTMLElement | null) => {
      duelSfx.playHover()
      setPortfolioTourOpen(false)
      try {
        window.localStorage.setItem(getPhaseTourKey(activePhase), 'done')
      } catch {
        // ignore storage failure
      }
      setSelectedCardModal({
        item: card,
        originRect: captureOriginRect(originEl ?? null),
      })
    },
    [activePhase],
  )

  const handleOpenCardById = useCallback(
    (cardId: string, originEl?: HTMLElement | null) => {
      const found = DECK_CARDS.find((c) => c.id === cardId)
      if (found) {
        handleOpenCard(found, originEl)
      }
    },
    [handleOpenCard],
  )

  if (activeStage === 'draw') {
    return (
      <>
        <ThemeFlipOverlay direction={themeFlipDir} />
        <Suspense fallback={null}>
          <DrawPhase
            onEnterPortfolio={handleEnterPortfolio}
            sfxEnabled={sfxEnabled}
            bgmMuted={bgmMuted}
            bgmVolume={bgmVolume}
            bgmMode={bgmMode}
            activeTrackId={activeTrackId}
            onToggleSfx={toggleSfx}
            onToggleBgmMute={toggleBgmMute}
            onChangeBgmVolume={changeBgmVolume}
            onChangeBgmMode={changeBgmMode}
            onSelectTrack={selectBgmTrack}
            theme={theme}
            onToggleTheme={toggleTheme}
          />
        </Suspense>
      </>
    )
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--color-surface-canvas)] text-[var(--color-text-primary)]">
      <DuelFieldBg variant="arena" />
      <MobileHeaderMotion resetKey={activePhase} />
      <ThemeFlipOverlay direction={themeFlipDir} />

      <Suspense fallback={null}>
        {isMobile ? (
          <MobileBottomNav
            activePhase={activePhase}
            theme={theme}
            onSelectPhase={handleSelectPhaseFromTray}
          />
        ) : (
          <PhaseCardTray
            activePhase={activePhase}
            theme={theme}
            onSelectPhase={handleSelectPhaseFromTray}
            onReplayDraw={handleReplayDraw}
          />
        )}
      </Suspense>

      {swipeHint && (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed top-1/2 z-50 -translate-y-1/2 rounded-[3px] border border-[var(--color-accent-primary)]/70 bg-[var(--color-surface-elevated)]/92 px-3 py-1.5 font-mono-tech text-[11px] font-semibold text-[var(--color-text-primary)] shadow-lg backdrop-blur-md ${
            swipeHint.dir === 'prev' ? 'left-3' : 'right-3'
          }`}
        >
          {swipeHint.dir === 'prev' ? `← ${swipeHint.label}` : `${swipeHint.label} →`}
        </div>
      )}

      {phaseBanner && (
        <div
          key={phaseBanner.key}
          aria-live="polite"
          className="ygo-phase-banner pointer-events-none fixed left-1/2 top-16 z-40 -translate-x-1/2 rounded-[2px] border border-[var(--color-accent-primary)]/60 bg-[var(--color-surface-elevated)]/92 px-5 py-1.5 shadow-md backdrop-blur-md"
        >
          <span className="inline-flex items-center gap-2 font-mono-tech text-[11px] font-semibold tracking-[0.22em] text-[var(--color-text-primary)] uppercase">
            <span className="text-[var(--color-accent-primary)]">{phaseBanner.code}</span>
            <span>{phaseBanner.banner}</span>
          </span>
        </div>
      )}

      <header
        id="portfolio-topbar"
        className="sticky top-0 z-30 border-b border-[var(--color-border-subtle)] bg-[var(--color-surface-canvas)]/92 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2 sm:gap-4 sm:px-8 sm:py-3.5">
          <button
            type="button"
            onClick={() => {
              duelSfx.playHover()
              if (activePhase === 'standby') {
                window.scrollTo({ top: 0, behavior: 'smooth' })
              } else {
                switchPhase('standby')
              }
            }}
            aria-label="Michael Hans Home"
            className="flex min-w-0 items-center text-left transition hover:brightness-105 active:scale-[0.98]"
          >
            <YgoBrandEmblem className="h-7 w-auto sm:h-9" />
          </button>

          <div id="tour-controls" className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {!isMobile && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    duelSfx.playHover()
                    startPortfolioTour()
                  }}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] text-xs font-medium text-[var(--color-text-secondary)] transition hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)] sm:h-auto sm:w-auto sm:gap-1.5 sm:px-3 sm:py-1.5"
                  title="Guided page tour"
                  aria-label="Start guided page tour"
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Tour</span>
                </button>

                <button
                  type="button"
                  onClick={handleReplayDraw}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] text-xs font-medium text-[var(--color-text-secondary)] transition hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)] sm:h-auto sm:w-auto sm:gap-1.5 sm:px-3 sm:py-1.5"
                  title="Return to Draw Phase (DP)"
                  aria-label="Return to Draw Phase"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Pull Card</span>
                </button>
              </>
            )}

            <ThemeFlipButton compact theme={theme} onToggle={toggleTheme} />

            <AudioControls
              compact
              bgmMuted={bgmMuted}
              bgmVolume={bgmVolume}
              bgmMode={bgmMode}
              activeTrackId={activeTrackId}
              sfxEnabled={sfxEnabled}
              onToggleBgmMute={toggleBgmMute}
              onChangeBgmVolume={changeBgmVolume}
              onChangeBgmMode={changeBgmMode}
              onSelectTrack={selectBgmTrack}
              onToggleSfx={toggleSfx}
            />

            {isMobile && (
              <Suspense fallback={null}>
                <MobileHeaderMenu
                  onStartTour={() => {
                    duelSfx.playHover()
                    startPortfolioTour()
                  }}
                  onReplayDraw={handleReplayDraw}
                />
              </Suspense>
            )}
          </div>
        </div>
      </header>

      <main
        {...swipeHandlers}
        className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-8 sm:py-12"
      >
        <div ref={phaseContainerRef}>
          <Suspense fallback={null}>
            {activePhase === 'standby' && (
              <HomeSection
                onOpenCard={handleOpenCardById}
                onGoContact={() => {
                  duelSfx.playHover()
                  switchPhase('end')
                }}
              />
            )}

            {activePhase === 'main' && (
              <DeckSection
                deckFilter={deckFilter}
                onChangeFilter={setDeckFilter}
                onSelectCard={handleOpenCard}
                trapCards={trapCards}
                spellCards={spellCards}
                monsterCards={monsterCards}
              />
            )}

            {activePhase === 'battle' && <ExperienceSection onOpenCard={handleOpenCardById} />}

            {activePhase === 'main2' && <AboutSection />}

            {activePhase === 'end' && <ContactSection />}
          </Suspense>
        </div>
      </main>

      <footer className="relative z-10 border-t border-[var(--color-border-subtle)] py-5 pb-24 sm:py-6 sm:pb-24">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-1.5 px-5 text-center text-xs text-[var(--color-text-muted)] sm:flex-row sm:gap-2 sm:px-8 sm:text-left">
          <span>{PROFILE.fullName}</span>
          <span>@MichaelHans32116 &amp; @hans32116</span>
        </div>
      </footer>

      <Suspense fallback={null}>
        <DeckCardModal
          item={selectedCardModal?.item ?? null}
          originRect={selectedCardModal?.originRect ?? null}
          onClose={() => setSelectedCardModal(null)}
        />
        <DuelGuideTour
          open={portfolioTourOpen}
          steps={TOUR_STEPS_BY_PHASE[activePhase]}
          onClose={closePortfolioTour}
        />
      </Suspense>
    </div>
  )
}

export default App
