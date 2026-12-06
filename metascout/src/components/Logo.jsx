import { motion } from 'framer-motion'

// Crosshair + M mark. `draw` animates the strokes (used by the boot sequence).
export default function Logo({ size = 36, draw = false, color = '#C6FF3D' }) {
  const p = (d, delay = 0) => (
    <motion.path
      d={d} fill="none" stroke={color} strokeWidth="3" strokeLinecap="square" strokeLinejoin="miter"
      initial={draw ? { pathLength: 0, opacity: 0 } : false}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 0.7, delay, ease: 'easeInOut' }}
    />
  )
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-label="MetaScout">
      {p('M6 38 V10 L24 30 L42 10 V38', 0.2)}
      {p('M24 2 V9 M24 39 V46 M2 24 H9 M39 24 H46', 0)}
      <motion.circle cx="24" cy="24" r="21" fill="none" stroke={color} strokeWidth="1" strokeDasharray="2 4" opacity="0.5"
        initial={draw ? { opacity: 0 } : false} animate={{ opacity: 0.5 }} transition={{ delay: 0.5, duration: 0.6 }} />
    </svg>
  )
}
