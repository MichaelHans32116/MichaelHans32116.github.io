import React from 'react'

interface TurnBannerOverlayProps {
  leaving: boolean
  theme: 'light' | 'dark'
}

export const TurnBannerOverlay: React.FC<TurnBannerOverlayProps> = ({ leaving, theme }) => {
  return (
    <div
      data-leaving={leaving ? 'true' : 'false'}
      className="ygo-turn-banner pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-center px-6"
    >
      <div className="relative flex w-[min(680px,92vw)] flex-col items-center gap-3 py-5">
        <div
          aria-hidden="true"
          className="ygo-turn-line h-[1.5px] w-full"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, var(--color-accent-primary) 28%, var(--color-accent-bright) 50%, var(--color-accent-primary) 72%, transparent 100%)',
          }}
        />

        <div
          className={`relative flex items-center justify-center overflow-hidden px-6 py-2 ${
            theme === 'light'
              ? 'rounded-[4px] bg-[#0b101d]/76 shadow-[0_14px_34px_rgba(15,23,42,0.34)]'
              : ''
          }`}
        >
          <h1
            className="ygo-turn-text relative select-none whitespace-nowrap text-center text-[clamp(1.75rem,6.6vw,3.6rem)] font-black uppercase tracking-[0.14em]"
            style={{
              fontFamily: 'var(--font-family-card-title)',
              background: 'linear-gradient(180deg, #ffffff 0%, #e2e8f0 48%, #94a3b8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter:
                theme === 'dark'
                  ? 'drop-shadow(0 3px 0 #05070d) drop-shadow(0 0 22px rgba(226,232,240,0.42))'
                  : 'drop-shadow(0 2px 0 rgba(5,7,13,0.9)) drop-shadow(0 6px 18px rgba(0,0,0,0.45))',
            }}
          >
            YOUR TURN!
          </h1>
          <span className="ygo-logo-sheen pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/75 to-transparent blur-[2px]" />
        </div>

        <div
          aria-hidden="true"
          className="ygo-turn-line h-[1.5px] w-full"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, var(--color-accent-primary) 28%, var(--color-accent-bright) 50%, var(--color-accent-primary) 72%, transparent 100%)',
          }}
        />
      </div>
    </div>
  )
}
