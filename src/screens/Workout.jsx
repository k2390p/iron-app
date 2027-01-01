import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '../store'
import { dayById, SWAPS, EQUIP_LABEL } from '../data/program'
import { formFor, formKey, effortScale } from '../data/form'
import { demoFor } from '../data/demos'
import { photoFor } from '../data/photos'
import { exercisePlan, repsText, targetRir, adjustAfterSet, exName, loadUp, loadDown, fmtLoad, rampSets } from '../logic/progression'
import { perSide, barKg } from '../logic/plates'
import { fmtClock, fmtDate, fmtDuration } from '../logic/dates'
import { unlockAudio, useWakeLock } from '../logic/device'
import { say, spokenKg, voiceSupported, voiceMode } from '../logic/voice'
import { Stepper, Sheet, Icon } from '../components/ui'
import { RestPanel, useRestClock } from '../components/RestBar'
import FormSheet from '../components/FormSheet'
import { CardioCard } from '../components/Cardio'
import { cardioClock, hardDone } from '../logic/cardio'

const RIR_CHIPS = [0, 1, 2, 3, 4]
const ZERO_LEFT_BONUS = 30

const rirText = (n) => (n === 4 ? '4+' : n)

// Weights for the next set: in-session adjustment from the previous set, else the plan.
function targetFor(item, prev, session) {
  const { ex, plan } = item
  const adj = prev ? adjustAfterSet(ex, prev, plan) : null
  const rir = targetRir(ex, plan, session.deload)
  return adj ? { load: adj.load, reps: adj.reps, rir, adj } : { load: plan.load, reps: plan.reps, rir, adj: null }
}

// `next`: full sentence for full mode. `short`: e.g. "50 kilos for 8." with the
// exercise name only when it changes.
function spokenTarget(item, setNo, t, withName) {
  const { ex, name } = item
  const perArm = ex.setup?.includes('per arm') ? ' per arm' : ''
  const kg = ex.equip === 'bw' ? null : `${spokenKg(t.load)} kilos${ex.equip === 'db' ? ' each' : ''}`
  const lead = withName ? `${name}. ` : ''
  return {
    next: `${lead}Set ${setNo}: ${kg ? `${kg}, ` : ''}${t.reps < ex.repMax ? `${t.reps} or more` : t.reps} reps${perArm}. Stop with ${t.rir === 4 ? '4 or more' : t.rir} left.`,
    short: `${lead}${kg ? `${kg} for ${t.reps}` : `${t.reps} reps`}${perArm}.`,
  }
}

const VOICE_MODES = [
  ['off', 'Off', 'Silent. Beeps only, if on.'],
  ['key', 'Key only', 'One short line 10 s before each set, e.g. "50 kilos for 8". About 2 seconds of speech per rest.'],
  ['full', 'Full coach', 'Adds rest length, a form tip mid-rest, "Go", the workout intro and the summary.'],
]

function VoiceSheet({ onClose }) {
  const mode = useStore((s) => voiceMode(s.settings.voice))
  const beeps = useStore((s) => s.settings.beeps !== false)
  const setSetting = useStore((s) => s.setSetting)
  return (
    <Sheet title="Voice coach" onClose={onClose}>
      {VOICE_MODES.map(([id, label, desc]) => (
        <button
          key={id}
          className={'list-btn voice-opt' + (mode === id ? ' on' : '')}
          onClick={() => {
            unlockAudio()
            setSetting('voice', id)
            if (id === 'key') say('50 kilos for 8.', { force: true })
            if (id === 'full') say('Voice coach on, full.', { force: true })
          }}
        >
          <b>{label}</b>
          <span className="muted small">{desc}</span>
        </button>
      ))}
      <label className="check-row">
        <input type="checkbox" checked={beeps} onChange={(e) => setSetting('beeps', e.target.checked)} />
        Countdown beeps (3, 2, 1, then two beeps)
      </label>
      <p className="muted small">
        With music, iOS lowers it briefly while the coach speaks. Key only keeps that to one short moment per rest.
      </p>
    </Sheet>
  )
}
const setText = (ex, s) => `${ex.equip === 'bw' ? 'BW' : `${fmtLoad(ex, s.load)} kg`} × ${s.reps} · ${rirText(s.rir)} left`

function Plates({ ex, load }) {
  const p = perSide(ex, load)
  if (!p) return null
  if (p.side <= 0)
    return <div className="plates muted small">{ex.equip === 'barbell' ? `Empty bar (${barKg(ex)} kg)` : 'No plates'}</div>
  return (
    <div className="plates">
      <span className="plates-k">Per side</span>
      <span className="plates-stack">
        {p.plates.map((w, i) => (
          <i key={i} className={'plate p' + String(w).replace('.', '_')} title={`${w} kg`} />
        ))}
      </span>
      <span className="plates-txt tnum">
        {p.plates.join(' + ')}
        {p.rest > 0 ? ` (+${p.rest} kg short)` : ''}
      </span>
    </div>
  )
}

function Elapsed({ since }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  return <span className="tnum">{fmtClock((now - since) / 1000)}</span>
}

function SetEditor({ ex, defaults, hint, label, saveLabel, onSave, onDelete, onCancel, lastSet, pace, scale }) {
  const [load, setLoad] = useState(defaults.load)
  const [reps, setReps] = useState(defaults.reps)
  const [rir, setRir] = useState(defaults.rir)
  const bw = ex.equip === 'bw'
  let nudge = null
  if (pace) {
    if (pace.setNo === 1 && pace.planned >= 3 && reps >= defaults.reps + 2 && rir <= 1)
      nudge = `Well past the target with little left. Later sets will likely drop, so stop closer to ${defaults.reps} on set 1 next time.`
    else if (rir === 0 && pace.setNo < pace.planned && ex.rest > 0)
      nudge = `0 left before the last set: next rest gets +${ZERO_LEFT_BONUS} s.`
  }
  return (
    <div className="editor">
      <div className="editor-label">
        <span>{label}</span>
        {hint && <span className="hint">{hint}</span>}
      </div>
      {pace && (
        <div className="editor-target tnum">
          Target {repsText(ex, defaults.reps)} reps · stop with {rirText(defaults.rir)} left
          {lastSet && <span className="muted"> · last time {setText(ex, lastSet)}</span>}
        </div>
      )}
      {!bw && (
        <>
          <Stepper
            value={load}
            unit={EQUIP_LABEL[ex.equip]}
            decimals
            onDec={() => setLoad((v) => loadDown(ex, v))}
            onInc={() => setLoad((v) => loadUp(ex, v))}
            onSet={setLoad}
          />
          <Plates ex={ex} load={load} />
        </>
      )}
      <Stepper
        value={reps}
        unit={ex.setup?.includes('per arm') ? 'reps / arm' : 'reps'}
        onDec={() => setReps((v) => Math.max(0, v - 1))}
        onInc={() => setReps((v) => v + 1)}
        onSet={(n) => setReps(Math.round(n))}
      />
      <div className="rir-row">
        <span className="rir-label">Reps left</span>
        {RIR_CHIPS.map((n) => (
          <button key={n} className={'chip' + (rir === n ? ' on' : '')} onClick={() => setRir(n)}>
            {n === 4 ? '4+' : n}
          </button>
        ))}
      </div>
      {scale && (
        <div className="rir-help">
          <b>{rirText(rir)} left</b> on this exercise: {scale[rir]}
        </div>
      )}
      {nudge && <div className="nudge">{nudge}</div>}
      <button className="btn-primary big" onClick={() => onSave({ load: bw ? 0 : load, reps, rir })}>
        {saveLabel}
      </button>
      {(onDelete || onCancel) && (
        <div className="editor-secondary">
          {onCancel && (
            <button className="link" onClick={onCancel}>
              Cancel
            </button>
          )}
          {onDelete && (
            <button className="link danger" onClick={onDelete}>
              Delete set
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// While resting into this exercise, the rest panel stands in for the editor.
function NextSet({ itemKey, restInfo, cue, onForm, children }) {
  const { rest, done } = useRestClock()
  const mine = rest && rest.key === itemKey
  return (
    <div data-rest-target={mine ? '' : undefined}>
      {mine && !done ? <RestPanel next={restInfo} cue={cue} onForm={onForm} /> : children}
    </div>
  )
}

function ExerciseCard({ item, session, expanded, onToggle, onLogged }) {
  const { ex, key, name, plan, history, logged, planned } = item
  const logSet = useStore((s) => s.logSet)
  const updateSet = useStore((s) => s.updateSet)
  const deleteSet = useStore((s) => s.deleteSet)
  const toggleFlag = useStore((s) => s.toggleFlag)
  const setSwap = useStore((s) => s.setSwap)
  const swaps = useStore((s) => s.swaps)
  const [editingId, setEditingId] = useState(null)
  const [extra, setExtra] = useState(false)
  const [swapOpen, setSwapOpen] = useState(false)
  const [customSwap, setCustomSwap] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const guide = formFor(ex, swaps)
  const scale = guide ? effortScale(formKey(ex, swaps)) : null
  const machine = useStore((s) => s.settings.machineNotes?.[formKey(ex, swaps) || name])
  const cardRef = useRef(null)
  const mounted = useRef(false)

  useEffect(() => {
    if (mounted.current && expanded) cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    mounted.current = true
  }, [expanded])

  const done = logged.length >= planned
  const showNew = !done || extra
  const prev = logged[logged.length - 1]
  const { adj, ...defaults } = targetFor(item, prev, session)
  const last = history[0]
  const flagged = session.flags?.[key]
  const toggleWarm = useStore((s) => s.toggleWarm)
  const ramp = logged.length === 0 ? rampSets(ex, defaults.load) : []

  const nextNo = logged.length + 1
  const lastFor = (n) => last?.sets.find((s) => s.setNo === n) || null
  const restInfo = {
    setLabel: nextNo > planned ? `Set ${nextNo} (extra)` : `Set ${nextNo} of ${planned}`,
    target: ex.equip === 'bw' ? `${repsText(ex, defaults.reps)} reps` : `${fmtLoad(ex, defaults.load)} kg × ${repsText(ex, defaults.reps)}`,
    stop: `Stop with ${rirText(defaults.rir)} left`,
    last: lastFor(nextNo) ? `Last time: ${setText(ex, lastFor(nextNo))}` : null,
  }

  const save = (vals) => {
    unlockAudio()
    logSet({ key, exId: ex.id, name, setNo: nextNo, ...vals })
    setExtra(false)
    onLogged(item, nextNo, vals)
  }

  return (
    <div ref={cardRef} className={'card ex-card' + (expanded ? ' open' : '') + (done ? ' done' : '')}>
      <button className="ex-head" onClick={onToggle}>
        {ex.tag && <span className="tag">{ex.tag}</span>}
        <div className="ex-title">
          <div className="ex-name">{name}</div>
          <div className="ex-sub">
            {planned} × {ex.repMin}–{ex.repMax}
            {ex.setup ? ` · ${ex.setup}` : ''}
            {machine ? ` · ${machine}` : ''}
          </div>
        </div>
        <div className="ex-progress">
          {done ? (
            <span className="done-badge">{Icon.check}</span>
          ) : (
            <span className="tnum">
              {logged.length}/{planned}
            </span>
          )}
        </div>
      </button>

      {expanded && (
        <div className="ex-body">
          <div className="ex-meta">
            <span>Rest {ex.rest ? fmtClock(ex.rest) : 'none → partner'}</span>
            <span>RIR {session.deload ? '3' : ex.rir}</span>
            {ex.equip !== 'bw' && (
              <span>
                Target {fmtLoad(ex, plan.load)} × {repsText(ex, plan.reps)}
              </span>
            )}
          </div>
          <div className={'plan-reason' + (plan.calibrate ? ' calibrate' : '')}>{plan.reason}</div>
          {last && (
            <div className="last-line">
              Last · {fmtDate(last.date, { day: 'numeric', month: 'short' })} ·{' '}
              {last.sets.map((s) => `${fmtLoad(ex, s.load)}×${s.reps}`).join(', ')}
            </div>
          )}
          {ex.note && <div className="note">{ex.note}</div>}
          {guide && (
            <button className="cue-line" onClick={() => setFormOpen(true)}>
              <span className="cue-k">Cue</span>
              <span className="cue-txt">{guide.cues[0]}</span>
              <span className="cue-more">Form ›</span>
            </button>
          )}
          {flagged && <div className="flag-note">Elbow flagged. Next time consider the cable / machine version.</div>}
          {ramp.length > 0 && (
            <div className="ramp">
              <div className="ramp-label">Ramp-up to {fmtLoad(ex, defaults.load)} kg · not counted</div>
              <div className="ramp-chips">
                {ramp.map((r, i) => {
                  const id = `${key}:r${i}`
                  return (
                    <button key={id} className={'ramp-chip tnum' + (session.warm?.[id] ? ' on' : '')} onClick={() => toggleWarm(id)}>
                      {ex.equip === 'plates' && r.load === 0 ? 'Empty' : ex.equip === 'barbell' && r.load === barKg(ex) ? 'Bar' : r.load} × {r.reps}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div className="sets">
            {logged.map((s) =>
              editingId === s.id ? (
                <SetEditor
                  key={s.id}
                  ex={ex}
                  defaults={{ load: s.load, reps: s.reps, rir: s.rir }}
                  label={`Edit set ${s.setNo}`}
                  saveLabel="Update set"
                  onSave={(vals) => {
                    updateSet(s.id, vals)
                    setEditingId(null)
                  }}
                  onDelete={() => {
                    deleteSet(s.id)
                    setEditingId(null)
                  }}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <button key={s.id} className="set-row logged" onClick={() => setEditingId(s.id)}>
                  <span className="set-no">{s.setNo}</span>
                  <span className="set-main tnum">
                    {ex.equip === 'bw' ? 'BW' : `${s.load} kg`} × {s.reps}
                  </span>
                  <span className="set-rir">RIR {s.rir === 4 ? '4+' : s.rir}</span>
                  <span className="set-check">{Icon.check}</span>
                </button>
              )
            )}
            {showNew && !editingId && (
              <NextSet
                itemKey={key}
                restInfo={restInfo}
                cue={guide?.cues[nextNo % guide.cues.length]}
                onForm={() => setFormOpen(true)}
              >
                <SetEditor
                  key={`${key}-${logged.length}-${prev?.id || 'first'}-${plan.load}`}
                  ex={ex}
                  defaults={defaults}
                  hint={adj?.hint}
                  label={`Set ${nextNo}${nextNo > planned ? ' (extra)' : ` of ${planned}`}`}
                  saveLabel="Log set"
                  onSave={save}
                  onCancel={extra ? () => setExtra(false) : null}
                  lastSet={lastFor(nextNo)}
                  pace={{ setNo: nextNo, planned }}
                  scale={scale}
                />
              </NextSet>
            )}
            {Array.from({ length: Math.max(0, planned - logged.length - 1) }).map((_, i) => {
              const n = logged.length + 2 + i
              const l = lastFor(n)
              return (
                <div key={i} className="set-row pending">
                  <span className="set-no">{n}</span>
                  <span className="set-main">
                    {ex.repMin}–{ex.repMax} reps
                  </span>
                  {l && <span className="set-last tnum">last {ex.equip === 'bw' ? '' : `${fmtLoad(ex, l.load)}×`}{l.reps}</span>}
                </div>
              )
            })}
          </div>

          <div className="ex-actions">
            <button className="pill" onClick={() => setFormOpen(true)}>
              Form
            </button>
            <button className="pill" onClick={() => setSwapOpen(true)}>
              Swap
            </button>
            <button className={'pill' + (flagged ? ' warn' : '')} onClick={() => toggleFlag(key)}>
              {flagged ? 'Elbow flagged' : 'Elbow'}
            </button>
            {done && !extra && (
              <button className="pill" onClick={() => setExtra(true)}>
                + Set
              </button>
            )}
          </div>
        </div>
      )}

      {formOpen && <FormSheet name={name} guide={guide} demo={demoFor(formKey(ex, swaps))} photo={photoFor(formKey(ex, swaps))} scale={scale} targetRir={defaults.rir} ex={swaps[ex.id] ? null : ex} noteKey={formKey(ex, swaps) || name} onClose={() => setFormOpen(false)} />}

      {swapOpen && (
        <Sheet title="Machine taken? Swap" onClose={() => setSwapOpen(false)}>
          <p className="muted small">Weights and history are tracked separately for each swap.</p>
          {swaps[ex.id] && (
            <button
              className="list-btn"
              onClick={() => {
                setSwap(ex.id, null)
                setSwapOpen(false)
              }}
            >
              Back to original: <b>{ex.name}</b>
            </button>
          )}
          {(SWAPS[ex.id] || []).map((s) => (
            <button
              key={s}
              className={'list-btn' + (swaps[ex.id] === s ? ' on' : '')}
              onClick={() => {
                setSwap(ex.id, s)
                setSwapOpen(false)
              }}
            >
              {s}
            </button>
          ))}
          <div className="custom-swap">
            <input placeholder="Other exercise…" value={customSwap} onChange={(e) => setCustomSwap(e.target.value)} />
            <button
              className="btn-primary"
              disabled={!customSwap.trim()}
              onClick={() => {
                setSwap(ex.id, customSwap.trim())
                setCustomSwap('')
                setSwapOpen(false)
              }}
            >
              Use
            </button>
          </div>
        </Sheet>
      )}
    </div>
  )
}

export default function Workout({ session, onExit }) {
  const sessions = useStore((s) => s.sessions)
  const swaps = useStore((s) => s.swaps)
  const startRest = useStore((s) => s.startRest)
  const clearRest = useStore((s) => s.clearRest)
  const finishSession = useStore((s) => s.finishSession)
  const discardSession = useStore((s) => s.discardSession)
  const toggleWarm = useStore((s) => s.toggleWarm)
  const setCardio = useStore((s) => s.setCardio)
  const updateCardio = useStore((s) => s.updateCardio)
  const sleep = useStore((s) => s.sleep[session.date])
  const [expandedId, setExpandedId] = useState(null)
  const [warmOpen, setWarmOpen] = useState(session.sets.length === 0)
  const [finishOpen, setFinishOpen] = useState(false)
  const day = dayById(session.dayId)
  const mode = useStore((s) => voiceMode(s.settings.voice))
  const [voiceOpen, setVoiceOpen] = useState(false)
  useWakeLock(true)

  useEffect(() => {
    if (session.sets.length === 0 && Date.now() - session.startedAt < 5000)
      say(`Day ${day.num}, ${day.title}. Start with the warm-up: ${day.warmup[0]}.`, { full: true })
  }, [])

  const items = useMemo(
    () =>
      day.exercises.map((ex) => {
        const { key, history, plan, planned } = exercisePlan(ex, sessions, swaps, {
          deload: session.deload,
          returning: session.returning,
          excludeId: session.id,
        })
        return {
          ex,
          key,
          name: exName(ex, swaps),
          history,
          plan,
          logged: session.sets.filter((s) => s.key === key).sort((a, b) => a.setNo - b.setNo),
          planned,
        }
      }),
    [day, swaps, sessions, session]
  )

  const current = items.find((it) => it.logged.length < it.planned)
  const openId = expandedId ?? current?.ex.id

  const onLogged = (item, setNo, vals) => {
    const { ex } = item
    const pair = ex.next && items.find((it) => it.ex.id === ex.next)
    const partner = pair && pair.logged.length < pair.planned ? pair : null
    const leader = items.find((it) => it.ex.next === ex.id)
    const thisDone = setNo >= item.planned
    setWarmOpen(false)

    if (partner) {
      clearRest()
      setExpandedId(partner.ex.id)
      const pNo = partner.logged.length + 1
      const t = spokenTarget(partner, pNo, targetFor(partner, partner.logged[partner.logged.length - 1], session), true)
      say(`Now ${voiceMode() === 'full' ? t.next : t.short}`)
      return
    }
    let next = null
    let nextNo = 1
    if (leader && leader.logged.length < leader.planned) {
      setExpandedId(leader.ex.id)
      next = leader
      nextNo = leader.logged.length + 1
    } else if (!thisDone) {
      setExpandedId(ex.id)
      next = item
      nextNo = setNo + 1
    } else {
      setExpandedId(null)
      next = items.find((it) => it.ex.id !== ex.id && it.logged.length < it.planned) || null
      nextNo = next ? next.logged.length + 1 : 1
    }
    const rest = ex.rest || pair?.ex.rest || 0
    const bonus = vals?.rir === 0 && rest > 0 ? ZERO_LEFT_BONUS : 0
    const cardioNext = day.finisher && !session.cardio
    const doneText = cardioNext ? 'Last set done. Treadmill 4×4 next.' : 'Last set done. Finish when ready.'
    const label = next ? `${next.ex.tag ? next.ex.tag + ' ' : ''}${next.name} · set ${nextNo}` : doneText
    let speech = { next: doneText, short: cardioNext ? 'Last set done. Treadmill next.' : 'Last set done.' }
    if (next) {
      const prev = next === item ? vals : next.logged[next.logged.length - 1]
      const guide = formFor(next.ex, swaps)
      speech = {
        ...spokenTarget(next, nextNo, targetFor(next, prev, session), next !== item),
        cue: guide ? guide.cues[nextNo % guide.cues.length] : null,
      }
    }
    if (rest > 0) startRest(rest + bonus, label, { key: next?.key ?? null, bonus, speech })
  }

  const totalSets = items.reduce((a, it) => a + it.planned, 0)
  const doneSets = session.sets.length
  const volume = session.sets.reduce((a, s) => a + s.load * s.reps, 0)

  return (
    <div className="screen workout">
      <header className="wk-header">
        <div>
          <div className="eyebrow">
            Day {day.num} · <Elapsed since={session.startedAt} />
          </div>
          <h1 className="wk-title">{day.title}</h1>
        </div>
        <div className="wk-head-actions">
          {voiceSupported() && (
            <button
              className={'voice-btn' + (mode !== 'off' ? ' on' : '')}
              aria-label={`Voice coach: ${mode}`}
              onClick={() => setVoiceOpen(true)}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 9v6h4l5 4V5L8 9H4z" />
                {mode === 'off' ? (
                  <path d="M17 9l5 6M22 9l-5 6" />
                ) : mode === 'full' ? (
                  <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
                ) : (
                  <path d="M16.5 8.5a5 5 0 0 1 0 7" />
                )}
              </svg>
            </button>
          )}
          <button className="btn-finish" onClick={() => setFinishOpen(true)}>
            Finish
          </button>
        </div>
      </header>
      <div className="wk-progress">
        <div className="wk-progress-fill" style={{ width: `${Math.min(100, (doneSets / totalSets) * 100)}%` }} />
      </div>

      {session.deload && <div className="banner">Deload week: same weights, half the sets, stop at 3 reps left.</div>}
      {sleep?.hours != null && sleep.hours < 6 && (
        <div className="banner">Short sleep ({sleep.hours} h): stop every set at 2–3 reps left, no extra sets today.</div>
      )}

      <div className="card warm">
        <button className="warm-head" onClick={() => setWarmOpen((v) => !v)}>
          <span>
            Warm-up{' '}
            <span className="muted tnum">
              {day.warmup.filter((_, i) => session.warm?.['w' + i]).length}/{day.warmup.length}
            </span>
          </span>
          <span className="muted">{warmOpen ? 'Hide' : 'Show'}</span>
        </button>
        {warmOpen && (
          <div className="warm-list">
            {day.warmup.map((w, i) => (
              <button key={w} className={'warm-item' + (session.warm?.['w' + i] ? ' on' : '')} onClick={() => toggleWarm('w' + i)}>
                <span className="tick">{session.warm?.['w' + i] && Icon.check}</span>
                {w}
              </button>
            ))}
            <div className="muted small">Ramp-up sets for the main lifts are inside each exercise.</div>
          </div>
        )}
      </div>

      {items.map((it) => (
        <ExerciseCard
          key={it.key}
          item={it}
          session={session}
          expanded={openId === it.ex.id}
          onToggle={() => setExpandedId(openId === it.ex.id ? '__none' : it.ex.id)}
          onLogged={onLogged}
        />
      ))}

      {day.finisher && <CardioCard session={session} />}

      <button className="btn-primary big finish-bottom" onClick={() => setFinishOpen(true)}>
        Finish workout
      </button>

      {voiceOpen && <VoiceSheet onClose={() => setVoiceOpen(false)} />}

      {finishOpen && (
        <Sheet title="Finish workout?" onClose={() => setFinishOpen(false)}>
          <div className="summary-grid">
            <div>
              <div className="big-num tnum">
                {doneSets}
                <span className="unit">/{totalSets}</span>
              </div>
              <div className="muted small">sets</div>
            </div>
            <div>
              <div className="big-num tnum">{fmtDuration(Date.now() - session.startedAt)}</div>
              <div className="muted small">duration</div>
            </div>
            <div>
              <div className="big-num tnum">{Math.round(volume).toLocaleString()}</div>
              <div className="muted small">kg volume</div>
            </div>
          </div>
          {day.finisher && !session.cardio?.endedAt && !session.cardio?.skipped && (
            <div className="nudge">
              {session.cardio?.startedAt ? 'The treadmill 4×4 is still running.' : 'Treadmill 4×4 not done yet. It sits below the last exercise.'}
            </div>
          )}
          <button
            className="btn-primary big"
            onClick={() => {
              const c = session.cardio
              let rounds = c?.roundsDone || 0
              if (c?.startedAt && !c.endedAt) {
                rounds = hardDone(cardioClock(c))
                if (rounds) updateCardio({ endedAt: Date.now(), roundsDone: rounds, pausedAt: null })
                else setCardio(null)
              }
              const saved = doneSets > 0 || rounds > 0
              finishSession()
              onExit(saved ? 'Workout saved' : null, saved ? session.id : null)
            }}
          >
            Save workout
          </button>
          <button className="btn-secondary" onClick={() => setFinishOpen(false)}>
            Keep going
          </button>
          <button
            className="link danger center"
            onClick={() => {
              if (confirm('Discard this workout and all its sets?')) {
                discardSession()
                onExit('Workout discarded')
              }
            }}
          >
            Discard workout
          </button>
        </Sheet>
      )}
    </div>
  )
}
