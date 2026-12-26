import { useEffect } from 'react'

export type HeaderScroll = {
  y: number
  anchor: number
  direction: number
  hidden: boolean
}

/** Accumulate deliberate scroll movement so small finger jitter does not flicker the header. */
export function advanceHeaderScroll(state: HeaderScroll, nextY: number): HeaderScroll {
  const y = Math.max(0, nextY)
  const delta = y - state.y
  if (y < 40) return { y, anchor: y, direction: 0, hidden: false }
  if (Math.abs(delta) < 2) return { ...state, y }
  const direction = Math.sign(delta)
  const anchor = direction === state.direction ? state.anchor : state.y
  const distance = Math.abs(y - anchor)
  const hidden =
    direction > 0 && y > 64 && distance >= 24
      ? true
      : direction < 0 && distance >= 12
        ? false
        : state.hidden
  return { y, anchor, direction, hidden }
}

interface MobileHeaderMotionProps {
  resetKey: string
}

/** Phone top bar hides smoothly on downward scroll and returns cleanly on upward scroll. */
export function MobileHeaderMotion({ resetKey }: MobileHeaderMotionProps) {
  useEffect(() => {
    const header = document.getElementById('portfolio-topbar')
    if (!header) return

    let state: HeaderScroll = { y: window.scrollY, anchor: window.scrollY, direction: 0, hidden: false }
    let frame = 0

    const syncStickyOffset = (hidden: boolean) => {
      const h = Math.round(header.getBoundingClientRect().height)
      document.documentElement.style.setProperty('--mobile-sticky-top', hidden ? '0px' : `${h}px`)
    }

    const applyHiddenState = (hidden: boolean, animated: boolean) => {
      header.classList.toggle('is-scroll-hidden', hidden)
      header.style.transition = animated
        ? 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease'
        : 'none'
      if (hidden) {
        header.style.transform = 'translateY(-108%)'
        header.style.opacity = '0'
        header.style.pointerEvents = 'none'
      } else {
        header.style.transform = 'translateY(0)'
        header.style.opacity = '1'
        header.style.pointerEvents = ''
      }
      syncStickyOffset(hidden)
    }

    const resetVisible = () => {
      state = { y: Math.max(0, window.scrollY), anchor: Math.max(0, window.scrollY), direction: 0, hidden: false }
      header.classList.remove('is-scroll-hidden')
      header.style.transform = ''
      header.style.transition = ''
      header.style.opacity = ''
      header.style.pointerEvents = ''
      syncStickyOffset(false)
    }

    const update = () => {
      frame = 0
      if (document.body.dataset.tourActive === 'true' || window.innerWidth > 767) {
        resetVisible()
        return
      }

      const rawY = window.scrollY
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      if (rawY <= 0) {
        if (state.hidden) {
          state = { y: 0, anchor: 0, direction: 0, hidden: false }
          applyHiddenState(false, true)
        }
        return
      }
      if (maxScroll > 0 && rawY >= maxScroll - 4 && state.hidden) {
        return
      }

      const nextState = advanceHeaderScroll(state, rawY)
      const hiddenChanged = nextState.hidden !== state.hidden
      state = nextState
      if (hiddenChanged) {
        applyHiddenState(nextState.hidden, true)
      }
    }

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    const reveal = () => {
      state = { y: Math.max(0, window.scrollY), anchor: Math.max(0, window.scrollY), direction: 0, hidden: false }
      applyHiddenState(false, true)
    }

    resetVisible()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('mh-reveal-topbar', reveal)
    header.addEventListener('focusin', reveal)

    return () => {
      window.cancelAnimationFrame(frame)
      resetVisible()
      document.documentElement.style.removeProperty('--mobile-sticky-top')
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('mh-reveal-topbar', reveal)
      header.removeEventListener('focusin', reveal)
    }
  }, [resetKey])

  return null
}

export default MobileHeaderMotion
