import { useEffect, useId, useRef, useState } from 'react'
import FloatTip, { useFloatTip } from './FloatTip.jsx'

// Small "?" that explains a term in plain words. Works on hover, focus, click and tap.
export default function Hint({ text, label = 'What does this mean?' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const id = useId()
  const fl = useFloatTip('bottom')
  useEffect(() => {
    if (!open) return
    const away = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', away); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc) }
  }, [open])
  return (
    <span ref={ref} style={{ display: 'inline-block', verticalAlign: 'middle' }} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" ref={fl.refs.setReference} aria-label={label} aria-describedby={open ? id : undefined} aria-expanded={open} onClick={() => setOpen(true)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
        style={{ all: 'unset', cursor: 'help', width: 18, height: 18, display: 'grid', placeItems: 'center', border: '1px solid #5d6373', color: '#8A8F9E', fontSize: 11, fontWeight: 700, fontFamily: 'var(--font-mono)', marginLeft: 6, borderRadius: 9 }}>?</button>
      {open && (
        <FloatTip floating={fl}>
          <span id={id} role="tooltip" style={{ display: 'block', width: 'min(240px, calc(100vw - 24px))', background: '#181B24', border: '1px solid #3a4050', padding: '10px 12px', fontSize: 14, lineHeight: 1.35, color: '#ECE8DF', fontWeight: 500, textTransform: 'none', letterSpacing: 0, textAlign: 'left', boxShadow: '0 14px 40px rgba(0,0,0,0.6)' }}>{text}</span>
        </FloatTip>
      )}
    </span>
  )
}
