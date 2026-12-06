// Single source of truth for every weight and threshold (PLAN §5).
// Tune these during rehearsal; nothing else in the app hard-codes them.

export const ROLES = ['Carry', 'Support', 'Initiator', 'Flex']

export const ROLE_INFO = {
  Carry: {
    color: '#FF6A3D',
    short: 'Damage dealer',
    blurb: 'Wins fights with kills and damage.',
  },
  Support: {
    color: '#3DF2B0',
    short: 'Team enabler',
    blurb: 'Keeps the team alive and sets up plays.',
  },
  Initiator: {
    color: '#8B6BFF',
    short: 'Play starter',
    blurb: 'Opens fights and creates space.',
  },
  Flex: {
    color: '#5CC8FF',
    short: 'Gap filler',
    blurb: 'Adapts to whatever the team lacks.',
  },
}

// Fixed ranges used to turn raw stats into 0..1 so ratings are comparable.
export const STAT_RANGES = {
  kills: [2, 12],
  deaths: [2.5, 6.5], // lower is better, inverted into "survival"
  assists: [2, 15],
  win_rate: [48, 70],
  damage_per_minute: [340, 900],
  consistency: [45, 95],
}

// How much each stat counts toward a player's overall rating, by role.
// Each row sums to 100. "survival" = deaths inverted.
export const RATING_WEIGHTS = {
  Carry: { kills: 25, damage_per_minute: 30, win_rate: 25, survival: 20 },
  Support: { assists: 40, win_rate: 30, survival: 20, damage_per_minute: 10 },
  Initiator: { assists: 30, kills: 15, damage_per_minute: 15, win_rate: 25, survival: 15 },
  Flex: { kills: 20, assists: 20, damage_per_minute: 20, win_rate: 25, survival: 15 },
}

// Rating tiers for the collectible card frames.
export const TIERS = [
  { name: 'Elite', min: 74, color: '#C6FF3D' },
  { name: 'Gold', min: 62, color: '#FFC94A' },
  { name: 'Silver', min: 48, color: '#C9D1DE' },
  { name: 'Bronze', min: 0, color: '#C98A5A' },
]

// Team synergy (0-100): three transparent parts.
export const SYNERGY = {
  maxCoverage: 40,
  maxPerformance: 35,
  maxConsistency: 25,
  pointsPerRole: 10, // each distinct role covered
  duplicatePenalty: 4, // per extra player beyond 2 sharing one role
  duplicateFreeLimit: 2,
  performanceFloor: 35, // average rating at/below this scores 0
  performanceCeil: 80, // at/above this scores full marks
  consistencyFloor: 45, // average consistency at/below this scores 0
  consistencyCeil: 95, // at/above this scores full marks
  lowConsistencyThreshold: 65, // tip fires below this average
  rosterSize: 5,
}

// Roster size comes from SYNERGY.rosterSize only. Screens import these instead of writing 5 or "five".
export const ROSTER_SIZE = SYNERGY.rosterSize
export const ROSTER_WORD = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][ROSTER_SIZE] ?? String(ROSTER_SIZE)

export const SCORE_BANDS = [
  { min: 80, label: 'Contender', color: '#C6FF3D' },
  { min: 62, label: 'Solid', color: '#FFB224' },
  { min: 0, label: 'Risky', color: '#FF4D3D' },
]
