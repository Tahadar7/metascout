import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { PLAYERS } from '../data/players.js'
import { ROLES, ROLE_INFO } from '../logic/config.js'
import { RoleIcon, RoleBadge } from '../components/icons.jsx'
import SectionHead from '../components/SectionHead.jsx'
import FloatTip, { useFloatTip } from '../components/FloatTip.jsx'

const PAD = { l: 56, r: 20, t: 24, b: 56 }
const X = [320, 920], Y = [1, 16]

export default function RoleMap({ ctx }) {
  const { view, myId, openProfile, setMyId, go } = ctx
  const [on, setOn] = useState(ROLES)
  const [hover, setHover] = useState(null)
  const tip = useFloatTip('top') // the info card follows the hovered dot and stays on screen
  // the chart is drawn at the real screen width, so text stays a readable size on phones
  const wrap = useRef(null)
  const [W, setW] = useState(900)
  useEffect(() => {
    if (!wrap.current) return
    const ro = new ResizeObserver(([e]) => setW(Math.max(300, Math.floor(e.contentRect.width))))
    ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [])
  const small = W < 620
  const H = small ? Math.round(W * 1.1) : 560
  const half = small ? 6 : 8
  const sx = (v) => PAD.l + ((v - X[0]) / (X[1] - X[0])) * (W - PAD.l - PAD.r)
  const sy = (v) => H - PAD.b - ((v - Y[0]) / (Y[1] - Y[0])) * (H - PAD.t - PAD.b)
  const clusters = useMemo(() => ROLES.map((r) => {
    const m = PLAYERS.filter((p) => p.role === r)
    const mx = m.reduce((a, p) => a + p.damage_per_minute, 0) / m.length, my = m.reduce((a, p) => a + p.assists, 0) / m.length
    const sdx = Math.sqrt(m.reduce((a, p) => a + (p.damage_per_minute - mx) ** 2, 0) / m.length), sdy = Math.sqrt(m.reduce((a, p) => a + (p.assists - my) ** 2, 0) / m.length)
    return { r, cx: sx(mx), cy: sy(my), rx: Math.max(40, (sdx * 2.4 / (X[1] - X[0])) * (W - PAD.l - PAD.r)), ry: Math.max(30, (sdy * 2.4 / (Y[1] - Y[0])) * (H - PAD.t - PAD.b)) }
  }), [W, H])
  const click = (p) => { if (view === 'player') { setMyId(p.id); go('me') } else openProfile(p.id) }
  const h = hover && PLAYERS.find((p) => p.id === hover)

  return (
    <div>
      <SectionHead index="04" kicker="Playstyle map" title="Role map"
        sub="Every player by damage per minute (across) and assists (up). The four roles separate into their own zones."
        right={<div className="flex flex-wrap gap-2" role="group" aria-label="Show roles">
          {ROLES.map((r) => { const a = on.includes(r); return (
            <button key={r} aria-pressed={a} onClick={() => setOn((o) => (o.includes(r) ? o.filter((x) => x !== r) : [...o, r]))} className="f-display flex items-center gap-2"
              style={{ all: 'unset', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, padding: '8px 13px', fontSize: 15, fontWeight: 800, letterSpacing: '0.07em', textTransform: 'uppercase', color: a ? '#0A0B0E' : ROLE_INFO[r].color, background: a ? ROLE_INFO[r].color : '#181B24', border: `1px solid ${ROLE_INFO[r].color}` }}>
              <RoleIcon role={r} size={15} color={a ? '#0A0B0E' : ROLE_INFO[r].color} />{r}</button>) })}
        </div>} />
      <div className="panel cut cut-lg glass"><div className="in reg" style={{ padding: '14px 10px', clipPath: 'inherit', position: 'relative' }}>
        <div ref={wrap}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ display: 'block', maxWidth: '100%' }} role="img" aria-label="Scatter plot of all players by damage per minute and assists">
          {[4, 8, 12, 16].map((v) => <g key={v}><line x1={PAD.l} x2={W - PAD.r} y1={sy(v)} y2={sy(v)} stroke="#1c1f29" /><text x={PAD.l - 10} y={sy(v) + 4} textAnchor="end" fill="#8A8F9E" fontFamily="JetBrains Mono" fontSize="12">{v}</text></g>)}
          {[400, 600, 800].map((v) => <g key={v}><line y1={PAD.t} y2={H - PAD.b} x1={sx(v)} x2={sx(v)} stroke="#1c1f29" /><text y={H - PAD.b + 22} x={sx(v)} textAnchor="middle" fill="#8A8F9E" fontFamily="JetBrains Mono" fontSize="12">{v}</text></g>)}
          <text x={(W + PAD.l) / 2} y={H - 10} textAnchor="middle" fill="#ECE8DF" fontFamily="Barlow Semi Condensed" fontWeight="600" fontSize="13" letterSpacing="3">DAMAGE PER MINUTE →</text>
          <text transform={`translate(16 ${(H - PAD.b) / 2}) rotate(-90)`} textAnchor="middle" fill="#ECE8DF" fontFamily="Barlow Semi Condensed" fontWeight="600" fontSize="13" letterSpacing="3">ASSISTS →</text>
          {clusters.map((c, i) => on.includes(c.r) && (
            <motion.g key={c.r} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 * i, duration: 0.6 }} style={{ transformOrigin: `${c.cx}px ${c.cy}px` }}>
              <ellipse cx={c.cx} cy={c.cy} rx={c.rx} ry={c.ry} fill={ROLE_INFO[c.r].color} fillOpacity="0.07" stroke={ROLE_INFO[c.r].color} strokeOpacity="0.35" strokeDasharray="4 6" />
              <text x={c.cx} y={c.cy - c.ry - 8} textAnchor="middle" fill={ROLE_INFO[c.r].color} fontFamily="Big Shoulders Display" fontWeight="900" fontSize={small ? 15 : 22} letterSpacing={small ? 1 : 2}>{c.r.toUpperCase()}</text>
            </motion.g>
          ))}
          {PLAYERS.filter((p) => on.includes(p.role)).map((p, i) => {
            const me = view === 'player' && p.id === myId
            const mine = ctx.roster.includes(p.id) && (view === 'coach')
            const col = ROLE_INFO[p.role].color
            return (
              <motion.g key={p.id} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 + i * 0.03, type: 'spring', stiffness: 300, damping: 18 }} style={{ transformOrigin: `${sx(p.damage_per_minute)}px ${sy(p.assists)}px`, cursor: 'pointer' }}
                role="button" tabIndex={0} aria-label={`${p.name}, ${p.role}, rating ${p.rating}`}
                onMouseEnter={(e) => { tip.refs.setReference(e.currentTarget); setHover(p.id) }} onMouseLeave={() => setHover(null)} onFocus={(e) => { tip.refs.setReference(e.currentTarget); setHover(p.id) }} onBlur={() => setHover(null)}
                onClick={() => click(p)} onKeyDown={(e) => e.key === 'Enter' && click(p)}>
                {mine && <rect x={sx(p.damage_per_minute) - half - 7} y={sy(p.assists) - half - 7} width={half * 2 + 14} height={half * 2 + 14} fill="none" stroke="#C6FF3D" strokeWidth="2" transform={`rotate(45 ${sx(p.damage_per_minute)} ${sy(p.assists)})`} />}
                {me && <circle cx={sx(p.damage_per_minute)} cy={sy(p.assists)} r={half + 14} fill="none" stroke="#C6FF3D" strokeWidth="2" strokeDasharray="4 4" />}
                <rect x={sx(p.damage_per_minute) - half} y={sy(p.assists) - half} width={half * 2} height={half * 2} fill={col} transform={`rotate(45 ${sx(p.damage_per_minute)} ${sy(p.assists)})`} stroke="#0A0B0E" strokeWidth="2" />
                {(hover === p.id || me || mine) && <text x={sx(p.damage_per_minute)} y={sy(p.assists) - 18} textAnchor="middle" fill="#ECE8DF" fontFamily="Barlow Semi Condensed" fontWeight="700" fontSize="14" stroke="#0A0B0E" strokeWidth="4" paintOrder="stroke" strokeLinejoin="round">{me ? 'YOU · ' : ''}{p.surname}</text>}
              </motion.g>
            )
          })}
        </svg>
        </div>
        {h && (
          <FloatTip floating={tip} className="no-print">
            <div className="panel cut cut-sm" style={{ '--panel-border': ROLE_INFO[h.role].color, width: 230 }}><div className="in" style={{ padding: 12, clipPath: 'inherit' }}>
              <RoleBadge role={h.role} size="sm" /><div className="f-display" style={{ fontSize: 26 }}>{h.name}</div>
              <div className="f-mono" style={{ fontSize: 13, color: '#8A8F9E' }}>Rating <b style={{ color: h.tier.color }}>{h.rating}</b> · {h.damage_per_minute} dmg/min · {h.assists} assists</div>
            </div></div>
          </FloatTip>
        )}
      </div></div>
      <p className="label" style={{ textAlign: 'center', marginTop: 12, textTransform: 'none', letterSpacing: 0, fontSize: 13 }}>
        {view === 'player' ? 'Your marker is ringed. Tap any player to switch who you are.' : view === 'coach' && ctx.roster.length ? 'Players in your roster are outlined in lime. Click anyone to open their profile.' : 'Click a player to open their profile.'} Roles in this demo are pre-set in the mock data.
      </p>
    </div>
  )
}
