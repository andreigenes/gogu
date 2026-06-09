import React, { useRef, useEffect } from 'react'
import type { VoiceState } from '../hooks/useVoice'

interface Props {
  state: VoiceState
  isLoading: boolean
}

export default function GoguOrb({ state, isLoading }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef(state)
  const loadingRef = useRef(isLoading)

  useEffect(() => { stateRef.current = state }, [state])
  useEffect(() => { loadingRef.current = isLoading }, [isLoading])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const W = canvas.width
    const H = canvas.height
    const cx = W / 2
    const cy = H / 2
    const rx = W * 0.40
    const ry = H * 0.44

    const particles = Array.from({ length: 140 }, (_, i) => ({
      angle: (i / 140) * Math.PI * 2 + Math.random() * 0.8,
      radial: 0.35 + Math.random() * 0.65,
      speed: (0.0015 + Math.random() * 0.003) * (Math.random() > 0.5 ? 1 : -1),
      size: 0.7 + Math.random() * 2,
      opacity: 0.35 + Math.random() * 0.65,
      white: Math.random() > 0.85
    }))

    let t = 0
    let animId: number

    const draw = () => {
      t += 0.016
      ctx.clearRect(0, 0, W, H)

      const s = stateRef.current
      const loading = loadingRef.current
      const speed = s === 'speaking' ? 3.5 : s === 'listening' ? 2.5 : loading ? 2 : 1
      const glow = s === 'speaking' ? 2 : s === 'listening' ? 1.6 : loading ? 1.3 : 1

      // deep glow bg
      const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx)
      bg.addColorStop(0, `rgba(0,80,160,${0.22 * glow})`)
      bg.addColorStop(0.5, `rgba(0,40,100,${0.1 * glow})`)
      bg.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = bg
      ctx.beginPath()
      ctx.ellipse(cx, cy, rx * 1.15, ry * 1.15, 0, 0, Math.PI * 2)
      ctx.fill()

      // outer rings
      const rings = [
        { scale: 1.05, alpha: 0.1, dash: [6, 10], width: 0.7 },
        { scale: 0.95, alpha: 0.2, dash: [3, 5], width: 1 },
        { scale: 0.82, alpha: 0.12, dash: [2, 4], width: 0.6 },
      ]
      rings.forEach(({ scale, alpha, dash, width }) => {
        ctx.strokeStyle = `rgba(0,180,255,${alpha * glow})`
        ctx.lineWidth = width
        ctx.setLineDash(dash)
        ctx.beginPath()
        ctx.ellipse(cx, cy, rx * scale, ry * scale, 0, 0, Math.PI * 2)
        ctx.stroke()
      })
      ctx.setLineDash([])

      // rotating arc segments
      for (let i = 0; i < 3; i++) {
        const a = t * 0.5 * speed + (i * Math.PI * 2) / 3
        ctx.save()
        ctx.translate(cx, cy)
        ctx.scale(1, ry / rx)
        ctx.strokeStyle = `rgba(0,212,255,${0.55 * glow})`
        ctx.lineWidth = 2.5
        ctx.beginPath()
        ctx.arc(0, 0, rx * 0.97, a, a + Math.PI * 0.25)
        ctx.stroke()
        ctx.restore()
      }

      // counter-rotating thin arc
      const ca = -t * 0.3 * speed
      ctx.save()
      ctx.translate(cx, cy)
      ctx.scale(1, ry / rx)
      ctx.strokeStyle = `rgba(0,100,255,${0.35 * glow})`
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(0, 0, rx * 0.78, ca, ca + Math.PI * 0.45)
      ctx.stroke()
      ctx.restore()

      // core glow
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 45)
      core.addColorStop(0, `rgba(0,220,255,${0.65 * glow})`)
      core.addColorStop(0.4, `rgba(0,100,200,${0.25 * glow})`)
      core.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = core
      ctx.beginPath()
      ctx.arc(cx, cy, 45, 0, Math.PI * 2)
      ctx.fill()

      // particles
      for (const p of particles) {
        p.angle += p.speed * speed
        const jitter = Math.sin(p.angle * 6 + t * 1.5) * 0.04
        const r = p.radial + jitter
        const x = cx + rx * r * Math.cos(p.angle)
        const y = cy + ry * r * Math.sin(p.angle) * (0.55 + 0.45 * Math.abs(Math.cos(p.angle * 0.5)))

        const bright = 0.4 + 0.6 * Math.sin(p.angle + Math.PI / 2)
        const alpha = p.opacity * bright * Math.min(glow, 1.8)

        ctx.beginPath()
        ctx.arc(x, y, p.size * (0.4 + bright * 0.6), 0, Math.PI * 2)
        ctx.fillStyle = p.white
          ? `rgba(200,240,255,${alpha * 0.6})`
          : `rgba(0,212,255,${alpha})`
        ctx.fill()

        if (bright > 0.75 && p.size > 1.4) {
          ctx.beginPath()
          ctx.arc(x, y, p.size * 3.5, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(0,212,255,${alpha * 0.08})`
          ctx.fill()
        }
      }

      // corner tick marks
      const corners: [number, number, number, number][] = [
        [cx - rx, cy - ry * 0.12, -1, -1],
        [cx + rx, cy - ry * 0.12, 1, -1],
        [cx - rx, cy + ry * 0.12, -1, 1],
        [cx + rx, cy + ry * 0.12, 1, 1],
      ]
      ctx.strokeStyle = `rgba(0,212,255,${0.5 * glow})`
      ctx.lineWidth = 1.5
      corners.forEach(([x, y, dx, dy]) => {
        ctx.beginPath()
        ctx.moveTo(x, y - dy * 9)
        ctx.lineTo(x, y)
        ctx.lineTo(x + dx * 9, y)
        ctx.stroke()
      })

      animId = requestAnimationFrame(draw)
    }

    draw()
    return () => cancelAnimationFrame(animId)
  }, [])

  return (
    <canvas
      ref={canvasRef}
      width={340}
      height={280}
      style={{ display: 'block' }}
    />
  )
}
