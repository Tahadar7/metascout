import { motion } from 'framer-motion'
import { PLAYERS, byId } from '../data/players.js'
import { ROLE_INFO, ROSTER_SIZE } from '../logic/config.js'
import { plural } from '../logic/synergy.js'
import { statScores, scoutVerdict, STAT_LABELS } from '../logic/ratings.js'
import Radar from '../components/Radar.jsx'
import Counter from '../components/Counter.jsx'
import { RoleBadge } from '../components/icons.jsx'
import SectionHead from '../components/SectionHead.jsx'
import { VIEWS } from '../views.js'
import Dropdown from '../components/Dropdown.jsx'
import Hint from '../components/Hint.jsx'
import { playerOptions } from '../components/playerOptions.jsx'

const ROWS = [
  { key: 'kills', label: 'Kills', val: (p) => p.kills.toFixed(1), score: (s) => s.kills },
  { key: 'deaths', label: 'Deaths', val: (p) => p.deaths.toFixed(1), score: (s) => s.survival, note: 'lower is better' },
  { key: 'assists', label: 'Assists', val: (p) => p.assists.toFixed(1), score: (s) => s.assists },
  { key: 'win_rate', label: 'Win rate', val: (p) => `${p.win_rate}%`, score: (s) => s.win_rate },
  { key: 'damage_per_minute', label: 'Damage per minute', val: (p) => p.damage_per_minute, score: (s) => s.damage_per_minute },
  { key: 'consistency', label: 'Consistency', val: (p) => p.consistency, score: (s) => s.consistency },
]

export default function Profile({ ctx, self = false }) {
  const { view, roster, togglePick, go, selId, myId, setMyId } = ctx
  const id = self ? myId : selId
  const p = byId(id) || PLAYERS[0]
  const role = ROLE_INFO[p.role]
  const s = statScores(p)
  const v = scoutVerdict(p)
  const mates = PLAYERS.filter((x) => x.role === p.role)
  const rank = [...mates].sort((a, b) => b.rating - a.rating).findIndex((x) => x.id === p.id) + 1
  const avgOf = (fn) => mates.reduce((a, x) => a + fn(statScores(x)), 0) / mates.length
  const picked = roster.includes(p.id)
  const canBuild = VIEWS[view].canBuild
  const weakest = ROWS.map((r) => ({ r, d: r.score(s) - avgOf(r.score) })).sort((a, b) => a.d - b.d)[0]

  return (
    <div>
      <SectionHead index={self ? '01' : '02'} kicker={self ? 'Player view · how scouts see you' : `Player profile · ${role.short}`}
        title={self ? 'My profile' : p.name}
        right={self ? (
          <div className="flex flex-col gap-1"><span className="label">I am</span>
            <Dropdown label="Choose which player you are" accent={role.color} minWidth={260} value={myId} options={playerOptions(PLAYERS)} onChange={setMyId} /></div>
        ) : <button className="btn btn-ghost" onClick={() => go('hub')}>← Back to pool</button>} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(260px,340px)_minmax(300px,1fr)_minmax(300px,400px)]">
        {/* identity */}
        <motion.div key={p.id + 'id'} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
          <div className="panel cut cut-lg" style={{ '--panel-border': p.tier.color, '--panel-fill': '#12141c' }}>
            <div className="in" style={{ padding: '26px 26px 24px 30px', overflow: 'hidden', clipPath: 'inherit' }}>
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 6, background: role.color }} />
              <div className="f-display" aria-hidden="true" style={{ position: 'absolute', right: -10, top: -30, fontSize: 240, color: p.tier.color, opacity: 0.08, lineHeight: 1 }}>{p.rating}</div>
              <RoleBadge role={p.role} />
              <div className="label" style={{ marginTop: 22, letterSpacing: '0.26em' }}>{p.handle}</div>
              <div className="f-display" style={{ fontSize: 58, marginTop: 4 }}>{p.surname}</div>
              <div className="flex items-end gap-3" style={{ marginTop: 22 }}>
                <Counter value={p.rating} className="f-display" style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 110, lineHeight: 0.8, color: p.tier.color }} />
                <div style={{ paddingBottom: 6 }}>
                  <div className="f-display" style={{ fontSize: 24, color: p.tier.color }}>{p.tier.name}</div>
                  <div className="label" style={{ fontSize: 11 }}>Overall rating<Hint text="A score out of 100 for how good this player is at their own role. Carries are judged mainly on kills and damage, Supports on assists and win rate." /></div>
                </div>
              </div>
              <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #262A36' }}>
                <div className="label">#{rank} of {mates.length} {plural(p.role)}</div>
                <p style={{ margin: '6px 0 0', fontSize: 17, lineHeight: 1.35 }}>{role.blurb}</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* radar */}
        <div className="panel cut glass"><div className="in reg" style={{ padding: '18px 10px 14px', clipPath: 'inherit' }}>
          <div className="label" style={{ padding: '0 14px' }}><span className="idx">A /</span>Stat shape</div>
          <Radar key={p.id} series={[{ player: p }]} size={420} />
          <p className="label" style={{ textAlign: 'center', margin: '2px 14px 0', fontSize: 11, textTransform: 'none', letterSpacing: '0.02em' }}>Further out is better. Deaths are flipped into <b style={{ color: '#ECE8DF' }}>Survival</b>, so a long spike always means good.</p>
        </div></div>

        {/* stat bars + verdict */}
        <div className="flex flex-col gap-5">
          <div className="panel cut"><div className="in" style={{ padding: 20, clipPath: 'inherit' }}>
            <div className="label" style={{ marginBottom: 12 }}><span className="idx">B /</span>Key stats · tick = {p.role} average<Hint text="The white tick on each bar is the average for players in the same role. A bar past the tick means above normal for that role." /></div>
            {ROWS.map((r, i) => {
              const val = r.score(s), avg = avgOf(r.score)
              return (
                <div key={r.key} style={{ marginBottom: 13 }}>
                  <div className="flex justify-between items-baseline">
                    <span style={{ fontWeight: 600, fontSize: 15 }}>{r.label}{r.note && <span className="label" style={{ fontSize: 11, marginLeft: 6, textTransform: 'none', letterSpacing: 0 }}>({r.note})</span>}</span>
                    <span className="f-mono" style={{ fontWeight: 700 }}>{r.val(p)}</span>
                  </div>
                  <div style={{ position: 'relative', height: 8, background: '#262A36', marginTop: 5 }}>
                    <motion.div key={p.id + r.key} initial={{ width: 0 }} animate={{ width: `${Math.max(val, 0.03) * 100}%` }} transition={{ duration: 0.7, delay: 0.1 + i * 0.06, ease: [0.22, 1, 0.36, 1] }} style={{ height: '100%', background: role.color }} />
                    <div title={`${p.role} average`} style={{ position: 'absolute', left: `${avg * 100}%`, top: -3, bottom: -3, width: 2, background: '#ECE8DF' }} />
                  </div>
                </div>
              )
            })}
          </div></div>

          <div className="panel cut" style={{ '--panel-border': `${role.color}88` }}><div className="in" style={{ padding: 20, clipPath: 'inherit' }}>
            <div className="label"><span className="idx">C /</span>{self ? 'What scouts see' : 'Scout read'}</div>
            <p style={{ fontSize: 20, fontWeight: 600, margin: '8px 0 12px', lineHeight: 1.25 }}>{v.line}</p>
            <div style={{ fontSize: 15, color: '#8A8F9E' }}>
              <span style={{ color: '#3DF2B0' }}>▲ Strength:</span> {v.strengths.map((x) => STAT_LABELS[x.key]).join(' and ')}.<br />
              <span style={{ color: v.watch.low ? '#FF4D3D' : '#FFB224' }}>▼ {self ? 'Level up' : 'Watch-out'}:</span> {v.watch.text}.
              {self && <><br /><span style={{ color: '#ECE8DF' }}>Biggest gap to the average {p.role}:</span> {weakest.r.label.toLowerCase()}.</>}
            </div>
          </div></div>

          <div className="flex flex-wrap gap-3">
            {canBuild && !self && <button className="btn btn-primary" onClick={() => togglePick(p)} disabled={!picked && roster.length >= ROSTER_SIZE}>{picked ? 'Remove from roster' : roster.length >= 5 ? 'Roster full' : '+ Add to roster'}</button>}
            {!self && VIEWS[view].tabs.includes('compare') && <button className="btn btn-ghost" onClick={() => ctx.startCompare(p.id)}>Compare</button>}
            <button className="btn btn-ghost" onClick={() => ctx.openReport({ type: 'player', id: p.id })}>{self ? 'My scouting report' : 'Scouting report'}</button>
          </div>
        </div>
      </div>
    </div>
  )
}
