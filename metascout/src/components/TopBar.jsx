import { motion } from 'framer-motion'
import Logo from './Logo.jsx'
import { VIEWS, TAB_LABELS } from '../views.js'
import Dropdown from './Dropdown.jsx'
import { sfx } from '../sound.js'

export default function TopBar({ view, setView, screen, go, tickerItems, soundOn, toggleSound, onHome, onPhone, children }) {
  const tabs = VIEWS[view].tabs
  const items = [...tickerItems, ...tickerItems]
  return (
    <header className="no-print" style={{ position: 'sticky', top: 0, zIndex: 50, background: 'rgba(10,11,14,0.88)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #262A36' }}>
      <div className="flex flex-wrap items-center gap-x-4 px-3.5 py-2 md:px-6 md:py-2.5 xl:flex-nowrap topbar-row" style={{ minHeight: 56 }}>
        <button onClick={onHome} aria-label="MetaScout home" className="flex items-center gap-3" style={{ all: 'unset', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12 }}>
          <Logo size={34} />
          <div>
            <div className="f-display logo-word" style={{ fontSize: 26, letterSpacing: '0.02em' }}>Meta<span style={{ color: '#C6FF3D' }}>Scout</span></div>
            <div className="label logo-sub" style={{ fontSize: 11, letterSpacing: '0.24em', marginTop: 1 }}>Draft Room</div>
          </div>
        </button>

        <nav className="nav-tabs order-3 flex basis-full flex-nowrap gap-1 overflow-x-auto border-t border-[#1c1f29] md:-mx-6 md:px-6 xl:order-none xl:mx-auto xl:basis-auto xl:justify-center xl:overflow-visible xl:border-0 xl:px-0" aria-label="Screens">
          {tabs.map((t, i) => {
            const active = screen === t || (t === 'hub' && screen === 'profile')
            return (
              <button key={t} onClick={() => { sfx.tick(); go(t) }} aria-current={active ? 'page' : undefined}
                className="f-display" style={{ all: 'unset', cursor: 'pointer', position: 'relative', padding: '10px 11px', fontSize: 17, fontWeight: 800, letterSpacing: '0.06em', whiteSpace: 'nowrap', textTransform: 'uppercase', color: active ? '#C6FF3D' : '#8A8F9E', transition: 'color .15s' }}>
                <span className="f-mono hidden 2xl:inline" style={{ fontSize: 11, opacity: 0.6, marginRight: 6 }}>{String(i + 1).padStart(2, '0')}</span>{TAB_LABELS[t]}
                {active && <motion.span layoutId="navline" style={{ position: 'absolute', left: 8, right: 8, bottom: 2, height: 3, background: '#C6FF3D' }} transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-2 controls" style={{ marginLeft: 'auto' }}>
          <Dropdown label="View as" align="right" minWidth={300} accent={VIEWS[view].color} value={view} onChange={setView}
            menuHeader="Switch view" menuFooter="Demo only: this changes the tabs and screens you see. There is no login and no real permissions."
            options={Object.entries(VIEWS).map(([id, v]) => ({ value: id, label: v.label, sub: v.tagline, color: v.color }))}
            display={<span className="flex items-center gap-2">
              <span className="label hidden xl:inline" style={{ fontSize: 11 }}>View as</span>
              <b className="f-display" style={{ fontSize: 19, letterSpacing: '0.06em', color: VIEWS[view].color, lineHeight: 1 }}>{VIEWS[view].label}</b></span>}
            style={{ minWidth: 0, minHeight: 42 }} />
          {onPhone && (
            <span className="hidden lg:block">
              <button onClick={onPhone} aria-label="Open mobile preview" title="Mobile preview"
                style={{ all: 'unset', cursor: 'pointer', width: 38, height: 38, display: 'grid', placeItems: 'center', border: '1px solid #262A36', color: '#ECE8DF' }}>
                <svg width="16" height="20" viewBox="0 0 16 22" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="1" width="12" height="20" /><path d="M6 17h4" /></svg>
              </button>
            </span>
          )}
          <button onClick={toggleSound} aria-pressed={soundOn} aria-label={soundOn ? 'Mute sound' : 'Turn sound on'} title={soundOn ? 'Sound on' : 'Sound off'}
            style={{ all: 'unset', cursor: 'pointer', width: 38, height: 38, display: 'grid', placeItems: 'center', border: '1px solid #262A36', color: soundOn ? '#C6FF3D' : '#8A8F9E' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square"><path d="M4 9v6h4l5 4V5L8 9z" />{soundOn ? <path d="M17 8c2 2 2 6 0 8M20 5c4 4 4 10 0 14" /> : <path d="M17 9l5 6M22 9l-5 6" />}</svg>
          </button>
        </div>
      </div>

      {/* Ticker: DEMO DATA tag is pinned and always visible */}
      <div className="flex items-stretch" style={{ borderTop: '1px solid #1c1f29', background: '#0d0f14', height: 28, overflow: 'hidden' }}>
        <div className="f-display flex items-center" style={{ background: 'repeating-linear-gradient(135deg,#FFB224 0 10px,#e09a10 10px 20px)', color: '#0A0B0E', padding: '0 14px', fontSize: 14, fontWeight: 900, letterSpacing: '0.12em', whiteSpace: 'nowrap', zIndex: 2 }}>
          DEMO DATA · FICTIONAL PLAYERS
        </div>
        <div style={{ flex: 1, overflow: 'hidden', maskImage: 'linear-gradient(to right, transparent, #000 40px)' }} aria-hidden="true">
          <div className="ticker-track f-mono" style={{ fontSize: 12, color: '#8A8F9E', alignItems: 'center', height: 28 }}>
            {items.map((t, i) => <span key={i} style={{ padding: '0 22px', whiteSpace: 'nowrap', color: i % 2 === 0 ? '#8A8F9E' : '#ECE8DF' }}><span style={{ color: '#C6FF3D', marginRight: 8 }}>▍</span>{t}</span>)}
          </div>
        </div>
      </div>
      {children}
    </header>
  )
}
