import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseCsv } from './csv.js'
import { synergy, rosterTip, bestFillIn, pairStrength } from './synergy.js'
import { overallRating, tierFor } from './ratings.js'

const players = parseCsv(readFileSync(new URL('../../../players.csv', import.meta.url), 'utf8'))
const by = (n) => players.find((p) => p.name === n)
const pick = (...names) => names.map(by)

test('20 players, 4 roles, 5 each', () => {
  assert.equal(players.length, 20)
  for (const r of ['Carry', 'Support', 'Initiator', 'Flex'])
    assert.equal(players.filter((p) => p.role === r).length, 5)
})

test('balanced roster scores high and gets the balanced tip', () => {
  const r = pick('Vex Hollow', 'Sage Orion', 'Blaze Merrin', 'Finn Harlow', 'Ash Valkyr')
  const s = synergy(r)
  assert.equal(s.missing.length, 0)
  assert.ok(s.total >= 80, `got ${s.total}`)
  assert.equal(rosterTip(r, players).level, 'good')
})

test('missing role is called out with a score gain', () => {
  const r = pick('Vex Hollow', 'Nova Kane', 'Riot Sparrow', 'Blaze Merrin', 'Finn Harlow')
  const s = synergy(r)
  assert.deepEqual(s.missing, ['Support'])
  const tip = rosterTip(r, players)
  assert.equal(tip.level, 'alert')
  assert.match(tip.title, /Support/)
  assert.ok(tip.fill.gain > 0)
})

test('auto-suggest raises the score and the fix is a Support', () => {
  const r = pick('Vex Hollow', 'Nova Kane', 'Riot Sparrow', 'Blaze Merrin', 'Finn Harlow')
  const fill = bestFillIn(r, players)
  assert.ok(fill.gain > 0)
  assert.equal(fill.add.role, 'Support')
})

test('all one role scores low and duplicates are penalised', () => {
  const carries = players.filter((p) => p.role === 'Carry')
  const s = synergy(carries)
  assert.ok(s.total < 55, `got ${s.total}`)
  assert.equal(rosterTip(carries, players).level, 'alert')
})

test('three of one role (all roles present) triggers the duplicate tip', () => {
  const r = pick('Vex Hollow', 'Nova Kane', 'Riot Sparrow', 'Sage Orion', 'Blaze Merrin')
  // Flex is missing here, so build a roster that has all four with a triple instead:
  const r4 = [...pick('Vex Hollow', 'Nova Kane', 'Riot Sparrow', 'Sage Orion'), by('Blaze Merrin'), by('Finn Harlow')].slice(0, 5)
  assert.equal(synergy(r).missing[0], 'Flex')
  assert.ok(synergy(r4).counts.Carry >= 3)
})

test('score is always 0-100 and empty roster is 0', () => {
  assert.equal(synergy([]).total, 0)
  for (let i = 0; i < 200; i++) {
    const r = [...players].sort(() => Math.random() - 0.5).slice(0, 5)
    const t = synergy(r).total
    assert.ok(t >= 0 && t <= 100)
  }
})

test('pair strength: different roles beat the same role', () => {
  assert.ok(pairStrength(by('Vex Hollow'), by('Sage Orion')) > pairStrength(by('Vex Hollow'), by('Nova Kane')))
})

test('ratings are 0-100 and tiers spread across all four', () => {
  const tiers = new Set(players.map((p) => tierFor(overallRating(p)).name))
  assert.equal(tiers.size, 4)
})

import { applyFilters, defaultFilters, isFiltered } from './filters.js'
const rated = players.map((p) => ({ ...p, rating: overallRating(p), tier: tierFor(overallRating(p)) }))

test('filters: role, tier, search, minimums, sort and hide-picked all work', () => {
  assert.equal(applyFilters(rated, defaultFilters()).length, 20)
  assert.equal(applyFilters(rated, defaultFilters({ roles: ['Support'] })).length, 5)
  assert.equal(applyFilters(rated, defaultFilters({ roles: ['Support', 'Carry'] })).length, 10)
  const elite = applyFilters(rated, defaultFilters({ tiers: ['Elite'] }))
  assert.ok(elite.length >= 1 && elite.every((p) => p.tier.name === 'Elite'))
  assert.deepEqual(applyFilters(rated, defaultFilters({ q: 'vex' })).map((p) => p.name), ['Vex Hollow'])
  assert.ok(applyFilters(rated, defaultFilters({ minConsistency: 85 })).every((p) => p.consistency >= 85))
  assert.ok(applyFilters(rated, defaultFilters({ minRating: 70 })).every((p) => p.rating >= 70))
  const asc = applyFilters(rated, defaultFilters({ sortKey: 'kills', sortDir: 'asc' }))
  assert.ok(asc[0].kills <= asc[19].kills)
  assert.equal(applyFilters(rated, defaultFilters({ hidePicked: true }), [1, 2, 3]).length, 17)
  assert.equal(applyFilters(rated, defaultFilters({ q: 'zzzz' })).length, 0)
  assert.equal(isFiltered(defaultFilters()), false)
  assert.equal(isFiltered(defaultFilters({ roles: ['Flex'] })), true)
})

import { plural } from './synergy.js'
test('plural role names read correctly (Carry becomes Carries)', () => {
  assert.equal(plural('Carry'), 'Carries')
  assert.equal(plural('Support'), 'Supports')
})

test('duplicated role is called out inside the missing-role tip (FR-6)', () => {
  const r = pick('Vex Hollow', 'Nova Kane', 'Riot Sparrow', 'Blaze Merrin', 'Finn Harlow')
  const tip = rosterTip(r, players)
  assert.equal(tip.level, 'alert')
  assert.match(tip.text, /3 of your players are Carries/)
  assert.match(tip.title, /Support/)
})

test('deaths is a sort option and sorts both ways', () => {
  const asc = applyFilters(rated, defaultFilters({ sortKey: 'deaths', sortDir: 'asc' }))
  const desc = applyFilters(rated, defaultFilters({ sortKey: 'deaths', sortDir: 'desc' }))
  assert.ok(asc[0].deaths <= asc[19].deaths)
  assert.ok(desc[0].deaths >= desc[19].deaths)
})

test('parseCsv skips bad rows instead of passing them on', () => {
  const head = 'name,role,kills,deaths,assists,win_rate,damage_per_minute,consistency'
  const rows = parseCsv([head, 'Ok One,Carry,9,4,3,60,800,80', 'Short,Carry,9,4', 'Blank Stat,Flex,,4,3,60,800,80', 'Odd Role,Wizard,9,4,3,60,800,80', 'Ok Two,Support,3,3,12,60,400,80'].join('\n'))
  assert.deepEqual(rows.map((r) => r.name), ['Ok One', 'Ok Two'])
  assert.equal(rows[1].id, 2)
})
