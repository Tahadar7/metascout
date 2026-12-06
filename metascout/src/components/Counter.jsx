import { useEffect, useRef } from 'react'
import { animate, useReducedMotion } from 'framer-motion'

// Counts up/down to `value` with tabular digits.
export default function Counter({ value, duration = 0.9, decimals = 0, className = '', style }) {
  const ref = useRef(null)
  const prev = useRef(0)
  const reduce = useReducedMotion()
  useEffect(() => {
    const c = animate(prev.current, value, {
      duration: reduce ? 0 : duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => { if (ref.current) ref.current.textContent = v.toFixed(decimals) },
    })
    prev.current = value
    return () => c.stop()
  }, [value, duration, decimals, reduce])
  return <span ref={ref} className={`f-mono ${className}`} style={style}>{(0).toFixed(decimals)}</span>
}
