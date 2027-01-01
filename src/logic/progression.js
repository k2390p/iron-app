import { barKg } from './plates.js'

const DB_STEPS = [
  1, 2, 2.5, 3, 4, 5, 6, 7, 7.5, 8, 9, 10, 12.5, 15, 17.5, 20, 22.5, 25, 27.5, 30, 32.5, 35, 37.5, 40,
  42.5, 45, 47.5, 50,
]

const stepSize = (ex) => (ex.equip === 'plates' ? 5 : 2.5)

export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export const exKey = (ex, swaps) => (swaps[ex.id] ? `${ex.id}~${slug(swaps[ex.id])}` : ex.id)

export const exName = (ex, swaps) => swaps[ex.id] || ex.name

export const loadUp = (ex, load) => {
  if (ex.equip === 'bw') return load
  if (ex.equip === 'db') return DB_STEPS.find((s) => s > load) ?? load + 2.5
  return +(load + stepSize(ex)).toFixed(2)
}

export const loadDown = (ex, load) => {
  if (ex.equip === 'bw') return load
  if (ex.equip === 'db') return [...DB_STEPS].reverse().find((s) => s < load) ?? Math.max(0, load - 1)
  return Math.max(0, +(load - stepSize(ex)).toFixed(2))
}

export const roundLoad = (ex, load, dir = 'nearest') => {
  if (ex.equip === 'bw') return load
  if (ex.equip === 'db') {
    const sorted = [...DB_STEPS].sort((a, b) => Math.abs(a - load) - Math.abs(b - load))
    let best = sorted[0]
    if (dir === 'down' && best > load) best = loadDown(ex, best)
    if (dir === 'up' && best < load) best = loadUp(ex, best)
    return best
  }
  const step = stepSize(ex)
  const fn = dir === 'down' ? Math.floor : dir === 'up' ? Math.ceil : Math.round
  return fn(load / step) * step
}

export const e1rm = (load, reps, rir = 0) => (load > 0 ? load * (1 + (reps + (rir ?? 0)) / 30) : 0)

export function historyFor(sessions, key, excludeId) {
  return sessions
    .filter((s) => s.id !== excludeId && s.endedAt)
    .map((s) => ({
      id: s.id,
      date: s.date,
      startedAt: s.startedAt,
      sets: s.sets.filter((x) => x.key === key).sort((a, b) => a.setNo - b.setNo),
    }))
    .filter((h) => h.sets.length)
    .sort((a, b) => b.startedAt - a.startedAt)
}

const belowRange = (ex, sess) =>
  sess && sess.sets.filter((s) => s.reps < ex.repMin).length >= Math.ceil(sess.sets.length / 2)

// Plan for the next session of an exercise, based on what was logged last time.
export function planFor(ex, history, swapped) {
  const last = history[0]
  if (!last) {
    return {
      load: swapped ? 0 : ex.start,
      reps: ex.repMin,
      calibrate: true,
      reason: swapped
        ? 'New exercise. Pick a weight you could do for ~3 more reps.'
        : 'First time. Calibrate: stop with ~3 reps left, adjust after set 1.',
    }
  }
  const top = Math.max(...last.sets.map((s) => s.load))
  const working = last.sets.filter((s) => s.load === top)
  const minReps = Math.min(...working.map((s) => s.reps))
  // Sets before a mid-session bump were lighter calibration sets, so they
  // shouldn't block a load increase.
  const bumpedUp = working.length >= 2 && last.sets.every((s) => s.load === top || s.setNo < working[0].setNo)
  const enoughSets = bumpedUp || working.length >= Math.min(ex.sets, last.sets.length)

  // Effort far off target → re-map the load to measured strength instead of
  // creeping one plate at a time. "4+" counts as 4, so jumps stay conservative.
  if (ex.equip !== 'bw' && !ex.repsFirst) {
    const target = ex.rirDefault
    const gap = last.sets.reduce((a, s) => a + (Math.min(s.rir ?? target, 4) - target), 0) / last.sets.length
    const tooEasy = gap >= 1.5
    const tooHard = minReps <= ex.repMin - 3
    if (tooEasy || tooHard) {
      const best = Math.max(...last.sets.map((s) => e1rm(s.load, s.reps, Math.min(s.rir ?? target, 4))))
      const ideal = best / (1 + (ex.repMin + target) / 30)
      const capped = Math.min(Math.max(ideal, top * 0.85), top * 1.15)
      const load = roundLoad(ex, capped, 'down')
      if (tooEasy && load > top)
        return {
          load,
          reps: ex.repMin,
          reason: `Last time had ~${gap.toFixed(1)} extra reps in reserve. Re-mapped to your strength: ${load} kg × ${ex.repMin}.`,
        }
      if (tooHard && load < top)
        return {
          load,
          reps: ex.repMin,
          reason: `Last time was well below range. Re-mapped to ${load} kg × ${ex.repMin}.`,
        }
    }
  }

  // Dropped weight mid-session → the top set was too heavy. Start from the
  // best set's strength instead of repeating the top weight.
  const lastLoad = last.sets[last.sets.length - 1].load
  if (ex.equip !== 'bw' && !ex.repsFirst && lastLoad < top) {
    const target = ex.rirDefault
    const best = Math.max(...last.sets.map((s) => e1rm(s.load, s.reps, Math.min(s.rir ?? target, 4))))
    const ideal = best / (1 + (ex.repMin + target) / 30)
    const load = roundLoad(ex, Math.min(Math.max(ideal, top * 0.85), top), 'down')
    if (load < top)
      return {
        load,
        reps: ex.repMin,
        reason: `Last time you dropped from ${top} to ${lastLoad} kg. Start at ${load} kg and build reps.`,
      }
  }

  if (enoughSets && minReps >= ex.repMax) {
    return {
      load: loadUp(ex, top),
      reps: ex.repMin,
      reason: `Hit ${ex.repMax} on every set last time. Go up.`,
    }
  }
  if (belowRange(ex, last) && belowRange(ex, history[1])) {
    return {
      load: roundLoad(ex, top * 0.92, 'down'),
      reps: ex.repMin,
      reason: 'Below range twice. Drop ~8% and build back.',
    }
  }
  const target = Math.min(ex.repMax, Math.max(ex.repMin, minReps + 1))
  return {
    load: top,
    reps: target,
    reason: `Same weight. Beat last time: aim ${target}+ reps.`,
  }
}

// Reps are a floor, not a stop point: below the top of the range you keep
// going until the reps-left target.
export const repsText = (ex, reps) => (reps < ex.repMax ? `${reps}+` : `${reps}`)

export const targetRir = (ex, plan, deload) => (plan.calibrate || deload ? 3 : ex.rirDefault)

export function exercisePlan(ex, sessions, swaps, { deload, returning, excludeId } = {}) {
  const key = exKey(ex, swaps)
  const history = historyFor(sessions, key, excludeId)
  let plan = planFor(ex, history, !!swaps[ex.id])
  let planned = deload ? Math.ceil(ex.sets / 2) : ex.sets
  if (returning && !deload && history.length) {
    plan = {
      ...plan,
      load: roundLoad(ex, plan.load * returning.factor, 'down'),
      reason: `Back after ${returning.gap} days: ${Math.round(returning.factor * 100)}% weight, one set fewer. Stop with 2–3 reps left.`,
    }
    planned = Math.max(2, planned - 1)
  }
  return { key, history, plan, planned }
}

// In-session autoregulation from the previous set.
export function adjustAfterSet(ex, prev, plan) {
  if (ex.equip === 'bw') return { load: prev.load, reps: plan.reps, hint: null }
  const effort = prev.reps + (prev.rir ?? 0)
  if (prev.reps >= ex.repMin && (prev.rir >= 4 || effort >= ex.repMax + 4)) {
    if (ex.repsFirst) return { load: prev.load, reps: Math.min(ex.repMax, prev.reps + 1), hint: 'Easy. Add reps first.' }
    const up = Math.max(loadUp(ex, prev.load), roundLoad(ex, prev.load * 1.075, 'nearest'))
    return { load: up, reps: ex.repMin, hint: 'Too easy. Heavier this set.' }
  }
  if (prev.reps < ex.repMin - 1 || (prev.reps < ex.repMin && prev.rir <= 1)) {
    const down = Math.min(loadDown(ex, prev.load), roundLoad(ex, prev.load * 0.925, 'nearest'))
    return { load: down, reps: ex.repMin, hint: 'Below range. Lighter this set.' }
  }
  return {
    load: prev.load,
    reps: Math.min(ex.repMax, Math.max(ex.repMin, prev.reps)),
    hint: null,
  }
}

export const fmtLoad = (ex, load) => (ex.equip === 'bw' ? 'BW' : `${+load}`)

const RAMPS = {
  heavy: [[0.5, 8], [0.7, 5], [0.85, 2]],
  medium: [[0.5, 10], [0.75, 6]],
  light: [[0.5, 10]],
}

// Ramp-up sets toward today's working weight. Logged as ticks only — never
// counted as working sets, volume or e1RM.
export function rampSets(ex, workLoad) {
  if (!ex.ramp || !workLoad) return []
  const steps = RAMPS[ex.ramp].map(([pct, reps]) => ({ load: roundLoad(ex, workLoad * pct, 'down'), reps }))
  if (ex.ramp === 'heavy' && ex.equip === 'barbell') steps.unshift({ load: barKg(ex), reps: 10 })
  if (ex.ramp === 'heavy' && ex.equip === 'plates') steps.unshift({ load: 0, reps: 10 })
  const out = []
  for (const s of steps) {
    const load = ex.equip === 'barbell' ? Math.max(barKg(ex), s.load) : s.load
    if (load >= workLoad || out.some((o) => o.load === load)) continue
    out.push({ ...s, load })
  }
  return out
}
