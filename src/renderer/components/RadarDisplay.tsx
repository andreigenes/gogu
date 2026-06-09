import React, { useRef, useEffect } from 'react'

export default function RadarDisplay() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const W = canvas.width
    const H = canvas.height
    const cx = W / 2
    const cy = H / 2
    const r = W * 0.44

    const blips = [
      { a: 0.8, d: 0.42 },
      { a: 2.1, d: 0.72 },
      { a: 4.5, d: 0.55 },
      { a: 1.4, d: 0.85 },
      { a: 3.2, d: 0.35 },
    ]

    let sweep = 0
    let animId: number

    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      sweep += 0.022

      // bg circle
      ctx.fillStyle = '#00050f'
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.fill()

      // grid rings
      for (let i = 1; i <= 3; i++) {
        ctx.strokeStyle = `rgba(0,160,220,${0.12 - i * 0.02})`
        ctx.lineWidth = 0.7
        ctx.beginPath()
        ctx.arc(cx, cy, r * (i / 3), 0, Math.PI * 2)
        ctx.stroke()
      }

      // crosshairs
      ctx.strokeStyle = 'rgba(0,160,220,0.08)'
      ctx.lineWidth = 0.5
      ctx.beginPath()
      ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy)
      ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r)
      ctx.stroke()

      // sweep trail
      for (let i = 30; i >= 0; i--) {
        const a = sweep - (Math.PI * 0.55 / 30) * i
        const alpha = (1 - i / 30) * 0.12
        ctx.fillStyle = `rgba(0,212,255,${alpha})`
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.arc(cx, cy, r * 0.97, a - Math.PI * 0.018, a)
        ctx.closePath()
        ctx.fill()
      }

      // sweep line
      ctx.strokeStyle = 'rgba(0,212,255,0.85)'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + r * Math.cos(sweep), cy + r * Math.sin(sweep))
      ctx.stroke()

      // blips
      for (const b of blips) {
        const diff = ((sweep - b.a) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)
        const fade = diff < 1.8 ? 1 - diff / 1.8 : 0
        if (fade > 0.05) {
          const bx = cx + r * b.d * Math.cos(b.a)
          const by = cy + r * b.d * Math.sin(b.a)
          ctx.beginPath()
          ctx.arc(bx, by, 2.2, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(0,255,136,${fade})`
          ctx.fill()
          ctx.beginPath()
          ctx.arc(bx, by, 5, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(0,255,136,${fade * 0.15})`
          ctx.fill()
        }
      }

      // border
      ctx.strokeStyle = 'rgba(0,180,255,0.35)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.stroke()

      animId = requestAnimationFrame(draw)
    }

    draw()
    return () => cancelAnimationFrame(animId)
  }, [])

  return <canvas ref={canvasRef} width={120} height={120} style={{ display: 'block' }} />
}
