import { AnimatePresence, motion } from 'framer-motion'
import { byId } from '../data/players.js'
import { ROLE_INFO } from '../logic/config.js'

// Small bar that collects the players you tapped "+ Compare" on, then opens the Compare screen.
export default function CompareTray({ picks, onRemove, onClear, onOpen, lift = false }) {
  const [a, b] = picks.map(byId)
  const chip = (p) => (
    <span className="flex items-center gap-2" style={{ padding: '4px 4px 4px 10px', background: '#181B24', borderLeft: `3px solid ${ROLE_INFO[p.role].color}` }}>
      <b className="f-display" style={{ fontSize: 18, letterSpacing: '0.04em' }}>{p.name}</b>
      <button onClick={() => onRemove(p)} aria-label={`Remove ${p.name} from compare`} style={{ all: 'unset', cursor: 'pointer', color: '#8A8F9E', padding: '2px 6px' }}>✕</button>
    </span>
  )
  return (
    <AnimatePresence>
      {picks.length > 0 && (
        <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          className="no-print compare-tray" style={{ position: 'fixed', left: '50%', translate: '-50% 0', bottom: lift ? 88 : 16, zIndex: 54, width: 'min(720px, calc(100vw - 24px))', ['--lift']: lift ? '72px' : '0px' }}>
          <div className="panel cut cut-sm" style={{ '--panel-border': '#5CC8FF', boxShadow: '0 18px 50px rgba(0,0,0,0.6)' }}>
            <div className="in flex flex-wrap items-center gap-2 sm:flex-nowrap" style={{ padding: '8px 12px', clipPath: 'inherit', background: '#0d0f14' }}>
              <span className="label" style={{ color: '#5CC8FF' }}>Compare</span>
              {a && chip(a)}
              <span className="f-display" style={{ color: '#8A8F9E' }}>vs</span>
              {b ? chip(b) : <span style={{ color: '#8A8F9E', fontSize: 14 }}>pick one more</span>}
              <span className="hidden sm:block" style={{ flex: 1 }} />
              <button className="btn btn-ghost" onClick={onClear} style={{ padding: '8px 12px', fontSize: 14, minHeight: 38 }}>Clear</button>
              <button className="btn btn-primary" disabled={picks.length < 2} onClick={onOpen} style={{ padding: '8px 14px', fontSize: 14, minHeight: 38 }}>Compare →</button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
