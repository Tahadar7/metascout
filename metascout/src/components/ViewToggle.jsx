import { useEffect, useState } from 'react'

const KEY = 'metascout.layout.v1'
// Cards or list, remembered between visits.
export function useLayoutMode() {
  const [mode, setMode] = useState(() => { try { return localStorage.getItem(KEY) === 'list' ? 'list' : 'cards' } catch { return 'cards' } })
  useEffect(() => { try { localStorage.setItem(KEY, mode) } catch { /* storage blocked */ } }, [mode])
  return [mode, setMode]
}

const Icon = ({ kind }) => kind === 'cards'
  ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="1.5" y="1.5" width="5.5" height="5.5" /><rect x="9" y="1.5" width="5.5" height="5.5" /><rect x="1.5" y="9" width="5.5" height="5.5" /><rect x="9" y="9" width="5.5" height="5.5" /></svg>
  : <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M1.5 3h13M1.5 8h13M1.5 13h13" /></svg>

export default function ViewToggle({ mode, setMode }) {
  return (
    <div role="group" aria-label="Layout" className="flex" style={{ border: '1px solid #2c3140' }}>
      {[['cards', 'Cards'], ['list', 'List']].map(([id, label]) => {
        const on = mode === id
        return (
          <button key={id} type="button" aria-pressed={on} onClick={() => setMode(id)} className="f-display"
            style={{ all: 'unset', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7, padding: '0 13px', minHeight: 40, fontSize: 15, fontWeight: 800, letterSpacing: '0.07em', textTransform: 'uppercase', background: on ? '#C6FF3D' : '#181B24', color: on ? '#0A0B0E' : '#ECE8DF', transition: 'background .15s' }}>
            <Icon kind={id} />{label}
          </button>
        )
      })}
    </div>
  )
}
