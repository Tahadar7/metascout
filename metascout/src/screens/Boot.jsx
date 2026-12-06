import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import Logo from '../components/Logo.jsx'

const LINES = ['BOOTING SCOUTING ENGINE', 'LOADING 20 PLAYERS', 'DEMO DATA · ALL PLAYERS FICTIONAL', 'READY']

// Logo draws itself, status lines type out, bar fills, diagonal wipe out. Any key or click skips.
export default function Boot({ onDone }) {
  const [p, setP] = useState(0)
  const done = useRef(false)
  const finish = () => { if (!done.current) { done.current = true; onDone() } }

  useEffect(() => {
    const o = { v: 0 }
    const tl = gsap.timeline({ onComplete: () => setTimeout(finish, 250) })
    tl.to(o, { v: 1, duration: 2.3, ease: 'power1.inOut', onUpdate: () => setP(o.v) })
    const key = () => { tl.kill(); finish() }
    window.addEventListener('keydown', key); window.addEventListener('pointerdown', key)
    return () => { tl.kill(); window.removeEventListener('keydown', key); window.removeEventListener('pointerdown', key) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const chars = Math.floor(p * 120)
  let left = chars
  const shown = LINES.map((l) => { const t = l.slice(0, Math.max(0, left)); left -= l.length + 4; return t })

  return (
    <motion.div role="dialog" aria-label="MetaScout loading" initial={{ clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%)' }} exit={{ clipPath: 'polygon(0 0,0 0,-20% 100%,0 100%)', transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } }}
      style={{ position: 'fixed', inset: 0, zIndex: 95, background: '#0A0B0E', display: 'grid', placeItems: 'center' }}>
      <div style={{ width: 'min(520px, 86vw)' }}>
        <div className="flex items-center gap-5">
          <Logo size={96} draw />
          <div>
            <motion.div className="f-display" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5, duration: 0.5 }} style={{ fontSize: 'clamp(48px, 12vw, 78px)' }}>
              Meta<span style={{ color: '#C6FF3D' }}>Scout</span>
            </motion.div>
            <div className="label" style={{ letterSpacing: '0.34em' }}>The Draft Room</div>
          </div>
        </div>
        <div className="f-mono" style={{ marginTop: 34, fontSize: 13, minHeight: 90, color: '#8A8F9E', lineHeight: 1.75 }}>
          {shown.map((t, i) => t && <div key={i}><span style={{ color: '#C6FF3D' }}>›</span> {t}{i === shown.filter(Boolean).length - 1 && p < 1 ? '▌' : ''}</div>)}
        </div>
        <div style={{ height: 6, background: '#1c1f29', marginTop: 12, clipPath: 'polygon(0 0,100% 0,calc(100% - 6px) 100%,0 100%)' }}>
          <div style={{ height: '100%', width: `${p * 100}%`, background: '#C6FF3D' }} />
        </div>
        <div className="flex justify-between label" style={{ marginTop: 8, fontSize: 11 }}><span>{Math.round(p * 100)}%</span><span>Press any key to skip</span></div>
      </div>
    </motion.div>
  )
}
