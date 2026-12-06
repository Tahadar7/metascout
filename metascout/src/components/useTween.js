import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

// Smoothly tweens an array of numbers toward new targets (used by the radar and chemistry web).
export function useTweenArray(target, duration = 800, from = null) {
  const reduce = useReducedMotion()
  const [vals, setVals] = useState(() => from ?? target.map(() => 0))
  const cur = useRef(vals)
  const raf = useRef(0)
  const key = target.join(',')

  useEffect(() => {
    cancelAnimationFrame(raf.current)
    const start = cur.current.slice()
    const end = target
    if (reduce) { cur.current = end; setVals(end); return }
    const t0 = performance.now()
    const step = (now) => {
      const p = Math.min(1, (now - t0) / duration)
      const e = 1 - Math.pow(1 - p, 3)
      const next = end.map((v, i) => (start[i] ?? 0) + (v - (start[i] ?? 0)) * e)
      cur.current = next
      setVals(next)
      if (p < 1) raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, duration, reduce])

  return vals
}
