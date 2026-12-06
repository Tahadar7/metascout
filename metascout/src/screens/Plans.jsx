import { motion } from 'framer-motion'
import SectionHead from '../components/SectionHead.jsx'

// Content comes straight from the PRD (sections 4, 6, 13). No invented prices.
const SEGMENTS = [
  ['Professional and semi-pro esports teams', 'Reduce signing risk and find the missing role'],
  ['Academies and university teams', 'Pick strong starting rosters and track players'],
  ['Tournament organizers and leagues', 'Rank and seed players objectively'],
  ['Independent coaches and analysts', 'Produce data-backed reports faster'],
]
const PLANS = [
  { name: 'Starter', who: 'Student and amateur teams', price: 'Low monthly fee', color: '#5CC8FF', feats: ['Player profiles', 'Team builder and synergy score', 'Roster tips'] },
  { name: 'Team', who: 'Semi-pro teams', price: 'Mid monthly fee', color: '#C6FF3D', pick: true, feats: ['Everything in Starter', 'Unlimited scouting reports', 'Compare and role map', 'Track players over time'] },
  { name: 'Pay-per-report', who: 'Freelance analysts, one-off needs', price: 'Per report', color: '#FFB224', feats: ['One scouting report at a time', 'No subscription', 'Shareable one-page PDF'] },
]
const RISKS = [
  ['Real game data may be hard to access', 'Start with one game that has public data; the prototype uses mock data'],
  ['Synergy score may seem arbitrary', 'Keep the rules simple and explain each part of the score'],
  ['Teams may not be willing to pay', 'Validate with interviews and offer free pilots first'],
]

export default function Plans() {
  return (
    <div>
      <SectionHead index="06" kicker="Business model" title="Who pays, and how"
        sub="B2B subscription per team, plus a pay-per-report option. Prices are illustrative and must be validated with real customers."
        right={<span className="f-display" style={{ background: 'repeating-linear-gradient(135deg,#FFB224 0 10px,#e09a10 10px 20px)', color: '#0A0B0E', padding: '8px 14px', fontSize: 16, letterSpacing: '0.1em' }}>ILLUSTRATIVE · NOT FINAL PRICES</span>} />

      <p className="label" style={{ textTransform: 'none', letterSpacing: 0, fontSize: 14, margin: '-6px 0 18px' }}>Plan names, audiences and price levels come from the PRD. The feature lists under each plan are a proposal for this prototype, still to be tested with real teams.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: 20 }}>
        {PLANS.map((pl, i) => (
          <motion.div key={pl.name} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1, duration: 0.45 }}>
            <div className="panel cut cut-lg" style={{ '--panel-border': pl.pick ? pl.color : '#262A36', height: '100%' }}>
              <div className="in" style={{ padding: 26, clipPath: 'inherit', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 5, background: pl.color }} />
                {pl.pick && <span className="f-display" style={{ position: 'absolute', top: 18, right: 18, background: pl.color, color: '#0A0B0E', padding: '2px 9px', fontSize: 13, letterSpacing: '0.14em' }}>FIRST TARGET</span>}
                <div className="label" style={{ color: pl.color }}>{pl.who}</div>
                <div className="f-display" style={{ fontSize: 52, margin: '6px 0 4px' }}>{pl.name}</div>
                <div className="f-display" style={{ fontSize: 24, color: pl.color }}>{pl.price}</div>
                <ul style={{ listStyle: 'none', padding: 0, margin: '20px 0 0', display: 'grid', gap: 10 }}>
                  {pl.feats.map((f) => <li key={f} style={{ display: 'flex', gap: 10, fontSize: 17 }}><span style={{ color: pl.color }}>▍</span>{f}</li>)}
                </ul>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20, marginTop: 28 }}>
        <div className="panel cut"><div className="in" style={{ padding: 22, clipPath: 'inherit' }}>
          <div className="label" style={{ marginBottom: 12 }}><span className="idx">A /</span>Target customers</div>
          {SEGMENTS.map(([a, b]) => (
            <div key={a} style={{ padding: '10px 0', borderTop: '1px solid #262A36' }}>
              <div style={{ fontWeight: 700, fontSize: 18 }}>{a}</div><div style={{ color: '#8A8F9E' }}>{b}</div>
            </div>
          ))}
        </div></div>
        <div className="flex flex-col gap-5">
          <div className="panel cut"><div className="in" style={{ padding: 22, clipPath: 'inherit' }}>
            <div className="label" style={{ marginBottom: 12 }}><span className="idx">B /</span>Business validation (next step)</div>
            {[['5', 'coaches, players or team managers to interview'], ['2', 'teams willing to try a free pilot'], ['?', 'how many say they would use it, and how many would pay']].map(([n, t]) => (
              <div key={t} className="flex items-center gap-4" style={{ padding: '8px 0' }}>
                <span className="f-display" style={{ fontSize: 44, color: '#C6FF3D', minWidth: 40 }}>{n}</span><span style={{ fontSize: 17 }}>{t}</span>
              </div>
            ))}
          </div></div>
          <div className="panel cut"><div className="in" style={{ padding: 22, clipPath: 'inherit' }}>
            <div className="label" style={{ marginBottom: 10 }}><span className="idx">C /</span>Risks and how we handle them</div>
            {RISKS.map(([r, m]) => <div key={r} style={{ padding: '8px 0', borderTop: '1px solid #262A36' }}><b>{r}.</b> <span style={{ color: '#8A8F9E' }}>{m}.</span></div>)}
          </div></div>
        </div>
      </div>
    </div>
  )
}
