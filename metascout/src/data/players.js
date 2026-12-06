import raw from '../../../players.csv?raw'
import { parseCsv } from '../logic/csv.js'
import { overallRating, tierFor } from '../logic/ratings.js'

// players.csv is the source of truth; it is inlined at build time (works offline).
export const PLAYERS = parseCsv(raw).map((p) => {
  const rating = overallRating(p)
  const tier = tierFor(rating)
  const parts = p.name.split(' ')
  return { ...p, rating, tier, handle: parts[0].toUpperCase(), surname: parts.slice(1).join(' '), initials: parts.map((s) => s[0]).join('') }
})
export const byId = (id) => PLAYERS.find((p) => p.id === id)
