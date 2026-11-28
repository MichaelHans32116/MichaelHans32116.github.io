import { Briefcase, Home, Layers, Mail, User } from 'lucide-react'
import { duelSfx } from '../../audio'
import { PortfolioPhase } from '../../data'
import '../../styles/mobile-nav.css'

interface MobileBottomNavProps {
  activePhase: PortfolioPhase
  theme: 'light' | 'dark'
  onSelectPhase: (phase: PortfolioPhase) => void
}

const MOBILE_TABS: {
  id: PortfolioPhase
  label: string
  Icon: typeof Home
}[] = [
  { id: 'standby', label: 'Home', Icon: Home },
  { id: 'main', label: 'Deck', Icon: Layers },
  { id: 'battle', label: 'Work', Icon: Briefcase },
  { id: 'main2', label: 'About', Icon: User },
  { id: 'end', label: 'Contact', Icon: Mail },
]

export function MobileBottomNav({ activePhase, theme, onSelectPhase }: MobileBottomNavProps) {
  const isLight = theme === 'light'

  return (
    <nav
      id="tour-phase-dock"
      aria-label="Mobile Navigation"
      data-no-phase-swipe="true"
      className={`mobile-bottom-nav fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur-md ${
        isLight
          ? 'border-[#cbd5e1] bg-[#ffffff]/96 text-[#181a1f] shadow-[0_-8px_24px_rgba(15,23,42,0.08)]'
          : 'border-[#2c3548] bg-[#0b101d]/96 text-slate-100 shadow-[0_-10px_28px_rgba(0,0,0,0.48)]'
      }`}
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-stretch px-1 pt-1">
        {MOBILE_TABS.map(({ id, label, Icon }) => {
          const isActive = id === activePhase
          return (
            <button
              key={id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => {
                duelSfx.playHover()
                if (isActive) {
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                  window.dispatchEvent(new CustomEvent('mh-reveal-topbar'))
                  return
                }
                onSelectPhase(id)
              }}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-[3px] py-1.5 transition-colors active:scale-95 ${
                isActive
                  ? isLight
                    ? 'text-[#0f172a]'
                    : 'text-[#f8fafc]'
                  : isLight
                    ? 'text-[#647081] hover:text-[#181a1f]'
                    : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className={`mobile-tab-indicator absolute top-0 left-1/2 h-[2px] w-7 -translate-x-1/2 rounded-full ${
                    isLight ? 'bg-[#0f172a]' : 'bg-[#e2e8f0]'
                  }`}
                />
              )}

              <div className="relative flex items-center justify-center">
                <Icon className={`h-[18px] w-[18px] ${isActive ? 'stroke-[2.2]' : 'stroke-[1.75]'}`} />
                {isActive && (
                  <span
                    aria-hidden="true"
                    className={`absolute -right-2 -top-0.5 h-1.5 w-1.5 rotate-45 rounded-[0.5px] ${
                      isLight ? 'bg-[#334155]' : 'bg-[#cbd5e1]'
                    }`}
                  />
                )}
              </div>

              <span className={`text-[10.5px] leading-tight tracking-tight ${isActive ? 'font-semibold' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

export default MobileBottomNav
