import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '../store'
import { dayById, SWAPS, EQUIP_LABEL } from '../data/program'
import { historyFor, planFor, adjustAfterSet, exKey, exName, loadUp, loadDown, fmtLoad, rampSets, roundLoad } from '../logic/progression'
import { fmtClock, fmtDate, fmtDuration } from '../logic/dates'
import { unlockAudio, useWakeLock } from '../logic/device'
import { Stepper, Sheet, Icon } from '../components/ui'

const RIR_CHIPS = [0, 1, 2, 3, 4]

function Elapsed({ since }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  return <span className="tnum">{fmtClock((now - since) / 1000)}</span>
}

function SetEditor({ ex, defaults, hint, label, saveLabel, onSave, onDelete, onCancel }) {
  const [load, setLoad] = useState(defaults.load)
  const [reps, setReps] = useState(defaults.reps)
  const [rir, setRir] = useState(defaults.rir)
  const bw = ex.equip === 'bw'
  return (
    <div className="editor">
      <div className="editor-label">
        <span>{label}</span>
        {hint && <span className="hint">{hint}</span>}
      </div>
      {!bw && (
        <Stepper
          value={load}
          unit={EQUIP_LABEL[ex.equip]}
          decimals
          onDec={() => setLoad((v) => loadDown(ex, v))}
          onInc={() => setLoad((v) => loadUp(ex, v))}
          onSet={setLoad}
        />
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
  const cardRef = useRef(null)
  const mounted = useRef(false)

  useEffect(() => {
    if (mounted.current && expanded) cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    mounted.current = true
  }, [expanded])

  const done = logged.length >= planned
  const showNew = !done || extra
  const prev = logged[logged.length - 1]
  const adj = prev ? adjustAfterSet(ex, prev, plan) : null
  const rirDefault = plan.calibrate || session.deload ? 3 : ex.rirDefault
  const defaults = adj
    ? { load: adj.load, reps: adj.reps, rir: rirDefault }
    : { load: plan.load, reps: plan.reps, rir: rirDefault }
  const last = history[0]
  const flagged = session.flags?.[key]
  const toggleWarm = useStore((s) => s.toggleWarm)
  const ramp = logged.length === 0 ? rampSets(ex, defaults.load) : []

  const save = (vals) => {
    unlockAudio()
    logSet({ key, exId: ex.id, name, setNo: logged.length + 1, ...vals })
    setExtra(false)
    onLogged(item, logged.length + 1)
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
                Target {fmtLoad(ex, plan.load)} × {plan.reps}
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
          {flagged && <div className="flag-note">Elbow flagged. Next time consider the cable / machine version.</div>}
          {ramp.length > 0 && (
            <div className="ramp">
              <div className="ramp-label">Ramp-up to {fmtLoad(ex, defaults.load)} kg · not counted</div>
              <div className="ramp-chips">
                {ramp.map((r, i) => {
                  const id = `${key}:r${i}`
                  return (
                    <button key={id} className={'ramp-chip tnum' + (session.warm?.[id] ? ' on' : '')} onClick={() => toggleWarm(id)}>
                      {ex.equip === 'plates' && r.load === 0 ? 'Empty' : ex.equip === 'barbell' && r.load === 20 ? 'Bar' : r.load} × {r.reps}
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
              <SetEditor
                key={`${key}-${logged.length}-${prev?.id || 'first'}-${plan.load}`}
                ex={ex}
                defaults={defaults}
                hint={adj?.hint}
                label={`Set ${logged.length + 1}${logged.length + 1 > planned ? ' (extra)' : ` of ${planned}`}`}
                saveLabel="Log set"
                onSave={save}
                onCancel={extra ? () => setExtra(false) : null}
              />
            )}
            {Array.from({ length: Math.max(0, planned - logged.length - 1) }).map((_, i) => (
              <div key={i} className="set-row pending">
                <span className="set-no">{logged.length + 2 + i}</span>
                <span className="set-main">
                  {ex.repMin}–{ex.repMax} reps
                </span>
              </div>
            ))}
          </div>

          <div className="ex-actions">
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
  const sleep = useStore((s) => s.sleep[session.date])
  const [expandedId, setExpandedId] = useState(null)
  const [warmOpen, setWarmOpen] = useState(session.sets.length === 0)
  const [finishOpen, setFinishOpen] = useState(false)
  const day = dayById(session.dayId)
  useWakeLock(true)

  const items = useMemo(
    () =>
      day.exercises.map((ex) => {
        const key = exKey(ex, swaps)
        const history = historyFor(sessions, key, session.id)
        let plan = planFor(ex, history, !!swaps[ex.id])
        let planned = session.deload ? Math.ceil(ex.sets / 2) : ex.sets
        const back = session.returning
        if (back && !session.deload && history.length) {
          plan = {
            ...plan,
            load: roundLoad(ex, plan.load * back.factor, 'down'),
            reason: `Back after ${back.gap} days: ${Math.round(back.factor * 100)}% weight, one set fewer. Stop with 2–3 reps left.`,
          }
          planned = Math.max(2, planned - 1)
        }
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

  const onLogged = (item, setNo) => {
    const { ex, name } = item
    const partner = ex.next && items.find((it) => it.ex.id === ex.next)
    const leader = items.find((it) => it.ex.next === ex.id)
    const thisDone = setNo >= item.planned
    setWarmOpen(false)

    if (partner) {
      clearRest()
      setExpandedId(partner.ex.id)
      return
    }
    let nextLabel
    if (leader && leader.logged.length < leader.planned) {
      setExpandedId(leader.ex.id)
      nextLabel = `Next: ${leader.ex.tag} ${leader.name}`
    } else if (!thisDone) {
      setExpandedId(ex.id)
      nextLabel = `Next: ${name} · set ${setNo + 1}`
    } else {
      setExpandedId(null)
      const nxt = items.find((it) => it.ex.id !== ex.id && it.logged.length < it.planned)
      nextLabel = nxt ? `Next: ${nxt.name}` : 'Last set done. Finish when ready.'
    }
    if (ex.rest > 0) startRest(ex.rest, nextLabel)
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
        <button className="btn-finish" onClick={() => setFinishOpen(true)}>
          Finish
        </button>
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

      <button className="btn-primary big finish-bottom" onClick={() => setFinishOpen(true)}>
        Finish workout
      </button>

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
          <button
            className="btn-primary big"
            onClick={() => {
              finishSession()
              onExit(doneSets ? 'Workout saved' : null)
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
