import { useMemo, useRef, useState } from 'react'
import { useStore } from '../store'
import { dayById, DAYS } from '../data/program'
import { e1rm } from '../logic/progression'
import { fmtDate, fmtDuration, todayStr, addDays } from '../logic/dates'
import { weekStart } from '../logic/schedule'
import { streaks, setsByMuscle, PLANNED_SETS } from '../logic/stats'
import { Sparkline } from '../components/ui'
import { SyncCard } from '../components/Sync'
import { Calendar, DaySheet, WeightTargetChart, DailyBars, MuscleBars, LineChart, LiftSheet } from '../components/charts'
import { avgWeight } from './Today'

function StreakCard({ today }) {
  const state = useStore()
  const st = streaks(state, today)
  const c = st.current
  return (
    <div className="card streak-card">
      <div className="streak-big">
        <div className="streak-hero tnum">{st.weeks}</div>
        <div>
          <div className="label green">Week streak</div>
          <div className="muted small">Weeks with {c.need}+ workouts and {c.need}+ protein days</div>
        </div>
      </div>
      <div className="week-progress">
        <div>
          <div className="small muted">Workouts this week</div>
          <div className="dots">
            {Array.from({ length: Math.max(c.need, c.workouts) }).map((_, i) => (
              <i key={i} className={i < c.workouts ? 'on' : ''} />
            ))}
          </div>
        </div>
        <div>
          <div className="small muted">Protein days</div>
          <div className="dots cyan">
            {Array.from({ length: Math.max(c.need, c.proteinDays) }).map((_, i) => (
              <i key={i} className={i < c.proteinDays ? 'on' : ''} />
            ))}
          </div>
        </div>
      </div>
      <div className="streak-mini">
        <span>
          <b className="cyan tnum">{st.protein}</b> day protein streak
        </span>
        <span>
          <b className="tnum">{st.weighIns}</b> day weigh-in streak
        </span>
      </div>
    </div>
  )
}

function WaistCard() {
  const waist = useStore((s) => s.waist)
  const logWaist = useStore((s) => s.logWaist)
  const [cm, setCm] = useState('')
  const first = waist[0]
  const last = waist[waist.length - 1]
  return (
    <div className="card">
      <div className="card-title-row">
        <div className="label">Waist</div>
        {last && (
          <div className="small tnum">
            {last.cm} cm
            {first && first !== last && (
              <span className={last.cm <= first.cm ? 'green' : 'pink'}>
                {' '}
                ({last.cm - first.cm > 0 ? '+' : ''}
                {(last.cm - first.cm).toFixed(1)})
              </span>
            )}
          </div>
        )}
      </div>
      {waist.length > 1 && (
        <LineChart unit="cm" color="#ff9f0a" points={waist.map((w) => ({ label: fmtDate(w.date, { day: 'numeric', month: 'short' }), y: w.cm }))} />
      )}
      <div className="custom-swap">
        <input inputMode="decimal" placeholder="cm at the navel" value={cm} onChange={(e) => setCm(e.target.value)} />
        <button
          className="btn-primary"
          disabled={!(+cm > 40)}
          onClick={() => {
            logWaist(+(+cm).toFixed(1))
            setCm('')
          }}
        >
          Save
        </button>
      </div>
      <div className="muted small mt8">Sunday mornings, relaxed, tape at the navel. Best fat-loss signal next to the scale.</div>
    </div>
  )
}

export default function Progress() {
  const sessions = useStore((s) => s.sessions)
  const weights = useStore((s) => s.weights)
  const food = useStore((s) => s.food)
  const exportData = useStore((s) => s.exportData)
  const importData = useStore((s) => s.importData)
  const deleteSession = useStore((s) => s.deleteSession)
  const deleteWeight = useStore((s) => s.deleteWeight)
  const fileRef = useRef(null)
  const [showAllW, setShowAllW] = useState(false)
  const [dayOpen, setDayOpen] = useState(null)
  const [liftOpen, setLiftOpen] = useState(null)
  const today = todayStr()

  const done = useMemo(() => sessions.filter((s) => s.endedAt).sort((a, b) => b.startedAt - a.startedAt), [sessions])

  const lifts = useMemo(() => {
    const order = DAYS.flatMap((d) => d.exercises.map((e) => e.id))
    const byKey = {}
    for (const s of [...done].reverse()) {
      const perKey = {}
      for (const set of s.sets) {
        const v = e1rm(set.load, set.reps, Math.min(set.rir ?? 0, 4))
        if (!perKey[set.key] || v > perKey[set.key].v) perKey[set.key] = { v, set }
      }
      for (const [k, { v, set }] of Object.entries(perKey)) {
        byKey[k] ||= { key: k, exId: set.exId, name: set.name, points: [], best: null }
        byKey[k].points.push(v)
        byKey[k].name = set.name
        byKey[k].best = set
      }
    }
    return Object.values(byKey).sort((a, b) => order.indexOf(a.exId) - order.indexOf(b.exId))
  }, [done])

  const muscleDone = useMemo(() => setsByMuscle(sessions, weekStart(today), today), [sessions, today])

  const avg7 = avgWeight(weights, today)
  const avgPrev = avgWeight(weights, addDays(today, -7))
  const weekFood = Array.from({ length: 7 }, (_, i) => food[addDays(today, -i)] || []).filter((d) => d.length)
  const avgP = weekFood.length ? weekFood.reduce((a, d) => a + d.reduce((x, f) => x + f.protein, 0), 0) / weekFood.length : null
  const avgK = weekFood.length ? weekFood.reduce((a, d) => a + d.reduce((x, f) => x + f.kcal, 0), 0) / weekFood.length : null

  const doExport = async () => {
    const json = JSON.stringify({ app: 'iron', version: 2, exportedAt: new Date().toISOString(), ...exportData() }, null, 1)
    const name = `iron-backup-${today}.json`
    const file = new File([json], name, { type: 'application/json' })
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: name })
        return
      } catch {
        /* cancelled — fall through to download */
      }
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(file)
    a.download = name
    a.click()
  }

  const doImport = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    try {
      const data = JSON.parse(await f.text())
      if (!Array.isArray(data.sessions)) throw new Error('not an IRON backup')
      if (confirm(`Replace current data with backup from ${data.exportedAt?.slice(0, 10) || 'file'}?`)) importData(data)
    } catch (err) {
      alert('Could not import: ' + err.message)
    }
    e.target.value = ''
  }

  return (
    <div className="screen">
      <header className="large-header">
        <h1>Progress</h1>
      </header>

      <StreakCard today={today} />
      <Calendar today={today} onPick={setDayOpen} />

      <div className="stat-row">
        <div className="card stat">
          <div className="label">Weight · 7-day avg</div>
          <div className="big-num tnum">
            {avg7 ? avg7.toFixed(1) : '—'}
            <span className="unit">kg</span>
          </div>
          {avg7 && avgPrev && (
            <div className={'small tnum ' + (avg7 <= avgPrev ? 'green' : 'pink')}>
              {(avg7 - avgPrev >= 0 ? '+' : '') + (avg7 - avgPrev).toFixed(1)} vs last week
            </div>
          )}
        </div>
        <div className="card stat">
          <div className="label">Food · 7-day avg</div>
          <div className="big-num tnum">
            {avgP ? Math.round(avgP) : '—'}
            <span className="unit">g</span>
          </div>
          <div className="small muted tnum">{avgK ? `${Math.round(avgK).toLocaleString()} kcal` : 'no logs yet'}</div>
        </div>
      </div>

      <div className="section-title">Weight vs target</div>
      <div className="card">
        <WeightTargetChart weights={weights} today={today} />
        {weights.length > 0 && (
          <button className="link small" onClick={() => setShowAllW((v) => !v)}>
            {showAllW ? 'Hide entries' : `Edit entries (${weights.length})`}
          </button>
        )}
        {showAllW &&
          [...weights].reverse().map((w) => (
            <div key={w.date} className="food-row">
              <div>{fmtDate(w.date)}</div>
              <div className="tnum">{w.kg} kg</div>
              <button className="x-btn" onClick={() => deleteWeight(w.date)}>
                ×
              </button>
            </div>
          ))}
      </div>
      <WaistCard />

      <div className="section-title">Daily habits</div>
      <DailyBars today={today} />

      <div className="section-title">Sets per muscle · this week</div>
      <MuscleBars done={muscleDone} planned={PLANNED_SETS} />

      <div className="section-title">Strength (estimated 1-rep max)</div>
      <div className="card list">
        {lifts.length === 0 && (
          <div className="muted small pad">Finish a workout to see lift trends. Flat or rising while you cut = muscle kept.</div>
        )}
        {lifts
          .filter((l) => l.best.load > 0)
          .map((l) => {
            const first = l.points[0]
            const lastV = l.points[l.points.length - 1]
            const pct = first ? ((lastV - first) / first) * 100 : 0
            return (
              <button key={l.key} className="lift-row" onClick={() => setLiftOpen(l)}>
                <div className="lift-text">
                  <div className="lift-name">{l.name}</div>
                  <div className="muted small tnum">
                    Best last time {l.best.load} × {l.best.reps}
                  </div>
                </div>
                <Sparkline values={l.points} width={84} height={32} color={pct < -5 ? '#ff9f0a' : '#a6ff00'} />
                <div className="lift-num tnum">
                  {Math.round(lastV)}
                  {l.points.length > 1 && (
                    <div className={'small ' + (pct >= 0 ? 'green' : 'pink')}>
                      {pct >= 0 ? '+' : ''}
                      {pct.toFixed(0)}%
                    </div>
                  )}
                </div>
              </button>
            )
          })}
      </div>

      <div className="section-title">Workouts · {done.length}</div>
      <div className="card list">
        {done.length === 0 && <div className="muted small pad">No workouts yet.</div>}
        {done.slice(0, 30).map((s) => {
          const d = dayById(s.dayId)
          const vol = s.sets.reduce((a, x) => a + x.load * x.reps, 0)
          return (
            <div key={s.id} className="food-row">
              <button className="row-main" onClick={() => setDayOpen(s.date)}>
                <div>
                  Day {d?.num} · {d?.title}
                </div>
                <div className="muted small tnum">
                  {fmtDate(s.date)} · {s.sets.length} sets · {fmtDuration(s.endedAt - s.startedAt)} · {Math.round(vol).toLocaleString()} kg
                  {s.cardio?.roundsDone > 0 && ` · 4×4 ${s.cardio.roundsDone}/${s.cardio.rounds}`}
                </div>
              </button>
              <button
                className="x-btn"
                onClick={() => confirm('Delete this workout from history?') && deleteSession(s.id)}
                aria-label="delete"
              >
                ×
              </button>
            </div>
          )
        })}
      </div>

      <div className="section-title">Backup</div>
      <SyncCard />
      <div className="card">
        <p className="muted small">File backup: a JSON copy you can keep in Files or iCloud Drive.</p>
        <div className="two-col">
          <button className="btn-primary" onClick={doExport}>
            Export backup
          </button>
          <button className="btn-secondary" onClick={() => fileRef.current?.click()}>
            Import
          </button>
        </div>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={doImport} />
      </div>
      <div className="muted small center pad">IRON 2.0 · Dec 2026</div>

      {dayOpen && <DaySheet date={dayOpen} onClose={() => setDayOpen(null)} />}
      {liftOpen && <LiftSheet lift={liftOpen} sessions={sessions} onClose={() => setLiftOpen(null)} />}
    </div>
  )
}
