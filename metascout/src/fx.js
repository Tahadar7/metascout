import confetti from 'canvas-confetti'

// A short lime burst from both bottom corners when the roster is completed. Skipped for people who ask for less motion.
export function celebrate() {
  if (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const colors = ['#C6FF3D', '#FF7A45', '#3DF2B0', '#8B6CFF', '#5CC8FF']
  const shot = (x, angle) => confetti({ particleCount: 70, angle, spread: 62, startVelocity: 52, origin: { x, y: 0.95 }, colors, ticks: 170, scalar: 0.95, zIndex: 90, disableForReducedMotion: true })
  shot(0.08, 62); shot(0.92, 118)
}
