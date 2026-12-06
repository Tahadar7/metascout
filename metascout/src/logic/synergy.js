import { ROLES, SYNERGY as C, SCORE_BANDS, ROSTER_WORD } from './config.js'
import { overallRating } from './ratings.js'

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
const scale = (v, lo, hi) => clamp((v - lo) / (hi - lo), 0, 1)
export const plural = (role) => (role === 'Carry' ? 'Carries' : `${role}s`)
const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)

export function roleCounts(roster) {
  const counts = Object.fromEntries(ROLES.map((r) => [r, 0]))
  roster.forEach((p) => (counts[p.role] += 1))
  return counts
}

// Returns the three parts, the total, and a plain sentence for each part.
export function synergy(roster) {
  const counts = roleCounts(roster)
  const covered = ROLES.filter((r) => counts[r] > 0)
  const missing = ROLES.filter((r) => counts[r] === 0)
  const extras = ROLES.reduce((n, r) => n + Math.max(0, counts[r] - C.duplicateFreeLimit), 0)

  const coverage = clamp(covered.length * C.pointsPerRole - extras * C.duplicatePenalty, 0, C.maxCoverage)
  const avgRating = avg(roster.map(overallRating))
  const avgConsistency = avg(roster.map((p) => p.consistency))
  const performance = scale(avgRating, C.performanceFloor, C.performanceCeil) * C.maxPerformance
  const consistency = scale(avgConsistency, C.consistencyFloor, C.consistencyCeil) * C.maxConsistency

  const total = roster.length ? Math.round(coverage + performance + consistency) : 0
  const band = SCORE_BANDS.find((b) => total >= b.min)

  const parts = [
    {
      key: 'coverage', label: 'Role coverage', value: coverage, max: C.maxCoverage,
      why: roster.length === 0 ? 'Pick players to see which roles you cover.'
        : missing.length
          ? `Covers ${covered.length} of 4 roles. Missing ${missing.join(' and ')}.`
          : extras > 0
            ? `All 4 roles covered, but ${extras} extra player${extras > 1 ? 's' : ''} overlap${extras > 1 ? '' : 's'} a role.`
            : 'All 4 roles covered with no overlap problems.',
    },
    {
      key: 'performance', label: 'Average performance', value: performance, max: C.maxPerformance,
      why: roster.length === 0 ? 'Average rating of your players.'
        : `Average player rating is ${Math.round(avgRating)} out of 100.`,
    },
    {
      key: 'consistency', label: 'Consistency', value: consistency, max: C.maxConsistency,
      why: roster.length === 0 ? 'How steady your players are match to match.'
        : `Average consistency is ${Math.round(avgConsistency)} out of 100.`,
    },
  ]

  return {
    total, band, parts, counts, missing, covered, avgRating, avgConsistency,
    complete: roster.length === C.rosterSize, size: roster.length,
  }
}

// How strongly two players fit together: different roles complement each other,
// the same role overlaps. Same ingredients as the score, drawn on the Chemistry Web.
export function pairStrength(a, b) {
  const steady = (a.consistency + b.consistency) / 200
  if (a.role === b.role) return +(0.18 + 0.12 * steady).toFixed(2)
  return +(0.62 + 0.38 * steady).toFixed(2)
}

// Best single move: add one player (roster < 5) or swap one player (roster = 5).
// Optionally restricted to a role. Returns { add, remove, gain, after } or null.
export function bestFillIn(roster, pool, onlyRole = null) {
  const inRoster = new Set(roster.map((p) => p.id))
  const candidates = pool.filter((p) => !inRoster.has(p.id) && (!onlyRole || p.role === onlyRole))
  const now = synergy(roster).total
  let best = null
  for (const cand of candidates) {
    if (roster.length < C.rosterSize) {
      const after = synergy([...roster, cand]).total
      if (!best || after > best.after) best = { add: cand, remove: null, gain: after - now, after }
    } else {
      for (const out of roster) {
        const next = roster.map((p) => (p.id === out.id ? cand : p))
        const after = synergy(next).total
        if (!best || after > best.after) best = { add: cand, remove: out, gain: after - now, after }
      }
    }
  }
  return best
}

// Plain-language tip, first matching rule wins (PLAN §5).
export function rosterTip(roster, pool) {
  if (roster.length === 0) {
    return { level: 'info', title: 'Start your roster', text: `Pick ${ROSTER_WORD} players. MetaScout will tell you what the team is missing.` }
  }
  const s = synergy(roster)

  const dupe = ROLES.find((r) => s.counts[r] >= 3)
  if (s.missing.length) {
    const role = s.missing[0]
    const fill = bestFillIn(roster, pool, role)
    const gain = fill && fill.gain > 0 ? ` ${fill.remove ? `Swapping ${fill.remove.name} for ${fill.add.name}` : `Adding ${fill.add.name}`} would raise your score by about ${fill.gain} points.` : ''
    const overlap = dupe ? ` ${s.counts[dupe]} of your players are ${plural(dupe)}, competing for the same job.` : ''
    return {
      level: 'alert', title: `Missing a ${role}`,
      text: `No ${role} on this roster${s.missing.length > 1 ? `. Also missing: ${s.missing.slice(1).join(', ')}` : ''}.${overlap}${gain}`,
      role, fill,
    }
  }
  if (dupe) { // reachable only with larger rosters; kept so the rule still holds if roster size changes
    return {
      level: 'warn', title: `Too many ${plural(dupe)}`,
      text: `${s.counts[dupe]} of your players are ${plural(dupe)}. They compete for the same job. Swap one for a different role.`,
      role: dupe,
    }
  }
  if (s.avgConsistency < C.lowConsistencyThreshold) {
    const shaky = [...roster].sort((a, b) => a.consistency - b.consistency)[0]
    return {
      level: 'warn', title: 'Shaky consistency',
      text: `${shaky.name} swings the most from match to match (consistency ${shaky.consistency}). A steadier player would lift the team.`,
      player: shaky,
    }
  }
  if (!s.complete) {
    return { level: 'info', title: 'Looking balanced', text: `Good start. Add ${C.rosterSize - roster.length} more to finish the roster.` }
  }
  const dup = ROLES.find((r) => s.counts[r] === 2)
  return {
    level: 'good', title: 'Balanced roster',
    text: `All four roles covered${dup ? `, with two ${plural(dup)} to give you depth` : ''}, and the team is steady. This is a roster you can sign.`,
  }
}
