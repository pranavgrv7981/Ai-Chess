/**
 * sounds.js
 *
 * Generates all chess sounds procedurally using the Web Audio API.
 * No external audio files needed — works offline.
 *
 * Sound types: 'move' | 'capture' | 'check' | 'end'
 */

let ctx = null

function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  return ctx
}

function tone({ frequency, type = 'sine', duration = 0.08, gain = 0.18, decay = 0.07 }) {
  try {
    const ac  = getCtx()
    const osc = ac.createOscillator()
    const env = ac.createGain()
    osc.connect(env)
    env.connect(ac.destination)
    osc.type      = type
    osc.frequency.setValueAtTime(frequency, ac.currentTime)
    env.gain.setValueAtTime(gain, ac.currentTime)
    env.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration)
    osc.start(ac.currentTime)
    osc.stop(ac.currentTime + duration + decay)
  } catch { /* AudioContext blocked — silently skip */ }
}

function chord(notes, gap = 0.05) {
  notes.forEach((freq, i) => {
    setTimeout(() => tone({ frequency: freq, duration: 0.12, gain: 0.14 }), i * gap * 1000)
  })
}

export function playSound(type) {
  switch (type) {
    case 'move':
      tone({ frequency: 440, type: 'triangle', duration: 0.07, gain: 0.15 })
      break

    case 'capture':
      tone({ frequency: 280, type: 'sawtooth', duration: 0.12, gain: 0.2 })
      setTimeout(() => tone({ frequency: 200, type: 'sawtooth', duration: 0.08, gain: 0.12 }), 60)
      break

    case 'check':
      tone({ frequency: 520, type: 'square', duration: 0.07, gain: 0.18 })
      setTimeout(() => tone({ frequency: 620, type: 'square', duration: 0.1, gain: 0.15 }), 80)
      break

    case 'end':
      chord([523, 659, 784, 1047], 0.08)
      break

    default:
      break
  }
}
