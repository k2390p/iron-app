import { useEffect, useRef, useState } from 'react'
import { useStore, useActiveSession } from '../store'
import { FINISHER as F } from '../data/program'
import { beep, tick, unlockAudio, useWakeLock } from '../logic/device'
import { fmtClock } from '../logic/dates'
import { say, voiceMode } from '../logic/voice'
import {
  cardioClock, cardioMinutes, cardioPlan, hardDone, phaseSpeech, settingFor, settingText,
} from '../logic/cardio'
import { RestRing } from './RestBar'

const KIND = {
  warm: { label: 'Warm-up', tint: '#a6ff00' },
  hard: { label: 'Hard', tint: '#ff375f' },
  easy: { label: 'Easy', tint: '#5ac8fa' },
  cool: { label: 'Cool-down', tint: '#5ac8fa' },
}

const FEELS = [
  { id: 'easy', label: 'Could talk in sentences', next: 'Next time: 1% more incline.' },
  { id: 'right', label: 'Only a few words', next: 'Next time: same settings. That was the right effort.' },
  { id: 'hard', label: 'Had to slow down', next: 'Next time: 1% less incline.' },
]

const running = (c) => !!c?.startedAt && !c.endedAt

function useTicker(on) {
  const [, setNow] = useState(0)
  useEffect(() => {
    if (!on) return
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [on])
}

function Timeline({ clock }) {
  return (
    <div className="cardio-line">
      {clock.phases.map((p, i) => {
        const fill = i < clock.i ? 1 : i === clock.i ? 1 - clock.remaining / p.sec : 0
        return (
          <span key={i} className={'cardio-seg ph-' + p.kind} style={{ flexGrow: p.sec }}>
            <i style={{ width: `${fill * 100}%` }} />
          </span>
        )
      })}
    </div>
  )
}

function Stepper({ label, value, step, min, max, unit, onChange }) {
  return (
    <div className="cardio-step">
      <div className="muted small">{label}</div>
      <div className="mini-step">
        <button onClick={() => onChange(Math.max(min, +(value - step).toFixed(1)))}>−</button>
        <span className="tnum">
          {value}
          <span className="unit">{unit}</span>
        </span>
        <button onClick={() => onChange(Math.min(max, +(value + step).toFixed(1)))}>+</button>
      </div>
    </div>
  )
}

export function CardioCard({ session }) {
  const sessions = useStore((s) => s.sessions)
  const setCardio = useStore((s) => s.setCardio)
  const updateCardio = useStore((s) => s.updateCardio)
  const c = session.cardio
  const live = running(c)
  useTicker(live && !c.pausedAt)
  const plan = cardioPlan(sessions, session)

  if (c?.skipped)
    return (
      <div className="card cardio quiet">
        <div className="cardio-head">
          <span className="eyebrow">Finisher · {F.name}</span>
          <button className="link" onClick={() => setCardio(null)}>
            Undo skip
          </button>
        </div>
        <div className="muted small">Skipped today.</div>
      </div>
    )

  if (!c) {
    const hard = { speed: plan.speed, incline: plan.incline }
    return (
      <div className="card cardio" data-cardio>
        <div className="eyebrow pink">Finisher · VO2 max</div>
        <div className="cardio-title">
          {F.name} <span className="muted">· {cardioMinutes(plan.rounds)} min</span>
        </div>
        <div className="muted small">
          3 min warm-up, then {plan.rounds} rounds of 4 min hard and 3 min easy. The last easy block is your cool-down.
        </div>
        <div className="cardio-sets">
          <div className="cardio-set ph-hard">
            <span>Hard</span>
            <b className="tnum">{settingText(hard)}</b>
          </div>
          <div className="cardio-set ph-easy">
            <span>Easy</span>
            <b className="tnum">{settingText(F.easySet)}</b>
          </div>
        </div>
        <div className="cardio-note">
          Hard means about {F.hr} bpm on your Watch by the end of each round, and only a few words if you tried to talk.
        </div>
        {(plan.adj || plan.why) && <div className="nudge">{[plan.adj, plan.why].filter(Boolean).join(' ')}</div>}
        {plan.last && (
          <div className="muted small tnum">
            Last time: {plan.last.roundsDone} rounds at {settingText(plan.last)}
          </div>
        )}
        <div className="muted small">Start an Indoor Walk on your Watch, then tap Start.</div>
        <button
          className="btn-primary big"
          onClick={() => {
            unlockAudio()
            setCardio({ startedAt: Date.now(), pausedMs: 0, rounds: plan.rounds, speed: plan.speed, incline: plan.incline })
          }}
        >
          Start 4×4
        </button>
        <button className="link center" onClick={() => setCardio({ skipped: true })}>
          Skip today
        </button>
      </div>
    )
  }

  if (live) {
    const clock = cardioClock(c)
    const p = clock.phase || clock.phases[clock.phases.length - 1]
    const k = KIND[p.kind]
    const s = settingFor(c, p.kind)
    const nextP = clock.phases[clock.i + 1]
    return (
      <div className={'card cardio live ph-' + p.kind} data-cardio>
        <div className="cardio-head">
          <span className="eyebrow">{F.name}</span>
          <span className="muted small tnum">
            {fmtClock(clock.elapsed)} / {fmtClock(clock.total)}
          </span>
        </div>
        <div className="rest-top">
          <RestRing remaining={clock.remaining} total={p.sec} label={k.label} tint={c.pausedAt ? '#8e8e93' : k.tint} />
          <div className="rest-next">
            <div className="rest-eyebrow" style={{ color: k.tint }}>
              {p.round ? `Round ${p.round} of ${c.rounds}` : 'Get going'}
            </div>
            <div className="rest-target tnum">{settingText(s)}</div>
            <div className="rest-stop">
              {p.kind === 'hard'
                ? `${F.hr} bpm by the end. A few words only.`
                : p.kind === 'cool'
                  ? 'Walk it off. Breathe through the nose.'
                  : p.kind === 'warm'
                    ? 'Easy walk to get the heart rate up.'
                    : 'Recover. Heart rate drops, legs keep moving.'}
            </div>
            {nextP && (
              <div className="rest-last tnum">
                Next: {KIND[nextP.kind].label} · {settingText(settingFor(c, nextP.kind))}
              </div>
            )}
          </div>
        </div>
        <Timeline clock={clock} />
        {p.kind === 'hard' && p.round === 1 && !c.pausedAt && (
          <div className="muted small">Under 155 bpm by minute 3? Add 1–2% incline now and log it at the end.</div>
        )}
        <div className="rest-actions">
          <button
            className="pill"
            onClick={() => {
              const n = hardDone(clock)
              if (!confirm(n ? 'End the 4×4 now? Finished hard rounds are saved.' : 'Stop the 4×4? Nothing is saved yet.')) return
              if (n) updateCardio({ endedAt: Date.now(), roundsDone: n, pausedAt: null })
              else setCardio(null)
            }}
          >
            End
          </button>
          {p.kind === 'warm' ? (
            <button className="pill" onClick={() => updateCardio({ startedAt: c.startedAt - clock.remaining * 1000 })}>
              Skip warm-up
            </button>
          ) : (
            <span />
          )}
          <button
            className="pill strong"
            onClick={() =>
              c.pausedAt
                ? updateCardio({ pausedAt: null, pausedMs: (c.pausedMs || 0) + Date.now() - c.pausedAt })
                : updateCardio({ pausedAt: Date.now() })
            }
          >
            {c.pausedAt ? 'Resume' : 'Pause'}
          </button>
        </div>
      </div>
    )
  }

  const feel = FEELS.find((f) => f.id === c.feel)
  return (
    <div className="card cardio done" data-cardio>
      <div className="eyebrow green">Finisher done</div>
      <div className="cardio-title tnum">
        {F.name} <span className="muted">· {c.roundsDone} of {c.rounds} rounds</span>
      </div>
      <div className="muted small">What did you use for the hard blocks?</div>
      <div className="cardio-steps">
        <Stepper label="Incline" value={c.incline} step={1} min={0} max={20} unit="%" onChange={(v) => updateCardio({ incline: v })} />
        <Stepper label="Speed" value={c.speed} step={0.5} min={3} max={14} unit="km/h" onChange={(v) => updateCardio({ speed: v })} />
      </div>
      <div className="muted small">How did the last hard round feel?</div>
      <div className="cardio-feels">
        {FEELS.map((f) => (
          <button key={f.id} className={'pill' + (c.feel === f.id ? ' on' : '')} onClick={() => updateCardio({ feel: f.id })}>
            {f.label}
          </button>
        ))}
      </div>
      {feel && <div className="cardio-note">{feel.next}</div>}
    </div>
  )
}

const cardVisible = () => {
  const el = document.querySelector('[data-cardio]')
  if (!el) return false
  const r = el.getBoundingClientRect()
  return r.bottom > 80 && r.top < window.innerHeight - 100
}

// Always mounted: keeps the screen awake, plays the block cues and shows a
// top pill whenever the card is out of view.
export default function CardioBar({ onOpen, onTrain }) {
  const session = useActiveSession()
  const updateCardio = useStore((s) => s.updateCardio)
  const beeps = useStore((s) => s.settings.beeps !== false)
  const c = session?.cardio
  const live = running(c)
  const paused = live && !!c.pausedAt
  useTicker(live && !paused)
  useWakeLock(live)
  const fired = useRef(new Set())
  const clock = live ? cardioClock(c) : null

  useEffect(() => {
    if (!clock || paused) return
    const once = (k) => {
      const key = c.startedAt + ':' + k
      if (fired.current.has(key)) return false
      fired.current.add(key)
      return true
    }
    if (clock.over) {
      if (once('over') && clock.elapsed - clock.total < 10) {
        if (beeps) beep(3, 880)
        say(`4 by 4 done. ${c.rounds} rounds. Log how it felt.`)
      }
      updateCardio({ endedAt: Date.now(), roundsDone: c.rounds })
      return
    }
    const { i, phase, remaining } = clock
    const into = phase.sec - remaining
    if (into < 3 && once('p' + i)) {
      if (i > 0 && beeps) beep(2, 880)
      say(phaseSpeech(c, phase, voiceMode() === 'full'))
    }
    const sec = Math.ceil(remaining)
    if (sec >= 1 && sec <= 3 && beeps && once(`t${i}:${sec}`)) tick()
    if (phase.kind === 'hard' && voiceMode() === 'full') {
      if (remaining <= 120 && remaining > 117 && once(`h2:${i}`)) say('2 minutes left.')
      if (remaining <= 60 && remaining > 57 && once(`h1:${i}`)) say('1 minute. Hold the pace.')
    }
  })

  if (!clock || clock.over || (onTrain && cardVisible())) return null
  const p = clock.phase
  const k = KIND[p.kind]
  return (
    <button className={'rest-pill cardio-pill ph-' + p.kind} onClick={onOpen} style={{ '--tint': k.tint }}>
      <span className="rest-pill-ring" style={{ '--p': clock.remaining / p.sec }} />
      <span className="rest-pill-time tnum">{paused ? 'II' : fmtClock(clock.remaining)}</span>
      <span className="rest-pill-label">
        {k.label}
        {p.round ? ` · round ${p.round}/${c.rounds}` : ''} · {settingText(settingFor(c, p.kind))}
      </span>
    </button>
  )
}