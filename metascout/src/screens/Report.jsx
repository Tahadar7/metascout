import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PLAYERS, byId } from '../data/players.js'
import { ROLE_INFO } from '../logic/config.js'
import { scoutVerdict, STAT_LABELS } from '../logic/ratings.js'
import { synergy, rosterTip } from '../logic/synergy.js'
import Radar from '../components/Radar.jsx'
import Logo from '../components/Logo.jsx'
import SectionHead from '../components/SectionHead.jsx'
import { sfx } from '../sound.js'
import Dropdown from '../components/Dropdown.jsx'
import { playerOptions } from '../components/playerOptions.jsx'

const INK = '#111111', MUTE = '#5b5b55', PAPER = '#F4F1E9', RULE = '#cfc9ba'
const today = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

function Mark() { // DEMO DATA stamp, repeated in header, watermark and footer
  return <span className="f-display" style={{ border: '2px solid #c0392b', color: '#c0392b', padding: '2px 10px', fontSize: 15, letterSpacing: '0.14em', transform: 'rotate(-3deg)', display: 'inline-block' }}>DEMO DATA</span>
}

function PlayerPage({ p }) {
  const v = scoutVerdict(p)
  const role = ROLE_INFO[p.role]
  const rows = [['Kills', p.kills.toFixed(1)], ['Deaths', p.deaths.toFixed(1)], ['Assists', p.assists.toFixed(1)], ['Win rate', `${p.win_rate}%`], ['Damage per minute', p.damage_per_minute], ['Consistency', p.consistency]]
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: `3px solid ${INK}`, paddingBottom: 14 }}>
        <div>
          <div style={{ fontSize: 12, letterSpacing: '0.2em', color: MUTE, fontWeight: 700 }}>PLAYER SCOUTING REPORT</div>
          <div className="f-display" style={{ fontSize: 66, color: INK }}>{p.name}</div>
          <div className="f-display" style={{ fontSize: 22, color: role.color === '#3DF2B0' ? '#0c9a6c' : role.color === '#5CC8FF' ? '#1f86bd' : role.color === '#8B6BFF' ? '#6a45e6' : '#d8481d' }}>{p.role} · {role.short}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="f-display" style={{ fontSize: 96, lineHeight: 0.8, color: INK }}>{p.rating}</div>
          <div style={{ fontSize: 12, letterSpacing: '0.2em', color: MUTE, fontWeight: 700 }}>{p.tier.name.toUpperCase()} · OVERALL RATING</div>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginTop: 20 }} className="rep-cols">
        <div><Radar series={[{ player: p, color: '#111111' }]} size={330} paper /></div>
        <div>
          <div style={{ fontSize: 12, letterSpacing: '0.2em', color: MUTE, fontWeight: 700, marginBottom: 6 }}>KEY STATS</div>
          {rows.map(([k, val]) => <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: `1px solid ${RULE}`, fontSize: 17 }}><span>{k}</span><b className="f-mono">{val}</b></div>)}
        </div>
      </div>
      <div style={{ marginTop: 22, borderTop: `3px solid ${INK}`, paddingTop: 14 }}>
        <div style={{ fontSize: 12, letterSpacing: '0.2em', color: MUTE, fontWeight: 700 }}>SCOUT SUMMARY</div>
        <p style={{ fontSize: 24, fontWeight: 600, margin: '6px 0 10px', lineHeight: 1.2 }}>{v.line}</p>
        <p style={{ fontSize: 17, margin: '4px 0' }}><b style={{ color: '#0c7a55' }}>Strengths:</b> {v.strengths.map((s) => `${STAT_LABELS[s.key].toLowerCase()} (${s.text})`).join('; ')}.</p>
        <p style={{ fontSize: 17, margin: '4px 0' }}><b style={{ color: '#b3541b' }}>Watch-out:</b> {v.watch.text}.</p>
        <p style={{ fontSize: 15, color: MUTE, margin: '12px 0 0' }}>{role.blurb} Rating is weighted for what a {p.role} is expected to do.</p>
      </div>
    </>
  )
}

function RosterPage({ players }) {
  const s = synergy(players)
  const tip = rosterTip(players, PLAYERS)
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: `3px solid ${INK}`, paddingBottom: 14 }}>
        <div>
          <div style={{ fontSize: 12, letterSpacing: '0.2em', color: MUTE, fontWeight: 700 }}>ROSTER SCOUTING REPORT</div>
          <div className="f-display" style={{ fontSize: 60, color: INK }}>Team synergy</div>
          <div className="f-display" style={{ fontSize: 22, color: MUTE }}>{players.length} players · {s.complete ? 'complete roster' : 'provisional'}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="f-display" style={{ fontSize: 110, lineHeight: 0.8, color: INK }}>{s.total}</div>
          <div style={{ fontSize: 12, letterSpacing: '0.2em', color: MUTE, fontWeight: 700 }}>{s.band.label.toUpperCase()} · OUT OF 100</div>
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        {players.map((p) => (
          <div key={p.id} style={{ display: 'grid', gridTemplateColumns: '28px 1.4fr 1fr 60px', gap: 12, padding: '9px 0', borderBottom: `1px solid ${RULE}`, alignItems: 'center' }}>
            <span style={{ width: 14, height: 14, background: ROLE_INFO[p.role].color }} />
            <b className="f-display" style={{ fontSize: 24 }}>{p.name}</b>
            <span style={{ fontSize: 15, color: MUTE }}>{p.role} · win {p.win_rate}% · consistency {p.consistency}</span>
            <b className="f-display" style={{ fontSize: 28, textAlign: 'right' }}>{p.rating}</b>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 20 }}>
        <div style={{ fontSize: 12, letterSpacing: '0.2em', color: MUTE, fontWeight: 700, marginBottom: 6 }}>HOW THE SCORE IS BUILT</div>
        {s.parts.map((p) => (
          <div key={p.key} style={{ marginBottom: 9 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 17 }}><b>{p.label}</b><span className="f-mono"><b>{p.value.toFixed(0)}</b> / {p.max}</span></div>
            <div style={{ height: 8, background: '#e2ddcf' }}><div style={{ height: '100%', width: `${(p.value / p.max) * 100}%`, background: INK }} /></div>
            <div style={{ fontSize: 14, color: MUTE }}>{p.why}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 16, borderTop: `3px solid ${INK}`, paddingTop: 12 }}>
        <div style={{ fontSize: 12, letterSpacing: '0.2em', color: MUTE, fontWeight: 700 }}>ANALYST NOTE</div>
        <div className="f-display" style={{ fontSize: 30 }}>{tip.title}</div>
        <p style={{ fontSize: 17, margin: '4px 0 0' }}>{tip.text}</p>
      </div>
    </>
  )
}

export default function Report({ ctx }) {
  const { view, rosterPlayers, reportTarget, selId, myId } = ctx
  useEffect(() => { ctx.clearReportTarget() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const self = view === 'player'
  const hasRoster = !self && rosterPlayers.length > 0
  const initial = (reportTarget && !(reportTarget.type === 'roster' && rosterPlayers.length === 0) ? reportTarget : null) || (self ? { type: 'player', id: myId } : hasRoster ? { type: 'roster' } : { type: 'player', id: selId })
  const [target, setTarget] = useState(initial)
  const [stage, setStage] = useState('gen')
  const [copied, setCopied] = useState(false)
  const effective = self ? { type: 'player', id: myId } : target
  const key = `${effective.type}-${effective.id ?? ''}`

  useEffect(() => { setStage('gen'); const t = setTimeout(() => { setStage('done'); sfx.chime() }, 1500); return () => clearTimeout(t) }, [key])

  const player = effective.type === 'player' ? byId(effective.id) : null
  const rosterOk = rosterPlayers.length > 0
  const summary = useMemo(() => {
    if (player) { const v = scoutVerdict(player); return `MetaScout (DEMO DATA) · ${player.name}, ${player.role}, rating ${player.rating} (${player.tier.name}). ${v.line} Watch-out: ${v.watch.text}.` }
    const s = synergy(rosterPlayers)
    return `MetaScout (DEMO DATA) · Roster: ${rosterPlayers.map((p) => `${p.name} (${p.role})`).join(', ')}. Synergy ${s.total}/100 (${s.band.label}). ${rosterTip(rosterPlayers, PLAYERS).text}`
  }, [player, rosterPlayers])

  const copy = async () => {
    let ok = false
    try { await navigator.clipboard.writeText(summary); ok = true } catch { /* blocked: try the old way below */ }
    if (!ok) { // fallback for pages opened from a file or without clipboard permission
      try { const t = document.createElement('textarea'); t.value = summary; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); ok = document.execCommand('copy'); t.remove() } catch { ok = false }
    }
    ctx.notify(ok ? 'Summary copied to the clipboard' : 'Could not copy. Select the summary text and copy it by hand.', ok ? 'ok' : 'warn')
    setCopied(ok); setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div>
      <div className="no-print">
        <SectionHead index="05" kicker="Scouting report" title={self ? 'My report' : 'One-page report'}
          sub="A short, shareable summary. Print it or save it as a PDF."
          right={<div className="flex flex-wrap gap-3">
            {!self && (
              <div role="tablist" className="flex" style={{ border: '1px solid #262A36' }}>
                {[['player', 'Player'], ['roster', 'Roster']].map(([t, l]) => (
                  <button key={t} role="tab" aria-selected={target.type === t} disabled={t === 'roster' && !rosterOk} onClick={() => setTarget(t === 'roster' ? { type: 'roster' } : { type: 'player', id: selId })}
                    className="f-display" style={{ all: 'unset', cursor: t === 'roster' && !rosterOk ? 'not-allowed' : 'pointer', padding: '10px 16px', fontSize: 16, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', background: target.type === t ? '#C6FF3D' : 'transparent', color: target.type === t ? '#0A0B0E' : t === 'roster' && !rosterOk ? '#4a4f5c' : '#ECE8DF' }}>{l}</button>
                ))}
              </div>
            )}
            {!self && target.type === 'player' && (
              <Dropdown label="Player for report" minWidth={250} value={target.id} options={playerOptions(PLAYERS)} onChange={(v) => setTarget({ type: 'player', id: v })} />
            )}
            <button className="btn btn-ghost" onClick={copy}>{copied ? 'Copied ✓' : 'Copy summary'}</button>
            <button className="btn btn-primary" disabled={stage !== 'done'} onClick={() => window.print()}>Print / Save PDF</button>
          </div>} />
      </div>

      <div style={{ position: 'relative', maxWidth: 794, margin: '0 auto' }}>
        <AnimatePresence mode="wait">
          {stage === 'gen' ? (
            <motion.div key="gen" className="no-print" exit={{ opacity: 0 }} style={{ background: PAPER, minHeight: 520, position: 'relative', overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
              <div style={{ textAlign: 'center', color: INK }}>
                <div className="f-display" style={{ fontSize: 40 }}>Generating report</div>
                <div className="f-mono" style={{ fontSize: 13, color: MUTE, marginTop: 6 }}>Compiling stats · scoring roles · writing the summary</div>
              </div>
              <motion.div initial={{ top: '0%' }} animate={{ top: '100%' }} transition={{ duration: 1.3, ease: 'linear' }} style={{ position: 'absolute', left: 0, right: 0, height: 4, background: '#C6FF3D', boxShadow: '0 0 20px 4px #C6FF3D' }} />
            </motion.div>
          ) : (
            <motion.article key="page" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="a4"
              style={{ background: PAPER, color: INK, position: 'relative', overflow: 'hidden', padding: '34px 40px 28px', minHeight: 1040, boxShadow: '0 30px 80px rgba(0,0,0,0.6)' }}>
              <div aria-hidden="true" className="f-display" style={{ position: 'absolute', top: '42%', left: '50%', transform: 'translate(-50%,-50%) rotate(-24deg)', fontSize: 190, color: 'rgba(192,57,43,0.07)', whiteSpace: 'nowrap', pointerEvents: 'none', letterSpacing: '0.04em' }}>DEMO DATA</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Logo size={30} color="#111" /><span className="f-display" style={{ fontSize: 26 }}>MetaScout</span></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 13, color: MUTE }}><span>{today()}</span><Mark /></div>
              </div>
              {player ? <PlayerPage p={player} /> : <RosterPage players={rosterPlayers} />}
              <div style={{ position: 'absolute', left: 40, right: 40, bottom: 18, borderTop: `1px solid ${RULE}`, paddingTop: 8, fontSize: 12, color: MUTE, display: 'flex', justifyContent: 'space-between' }}>
                <span>MetaScout prototype · DEMO DATA · all players are fictional · no real-world accuracy is claimed</span><span>Page 1 of 1</span>
              </div>
            </motion.article>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
