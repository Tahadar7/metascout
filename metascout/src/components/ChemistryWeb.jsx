import { motion, AnimatePresence } from 'framer-motion'
import { ROLE_INFO, ROSTER_SIZE, ROSTER_WORD } from '../logic/config.js'
import { pairStrength } from '../logic/synergy.js'
import { RoleIcon } from './icons.jsx'

const W = 560, H = 520, CX = 280, CY = 262, R = 200
const pos = (i) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / ROSTER_SIZE
  return [CX + Math.cos(a) * R, CY + Math.sin(a) * R]
}
// 45-degree clipped node frame, 128 x 70
const frame = (x, y) => `${x - 64 + 12},${y - 35} ${x + 64},${y - 35} ${x + 64},${y + 35 - 12} ${x + 64 - 12},${y + 35} ${x - 64},${y + 35} ${x - 64},${y - 35 + 12}`

// One node per roster slot, on a regular polygon (a pentagon for five). Lines show how well each pair fits (same rule as the score).
export default function ChemistryWeb({ players, onRemove, onEmpty, center, drag }) {
  const overSlot = drag?.over?.kind === 'slot' ? drag.over.index : null
  const slots = Array.from({ length: ROSTER_SIZE }, (_, i) => i)
  const pairs = []
  for (let i = 0; i < players.length; i++) for (let j = i + 1; j < players.length; j++) pairs.push([i, j, pairStrength(players[i], players[j])])

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: W, margin: '0 auto' }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="group" aria-label={`Chemistry web: your ${ROSTER_WORD} roster slots and how well each pair fits`}>
        <defs>
          <radialGradient id="cw-glow"><stop offset="0%" stopColor="#C6FF3D" stopOpacity="0.14" /><stop offset="100%" stopColor="#C6FF3D" stopOpacity="0" /></radialGradient>
        </defs>
        <circle cx={CX} cy={CY} r={R + 20} fill="url(#cw-glow)" />
        <polygon points={slots.map((i) => pos(i).join(',')).join(' ')} fill="none" stroke="#262A36" strokeDasharray="3 6" />
        {[0.33, 0.66].map((k) => <circle key={k} cx={CX} cy={CY} r={R * k} fill="none" stroke="#1c1f29" />)}

        <AnimatePresence>
          {pairs.map(([i, j, s]) => {
            const [x1, y1] = pos(i), [x2, y2] = pos(j)
            const same = players[i].role === players[j].role
            const color = same ? '#FF6A3D' : '#C6FF3D'
            return (
              <g key={`${players[i].id}-${players[j].id}`}>
              <motion.line x1={x1} y1={y1} x2={x2} y2={y2}
                stroke={color} strokeWidth={same ? 1.4 : 1.5 + s * 4.5} strokeOpacity={same ? 0.55 : 0.25 + s * 0.6}
                strokeDasharray={same ? '5 6' : undefined}
                initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.55, ease: 'easeOut' }} />
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth="16"><title>{`${players[i].surname} + ${players[j].surname}: ${same ? 'same role, they overlap' : 'different roles, they complement each other'} (fit ${Math.round(s * 100)}%)`}</title></line>
              </g>
            )
          })}
        </AnimatePresence>

        {slots.map((i) => {
          const [x, y] = pos(i)
          const p = players[i]
          if (!p) {
            return (
              <g key={`e${i}`} data-slot={i} opacity="0.95" role={onEmpty ? 'button' : undefined} tabIndex={onEmpty ? 0 : undefined} aria-label={`Empty slot ${i + 1}. Press to find players for it`}
                style={{ cursor: onEmpty ? 'pointer' : 'default' }} onClick={() => onEmpty?.()} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onEmpty?.())}>
                <polygon points={frame(x, y)} fill={overSlot === i ? 'rgba(198,255,61,0.18)' : drag ? 'rgba(198,255,61,0.05)' : '#0d0f14'} stroke={drag ? '#C6FF3D' : '#3a4050'} strokeWidth={overSlot === i ? 3 : 1.5} strokeDasharray="4 5" className={drag && overSlot !== i ? 'slot-pulse' : undefined} />
                <text x={x} y={y - 2} textAnchor="middle" fill={drag ? '#C6FF3D' : '#5d6373'} fontFamily="Big Shoulders Display" fontWeight="800" fontSize="26">+</text>
                <text x={x} y={y + 20} textAnchor="middle" fill={drag ? '#C6FF3D' : '#5d6373'} fontFamily="Barlow Semi Condensed" fontWeight="600" fontSize="11" letterSpacing="2.5">{drag ? 'DROP HERE' : `SLOT ${i + 1}`}</text>
              </g>
            )
          }
          const color = ROLE_INFO[p.role].color
          return (
            <motion.g key={p.id} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }}
              transition={{ type: 'spring', stiffness: 380, damping: 26 }} style={{ transformOrigin: `${x}px ${y}px`, cursor: 'pointer' }}
              data-slot={i} role="button" tabIndex={0} aria-label={`${p.name}, ${p.role}. Press to remove from roster`}
              onClick={() => onRemove(p)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onRemove(p))}>
              <polygon points={frame(x, y)} fill={overSlot === i ? '#1e2a14' : '#12141c'} stroke={overSlot === i ? '#C6FF3D' : color} strokeWidth={overSlot === i ? 3.5 : 2} />
              {overSlot === i && <text x={x} y={y - 42} textAnchor="middle" fill="#C6FF3D" fontFamily="Barlow Semi Condensed" fontWeight="700" fontSize="12" letterSpacing="2.5">DROP TO REPLACE</text>}
              <rect x={x - 64} y={y - 23} width="4" height="46" fill={color} />
              <text x={x - 50} y={y - 12} fill={color} fontFamily="Barlow Semi Condensed" fontWeight="700" fontSize="13" letterSpacing="2">{p.role.toUpperCase()}</text>
              <text x={x - 50} y={y + 12} fill="#ECE8DF" fontFamily="Big Shoulders Display" fontWeight="900" fontSize="25" style={{ textTransform: 'uppercase' }}>{p.surname}</text>
              <text x={x + 58} y={y - 12} textAnchor="end" fill={p.tier.color} fontFamily="Big Shoulders Display" fontWeight="900" fontSize="22">{p.rating}</text>
              <text x={x - 50} y={y + 27} fill="#8A8F9E" fontFamily="JetBrains Mono" fontSize="11">{p.handle}</text>
            </motion.g>
          )
        })}
      </svg>
      <div style={{ position: 'absolute', left: '50%', top: `${(CY / H) * 100}%`, transform: 'translate(-50%,-50%)', textAlign: 'center', pointerEvents: 'none' }}>
        {center}
      </div>
    </div>
  )
}
