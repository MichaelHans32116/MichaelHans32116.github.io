import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ArrowDown, RotateCcw } from 'lucide-react'
import { BgmMode, BgmTrackId, duelSfx } from '../../audio'
import {
  INTERACTION_THRESHOLD,
  MOTION_DURATION_SEC,
  MOTION_EASE,
  prefersReducedMotion,
} from '../../motion/tokens'
import '../../styles/splash.css'
import { AudioControls } from '../AudioControls'
import { DuelFieldBg } from '../DuelFieldBg'
import { backCardUrl, frontCardUrl, HoloYugiohCard } from '../HoloYugiohCard'
import { ThemeFlipButton } from '../ThemeFlipButton'
import { YgoBrandEmblem } from '../YgoBrandEmblem'
import { LifePointsHud } from './LifePointsHud'
import { LogoSplashOverlay } from './LogoSplashOverlay'
import { SummonBurst } from './SummonBurst'
import { TurnBannerOverlay } from './TurnBannerOverlay'

interface DrawPhaseProps {
  onEnterPortfolio: () => void
  sfxEnabled: boolean
  bgmMuted: boolean
  bgmVolume: number
  bgmMode: BgmMode
  activeTrackId: BgmTrackId
  onToggleSfx: () => void
  onToggleBgmMute: () => void
  onChangeBgmVolume: (vol: number) => void
  onChangeBgmMode: (mode: BgmMode) => void
  onSelectTrack: (trackId: BgmTrackId) => void
  theme: 'light' | 'dark'
  onToggleTheme: () => void
}

type DrawStage = 'idle' | 'animating' | 'revealed' | 'entering'
type IntroStep = 'logo' | 'your-turn' | 'gliding' | 'ready'
type PullGestureState = 'none' | 'pulling' | 'ready' | 'tap-hint'

export const DrawPhase: React.FC<DrawPhaseProps> = ({
  onEnterPortfolio,
  sfxEnabled,
  bgmMuted,
  bgmVolume,
  bgmMode,
  activeTrackId,
  onToggleSfx,
  onToggleBgmMute,
  onChangeBgmVolume,
  onChangeBgmMode,
  onSelectTrack,
  theme,
  onToggleTheme,
}) => {
  const [drawStage, setDrawStage] = useState<DrawStage>('idle')
  const [pullGestureState, setPullGestureState] = useState<PullGestureState>('none')
  const [burstKey, setBurstKey] = useState(0)

  const [introStep, setIntroStep] = useState<IntroStep>(() => {
    if (typeof window === 'undefined') return 'logo'
    return prefersReducedMotion() ? 'ready' : 'logo'
  })
  const [logoLeaving, setLogoLeaving] = useState(false)
  const [turnLeaving, setTurnLeaving] = useState(false)
  const [lpValue, setLpValue] = useState(() => {
    if (typeof window === 'undefined') return 8000
    return prefersReducedMotion() ? 8000 : 0
  })

  const rootRef = useRef<HTMLDivElement>(null)
  const deckLayerRef = useRef<HTMLDivElement>(null)
  const deckStageRef = useRef<HTMLDivElement>(null)
  const pulledCardRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLDivElement>(null)
  const revealLayerRef = useRef<HTMLDivElement>(null)
  const popCardRef = useRef<HTMLDivElement>(null)
  const flashSweepRef = useRef<HTMLDivElement>(null)
  const actionsRef = useRef<HTMLDivElement>(null)

  const pointerOriginRef = useRef<{ x: number; y: number } | null>(null)
  const pointerDeltaRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const rawDragDeltaRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 })
  const drawSequenceTimelineRef = useRef<gsap.core.Timeline | null>(null)
  const deckGlideTimelineRef = useRef<gsap.core.Timeline | null>(null)
  const glideStartedRef = useRef(false)
  const logoTimerRef = useRef<number | null>(null)
  const lpStartedRef = useRef(false)

  const dismissLogoSplash = useCallback(() => {
    if (introStep !== 'logo') return
    if (logoTimerRef.current) {
      window.clearTimeout(logoTimerRef.current)
      logoTimerRef.current = null
    }
    setLogoLeaving(true)
    logoTimerRef.current = window.setTimeout(() => {
      setIntroStep((prev) => (prev === 'logo' ? 'your-turn' : prev))
    }, 200)
  }, [introStep])

  useEffect(() => {
    if (introStep !== 'logo') return
    const fadeTimer = window.setTimeout(() => setLogoLeaving(true), 1150)
    const nextTimer = window.setTimeout(() => setIntroStep('your-turn'), 1450)
    return () => {
      window.clearTimeout(fadeTimer)
      window.clearTimeout(nextTimer)
    }
  }, [introStep])

  useEffect(() => {
    if (introStep === 'logo' || lpStartedRef.current) return
    lpStartedRef.current = true
    if (prefersReducedMotion()) {
      setLpValue(8000)
      return
    }
    let raf = 0
    const start = performance.now()
    const duration = 640
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setLpValue(Math.round(8000 * eased))
      if (p < 1) {
        raf = window.requestAnimationFrame(tick)
      }
    }
    raf = window.requestAnimationFrame(tick)
    return () => {
      window.cancelAnimationFrame(raf)
    }
  }, [introStep])

  const computeDeckOriginOffset = useCallback(() => {
    const deckEl = deckStageRef.current
    const slotEl = document.getElementById('duel-main-deck-zone')
    const vw = window.innerWidth
    const vh = window.innerHeight
    const deckRect = deckEl?.getBoundingClientRect()
    const deckCx =
      deckRect && deckRect.width > 0 && deckRect.width < vw * 0.8
        ? deckRect.left + deckRect.width / 2
        : vw / 2
    const deckCy =
      deckRect && deckRect.height > 0 && deckRect.height < vh * 0.8
        ? deckRect.top + deckRect.height / 2
        : vh * 0.45
    const deckW =
      deckRect && deckRect.width > 0 && deckRect.width < vw * 0.8
        ? deckRect.width
        : Math.min(220, vw * 0.49)

    const isCompact = vw < 768
    const sliceScale = Math.max(Math.min(vw, 1520) / 1440, vh / 860) * 1.04
    let targetX = isCompact ? vw * 0.87 : vw / 2 + 498 * sliceScale * 1.02
    let targetY = isCompact ? vh * 0.68 : vh / 2 + 201 * sliceScale * 0.92
    let targetW = isCompact ? vw * 0.16 : 132 * sliceScale

    const minSlotPx = isCompact ? 24 : 30
    if (slotEl) {
      const slotRect = slotEl.getBoundingClientRect()
      if (slotRect.width > minSlotPx && slotRect.height > minSlotPx && slotRect.left > vw * 0.5) {
        targetX = slotRect.left + slotRect.width / 2
        targetY = slotRect.top + slotRect.height / 2
        targetW = slotRect.width
      }
    }

    const minScale = isCompact ? 0.22 : 0.46
    const scale = Math.max(minScale, Math.min(0.76, targetW / Math.max(1, deckW)))
    const scaledW = deckW * scale
    const scaledH = scaledW * (86 / 59)
    const minCenterX = deckCx + vw * (isCompact ? 0.12 : 0.16)
    const maxCenterX = vw - scaledW * 0.52 - 8
    const clampedTargetX = Math.max(minCenterX, Math.min(targetX, maxCenterX))
    const clampedTargetY = Math.max(
      deckCy + vh * (isCompact ? 0.04 : 0.1),
      Math.min(targetY, vh - scaledH * 0.5 - 12),
    )

    return {
      x: clampedTargetX - deckCx,
      y: clampedTargetY - deckCy,
      scale,
    }
  }, [])

  const startDeckGlide = useCallback(() => {
    if (glideStartedRef.current) return
    glideStartedRef.current = true
    setTurnLeaving(true)

    const stageEl = deckStageRef.current
    const hintEl = hintRef.current

    if (prefersReducedMotion() || !stageEl) {
      if (stageEl) gsap.set(stageEl, { clearProps: 'all' })
      if (hintEl) gsap.set(hintEl, { opacity: 1, y: 0 })
      setIntroStep('ready')
      return
    }

    window.setTimeout(() => {
      setIntroStep((prev) => (prev === 'your-turn' ? 'gliding' : prev))
    }, 180)

    deckGlideTimelineRef.current?.kill()
    const currentX = Number(gsap.getProperty(stageEl, 'x')) || 0
    const currentY = Number(gsap.getProperty(stageEl, 'y')) || 0
    const currentScale = Number(gsap.getProperty(stageEl, 'scale')) || 1

    const tl = gsap.timeline({
      onComplete: () => {
        setIntroStep('ready')
        gsap.set(stageEl, { clearProps: 'transform' })
        if (hintEl) {
          gsap.fromTo(
            hintEl,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: MOTION_DURATION_SEC.ui, ease: MOTION_EASE.gsapOut },
          )
        }
      },
    })

    // Curved arc trajectory rather than straight-line translation
    tl.to(stageEl, {
      keyframes: [
        {
          x: currentX * 0.45,
          y: currentY * 0.45 - 52,
          scale: currentScale + (1 - currentScale) * 0.55,
          rotateX: 6,
          rotateZ: -3,
          duration: 0.28,
          ease: 'power2.out',
        },
        {
          x: 0,
          y: 0,
          scale: 1,
          rotateX: 0,
          rotateZ: 0,
          duration: 0.3,
          ease: MOTION_EASE.gsapOut,
        },
      ],
    })

    deckGlideTimelineRef.current = tl
  }, [])

  useLayoutEffect(() => {
    if ((introStep !== 'logo' && introStep !== 'your-turn') || glideStartedRef.current) return
    const stageEl = deckStageRef.current
    const hintEl = hintRef.current
    if (!stageEl) return

    const placeAtDeckSlot = () => {
      if (glideStartedRef.current || !deckStageRef.current) return
      gsap.set(deckStageRef.current, { x: 0, y: 0, scale: 1, rotateX: 0, rotateZ: 0 })
      const origin = computeDeckOriginOffset()
      gsap.set(deckStageRef.current, {
        x: origin.x,
        y: origin.y,
        scale: origin.scale,
        rotateX: 14,
        rotateZ: 4,
        opacity: 1,
      })
    }

    placeAtDeckSlot()
    const rafId = window.requestAnimationFrame(placeAtDeckSlot)
    if (hintEl) {
      gsap.set(hintEl, { opacity: 0, y: 10 })
    }

    let timer: number | undefined
    if (introStep === 'your-turn') {
      timer = window.setTimeout(() => {
        startDeckGlide()
      }, 950)
    }

    return () => {
      window.cancelAnimationFrame(rafId)
      if (timer) window.clearTimeout(timer)
    }
  }, [computeDeckOriginOffset, introStep, startDeckGlide])

  const getPullThreshold = () =>
    Math.min(
      INTERACTION_THRESHOLD.pullDrawMaxPx,
      Math.max(
        INTERACTION_THRESHOLD.pullDrawMinPx,
        window.innerHeight * INTERACTION_THRESHOLD.pullDrawViewportRatio,
      ),
    )

  const runPullAndPopSequence = useCallback(
    (startX = 0, startY = 0, withAnticipation = false) => {
      setDrawStage('animating')
      setPullGestureState('none')
      pointerOriginRef.current = null
      duelSfx.playPull()

      const deckLayer = deckLayerRef.current
      const pulledEl = pulledCardRef.current
      const revealLayer = revealLayerRef.current
      const popEl = popCardRef.current
      const flashEl = flashSweepRef.current
      const actionsEl = actionsRef.current

      if (prefersReducedMotion() || !deckLayer || !pulledEl || !revealLayer || !popEl) {
        duelSfx.playReveal()
        setBurstKey((k) => k + 1)
        setDrawStage('revealed')
        return
      }

      drawSequenceTimelineRef.current?.kill()

      gsap.set(deckLayer, { opacity: 1, scale: 1 })
      gsap.set(pulledEl, {
        x: startX,
        y: startY,
        scaleX: 1,
        scaleY: 1,
        z: startY > 0 ? 24 : 0,
        rotateX: startY > 0 ? -9 : 0,
        rotateZ: startX * 0.05,
        opacity: 1,
      })
      gsap.set(revealLayer, { opacity: 1 })
      gsap.set(popEl, {
        y: window.innerHeight * 0.72,
        scale: 0.74,
        rotateX: 22,
        rotateZ: -3,
        opacity: 0,
      })
      if (flashEl) {
        gsap.set(flashEl, { xPercent: -140, opacity: 0 })
      }
      if (actionsEl) {
        gsap.set(actionsEl, { opacity: 0, y: 12 })
      }

      const tl = gsap.timeline()

      // Anticipation wind-up + subtle squash on click/tap before the downward draw
      if (withAnticipation) {
        tl.to(pulledEl, {
          y: -12,
          scaleX: 1.03,
          scaleY: 0.96,
          duration: MOTION_DURATION_SEC.instant,
          ease: MOTION_EASE.gsapAnticipate,
        })
      }

      tl.to(pulledEl, {
        y: window.innerHeight + 280,
        z: 48,
        scaleX: 0.96,
        scaleY: 1.04,
        rotateX: -14,
        x: startX * 1.35,
        rotateZ: startX >= 0 ? 7 : -7,
        duration: 0.34,
        ease: MOTION_EASE.gsapAnticipate,
      })
        .to(
          deckLayer,
          {
            opacity: 0,
            scale: 0.94,
            duration: 0.18,
            ease: MOTION_EASE.gsapOut,
          },
          '-=0.10',
        )
        .to(popEl, {
          y: 0,
          scale: 1,
          rotateX: 0,
          rotateZ: 0,
          opacity: 1,
          duration: MOTION_DURATION_SEC.cinematic,
          ease: 'back.out(1.6)',
          onStart: () => {
            duelSfx.playReveal()
          },
        })
        .call(
          () => {
            setBurstKey((k) => k + 1)
          },
          undefined,
          '-=0.30',
        )

      if (flashEl) {
        tl.fromTo(
          flashEl,
          { xPercent: -140, opacity: 0.98 },
          { xPercent: 160, opacity: 0, duration: 0.52, ease: MOTION_EASE.gsapOut },
          '-=0.24',
        )
      }

      tl.call(() => {
        setDrawStage('revealed')
        if (actionsRef.current) {
          gsap.to(actionsRef.current, {
            opacity: 1,
            y: 0,
            duration: MOTION_DURATION_SEC.ui,
            ease: MOTION_EASE.gsapOut,
          })
        }
      })

      drawSequenceTimelineRef.current = tl
    },
    [],
  )

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (drawStage !== 'idle' || introStep !== 'ready') return
    duelSfx.unlockAudio()
    pointerOriginRef.current = { x: e.clientX, y: e.clientY }
    pointerDeltaRef.current = { x: 0, y: 0 }
    rawDragDeltaRef.current = { dx: 0, dy: 0 }
    setPullGestureState('pulling')
    e.currentTarget.setPointerCapture(e.pointerId)
    if (pulledCardRef.current) {
      gsap.killTweensOf(pulledCardRef.current)
      gsap.to(pulledCardRef.current, {
        scaleX: 1.02,
        scaleY: 0.97,
        duration: MOTION_DURATION_SEC.instant,
        ease: MOTION_EASE.gsapOut,
      })
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (drawStage !== 'idle' || !pointerOriginRef.current || !pulledCardRef.current) return

    const dx = e.clientX - pointerOriginRef.current.x
    const dy = e.clientY - pointerOriginRef.current.y
    rawDragDeltaRef.current = { dx, dy }
    const maxPull = Math.max(220, window.innerHeight * 0.36)
    const threshold = getPullThreshold()

    const clampedY = Math.max(-18, Math.min(maxPull, dy))
    const clampedX = Math.max(-44, Math.min(44, dx * 0.4))
    const lift = Math.min(1, Math.max(0, clampedY / threshold))
    pointerDeltaRef.current = { x: clampedX, y: clampedY }

    gsap.set(pulledCardRef.current, {
      x: clampedX,
      y: clampedY,
      scaleX: 1,
      scaleY: 1,
      z: lift * 26,
      rotateX: -lift * 10,
      rotateZ: clampedX * 0.06,
    })

    if (clampedY >= threshold) {
      if (pullGestureState !== 'ready') setPullGestureState('ready')
    } else if (pullGestureState !== 'pulling') {
      setPullGestureState('pulling')
    }
  }

  const handlePointerUp = () => {
    if (drawStage !== 'idle' || !pointerOriginRef.current || !pulledCardRef.current) return
    const { x, y } = pointerDeltaRef.current
    const { dx: rawDx, dy: rawDy } = rawDragDeltaRef.current
    const threshold = getPullThreshold()
    pointerOriginRef.current = null

    if (y >= threshold) {
      runPullAndPopSequence(x, y, false)
      return
    }

    // Click or quick tap triggers draw smoothly with anticipation wind-up
    if (Math.hypot(rawDx, rawDy) < INTERACTION_THRESHOLD.clickTapMaxDeltaPx) {
      runPullAndPopSequence(0, 0, true)
      return
    }

    // Partial drag released early: rubber-band spring back
    setPullGestureState('tap-hint')
    gsap.to(pulledCardRef.current, {
      x: 0,
      y: 0,
      scaleX: 1,
      scaleY: 1,
      z: 0,
      rotateX: 0,
      rotateZ: 0,
      duration: 0.42,
      ease: MOTION_EASE.gsapElastic,
    })

    window.setTimeout(() => {
      setPullGestureState((prev) => (prev === 'tap-hint' ? 'none' : prev))
    }, 950)
  }

  const handleEnter = useCallback(() => {
    if (drawStage === 'entering') return
    setDrawStage('entering')
    duelSfx.playHover()

    if (prefersReducedMotion() || !rootRef.current) {
      onEnterPortfolio()
      return
    }

    gsap.to(rootRef.current, {
      opacity: 0,
      duration: MOTION_DURATION_SEC.fast,
      ease: MOTION_EASE.gsapInOut,
      onComplete: onEnterPortfolio,
    })
  }, [drawStage, onEnterPortfolio])

  const handlePullAgain = useCallback(() => {
    drawSequenceTimelineRef.current?.kill()
    duelSfx.playHover()
    setBurstKey(0)
    setPullGestureState('none')
    pointerOriginRef.current = null
    pointerDeltaRef.current = { x: 0, y: 0 }
    rawDragDeltaRef.current = { dx: 0, dy: 0 }

    const els = [
      deckLayerRef.current,
      deckStageRef.current,
      pulledCardRef.current,
      hintRef.current,
      revealLayerRef.current,
      popCardRef.current,
      flashSweepRef.current,
      actionsRef.current,
    ].filter(Boolean)
    if (els.length > 0) {
      gsap.killTweensOf(els)
      gsap.set(els, { clearProps: 'all' })
    }
    setIntroStep('ready')
    setDrawStage('idle')
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (introStep === 'logo') {
        if (e.code === 'Escape' || e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault()
          dismissLogoSplash()
        }
        return
      }
      if (introStep === 'your-turn') {
        if (e.code === 'Escape' || e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault()
          startDeckGlide()
        }
        return
      }
      if (introStep === 'gliding') {
        if (e.code === 'Escape' || e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault()
          deckGlideTimelineRef.current?.progress(1)
        }
        return
      }
      if (
        introStep === 'ready' &&
        drawStage === 'idle' &&
        (e.code === 'ArrowDown' || e.code === 'Space' || e.code === 'Enter')
      ) {
        e.preventDefault()
        duelSfx.unlockAudio()
        runPullAndPopSequence(0, 0, true)
      } else if (drawStage === 'animating' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault()
        drawSequenceTimelineRef.current?.progress(1)
      } else if (drawStage === 'revealed' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault()
        handleEnter()
      } else if (e.code === 'Escape') {
        e.preventDefault()
        onEnterPortfolio()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dismissLogoSplash, drawStage, handleEnter, introStep, onEnterPortfolio, runPullAndPopSequence, startDeckGlide])

  useEffect(() => {
    duelSfx.enterSplashStage()
    const unlock = () => {
      duelSfx.unlockAudio()
    }
    window.addEventListener('pointerdown', unlock, { passive: true })
    window.addEventListener('touchstart', unlock, { passive: true })
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('touchstart', unlock)
      window.removeEventListener('keydown', unlock)
      if (logoTimerRef.current) window.clearTimeout(logoTimerRef.current)
      drawSequenceTimelineRef.current?.kill()
      deckGlideTimelineRef.current?.kill()
    }
  }, [])

  return (
    <div
      ref={rootRef}
      onClick={() => {
        if (introStep === 'logo') {
          dismissLogoSplash()
          return
        }
        if (introStep === 'your-turn') {
          startDeckGlide()
          return
        }
        if (introStep === 'gliding') {
          deckGlideTimelineRef.current?.progress(1)
          return
        }
        if (drawStage === 'animating') {
          drawSequenceTimelineRef.current?.progress(1)
          return
        }
        if (drawStage === 'revealed') {
          handleEnter()
        }
      }}
      className={`splash-canvas relative h-[100dvh] w-full overflow-hidden select-none ${
        drawStage === 'revealed' || drawStage === 'animating' || introStep !== 'ready'
          ? 'cursor-pointer'
          : ''
      }`}
    >
      <DuelFieldBg variant="splash" />

      {introStep === 'logo' && (
        <LogoSplashOverlay leaving={logoLeaving} onDismiss={dismissLogoSplash} />
      )}

      {introStep === 'your-turn' && (
        <TurnBannerOverlay leaving={turnLeaving} theme={theme} />
      )}

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          duelSfx.playHover()
          if (introStep === 'logo') dismissLogoSplash()
          else if (introStep === 'your-turn') startDeckGlide()
          else if (introStep === 'gliding') deckGlideTimelineRef.current?.progress(1)
        }}
        aria-label="Michael Hans"
        className="ui-pressable absolute left-4 top-3.5 z-[60] flex items-center text-left hover:brightness-105 sm:left-8 sm:top-5"
      >
        <YgoBrandEmblem />
      </button>

      <div
        className="absolute right-4 top-3.5 z-40 flex items-center gap-1.5 sm:right-7 sm:top-5 sm:gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <ThemeFlipButton theme={theme} onToggle={onToggleTheme} />

        <AudioControls
          bgmMuted={bgmMuted}
          bgmVolume={bgmVolume}
          bgmMode={bgmMode}
          activeTrackId={activeTrackId}
          sfxEnabled={sfxEnabled}
          onToggleBgmMute={onToggleBgmMute}
          onChangeBgmVolume={onChangeBgmVolume}
          onChangeBgmMode={onChangeBgmMode}
          onSelectTrack={onSelectTrack}
          onToggleSfx={onToggleSfx}
        />

        {drawStage === 'idle' && (
          <button
            type="button"
            onClick={() => {
              duelSfx.playHover()
              onEnterPortfolio()
            }}
            className="ui-pressable rounded-[3px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] px-3 py-2 text-[11px] font-medium text-[var(--color-text-secondary)] shadow-sm hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)] sm:px-3.5 sm:py-2 sm:text-xs"
          >
            <span className="sm:hidden">Skip →</span>
            <span className="hidden sm:inline">Skip intro →</span>
          </button>
        )}
      </div>

      {introStep !== 'logo' && drawStage !== 'entering' && <LifePointsHud lpValue={lpValue} />}

      <div
        ref={deckLayerRef}
        className={`absolute inset-0 z-10 flex flex-col items-center justify-center px-6 pt-16 pb-10 sm:px-4 sm:pb-8 ${
          drawStage === 'revealed' || drawStage === 'entering' ? 'pointer-events-none opacity-0' : ''
        }`}
      >
        <div
          id="tour-splash-deck"
          ref={deckStageRef}
          className="relative aspect-[59/86] w-[min(210px,52vw,calc(42dvh*59/86))] sm:w-[min(220px,49vw,calc(44dvh*59/86))]"
          style={{ perspective: '1150px' }}
        >
          <div
            className="relative h-full w-full"
            style={{
              transform: 'rotateX(24deg)',
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[4px] bg-black/35 blur-lg"
              style={{
                transform: 'translateZ(-24px) translateY(10px) scale(0.98)',
              }}
            />

            {[9, 8, 7, 6, 5, 4, 3, 2, 1].map((layer) => (
              <div
                key={layer}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2px] border-b border-[#d6b77b]/35 bg-[#1a130b]"
                style={{
                  transform: `translateZ(${-layer * 2.3}px)`,
                  opacity: 0.98 - layer * 0.03,
                }}
              >
                <img
                  src={backCardUrl}
                  alt=""
                  className="h-full w-full object-cover brightness-90"
                  draggable={false}
                />
              </div>
            ))}

            <div
              ref={pulledCardRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              role="button"
              tabIndex={drawStage === 'idle' && introStep === 'ready' ? 0 : -1}
              aria-label="Tap or pull card downward to draw"
              className={`relative z-10 h-full w-full touch-none overflow-hidden rounded-[2px] shadow-[0_14px_26px_-10px_rgba(0,0,0,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-primary)] ${
                introStep === 'ready' ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
              }`}
            >
              <img
                src={backCardUrl}
                alt="Yu-Gi-Oh Card Back"
                className="h-full w-full object-cover"
                draggable={false}
              />
              {(pullGestureState === 'pulling' || pullGestureState === 'ready') && (
                <div
                  aria-hidden="true"
                  className="pull-deck-shine pointer-events-none absolute inset-0 z-20"
                />
              )}
            </div>
          </div>
        </div>

        <div
          ref={hintRef}
          className={`pointer-events-none mt-5 flex flex-col items-center text-center transition-opacity duration-200 sm:mt-7 ${
            drawStage === 'animating' ? 'opacity-0' : ''
          }`}
        >
          <div className="inline-flex items-center gap-2.5 rounded-[3px] border border-sky-300/65 bg-[#0b101d]/96 px-4 py-2 text-white shadow-[0_12px_28px_rgba(0,0,0,0.68)] sm:gap-3 sm:px-5 sm:py-2.5">
            <ArrowDown
              className={`pull-arrow-bounce h-5 w-5 shrink-0 stroke-[2.5] transition-colors sm:h-6 sm:w-6 ${
                pullGestureState === 'ready' ? 'text-sky-300' : 'text-white'
              }`}
            />
            <p
              className={`text-sm font-bold tracking-wide transition-colors sm:text-lg ${
                pullGestureState === 'ready' ? 'text-sky-300' : 'text-white'
              }`}
            >
              {pullGestureState === 'ready'
                ? 'Release to draw!'
                : pullGestureState === 'tap-hint'
                ? 'Pull farther or tap'
                : 'Tap or pull card'}
            </p>
          </div>
        </div>
      </div>

      <div
        ref={revealLayerRef}
        style={{ perspective: 1200 }}
        className={`absolute inset-0 z-20 flex items-center justify-center px-6 pt-16 pb-24 sm:px-4 sm:pb-16 ${
          drawStage === 'idle' ? 'pointer-events-none opacity-0' : ''
        }`}
      >
        <div
          ref={popCardRef}
          className="relative aspect-[59/86] w-[min(268px,62vw,calc(54dvh*59/86))] sm:w-[min(280px,68vw,calc(58dvh*59/86))]"
        >
          <SummonBurst burstKey={burstKey} />

          <div className="relative z-10 h-full w-full overflow-hidden rounded-[2px]">
            {drawStage === 'revealed' || drawStage === 'entering' ? (
              <HoloYugiohCard flippable={false} />
            ) : (
              <div className="h-full w-full overflow-hidden rounded-[2px] shadow-[0_24px_60px_-14px_rgba(0,0,0,0.48)]">
                <img
                  src={frontCardUrl}
                  alt="Michael Hans Magbojos Card"
                  className="h-[103%] w-full object-cover object-top"
                  draggable={false}
                />
              </div>
            )}

            <div
              ref={flashSweepRef}
              aria-hidden="true"
              className="draw-flash-sweep pointer-events-none absolute inset-0 z-30"
            />
          </div>
        </div>

        <div
          ref={actionsRef}
          className={`absolute inset-x-0 bottom-6 z-30 flex flex-col items-center gap-2.5 px-4 sm:bottom-7 sm:gap-3 ${
            drawStage === 'revealed' ? 'pointer-events-auto' : 'pointer-events-none opacity-0'
          }`}
        >
          <p className="pointer-events-none rounded-[3px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)]/95 px-3 py-1 text-xs font-medium tracking-wide text-[var(--color-text-primary)] shadow-sm">
            Click anywhere to continue
          </p>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              handlePullAgain()
            }}
            className="ui-pressable inline-flex min-h-[38px] items-center gap-1.5 rounded-[3px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] px-4 py-2 text-xs font-medium text-[var(--color-text-secondary)] shadow-sm hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Pull again</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default DrawPhase
