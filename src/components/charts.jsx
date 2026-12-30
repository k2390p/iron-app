import { useState } from 'react'
import { useStore } from '../store'
import { dayById } from '../data/program'
import { addDays, daysBetween, fmtDate, toDateStr } from '../logic/dates'
import { e1rm } from '../logic/progression'
import {
  PROGRAM_START, TARGET_PATH, targetWeight, monthDays, isSunday, proteinHit, dayProtein, dayKcal,
} from '../logic/stats'
import { avgWeight } from '../screens/Today'
import { Sheet, Icon } from './ui'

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

// Tap a compact chart to open the full one in a sheet: taller, with ranges and
// a readout for whichever point you touch.
export function Zoom({ title, children }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <div className="zoomable" role="button" tabIndex={0} aria-label={`Expand ${title}`} onClick={() => setOpen(true)}>
        {children(false)}
        <span className="zoom-hint">{Icon.expand}</span>
      </div>
      {open && (
        <Sheet title={title} className="sheet-zoom" onClose={() => setOpen(false)}>
          {children(true)}
        </Sheet>
      )}
    </>
  )
}

function Ranges({ options, value, onChange }) {
  return (
    <div className="seg wide chart-ranges">
      {options.map(([k, label]) => (
        <button key={k} className={value === k ? 'on' : ''} onClick={() => onChange(k)}>
          {label}
        </button>
      ))}
    </div>
  )
}

// Touch or drag across the chart to select the nearest point.
function useScrub(xs, fallback) {
  const [i, setI] = useState(null)
  const pick = (e) => {
    const svg = e.currentTarget
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const vx = pt.matrixTransform(svg.getScreenCTM().inverse()).x
    let best = 0
    xs.forEach((x, k) => {
      if (Math.abs(x - vx) < Math.abs(xs[best] - vx)) best = k
    })
    setI(best)
  }
  const idx = i != null && i < xs.length ? i : fallback
  return [idx, { onPointerDown: pick, onPointerMove: pick, style: { touchAction: 'pan-y' } }, setI]
}

const W_RANGES = [
  ['4w', '4 weeks'],
  ['plan', 'Program'],
  ['all', 'All'],
]

export function WeightTargetChart({ weights, today, big = false }) {
  const [range, setRange] = useState('plan')
  const end = TARGET_PATH[TARGET_PATH.length - 1][0]
  const r = big ? range : 'plan'
  const d0 = r === '4w' ? addDays(today, -21) : r === 'all' && weights[0]?.date < PROGRAM_START ? weights[0].date : PROGRAM_START
  const d1 = r === '4w' ? addDays(today, 7) : today > end ? today : end
  const H = big ? 250 : 170
  const span = Math.max(1, daysBetween(d0, d1))
  const pts = weights.filter((w) => w.date >= d0 && w.date <= d1)
  const tgt = [d0, ...TARGET_PATH.map(([d]) => d).filter((d) => d > d0 && d < d1), d1].map((d) => [d, targetWeight(d)])
  const vals = [...pts.map((p) => p.kg), ...tgt.map(([, v]) => v)]
  const min = Math.floor(Math.min(...vals) - (big ? 0.5 : 1))
  const max = Math.ceil(Math.max(...vals) + 0.5)
  const x = (d) => 6 + (daysBetween(d0, d) / span) * (W - 48)
  const y = (v) => 10 + (1 - (v - min) / (max - min)) * (H - 34)
  const line = (list) => list.map(([d, v], i) => (i ? 'L' : 'M') + x(d).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ')
  const avgs = pts.map((p) => [p.date, avgWeight(weights, p.date)])
  const [sel, scrub, setSel] = useScrub(
    pts.map((p) => x(p.date)),
    pts.length - 1
  )
  const avgNow = avgWeight(weights, today)
  const week = weights.filter((w) => w.date >= addDays(today, -6) && w.date <= today)
  // A 7-day average describes the middle of its window, so judge it against
  // the target for that day; against today's target it reads ~0.4 kg behind
  // even when exactly on pace.
  const mid = week.length ? addDays(week[0].date, Math.round(week.reduce((a, w) => a + daysBetween(week[0].date, w.date), 0) / week.length)) : today
  const tgtMid = targetWeight(mid)
  const diff = avgNow != null ? avgNow - tgtMid : null
  const latest = weights[weights.length - 1]
  const step = big ? (max - min > 12 ? 2 : 1) : null
  const ticks = big
    ? Array.from({ length: Math.floor((max - min) / step) + 1 }, (_, i) => min + i * step)
    : [min, Math.round((min + max) / 2)]
  const marks = TARGET_PATH.slice(1).filter(([d]) => d >= d0 && d <= d1)
  const p = big && pts[sel]
  return (
    <>
      {big && (
        <Ranges
          options={W_RANGES}
          value={range}
          onChange={(k) => {
            setRange(k)
            setSel(null)
          }}
        />
      )}
      {big && (
        <div className="chart-readout tnum">
          {p ? (
            <>
              <b>{fmtDate(p.date, { weekday: 'short', day: 'numeric', month: 'short' })}</b> · {p.kg} kg
              <span className="muted">
                {' '}
                · 7-day avg {avgs[sel][1].toFixed(1)} · target {targetWeight(p.date).toFixed(1)}
              </span>
            </>
          ) : (
            <span className="muted">No weigh-ins in this range.</span>
          )}
        </div>
      )}
      <svg viewBox={`0 0 ${W} ${H}`} className={'chart' + (big ? ' big' : '')} {...(big ? scrub : {})}>
        <defs>
          <clipPath id={'wclip' + (big ? 'b' : 's')}>
            <rect x="0" y="0" width={W - 40} height={H} />
          </clipPath>
        </defs>
        {ticks.map((v) => (
          <g key={v}>
            <line x1="0" x2={W - 34} y1={y(v)} y2={y(v)} stroke="#2c2c2e" />
            <text x={W - 2} y={y(v) + 3} fill="#8e8e93" fontSize="10" textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        <g clipPath={`url(#wclip${big ? 'b' : 's'})`}>
          <path d={line(tgt)} stroke="#8e8e93" strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
          {marks.map(([d, v]) => {
            const right = x(d) > W - 90
            return (
              <g key={d}>
                <circle cx={x(d)} cy={y(v)} r="4" fill="none" stroke="#8e8e93" strokeWidth="1.5" />
                <text x={right ? x(d) + 2 : x(d)} y={right ? y(v) - 9 : y(v) + 16} fill="#8e8e93" fontSize="10" textAnchor={right ? 'end' : 'middle'}>
                  {v} · {fmtDate(d, { day: 'numeric', month: 'short' })}
                </text>
              </g>
            )
          })}
          {today >= d0 && today <= d1 && <line x1={x(today)} x2={x(today)} y1="6" y2={H - 22} stroke="#3a3a3c" />}
          {p && <line x1={x(p.date)} x2={x(p.date)} y1="6" y2={H - 22} stroke="#fff" strokeOpacity="0.35" />}
          {pts.map((q, i) => (
            <circle key={q.date} cx={x(q.date)} cy={y(q.kg)} r={big && i === sel ? 4.5 : 2.5} fill={big && i === sel ? '#fff' : '#8e8e93'} />
          ))}
          {avgs.length > 1 && <path d={line(avgs)} stroke="#a6ff00" strokeWidth="3" fill="none" strokeLinecap="round" />}
        </g>
        <text x="4" y={H - 4} fill="#8e8e93" fontSize="10">
          {fmtDate(d0, { day: 'numeric', month: 'short' })}
        </text>
        {big && (
          <text x={W - 40} y={H - 4} fill="#8e8e93" fontSize="10" textAnchor="end">
            {fmtDate(d1, { day: 'numeric', month: 'short' })}
          </text>
        )}
      </svg>
      <div className="small tnum chart-foot">
        {diff == null ? (
          <span className="muted">Log weight each morning. Dashed line = target path, green = your 7-day average.</span>
        ) : (
          <span className={diff <= 0.3 ? 'green' : 'pink'}>
            {Math.abs(diff) <= 0.3 ? 'On track' : `${Math.abs(diff).toFixed(1)} kg ${diff < 0 ? 'ahead of' : 'behind'} target path`}
            <span className="muted">
              {' '}
              · 7-day avg {avgNow.toFixed(1)} vs {tgtMid.toFixed(1)}
            </span>
            <div className="muted">
              Latest {latest.kg} kg ({fmtDate(latest.date, { day: 'numeric', month: 'short' })}) · target today {targetWeight(today).toFixed(1)}
            </div>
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

const D_RANGES = [
  [14, '2 weeks'],
  [30, '30 days'],
  [90, '90 days'],
]

function MetricSeg({ metric, setMetric }) {
  return (
    <div className="seg wide metric-seg">
      {Object.entries(METRICS).map(([k, v]) => (
        <button key={k} className={metric === k ? 'on' : ''} onClick={() => setMetric(k)}>
          {v.label}
        </button>
      ))}
    </div>
  )
}

function Bars({ today, metric, setMetric, big, part = 'all' }) {
  const s = useStore()
  const [n, setN] = useState(14)
  const count = big ? n : 14
  const M = METRICS[metric]
  const t = M.target(s)
  const days = Array.from({ length: count }, (_, i) => addDays(today, i - count + 1))
  const vals = days.map((d) => M.get(s, d))
  const logged = vals.filter((v) => v != null)
  const avg = logged.length ? logged.reduce((a, b) => a + b, 0) / logged.length : null
  const top = Math.max(t * 1.25, ...logged)
  const H = big ? 210 : 130
  const bw = (W - 8) / count
  const gap = Math.min(6, bw * 0.3)
  const y = (v) => H - 18 - (v / top) * (H - 28)
  const fmt = (v) => (metric === 'water' || metric === 'sleep' ? v.toFixed(1) : Math.round(v).toLocaleString())
  const [sel, scrub, setSel] = useScrub(
    days.map((_, i) => 4 + i * bw + bw / 2),
    count - 1
  )
  const every = count <= 14 ? 1 : count <= 30 ? 3 : 10
  return (
    <>
      {big && <MetricSeg metric={metric} setMetric={setMetric} />}
      {big && (
        <Ranges
          options={D_RANGES}
          value={n}
          onChange={(k) => {
            setN(k)
            setSel(null)
          }}
        />
      )}
      {part !== 'chart' && (
      <div className="card-title-row mt8">
        <div className="label">Last {count} days</div>
        <div className="small tnum">
          avg <b>{avg != null ? fmt(avg) : '—'}</b> <span className="muted">/ {fmt(t)} {M.unit}</span>
        </div>
      </div>
      )}
      {big && (
        <div className="chart-readout tnum">
          <b>{fmtDate(days[sel], { weekday: 'short', day: 'numeric', month: 'short' })}</b> ·{' '}
          {vals[sel] != null ? (
            <span className={M.good(vals[sel], t) ? '' : 'pink'}>
              {fmt(vals[sel])} {M.unit}
            </span>
          ) : (
            <span className="muted">not logged</span>
          )}
        </div>
      )}
      {part !== 'head' && (
      <svg viewBox={`0 0 ${W} ${H}`} className={'chart' + (big ? ' big' : '')} {...(big ? scrub : {})}>
        {vals.map((v, i) => {
          const h = v != null ? Math.max(2, H - 18 - y(v)) : 0
          const on = big && i === sel
          return (
            <g key={days[i]}>
              {on && <rect x={4 + i * bw} y="4" width={bw} height={H - 20} rx="3" fill="#fff" opacity="0.08" />}
              <rect x={4 + i * bw + gap / 2} y={H - 18 - h} width={bw - gap} height={h} rx={Math.min(3, (bw - gap) / 2)} fill={M.color} opacity={v != null && M.good(v, t) ? 1 : 0.45} />
              {(count - 1 - i) % every === 0 && (
                <text x={4 + i * bw + bw / 2} y={H - 4} fill={days[i] === today || on ? '#fff' : '#8e8e93'} fontSize="9" textAnchor="middle">
                  {+days[i].slice(8)}
                </text>
              )}
            </g>
          )
        })}
        <line x1="0" x2={W} y1={y(t)} y2={y(t)} stroke="#fff" strokeOpacity="0.5" strokeDasharray="4 4" />
      </svg>
      )}
    </>
  )
}

export function DailyBars({ today }) {
  const [metric, setMetric] = useState('protein')
  return (
    <div className="card">
      <MetricSeg metric={metric} setMetric={setMetric} />
      <Bars today={today} metric={metric} part="head" />
      <Zoom title="Daily habits">
        {(big) => <Bars today={today} metric={metric} setMetric={setMetric} big={big} part={big ? 'all' : 'chart'} />}
      </Zoom>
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

export function LineChart({ title, ...props }) {
  if (title) return <Zoom title={title}>{(big) => <LineBody {...props} big={big} />}</Zoom>
  return <LineBody {...props} />
}

function LineBody({ points, color = '#a6ff00', unit = '', digits, big = false }) {
  const H = big ? 230 : 150
  const dg = digits ?? (['cm', 'in', '%'].includes(unit) ? 1 : 0)
  const x = (i) => 10 + (i / Math.max(1, points.length - 1)) * (W - 50)
  const [sel, scrub] = useScrub(
    points.map((_, i) => x(i)),
    points.length - 1
  )
  if (points.length < 2) return <div className="muted small pad">Needs two or more entries for a chart.</div>
  const ys = points.map((p) => p.y)
  const min = Math.min(...ys)
  const max = Math.max(...ys)
  const pad = (max - min || 1) * 0.15
  const lo = min - pad
  const hi = max + pad
  const y = (v) => 10 + (1 - (v - lo) / (hi - lo)) * (H - 32)
  const d = points.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.y).toFixed(1)).join(' ')
  const p = points[sel]
  const labels = big && points.length <= 12
  return (
    <>
      {big && (
        <div className="chart-readout tnum">
          <b>{p.label}</b> · {p.y.toFixed(dg)} {unit}
          {p.note && <span className="muted"> · {p.note}</span>}
        </div>
      )}
      <svg viewBox={`0 0 ${W} ${H}`} className={'chart' + (big ? ' big' : '')} {...(big ? scrub : {})}>
        {(big ? [lo, (lo + hi) / 2, hi] : [lo, (lo + hi) / 2]).map((v) => (
          <g key={v}>
            <line x1="0" x2={W - 36} y1={y(v)} y2={y(v)} stroke="#2c2c2e" />
            <text x={W - 2} y={y(v) + 3} fill="#8e8e93" fontSize="10" textAnchor="end">
              {v.toFixed(dg)}
            </text>
          </g>
        ))}
        {big && <line x1={x(sel)} x2={x(sel)} y1="6" y2={H - 20} stroke="#fff" strokeOpacity="0.35" />}
        <path d={d} stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((q, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(q.y)} r={big && i === sel ? 5 : 3.5} fill={big && i === sel ? '#fff' : color} />
            {labels && (
              <text x={x(i)} y={y(q.y) - 9} fill="#d1d1d6" fontSize="9" textAnchor="middle">
                {q.y.toFixed(dg)}
              </text>
            )}
          </g>
        ))}
        <text x="6" y={H - 4} fill="#8e8e93" fontSize="10">
          {points[0].label}
        </text>
        <text x={W - 40} y={H - 4} fill="#8e8e93" fontSize="10" textAnchor="end">
          {points[points.length - 1].label}
        </text>
      </svg>
    </>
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
    note: h.sets.map((t) => `${t.load}×${t.reps}`).join(', '),
  }))
  return (
    <Sheet title={lift.name} onClose={onClose}>
      <div className="label">Estimated 1-rep max (kg)</div>
      <LineChart points={points} unit="kg" big />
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
