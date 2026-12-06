import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PLAYERS } from '../data/players.js'
import { applyFilters, defaultFilters } from '../logic/filters.js'
import { synergy, rosterTip, bestFillIn } from '../logic/synergy.js'
import { ROLES, ROLE_INFO, ROSTER_SIZE, ROSTER_WORD } from '../logic/config.js'
import ChemistryWeb from '../components/ChemistryWeb.jsx'
import AnalystNote from '../components/AnalystNote.jsx'
import FilterBar from '../components/FilterBar.jsx'
import ScoutCard from '../components/ScoutCard.jsx'
import Counter from '../components/Counter.jsx'
import Radar from '../components/Radar.jsx'
import SectionHead from '../components/SectionHead.jsx'
import { RoleIcon, RoleBadge } from '../components/icons.jsx'
import { sfx } from '../sound.js'
import RosterDock from '../components/RosterDock.jsx'
import PlayerList from '../components/PlayerList.jsx'
import { useLayoutMode } from '../components/ViewToggle.jsx'
import { usePlayerDrag, DragGhost } from '../components/usePlayerDrag.jsx'
import Hint from '../components/Hint.jsx'

const BASE = defaultFilters({ hidePicked: true })
const MIN_FILL_GAIN = 3 // only suggest a move when it is worth making

export default function Builder({ ctx }) {
  const { roster, rosterPlayers, syn, togglePick, setRoster, clearRoster, openReport } = ctx
  const [filters, setFilters] = useState(BASE)
  const [hover, setHover] = useState(null)
  const [scan, setScan] = useState(0)
  const wasComplete = useRef(syn.complete)
  const webRef = useRef(null)
  const poolRef = useRef(null)
  const [layout, setLayout] = useLayoutMode()

  // drag a player from the pool onto the web: empty slot or anywhere = add, filled slot = replace
  const handleDrop = useCallback((p, over) => {
    if (roster.includes(p.id)) return
    if (over.kind === 'slot' && rosterPlayers[over.index]) {
      const out = rosterPlayers[over.index]
      const before = roster
      sfx.pick(); setRoster(roster.map((id) => (id === out.id ? p.id : id)))
      ctx.notify(`${p.name} replaces ${out.name}`, 'ok', { label: 'Undo', onClick: () => setRoster(before) })
    } else if (roster.length < ROSTER_SIZE) {
      sfx.pick(); setRoster([...roster, p.id]); ctx.notify(`Added ${p.name} · ${roster.length + 1}/${ROSTER_SIZE}`)
    } else {
      sfx.warn(); ctx.notify('Roster is full. Drop onto a player to replace them.', 'warn')
    }
  }, [roster, rosterPlayers, setRoster, ctx])
  const dnd = usePlayerDrag({ onDrop: handleDrop, canDrag: (p) => !roster.includes(p.id) })

  const list = useMemo(() => applyFilters(PLAYERS, filters, roster), [filters, roster])
  const tip = useMemo(() => rosterTip(rosterPlayers, PLAYERS), [rosterPlayers])
  const fill = useMemo(() => (rosterPlayers.length ? bestFillIn(rosterPlayers, PLAYERS) : null), [rosterPlayers])
  const full = roster.length >= ROSTER_SIZE
  // a hovered card can disappear (picked and hidden, filtered out, or layout switched) without a mouse-leave event
  useEffect(() => { if (hover && (layout === 'list' || !list.some((p) => p.id === hover.id))) setHover(null) }, [list, layout, hover])

  useEffect(() => {
    if (syn.complete && !wasComplete.current) { setScan((k) => k + 1); sfx.chime() }
    wasComplete.current = syn.complete
  }, [syn.complete])

  const applyFill = (f) => {
    if (!f) return
    sfx.pick()
    const before = roster
    setRoster([...roster.filter((id) => id !== f.remove?.id), f.add.id])
    ctx.notify(f.remove ? `${f.add.name} replaces ${f.remove.name} · +${f.gain}` : `Added ${f.add.name} · +${f.gain}`, 'ok', { label: 'Undo', onClick: () => setRoster(before) })
  }
  const loadSample = () => {
    const ids = ['Vex Hollow', 'Nova Kane', 'Riot Sparrow', 'Blaze Merrin', 'Finn Harlow'].slice(0, ROSTER_SIZE).map((n) => PLAYERS.find((p) => p.name === n).id)
    sfx.pick(); setRoster(ids); ctx.notify('Sample roster loaded. It has a gap. Can you spot it?', 'info')
  }
  const findForSlot = () => { // click an empty slot: show the roles the roster is missing
    setFilters((f) => ({ ...f, roles: syn.missing.length ? syn.missing : [], hidePicked: true }))
    ctx.notify(syn.missing.length ? `Showing ${syn.missing.join(' and ')} players` : 'Showing the full pool', 'info')
    poolRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const hoverDelta = hover && !roster.includes(hover.id) && roster.length < ROSTER_SIZE ? synergy([...rosterPlayers, hover]).total - syn.total : null

  const center = (
    <div style={{ background: 'radial-gradient(circle, #0A0B0Ef2 58%, transparent 74%)', padding: '14px 34px' }}>
      <div className="label" style={{ fontSize: 11, color: '#ECE8DF' }}>{syn.complete ? 'Synergy' : roster.length ? 'Synergy · provisional' : 'Synergy'}</div>
      <Counter value={syn.total} duration={0.8} className="f-display" style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 'clamp(60px, 11vw, 112px)', lineHeight: 0.9, color: roster.length ? syn.band.color : '#3a4050' }} />
      <div className="f-display" style={{ fontSize: 22, color: roster.length ? syn.band.color : '#8A8F9E', letterSpacing: '0.12em' }}>{roster.length ? syn.band.label : 'No roster'}</div>
    </div>
  )

  return (
    <div>
      <SectionHead index="02" kicker="Team builder" title={`Build your ${ROSTER_WORD}`}
        sub={`Pick exactly ${ROSTER_WORD}. The lines show who fits with whom, and the score tells you why.`}
        right={<div className="flex flex-wrap gap-3">
          {roster.length === 0 && <button className="btn btn-ghost" onClick={loadSample}>Load sample roster</button>}
          <button className="btn btn-ghost" onClick={clearRoster} disabled={!roster.length}>Clear roster</button>
          <button className="btn btn-primary" disabled={!syn.complete} onClick={() => openReport({ type: 'roster' })}>{syn.complete ? 'Generate report →' : `${ROSTER_SIZE - roster.length} more to go`}</button>
        </div>} />

      <div className="grid grid-cols-1 gap-[22px] lg:grid-cols-[minmax(360px,1.15fr)_minmax(320px,1fr)]">
        <div ref={webRef} data-dropzone="web" className="panel cut cut-lg glass"><div className="in reg" style={{ padding: '18px 14px 12px', clipPath: 'inherit', overflow: 'visible' }}>
          {dnd.drag && <div aria-hidden="true" style={{ position: 'absolute', inset: 8, border: '2px dashed #C6FF3D', opacity: 0.75, pointerEvents: 'none', zIndex: 3 }} />}
          <div className="label" style={{ padding: '0 10px' }}><span className="idx">A /</span>Chemistry web · {roster.length}/{ROSTER_SIZE}<Hint text="Each line shows how well two players fit together. Bright, thick lines are different roles that complement each other. Thin dashed lines are the same role overlapping. The big number is the team synergy score out of 100." /></div>
          <ChemistryWeb players={rosterPlayers} onRemove={togglePick} onEmpty={findForSlot} center={center} drag={dnd.drag} />
          <div className="flex flex-wrap gap-x-5 gap-y-1 label" style={{ justifyContent: 'center', fontSize: 11, textTransform: 'none', letterSpacing: '0.02em', padding: '0 10px' }}>
            <span><b style={{ color: '#C6FF3D' }}>━</b> different roles, strong fit</span>
            <span><b style={{ color: '#FF6A3D' }}>┅</b> same role, overlap</span>
            <span>Click a player to remove</span>
          </div>
          <AnimatePresence>
            {scan > 0 && <motion.div key={scan} initial={{ top: '0%', opacity: 1 }} animate={{ top: '100%', opacity: 0.9 }} exit={{ opacity: 0 }} transition={{ duration: 1.1, ease: 'easeInOut' }}
              style={{ position: 'absolute', left: 0, right: 0, height: 3, background: '#C6FF3D', boxShadow: '0 0 24px 6px #C6FF3D88', pointerEvents: 'none' }} />}
          </AnimatePresence>
        </div></div>

        <div className="flex flex-col gap-5">
          <div className="panel cut"><div className="in" style={{ padding: 20, clipPath: 'inherit' }}>
            <div className="label" style={{ marginBottom: 14 }}><span className="idx">B /</span>Why this score<Hint text="The score out of 100 has three parts: role coverage (40), average player rating (35) and consistency (25). Each bar below shows one part and why it scored that way." /></div>
            {syn.parts.map((p) => (
              <div key={p.key} style={{ marginBottom: 14 }}>
                <div className="flex justify-between items-baseline">
                  <span style={{ fontWeight: 700, fontSize: 16 }}>{p.label}</span>
                  <span className="f-mono" style={{ fontWeight: 700 }}>{p.value.toFixed(0)}<span style={{ color: '#8A8F9E' }}> / {p.max}</span></span>
                </div>
                <div style={{ height: 8, background: '#262A36', margin: '5px 0 4px' }}>
                  <motion.div initial={false} animate={{ width: `${(p.value / p.max) * 100}%` }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} style={{ height: '100%', background: p.value / p.max > 0.7 ? '#C6FF3D' : p.value / p.max > 0.4 ? '#FFB224' : '#FF4D3D' }} />
                </div>
                <div style={{ fontSize: 14, color: '#8A8F9E' }}>{p.why}</div>
              </div>
            ))}
            <div className="flex gap-2 flex-wrap" style={{ marginTop: 6 }}>
              {ROLES.map((r) => (
                <span key={r} className="f-display flex items-center gap-1.5" style={{ padding: '4px 9px', fontSize: 13, letterSpacing: '0.07em', border: `1px solid ${syn.counts[r] ? ROLE_INFO[r].color : '#FF4D3D'}`, color: syn.counts[r] ? ROLE_INFO[r].color : '#FF4D3D', opacity: syn.counts[r] ? 1 : 0.85 }}>
                  <RoleIcon role={r} size={13} color="currentColor" />{r} × {syn.counts[r]}
                </span>
              ))}
            </div>
          </div></div>

          <AnalystNote tip={tip} action={fill && fill.gain >= MIN_FILL_GAIN && roster.length >= 1 ? (
            <button className="btn btn-primary" onClick={() => applyFill(fill)} style={{ fontSize: 15 }}>
              Best fill-in: {fill.remove ? `swap ${fill.remove.surname} for ${fill.add.surname}` : `add ${fill.add.surname}`} (+{fill.gain})
            </button>) : null} />
        </div>
      </div>

      <div ref={poolRef} style={{ marginTop: 40, scrollMarginTop: 120 }}>
        <div className="label" style={{ marginBottom: 12 }}><span className="idx">C /</span>Player pool</div>
        <div style={{ marginBottom: 22 }}>
          <FilterBar filters={filters} setFilters={setFilters} shown={list.length} total={PLAYERS.length - (filters.hidePicked ? roster.length : 0)} base={BASE} showHidePicked layout={layout} setLayout={setLayout} />
        </div>
        {list.length === 0 ? (
          <div className="panel cut"><div className="in" style={{ padding: 40, textAlign: 'center', clipPath: 'inherit' }}>
            <div className="f-display" style={{ fontSize: 36 }}>No players match</div>
            <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={() => setFilters(BASE)}>Reset filters</button>
          </div></div>
        ) : layout === 'list' ? (
          <PlayerList players={list} roster={roster} full={full} canPick onOpen={(p) => ctx.openProfile(p.id)} onPick={togglePick} onDragStart={dnd.begin} filters={filters} setFilters={setFilters}
            onCompare={ctx.canCompare ? ctx.toggleCompare : undefined} comparePick={ctx.cmpPick} />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 16 }}>
            <AnimatePresence mode="popLayout">
              {list.map((p, i) => <ScoutCard key={p.id} p={p} index={i} compact onOpen={() => ctx.openProfile(p.id)} onPick={togglePick} onDragStart={dnd.begin} picked={roster.includes(p.id)} disabled={full && !roster.includes(p.id)} onHover={setHover}
                onCompare={ctx.canCompare ? ctx.toggleCompare : undefined} comparing={ctx.cmpPick.includes(p.id)} />)}
            </AnimatePresence>
          </div>
        )}
        <p className="label" style={{ margin: '14px 0 0', textTransform: 'none', letterSpacing: 0, fontSize: 13 }}>Tip: drag a {layout === 'list' ? 'row' : 'card'} onto the chemistry web to add a player, or onto a player to replace them.</p>
      </div>

      <RosterDock targetRef={webRef} players={rosterPlayers} syn={syn} tip={tip} onJump={() => webRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })} onReport={() => openReport({ type: 'roster' })} drag={dnd.drag} />
      <DragGhost drag={dnd.drag} ghost={dnd.ghost} />

      {/* hover scout card: decide without leaving the screen */}
      <AnimatePresence>
        {hover && !dnd.drag && (
          <motion.aside key="hv" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.18 }}
            className="no-print" style={{ position: 'fixed', right: 20, bottom: 20, width: 290, zIndex: 40, pointerEvents: 'none' }} aria-hidden="true">
            <div className="panel cut glass" style={{ '--panel-border': ROLE_INFO[hover.role].color }}><div className="in" style={{ padding: '12px 12px 14px', clipPath: 'inherit' }}>
              <div className="flex justify-between items-center"><RoleBadge role={hover.role} size="sm" /><span className="label">Scout card</span></div>
              <div className="f-display" style={{ fontSize: 30, marginTop: 4 }}>{hover.name}</div>
              <Radar series={[{ player: hover }]} size={250} showValues={false} />
              <div className="f-mono flex justify-between" style={{ fontSize: 13 }}>
                <span>Rating <b style={{ color: hover.tier.color }}>{hover.rating}</b></span>
                {hoverDelta !== null && <span style={{ color: hoverDelta >= 0 ? '#C6FF3D' : '#FF4D3D' }}>If added: {hoverDelta >= 0 ? '+' : ''}{hoverDelta} score</span>}
              </div>
            </div></div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}
