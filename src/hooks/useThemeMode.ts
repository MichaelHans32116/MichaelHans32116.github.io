import { useCallback, useEffect, useRef, useState } from 'react'
import { duelSfx } from '../audio'

export type ThemeMode = 'light' | 'dark'
export type ThemeFlipDirection = 'to-dark' | 'to-light' | null

export function useThemeMode() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'light'
    try {
      return window.localStorage.getItem('mh-theme') === 'dark' ? 'dark' : 'light'
    } catch {
      return 'light'
    }
  })
  const [themeFlipDir, setThemeFlipDir] = useState<ThemeFlipDirection>(null)
  const [themeFlipKey, setThemeFlipKey] = useState(0)

  const swapTimerRef = useRef<number | null>(null)
  const endTimerRef = useRef<number | null>(null)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.classList.toggle('dark', theme === 'dark')
    try {
      window.localStorage.setItem('mh-theme', theme)
    } catch {
      // ignore storage failure
    }
  }, [theme])

  useEffect(() => {
    return () => {
      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current)
      if (endTimerRef.current) window.clearTimeout(endTimerRef.current)
    }
  }, [])

  const toggleTheme = useCallback(() => {
    duelSfx.playFlip()
    const nextTheme: ThemeMode = theme === 'light' ? 'dark' : 'light'
    const nextDir: ThemeFlipDirection = nextTheme === 'dark' ? 'to-dark' : 'to-light'
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      setTheme(nextTheme)
      return
    }

    if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current)
    if (endTimerRef.current) window.clearTimeout(endTimerRef.current)

    setThemeFlipDir(nextDir)
    setThemeFlipKey((k) => k + 1)
    swapTimerRef.current = window.setTimeout(() => {
      setTheme(nextTheme)
    }, 370)
    endTimerRef.current = window.setTimeout(() => {
      setThemeFlipDir(null)
    }, 790)
  }, [theme])

  return { theme, themeFlipDir, themeFlipKey, toggleTheme }
}
