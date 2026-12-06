import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { PLAYERS } from '../data/players.js'
import { applyFilters, defaultFilters } from '../logic/filters.js'
import FilterBar from '../components/FilterBar.jsx'
import ScoutCard from '../components/ScoutCard.jsx'
import SectionHead from '../components/SectionHead.jsx'
import { VIEWS } from '../views.js'
import { ROSTER_SIZE } from '../logic/config.js'
import PlayerList from '../components/PlayerList.jsx'
import { useLayoutMode } from '../components/ViewToggle.jsx'

export default function Hub({ ctx }) {
  const { view, roster, togglePick, openProfile } = ctx
  const [filters, setFilters] = useState(defaultFilters())
  const [layout, setLayout] = useLayoutMode()
  const list = useMemo(() => applyFilters(PLAYERS, filters), [filters])
  const full = roster.length >= ROSTER_SIZE
  const canBuild = VIEWS[view].canBuild

  return (
    <div>
      <SectionHead index="01" kicker="Scouting pool" title="The pool"
        sub={canBuild ? 'Twenty fictional players. Filter, open a profile, or add straight to your roster.' : 'Twenty fictional players. Filter and open a profile for the full read.'}
        right={<button className="btn btn-primary" onClick={ctx.startTour}>▶ Guided demo · 3 min</button>} />
      <div style={{ marginBottom: 26 }}>
        <FilterBar filters={filters} setFilters={setFilters} shown={list.length} total={PLAYERS.length} layout={layout} setLayout={setLayout} />
      </div>

      {list.length === 0 ? (
        <div className="panel cut"><div className="in" style={{ padding: '56px 24px', textAlign: 'center' }}>
          <div className="f-display" style={{ fontSize: 44 }}>Nobody matches</div>
          <p style={{ color: '#8A8F9E', margin: '8px 0 20px' }}>Loosen a filter or two. The pool only has 20 players.</p>
          <button className="btn btn-primary" onClick={() => setFilters(defaultFilters())}>Reset filters</button>
        </div></div>
      ) : layout === 'list' ? (
        <PlayerList players={list} roster={roster} full={full} canPick={canBuild} onOpen={(p) => openProfile(p.id)} onPick={togglePick} filters={filters} setFilters={setFilters}
          onCompare={ctx.canCompare ? ctx.toggleCompare : undefined} comparePick={ctx.cmpPick} />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 18 }}>
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => {
              const picked = roster.includes(p.id)
              return <ScoutCard key={p.id} p={p} index={i} onOpen={() => openProfile(p.id)}
                onPick={canBuild ? togglePick : undefined} picked={picked} disabled={full && !picked}
                onCompare={ctx.canCompare ? ctx.toggleCompare : undefined} comparing={ctx.cmpPick.includes(p.id)} />
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
