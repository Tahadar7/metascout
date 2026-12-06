// Tiny CSV parser for players.csv (no quoted fields needed).
// A row with missing cells, a non-number in a stat column or an unknown role is skipped (with a console warning)
// instead of reaching the screens, where it would crash them.
const NUMERIC = ['kills', 'deaths', 'assists', 'win_rate', 'damage_per_minute', 'consistency']
const ROLES = ['Carry', 'Support', 'Initiator', 'Flex']

export function parseCsv(text) {
  const lines = text.replace(/^﻿/, '').trim().split(/\r?\n/)
  const head = lines[0].split(',').map((s) => s.trim())
  const rows = []
  lines.slice(1).forEach((line, n) => {
    if (!line.trim()) return
    const cells = line.split(',').map((s) => s.trim())
    const row = { id: rows.length + 1 }
    head.forEach((h, k) => { row[h] = NUMERIC.includes(h) ? (cells[k] === '' || cells[k] === undefined ? NaN : Number(cells[k])) : cells[k] })
    const bad = cells.length < head.length ? 'missing cells' : !row.name ? 'no name' : !ROLES.includes(row.role) ? `unknown role "${row.role}"` : NUMERIC.find((h) => !Number.isFinite(row[h])) ? 'a stat is not a number' : null
    if (bad) { if (typeof console !== 'undefined') console.warn(`players.csv line ${n + 2} skipped: ${bad}`); return }
    rows.push(row)
  })
  return rows
}
