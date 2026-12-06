import { useRef } from 'react'
import { motion } from 'framer-motion'
import { ROLE_INFO } from '../logic/config.js'
import { RoleBadge } from './icons.jsx'
import { justDragged } from './usePlayerDrag.jsx'

// Collectible-card style player panel. Rating tier drives the frame colour.
export default function ScoutCard({ p, onOpen, onPick, picked = false, disabled = false, index = 0, compact = false, onHover, onDragStart, onCompare, comparing = false }) {
  const ref = useRef(null)
  const role = ROLE_INFO[p.role].color
  const tier = p.tier.color
  const elite = p.tier.name === 'Elite'

  const move = (e) => {
    const el = ref.current; if (!el) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height
    el.style.setProperty('--mx', `${px * 100}%`); el.style.setProperty('--my', `${py * 100}%`)
    el.style.transform = `perspective(700px) rotateX(${(0.5 - py) * 7}deg) rotateY(${(px - 0.5) * 9}deg) translateZ(0)`
  }
  const leave = () => { if (ref.current) ref.current.style.transform = '' }

  return (
    <motion.div layout="position" initial={{ opacity: 0, y: 18 }} animate={{ opacity: disabled ? 0.38 : 1, y: 0 }} exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.35, delay: Math.min(index, 14) * 0.03, layout: { type: 'spring', stiffness: 350, damping: 34 } }}>
      <div ref={ref} className="tilt" onPointerDown={(e) => { if (onDragStart && !picked && e.pointerType !== 'touch' && !e.target.closest('.btn,.grip')) onDragStart(p, e, false) }} onMouseMove={move} onMouseLeave={() => { leave(); onHover?.(null) }} onMouseEnter={() => onHover?.(p)}
        style={{ transition: 'transform 0.18s ease-out', transformStyle: 'preserve-3d' }}>
        <div className={`panel cut ${compact ? 'cut-sm' : ''}`} style={{ '--panel-border': picked ? '#C6FF3D' : elite ? tier : `${tier}66`, '--panel-fill': '#12141c' }}>
          <div className="in" style={{ clipPath: 'inherit', overflow: 'hidden' }}>
            {/* role stripe */}
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, background: role }} />
            {/* ghosted rating numeral */}
            <div className="f-display" aria-hidden="true" style={{ position: 'absolute', right: -6, top: compact ? -14 : -22, fontSize: compact ? 110 : 150, color: tier, opacity: 0.09, lineHeight: 1, pointerEvents: 'none' }}>{p.rating}</div>
            <div className="sheen" />

            <button onClick={() => { if (!justDragged()) onOpen?.(p) }} aria-label={`Open profile of ${p.name}`}
              style={{ all: 'unset', cursor: 'pointer', display: 'block', width: '100%', padding: compact ? '12px 14px 10px 18px' : '16px 18px 12px 22px', boxSizing: 'border-box', position: 'relative' }}>
              <div className="flex items-start justify-between">
                <div>
                  <RoleBadge role={p.role} size="sm" />
                  <div className="label" style={{ marginTop: 2, color: tier }}>{p.tier.name}</div>
                </div>
                <div className="f-display text-right" style={{ fontSize: compact ? 38 : 52, color: tier, lineHeight: 0.85 }}>{p.rating}
                  <div className="label" style={{ fontSize: 11, letterSpacing: '0.2em', marginTop: 2 }}>RATING</div>
                </div>
              </div>

              <div style={{ marginTop: compact ? 10 : 18 }}>
                <div className="label" style={{ fontSize: 11, letterSpacing: '0.22em' }}>{p.handle}</div>
                <div className="f-display" style={{ fontSize: compact ? 26 : 34, marginTop: 2 }}>{p.surname}</div>
              </div>

              <div className="grid grid-cols-4 f-mono" style={{ marginTop: compact ? 10 : 14, gap: 4, fontSize: 12 }}>
                {[['K', p.kills.toFixed(1)], ['D', p.deaths.toFixed(1)], ['A', p.assists.toFixed(1)], ['WIN', `${p.win_rate}%`]].map(([k, v]) => (
                  <div key={k}><div style={{ color: '#8A8F9E', fontSize: 11, letterSpacing: '0.16em' }}>{k}</div><div style={{ fontWeight: 700 }}>{v}</div></div>
                ))}
              </div>

              <div style={{ marginTop: compact ? 8 : 12 }}>
                <div className="flex justify-between label" style={{ fontSize: 11 }}><span>Consistency</span><span className="f-mono" style={{ color: '#ECE8DF' }}>{p.consistency}</span></div>
                <div style={{ height: 4, background: '#262A36', marginTop: 4 }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${p.consistency}%` }} transition={{ duration: 0.8, delay: 0.1 + index * 0.02 }} style={{ height: '100%', background: role }} />
                </div>
              </div>
            </button>

            {(onPick || onCompare) && (
              <div style={{ margin: '0 12px 12px 18px', display: 'grid', gap: 6 }}>
                {onPick && (<div className="flex items-stretch gap-2">
                {onDragStart && !picked && (
                  <button type="button" className="grip" aria-label={`Drag ${p.name} into a roster slot`} title="Drag into a roster slot"
                    onPointerDown={(e) => { e.stopPropagation(); onDragStart(p, e, true) }}
                    style={{ all: 'unset', cursor: 'grab', touchAction: 'none', width: 40, display: 'grid', placeItems: 'center', background: '#1c2030', color: '#8A8F9E', flex: 'none' }}>
                    <svg width="14" height="18" viewBox="0 0 14 18" fill="currentColor" aria-hidden="true"><circle cx="3.5" cy="3" r="1.6" /><circle cx="10.5" cy="3" r="1.6" /><circle cx="3.5" cy="9" r="1.6" /><circle cx="10.5" cy="9" r="1.6" /><circle cx="3.5" cy="15" r="1.6" /><circle cx="10.5" cy="15" r="1.6" /></svg>
                  </button>
                )}
                <button className="btn" disabled={disabled && !picked} onClick={() => onPick(p)} aria-pressed={picked}
                  style={{ flex: 1, justifyContent: 'center', fontSize: 14, padding: '9px 10px', background: picked ? '#C6FF3D' : '#262A36', color: picked ? '#0A0B0E' : '#ECE8DF', ['--cut']: '8px' }}>
                  {picked ? 'In roster · remove' : disabled ? 'Roster full' : '+ Add to roster'}
                </button>
                </div>)}
                {onCompare && (
                  <button className="btn" onClick={() => onCompare(p)} aria-pressed={comparing} aria-label={`${comparing ? 'Remove' : 'Add'} ${p.name} ${comparing ? 'from' : 'to'} compare`}
                    style={{ justifyContent: 'center', fontSize: 13, padding: '7px 10px', minHeight: 36, background: comparing ? 'rgba(92,200,255,0.16)' : 'transparent', color: comparing ? '#5CC8FF' : '#8A8F9E', boxShadow: `inset 0 0 0 1px ${comparing ? '#5CC8FF' : '#2c3140'}`, ['--cut']: '8px' }}>
                    {comparing ? '✓ In compare' : '+ Compare'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
