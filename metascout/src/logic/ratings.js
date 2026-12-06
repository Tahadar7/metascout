import { STAT_RANGES, RATING_WEIGHTS, TIERS } from './config.js'

const clamp01 = (x) => Math.max(0, Math.min(1, x))
export const norm = (stat, v) => {
  const [lo, hi] = STAT_RANGES[stat]
  return clamp01((v - lo) / (hi - lo))
}

// 0..1 for each stat; "survival" is deaths flipped so higher is always better.
export function statScores(p) {
  return {
    kills: norm('kills', p.kills),
    assists: norm('assists', p.assists),
    win_rate: norm('win_rate', p.win_rate),
    damage_per_minute: norm('damage_per_minute', p.damage_per_minute),
    survival: 1 - norm('deaths', p.deaths),
    consistency: norm('consistency', p.consistency),
  }
}

// Overall rating 0..100, weighted by what the player's role is expected to do.
export function overallRating(p) {
  const s = statScores(p)
  const w = RATING_WEIGHTS[p.role]
  let total = 0
  for (const k of Object.keys(w)) total += s[k] * w[k]
  return Math.round(total)
}

export function tierFor(rating) {
  return TIERS.find((t) => rating >= t.min)
}

export const STAT_LABELS = {
  kills: 'Kills',
  deaths: 'Deaths',
  assists: 'Assists',
  win_rate: 'Win rate',
  damage_per_minute: 'Damage per minute',
  consistency: 'Consistency',
  survival: 'Survival',
}

const STRENGTH_TEXT = {
  kills: 'finishes fights',
  assists: 'sets up teammates',
  win_rate: 'wins more than most',
  damage_per_minute: 'deals heavy damage',
  survival: 'rarely dies',
  consistency: 'performs the same every match',
}
const WEAK_TEXT = {
  kills: 'low kill count',
  assists: 'few assists',
  win_rate: 'below-average win rate',
  damage_per_minute: 'light damage output',
  survival: 'dies too often',
  consistency: 'results swing match to match',
}

// Plain-language read of a player: best two traits and the main watch-out,
// judged against what is normal for their role.
export function scoutVerdict(p) {
  const s = statScores(p)
  const w = RATING_WEIGHTS[p.role]
  const keys = Object.keys(w)
  const ranked = [...keys, 'consistency'].sort((a, b) => s[b] - s[a])
  const strengths = ranked.slice(0, 2)
  const weakest = [...keys, 'consistency'].sort((a, b) => s[a] - s[b])[0]
  return {
    strengths: strengths.map((k) => ({ key: k, text: STRENGTH_TEXT[k] })),
    watch: { key: weakest, text: WEAK_TEXT[weakest], low: s[weakest] < 0.45 },
    line: `${p.role} who ${STRENGTH_TEXT[strengths[0]]} and ${STRENGTH_TEXT[strengths[1]]}.`,
  }
}
