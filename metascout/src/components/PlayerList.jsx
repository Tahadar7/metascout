import { ROLE_INFO } from '../logic/config.js'
import { RoleBadge } from './icons.jsx'
import { justDragged } from './usePlayerDrag.jsx'

// Compact sortable table of players (the "List" layout).
const COLS = [
  { key: 'rating', label: 'Rating', cls: '' },
  { key: 'kills', label: 'K', cls: 'hidden md:table-cell', title: 'Kills' },
  { key: 'deaths', label: 'D', cls: 'hidden md:table-cell', title: 'Deaths' },
  { key: 'assists', label: 'A', cls: 'hidden md:table-cell', title: 'Assists' },
  { key: 'win_rate', label: 'Win %', cls: 'hidden lg:table-cell', title: 'Win rate' },
  { key: 'damage_per_minute', label: 'Dmg/min', cls: 'hidden lg:table-cell', title: 'Damage per minute' },
  { key: 'consistency', label: 'Consistency', cls: '' },
]

function Head({ k, label, title, cls, filters, setFilters, left }) {
  const on = filters.sortKey === k
  const dir = filters.sortDir
  const click = () => setFilters((f) => ({ ...f, sortKey: k, sortDir: f.sortKey === k ? (f.sortDir === 'desc' ? 'asc' : 'desc') : (k === 'name' || k === 'deaths' ? 'asc' : 'desc') }))
  return (
    <th scope="col" className={cls} aria-sort={on ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'} style={{ padding: 0, textAlign: left ? 'left' : 'right', borderBottom: '1px solid #262A36', background: '#11131A' }}>
      <button type="button" onClick={click} title={`Sort by ${title || label}`} aria-label={`Sort by ${title || label}${on ? (dir === 'asc' ? ', ascending' : ', descending') : ''}`} className="label"
        style={{ all: 'unset', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5, padding: '12px 12px', color: on ? '#C6FF3D' : '#8A8F9E', fontFamily: 'var(--font-ui)', fontWeight: 600, fontSize: 12, letterSpacing: '0.14em', textTransform: 'uppercase' }}>
        {label}<span aria-hidden="true" style={{ fontSize: 10, opacity: on ? 1 : 0.25 }}>{on && dir === 'asc' ? '▲' : '▼'}</span>
      </button>
    </th>
  )
}

export default function PlayerList({ players, roster = [], full = false, canPick = false, onOpen, onPick, onDragStart, filters, setFilters, onHover, onCompare, comparePick = [] }) {
  const hasAction = canPick || !!onCompare
  return (
    <div className="panel cut"><div className="in" style={{ clipPath: 'inherit', overflowX: 'auto' }}>
      <table className="plist" style={{ width: '100%', borderCollapse: 'collapse', fontSize: 16 }}>
        <caption className="sr-only" style={{ position: 'absolute', left: -9999 }}>Players. Click a column heading to sort.</caption>
        <thead>
          <tr>
            <Head k="name" label="Player" left filters={filters} setFilters={setFilters} />
            {COLS.map((c) => <Head key={c.key} k={c.key} label={c.label} title={c.title} cls={c.cls} filters={filters} setFilters={setFilters} />)}
            {hasAction && <th scope="col" className="col-act" style={{ borderBottom: '1px solid #262A36', background: '#11131A', width: 150 }}><span className="sr-only" style={{ position: 'absolute', left: -9999 }}>Action</span></th>}
          </tr>
        </thead>
        <tbody>
          {players.map((p, i) => {
            const picked = roster.includes(p.id)
            const c = ROLE_INFO[p.role].color
            return (
              <tr key={p.id} className="row-in" data-player={p.id} style={{ borderBottom: '1px solid #1c1f29', animationDelay: `${Math.min(i, 14) * 18}ms`, opacity: full && !picked && canPick ? 0.45 : 1, background: picked ? 'rgba(198,255,61,0.06)' : 'transparent', cursor: 'pointer', touchAction: 'auto' }}
                onPointerDown={(e) => { if (onDragStart && !picked && e.pointerType !== 'touch' && !e.target.closest('button')) onDragStart(p, e, false) }}
                onClick={(e) => { if (!e.target.closest('button') && !justDragged()) onOpen?.(p) }}
                onMouseEnter={() => onHover?.(p)} onMouseLeave={() => onHover?.(null)}>
                <td style={{ padding: '9px 12px', borderLeft: `4px solid ${c}`, whiteSpace: 'nowrap' }}>
                  <button type="button" onClick={() => onOpen?.(p)} aria-label={`Open profile of ${p.name}`} style={{ all: 'unset', cursor: 'pointer', display: 'block' }}>
                    <span className="f-display plist-name" style={{ fontSize: 24, display: 'block', lineHeight: 1 }}>{p.name}</span>
                    <RoleBadge role={p.role} size="sm" />
                  </button>
                </td>
                <td style={{ textAlign: 'right', padding: '9px 12px' }}>
                  <span className="f-display" style={{ fontSize: 28, color: p.tier.color, lineHeight: 1 }}>{p.rating}</span>
                  <span className="label hidden sm:block" style={{ fontSize: 11, color: p.tier.color, textAlign: 'right' }}>{p.tier.name}</span>
                </td>
                <td className="f-mono hidden md:table-cell" style={{ textAlign: 'right', padding: '9px 12px' }}>{p.kills.toFixed(1)}</td>
                <td className="f-mono hidden md:table-cell" style={{ textAlign: 'right', padding: '9px 12px' }}>{p.deaths.toFixed(1)}</td>
                <td className="f-mono hidden md:table-cell" style={{ textAlign: 'right', padding: '9px 12px' }}>{p.assists.toFixed(1)}</td>
                <td className="f-mono hidden lg:table-cell" style={{ textAlign: 'right', padding: '9px 12px' }}>{p.win_rate}%</td>
                <td className="f-mono hidden lg:table-cell" style={{ textAlign: 'right', padding: '9px 12px' }}>{p.damage_per_minute}</td>
                <td className="col-cons" style={{ padding: '9px 12px', minWidth: 110 }}>
                  <div className="f-mono" style={{ textAlign: 'right', fontWeight: 700 }}>{p.consistency}</div>
                  <div style={{ height: 4, background: '#262A36', marginTop: 3 }}><div style={{ height: '100%', width: `${p.consistency}%`, background: c }} /></div>
                </td>
                {hasAction && (
                  <td className="col-act" style={{ padding: '9px 12px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                    {onCompare && (
                      <span className="hidden lg:inline"><button className="btn" onClick={() => onCompare(p)} aria-pressed={comparePick.includes(p.id)} aria-label={`${comparePick.includes(p.id) ? 'Remove' : 'Add'} ${p.name} ${comparePick.includes(p.id) ? 'from' : 'to'} compare`}
                        style={{ fontSize: 13, padding: '8px 10px', minHeight: 38, marginRight: 8, background: comparePick.includes(p.id) ? 'rgba(92,200,255,0.16)' : 'transparent', color: comparePick.includes(p.id) ? '#5CC8FF' : '#8A8F9E', boxShadow: `inset 0 0 0 1px ${comparePick.includes(p.id) ? '#5CC8FF' : '#2c3140'}`, ['--cut']: '8px' }}>
                        {comparePick.includes(p.id) ? '✓ Compare' : '+ Compare'}
                      </button></span>
                    )}
                    {canPick && <button className="btn" onClick={() => onPick(p)} disabled={full && !picked} aria-pressed={picked} aria-label={`${picked ? 'Remove' : 'Add'} ${p.name}${full && !picked ? ' (roster full)' : ''}`} style={{ fontSize: 14, padding: '8px 12px', minHeight: 38, background: picked ? '#C6FF3D' : '#262A36', color: picked ? '#0A0B0E' : '#ECE8DF', ['--cut']: '8px' }}>
                      <span className="add-full">{picked ? 'Remove' : full ? 'Full' : '+ Add'}</span><span className="add-short" aria-hidden="true">{picked ? '✓' : full ? '–' : '+'}</span>
                    </button>}
                  </td>
                )}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div></div>
  )
}
