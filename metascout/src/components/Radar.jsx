import { statScores } from '../logic/ratings.js'
import { ROLE_INFO } from '../logic/config.js'
import { useTweenArray } from './useTween.js'

const AXES = [
  { key: 'kills', label: 'Kills', raw: (p) => p.kills.toFixed(1) },
  { key: 'assists', label: 'Assists', raw: (p) => p.assists.toFixed(1) },
  { key: 'win_rate', label: 'Win rate', raw: (p) => `${p.win_rate}%` },
  { key: 'damage_per_minute', label: 'Damage / min', raw: (p) => p.damage_per_minute },
  { key: 'consistency', label: 'Consistency', raw: (p) => p.consistency },
  { key: 'survival', label: 'Survival', raw: (p) => `${p.deaths.toFixed(1)} deaths` },
]

// Six-axis radar. Deaths is shown flipped as "Survival" so outward is always better.
export default function Radar({ series, size = 380, showValues = true, paper = false }) {
  const ink = paper ? { grid: '#cfc9ba', label: '#5b5b55', val: '#111111' } : { grid: '#262A36', label: '#8A8F9E', val: '#ECE8DF' }
  const PAD = size * 0.2 // room so the side labels are never clipped
  const c = size / 2
  const R = size * 0.3
  const point = (i, v) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 6
    return [c + Math.cos(a) * R * v, c + Math.sin(a) * R * v]
  }
  const targetA = AXES.map((a) => statScores(series[0].player)[a.key])
  const valsA = useTweenArray(targetA, 850)
  const targetB = series[1] ? AXES.map((a) => statScores(series[1].player)[a.key]) : AXES.map(() => 0)
  const valsB = useTweenArray(targetB, 850)

  const poly = (vals) => vals.map((v, i) => point(i, Math.max(0.02, v)).join(',')).join(' ')
  const colorOf = (s) => s.color || ROLE_INFO[s.player.role].color

  return (
    <svg viewBox={`${-PAD} 0 ${size + PAD * 2} ${size}`} width="100%" style={{ maxWidth: size + PAD * 2, display: 'block', margin: '0 auto' }} role="img"
      aria-label={`Stat radar for ${series.map((s) => s.player.name).join(' and ')}`}>
      {[0.25, 0.5, 0.75, 1].map((r) => (
        <polygon key={r} points={AXES.map((_, i) => point(i, r).join(',')).join(' ')} fill="none" stroke={ink.grid} strokeWidth={r === 1 ? 1.5 : 1} strokeDasharray={r === 1 ? '' : '2 4'} />
      ))}
      {AXES.map((_, i) => <line key={i} x1={c} y1={c} x2={point(i, 1)[0]} y2={point(i, 1)[1]} stroke={ink.grid} />)}

      {series[1] && (
        <g>
          <polygon points={poly(valsB)} fill={colorOf(series[1])} fillOpacity="0.16" stroke={colorOf(series[1])} strokeWidth="2.5" strokeLinejoin="miter" />
        </g>
      )}
      <polygon points={poly(valsA)} fill={colorOf(series[0])} fillOpacity="0.2" stroke={colorOf(series[0])} strokeWidth="2.5" strokeLinejoin="miter"
        style={{ filter: `drop-shadow(0 0 10px ${colorOf(series[0])}55)` }} />
      {valsA.map((v, i) => { const [x, y] = point(i, Math.max(0.02, v)); return <rect key={i} x={x - 3.5} y={y - 3.5} width="7" height="7" fill={colorOf(series[0])} transform={`rotate(45 ${x} ${y})`} /> })}

      {AXES.map((a, i) => {
        const [x, y] = point(i, 1.3)
        const anchor = Math.abs(x - c) < 6 ? 'middle' : x > c ? 'start' : 'end'
        return (
          <g key={a.key}>
            <text x={x} y={y - 2} textAnchor={anchor} fill={ink.label} fontFamily="Barlow Semi Condensed" fontWeight="600" fontSize={size * 0.045} letterSpacing="1.2">{a.label.toUpperCase()}</text>
            {showValues && !series[1] && (
              <text x={x} y={y + size * 0.045} textAnchor={anchor} fill={ink.val} fontFamily="JetBrains Mono" fontWeight="700" fontSize={size * 0.05}>{a.raw(series[0].player)}</text>
            )}
          </g>
        )
      })}
    </svg>
  )
}
