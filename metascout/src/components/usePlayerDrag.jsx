import { useCallback, useEffect, useRef, useState } from 'react'
import { ROLE_INFO } from '../logic/config.js'
import { RoleIcon } from './icons.jsx'

// Pointer-based drag and drop (works with mouse, pen and touch; HTML5 drag events do not on phones).
// Targets are found with data attributes: [data-slot="i"], [data-dock], [data-dropzone].
let lastDragEnd = 0
export const justDragged = () => Date.now() - lastDragEnd < 300 // lets click handlers ignore the click that ends a drag

export function usePlayerDrag({ onDrop, canDrag = () => true }) {
  const [drag, setDrag] = useState(null) // { p, over }
  const ghost = useRef(null)
  const state = useRef({ over: null, raf: 0, y: 0 })
  const cleanup = useRef(() => {})
  useEffect(() => () => cleanup.current(), [])

  const begin = useCallback((p, e, immediate = false) => {
    if ((e.button !== undefined && e.button !== 0) || !canDrag(p)) return
    if (e.target.closest?.('a')) return
    const sx = e.clientX, sy = e.clientY
    let started = false
    const hit = (x, y) => {
      const el = document.elementFromPoint(x, y)
      if (!el) return null
      const slot = el.closest('[data-slot]')
      if (slot) return { kind: 'slot', index: Number(slot.getAttribute('data-slot')) }
      if (el.closest('[data-dock]')) return { kind: 'dock' }
      if (el.closest('[data-dropzone]')) return { kind: 'zone' }
      return null
    }
    const label = (o) => (o ? `${o.kind}:${o.index ?? ''}` : '')
    // time-based auto-scroll (same speed at any frame rate): faster the closer the pointer is to the top or bottom edge
    let last = performance.now()
    const autoscroll = (now) => {
      const dt = Math.min(64, now - last) / 1000
      last = now
      const y = state.current.y, h = window.innerHeight
      const top = 170, bottom = 90 // the top zone is taller because the sticky header sits there
      let v = 0
      if (y < top) v = -Math.min(1, (top - y) / 110) * 1500
      else if (y > h - bottom) v = Math.min(1, (y - (h - bottom)) / 90) * 1500
      if (state.current.over?.kind === 'dock') v = 0 // the dock sits in the bottom zone: do not scroll while aiming at it
      if (v) window.scrollBy(0, v * dt)
      state.current.raf = requestAnimationFrame(autoscroll)
    }
    const move = (ev) => {
      if (!started) {
        if (!immediate && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return
        started = true
        document.body.classList.add('is-dragging')
        setDrag({ p, over: null })
        state.current.raf = requestAnimationFrame(autoscroll)
      }
      state.current.y = ev.clientY
      if (ghost.current) ghost.current.style.transform = `translate(${ev.clientX + 14}px, ${ev.clientY + 14}px)`
      const over = hit(ev.clientX, ev.clientY)
      if (label(over) !== label(state.current.over)) { state.current.over = over; setDrag({ p, over }) }
      if (ev.cancelable) ev.preventDefault()
    }
    const stop = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
      window.removeEventListener('keydown', key)
      cancelAnimationFrame(state.current.raf)
      document.body.classList.remove('is-dragging')
      state.current.over = null
      cleanup.current = () => {}
    }
    const up = () => { const over = state.current.over; stop(); if (started) { lastDragEnd = Date.now(); setDrag(null); if (over) onDrop(p, over) } }
    const cancel = () => { stop(); if (started) { lastDragEnd = Date.now(); setDrag(null) } }
    const key = (ev) => { if (ev.key === 'Escape') cancel() }
    window.addEventListener('pointermove', move, { passive: false })
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
    window.addEventListener('keydown', key)
    cleanup.current = stop
    if (immediate) move(e)
  }, [onDrop, canDrag])

  return { drag, begin, ghost }
}

// The small card that follows the pointer while dragging.
export function DragGhost({ drag, ghost }) {
  if (!drag) return null
  const c = ROLE_INFO[drag.p.role].color
  return (
    <div ref={ghost} aria-hidden="true" className="no-print" style={{ position: 'fixed', left: 0, top: 0, zIndex: 130, pointerEvents: 'none', willChange: 'transform' }}>
      <div className="panel cut cut-sm" style={{ '--panel-border': c, boxShadow: '0 16px 40px rgba(0,0,0,0.7)' }}>
        <div className="in flex items-center gap-3" style={{ padding: '8px 14px 8px 12px', background: '#12141c', clipPath: 'inherit' }}>
          <RoleIcon role={drag.p.role} size={20} />
          <div>
            <div className="f-display" style={{ fontSize: 22, lineHeight: 1 }}>{drag.p.name}</div>
            <div className="label" style={{ fontSize: 11, color: c }}>{drag.p.role} · {drag.over ? 'release to drop' : 'drag to a slot'}</div>
          </div>
          <div className="f-display" style={{ fontSize: 30, color: drag.p.tier.color }}>{drag.p.rating}</div>
        </div>
      </div>
    </div>
  )
}
