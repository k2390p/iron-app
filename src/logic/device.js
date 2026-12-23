import { useEffect } from 'react'
import { unlockVoice } from './voice'

let ctx = null

export function unlockAudio() {
  unlockVoice()
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (AC) ctx = new AC()
    }
    if (ctx && ctx.state === 'suspended') ctx.resume()
  } catch {
    /* audio unavailable */
  }
}

export function beep(times = 3, freq = 880) {
  if (!ctx) return
  const t0 = ctx.currentTime + 0.02
  for (let i = 0; i < times; i++) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.value = i === times - 1 ? freq * 1.5 : freq
    osc.connect(gain)
    gain.connect(ctx.destination)
    const t = t0 + i * 0.28
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.5, t + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2)
    osc.start(t)
    osc.stop(t + 0.22)
  }
  navigator.vibrate?.([200, 100, 200])
}

export function tick(freq = 660) {
  if (!ctx) return
  const t = ctx.currentTime + 0.01
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.frequency.value = freq
  osc.connect(gain)
  gain.connect(ctx.destination)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(0.35, t + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09)
  osc.start(t)
  osc.stop(t + 0.1)
}

export function useWakeLock(active) {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return
    let lock = null
    let cancelled = false
    const request = async () => {
      try {
        lock = await navigator.wakeLock.request('screen')
        if (cancelled) lock.release()
      } catch {
        /* denied or unsupported */
      }
    }
    const onVisible = () => document.visibilityState === 'visible' && request()
    request()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVisible)
      lock?.release?.()
    }
  }, [active])
}
