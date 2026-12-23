import { useState } from 'react'
import { useStore, useActiveSession } from '../store'
import { dayById } from '../data/program'
import { todayStr, fmtDate, suggestedDayId, phaseFor, CHECKPOINTS, daysBetween, addDays } from '../logic/dates'
import { Ring, Stepper } from '../components/ui'
import { SyncPill } from '../components/Sync'

export function DayPicker({ onPick, onClose }) {
  return (
    <div className="day-pick">
      {['d1', 'd2', 'd3', 'd4', 'd5', 'd6'].map((id) => {
        const d = dayById(id)
        return (
          <button key={id} className="list-btn" onClick={() => onPick(id)}>
            <b>Day {d.num}</b> · {d.title} <span className="muted">({d.weekday})</span>
          </button>
        )
      })}
      <button className="link center" onClick={onClose}>
        Cancel
      </button>
    </div>
  )
}

export function avgWeight(weights, endDate, days = 7) {
  const from = addDays(endDate, -(days - 1))
  const w = weights.filter((x) => x.date >= from && x.date <= endDate)
  return w.length ? w.reduce((a, x) => a + x.kg, 0) / w.length : null
}

export default function Today({ onStart, go }) {
  const today = todayStr()
  const sessions = useStore((s) => s.sessions)
  const weights = useStore((s) => s.weights)
  const food = useStore((s) => s.food[today] || [])
  const settings = useStore((s) => s.settings)
  const logWeight = useStore((s) => s.logWeight)
  const active = useActiveSession()
  const [picking, setPicking] = useState(false)

  const phase = phaseFor(today)
  const suggested = suggestedDayId(today)
  const doneToday = sessions.filter((s) => s.date === today && s.endedAt)
  const day = suggested && dayById(suggested)
  const doneSuggested = doneToday.find((s) => s.dayId === suggested)

  const protein = food.reduce((a, f) => a + f.protein, 0)
  const kcal = food.reduce((a, f) => a + f.kcal, 0)

  const todayWeight = weights.find((w) => w.date === today)
  const lastWeight = weights[weights.length - 1]
  const [kg, setKg] = useState(todayWeight?.kg ?? lastWeight?.kg ?? 91)
  const avg7 = avgWeight(weights, today)
  const avgPrev = avgWeight(weights, addDays(today, -7))

  return (
    <div className="screen">
      <header className="large-header">
        <div className="eyebrow">{fmtDate(today, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
        <h1>Today</h1>
        <div className="header-pills">
          <div className="phase-pill">{phase.label}</div>
          <SyncPill />
        </div>
      </header>

      {active ? (
        <div className="card hero train-hero">
          <div className="eyebrow green">Workout in progress</div>
          <div className="hero-title">{dayById(active.dayId).title}</div>
          <div className="muted">{active.sets.length} sets logged</div>
          <button className="btn-primary big" onClick={() => go('train')}>
            Continue
          </button>
        </div>
      ) : day && !doneSuggested ? (
        <div className="card hero train-hero">
          <div className="eyebrow green">
            Day {day.num} · {day.minutes} min · 4 pm
          </div>
          <div className="hero-title">{day.title}</div>
          <div className="ex-list-mini">
            {day.exercises.map((e) => (
              <span key={e.id}>{e.name}</span>
            ))}
          </div>
          <button className="btn-primary big" onClick={() => onStart(day.id)}>
            Start workout
          </button>
          <button className="link center" onClick={() => setPicking(true)}>
            Do a different day
          </button>
        </div>
      ) : (
        <div className="card hero">
          <div className="eyebrow green">{doneSuggested ? 'Done today ✓' : 'Rest day'}</div>
          <div className="hero-title">{doneSuggested ? 'Great session. Recover and eat.' : 'Walk 10k steps, eat your protein.'}</div>
          <button className="btn-secondary" onClick={() => setPicking(true)}>
            Train anyway
          </button>
        </div>
      )}
      {picking && (
        <div className="card">
          <DayPicker
            onPick={(id) => {
              setPicking(false)
              onStart(id)
            }}
            onClose={() => setPicking(false)}
          />
        </div>
      )}

      <button className="card rings-card" onClick={() => go('food')}>
        <Ring value={protein} max={settings.proteinTarget} color="#5ac8fa" size={118} stroke={14}>
          <div className="ring-num tnum">{Math.round(protein)}</div>
          <div className="ring-unit">/ {settings.proteinTarget} g</div>
        </Ring>
        <div className="rings-text">
          <div>
            <div className="label cyan">Protein</div>
            <div className="val tnum">{Math.max(0, Math.round(settings.proteinTarget - protein))} g to go</div>
          </div>
          <div>
            <div className="label pink">Calories</div>
            <div className="val tnum">
              {kcal.toLocaleString()} / {settings.kcalTarget.toLocaleString()}
            </div>
          </div>
          <div className="muted small">Tap to log food</div>
        </div>
        <Ring value={kcal} max={settings.kcalTarget} color="#ff375f" size={84} stroke={11}>
          <div className="ring-num small tnum">{Math.round((kcal / settings.kcalTarget) * 100)}%</div>
        </Ring>
      </button>

      <div className="card">
        <div className="card-title-row">
          <div className="label">Morning weight</div>
          {avg7 && (
            <div className="muted small tnum">
              7-day avg {avg7.toFixed(1)} kg
              {avgPrev ? ` (${avg7 - avgPrev >= 0 ? '+' : ''}${(avg7 - avgPrev).toFixed(1)})` : ''}
            </div>
          )}
        </div>
        <div className="weight-row">
          <Stepper
            value={kg}
            unit="kg"
            decimals
            onDec={() => setKg((v) => +(v - 0.1).toFixed(1))}
            onInc={() => setKg((v) => +(v + 0.1).toFixed(1))}
            onSet={(n) => setKg(+n.toFixed(1))}
          />
          <button className={'btn-primary' + (todayWeight?.kg === kg ? ' saved' : '')} onClick={() => logWeight(kg)}>
            {todayWeight?.kg === kg ? 'Saved' : todayWeight ? 'Update' : 'Save'}
          </button>
        </div>
        <div className="muted small">After the bathroom, before food. Trend matters, not one day.</div>
      </div>

      <div className="card checkpoints">
        {CHECKPOINTS.map((c) => {
          const d = daysBetween(today, c.date)
          return (
            <div key={c.date} className="checkpoint">
              <div className="cp-days tnum">{d > 0 ? d : '✓'}</div>
              <div>
                <div className="cp-label">
                  {c.label} · {fmtDate(c.date, { day: 'numeric', month: 'short' })}
                </div>
                <div className="muted small">{d > 0 ? `${d} days · ${c.target}` : c.target}</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
