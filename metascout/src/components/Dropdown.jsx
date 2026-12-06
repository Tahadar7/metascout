import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Chevron } from './icons.jsx'

// Custom dropdown in the Draft Room style. Replaces the browser's plain <select>.
// options: [{ value, label, sub?, color?, icon?, disabled? }]
export default function Dropdown({ value, onChange, options, label, display, menuHeader, menuFooter, minWidth = 220, align = 'left', accent = '#C6FF3D', style, menuMaxHeight = 360 }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [pos, setPos] = useState(null)
  const btn = useRef(null)
  const menu = useRef(null)
  const uid = useId()
  const sel = options.find((o) => o.value === value)

  const place = useCallback(() => {
    if (!btn.current) return
    const r = btn.current.getBoundingClientRect()
    const w = Math.max(r.width, minWidth)
    const left = align === 'right' ? Math.max(8, r.right - w) : Math.max(8, Math.min(r.left, window.innerWidth - w - 8))
    const below = window.innerHeight - r.bottom - 12
    const up = below < 240 && r.top > below
    setPos({ left, width: Math.min(w, window.innerWidth - 16), up, top: r.bottom + 4, bottom: window.innerHeight - r.top + 4, maxH: Math.max(160, Math.min(menuMaxHeight, up ? r.top - 16 : below)) })
  }, [align, minWidth, menuMaxHeight])

  const show = () => { setActive(Math.max(0, options.findIndex((o) => o.value === value))); place(); setOpen(true) }
  const close = useCallback((refocus = true) => { setOpen(false); if (refocus) btn.current?.focus() }, [])
  const pick = (o) => { if (o.disabled) return; onChange(o.value); close() }

  useLayoutEffect(() => { if (open) menu.current?.focus({ preventScroll: true }) }, [open])
  useEffect(() => {
    if (!open) return
    const down = (e) => { if (!menu.current?.contains(e.target) && !btn.current?.contains(e.target)) close(false) }
    const away = (e) => { if (e.type === 'scroll' && menu.current?.contains(e.target)) return; close(false) }
    document.addEventListener('pointerdown', down)
    window.addEventListener('resize', away)
    window.addEventListener('scroll', away, true)
    return () => { document.removeEventListener('pointerdown', down); window.removeEventListener('resize', away); window.removeEventListener('scroll', away, true) }
  }, [open, close])
  useEffect(() => { // keep the active row in view while arrowing
    if (open) document.getElementById(`${uid}-${active}`)?.scrollIntoView({ block: 'nearest' })
  }, [active, open, uid])

  const step = (dir) => setActive((a) => { let n = a; for (let i = 0; i < options.length; i++) { n = (n + dir + options.length) % options.length; if (!options[n].disabled) return n } return a })
  const onMenuKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); step(1) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); step(-1) }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0) }
    else if (e.key === 'End') { e.preventDefault(); setActive(options.length - 1) }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(options[active]) }
    else if (e.key === 'Escape') { e.preventDefault(); close() }
    else if (e.key === 'Tab') close(false)
    else if (e.key.length === 1) { const i = options.findIndex((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase()) && !o.disabled); if (i >= 0) setActive(i) }
  }

  return (
    <>
      <button ref={btn} type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={`${label}: ${sel?.label ?? ''}`}
        onClick={() => (open ? close(false) : show())}
        onKeyDown={(e) => { if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); show() } }}
        className="cut cut-sm"
        style={{ all: 'unset', boxSizing: 'border-box', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, minHeight: 42, minWidth, padding: '0 12px 0 14px', background: open ? '#1c2030' : '#181B24', boxShadow: `inset 0 0 0 1px ${open ? accent : '#2c3140'}`, color: '#ECE8DF', fontFamily: 'var(--font-ui)', fontWeight: 600, fontSize: 16, clipPath: 'polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))', transition: 'background .15s, box-shadow .15s', ...style }}>
        <span style={{ flex: 1, textAlign: 'left', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{display ?? sel?.label}</span>
        <span style={{ color: open ? accent : '#8A8F9E', display: 'grid', transition: 'transform .2s', transform: open ? 'rotate(180deg)' : 'none' }}><Chevron /></span>
      </button>

      {createPortal(
        <AnimatePresence>
          {open && pos && (
            <motion.div initial={{ opacity: 0, y: pos.up ? 8 : -8, scaleY: 0.96 }} animate={{ opacity: 1, y: 0, scaleY: 1 }} exit={{ opacity: 0, y: pos.up ? 6 : -6 }} transition={{ duration: 0.14 }}
              style={{ position: 'fixed', zIndex: 120, left: pos.left, width: pos.width, ...(pos.up ? { bottom: pos.bottom } : { top: pos.top }), transformOrigin: pos.up ? 'bottom' : 'top' }}>
              <div className="panel cut cut-sm" style={{ '--panel-border': accent, boxShadow: '0 24px 60px rgba(0,0,0,0.6)' }}>
                <div className="in" style={{ clipPath: 'inherit', background: '#11131A' }}>
                  {menuHeader && <div className="label" style={{ padding: '10px 14px 8px', borderBottom: '1px solid #262A36', color: accent }}>{menuHeader}</div>}
                  <div ref={menu} role="listbox" tabIndex={-1} aria-label={label} aria-activedescendant={`${uid}-${active}`} onKeyDown={onMenuKey}
                    style={{ outline: 'none', maxHeight: pos.maxH, overflowY: 'auto', padding: 4 }}>
                    {options.map((o, i) => {
                      const isSel = o.value === value, isAct = i === active
                      return (
                        <div key={String(o.value)} id={`${uid}-${i}`} role="option" aria-selected={isSel} aria-disabled={o.disabled || undefined} aria-label={o.label}
                          onMouseEnter={() => !o.disabled && setActive(i)} onClick={() => pick(o)}
                          style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', cursor: o.disabled ? 'not-allowed' : 'pointer', opacity: o.disabled ? 0.4 : 1, background: isAct ? '#1e2233' : 'transparent', borderLeft: `3px solid ${isSel ? (o.color || accent) : 'transparent'}` }}>
                          {o.icon && <span style={{ color: o.color || '#ECE8DF', display: 'grid' }}>{o.icon}</span>}
                          <span style={{ flex: 1, minWidth: 0 }}>
                            <span style={{ display: 'block', fontWeight: 700, fontSize: 16, color: isSel ? (o.color || accent) : '#ECE8DF' }}>{o.label}</span>
                            {o.sub && <span style={{ display: 'block', fontSize: 13, color: '#8A8F9E', lineHeight: 1.25 }}>{o.sub}</span>}
                          </span>
                          {isSel && <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={o.color || accent} strokeWidth="2.4" aria-hidden="true"><path d="M2 7.5l3.5 3.5L12 3.5" /></svg>}
                        </div>
                      )
                    })}
                  </div>
                  {menuFooter && <div style={{ padding: '9px 14px 10px', borderTop: '1px solid #262A36', fontSize: 12.5, color: '#8A8F9E', lineHeight: 1.3 }}>{menuFooter}</div>}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>, document.body)}
    </>
  )
}
