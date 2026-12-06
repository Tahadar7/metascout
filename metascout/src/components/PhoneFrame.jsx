import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

// Shows the same app inside a 390 x 780 phone so the mobile layout can be demoed on a laptop.
// The frame loads this same file with ?embed, so the real responsive CSS applies (works offline).
export default function PhoneFrame({ onClose }) {
  const box = useRef(null)
  useEffect(() => {
    box.current?.focus() // keep the keyboard in the parent page so Escape works straight away
    const k = (e) => e.key === 'Escape' && onClose()
    const m = (e) => e.data === 'metascout:close-phone' && onClose() // sent by the app inside the frame
    window.addEventListener('keydown', k)
    window.addEventListener('message', m)
    return () => { window.removeEventListener('keydown', k); window.removeEventListener('message', m) }
  }, [onClose])
  const url = new URL(window.location.href)
  url.search = '?embed'
  url.hash = ''
  const [vp, setVp] = useState({ w: window.innerWidth, h: window.innerHeight })
  useEffect(() => {
    const r = () => setVp({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', r)
    return () => window.removeEventListener('resize', r)
  }, [])
  // the phone stays tall enough to be usable (at least 680 px) and is scaled down to fit shorter windows, so the tab bar is always on screen
  const h = Math.max(680, Math.min(780, vp.h - 150))
  const fit = Math.min(1, (vp.h - 24) / (h + 130), (vp.w - 24) / 440)

  return (
    <motion.div className="no-print" role="dialog" aria-label="Mobile preview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      ref={box} tabIndex={-1} onClick={onClose} style={{ outline: 'none', position: 'fixed', inset: 0, zIndex: 97, background: 'rgba(5,6,8,0.86)', backdropFilter: 'blur(6px)', }}>
      <motion.div initial={{ y: 60, scale: 0.94 }} animate={{ y: 0, scale: 1 }} exit={{ y: 60, scale: 0.94 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }} onClick={(e) => e.stopPropagation()}
        style={{ position: 'absolute', left: '50%', top: '50%', width: 422, marginLeft: -211, marginTop: -(h + 130) / 2 }}>
       <div style={{ transform: `scale(${fit})`, transformOrigin: 'center center' }}>
        <div style={{ width: 422, padding: 16, background: '#181B24', borderRadius: 44, border: '2px solid #333949', boxShadow: '0 40px 120px rgba(0,0,0,0.7), 0 0 0 1px #000, 0 0 60px rgba(198,255,61,0.08)' }}>
          <div style={{ width: 90, height: 6, background: '#0A0B0E', borderRadius: 4, margin: '0 auto 10px' }} />
          <iframe title="MetaScout mobile preview" src={url.toString()} width="390" height={h} style={{ border: 0, display: 'block', borderRadius: 28, background: '#0A0B0E' }} />
        </div>
        <div className="flex items-center justify-between" style={{ marginTop: 14 }}>
          <span className="label">Mobile preview · 390 px · Esc to close</span>
          <button className="btn btn-primary" onClick={onClose} style={{ padding: '9px 16px', fontSize: 15 }}>Close</button>
        </div>
       </div>
      </motion.div>
    </motion.div>
  )
}
