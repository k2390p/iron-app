import { useState } from 'react'
import { useStore } from '../store'
import { fmtDate, todayStr } from '../logic/dates'
import { TARGET_PATH } from '../logic/stats'
import { SITES, bodySummary, bfAtWeight, fmtLen, fromUnit, toUnit, stageMix, navyBF } from '../logic/body'
import { LineChart } from './charts'
import { Sheet } from './ui'

const [GOAL_DATE, GOAL_KG] = TARGET_PATH[TARGET_PATH.length - 1]
const START_KG = TARGET_PATH[0][1]
const ASSUMED_BF = 31
const img = (bf) => `${import.meta.env.BASE_URL}physique/bf-${bf}.webp`
const short = (d) => fmtDate(d, { day: 'numeric', month: 'short' })

function Physique({ bf, label, sub, big }) {
  const { a, b, t } = stageMix(bf)
  return (
    <figure className={'phys' + (big ? ' big' : '')}>
      <div className="phys-img">
        <img src={img(a)} alt={`About ${Math.round(bf)}% body fat`} draggable="false" />
        {b !== a && <img src={img(b)} alt="" style={{ opacity: t }} draggable="false" />}
      </div>
      <figcaption>
        <b>{label}</b>
        <span className="tnum">{sub}</span>
      </figcaption>
    </figure>
  )
}

function PhysiqueSheet({ frames, onClose }) {
  const [i, setI] = useState(frames.length - 1)
  const f = frames[i]
  return (
    <Sheet title="Physique" onClose={onClose}>
      <div className="seg wide">
        {frames.map((x, k) => (
          <button key={x.label} className={k === i ? 'on' : ''} onClick={() => setI(k)}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="phys-stack">
        {frames.map((x, k) => (
          <div key={x.label} className={'phys-layer' + (k === i ? ' on' : '')}>
            <Physique bf={x.bf} label={x.label} sub={x.sub} big />
          </div>
        ))}
      </div>
      <div className="phys-facts tnum">
        {f.facts.map(([k, v]) => (
          <div key={k}>
            <span className="muted small">{k}</span>
            <b>{v}</b>
          </div>
        ))}
      </div>
      <p className="muted small">
        Renders show what about {Math.round(f.bf)}% body fat looks like on a 5′7″ frame like yours, not a photo of you. Body fat
        comes from your neck and waist (US Navy formula, within about ±3–4%). The projection assumes every kilo you lose from
        here is fat, which is what the 160 g protein and the lifting are for. Check it against the InBody on 28 Jan.
      </p>
    </Sheet>
  )
}

function MeasureSheet({ unit, height, last, today, onSave, onClose }) {
  const existing = today
  const [vals, setVals] = useState(() =>
    Object.fromEntries(SITES.map(({ k }) => [k, existing?.[k] != null ? toUnit(existing[k], unit).toFixed(1) : '']))
  )
  const [h, setH] = useState(String(height))
  const cm = Object.fromEntries(SITES.map(({ k }) => [k, +vals[k] > 0 ? +fromUnit(+vals[k], unit).toFixed(1) : undefined]))
  const bf = navyBF(cm.cm, cm.neck, +h)
  return (
    <Sheet title="Sunday measurements" onClose={onClose}>
      <p className="muted small">Morning, before food, relaxed. Tape snug but not pressing into the skin, level all the way round.</p>
      <div className="measure-list">
        {SITES.map(({ k, label, how }) => (
          <label key={k} className="measure-row">
            <div>
              <div>{label}</div>
              <div className="muted small">{how}</div>
            </div>
            <div className="measure-input">
              <input
                inputMode="decimal"
                placeholder={last?.[k] != null ? toUnit(last[k], unit).toFixed(1) : '—'}
                value={vals[k]}
                onChange={(e) => setVals({ ...vals, [k]: e.target.value })}
              />
              <span className="muted small">{unit}</span>
            </div>
          </label>
        ))}
        <label className="measure-row">
          <div>
            <div>Height</div>
            <div className="muted small">Used for the body-fat estimate</div>
          </div>
          <div className="measure-input">
            <input inputMode="decimal" value={h} onChange={(e) => setH(e.target.value)} />
            <span className="muted small">cm</span>
          </div>
        </label>
      </div>
      <div className="measure-bf tnum">
        {bf != null ? (
          <>
            Estimated body fat <b>{bf.toFixed(1)}%</b>
          </>
        ) : (
          <span className="muted">Add neck and waist for a body-fat estimate</span>
        )}
      </div>
      <button className="btn-primary big" disabled={!cm.cm || !(+h > 120)} onClick={() => onSave(cm, +h)}>
        Save
      </button>
    </Sheet>
  )
}

export function BodyCard() {
  const measures = useStore((s) => s.waist)
  const weights = useStore((s) => s.weights)
  const settings = useStore((s) => s.settings)
  const setSetting = useStore((s) => s.setSetting)
  const logMeasures = useStore((s) => s.logMeasures)
  const unit = settings.measureUnit ?? 'in'
  const height = settings.heightCm ?? 170
  const [logOpen, setLogOpen] = useState(false)
  const [physOpen, setPhysOpen] = useState(false)
  const [site, setSite] = useState('bf')
  const date = todayStr()

  const sum = bodySummary({ measures, weights, height, goal: { kg: GOAL_KG, date: GOAL_DATE, startKg: START_KG } })
  const lastKg = weights[weights.length - 1]?.kg ?? START_KG
  const pct = (v) => `${v.toFixed(1)}%`
  const frames = sum
    ? [
        ...(sum.start.date !== sum.now.date
          ? [{ label: 'Start', bf: sum.start.bf, sub: `${pct(sum.start.bf)} · ${short(sum.start.date)}`, facts: [['Body fat', pct(sum.start.bf)], ['Weight', sum.start.kg ? `${sum.start.kg.toFixed(1)} kg` : '—'], ['Waist', `${fmtLen(sum.start.waist, unit)} ${unit}`]] }]
          : []),
        { label: 'Now', bf: sum.now.bf, sub: `${pct(sum.now.bf)} · ${sum.now.kg.toFixed(1)} kg`, facts: [['Body fat', pct(sum.now.bf)], ['Weight', `${sum.now.kg.toFixed(1)} kg`], ['Lean mass', `${sum.now.lean.toFixed(1)} kg`], ['Waist', `${fmtLen(sum.now.waist, unit)} ${unit}`]] },
        { label: short(GOAL_DATE), bf: sum.proj.bf, sub: `${pct(sum.proj.bf)} · ${GOAL_KG} kg`, facts: [['Body fat', pct(sum.proj.bf)], ['Weight', `${GOAL_KG} kg`], ['Lean mass', `${sum.now.lean.toFixed(1)} kg (kept)`], ['Waist', `≈ ${fmtLen(sum.proj.waist, unit)} ${unit}`]] },
      ]
    : (() => {
        const proj = bfAtWeight(ASSUMED_BF, lastKg, GOAL_KG)
        return [
          { label: 'Now (est.)', bf: ASSUMED_BF, sub: `≈${ASSUMED_BF}% · ${lastKg} kg`, facts: [['Body fat', `≈${ASSUMED_BF}% (estimate)`], ['Weight', `${lastKg} kg`]] },
          { label: short(GOAL_DATE), bf: proj, sub: `≈${proj.toFixed(0)}% · ${GOAL_KG} kg`, facts: [['Body fat', `≈${proj.toFixed(1)}%`], ['Weight', `${GOAL_KG} kg`]] },
        ]
      })()

  const firstWith = (k) => measures.find((m) => m[k] != null)
  const lastWith = (k) => [...measures].reverse().find((m) => m[k] != null)
  const lastEntry = measures[measures.length - 1]
  const todayEntry = measures.find((m) => m.date === date)

  const chartPoints =
    site === 'bf'
      ? (sum?.series || []).map((m) => ({ label: short(m.date), y: m.bf }))
      : measures.filter((m) => m[site] != null).map((m) => ({ label: short(m.date), y: toUnit(m[site], unit) }))
  const siteLabel = site === 'bf' ? 'Body fat' : SITES.find((s) => s.k === site).label

  return (
    <div className="card body-card">
      <div className="card-title-row">
        <div className="label">Physique</div>
        <div className="seg">
          {['in', 'cm'].map((u) => (
            <button key={u} className={unit === u ? 'on' : ''} onClick={() => setSetting('measureUnit', u)}>
              {u}
            </button>
          ))}
        </div>
      </div>

      <button className="phys-row" onClick={() => setPhysOpen(true)} aria-label="Open physique view">
        {frames.map((f) => (
          <Physique key={f.label} bf={f.bf} label={f.label} sub={f.sub} />
        ))}
      </button>
      {!sum && <p className="muted small">Estimated from your starting numbers. Log neck and waist on Sunday to make it yours.</p>}

      {measures.length > 0 && (
        <div className="measure-table tnum">
          <div className="mt-head muted small">
            <span />
            <span>{firstWith('cm') ? short(firstWith('cm').date) : 'Start'}</span>
            <span>Now</span>
            <span>Change</span>
          </div>
          {sum && (
            <div className="mt-row">
              <span>Body fat</span>
              <span>{pct(sum.start.bf)}</span>
              <span>{pct(sum.now.bf)}</span>
              <span className={sum.now.bf <= sum.start.bf ? 'green' : 'pink'}>{(sum.now.bf - sum.start.bf).toFixed(1)}</span>
            </div>
          )}
          {SITES.map(({ k, label, down }) => {
            const a = firstWith(k)
            const b = lastWith(k)
            if (!a) return null
            const d = toUnit(b[k] - a[k], unit)
            const tone = Math.abs(d) < 0.05 ? '' : down ? (d < 0 ? 'green' : 'pink') : d >= 0 ? 'green' : 'muted'
            return (
              <div key={k} className="mt-row">
                <span>{label}</span>
                <span>{fmtLen(a[k], unit)}</span>
                <span>{fmtLen(b[k], unit)}</span>
                <span className={tone}>
                  {d > 0 ? '+' : ''}
                  {d.toFixed(1)}
                </span>
              </div>
            )
          })}
        </div>
      )}

      {measures.length > 1 && (
        <>
          <div className="seg wide metric-seg">
            {[['bf', 'BF %'], ...SITES.map((s) => [s.k, s.label])].map(([k, l]) => (
              <button key={k} className={site === k ? 'on' : ''} onClick={() => setSite(k)}>
                {l}
              </button>
            ))}
          </div>
          <div className="mt8">
            <LineChart title={siteLabel} unit={site === 'bf' ? '%' : unit} color="#ff9f0a" points={chartPoints} />
          </div>
        </>
      )}

      <button className="btn-secondary mt8 full" onClick={() => setLogOpen(true)}>
        {todayEntry ? 'Edit today’s measurements' : 'Log Sunday measurements'}
      </button>
      <div className="muted small mt8">
        Sunday mornings. Waist dropping while arms and thighs hold steady = fat coming off, muscle staying.
      </div>

      {logOpen && (
        <MeasureSheet
          unit={unit}
          height={height}
          last={lastEntry}
          today={todayEntry}
          onClose={() => setLogOpen(false)}
          onSave={(cm, h) => {
            logMeasures(Object.fromEntries(Object.entries(cm).filter(([, v]) => v != null)))
            if (h !== height) setSetting('heightCm', h)
            setLogOpen(false)
          }}
        />
      )}
      {physOpen && <PhysiqueSheet frames={frames} onClose={() => setPhysOpen(false)} />}
    </div>
  )
}
