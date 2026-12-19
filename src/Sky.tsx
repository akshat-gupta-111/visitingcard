import { useEffect, useRef } from 'react'

// Draw once at the device resolution. Stars stay still as the cards move.
export default function Sky() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext('2d')!
    function paint() {
      const d = Math.min(devicePixelRatio, 2),
        w = innerWidth,
        h = innerHeight
      el.width = w * d
      el.height = h * d
      ctx.scale(d, d)
      let seed = 42
      const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      for (let i = 0; i < (w * h) / 2350; i++) {
        const x = rand() * w,
          y = rand() * h
        const strength = Math.pow(rand(), 4)
        const light = 0.6 + 0.4 * Math.cos((y / h - 0.5) * Math.PI * 2)
        const size = 0.38 + strength * 1.1
        ctx.fillStyle = 'rgba(151,202,255,' + (0.16 + strength * 0.68) * light + ')'
        ctx.shadowBlur = strength > 0.6 ? 6 : 0
        ctx.shadowColor = '#208cff'
        ctx.beginPath()
        ctx.arc(x, y, size, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    paint()
    window.addEventListener('resize', paint)
    return () => window.removeEventListener('resize', paint)
  }, [])
  return <canvas ref={canvas} className="sky" aria-hidden />
}
