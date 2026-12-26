import { useEffect, useState } from 'react'
import { useStore, useActiveSession } from '../store'
import { dayById } from '../data/program'
import { todayStr, fmtDate, phaseFor, CHECKPOINTS, daysBetween, addDays } from '../logic/dates'
import { todayPlan, returnFactor } from '../logic/schedule'
import { streaks, isSunday } from '../logic/stats'
import { parseHealth } from '../logic/health'
import { checkinDue, weeklyReview } from '../logic/checkin'
import { fmtLen } from '../logic/body'
import { Ring, Stepper, Sheet } from '../components/ui'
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

function StreakStrip({ today, go }) {
  const state = useStore()
  const st = streaks(state, today)
  return (
    <button className="streak-strip" onClick={() => go('progress')}>
      <div>
        <div className="streak-num tnum">{st.weeks}</div>
        <div className="streak-label">week streak</div>
      </div>
      <div>
        <div className="streak-num tnum">
          {st.current.workouts}
          <span className="unit">/{st.current.need}</span>
        </div>
        <div className="streak-label">workouts this week</div>
      </div>
      <div>
        <div className="streak-num tnum cyan">{st.protein}</div>
        <div className="streak-label">protein days</div>
      </div>
    </button>
  )
}

function SleepCard({ today }) {
  const saved = useStore((s) => s.sleep[today])
  const logSleep = useStore((s) => s.logSleep)
  const [hours, setHours] = useState(saved?.hours ?? 7.5)
  const [quality, setQuality] = useState(saved?.quality ?? null)
  const isSaved = saved?.hours === hours && (saved?.quality ?? null) === quality
  return (
    <div className="card">
      <div className="card-title-row">
        <div className="label">Last night's sleep</div>
        <div className="muted small">goal 7.5 h+</div>
      </div>
      <div className="weight-row">
        <Stepper
          value={hours}
          unit="h"
          decimals
          onDec={() => setHours((v) => Math.max(0, +(v - 0.25).toFixed(2)))}
          onInc={() => setHours((v) => Math.min(14, +(v + 0.25).toFixed(2)))}
          onSet={(n) => setHours(Math.round(n * 4) / 4)}
        />
        <button className={'btn-primary' + (isSaved ? ' saved' : '')} onClick={() => logSleep(today, { hours, quality })}>
          {isSaved ? 'Saved' : 'Save'}
        </button>
      </div>
      <div className="seg wide">
        {['Poor', 'OK', 'Good'].map((q) => (
          <button key={q} className={quality === q ? 'on' : ''} onClick={() => setQuality(quality === q ? null : q)}>
            {q}
          </button>
        ))}
      </div>
      <div className="muted small mt8">From the Watch: Health → Sleep. Under 6 h = train lighter today.</div>
    </div>
  )
}

function WaterCard({ today }) {
  const ml = useStore((s) => s.water[today] || 0)
  const target = useStore((s) => s.settings.waterTarget ?? 3500)
  const addWater = useStore((s) => s.addWater)
  const pct = Math.min(1, ml / target)
  return (
    <div className="card">
      <div className="card-title-row">
        <div className="label teal">Water</div>
        <div className="tnum">
          <b>{(ml / 1000).toFixed(2).replace(/0$/, '')}</b>
          <span className="muted"> / {(target / 1000).toFixed(1)} L</span>
        </div>
      </div>
      <div className="water-bar">
        <div className="water-fill" style={{ width: `${pct * 100}%` }} />
      </div>
      <div className="water-btns">
        <button className="pill" onClick={() => addWater(today, -250)} disabled={ml === 0}>
          −250
        </button>
        <button className="pill" onClick={() => addWater(today, 250)}>
          + Glass 250
        </button>
        <button className="pill" onClick={() => addWater(today, 500)}>
          + 500
        </button>
        <button className="pill" onClick={() => addWater(today, 1000)}>
          + 1 L
        </button>
      </div>
      <div className="muted small mt8">All fluids count (whey, shakes, tea). Pale-yellow urine by afternoon = on track.</div>
    </div>
  )
}

function HealthSetup({ onClose }) {
  return (
    <Sheet title="Import from Apple Health" onClose={onClose}>
      <p className="muted small">
        A web app can't read Health directly, so a one-time Shortcut copies today's numbers and IRON pastes them. About 3 minutes
        to set up.
      </p>
      <ol className="form-steps">
        <li>
          Open <b>Shortcuts</b> → <b>+</b>. Name it <b>IRON Health</b>.
        </li>
        <li>
          Add <b>Find Health Samples</b>: Type <b>Steps</b>, Start Date <b>is today</b>, Group By <b>Day</b>.
        </li>
        <li>
          Add <b>Calculate Statistics</b>: <b>Sum</b> of Health Samples.
        </li>
        <li>
          Add another <b>Find Health Samples</b>: Type <b>Active Energy</b>, Start Date <b>is today</b>, Group By <b>Day</b>, then
          another <b>Calculate Statistics</b>: <b>Sum</b>.
        </li>
        <li>
          Add <b>Text</b> and type: <code>iron steps=</code>[first Statistics] <code>kcal=</code>[second Statistics]{' '}
          <code>date=</code>[Current Date]. Tap Current Date → Date Format <b>Custom</b> → <code>yyyy-MM-dd</code>.
        </li>
        <li>
          Add <b>Copy to Clipboard</b>. Run it once and allow Health access.
        </li>
        <li>
          Then open IRON and tap <b>Paste from Health</b>.
        </li>
      </ol>
      <p className="muted small">
        Tip: put the shortcut on the Action Button, Back Tap (Settings → Accessibility → Touch → Back Tap) or a Home Screen
        widget. Group By Day matters: it stops the Watch and iPhone steps being counted twice. You can also add{' '}
        <code>sleep=</code> (hours) and <code>weight=</code> (kg) to the text.
      </p>
    </Sheet>
  )
}

function ActivityCard({ today }) {
  const yesterday = addDays(today, -1)
  const [date, setDate] = useState(new Date().getHours() >= 18 ? today : yesterday)
  const saved = useStore((s) => s.activity[date])
  const logActivity = useStore((s) => s.logActivity)
  const logSleep = useStore((s) => s.logSleep)
  const logWeight = useStore((s) => s.logWeight)
  const [steps, setSteps] = useState('')
  const [kcal, setKcal] = useState('')
  const [justSaved, setJustSaved] = useState(false)
  const [healthMsg, setHealthMsg] = useState(null)
  const [setupOpen, setSetupOpen] = useState(false)
  const [manual, setManual] = useState(null)

  const applyHealth = (text) => {
    const h = parseHealth(text)
    if (!h) {
      setHealthMsg('No Health numbers found. Run the IRON Health shortcut first, or paste the text below.')
      setManual('')
      return
    }
    const d = h.date && h.date <= today ? h.date : today
    const patch = {}
    if (h.steps != null) patch.steps = h.steps
    if (h.kcal != null) patch.kcal = h.kcal
    if (Object.keys(patch).length) logActivity(d, patch)
    if (h.sleep != null) logSleep(today, { hours: h.sleep })
    if (h.weight != null) logWeight(h.weight, today)
    setDate(d === today ? today : d === yesterday ? yesterday : date)
    const parts = [
      h.steps != null && `${h.steps.toLocaleString()} steps`,
      h.kcal != null && `${h.kcal} Move kcal`,
      h.sleep != null && `${h.sleep} h sleep`,
      h.weight != null && `${h.weight} kg`,
    ].filter(Boolean)
    setHealthMsg(`Imported ${parts.join(' · ')} for ${fmtDate(d, { day: 'numeric', month: 'short' })}.`)
    setManual(null)
  }

  const pasteHealth = async () => {
    try {
      applyHealth(await navigator.clipboard.readText())
    } catch {
      setHealthMsg('Paste blocked. Paste the shortcut text below instead.')
      setManual('')
    }
  }

  useEffect(() => {
    setSteps(saved?.steps != null ? String(saved.steps) : '')
    setKcal(saved?.kcal != null ? String(saved.kcal) : '')
  }, [date, saved?.steps, saved?.kcal])

  useEffect(() => setJustSaved(false), [date, steps, kcal])

  const save = () => {
    const patch = {}
    if (steps !== '') patch.steps = Math.round(+steps)
    if (kcal !== '') patch.kcal = Math.round(+kcal)
    logActivity(date, patch)
    setJustSaved(true)
  }

  return (
    <div className="card">
      <div className="card-title-row">
        <div className="label">Activity · from Watch</div>
        <div className="seg">
          <button className={date === yesterday ? 'on' : ''} onClick={() => setDate(yesterday)}>
            Yesterday
          </button>
          <button className={date === today ? 'on' : ''} onClick={() => setDate(today)}>
            Today
          </button>
        </div>
      </div>
      <div className="activity-row">
        <label>
          Steps
          <input className="text-input" inputMode="numeric" placeholder="10000" value={steps} onChange={(e) => setSteps(e.target.value.replace(/\D/g, ''))} />
        </label>
        <label>
          Move kcal
          <input className="text-input" inputMode="numeric" placeholder="700" value={kcal} onChange={(e) => setKcal(e.target.value.replace(/\D/g, ''))} />
        </label>
        <button className={'btn-primary' + (justSaved ? ' saved' : '')} disabled={steps === '' && kcal === ''} onClick={save}>
          {justSaved ? 'Saved' : 'Save'}
        </button>
      </div>
      <div className="health-row">
        <button className="pill" onClick={pasteHealth}>
          Paste from Health
        </button>
        <button className="link" onClick={() => setSetupOpen(true)}>
          Set up shortcut
        </button>
      </div>
      {healthMsg && <div className="muted small mt8">{healthMsg}</div>}
      {manual != null && (
        <div className="health-manual">
          <input
            className="text-input"
            placeholder="iron steps=8123 kcal=540"
            value={manual}
            onChange={(e) => setManual(e.target.value)}
          />
          <button className="btn-primary" disabled={!manual.trim()} onClick={() => applyHealth(manual)}>
            Import
          </button>
        </div>
      )}
      <div className="muted small mt8">
        One entry a day from the Fitness app covers lifts and walks. Don't eat these back. 1,900 kcal already includes training + 10k steps.
      </div>
      {setupOpen && <HealthSetup onClose={() => setSetupOpen(false)} />}
    </div>
  )
}

function CheckinSheet({ today, onClose }) {
  const state = useStore()
  const addCheckin = useStore((s) => s.addCheckin)
  const r = weeklyReview(state, today)
  const kcal = state.settings.kcalTarget
  const record = (to) => {
    addCheckin({ week: r.start, date: today, avg: r.avg, rate: r.rate, from: kcal, to })
    onClose()
  }
  const fmt1 = (v, unit = '') => (v == null ? '–' : `${v.toFixed(1)}${unit}`)
  const stats = [
    ['Avg weight', r.avg != null ? `${r.avg.toFixed(1)} kg` : '–', r.rate != null ? `${r.rate >= 0 ? '−' : '+'}${Math.abs(r.rate).toFixed(2)} kg` : `${r.weighIns} weigh-ins`],
    ['Workouts', `${r.workouts}`, 'of 6 planned'],
    ['Protein days', `${r.proteinDays}/${r.days}`, `≥ ${state.settings.proteinTarget - 10} g`],
    ['Avg calories', r.avgKcal != null ? Math.round(r.avgKcal).toLocaleString() : '–', `${r.loggedDays} days logged`],
    ['Avg sleep', fmt1(r.sleep, ' h'), 'goal 7.5 h'],
    ['Avg steps', r.steps != null ? Math.round(r.steps).toLocaleString() : '–', 'goal 10k'],
  ]
  const u = state.settings.measureUnit ?? 'in'
  if (r.waistNow != null)
    stats.push([
      'Waist',
      `${fmtLen(r.waistNow, u)} ${u}`,
      r.waistPrev != null ? `${fmtLen(r.waistNow - r.waistPrev, u)} ${u}` : 'first entry',
    ])
  return (
    <Sheet title={`Week of ${fmtDate(r.start, { day: 'numeric', month: 'short' })}`} onClose={onClose}>
      <div className="checkin-grid">
        {stats.map(([k, v, sub]) => (
          <div key={k}>
            <div className="muted small">{k}</div>
            <div className="ci-val tnum">{v}</div>
            <div className="muted small tnum">{sub}</div>
          </div>
        ))}
      </div>
      <div className="ci-rec">
        <div className="ci-rec-title">{r.rec.title}</div>
        <div className="muted small">{r.rec.why}</div>
      </div>
      {r.rec.to !== kcal ? (
        <>
          <button className="btn-primary big" onClick={() => record(r.rec.to)}>
            Apply {r.rec.to.toLocaleString()} kcal
          </button>
          <button className="btn-secondary" onClick={() => record(kcal)}>
            Keep {kcal.toLocaleString()} kcal
          </button>
        </>
      ) : (
        <button className="btn-primary big" onClick={() => record(kcal)}>
          Done
        </button>
      )}
    </Sheet>
  )
}

function CheckinCard({ today }) {
  const state = useStore()
  const [open, setOpen] = useState(false)
  if (!checkinDue(state, today)) return null
  return (
    <>
      <button className="card checkin-card" onClick={() => setOpen(true)}>
        <div>
          <div className="eyebrow green">Weekly check-in</div>
          <div className="hero-title small">Review the week, adjust calories</div>
        </div>
        <span className="cue-more">Open ›</span>
      </button>
      {open && <CheckinSheet today={today} onClose={() => setOpen(false)} />}
    </>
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
  const measured = useStore((s) => s.waist.some((m) => m.date === today))
  const active = useActiveSession()
  const [picking, setPicking] = useState(false)

  const phase = phaseFor(today)
  const plan = todayPlan(today, sessions)
  const day = plan.dayId && dayById(plan.dayId)
  const doneSuggested = plan.doneToday
  const catchUp = plan.catchUp && dayById(plan.catchUp)
  const back = returnFactor(today, sessions)
  const lastNight = useStore((s) => s.sleep[today])
  const shortSleep = lastNight?.hours != null && lastNight.hours < 6

  const protein = food.reduce((a, f) => a + f.protein, 0)
  const kcal = food.reduce((a, f) => a + f.kcal, 0)

  const todayWeight = weights.find((w) => w.date === today)
  const lastWeight = weights[weights.length - 1]
  const [kg, setKg] = useState(todayWeight?.kg ?? lastWeight?.kg ?? 92)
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

      <StreakStrip today={today} go={go} />
      <CheckinCard today={today} />
      {isSunday(today) && !measured && (
        <button className="card checkin-card" onClick={() => go('progress')}>
          <div>
            <div className="eyebrow green">Sunday measurements</div>
            <div className="hero-title small">Neck, chest, waist, hips, arm, thigh</div>
          </div>
          <span className="cue-more">Log ›</span>
        </button>
      )}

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
            Day {day.num} · {day.minutes} min{day.finisher ? ' + 30 min treadmill' : ''} · 4 pm
          </div>
          <div className="hero-title">{day.title}</div>
          {shortSleep && (
            <div className="banner">
              Short sleep ({lastNight.hours} h): train, but stop every set at 2–3 reps left, no extra sets, don't chase PRs.
            </div>
          )}
          {back && (
            <div className="banner">
              Back after {back.gap} days: {Math.round(back.factor * 100)}% weights and one set fewer today. The app ramps you
              back from there.
            </div>
          )}
          <div className="ex-list-mini">
            {day.exercises.map((e) => (
              <span key={e.id}>{e.name}</span>
            ))}
            {day.finisher && <span>Treadmill 4×4</span>}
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
          {catchUp && !doneSuggested && (
            <>
              <div className="muted small">
                Missed Day {catchUp.num} ({catchUp.title}) this week. Optional catch-up today.
              </div>
              <button className="btn-primary big" onClick={() => onStart(catchUp.id)}>
                Catch up Day {catchUp.num}
              </button>
            </>
          )}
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

      <SleepCard today={today} />
      <WaterCard today={today} />
      <ActivityCard today={today} />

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
