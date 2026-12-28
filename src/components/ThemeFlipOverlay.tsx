import React, { useEffect, useRef } from 'react'
import { ThemeFlipDirection } from '../hooks/useThemeMode'

interface ThemeFlipOverlayProps {
  direction: ThemeFlipDirection
  flipKey?: number
}

interface CardTile {
  cx: number
  cy: number
  normDist: number
  shadeIdx: number
  driftX: number
  driftY: number
  isSpark: boolean
}

const DURATION_MS = 760

const LIGHT_PALETTE = {
  fills: ['#f6f4ee', '#ffffff', '#e8e3d7'],
  border: '#b8b1a2',
  spark: '#ffffff',
} as const

const DARK_PALETTE = {
  fills: ['#0b0e14', '#141a28', '#1e2638'],
  border: '#475569',
  spark: '#cbd5e1',
} as const

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

function clamp01(val: number): number {
  return val < 0 ? 0 : val > 1 ? 1 : val
}

const LightGradientFace: React.FC = () => (
  <div
    className="h-full w-full rounded-[3px] border border-[#cbd5e1] shadow-2xl"
    style={{
      background:
        'linear-gradient(155deg, #ffffff 0%, #ffffff 44%, #f4f1ea 74%, #ded8cc 100%)',
    }}
  />
)

const DarkGradientFace: React.FC = () => (
  <div
    className="h-full w-full rounded-[3px] border border-[#94a3b8] shadow-2xl"
    style={{
      background:
        'linear-gradient(155deg, #273145 0%, #141a28 44%, #0b0f18 76%, #05070d 100%)',
    }}
  />
)

export const ThemeFlipOverlay: React.FC<ThemeFlipOverlayProps> = ({
  direction,
  flipKey = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!direction) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const vw = window.innerWidth
    const vh = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)

    canvas.width = Math.max(1, Math.floor(vw * dpr))
    canvas.height = Math.max(1, Math.floor(vh * dpr))
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const isSmall = vw < 640
    const tileW = isSmall ? 24 : 28
    const tileH = isSmall ? 34 : 40
    const gap = 2
    const stepX = tileW + gap
    const stepY = tileH + gap
    const cols = Math.ceil(vw / stepX) + 1
    const rows = Math.ceil(vh / stepY) + 1
    const centerX = vw / 2
    const centerY = vh / 2
    const maxDist = Math.max(1, Math.hypot(centerX, centerY))

    const tiles: CardTile[] = []
    let seed = flipKey * 997 + (direction === 'to-dark' ? 37 : 101)
    for (let r = 0; r < rows; r++) {
      const cy = r * stepY + tileH * 0.5
      for (let c = 0; c < cols; c++) {
        const cx = c * stepX + tileW * 0.5
        seed += 1
        const r1 = seededRand(seed)
        const r2 = seededRand(seed + 17)
        const r3 = seededRand(seed + 43)
        const rawDist = Math.hypot(cx - centerX, cy - centerY) / maxDist
        const normDist = clamp01(rawDist + (r1 - 0.5) * 0.16)
        const angle = Math.atan2(cy - centerY, cx - centerX)
        const driftMag = 8 + r2 * 14

        tiles.push({
          cx,
          cy,
          normDist,
          shadeIdx: Math.floor(r2 * 3) % 3,
          driftX: Math.cos(angle) * driftMag,
          driftY: Math.sin(angle) * driftMag,
          isSpark: r3 > 0.82,
        })
      }
    }

    const fromPalette = direction === 'to-dark' ? LIGHT_PALETTE : DARK_PALETTE
    const toPalette = direction === 'to-dark' ? DARK_PALETTE : LIGHT_PALETTE

    const startTime = performance.now()
    let rafId = 0

    const drawFrame = (now: number) => {
      const elapsed = now - startTime
      const u = clamp01(elapsed / DURATION_MS)

      ctx.clearRect(0, 0, vw, vh)

      for (let i = 0; i < tiles.length; i++) {
        const tile = tiles[i]
        const tIn = tile.normDist * 0.34
        const localIn = clamp01((u - tIn) / 0.16)
        if (localIn <= 0) continue

        const tOut = 0.44 + tile.normDist * 0.34
        const localOut = clamp01((u - tOut) / 0.22)
        if (localOut >= 1) continue

        let scaleX: number
        let scaleY = 1
        let dx = 0
        let dy = 0
        let alpha: number
        let fill: string
        let strokeColor: string

        if (localOut === 0) {
          scaleX = Math.max(0.08, Math.sin(localIn * Math.PI * 0.5))
          alpha = Math.min(0.95, localIn * 1.45)

          if (tile.isSpark && localIn >= 0.35 && localIn <= 0.72) {
            fill = toPalette.spark
            strokeColor = toPalette.border
          } else if (localIn < 0.45) {
            fill = fromPalette.fills[tile.shadeIdx]
            strokeColor = fromPalette.border
          } else {
            fill = toPalette.fills[tile.shadeIdx]
            strokeColor = toPalette.border
          }
        } else {
          scaleX = Math.max(0, 1 - localOut * 1.15)
          scaleY = 1 - localOut * 0.32
          dx = tile.driftX * localOut
          dy = -Math.abs(tile.driftY) * localOut + tile.driftY * 0.25 * localOut
          alpha = (1 - localOut) * 0.95
          fill = toPalette.fills[tile.shadeIdx]
          strokeColor = toPalette.border
        }

        if (scaleX <= 0.02 || alpha <= 0.01) continue

        const drawW = tileW * scaleX
        const drawH = tileH * scaleY
        const drawX = tile.cx + dx - drawW * 0.5
        const drawY = tile.cy + dy - drawH * 0.5

        ctx.globalAlpha = alpha
        ctx.fillStyle = fill
        ctx.fillRect(drawX, drawY, drawW, drawH)

        if (scaleX > 0.35) {
          ctx.strokeStyle = strokeColor
          ctx.lineWidth = 1
          ctx.strokeRect(drawX + 0.5, drawY + 0.5, Math.max(0, drawW - 1), Math.max(0, drawH - 1))
        }
      }

      ctx.globalAlpha = 1

      if (u < 1) {
        rafId = window.requestAnimationFrame(drawFrame)
      } else {
        ctx.clearRect(0, 0, vw, vh)
      }
    }

    rafId = window.requestAnimationFrame(drawFrame)

    return () => {
      window.cancelAnimationFrame(rafId)
      ctx.clearRect(0, 0, vw, vh)
    }
  }, [direction, flipKey])

  if (!direction) return null
  const toDark = direction === 'to-dark'

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      <div
        key={flipKey}
        className="ygo-theme-flip-stage relative z-10 flex h-full w-full items-center justify-center"
      >
        <div
          className={`relative h-[min(320px,52dvh)] w-[min(220px,58vw)] sm:h-[min(360px,58dvh)] sm:w-[min(250px,64vw)] ${
            toDark ? 'ygo-flip-to-dark' : 'ygo-flip-to-light'
          }`}
        >
          <div
            className="absolute inset-0"
            style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
          >
            {toDark ? <LightGradientFace /> : <DarkGradientFace />}
          </div>
          <div
            className="absolute inset-0"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            {toDark ? <DarkGradientFace /> : <LightGradientFace />}
          </div>
        </div>
      </div>
    </div>
  )
}
