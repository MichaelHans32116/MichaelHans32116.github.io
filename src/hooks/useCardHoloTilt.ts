import React, { useCallback, useRef, useState } from 'react'

interface UseCardHoloTiltOptions {
  disableTilt?: boolean
  allowHorizontalScroll?: boolean
  maxRotX?: number
  maxRotY?: number
}

export function useCardHoloTilt({
  disableTilt = false,
  allowHorizontalScroll = false,
  maxRotX = 18,
  maxRotY = 20,
}: UseCardHoloTiltOptions = {}) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [interacting, setInteracting] = useState(false)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)
  const draggedRef = useRef(false)
  const scrollingRef = useRef(false)
  const suppressClickUntilRef = useRef(0)

  const applyPoint = useCallback(
    (clientX: number, clientY: number) => {
      if (disableTilt || !cardRef.current) return
      const rect = cardRef.current.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return

      const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
      const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))

      const rotY = (px - 0.5) * maxRotY
      const rotX = (0.5 - py) * maxRotX
      const bgX = 25 + px * 50
      const bgY = 25 + py * 50

      const el = cardRef.current
      el.style.setProperty('--card-pointer-x', `${(px * 100).toFixed(1)}%`)
      el.style.setProperty('--card-pointer-y', `${(py * 100).toFixed(1)}%`)
      el.style.setProperty('--card-foil-x', `${bgX.toFixed(1)}%`)
      el.style.setProperty('--card-foil-y', `${bgY.toFixed(1)}%`)
      el.style.setProperty('--card-tilt-x', `${rotX.toFixed(2)}deg`)
      el.style.setProperty('--card-tilt-y', `${rotY.toFixed(2)}deg`)
      el.style.setProperty('--card-holo-opacity', '1')
      setInteracting(true)
    },
    [disableTilt, maxRotX, maxRotY],
  )

  const resetTilt = useCallback(() => {
    if (!cardRef.current) return
    const el = cardRef.current
    el.style.setProperty('--card-tilt-x', '0deg')
    el.style.setProperty('--card-tilt-y', '0deg')
    el.style.setProperty('--card-holo-opacity', '0')
    setInteracting(false)
  }, [])

  const consumeDragSuppression = useCallback(() => {
    if (Date.now() < suppressClickUntilRef.current) {
      suppressClickUntilRef.current = 0
      return true
    }
    return false
  }, [])

  const tiltHandlers = {
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      if (disableTilt || e.pointerType !== 'mouse') return
      applyPoint(e.clientX, e.clientY)
    },
    onPointerLeave: (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'mouse') return
      resetTilt()
    },
    onTouchStart: (e: React.TouchEvent<HTMLDivElement>) => {
      if (disableTilt || e.touches.length !== 1) return
      const t = e.touches[0]
      touchStartRef.current = { x: t.clientX, y: t.clientY }
      draggedRef.current = false
      scrollingRef.current = false
      applyPoint(t.clientX, t.clientY)
    },
    onTouchMove: (e: React.TouchEvent<HTMLDivElement>) => {
      const start = touchStartRef.current
      if (disableTilt || !start || e.touches.length !== 1 || scrollingRef.current) return
      const t = e.touches[0]
      const dx = t.clientX - start.x
      const dy = t.clientY - start.y
      if (Math.abs(dy) > 24 && Math.abs(dy) > Math.abs(dx) * 1.4) {
        scrollingRef.current = true
        draggedRef.current = true
        resetTilt()
        return
      }
      if (allowHorizontalScroll && Math.abs(dx) > 16 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        scrollingRef.current = true
        draggedRef.current = true
        resetTilt()
        return
      }
      if (Math.hypot(dx, dy) > 14) {
        draggedRef.current = true
      }
      applyPoint(t.clientX, t.clientY)
    },
    onTouchEnd: () => {
      touchStartRef.current = null
      resetTilt()
      if (draggedRef.current) {
        suppressClickUntilRef.current = Date.now() + 320
        draggedRef.current = false
      }
    },
    onTouchCancel: () => {
      touchStartRef.current = null
      draggedRef.current = false
      resetTilt()
    },
  }

  return { cardRef, interacting, tiltHandlers, consumeDragSuppression }
}
