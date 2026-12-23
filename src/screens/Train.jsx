import { useState } from 'react'
import { useStore } from '../store'
import { DAYS, FINISHER } from '../data/program'
import { todayStr, fmtClock, fmtDate } from '../logic/dates'
import { todayPlan } from '../logic/schedule'
import { exName } from '../logic/progression'

export default function Train({ onStart }) {
  const today = todayStr()
  const sessions = useStore((s) => s.sessions)
  const plan = todayPlan(today, sessions)
  const suggested = plan.dayId || plan.catchUp
  const swaps = useStore((s) => s.swaps)
  const [open, setOpen] = useState(suggested || 'd1')

  const lastDone = (dayId) =>
    sessions
      .filter((s) => s.dayId === dayId && s.endedAt)
      .sort((a, b) => b.startedAt - a.startedAt)[0]

  return (
    <div className="screen">
      <header className="large-header">
        <h1>Train</h1>
        <div className="muted">6-day hypertrophy cut · Cult Neo Hennur</div>
      </header>
      {DAYS.map((d) => {
        const last = lastDone(d.id)
        const isOpen = open === d.id
        return (
          <div key={d.id} className={'card day-card' + (d.id === suggested ? ' suggested' : '')}>
            <button className="day-head" onClick={() => setOpen(isOpen ? null : d.id)}>
              <div className="day-num">{d.num}</div>
              <div className="ex-title">
                <div className="ex-name">{d.title}</div>
                <div className="ex-sub">
                  {d.weekday} · {d.minutes} min
                  {d.finisher ? ' + 4×4 treadmill' : ''}
                  {last ? ` · last ${fmtDate(last.date, { day: 'numeric', month: 'short' })}` : ''}
                </div>
              </div>
              {d.id === suggested && <span className="today-badge">Today</span>}
            </button>
            {isOpen && (
              <div className="day-body">
                {d.exercises.map((e) => (
                  <div key={e.id} className="plan-row">
                    <div>
                      <div className="plan-name">
                        {e.tag ? `${e.tag} · ` : ''}
                        {exName(e, swaps)}
                      </div>
                      <div className="muted small">
                        {e.setup ? `${e.setup} · ` : ''}rest {e.rest ? fmtClock(e.rest) : '→ partner'} · RIR {e.rir}
                      </div>
                    </div>
                    <div className="plan-sets tnum">
                      {e.sets}×{e.repMin}–{e.repMax}
                    </div>
                  </div>
                ))}
                {d.finisher && (
                  <div className="plan-row">
                    <div>
                      <div className="plan-name">Finisher · {FINISHER.name}</div>
                      <div className="muted small">
                        3 min warm-up, then 4 min hard / 3 min easy · {FINISHER.hr} bpm on the hard blocks
                      </div>
                    </div>
                    <div className="plan-sets tnum">4×4</div>
                  </div>
                )}
                <button className="btn-primary big" onClick={() => onStart(d.id)}>
                  Start Day {d.num}
                </button>
              </div>
            )}
          </div>
        )
      })}
      <div className="card rules">
        <div className="label">Rules that matter</div>
        <ul>
          <li>Hit the top of the rep range on every set → the app adds weight next time.</li>
          <li>"Reps left" (RIR): how many more clean reps you could have done.</li>
          <li>Machine taken → Swap inside the exercise. Weights are tracked per swap.</li>
          <li>Cold above the neck → train light. Fever or chest → rest.</li>
          <li>Back after 4–10 days off → 90% weights, one set fewer for a week.</li>
        </ul>
      </div>
    </div>
  )
}
