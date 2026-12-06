import { motion } from 'framer-motion'
import { PLAYERS, byId } from '../data/players.js'
import { ROLE_INFO } from '../logic/config.js'
import Radar from '../components/Radar.jsx'
import SectionHead from '../components/SectionHead.jsx'
import { RoleBadge } from '../components/icons.jsx'
import Dropdown from '../components/Dropdown.jsx'
import { playerOptions } from '../components/playerOptions.jsx'

const ROWS = [
  ['Overall rating', (p) => p.rating, (v) => v, true],
  ['Kills', (p) => p.kills, (v) => v.toFixed(1), true],
  ['Deaths', (p) => p.deaths, (v) => v.toFixed(1), false],
  ['Assists', (p) => p.assists, (v) => v.toFixed(1), true],
  ['Win rate', (p) => p.win_rate, (v) => `${v}%`, true],
  ['Damage per minute', (p) => p.damage_per_minute, (v) => v, true],
  ['Consistency', (p) => p.consistency, (v) => v, true],
]

// kept outside Compare: a component declared inside another is a new type every render and would remount (closing its menu and dropping focus)
function Pick({ i, color, cmp, setCmp }) {
  return (
    <div className="flex flex-col gap-1"><span className="label" style={{ color }}>Player {i ? 'B' : 'A'}</span>
      <Dropdown label={`Player ${i ? 'B' : 'A'}`} accent={color} minWidth={250} value={cmp[i]} options={playerOptions(PLAYERS, cmp[1 - i])}
        onChange={(v) => setCmp((c) => (i ? [c[0], v] : [v, c[1]]))} />
    </div>
  )
}

export default function Compare({ ctx }) {
  const { cmp, setCmp } = ctx
  const a = byId(cmp[0]), b = byId(cmp[1])
  const ca = ROLE_INFO[a.role].color
  const cb = a.role === b.role ? '#ECE8DF' : ROLE_INFO[b.role].color
  let wa = 0, wb = 0
  const rows = ROWS.map(([label, get, fmt, high]) => {
    const x = get(a), y = get(b)
    const win = x === y ? 0 : (x > y) === high ? 1 : -1
    if (win === 1) wa++; if (win === -1) wb++
    return { label, x, y, fmt, win, max: Math.max(x, y) * 1.1 }
  })
  const verdict = wa === wb ? 'Dead even across the board.' : `${wa > wb ? a.name : b.name} wins ${Math.max(wa, wb)} of ${ROWS.length} categories.`

  return (
    <div>
      <SectionHead index="03" kicker="Head to head" title="Compare" sub="Two players, side by side. The brighter bar wins the row." right={<div className="flex gap-4 flex-wrap"><Pick i={0} color={ca} cmp={cmp} setCmp={setCmp} /><Pick i={1} color={cb} cmp={cmp} setCmp={setCmp} /></div>} />
      <div className="grid grid-cols-1 gap-[22px] lg:grid-cols-[minmax(300px,1fr)_minmax(320px,1.1fr)]">
        <div className="panel cut glass"><div className="in" style={{ padding: 16, clipPath: 'inherit' }}>
          <div className="flex justify-between" style={{ padding: '0 6px' }}>
            <div><RoleBadge role={a.role} size="sm" /><div className="f-display" style={{ fontSize: 34, color: ca }}>{a.surname}</div></div>
            <div style={{ textAlign: 'right' }}><RoleBadge role={b.role} size="sm" /><div className="f-display" style={{ fontSize: 34, color: cb }}>{b.surname}</div></div>
          </div>
          <Radar series={[{ player: a, color: ca }, { player: b, color: cb }]} size={420} showValues={false} />
        </div></div>
        <div className="panel cut"><div className="in" style={{ padding: '18px 20px', clipPath: 'inherit' }}>
          {rows.map((r, i) => (
            <div key={r.label} style={{ marginBottom: 15 }}>
              <div className="label" style={{ textAlign: 'center', marginBottom: 4 }}>{r.label}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '64px 1fr 1fr 64px', gap: 8, alignItems: 'center' }}>
                <b className="f-mono" style={{ textAlign: 'right', opacity: r.win === -1 ? 0.5 : 1 }}>{r.fmt(r.x)}</b>
                <div style={{ height: 12, background: '#1c1f29', display: 'flex', justifyContent: 'flex-end' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(r.x / r.max) * 100}%` }} transition={{ duration: 0.7, delay: i * 0.05 }} style={{ background: ca, opacity: r.win === -1 ? 0.35 : 1 }} />
                </div>
                <div style={{ height: 12, background: '#1c1f29' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(r.y / r.max) * 100}%` }} transition={{ duration: 0.7, delay: i * 0.05 }} style={{ background: cb, opacity: r.win === 1 ? 0.35 : 1 }} />
                </div>
                <b className="f-mono" style={{ opacity: r.win === 1 ? 0.5 : 1 }}>{r.fmt(r.y)}</b>
              </div>
            </div>
          ))}
          <div className="f-display" style={{ fontSize: 30, textAlign: 'center', marginTop: 10, color: '#C6FF3D' }}>{verdict}</div>
          <p className="label" style={{ textAlign: 'center', textTransform: 'none', letterSpacing: 0, fontSize: 12, margin: '4px 0 0' }}>Fewer deaths counts as a win. Ratings are weighted by role, so compare across roles with care.</p>
        </div></div>
      </div>
    </div>
  )
}
