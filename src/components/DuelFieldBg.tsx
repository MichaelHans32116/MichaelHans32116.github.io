import React, { useEffect, useState } from 'react'
import cardBackImg from '../cards/back-image-yugioh.jpg'
import adAstraCard from '../cards/mobile/ad-astra.webp'
import buildbidCard from '../cards/mobile/buildbid.webp'
import dostCard from '../cards/mobile/dost-scholar.webp'
import gatepassCard from '../cards/mobile/gatepass.webp'
import hackforgovNationalsCard from '../cards/mobile/hackforgov-nationals.webp'
import insectraCard from '../cards/mobile/insectra.webp'
import adeCard from '../cards/mobile/ref-ade.webp'
import angelicaCard from '../cards/mobile/ref-angelica.webp'
import lyndonCard from '../cards/mobile/ref-lyndon.webp'
import topcitCard from '../cards/mobile/topcit.webp'
import { PortfolioPhase } from '../data'

interface DuelFieldBgProps {
  variant?: 'splash' | 'arena'
  activePhase?: PortfolioPhase
}

const PHASE_GLOW_MAP: Record<PortfolioPhase, string> = {
  standby: 'rgba(59, 130, 246, 0.08)',
  main: 'rgba(15, 118, 110, 0.09)',
  battle: 'rgba(190, 24, 93, 0.085)',
  main2: 'rgba(109, 40, 217, 0.085)',
  end: 'rgba(180, 83, 9, 0.085)',
}

const DESKTOP_MONSTER_X = [310, 476, 642, 808, 974]
const DESKTOP_EMZ_X = [476, 974]
const MOBILE_MONSTER_X = [164, 312, 460]
const MOBILE_EMZ_X = [312]

const MONSTER_SLOT_CARDS: Partial<Record<number, { src: string; label: string }>> = {
  0: { src: lyndonCard, label: 'Lyndon Lauren A. Balois' },
  1: { src: adeCard, label: 'Ade Salsona' },
  3: { src: angelicaCard, label: 'Angelica Evangelista' },
}

const MOBILE_MONSTER_SLOT_CARDS: Partial<Record<number, { src: string; label: string }>> = {
  0: { src: lyndonCard, label: 'Lyndon Lauren A. Balois' },
  1: { src: adeCard, label: 'Ade Salsona' },
  2: { src: angelicaCard, label: 'Angelica Evangelista' },
}

const ST_SLOT_CARDS: Partial<Record<number, { src: string; label: string }>> = {
  0: { src: buildbidCard, label: 'BuildBid Continuous Trap' },
  1: { src: insectraCard, label: 'InsecTra Counter Trap' },
  2: { src: topcitCard, label: 'TOPCIT Continuous Spell' },
  3: { src: hackforgovNationalsCard, label: 'HackForGov 5 Nationals Spell' },
  4: { src: gatepassCard, label: 'Moriroku GatePass Counter Trap' },
}

const MOBILE_ST_SLOT_CARDS: Partial<Record<number, { src: string; label: string }>> = {
  0: { src: buildbidCard, label: 'BuildBid Continuous Trap' },
  1: { src: insectraCard, label: 'InsecTra Counter Trap' },
  2: { src: topcitCard, label: 'TOPCIT Continuous Spell' },
}

const SPLASH_CARD_SRCS = [
  adAstraCard,
  lyndonCard,
  adeCard,
  angelicaCard,
  buildbidCard,
  insectraCard,
  topcitCard,
  hackforgovNationalsCard,
  gatepassCard,
  dostCard,
]

export const DuelFieldBg: React.FC<DuelFieldBgProps> = ({
  variant = 'arena',
  activePhase = 'standby',
}) => {
  const isSplash = variant === 'splash'
  const [cardsReady, setCardsReady] = useState(0)
  const [isCompact, setIsCompact] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(max-width: 767px)').matches
  })

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia('(max-width: 767px)')
    const sync = () => setIsCompact(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (!isSplash || typeof window === 'undefined') return
    let cancelled = false
    const preload = SPLASH_CARD_SRCS.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new window.Image()
          img.decoding = 'sync'
          img.src = src
          if (typeof img.decode === 'function') {
            void img
              .decode()
              .then(() => resolve())
              .catch(() => resolve())
          } else {
            img.onload = () => resolve()
            img.onerror = () => resolve()
          }
        }),
    )
    void Promise.all(preload).then(() => {
      if (!cancelled) {
        setCardsReady((n) => n + 1)
      }
    })
    return () => {
      cancelled = true
    }
  }, [isSplash])

  const slotW = isCompact ? 136 : 132
  const slotH = isCompact ? 192 : 182
  const emzH = isCompact ? 96 : 168
  const arenaRect = isCompact
    ? { x: 8, y: 38, w: 744, h: 726, rx: 14 }
    : { x: 96, y: 84, w: 1248, h: 692, rx: 16 }
  const horizonY = isCompact ? 248 : 210
  const horizonX1 = isCompact ? 16 : 120
  const horizonX2 = isCompact ? 744 : 1320
  const emzY = isCompact ? 198 : 118
  const row0Y = 58
  const row0H = 128
  const row1Y = isCompact ? 318 : 326
  const row2Y = isCompact ? 540 : 540
  const fieldX = isCompact ? 16 : 132
  const deckX = isCompact ? 608 : 1152
  const mmzX = isCompact ? MOBILE_MONSTER_X : DESKTOP_MONSTER_X
  const emzX = isCompact ? MOBILE_EMZ_X : DESKTOP_EMZ_X
  const monsterMap = isCompact ? MOBILE_MONSTER_SLOT_CARDS : MONSTER_SLOT_CARDS
  const stMap = isCompact ? MOBILE_ST_SLOT_CARDS : ST_SLOT_CARDS

  const cx = slotW / 2
  const cy = slotH / 2

  const renderSlotCard = (src: string, opacity = 1) => (
    <g opacity={opacity}>
      <rect
        x="4"
        y="4"
        width={slotW - 8}
        height={slotH - 8}
        rx="2"
        fill="#0b0d12"
        stroke="var(--color-accent-primary)"
        strokeWidth="1.2"
        strokeOpacity="0.65"
      />
      <image
        href={src}
        x="6"
        y="6"
        width={slotW - 12}
        height={slotH - 12}
        preserveAspectRatio="xMidYMid slice"
      />
    </g>
  )

  const cornerMarksD = `M 10 24 L 10 10 L 24 10 M ${slotW - 24} 10 L ${slotW - 10} 10 L ${slotW - 10} 24 M 10 ${slotH - 24} L 10 ${slotH - 10} L 24 ${slotH - 10} M ${slotW - 24} ${slotH - 10} L ${slotW - 10} ${slotH - 10} L ${slotW - 10} ${slotH - 24}`

  const perspectiveClass = isCompact
    ? isSplash
      ? 'duel-field-perspective-mobile opacity-100'
      : 'duel-field-perspective-mobile opacity-[0.34]'
    : isSplash
      ? 'duel-field-perspective opacity-100'
      : 'opacity-[0.36]'

  const maskValue =
    isSplash || isCompact
      ? 'none'
      : 'radial-gradient(ellipse 84% 78% at 50% 49%, rgba(0,0,0,0.95) 34%, transparent 88%)'

  return (
    <div
      aria-hidden="true"
      data-field-mode={isCompact ? 'speed-duel-3x3' : 'master-rule-5x5'}
      data-cards-ready={isSplash ? (cardsReady > 0 ? 'true' : 'false') : undefined}
      style={{ contain: 'layout paint' }}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Subtle Playmat Micro-Dot Grid */}
      <div
        className={`duel-field-grid absolute inset-0 ${
          isSplash ? 'opacity-50' : 'opacity-28'
        }`}
      />

      {/* Ambient Playmat Lighting */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 58% at 50% 45%, var(--color-splash-aura-secondary) 0%, var(--color-splash-aura-primary) 44%, transparent 78%)',
        }}
      />

      {/* Subtle Phase-Tinted Atmosphere on Arena */}
      {!isSplash && (
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{
            background: `radial-gradient(ellipse 68% 52% at 50% 18%, ${PHASE_GLOW_MAP[activePhase]} 0%, transparent 72%)`,
          }}
        />
      )}

      {/* Architectural Yu-Gi-Oh! Duel Field Zones Blueprint */}
      <div
        className={`absolute inset-0 flex items-center justify-center ${perspectiveClass}`}
        style={{
          maskImage: maskValue,
          WebkitMaskImage: maskValue,
        }}
      >
        <svg
          viewBox={isCompact ? '0 0 760 880' : '0 0 1440 860'}
          className={isCompact ? 'h-auto w-[104%] max-w-[500px]' : 'h-full w-full max-w-[1520px]'}
          preserveAspectRatio={isCompact ? 'xMidYMid meet' : 'xMidYMid slice'}
        >
          {/* Outer Arena Framing Lines */}
          <rect
            x={arenaRect.x}
            y={arenaRect.y}
            width={arenaRect.w}
            height={arenaRect.h}
            rx={arenaRect.rx}
            fill="none"
            stroke="var(--color-border-subtle)"
            strokeWidth="1.2"
            strokeDasharray="6 10"
            opacity="0.7"
          />

          {/* Distant Opponent Ghost 3-Zone Row (Mobile Speed Duel semi-side perspective) */}
          {isCompact && (
            <g opacity="0.45">
              {MOBILE_MONSTER_X.map((x) => (
                <g key={`opp-${x}`} transform={`translate(${x}, ${row0Y})`}>
                  <rect
                    x="6"
                    y="0"
                    width={slotW - 12}
                    height={row0H}
                    rx="4"
                    fill="none"
                    stroke="var(--color-zone-monster)"
                    strokeWidth="1.5"
                  />
                  <rect
                    x={cx - 24}
                    y={row0H / 2 - 24}
                    width="48"
                    height="48"
                    rx="2"
                    fill="none"
                    stroke="var(--color-zone-deck)"
                    strokeWidth="0.9"
                    opacity="0.65"
                  />
                </g>
              ))}
            </g>
          )}

          {/* Center Horizon / Field Divider */}
          <line
            x1={horizonX1}
            y1={horizonY}
            x2={horizonX2}
            y2={horizonY}
            stroke={isCompact ? 'var(--color-accent-primary)' : 'var(--color-border-subtle)'}
            strokeWidth={isCompact ? '1.6' : '1'}
            opacity={isCompact ? '0.45' : '0.6'}
          />
          {isCompact && (
            <line
              x1={horizonX1 + 24}
              y1={horizonY + 5}
              x2={horizonX2 - 24}
              y2={horizonY + 5}
              stroke="var(--color-zone-monster)"
              strokeWidth="0.9"
              strokeDasharray="8 6"
              opacity="0.55"
            />
          )}

          {/* Extra Monster Zones (Slots 2 & 4) */}
          {emzX.map((x) => (
            <g key={`emz-${x}`} transform={`translate(${x}, ${emzY})`}>
              <rect
                x="0"
                y="0"
                width={slotW}
                height={emzH}
                rx="4"
                fill="none"
                stroke="var(--color-zone-monster)"
                strokeWidth="1.8"
              />
              <rect
                x="6"
                y="6"
                width={slotW - 12}
                height={emzH - 12}
                rx="2"
                fill="none"
                stroke="var(--color-zone-deck)"
                strokeWidth="0.9"
                strokeDasharray="4 4"
              />
              <path
                d={`M ${cx - 10} ${emzH / 2} L ${cx} ${emzH / 2 - 14} L ${cx + 10} ${emzH / 2} L ${cx} ${emzH / 2 + 14} Z`}
                fill="none"
                stroke="var(--color-zone-monster)"
                strokeWidth="1.2"
              />
            </g>
          ))}

          {/* Field Spell Zone (Left-Top Row): Ad Astra Field Spell on Splash */}
          <g transform={`translate(${fieldX}, ${row1Y})`}>
            <rect
              x="0"
              y="0"
              width={slotW}
              height={slotH}
              rx="4"
              fill="none"
              stroke="var(--color-zone-field)"
              strokeWidth="1.8"
            />
            <circle
              cx={cx}
              cy={cy}
              r={isCompact ? 26 : 30}
              fill="none"
              stroke="var(--color-zone-field)"
              strokeWidth="1.3"
            />
            <path
              d={`M ${cx} ${cy - 32} L ${cx + 9} ${cy - 9} L ${cx + 32} ${cy} L ${cx + 9} ${cy + 9} L ${cx} ${cy + 32} L ${cx - 9} ${cy + 9} L ${cx - 32} ${cy} L ${cx - 9} ${cy - 9} Z`}
              fill="none"
              stroke="var(--color-zone-field)"
              strokeWidth="1.2"
            />
            {isSplash && renderSlotCard(adAstraCard, 1)}
          </g>

          {/* Extra Deck Zone (Left-Bottom Row): Facedown Stack on Splash */}
          <g transform={`translate(${fieldX}, ${row2Y})`}>
            <rect
              x="0"
              y="0"
              width={slotW}
              height={slotH}
              rx="4"
              fill="none"
              stroke="var(--color-zone-deck)"
              strokeWidth="1.8"
            />
            <rect
              x="10"
              y="10"
              width={slotW - 20}
              height={slotH - 20}
              rx="2"
              fill="none"
              stroke="var(--color-zone-deck)"
              strokeWidth="1"
              strokeDasharray="5 4"
            />
            <circle
              cx={cx}
              cy={cy}
              r="18"
              fill="none"
              stroke="var(--color-zone-deck)"
              strokeWidth="1.1"
            />
            {isSplash && (
              <>
                <rect
                  x="8"
                  y="8"
                  width={slotW - 10}
                  height={slotH - 10}
                  rx="2"
                  fill="#171009"
                  stroke="#94a3b8"
                  strokeOpacity="0.35"
                />
                {renderSlotCard(cardBackImg, 0.98)}
              </>
            )}
          </g>

          {/* Center Anchor for Monster + Spell/Trap Rows (5x5 Desktop / 3x3 Speed Duel Mobile) */}
          <g id={isSplash ? 'duel-field-cards-anchor' : undefined}>
            {/* Main Monster Zones */}
            {mmzX.map((x, idx) => {
              const placed = isSplash ? monsterMap[idx] : undefined
              return (
                <g key={`mmz-${x}`} transform={`translate(${x}, ${row1Y})`}>
                  <rect
                    x="0"
                    y="0"
                    width={slotW}
                    height={slotH}
                    rx="4"
                    fill="none"
                    stroke="var(--color-zone-monster)"
                    strokeWidth="1.8"
                  />
                  <path
                    d={cornerMarksD}
                    fill="none"
                    stroke="var(--color-zone-monster)"
                    strokeWidth="1.5"
                  />
                  <rect
                    x={cx - 40}
                    y={cy - 40}
                    width="80"
                    height="80"
                    rx="2"
                    fill="none"
                    stroke="var(--color-zone-monster)"
                    strokeWidth="0.9"
                    opacity="0.7"
                  />
                  {placed && renderSlotCard(placed.src, 0.98)}
                </g>
              )
            })}

            {/* Spell / Trap Zones (+ Left Blue Pendulum & Right Red Pendulum Markers) */}
            {mmzX.map((x, idx) => {
              const placed = isSplash ? stMap[idx] : undefined
              return (
                <g key={`stz-${x}`} transform={`translate(${x}, ${row2Y})`}>
                  <rect
                    x="0"
                    y="0"
                    width={slotW}
                    height={slotH}
                    rx="4"
                    fill="none"
                    stroke="var(--color-zone-spell-trap)"
                    strokeWidth="1.8"
                  />
                  <path
                    d={cornerMarksD}
                    fill="none"
                    stroke="var(--color-zone-spell-trap)"
                    strokeWidth="1.4"
                  />
                  {idx === 0 && (
                    <polygon
                      points={`${cx - 20},${cy} ${cx + 16},${cy - 24} ${cx + 16},${cy + 24}`}
                      fill="none"
                      stroke="var(--color-zone-monster)"
                      strokeWidth="1.6"
                    />
                  )}
                  {idx === mmzX.length - 1 && (
                    <polygon
                      points={`${cx + 20},${cy} ${cx - 16},${cy - 24} ${cx - 16},${cy + 24}`}
                      fill="none"
                      stroke="var(--color-zone-spell-trap)"
                      strokeWidth="1.6"
                    />
                  )}
                  {placed && renderSlotCard(placed.src, 1)}
                </g>
              )
            })}
          </g>

          {/* Graveyard Zone (Right-Top Row) */}
          <g transform={`translate(${deckX}, ${row1Y})`}>
            <rect
              x="0"
              y="0"
              width={slotW}
              height={slotH}
              rx="4"
              fill="none"
              stroke="var(--color-zone-deck)"
              strokeWidth="1.6"
            />
            <circle
              cx={cx}
              cy={cy}
              r={isCompact ? 24 : 28}
              fill="none"
              stroke="var(--color-zone-deck)"
              strokeWidth="1.2"
              strokeDasharray="6 4"
            />
            {isSplash && renderSlotCard(dostCard, 0.85)}
          </g>

          {/* Main Deck Zone (Right-Bottom Row): Starting anchor for the 3D Deck Glide */}
          <g transform={`translate(${deckX}, ${row2Y})`}>
            <rect
              id="duel-main-deck-zone"
              x="0"
              y="0"
              width={slotW}
              height={slotH}
              rx="4"
              fill="none"
              stroke={isSplash ? 'var(--color-accent-primary)' : 'var(--color-zone-deck)'}
              strokeWidth={isSplash ? '2.2' : '1.9'}
              opacity={isSplash ? '0.9' : '1'}
            />
            <rect
              x="8"
              y="8"
              width={slotW - 16}
              height={slotH - 16}
              rx="2"
              fill="none"
              stroke={isSplash ? 'var(--color-accent-primary)' : 'var(--color-zone-deck)'}
              strokeWidth="1.1"
              strokeDasharray={isSplash ? '5 4' : undefined}
              opacity={isSplash ? '0.75' : '1'}
            />
            <ellipse
              cx={cx}
              cy={cy}
              rx={isCompact ? 20 : 22}
              ry={isCompact ? 30 : 34}
              fill="none"
              stroke="var(--color-zone-deck)"
              strokeWidth="1.2"
            />
          </g>
        </svg>
      </div>
    </div>
  )
}
