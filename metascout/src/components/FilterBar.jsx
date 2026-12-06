import { ROLES, ROLE_INFO, TIERS } from '../logic/config.js'
import { SORTS, defaultFilters, isFiltered } from '../logic/filters.js'
import { RoleIcon, Chevron } from './icons.jsx'
import { sfx } from '../sound.js'
import Dropdown from './Dropdown.jsx'
import Switch from './Switch.jsx'
import ViewToggle from './ViewToggle.jsx'

function Chip({ active, color, onClick, children }) {
  return (
    <button onClick={onClick} aria-pressed={active} className="f-display"
      style={{ all: 'unset', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 12px', fontSize: 14, fontWeight: 800, letterSpacing: '0.07em', textTransform: 'uppercase',
        color: active ? '#0A0B0E' : color || '#ECE8DF', background: active ? color || '#C6FF3D' : '#181B24', border: `1px solid ${active ? color || '#C6FF3D' : '#262A36'}`,
        clipPath: 'polygon(0 0, calc(100% - 7px) 0, 100% 7px, 100% 100%, 7px 100%, 0 calc(100% - 7px))', transition: 'all 0.15s' }}>
      {children}
    </button>
  )
}

function Slider({ label, value, onChange, max = 90 }) {
  return (
    <label className="flex flex-col gap-1" style={{ minWidth: 150 }}>
      <span className="label flex justify-between"><span>{label}</span><span className="f-mono" style={{ color: value ? '#C6FF3D' : '#8A8F9E' }}>{value ? `${value}+` : 'Any'}</span></span>
      <input type="range" min="0" max={max} step="1" value={value} onChange={(e) => onChange(+e.target.value)} aria-label={label} />
    </label>
  )
}

export default function FilterBar({ filters, setFilters, shown, total, base, showHidePicked = false, compact = false, layout, setLayout, noSort = false }) {
  const set = (patch) => setFilters((f) => ({ ...f, ...patch }))
  const toggle = (key, v) => { sfx.tick(); setFilters((f) => ({ ...f, [key]: f[key].includes(v) ? f[key].filter((x) => x !== v) : [...f[key], v] })) }
  const dirty = isFiltered(filters, base)

  return (
    <div className="flex flex-col gap-3" role="search" aria-label="Filter players">
      <div className="flex flex-wrap items-center gap-3">
        <div className="panel cut cut-sm" style={{ '--panel-border': filters.q ? '#C6FF3D' : '#262A36', flex: '1 1 220px', maxWidth: 340 }}>
          <div className="in flex items-center gap-2" style={{ padding: '0 12px', height: 42 }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#8A8F9E" strokeWidth="2"><circle cx="7" cy="7" r="5" /><path d="M11 11l4 4" /></svg>
            <input value={filters.q} onChange={(e) => set({ q: e.target.value })} placeholder="Search a name or role" aria-label="Search players"
              style={{ all: 'unset', flex: 1, color: '#ECE8DF', fontSize: 16, fontFamily: 'inherit' }} />
            {filters.q && <button onClick={() => set({ q: '' })} aria-label="Clear search" style={{ all: 'unset', cursor: 'pointer', color: '#8A8F9E' }}>✕</button>}
          </div>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Role">
          {ROLES.map((r) => (
            <Chip key={r} active={filters.roles.includes(r)} color={ROLE_INFO[r].color} onClick={() => toggle('roles', r)}>
              <RoleIcon role={r} size={15} color={filters.roles.includes(r) ? '#0A0B0E' : ROLE_INFO[r].color} />{r}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Tier">
          {[...TIERS].reverse().reverse().map((t) => (
            <Chip key={t.name} active={filters.tiers.includes(t.name)} color={t.color} onClick={() => toggle('tiers', t.name)}>{t.name}</Chip>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <Slider label="Min rating" value={filters.minRating} onChange={(v) => set({ minRating: v })} />
        <Slider label="Min consistency" value={filters.minConsistency} onChange={(v) => set({ minConsistency: v })} />

        {!noSort && (        <div className="flex items-end gap-2">
          <div className="flex flex-col gap-1">
            <span className="label">Sort by</span>
            <Dropdown label="Sort by" value={filters.sortKey} onChange={(v) => set({ sortKey: v })} options={SORTS.map((x) => ({ value: x.key, label: x.label }))} minWidth={200} />
          </div>
          <button onClick={() => set({ sortDir: filters.sortDir === 'desc' ? 'asc' : 'desc' })} aria-label={`Sort ${filters.sortDir === 'desc' ? 'descending' : 'ascending'}, click to flip`}
            className="btn btn-ghost" style={{ padding: '10px 12px', fontSize: 14, minHeight: 42 }}>
            <Chevron dir={filters.sortDir === 'desc' ? 'down' : 'up'} />{filters.sortDir === 'desc' ? 'High to low' : 'Low to high'}
          </button>
        </div>
        )}

        {showHidePicked && <Switch checked={filters.hidePicked} onChange={(v) => set({ hidePicked: v })} label="Hide picked" />}

        <div className="flex flex-wrap items-center gap-4 ml-auto" style={{ paddingBottom: 0 }}>
          {setLayout && <ViewToggle mode={layout} setMode={setLayout} />}
          <span className="f-mono" style={{ fontSize: 13, color: '#8A8F9E' }}>Showing <b style={{ color: '#C6FF3D' }}>{shown}</b> of {total}</span>
          <button className="btn btn-ghost" disabled={!dirty} onClick={() => setFilters(defaultFilters(base))} style={{ padding: '9px 14px', fontSize: 14 }}>Reset</button>
        </div>
      </div>
    </div>
  )
}
