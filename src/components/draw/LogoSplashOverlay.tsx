import React, { useId } from 'react'

const OUTER_FLAME_POINTS =
  '24,96 76,34 114,56 168,14 218,52 280,10 342,52 392,14 446,56 484,34 536,96 474,116 502,156 402,130 342,162 280,126 218,162 158,130 58,156 86,116'

interface LogoSplashOverlayProps {
  leaving: boolean
  onDismiss: () => void
}

export const LogoSplashOverlay: React.FC<LogoSplashOverlayProps> = ({ leaving, onDismiss }) => {
  const uid = useId().replace(/:/g, '')
  const flameId = `ygo-splash-flame-${uid}`
  const rimId = `ygo-splash-rim-${uid}`
  const silverId = `ygo-splash-silver-${uid}`
  const clipId = `ygo-splash-clip-${uid}`
  const sheenId = `ygo-splash-sheen-${uid}`

  return (
    <div
      onClick={(e) => {
        e.stopPropagation()
        onDismiss()
      }}
      data-leaving={leaving ? 'true' : 'false'}
      role="button"
      tabIndex={0}
      aria-label="Skip opening emblem"
      className="ygo-splash-intro splash-canvas fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center px-6"
    >
      <div className="ygo-logo-enter relative flex flex-col items-center">
        <div className="relative flex items-center justify-center px-6 py-4">
          <svg
            viewBox="0 0 560 170"
            role="img"
            aria-label="Michael Hans"
            className="block h-auto w-[min(460px,86vw)] drop-shadow-[0_14px_26px_rgba(0,0,0,0.42)]"
          >
            <defs>
              <linearGradient id={flameId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="var(--color-brand-flame-top)" />
                <stop offset="55%" stopColor="var(--color-brand-flame-mid)" />
                <stop offset="100%" stopColor="var(--color-brand-flame-dark)" />
              </linearGradient>
              <linearGradient id={rimId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="50%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#64748b" />
              </linearGradient>
              <linearGradient id={silverId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="55%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#cbd5e1" />
              </linearGradient>
              <linearGradient id={sheenId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="35%" stopColor="#ffffff" stopOpacity="0.22" />
                <stop offset="50%" stopColor="#ffffff" stopOpacity="0.78" />
                <stop offset="65%" stopColor="#ffffff" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
              <clipPath id={clipId}>
                <polygon points={OUTER_FLAME_POINTS} />
              </clipPath>
            </defs>
            <polygon
              points={OUTER_FLAME_POINTS}
              fill={`url(#${flameId})`}
              stroke="var(--color-brand-stroke)"
              strokeWidth="8"
              strokeLinejoin="miter"
            />
            <polygon
              points="58,94 98,52 132,68 176,34 220,64 280,28 340,64 384,34 428,68 462,52 502,94 454,110 472,138 394,118 340,144 280,114 220,144 166,118 88,138 106,110"
              fill="none"
              stroke={`url(#${rimId})`}
              strokeWidth="2.4"
              opacity="0.82"
            />
            <text
              x="280"
              y="106"
              textAnchor="middle"
              fontFamily="var(--font-family-card-title)"
              fontSize="43"
              fontWeight="800"
              letterSpacing="2.4"
              fill="rgba(0,0,0,0.65)"
              stroke="#111111"
              strokeWidth="6.5"
              strokeLinejoin="round"
              paintOrder="stroke fill"
              aria-hidden="true"
            >
              MICHAEL HANS
            </text>
            <text
              x="280"
              y="102"
              textAnchor="middle"
              fontFamily="var(--font-family-card-title)"
              fontSize="43"
              fontWeight="800"
              letterSpacing="2.4"
              fill={`url(#${silverId})`}
              stroke="#111111"
              strokeWidth="6.5"
              strokeLinejoin="round"
              paintOrder="stroke fill"
            >
              MICHAEL HANS
            </text>
            <g clipPath={`url(#${clipId})`} aria-hidden="true">
              <g className="ygo-svg-sheen">
                <polygon points="-140,-20 -20,-20 -95,190 -215,190" fill={`url(#${sheenId})`} />
              </g>
            </g>
          </svg>
        </div>
      </div>
    </div>
  )
}
