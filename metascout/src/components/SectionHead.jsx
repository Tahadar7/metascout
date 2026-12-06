import { motion } from 'framer-motion'
import { useNavIndex } from './NavIndex.jsx'

// "01 / PLAYERS" style heading used at the top of every screen.
export default function SectionHead({ index = '01', kicker, title, sub, right }) {
  const nav = useNavIndex()
  index = nav || index
  return (
    <div className="flex flex-wrap items-end justify-between gap-4" style={{ marginBottom: 22 }}>
      <div>
        <div className="label"><span className="idx">{index} /</span>{kicker}</div>
        <motion.h1 className="f-display" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
          style={{ fontSize: 'clamp(44px, 6vw, 84px)', margin: '6px 0 0' }}>{title}</motion.h1>
        {sub && <p style={{ margin: '8px 0 0', color: '#8A8F9E', fontSize: 17, maxWidth: 640 }}>{sub}</p>}
      </div>
      {right}
    </div>
  )
}
