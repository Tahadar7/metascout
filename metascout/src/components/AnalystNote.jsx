import { motion } from 'framer-motion'

const LEVEL = {
  alert: { color: '#FF4D3D', tag: 'GAP' },
  warn: { color: '#FFB224', tag: 'WATCH' },
  good: { color: '#C6FF3D', tag: 'CLEAR' },
  info: { color: '#8A8F9E', tag: 'NOTE' },
}

// Broadcast lower-third: wipes in from the left whenever the note changes.
export default function AnalystNote({ tip, action }) {
  const L = LEVEL[tip.level]
  return (
    <motion.div key={tip.title + tip.text} initial={{ clipPath: 'inset(0 100% 0 0)' }} animate={{ clipPath: 'inset(0 0% 0 0)' }} transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
      role="status" aria-live="polite">
      <div className="flex" style={{ background: '#12141c', border: '1px solid #262A36', borderLeft: `6px solid ${L.color}` }}>
        <div style={{ padding: '14px 18px', flex: 1 }}>
          <div className="flex items-center gap-2">
            <span className="f-display" style={{ background: L.color, color: '#0A0B0E', padding: '2px 8px', fontSize: 13, letterSpacing: '0.14em' }}>{L.tag}</span>
            <span className="label">Analyst note</span>
          </div>
          <div className="f-display" style={{ fontSize: 30, margin: '8px 0 4px', color: L.color }}>{tip.title}</div>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.35 }}>{tip.text}</p>
          {action && <div style={{ marginTop: 12 }}>{action}</div>}
        </div>
      </div>
    </motion.div>
  )
}
