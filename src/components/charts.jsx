import { useState } from 'react'
import { useStore } from '../store'
import { dayById } from '../data/program'
import { addDays, daysBetween, fmtDate, toDateStr } from '../logic/dates'
import { e1rm } from '../logic/progression'
import {
  PROGRAM_START, TARGET_PATH, targetWeight, monthDays, isSunday, proteinHit, dayProtein, dayKcal,
} from '../logic/stats'
import { avgWeight } from '../screens/Today'
import { Sheet } from './ui'

const W = 340

export function Calendar({ today, onPick }) {
  const sessions = useStore((s) => s.sessions)
  const food = useStore((s) => s.food)
  const target = useStore((s) => s.settings.proteinTarget)
  const [ym, setYm] = useState(() => {
    const d = new Date()
    return [d.getFullYear(), d.getMonth()]
  })
  const [y, m] = ym
  const { lead, count } = monthDays(y, m)
  const doneDates = new Set(sessions.filter((s) => s.endedAt).map((s) => s.date))
  const first = sessions.filter((s) => s.endedAt).map((s) => s.date).sort()[0] || PROGRAM_START
  const shift = (n) => setYm(([yy, mm]) => (mm + n < 0 ? [yy - 1, 11] : mm + n > 11 ? [yy + 1, 0] : [yy, mm + n]))

  return (
    <div className="card">
      <div className="card-title-row">
        <button className="link" onClick={() => shift(-1)}>
          ‹
        </button>
        <div className="label">{new Date(y, m, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</div>
        <button className="link" onClick={() => shift(1)}>
          ›
        </button>
      </div>
      <div className="cal-grid">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <div key={i} className="cal-dow">
            {d}
          </div>
        ))}
        {Array.from({ length: lead }).map((_, i) => (
          <div key={'l' + i} />
        ))}
        {Array.from({ length: count }).map((_, i) => {
          const date = toDateStr(new Date(y, m, i + 1, 12))
          const done = doneDates.has(date)
          const missed = !done && date >= first && date < today && !isSunday(date)
          const cls = ['cal-day', done && 'done', missed && 'missed', date === today && 'today', date > today && 'future']
            .filter(Boolean)
            .join(' ')
          return (
            <button key={date} className={cls} onClick={() => onPick(date)} disabled={date > today}>
              <span className="cal-num">{i + 1}</span>
              {proteinHit(food, date, target) && <i className="cal-dot" />}
            </button>
          )
        })}
      </div>
      <div className="cal-legend">
        <span>
          <i className="lg done" /> workout
        </span>
        <span>
          <i className="lg missed" /> missed
        </span>
        <span>
          <i className="lg dot" /> protein hit
        </span>
      </div>
    </div>
  )
}

export function DaySheet({ date, onClose }) {
  const s = useStore()
  const sessions = s.sessions.filter((x) => x.date === date && x.endedAt)
  const weight = s.weights.find((w) => w.date === date)
  const sleep = s.sleep[date]
  const act = s.activity[date]
  const water = s.water[date]
  const p = dayProtein(s.food, date)
  const k = dayKcal(s.food, date)
  return (
    <Sheet title={fmtDate(date, { weekday: 'long', day: 'numeric', month: 'short' })} onClose={onClose}>
      {sessions.length === 0 && <div className="muted small">No workout.</div>}
      {sessions.map((x) => {
        const d = dayById(x.dayId)
        const byEx = {}
        for (const set of [...x.sets].sort((a, b) => a.ts - b.ts)) (byEx[set.name] ||= []).push(set)
        return (
          <div key={x.id} className="day-sheet-workout">
            <div className="label green">
              Day {d?.num} · {d?.title}
            </div>
            {Object.entries(byEx).map(([name, sets]) => (
              <div key={name} className="ds-row">
                <span>{name}</span>
                <span className="muted tnum">{sets.map((t) => (t.load ? `${t.load}×${t.reps}` : `${t.reps}`)).join(', ')}</span>
              </div>
            ))}
          </div>
        )
      })}
      <div className="ds-grid">
        <div>
          <div className="label cyan">Protein</div>
          <div className="tnum">{Math.round(p)} g</div>
        </div>
        <div>
          <div className="label pink">Calories</div>
          <div className="tnum">{k.toLocaleString()}</div>
        </div>
        <div>
          <div className="label">Weight</div>
          <div className="tnum">{weight ? `${weight.kg} kg` : '—'}</div>
        </div>
        <div>
          <div className="label">Sleep</div>
          <div className="tnum">{sleep?.hours != null ? `${sleep.hours} h${sleep.quality ? ' · ' + sleep.quality : ''}` : '—'}</div>
        </div>
        <div>
          <div className="label teal">Water</div>
          <div className="tnum">{water ? `${(water / 1000).toFixed(2)} L` : '—'}</div>
        </div>
        <div>
          <div className="label">Steps · Move</div>
          <div className="tnum">
            {act?.steps != null ? act.steps.toLocaleString() : '—'} · {act?.kcal ?? '—'}
          </div>
        </div>
      </div>
    </Sheet>
  )
}

export function WeightTargetChart({ weights, today }) {
  const H = 170
  const start = PROGRAM_START
  const end = TARGET_PATH[TARGET_PATH.length - 1][0]
  const span = Math.max(daysBetween(start, end), daysBetween(start, today))
  const pts = weights.filter((w) => w.date >= addDays(start, -7))
  const vals = [...pts.map((p) => p.kg), ...TARGET_PATH.map(([, v]) => v)]
  const min = Math.floor(Math.min(...vals) - 1)
  const max = Math.ceil(Math.max(...vals) + 0.5)
  const x = (d) => 6 + (Math.max(0, daysBetween(start, d)) / span) * (W - 48)
  const y = (v) => 10 + (1 - (v - min) / (max - min)) * (H - 34)
  const path = TARGET_PATH.map(([d, v], i) => (i ? 'L' : 'M') + x(d).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ')
  const avgs = pts.map((p) => [p.date, avgWeight(weights, p.date)])
  const avgPath = avgs.map(([d, v], i) => (i ? 'L' : 'M') + x(d).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ')
  const avgNow = avgWeight(weights, today)
  const diff = avgNow != null ? avgNow - targetWeight(today) : null
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} className="chart">
        {[min, Math.round((min + max) / 2), max].map((v) => (
          <g key={v}>
            <line x1="0" x2={W - 34} y1={y(v)} y2={y(v)} stroke="#2c2c2e" />
            <text x={W - 2} y={y(v) + 3} fill="#8e8e93" fontSize="10" textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        <path d={path} stroke="#8e8e93" strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
        {TARGET_PATH.slice(1).map(([d, v], i, arr) => (
          <g key={d}>
            <circle cx={x(d)} cy={y(v)} r="4" fill="none" stroke="#8e8e93" strokeWidth="1.5" />
            <text
              x={i === arr.length - 1 ? x(d) + 2 : x(d)}
              y={i === arr.length - 1 ? y(v) - 9 : y(v) + 16}
              fill="#8e8e93"
              fontSize="10"
              textAnchor={i === arr.length - 1 ? 'end' : 'middle'}
            >
              {v} · {fmtDate(d, { day: 'numeric', month: 'short' })}
            </text>
          </g>
        ))}
        <line x1={x(today)} x2={x(today)} y1="6" y2={H - 22} stroke="#3a3a3c" />
        {pts.map((p) => (
          <circle key={p.date} cx={x(p.date)} cy={y(p.kg)} r="2.5" fill="#8e8e93" />
        ))}
        {avgs.length > 1 && <path d={avgPath} stroke="#a6ff00" strokeWidth="3" fill="none" strokeLinecap="round" />}
        <text x="4" y={H - 4} fill="#8e8e93" fontSize="10">
          23 Dec
        </text>
      </svg>
      <div className="small tnum chart-foot">
        {diff == null ? (
          <span className="muted">Log weight each morning. Dashed line = target path, green = your 7-day average.</span>
        ) : (
          <span className={diff <= 0.3 ? 'green' : 'pink'}>
            {Math.abs(diff) <= 0.3
              ? 'On track'
              : `${Math.abs(diff).toFixed(1)} kg ${diff < 0 ? 'ahead of' : 'behind'} target path`}{' '}
            (target today {targetWeight(today).toFixed(1)} kg)
          </span>
        )}
      </div>
    </>
  )
}

const METRICS = {
  protein: { label: 'Protein', unit: 'g', color: '#5ac8fa', get: (s, d) => dayProtein(s.food, d) || null, target: (s) => s.settings.proteinTarget, good: (v, t) => v >= t - 10 },
  kcal: { label: 'Calories', unit: 'kcal', color: '#ff375f', get: (s, d) => dayKcal(s.food, d) || null, target: (s) => s.settings.kcalTarget, good: (v, t) => v <= t + 100 },
  water: { label: 'Water', unit: 'L', color: '#64d2ff', get: (s, d) => (s.water[d] ? s.water[d] / 1000 : null), target: (s) => (s.settings.waterTarget ?? 3500) / 1000, good: (v, t) => v >= t - 0.25 },
  sleep: { label: 'Sleep', unit: 'h', color: '#bf5af2', get: (s, d) => s.sleep[d]?.hours ?? null, target: () => 7.5, good: (v) => v >= 7 },
  steps: { label: 'Steps', unit: '', color: '#a6ff00', get: (s, d) => s.activity[d]?.steps ?? null, target: () => 10000, good: (v, t) => v >= t * 0.9 },
}

export function DailyBars({ today }) {
  const s = useStore()
  const [metric, setMetric] = useState('protein')
  const M = METRICS[metric]
  const t = M.target(s)
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13))
  const vals = days.map((d) => M.get(s, d))
  const logged = vals.filter((v) => v != null)
  const avg = logged.length ? logged.reduce((a, b) => a + b, 0) / logged.length : null
  const max = Math.max(t * 1.25, ...logged)
  const H = 130
  const bw = (W - 8) / 14
  const y = (v) => H - 18 - (v / max) * (H - 28)
  const fmt = (v) => (metric === 'steps' ? Math.round(v).toLocaleString() : metric === 'water' || metric === 'sleep' ? v.toFixed(1) : Math.round(v).toLocaleString())
  return (
    <div className="card">
      <div className="seg wide metric-seg">
        {Object.entries(METRICS).map(([k, v]) => (
          <button key={k} className={metric === k ? 'on' : ''} onClick={() => setMetric(k)}>
            {v.label}
          </button>
        ))}
      </div>
      <div className="card-title-row mt8">
        <div className="label">Last 14 days</div>
        <div className="small tnum">
          avg <b>{avg != null ? fmt(avg) : '—'}</b> <span className="muted">/ {fmt(t)} {M.unit}</span>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="chart">
        {vals.map((v, i) => {
          const h = v != null ? Math.max(2, H - 18 - y(v)) : 0
          return (
            <g key={days[i]}>
              <rect x={4 + i * bw + 3} y={H - 18 - h} width={bw - 6} height={h} rx="3" fill={M.color} opacity={v != null && M.good(v, t) ? 1 : 0.45} />
              <text x={4 + i * bw + bw / 2} y={H - 4} fill={days[i] === today ? '#fff' : '#8e8e93'} fontSize="9" textAnchor="middle">
                {+days[i].slice(8)}
              </text>
            </g>
          )
        })}
        <line x1="0" x2={W} y1={y(t)} y2={y(t)} stroke="#fff" strokeOpacity="0.5" strokeDasharray="4 4" />
      </svg>
    </div>
  )
}

export function MuscleBars({ done, planned }) {
  const rows = Object.keys(planned)
  const max = Math.max(...rows.map((m) => Math.max(planned[m], done[m])), 1)
  return (
    <div className="card">
      {rows.map((m) => (
        <div key={m} className="muscle-row">
          <span className="muscle-name">{m}</span>
          <div className="muscle-track">
            <div className="muscle-plan" style={{ width: `${(planned[m] / max) * 100}%` }} />
            <div className="muscle-fill" style={{ width: `${(done[m] / max) * 100}%` }} />
          </div>
          <span className="tnum muscle-num">
            {done[m]}
            <span className="muted">/{planned[m]}</span>
          </span>
        </div>
      ))}
      <div className="muted small mt8">Hard sets this week vs plan. 10–20 a week per muscle keeps muscle on a cut.</div>
    </div>
  )
}

export function LineChart({ points, color = '#a6ff00', unit = '' }) {
  const H = 150
  if (points.length < 2) return <div className="muted small pad">Needs two or more entries for a chart.</div>
  const ys = points.map((p) => p.y)
  const min = Math.min(...ys)
  const max = Math.max(...ys)
  const pad = (max - min || 1) * 0.15
  const lo = min - pad
  const hi = max + pad
  const x = (i) => 10 + (i / (points.length - 1)) * (W - 50)
  const y = (v) => 10 + (1 - (v - lo) / (hi - lo)) * (H - 32)
  const d = points.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.y).toFixed(1)).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart">
      {[lo, (lo + hi) / 2, hi].map((v) => (
        <g key={v}>
          <line x1="0" x2={W - 36} y1={y(v)} y2={y(v)} stroke="#2c2c2e" />
          <text x={W - 2} y={y(v) + 3} fill="#8e8e93" fontSize="10" textAnchor="end">
            {v.toFixed(unit === 'cm' ? 1 : 0)}
          </text>
        </g>
      ))}
      <path d={d} stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <circle key={i} cx={x(i)} cy={y(p.y)} r="3.5" fill={color} />
      ))}
      <text x="6" y={H - 4} fill="#8e8e93" fontSize="10">
        {points[0].label}
      </text>
      <text x={W - 40} y={H - 4} fill="#8e8e93" fontSize="10" textAnchor="end">
        {points[points.length - 1].label}
      </text>
    </svg>
  )
}

export function LiftSheet({ lift, sessions, onClose }) {
  const hist = sessions
    .filter((s) => s.endedAt)
    .sort((a, b) => a.startedAt - b.startedAt)
    .map((s) => ({ date: s.date, sets: s.sets.filter((x) => x.key === lift.key) }))
    .filter((h) => h.sets.length)
  const points = hist.map((h) => ({
    label: fmtDate(h.date, { day: 'numeric', month: 'short' }),
    y: Math.max(...h.sets.map((t) => e1rm(t.load, t.reps, Math.min(t.rir ?? 0, 4)))),
  }))
  return (
    <Sheet title={lift.name} onClose={onClose}>
      <div className="label">Estimated 1-rep max (kg)</div>
      <LineChart points={points} />
      <div className="label mt8">Sessions</div>
      {[...hist].reverse().slice(0, 8).map((h) => (
        <div key={h.date + h.sets[0].id} className="ds-row">
          <span>{fmtDate(h.date, { day: 'numeric', month: 'short' })}</span>
          <span className="muted tnum">{h.sets.map((t) => `${t.load}×${t.reps}`).join(', ')}</span>
        </div>
      ))}
    </Sheet>
  )
}
