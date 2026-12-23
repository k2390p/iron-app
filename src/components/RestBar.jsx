import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { beep, tick } from '../logic/device'
import { fmtClock } from '../logic/dates'
import { say, voiceOn, voiceMode } from '../logic/voice'

const restWords = (sec) => {
  const m = Math.floor(sec / 60)
  const s = Math.round(sec % 60)
  if (sec < 120 && s) return `${Math.round(sec)} seconds`
  if (!s) return `${m} minute${m > 1 ? 's' : ''}`
  if (s === 30) return `${m} and a half minutes`
  return `${Math.round(sec / 60)} minutes`
}

// Key mode: one short line at 10 s. Full mode adds the rest length, a
// mid-rest form tip and "Go".
function useRestSpeech(rest, remaining) {
  const said = useRef(new Set())
  useEffect(() => {
    if (!rest?.speech || !voiceOn()) return
    const full = voiceMode() === 'full'
    const once = (k) => !said.current.has(rest.id + k) && said.current.add(rest.id + k)
    const cueAt = Math.min(45, Math.round(rest.total / 2))
    if (full && rest.total >= 30 && remaining > cueAt && once(':start')) say(`Rest ${restWords(rest.total)}.`)
    else if (full && rest.speech.cue && remaining <= cueAt && remaining > 14 && once(':cue')) say(`Form tip. ${rest.speech.cue}.`)
    else if (remaining <= 10 && remaining > 4 && once(':next')) say(full ? `10 seconds. ${rest.speech.next}` : rest.speech.short)
    else if (full && remaining <= 0 && remaining > -3 && once(':go')) say('Go.')
  }, [rest, remaining])
}

export function useRestClock() {
  const rest = useStore((s) => s.rest)
  const [, setNow] = useState(0)
  useEffect(() => {
    if (!rest) return
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [rest])
  const remaining = rest ? (rest.endsAt - Date.now()) / 1000 : 0
  return { rest, remaining, done: !!rest && remaining <= 0 }
}

export function RestRing({ remaining, total, size = 128, stroke = 10, label = 'Rest', tint }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const left = Math.max(0, Math.min(1, remaining / total))
  const color = tint || (remaining <= 10 ? '#ff9f0a' : '#a6ff00')
  return (
    <div className="rest-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#ffffff" strokeOpacity="0.1" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - left)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset .25s linear, stroke .3s' }}
        />
      </svg>
      <div className="rest-ring-center">
        <div className="rest-ring-label">{label}</div>
        <div className="rest-ring-time tnum">{fmtClock(Math.max(0, remaining))}</div>
      </div>
    </div>
  )
}

// Shown inside the exercise card that the next set belongs to.
export function RestPanel({ next, cue, onForm }) {
  const { rest, remaining } = useRestClock()
  const extendRest = useStore((s) => s.extendRest)
  const clearRest = useStore((s) => s.clearRest)
  if (!rest) return null
  return (
    <div className="rest-panel">
      <div className="rest-top">
        <RestRing remaining={remaining} total={rest.total} />
        <div className="rest-next">
          <div className="rest-eyebrow">Up next · {next.setLabel}</div>
          <div className="rest-target tnum">{next.target}</div>
          {next.stop && <div className="rest-stop">{next.stop}</div>}
          {next.last && <div className="rest-last tnum">{next.last}</div>}
        </div>
      </div>
      {rest.bonus > 0 && <div className="rest-bonus">+{rest.bonus} s added: that set went to 0 reps left.</div>}
      {cue && (
        <button className="rest-cue" onClick={onForm}>
          <span className="cue-k">Cue</span> {cue}
          <span className="cue-more">Form ›</span>
        </button>
      )}
      <div className="rest-actions">
        <button className="pill" onClick={() => extendRest(-15)}>
          −15 s
        </button>
        <button className="pill" onClick={() => extendRest(15)}>
          +15 s
        </button>
        <button className="pill strong" onClick={clearRest}>
          Skip rest
        </button>
      </div>
    </div>
  )
}

const targetVisible = () => {
  const el = document.querySelector('[data-rest-target]')
  if (!el) return false
  const r = el.getBoundingClientRect()
  return r.bottom > 80 && r.top < window.innerHeight - 100
}

// Always mounted: plays the countdown and shows a compact pill at the top
// whenever the in-card panel is out of view.
export default function RestBar({ onOpen, onTrain }) {
  const { rest, remaining, done } = useRestClock()
  const clearRest = useStore((s) => s.clearRest)
  const beeps = useStore((s) => s.settings.beeps !== false)
  const fired = useRef(null)
  useRestSpeech(rest, remaining)

  useEffect(() => {
    if (!rest) return
    const sec = Math.ceil(remaining)
    if (sec >= 1 && sec <= 3 && fired.current !== `${rest.endsAt}:${sec}`) {
      fired.current = `${rest.endsAt}:${sec}`
      if (beeps) tick()
    }
    if (remaining <= 0 && fired.current !== `${rest.endsAt}:go`) {
      fired.current = `${rest.endsAt}:go`
      if (beeps && remaining > -3) beep(2, 880)
    }
    if (remaining < -20) clearRest()
  }, [rest, remaining, clearRest, beeps])

  if (!rest || (onTrain && targetVisible())) return null
  const left = Math.max(0, Math.min(1, remaining / rest.total))

  return (
    <button className={'rest-pill' + (done ? ' done' : '')} onClick={onOpen}>
      <span className="rest-pill-ring" style={{ '--p': left }} />
      <span className="rest-pill-time tnum">{done ? 'GO' : fmtClock(remaining)}</span>
      <span className="rest-pill-label">{rest.label}</span>
    </button>
  )
}
