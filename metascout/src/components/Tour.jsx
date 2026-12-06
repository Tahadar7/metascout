import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PLAYERS } from '../data/players.js'
import { ROSTER_WORD } from '../logic/config.js'

const id = (name) => PLAYERS.find((p) => p.name === name).id
const SAMPLE = ['Vex Hollow', 'Nova Kane', 'Riot Sparrow', 'Blaze Merrin', 'Finn Harlow'].map(id)
const FIXED = ['Vex Hollow', 'Sage Orion', 'Riot Sparrow', 'Blaze Merrin', 'Finn Harlow'].map(id)

// The 3-minute guided demo from PLAN section 10. Each step moves the app to the right place by itself.
export const STEPS = [
  { title: 'The scouting pool', text: 'Twenty fictional players, each with a role, a rating and key stats. Filters narrow them down by role, tier, rating and consistency. Everything here is demo data.',
    run: (c) => { c.setView('coach'); c.go('hub'); c.setRoster([]) } },
  { title: 'A player profile', text: 'Open any player to see their role, the shape of their stats and a one-line read in plain words. The white tick shows what is normal for their role.',
    run: (c) => c.openProfile(id('Sage Orion')) },
  { title: 'Build a roster', text: `Now the team builder. This sample roster has ${ROSTER_WORD} good players. Look at the Chemistry Web: bright lines mean two players complement each other.`,
    run: (c) => { c.go('builder'); c.setRoster(SAMPLE) } },
  { title: 'It finds the gap', text: 'The score is only 68. The Analyst Note says there is no Support, three Carries are fighting for the same job, and which swap would fix it. No guessing.',
    run: (c) => { c.go('builder'); c.setRoster(SAMPLE) } },
  { title: 'Fix it in one click', text: 'Swap one Carry for the Support and the score jumps from 68 to 88. Every part of the score is explained, so it never feels arbitrary.',
    run: (c) => { c.go('builder'); c.setRoster(FIXED) } },
  { title: 'A shareable report', text: 'Turn the roster into a one-page scouting report. Print it or save it as a PDF to send to a team owner.',
    run: (c) => { c.setRoster(FIXED); c.openReport({ type: 'roster' }) } },
  { title: 'Who pays, and how', text: 'Teams pay by subscription, analysts pay per report. First target: university and semi-pro teams. Prices are illustrative until real teams confirm them.',
    run: (c) => c.go('plans') },
]

export default function Tour({ step, setStep, ctx }) {
  const open = step !== null
  useEffect(() => { if (open) STEPS[step].run(ctx) }, [step]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return
    const k = (e) => {
      if (e.target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) || e.target.getAttribute?.('role') === 'listbox') && e.key !== 'Escape') return // let sliders and menus keep their arrow keys
      if (e.key === 'Escape') setStep(null)
      else if (e.key === 'ArrowRight') setStep((s) => Math.min(STEPS.length - 1, s + 1))
      else if (e.key === 'ArrowLeft') setStep((s) => Math.max(0, s - 1))
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, setStep])

  const last = open && step === STEPS.length - 1
  return (
    <AnimatePresence>
      {open && (
        <motion.aside key="tour" role="dialog" aria-label="Guided demo" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
          className="no-print tour-card">
          <div className="tour-body">
            <div className="tour-meta">
              <div className="flex items-center justify-between gap-3">
                <span className="label" style={{ color: '#C6FF3D', whiteSpace: 'nowrap' }}>Guided demo · {step + 1} of {STEPS.length}</span>
                <button className="tour-x" onClick={() => setStep(null)} aria-label="Exit guided demo" style={{ all: 'unset', cursor: 'pointer', color: '#8A8F9E', padding: 4 }}>✕</button>
              </div>
              <div className="flex gap-1" style={{ marginTop: 6 }} aria-hidden="true">
                {STEPS.map((_, i) => <span key={i} style={{ flex: 1, height: 3, background: i <= step ? '#C6FF3D' : '#262A36' }} />)}
              </div>
            </div>
            <div className="tour-text">
              <div className="f-display" style={{ fontSize: 24, lineHeight: 1 }}>{STEPS[step].title}</div>
              <p style={{ fontSize: 15.5, lineHeight: 1.3, margin: '4px 0 0', color: '#ECE8DF' }}>{STEPS[step].text}</p>
            </div>
            <div className="tour-actions flex gap-2">
              <button className="btn btn-ghost" disabled={step === 0} onClick={() => setStep(step - 1)} style={{ padding: '9px 14px', fontSize: 15 }}>← Back</button>
              <button className="btn btn-primary" onClick={() => (last ? setStep(null) : setStep(step + 1))} style={{ padding: '9px 16px', fontSize: 15, flex: 1, justifyContent: 'center' }}>{last ? 'Finish' : 'Next →'}</button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
