import { useMemo, useState } from 'react'
import { useReactTable, getCoreRowModel, getSortedRowModel, flexRender } from '@tanstack/react-table'
import { PLAYERS } from '../data/players.js'
import { applyFilters, defaultFilters } from '../logic/filters.js'
import { ROLES, ROLE_INFO, RATING_WEIGHTS, SYNERGY, TIERS, SCORE_BANDS, STAT_RANGES } from '../logic/config.js'
import { STAT_LABELS } from '../logic/ratings.js'
import FilterBar from '../components/FilterBar.jsx'
import SectionHead from '../components/SectionHead.jsx'
import { RoleBadge } from '../components/icons.jsx'

const COLS_LABEL = { kills: 'Kills', deaths: 'Deaths', assists: 'Assists', win_rate: 'Win %', damage_per_minute: 'Dmg/min', consistency: 'Consist.' }

function download(rows) {
  const head = 'name,role,kills,deaths,assists,win_rate,damage_per_minute,consistency'
  const body = rows.map((p) => [p.name, p.role, p.kills, p.deaths, p.assists, p.win_rate, p.damage_per_minute, p.consistency].join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([`${head}\n${body}\n`], { type: 'text/csv' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: 'players-demo-data.csv' })
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500) // some browsers read the file a moment after the click
}

// Column definitions for the TanStack table. Sorting and column resizing come from the library.
const num = (k, d) => ({ id: k, header: COLS_LABEL[k], size: 96, accessorFn: (p) => p[k], cell: (c) => (d === undefined ? c.getValue() : c.getValue().toFixed(d)), meta: { mono: true, right: true } })
const TABLE_COLS = [
  { id: 'row', header: 'No.', size: 64, enableSorting: false, enableResizing: false, cell: (c) => c.row.index + 1, meta: { mono: true, right: true, muted: true } },
  { id: 'name', header: 'Name', size: 190, accessorFn: (p) => p.name, cell: (c) => <b>{c.getValue()}</b> },
  { id: 'role', header: 'Role', size: 140, accessorFn: (p) => p.role, cell: (c) => <RoleBadge role={c.getValue()} size="sm" /> },
  num('kills', 1), num('deaths', 1), num('assists', 1), num('win_rate'), num('damage_per_minute'), num('consistency'),
  { id: 'rating', header: 'Rating', size: 96, accessorFn: (p) => p.rating, cell: (c) => <b style={{ color: c.row.original.tier.color }}>{c.getValue()}</b>, meta: { mono: true, right: true } },
  { id: 'tier', header: 'Tier', size: 110, accessorFn: (p) => p.rating, cell: (c) => <span className="f-display" style={{ color: c.row.original.tier.color, fontSize: 17, letterSpacing: '0.06em' }}>{c.row.original.tier.name}</span> },
]

export function DataTable() {
  const [filters, setFilters] = useState(defaultFilters({ sortKey: 'name', sortDir: 'asc' }))
  const base = defaultFilters({ sortKey: 'name', sortDir: 'asc' })
  const [sorting, setSorting] = useState([{ id: 'name', desc: false }])
  const [columnSizing, setColumnSizing] = useState({})
  const rows = useMemo(() => applyFilters(PLAYERS, filters), [filters])
  const table = useReactTable({
    data: rows, columns: TABLE_COLS, state: { sorting, columnSizing }, onSortingChange: setSorting, onColumnSizingChange: setColumnSizing,
    getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel(), columnResizeMode: 'onChange', enableSortingRemoval: false, minSize: 56,
  })
  const counts = ROLES.map((r) => [r, PLAYERS.filter((p) => p.role === r).length])
  const resized = Object.keys(columnSizing).length > 0
  return (
    <div>
      <SectionHead index="01" kicker="Admin · data" title="Data" sub="The full mock dataset behind every score. Nothing is hidden, and nothing here is real."
        right={<button className="btn btn-primary" onClick={() => download(table.getRowModel().rows.map((r) => r.original))}>Download CSV ({rows.length})</button>} />
      <div className="flex flex-wrap gap-3" style={{ marginBottom: 20 }}>
        {[['Players', PLAYERS.length], ['Roles', ROLES.length], ['Fields', 8], ['Source', 'players.csv']].map(([k, v]) => (
          <div key={k} className="panel cut cut-sm"><div className="in" style={{ padding: '10px 18px', clipPath: 'inherit' }}><div className="label" style={{ fontSize: 11 }}>{k}</div><div className="f-display" style={{ fontSize: 30, color: '#C6FF3D' }}>{v}</div></div></div>
        ))}
        {counts.map(([r, n]) => <div key={r} className="panel cut cut-sm"><div className="in" style={{ padding: '10px 18px', clipPath: 'inherit' }}><RoleBadge role={r} size="sm" /><div className="f-display" style={{ fontSize: 30 }}>{n} <span className="label">players</span></div></div></div>)}
      </div>
      <div style={{ marginBottom: 12 }}><FilterBar filters={filters} setFilters={setFilters} shown={rows.length} total={PLAYERS.length} base={base} noSort /></div>
      <div className="flex flex-wrap items-center justify-between gap-2" style={{ marginBottom: 8 }}>
        <span className="label" style={{ textTransform: 'none', letterSpacing: 0, fontSize: 13 }}>Click a column title to sort. Drag the line at the edge of a title to resize that column.</span>
        <button className="btn btn-ghost" disabled={!resized} onClick={() => setColumnSizing({})} style={{ padding: '7px 12px', fontSize: 13 }}>Reset columns</button>
      </div>
      <div className="panel cut"><div className="in" style={{ clipPath: 'inherit', overflowX: 'auto' }}>
        <table style={{ width: table.getTotalSize(), minWidth: '100%', tableLayout: 'fixed', borderCollapse: 'collapse', fontSize: 16 }}>
          <thead>{table.getHeaderGroups().map((hg) => (
            <tr key={hg.id}>{hg.headers.map((h) => {
              const m = h.column.columnDef.meta || {}; const dir = h.column.getIsSorted(); const can = h.column.getCanSort()
              return (
                <th key={h.id} scope="col" aria-sort={dir ? (dir === 'asc' ? 'ascending' : 'descending') : undefined} className="label"
                  style={{ width: h.getSize(), position: 'relative', textAlign: m.right ? 'right' : 'left', padding: 0, borderBottom: '1px solid #262A36', background: '#11131A' }}>
                  {can ? (
                    <button type="button" onClick={h.column.getToggleSortingHandler()} aria-label={`Sort by ${h.column.columnDef.header}`}
                      style={{ all: 'unset', cursor: 'pointer', boxSizing: 'border-box', width: '100%', padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 6, justifyContent: m.right ? 'flex-end' : 'flex-start', color: dir ? '#C6FF3D' : 'inherit' }}>
                      {flexRender(h.column.columnDef.header, h.getContext())}<span aria-hidden="true" style={{ fontSize: 10, opacity: dir ? 1 : 0.35 }}>{dir === 'asc' ? '▲' : dir === 'desc' ? '▼' : '↕'}</span>
                    </button>
                  ) : <div style={{ padding: '12px 14px' }}>{flexRender(h.column.columnDef.header, h.getContext())}</div>}
                  {h.column.getCanResize() && (
                    <div onMouseDown={h.getResizeHandler()} onTouchStart={h.getResizeHandler()} onDoubleClick={() => h.column.resetSize()} role="separator" aria-orientation="vertical" aria-label={`Resize ${h.column.columnDef.header} column`}
                      style={{ position: 'absolute', right: 0, top: 0, height: '100%', width: 10, cursor: 'col-resize', touchAction: 'none', userSelect: 'none', display: 'flex', justifyContent: 'flex-end' }}>
                      <span style={{ width: 2, height: '100%', background: h.column.getIsResizing() ? '#C6FF3D' : '#262A36' }} />
                    </div>
                  )}
                </th>
              )
            })}</tr>))}
          </thead>
          <tbody>{table.getRowModel().rows.map((r) => (
            <tr key={r.id} style={{ borderBottom: '1px solid #1c1f29' }}>
              {r.getVisibleCells().map((c) => { const m = c.column.columnDef.meta || {}
                return <td key={c.id} className={m.mono ? 'f-mono' : undefined} style={{ padding: '10px 14px', textAlign: m.right ? 'right' : 'left', color: m.muted ? '#8A8F9E' : undefined, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{flexRender(c.column.columnDef.cell, c.getContext())}</td> })}
            </tr>))}
          </tbody>
        </table>
        {rows.length === 0 && <div style={{ padding: 30, textAlign: 'center', color: '#8A8F9E' }}>No rows match these filters.</div>}
      </div></div>
    </div>
  )
}

export function Rules() {
  const S = SYNERGY
  return (
    <div>
      <SectionHead index="02" kicker="Admin · transparency" title="Scoring rules" sub="The whole model fits on one screen. It is a simple, transparent rule, not a trained model." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
        <div className="panel cut"><div className="in" style={{ padding: 22, clipPath: 'inherit' }}>
          <div className="label" style={{ marginBottom: 10 }}><span className="idx">A /</span>Team synergy score (0 to 100)</div>
          {[['Role coverage', S.maxCoverage, `${S.pointsPerRole} points for each of the 4 roles covered. Lose ${S.duplicatePenalty} for each player beyond ${S.duplicateFreeLimit} sharing one role.`],
            ['Average performance', S.maxPerformance, `Average player rating, scaled from ${S.performanceFloor} (zero points) to ${S.performanceCeil} (full points).`],
            ['Consistency', S.maxConsistency, `Average consistency, scaled from ${S.consistencyFloor} (zero points) to ${S.consistencyCeil} (full points).`]].map(([n, m, d]) => (
            <div key={n} style={{ padding: '12px 0', borderTop: '1px solid #262A36' }}>
              <div className="flex justify-between"><b style={{ fontSize: 18 }}>{n}</b><span className="f-display" style={{ fontSize: 28, color: '#C6FF3D' }}>{m}</span></div>
              <div style={{ color: '#8A8F9E' }}>{d}</div>
            </div>))}
          <div style={{ borderTop: '1px solid #262A36', paddingTop: 12 }}>
            <div className="label" style={{ marginBottom: 6 }}>Score bands</div>
            <div className="flex gap-2 flex-wrap">{SCORE_BANDS.map((b) => <span key={b.label} className="f-display" style={{ border: `1px solid ${b.color}`, color: b.color, padding: '3px 10px', letterSpacing: '0.08em' }}>{b.label} · {b.min}+</span>)}</div>
          </div>
        </div></div>

        <div className="panel cut"><div className="in" style={{ padding: 22, clipPath: 'inherit' }}>
          <div className="label" style={{ marginBottom: 10 }}><span className="idx">B /</span>Player rating weights by role</div>
          {ROLES.map((r) => (
            <div key={r} style={{ padding: '10px 0', borderTop: '1px solid #262A36' }}>
              <RoleBadge role={r} size="sm" />
              <div className="flex flex-wrap gap-x-4 gap-y-1 f-mono" style={{ fontSize: 14, marginTop: 4 }}>
                {Object.entries(RATING_WEIGHTS[r]).map(([k, w]) => <span key={k}><span style={{ color: '#8A8F9E' }}>{STAT_LABELS[k]}</span> <b style={{ color: ROLE_INFO[r].color }}>{w}%</b></span>)}
              </div>
            </div>))}
          <div style={{ borderTop: '1px solid #262A36', paddingTop: 12 }}>
            <div className="label" style={{ marginBottom: 6 }}>Tiers</div>
            <div className="flex gap-2 flex-wrap">{TIERS.map((t) => <span key={t.name} className="f-display" style={{ border: `1px solid ${t.color}`, color: t.color, padding: '3px 10px', letterSpacing: '0.08em' }}>{t.name} · {t.min}+</span>)}</div>
          </div>
        </div></div>

        <div className="panel cut"><div className="in" style={{ padding: 22, clipPath: 'inherit' }}>
          <div className="label" style={{ marginBottom: 10 }}><span className="idx">C /</span>Roster tip order (first match wins)</div>
          <ol style={{ margin: 0, paddingLeft: 22, fontSize: 18, lineHeight: 1.7 }}>
            <li>A role is missing: name it, estimate the score gain, and also mention it if three or more players share one role.</li>
            <li>Three or more share a role (only possible on larger rosters): call out the duplication.</li>
            <li>Average consistency is under {S.lowConsistencyThreshold}: flag the least steady player.</li>
            <li>Otherwise: confirm the roster is balanced.</li>
          </ol>
          <div className="label" style={{ margin: '16px 0 6px' }}>Stat ranges used to scale each stat to 0 to 1</div>
          <div className="f-mono" style={{ fontSize: 13, color: '#8A8F9E', lineHeight: 1.7 }}>
            {Object.entries(STAT_RANGES).map(([k, [a, b]]) => <div key={k}>{STAT_LABELS[k === 'deaths' ? 'deaths' : k]}: {a} to {b}{k === 'deaths' ? ' (flipped, lower is better)' : ''}</div>)}
          </div>
          <p style={{ color: '#8A8F9E', margin: '14px 0 0' }}>All numbers live in one file, <span className="f-mono" style={{ color: '#ECE8DF' }}>src/logic/config.js</span>, so they can be tuned in rehearsal. Read-only here: this prototype has no editing or accounts.</p>
        </div></div>
      </div>
    </div>
  )
}
