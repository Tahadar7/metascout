import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ROLE_INFO, ROSTER_SIZE } from '../logic/config.js'

// Floating roster summary, shown when the Chemistry Web has scrolled out of view,
// so picking players from the pool never hides the result of the pick.
export default function RosterDock({ targetRef, players, syn, tip, onJump, onReport, drag }) {
  const [away, setAway] = useState(false)
  useEffect(() => {
    const el = targetRef.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting), { threshold: [0, 0.05, 0.2], rootMargin: '-110px 0px 0px 0px' }) // the 110 px is the sticky header: a web hidden under it counts as out of view
    io.observe(el)
    return () => io.disconnect()
  }, [targetRef])
  const show = away && (players.length > 0 || !!drag)
  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          data-dock className="no-print roster-dock" style={{ position: 'fixed', left: '50%', translate: '-50% 0', bottom: 16, zIndex: 55, width: 'min(620px, calc(100vw - 24px))' }}>
          <div className="panel cut cut-sm" style={{ '--panel-border': drag?.over?.kind === 'dock' ? '#C6FF3D' : syn.band.color, boxShadow: drag?.over?.kind === 'dock' ? '0 0 0 3px rgba(198,255,61,0.35), 0 18px 50px rgba(0,0,0,0.6)' : '0 18px 50px rgba(0,0,0,0.6)' }}>
            <div className="in flex items-center gap-3" style={{ padding: '10px 14px', clipPath: 'inherit', background: '#0d0f14' }}>
              <div className="flex gap-1" aria-label={`${players.length} of ${ROSTER_SIZE} picked`}>
                {Array.from({ length: ROSTER_SIZE }, (_, i) => i).map((i) => <span key={i} title={players[i]?.name} style={{ width: 14, height: 14, background: players[i] ? ROLE_INFO[players[i].role].color : 'transparent', border: `2px solid ${players[i] ? ROLE_INFO[players[i].role].color : '#3a4050'}`, transform: 'rotate(45deg)', margin: '0 3px' }} />)}
              </div>
              <div className="f-display" style={{ fontSize: 34, color: syn.band.color, lineHeight: 1 }}>{syn.total}</div>
              <div style={{ minWidth: 0, flex: 1 }}>
                {drag && <div className="f-display" style={{ fontSize: 15, color: '#C6FF3D', letterSpacing: '0.1em' }}>DROP HERE TO ADD</div>}
                <div className="f-display" style={{ fontSize: 17, color: syn.band.color, letterSpacing: '0.08em', lineHeight: 1 }}>{syn.band.label}{syn.complete ? '' : ' · provisional'}</div>
                <div style={{ fontSize: 14, color: '#8A8F9E', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{tip.title}</div>
              </div>
              <button className="btn btn-ghost" onClick={onJump} style={{ padding: '9px 12px', fontSize: 14 }}>↑ Web</button>
              {syn.complete && <button className="btn btn-primary" onClick={onReport} style={{ padding: '9px 14px', fontSize: 14 }}>Report →</button>}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
