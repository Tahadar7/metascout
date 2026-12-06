import { overallRating, tierFor } from './ratings.js'

export const SORTS = [
  { key: 'rating', label: 'Rating' },
  { key: 'win_rate', label: 'Win rate' },
  { key: 'kills', label: 'Kills' },
  { key: 'assists', label: 'Assists' },
  { key: 'deaths', label: 'Deaths' },
  { key: 'damage_per_minute', label: 'Damage per minute' },
  { key: 'consistency', label: 'Consistency' },
  { key: 'name', label: 'Name' },
]

export const defaultFilters = (over = {}) => ({
  q: '', roles: [], tiers: [], minRating: 0, minConsistency: 0,
  sortKey: 'rating', sortDir: 'desc', hidePicked: false, ...over,
})

export const isFiltered = (f, base = defaultFilters()) =>
  f.q !== '' || f.roles.length > 0 || f.tiers.length > 0 || f.minRating > 0 || f.minConsistency > 0 ||
  f.sortKey !== base.sortKey || f.sortDir !== base.sortDir || f.hidePicked !== base.hidePicked

// players must already carry .rating and .tier (see data/players.js)
export function applyFilters(players, f, pickedIds = []) {
  const q = f.q.trim().toLowerCase()
  const picked = new Set(pickedIds)
  const out = players.filter((p) =>
    (!q || p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q)) &&
    (!f.roles.length || f.roles.includes(p.role)) &&
    (!f.tiers.length || f.tiers.includes(p.tier.name)) &&
    p.rating >= f.minRating &&
    p.consistency >= f.minConsistency &&
    (!f.hidePicked || !picked.has(p.id)))
  const dir = f.sortDir === 'asc' ? 1 : -1
  const val = (p) => (f.sortKey === 'name' ? p.name : p[f.sortKey])
  out.sort((a, b) => {
    const x = val(a), y = val(b)
    const c = typeof x === 'string' ? x.localeCompare(y) : x - y
    return (c || a.id - b.id) * dir
  })
  return out
}

// re-export so tests need only this file for rating helpers
export { overallRating, tierFor }
