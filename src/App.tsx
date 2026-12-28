import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { Compass, RotateCcw } from 'lucide-react'
import { duelSfx } from './audio'
import { AudioControls } from './components/AudioControls'
import { DuelFieldBg } from './components/DuelFieldBg'
import { MobileHeaderMotion } from './components/MobileHeaderMotion'
import { ThemeFlipButton } from './components/ThemeFlipButton'
import { ThemeFlipOverlay } from './components/ThemeFlipOverlay'
import { IrisRevealOverlay, IrisRevealState } from './components/tray/IrisRevealOverlay'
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
const TourPromptModal = lazy(() => import('./components/walkthrough/TourPromptModal'))
const HomeSection = lazy(() => import('./sections/HomeSection'))
const DeckSection = lazy(() => import('./sections/DeckSection'))
const ExperienceSection = lazy(() => import('./sections/ExperienceSection'))
const AboutSection = lazy(() => import('./sections/AboutSection'))
const ContactSection = lazy(() => import('./sections/ContactSection'))

const TOUR_PROMPT_KEY = 'mh-portfolio-tour-prompt-v1'

const NAV_PHASES: {
  id: PortfolioPhase
  code: string
  label: string
  shortLabel: string
  hash: string
  banner: string
}[] = [
  { id: 'standby', code: 'SP', label: 'Home', shortLabel: 'Home', hash: 'home', banner: 'STANDBY PHASE' },
  { id: 'main', code: 'MP1', label: 'Deck', shortLabel: 'Deck', hash: 'deck', banner: 'MAIN PHASE 1' },
  { id: 'battle', code: 'BP', label: 'Experience', shortLabel: 'Experience', hash: 'experience', banner: 'BATTLE PHASE' },
  { id: 'main2', code: 'MP2', label: 'About Me', shortLabel: 'About', hash: 'about', banner: 'MAIN PHASE 2' },
  { id: 'end', code: 'EP', label: 'Contact', shortLabel: 'Contact', hash: 'contact', banner: 'END PHASE' },
]

const getPhaseTourKey = (phase: PortfolioPhase) => `${PORTFOLIO_TOUR_KEY}:${phase}`

interface ParsedHash {
  phase: PortfolioPhase
  deckFilter?: DeckCategory
  cardId?: string
}

function parsePortfolioHash(rawHash: string): ParsedHash | null {
  const cleaned = rawHash.replace(/^#\/?/, '').trim().toLowerCase()
  if (!cleaned) return null
  if (cleaned === 'home' || cleaned === 'standby') return { phase: 'standby' }
  if (cleaned === 'deck') return { phase: 'main', deckFilter: 'all' }
  if (cleaned.startsWith('deck/')) {
    const sub = cleaned.slice(5)
    if (sub === 'all' || sub === 'projects' || sub === 'achievements' || sub === 'references' || sub === 'side') {
      return { phase: 'main', deckFilter: sub }
    }
    return { phase: 'main', deckFilter: 'all' }
  }
  if (cleaned === 'experience' || cleaned === 'work') return { phase: 'battle' }
  if (cleaned === 'about') return { phase: 'main2' }
  if (cleaned === 'contact') return { phase: 'end' }
  if (cleaned.startsWith('card/')) {
    const cardId = cleaned.slice(5)
    const found = DECK_CARDS.find((c) => c.id.toLowerCase() === cardId)
    if (found) return { phase: 'main', deckFilter: found.category, cardId: found.id }
  }
  return null
}

function formatPortfolioHash(phase: PortfolioPhase, deckFilter?: DeckCategory): string {
  if (phase === 'main' && deckFilter && deckFilter !== 'all') {
    return `#deck/${deckFilter}`
  }
  const meta = NAV_PHASES.find((p) => p.id === phase)
  return `#${meta?.hash ?? 'home'}`
}

export function App() {
  const initialHashRef = useRef<ParsedHash | null>(
    typeof window !== 'undefined' ? parsePortfolioHash(window.location.hash) : null,
  )

  const [activeStage, setActiveStage] = useState<'draw' | 'portfolio'>(() =>
    initialHashRef.current ? 'portfolio' : 'draw',
  )
  const [activePhase, setActivePhase] = useState<PortfolioPhase>(
    () => initialHashRef.current?.phase ?? 'standby',
  )
  const [deckFilter, setDeckFilter] = useState<DeckCategory>(
    () => initialHashRef.current?.deckFilter ?? 'all',
  )
  const [selectedCardModal, setSelectedCardModal] = useState<{
    item: DeckCardItem
    originRect: OriginRect | null
  } | null>(() => {
    const cid = initialHashRef.current?.cardId
    if (!cid) return null
    const found = DECK_CARDS.find((c) => c.id === cid)
    return found ? { item: found, originRect: null } : null
  })
  const [tourPromptOpen, setTourPromptOpen] = useState(false)
  const [portfolioTourOpen, setPortfolioTourOpen] = useState(false)
  const [irisTransition, setIrisTransition] = useState<IrisRevealState | null>(null)
  const [phaseBanner, setPhaseBanner] = useState<{
    code: string
    banner: string
    key: number
  } | null>(null)

  const enteredViaHashRef = useRef(Boolean(initialHashRef.current))
  const isMobile = useIsMobileViewport()
  const { theme, themeFlipDir, themeFlipKey, toggleTheme } = useThemeMode()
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

  const syncHash = useCallback((phase: PortfolioPhase, nextDeckFilter?: DeckCategory) => {
    if (typeof window === 'undefined') return
    const nextHash = formatPortfolioHash(phase, nextDeckFilter)
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash)
    }
  }, [])

  const handleEnterPortfolio = useCallback(() => {
    duelSfx.leaveSplashStage()
    enteredViaHashRef.current = false
    setActivePhase('standby')
    setActiveStage('portfolio')
    syncHash('standby')
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [syncHash])

  const handleReplayDraw = useCallback(() => {
    setSelectedCardModal(null)
    setPortfolioTourOpen(false)
    setTourPromptOpen(false)
    setActiveStage('draw')
    if (typeof window !== 'undefined' && window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [])

  const switchPhase = useCallback(
    (nextPhase: PortfolioPhase, nextDeckFilter?: DeckCategory) => {
      setSelectedCardModal(null)
      setPortfolioTourOpen(false)
      setTourPromptOpen(false)
      if (nextDeckFilter) {
        setDeckFilter(nextDeckFilter)
      }
      setActivePhase(nextPhase)
      syncHash(nextPhase, nextDeckFilter ?? (nextPhase === 'main' ? deckFilter : undefined))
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
    [deckFilter, isMobile, syncHash],
  )

  const handleChangeDeckFilter = useCallback(
    (next: DeckCategory) => {
      setDeckFilter(next)
      if (activePhase === 'main') {
        syncHash('main', next)
      }
    },
    [activePhase, syncHash],
  )

  const navigateWithIris = useCallback(
    (nextPhase: PortfolioPhase, nextDeckFilter?: DeckCategory) => {
      if (prefersReducedMotion()) {
        switchPhase(nextPhase, nextDeckFilter)
        return
      }
      setIrisTransition({ phase: nextPhase, deckFilter: nextDeckFilter, key: Date.now() })
    },
    [switchPhase],
  )

  const handleOpenDeckCategory = useCallback(
    (category: DeckCategory) => {
      navigateWithIris('main', category)
    },
    [navigateWithIris],
  )

  const handleIrisCommit = useCallback(
    (phase: PortfolioPhase, nextDeckFilter?: DeckCategory) => {
      switchPhase(phase, nextDeckFilter)
    },
    [switchPhase],
  )

  const handleIrisDone = useCallback(() => {
    setIrisTransition(null)
  }, [])

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parsePortfolioHash(window.location.hash)
      if (!parsed) return
      enteredViaHashRef.current = true
      setActiveStage('portfolio')
      setActivePhase(parsed.phase)
      if (parsed.deckFilter) setDeckFilter(parsed.deckFilter)
      if (parsed.cardId) {
        const found = DECK_CARDS.find((c) => c.id === parsed.cardId)
        setSelectedCardModal(found ? { item: found, originRect: null } : null)
      } else {
        setSelectedCardModal(null)
      }
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  // Keyboard shortcuts 1-5 on desktop when not typing or inside modals
  useEffect(() => {
    if (activeStage !== 'portfolio') return
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
      if (selectedCardModal || portfolioTourOpen || tourPromptOpen) return
      const target = e.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return
      const idx = Number(e.key) - 1
      if (idx >= 0 && idx < NAV_PHASES.length) {
        const targetPhase = NAV_PHASES[idx].id
        if (targetPhase !== activePhase) {
          duelSfx.playHover()
          navigateWithIris(targetPhase)
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activePhase, activeStage, navigateWithIris, portfolioTourOpen, selectedCardModal, tourPromptOpen])

  const currentPhaseIdx = NAV_PHASES.findIndex((p) => p.id === activePhase)

  const stepPortfolioPhase = useCallback(
    (delta: -1 | 1) => {
      const idx = NAV_PHASES.findIndex((p) => p.id === activePhase)
      if (idx === -1) return
      const next = NAV_PHASES[idx + delta]
      if (next) navigateWithIris(next.id)
    },
    [activePhase, navigateWithIris],
  )

  const { swipeHint, clearSwipeHint, swipeHandlers } = usePhaseSwipe({
    currentIdx: currentPhaseIdx,
    phases: NAV_PHASES,
    disabled: Boolean(selectedCardModal) || portfolioTourOpen || tourPromptOpen,
    onStep: stepPortfolioPhase,
  })

  const handleSelectPhaseFromTray = useCallback(
    (phase: PortfolioPhase) => {
      clearSwipeHint()
      switchPhase(phase)
    },
    [clearSwipeHint, switchPhase],
  )

  const handleSelectPhaseFromMobile = useCallback(
    (phase: PortfolioPhase) => {
      clearSwipeHint()
      navigateWithIris(phase)
    },
    [clearSwipeHint, navigateWithIris],
  )

  const startPortfolioTour = useCallback(() => {
    setTourPromptOpen(false)
    try {
      window.localStorage.setItem(TOUR_PROMPT_KEY, 'accepted')
    } catch {
      // ignore storage failure
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('mh-tour-start'))
    }
    setPortfolioTourOpen(true)
  }, [])

  const declineTourPrompt = useCallback(() => {
    setTourPromptOpen(false)
    try {
      window.localStorage.setItem(TOUR_PROMPT_KEY, 'dismissed')
      window.localStorage.setItem(getPhaseTourKey('standby'), 'done')
    } catch {
      // ignore storage failure
    }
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

  // Opt-in tour prompt on first normal visit; per-phase auto-tour only if user accepted tour
  useEffect(() => {
    if (activeStage !== 'portfolio' || selectedCardModal || portfolioTourOpen || tourPromptOpen) return
    if (enteredViaHashRef.current) return

    let promptState: string | null = null
    let phaseSeen = false
    try {
      promptState = window.localStorage.getItem(TOUR_PROMPT_KEY)
      phaseSeen = window.localStorage.getItem(getPhaseTourKey(activePhase)) === 'done'
    } catch {
      return
    }

    if (activePhase === 'standby' && !promptState && !phaseSeen) {
      const timer = window.setTimeout(() => {
        setTourPromptOpen(true)
      }, 480)
      return () => window.clearTimeout(timer)
    }

    if (promptState !== 'accepted' || phaseSeen) return
    const phaseSteps = TOUR_STEPS_BY_PHASE[activePhase]
    if (!phaseSteps || phaseSteps.length === 0) return

    const timer = window.setTimeout(() => {
      setPortfolioTourOpen(true)
    }, 640)
    return () => window.clearTimeout(timer)
  }, [activePhase, activeStage, portfolioTourOpen, selectedCardModal, tourPromptOpen])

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

  const modalSiblingList = useMemo(() => {
    if (!selectedCardModal) return []
    const cat = selectedCardModal.item.category
    if (cat === 'projects') return trapCards
    if (cat === 'achievements') return spellCards
    return monsterCards
  }, [monsterCards, selectedCardModal, spellCards, trapCards])

  const modalCardIdx = selectedCardModal
    ? modalSiblingList.findIndex((c) => c.id === selectedCardModal.item.id)
    : -1

  const handleStepModalCard = useCallback(
    (delta: -1 | 1) => {
      if (modalSiblingList.length <= 1 || modalCardIdx === -1) return
      const nextIdx = (modalCardIdx + delta + modalSiblingList.length) % modalSiblingList.length
      const nextCard = modalSiblingList[nextIdx]
      if (nextCard) {
        duelSfx.playFlip()
        setSelectedCardModal({ item: nextCard, originRect: null })
      }
    },
    [modalCardIdx, modalSiblingList],
  )

  const handleOpenCard = useCallback(
    (card: DeckCardItem, originEl?: HTMLElement | null) => {
      duelSfx.playHover()
      setPortfolioTourOpen(false)
      setTourPromptOpen(false)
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
        <ThemeFlipOverlay direction={themeFlipDir} flipKey={themeFlipKey} />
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
      <DuelFieldBg variant="arena" activePhase={activePhase} />
      <MobileHeaderMotion resetKey={activePhase} />
      <ThemeFlipOverlay direction={themeFlipDir} flipKey={themeFlipKey} />
      <IrisRevealOverlay
        transition={irisTransition}
        isLight={theme === 'light'}
        onCommit={handleIrisCommit}
        onDone={handleIrisDone}
      />

      <Suspense fallback={null}>
        {isMobile ? (
          <MobileBottomNav
            activePhase={activePhase}
            theme={theme}
            onSelectPhase={handleSelectPhaseFromMobile}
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
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2 sm:gap-4 sm:px-8 sm:py-3">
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
            className="flex min-w-0 shrink-0 items-center text-left transition hover:brightness-105 active:scale-[0.98]"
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
                onOpenDeckCategory={handleOpenDeckCategory}
                onGoContact={() => {
                  duelSfx.playHover()
                  navigateWithIris('end')
                }}
              />
            )}

            {activePhase === 'main' && (
              <DeckSection
                deckFilter={deckFilter}
                onChangeFilter={handleChangeDeckFilter}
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
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-1.5 px-5 text-center text-xs text-[var(--color-text-muted)] sm:flex-row sm:gap-2 sm:px-8 sm:text-left sm:text-[13px]">
          <span>{PROFILE.fullName}</span>
          <span>@MichaelHans32116 &amp; @hans32116</span>
        </div>
      </footer>

      <Suspense fallback={null}>
        <DeckCardModal
          item={selectedCardModal?.item ?? null}
          originRect={selectedCardModal?.originRect ?? null}
          onClose={() => setSelectedCardModal(null)}
          onStepCard={modalSiblingList.length > 1 ? handleStepModalCard : undefined}
          cardPositionLabel={
            modalCardIdx >= 0 && modalSiblingList.length > 1
              ? `${modalCardIdx + 1} / ${modalSiblingList.length}`
              : undefined
          }
        />
        <TourPromptModal
          open={tourPromptOpen}
          onAccept={startPortfolioTour}
          onDecline={declineTourPrompt}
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
