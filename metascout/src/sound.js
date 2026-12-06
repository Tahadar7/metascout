// Tiny synthesized UI sounds (no audio files). OFF by default; toggled from the top bar.
let ctx = null
let enabled = false
export const setSound = (v) => { enabled = v }
export const soundOn = () => enabled

function tone(freq, dur = 0.08, type = 'square', vol = 0.035, slideTo = null, delay = 0) {
  if (!enabled) return
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)()
    const t0 = ctx.currentTime + delay
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(freq, t0)
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur)
    g.gain.setValueAtTime(vol, t0)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
    o.connect(g).connect(ctx.destination)
    o.start(t0)
    o.stop(t0 + dur + 0.02)
  } catch { /* audio blocked: ignore */ }
}

export const sfx = {
  tick: () => tone(1200, 0.03, 'square', 0.02),
  pick: () => tone(420, 0.12, 'triangle', 0.06, 760),
  remove: () => tone(520, 0.1, 'triangle', 0.05, 280),
  score: () => tone(980, 0.04, 'square', 0.02),
  chime: () => { tone(660, 0.14, 'triangle', 0.06); tone(990, 0.22, 'triangle', 0.06, null, 0.12) },
  warn: () => tone(180, 0.18, 'sawtooth', 0.04),
}
