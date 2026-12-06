import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Lenis from 'lenis'
import { PLAYERS, byId } from './data/players.js'
import { synergy } from './logic/synergy.js'
import { VIEWS, allowed } from './views.js'
import { setSound, sfx } from './sound.js'
import Background from './components/Background.jsx'
import TopBar from './components/TopBar.jsx'
import Boot from './screens/Boot.jsx'
import PhoneFrame from './components/PhoneFrame.jsx'
import Toaster, { notify } from './components/Toaster.jsx'
import { NavIndex } from './components/NavIndex.jsx'
import { ROSTER_SIZE } from './logic/config.js'
import { celebrate } from './fx.js'
import Tour from './components/Tour.jsx'
import CompareTray from './components/CompareTray.jsx'
import Hub from './screens/Hub.jsx'
import Profile from './screens/Profile.jsx'
import Builder from './screens/Builder.jsx'
import Report from './screens/Report.jsx'
import Compare from './screens/Compare.jsx'
import RoleMap from './screens/RoleMap.jsx'
import Plans from './screens/Plans.jsx'
import { DataTable, Rules } from './screens/Admin.jsx'

const QS = new URLSearchParams(window.location.search)
const EMBED = QS.has('embed') // running inside the phone preview frame
const SKIP_BOOT = QS.has('skip') || EMBED

// Remember the demo state between refreshes (roster, view, who "I am"). Safe if storage is blocked.
const KEY = 'metascout.demo.v1'
const loadSaved = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }

// ?debug shows the real window and layout sizes, to diagnose display-scaling problems on a given computer.
function DebugBox() {
  const [t, setT] = useState('')
  useEffect(() => {
    const f = () => { const v = window.visualViewport, d = document.documentElement
      setT(`inner ${innerWidth}x${innerHeight} | client ${d.clientWidth} | scrollW ${d.scrollWidth} | dpr ${devicePixelRatio} | vv ${v ? `${Math.round(v.width)} x${v.scale.toFixed(2)}` : 'n/a'} | scrollX ${Math.round(scrollX)}`) }
    f(); const i = setInterval(f, 500); return () => clearInterval(i)
  }, [])
  return <div style={{ position: 'fixed', left: 6, bottom: 6, zIndex: 200, background: '#000', color: '#C6FF3D', font: '12px monospace', padding: '4px 8px', border: '1px solid #C6FF3D' }}>{t}</div>
}

export default function App() {
  const [booted, setBooted] = useState(SKIP_BOOT)
  const saved = useMemo(loadSaved, [])
  const [view, setViewState] = useState(VIEWS[saved.view] ? saved.view : 'coach')
  const [screen, setScreen] = useState(VIEWS[saved.view] ? VIEWS[saved.view].home : 'hub')
  const [selId, setSelId] = useState(PLAYERS[0].id)
  const [myId, setMyId] = useState(byId(saved.myId) ? saved.myId : PLAYERS[4].id)
  const [roster, setRoster] = useState(Array.isArray(saved.roster) ? [...new Set(saved.roster)].filter((id) => byId(id)).slice(0, ROSTER_SIZE) : [])
  const [cmp, setCmp] = useState(Array.isArray(saved.cmp) && saved.cmp.length === 2 && saved.cmp.every((id) => byId(id)) ? saved.cmp : [PLAYERS[0].id, PLAYERS[6].id])
  const [cmpPick, setCmpPick] = useState([]) // players tapped with "+ Compare" (max 2)
  const [tour, setTour] = useState(QS.has('tour') ? 0 : null)
  // confetti when the roster becomes complete (not on page load, and not while the guided demo is moving things around)
  const prevSize = useRef(roster.length)
  useEffect(() => { if (prevSize.current < ROSTER_SIZE && roster.length === ROSTER_SIZE && tour === null) celebrate(); prevSize.current = roster.length }, [roster.length]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { document.body.classList.toggle('tour-open', tour !== null) }, [tour]) // lets CSS tuck the floating bars away while the guided demo card is up
  const [reportTarget, setReportTarget] = useState(null)
  const [soundOn, setSoundOn] = useState(false)
  const [wipeKey, setWipeKey] = useState(0)
  const [phone, setPhone] = useState(false)

  // smooth scrolling
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ duration: 1.0, smoothWheel: true })
    let raf
    const loop = (t) => { lenis.raf(t); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); lenis.destroy() }
  }, [])

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify({ view, roster, myId, cmp })) } catch { /* storage blocked */ } }, [view, roster, myId, cmp])


  const go = useCallback((s) => { setScreen(s); setWipeKey((k) => k + 1); window.scrollTo({ top: 0 }) }, [])

  // route guard: switching view sends you home if the current screen is not allowed there
  const setView = useCallback((v) => {
    setViewState(v)
    setWipeKey((k) => k + 1)
    if (!allowed(v, screen)) setScreen(VIEWS[v].home)
    window.scrollTo({ top: 0 })
  }, [screen])

  const roasterPlayers = useMemo(() => roster.map(byId), [roster])
  const syn = useMemo(() => synergy(roasterPlayers), [roasterPlayers])

  const ctx = {
    view, roster, rosterPlayers: roasterPlayers, syn, selId, myId, setMyId, cmp, setCmp, reportTarget, go,
    notify, setView, startTour: () => setTour(0),
    cmpPick,
    canCompare: VIEWS[view].tabs.includes('compare'),
    toggleCompare: (p) => {
      if (cmpPick.includes(p.id)) { setCmpPick(cmpPick.filter((x) => x !== p.id)); notify(`Removed ${p.name} from compare`, 'info'); return }
      const next = cmpPick.length >= 2 ? [cmpPick[1], p.id] : [...cmpPick, p.id] // a third pick drops the oldest
      setCmpPick(next); sfx.tick()
      notify(next.length === 2 ? `Ready: ${byId(next[0]).name} vs ${byId(next[1]).name}` : `${p.name} added. Pick one more to compare.`, 'info')
    },
    clearCompare: () => setCmpPick([]),
    openCompare: () => { if (cmpPick.length === 2) { setCmp(cmpPick); go('compare') } },
    togglePick: (p) => {
      if (roster.includes(p.id)) { const before = roster; sfx.remove(); setRoster(roster.filter((x) => x !== p.id)); notify(`Removed ${p.name} · ${roster.length - 1}/${ROSTER_SIZE}`, 'info', { label: 'Undo', onClick: () => setRoster(before) }) }
      else if (roster.length >= ROSTER_SIZE) { sfx.warn(); notify('Roster is full. Remove someone first.', 'warn') }
      else { sfx.pick(); setRoster([...roster, p.id]); notify(`Added ${p.name} · ${roster.length + 1}/${ROSTER_SIZE}`, 'ok', screen !== 'builder' ? { label: 'Open builder', onClick: () => go('builder') } : null) }
    },
    setRoster, clearRoster: () => { const before = roster; sfx.remove(); setRoster([]); notify('Roster cleared', 'info', before.length ? { label: 'Undo', onClick: () => setRoster(before) } : null) },
    openProfile: (id) => { setSelId(id); go('profile') },
    startCompare: (id) => { setCmp(([, b]) => [id, b === id ? PLAYERS.find((p) => p.id !== id).id : b]); go('compare') },
    openReport: (t) => { setReportTarget(t); go('report') },
    clearReportTarget: () => setReportTarget(null), // the report page reads the target once, so it is not reused on a later visit
  }

  const missing = syn.missing.length && roster.length ? `MISSING: ${syn.missing.join(', ').toUpperCase()}` : null
  const tickerItems = [
    'DEMO DATA · NO REAL PLAYERS',
    `${PLAYERS.length} PLAYERS LOADED`,
    `VIEW: ${VIEWS[view].label.toUpperCase()}`,
    VIEWS[view].canBuild ? `ROSTER ${roster.length}/${ROSTER_SIZE}` : VIEWS[view].tagline.toUpperCase(),
    VIEWS[view].canBuild && roster.length ? `SYNERGY ${syn.total}${syn.complete ? '' : ' (PROVISIONAL)'}` : 'SCORES ARE EXPLAINED ON EVERY SCREEN',
    ...(missing && VIEWS[view].canBuild ? [missing] : []),
  ]

  const toggleSound = () => { const n = !soundOn; setSoundOn(n); setSound(n); if (n) sfx.chime() }

  // inside the phone preview frame, tell the parent page when Escape is pressed so it can close the frame
  useEffect(() => {
    if (!EMBED) return
    const k = (e) => e.key === 'Escape' && window.parent.postMessage('metascout:close-phone', '*')
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  // keyboard shortcuts: 1-6 open the tabs, "/" jumps to search
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target
      if (t && (['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName) || t.isContentEditable || t.getAttribute?.('role') === 'listbox')) return
      if (e.key === '/') { const q = document.querySelector('input[aria-label="Search players"]'); if (q) { e.preventDefault(); q.focus() } return }
      const n = Number(e.key)
      if (n >= 1 && n <= VIEWS[view].tabs.length) { go(VIEWS[view].tabs[n - 1]) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [view, go])

  const screens = {
    hub: <Hub ctx={ctx} />, profile: <Profile ctx={ctx} />, me: <Profile ctx={ctx} self />, builder: <Builder ctx={ctx} />,
    compare: <Compare ctx={ctx} />, map: <RoleMap ctx={ctx} />, report: <Report ctx={ctx} />, plans: <Plans ctx={ctx} />,
    data: <DataTable ctx={ctx} />, rules: <Rules ctx={ctx} />,
  }
  const current = allowed(view, screen) ? screen : VIEWS[view].home

  return (
    <>
      <Background />
      <AnimatePresence>{phone && <PhoneFrame onClose={() => setPhone(false)} />}</AnimatePresence>
      <AnimatePresence>{!booted && <Boot onDone={() => setBooted(true)} />}</AnimatePresence>
      {booted && (
        <div className="print-root" style={{ position: 'relative', zIndex: 2, minHeight: '100vh' }}>
          <TopBar view={view} setView={setView} screen={current} go={go} tickerItems={tickerItems} soundOn={soundOn} toggleSound={toggleSound} onHome={() => go(VIEWS[view].home)} onPhone={EMBED ? undefined : () => setPhone(true)}>
            <Tour step={tour} setStep={setTour} ctx={ctx} />
          </TopBar>
          <AnimatePresence mode="wait">
            <motion.main key={`${view}-${current}-${current === 'profile' ? selId : ''}`} initial={{ opacity: 0, x: 22 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -22 }} transition={{ duration: 0.28 }}
              className="main-pad" style={{ maxWidth: 1480, margin: '0 auto', padding: '30px 28px 90px' }}>
              <NavIndex.Provider value={String(Math.max(1, VIEWS[view].tabs.indexOf(current === 'profile' ? 'hub' : current) + 1)).padStart(2, '0')}>{screens[current]}</NavIndex.Provider>
            </motion.main>
          </AnimatePresence>
          <footer className="no-print label" style={{ textAlign: 'center', padding: '0 0 30px', fontSize: 11 }}>MetaScout prototype · all players are fictional · DEMO DATA · prices and figures are illustrative<br />Shortcuts: 1–6 switch tabs · / search</footer>
        </div>
      )}
      {booted && wipeKey > 0 && (
        <div className="fx-clip no-print" style={{ zIndex: 80 }} aria-hidden="true">
          <motion.div key={wipeKey} initial={{ x: '-110%' }} animate={{ x: '190%' }} transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '60%', background: '#C6FF3D', clipPath: 'polygon(14% 0, 100% 0, 86% 100%, 0 100%)', opacity: 0.92 }} />
        </div>
      )}
      {booted && VIEWS[view].tabs.includes('compare') && current !== 'compare' && (
        <CompareTray picks={tour === null && ['hub', 'profile', 'builder'].includes(current) ? cmpPick : []} lift={current === 'builder'} onRemove={(p) => ctx.toggleCompare(p)} onClear={() => setCmpPick([])} onOpen={() => ctx.openCompare()} />
      )}
      {booted && <Toaster />}
      {QS.has('debug') && <DebugBox />}
    </>
  )
}
