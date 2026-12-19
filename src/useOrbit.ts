import { useLayoutEffect, useRef, type RefObject } from 'react'

// Project the same circular path for each character, anchored at the shoes.
export function useOrbit(
  stage: RefObject<HTMLDivElement | null>,
  active: number,
  grid: boolean,
  count: number,
) {
  const position = useRef(active)
  const frame = useRef(0)
  const motion = useRef({ width: 0, height: 0 })
  function draw(turn: number) {
    const el = stage.current
    if (!el || grid) return
    const { width, height } = motion.current
    const mobile = width < 740
    const rx = mobile ? width * 0.34 : width * 0.399
    const travel = height * (mobile ? 0.756 : 0.719)
    position.current = turn
    el.querySelectorAll<HTMLElement>('.slot').forEach((node, i) => {
      const angle = ((i - turn) * Math.PI * 2) / count
      const depth = (1 + Math.cos(angle)) / 2
      const scale = mobile ? 0.449 + 0.551 * depth ** 12 : 0.397 + 0.603 * depth ** 1.88
      const x = Math.sin(angle) * rx * (1 - (mobile ? 0.1 : 0.23) * Math.cos(angle))
      const behind = mobile
        ? 1 - depth ** 8
        : 1 - depth + 0.19 * Math.exp(-(((depth - 0.39) / 0.21) ** 2))
      const y = -travel * behind
      const tilt = -Math.sin(angle) * 4
      node.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')'
      node.style.zIndex = String(Math.round(depth * 100) + 1)
      node.style.setProperty('--tilt', tilt + 'deg')
      node.style.opacity = String(mobile ? Math.min(1, Math.max(0, (depth - 0.45) * 3.3)) : 1)
      node.inert = mobile && depth < 0.57
    })
  }
  function stop() {
    cancelAnimationFrame(frame.current)
    stage.current?.classList.remove('walking')
  }
  function settle(target: number) {
    stop()
    if (grid) return
    const from = position.current
    const distance = target - from - count * Math.round((target - from) / count)
    if (Math.abs(distance) < 0.001 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw(target)
      return
    }
    const duration = 620 + Math.abs(distance) * 430
    const start = performance.now()
    stage.current?.classList.add('walking')
    const tick = (now: number) => {
      const fraction = Math.min(1, Math.max(0, (now - start) / duration))
      draw(from + distance * fraction * fraction * (3 - 2 * fraction))
      if (fraction < 1) frame.current = requestAnimationFrame(tick)
      else {
        draw(target)
        stop()
      }
    }
    frame.current = requestAnimationFrame(tick)
  }
  useLayoutEffect(() => {
    const el = stage.current!
    if (grid) {
      el.querySelectorAll<HTMLElement>('.slot').forEach((node) => {
        node.removeAttribute('style')
        node.inert = false
      })
      return
    }
    function resize() {
      motion.current = { width: el.offsetWidth, height: el.offsetHeight }
      draw(position.current)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    return () => {
      observer.disconnect()
      stop()
    }
  }, [grid, count])
  useLayoutEffect(() => {
    settle(active)
    return stop
  }, [active, grid])
  return {
    drag: (delta: number) => {
      stop()
      stage.current?.classList.add('walking')
      draw(active - delta)
    },
    reset: () => settle(active),
  }
}
