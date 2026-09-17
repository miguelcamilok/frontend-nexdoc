import { ref } from 'vue'

/*
 * Interface sounds, synthesized with Web Audio — no audio files to load.
 * Reserved for meaningful moments (finish, error, warning, notice) so they
 * keep their meaning. Each one fires on the same frame as its visual.
 */

const KEY = 'nexdoc-sound'

function readEnabled() {
  try {
    return localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
}

const enabled = ref(readEnabled())
let ctx = null
let master = null

function audio() {
  if (!ctx) {
    const Ctor = window.AudioContext || window.webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
    master = ctx.createGain()
    master.gain.value = 0.9
    const comp = ctx.createDynamicsCompressor()
    master.connect(comp).connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function tone(c, { freq, to, start = 0, dur = 0.2, type = 'sine', gain = 0.08 }) {
  const t = c.currentTime + start
  const osc = c.createOscillator()
  const env = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur * 0.8)
  env.gain.setValueAtTime(0.0001, t)
  env.gain.exponentialRampToValueAtTime(gain, t + 0.01)
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  osc.connect(env).connect(master)
  osc.start(t)
  osc.stop(t + dur + 0.05)
}

const SOUNDS = {
  // Rising major sixth, soft and bright
  success(c) {
    tone(c, { freq: 783.99, dur: 0.18, gain: 0.07 })
    tone(c, { freq: 1318.51, start: 0.085, dur: 0.42, gain: 0.07 })
    tone(c, { freq: 2637.02, start: 0.085, dur: 0.3, gain: 0.012 })
  },
  // Two low descending taps
  error(c) {
    tone(c, { freq: 311.13, dur: 0.14, type: 'triangle', gain: 0.13 })
    tone(c, { freq: 233.08, start: 0.13, dur: 0.3, type: 'triangle', gain: 0.13 })
  },
  // Double knock at the same pitch
  warning(c) {
    tone(c, { freq: 659.25, dur: 0.1, type: 'triangle', gain: 0.08 })
    tone(c, { freq: 659.25, start: 0.13, dur: 0.16, type: 'triangle', gain: 0.08 })
  },
  // Single glassy note
  info(c) {
    tone(c, { freq: 1046.5, dur: 0.3, gain: 0.05 })
    tone(c, { freq: 2093, dur: 0.18, gain: 0.01 })
  },
  // Quick upward blip for sheets and popovers
  pop(c) {
    tone(c, { freq: 520, to: 860, dur: 0.08, gain: 0.035 })
  },
  // Almost-inaudible tick for toggles
  tick(c) {
    tone(c, { freq: 1600, dur: 0.035, gain: 0.02 })
  },
}

export function playSound(name) {
  if (!enabled.value) return
  try {
    const c = audio()
    if (c && SOUNDS[name]) SOUNDS[name](c)
  } catch {
    /* audio is decoration: never let it break the UI */
  }
}

function setEnabled(value) {
  enabled.value = !!value
  try { localStorage.setItem(KEY, value ? 'on' : 'off') } catch { /* private mode */ }
  if (value) playSound('tick')
}

export function useSound() {
  return { enabled, setEnabled, play: playSound }
}
