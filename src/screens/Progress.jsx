import { useMemo, useRef, useState } from 'react'
import { useStore } from '../store'
import { dayById, DAYS } from '../data/program'
import { e1rm } from '../logic/progression'
import { fmtDate, fmtDuration, todayStr, addDays } from '../logic/dates'
import { Sparkline } from '../components/ui'
import { SyncCard } from '../components/Sync'
import { avgWeight } from './Today'

function WeightChart({ weights }) {
  const W = 340
  const H = 150
  const pts = weights.slice(-45)
  if (pts.length < 2) return <div className="muted small pad">Log your weight each morning to see the trend.</div>
  const avgs = pts.map((p) => avgWeight(weights, p.date))
  const all = [...pts.map((p) => p.kg), ...avgs]
  const min = Math.floor(Math.min(...all) - 0.5)
  const max = Math.ceil(Math.max(...all) + 0.5)
  const x = (i) => 8 + (i / (pts.length - 1)) * (W - 16)
  const y = (v) => 10 + (1 - (v - min) / (max - min)) * (H - 30)
  const avgPath = avgs.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart">
      {[min, (min + max) / 2, max].map((v) => (
        <g key={v}>
          <line x1="0" x2={W} y1={y(v)} y2={y(v)} stroke="#2c2c2e" />
          <text x={W - 2} y={y(v) - 3} fill="#8e8e93" fontSize="10" textAnchor="end">
            {v.toFixed(1)}
          </text>
        </g>
      ))}
      {pts.map((p, i) => (
        <circle key={p.date} cx={x(i)} cy={y(p.kg)} r="2.5" fill="#8e8e93" />
      ))}
      <path d={avgPath} stroke="#a6ff00" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x="4" y={H - 4} fill="#8e8e93" fontSize="10">
        {fmtDate(pts[0].date, { day: 'numeric', month: 'short' })}
      </text>
      <text x={W - 4} y={H - 4} fill="#8e8e93" fontSize="10" textAnchor="end">
        {fmtDate(pts[pts.length - 1].date, { day: 'numeric', month: 'short' })}
      </text>
    </svg>
  )
}

export default function Progress() {
  const sessions = useStore((s) => s.sessions)
  const weights = useStore((s) => s.weights)
  const food = useStore((s) => s.food)
  const activity = useStore((s) => s.activity)
  const exportData = useStore((s) => s.exportData)
  const importData = useStore((s) => s.importData)
  const deleteSession = useStore((s) => s.deleteSession)
  const deleteWeight = useStore((s) => s.deleteWeight)
  const fileRef = useRef(null)
  const [showAllW, setShowAllW] = useState(false)

  const done = useMemo(() => sessions.filter((s) => s.endedAt).sort((a, b) => b.startedAt - a.startedAt), [sessions])

  const lifts = useMemo(() => {
    const order = DAYS.flatMap((d) => d.exercises.map((e) => e.id))
    const byKey = {}
    for (const s of [...done].reverse()) {
      const perKey = {}
      for (const set of s.sets) {
        const v = e1rm(set.load, set.reps, set.rir)
        const k = set.key
        if (!perKey[k] || v > perKey[k].v) perKey[k] = { v, set }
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

  const today = todayStr()
  const avg7 = avgWeight(weights, today)
  const avgPrev = avgWeight(weights, addDays(today, -7))
  const weekFood = Array.from({ length: 7 }, (_, i) => food[addDays(today, -i)] || []).filter((d) => d.length)
  const avgP = weekFood.length ? weekFood.reduce((a, d) => a + d.reduce((x, f) => x + f.protein, 0), 0) / weekFood.length : null
  const avgK = weekFood.length ? weekFood.reduce((a, d) => a + d.reduce((x, f) => x + f.kcal, 0), 0) / weekFood.length : null

  const week = Array.from({ length: 7 }, (_, i) => activity[addDays(today, -i)]).filter(Boolean)
  const avgOf = (k) => {
    const v = week.map((a) => a[k]).filter((x) => x != null)
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null
  }
  const avgSteps = avgOf('steps')
  const avgMove = avgOf('kcal')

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

      <div className="stat-row">
        <div className="card stat">
          <div className="label">7-day avg</div>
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

      <div className="stat-row">
        <div className="card stat">
          <div className="label">Steps · 7-day avg</div>
          <div className="big-num tnum">{avgSteps != null ? Math.round(avgSteps).toLocaleString() : '—'}</div>
          <div className={'small tnum ' + (avgSteps >= 10000 ? 'green' : 'muted')}>goal 10,000</div>
        </div>
        <div className="card stat">
          <div className="label">Move · 7-day avg</div>
          <div className="big-num tnum">
            {avgMove != null ? Math.round(avgMove) : '—'}
            <span className="unit">kcal</span>
          </div>
          <div className="small muted">from Watch</div>
        </div>
      </div>

      <div className="card">
        <div className="card-title-row">
          <div className="label">Weight trend</div>
          <div className="muted small">green = 7-day average</div>
        </div>
        <WeightChart weights={weights} />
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

      <div className="section-title">Strength (estimated 1-rep max)</div>
      <div className="card list">
        {lifts.length === 0 && <div className="muted small pad">Finish a workout to see lift trends. Keeping these flat or rising while you cut = muscle kept.</div>}
        {lifts
          .filter((l) => l.best.load > 0)
          .map((l) => {
            const first = l.points[0]
            const lastV = l.points[l.points.length - 1]
            const pct = first ? ((lastV - first) / first) * 100 : 0
            return (
              <div key={l.key} className="lift-row">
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
              </div>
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
              <div>
                <div>
                  Day {d?.num} · {d?.title}
                </div>
                <div className="muted small tnum">
                  {fmtDate(s.date)} · {s.sets.length} sets · {fmtDuration(s.endedAt - s.startedAt)} · {Math.round(vol).toLocaleString()} kg
                </div>
              </div>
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
    </div>
  )
}
