import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../motion/tokens'

export function useScrollReveal<T extends HTMLElement = HTMLElement>(threshold = 0.1) {
  const ref = useRef<T | null>(null)
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return true
    return false
  })

  useEffect(() => {
    if (visible) return
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            observer.disconnect()
            break
          }
        }
      },
      { threshold, rootMargin: '0px 0px -36px 0px' },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold, visible])

  return { ref, visible }
}
