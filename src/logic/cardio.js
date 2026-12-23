import { FINISHER as F } from '../data/program'

const pastCardio = (sessions, session) =>
  sessions
    .filter((s) => s.id !== session.id && s.cardio?.endedAt && s.cardio.roundsDone > 0)
    .sort((a, b) => a.startedAt - b.startedAt)

// Rounds and hard-block settings for today, moved by how the last one felt.
export function cardioPlan(sessions, session) {
  const past = pastCardio(sessions, session)
  const last = past[past.length - 1]?.cardio || null
  let rounds = 4
  let why = null
  if (session.deload) {
    rounds = 2
    why = 'Deload week: 2 rounds at the same pace.'
  } else if (session.returning) {
    rounds = 3
    why = 'Back after a break: 3 rounds.'
  } else if (past.length < 2) {
    rounds = 3
    why = 'First two sessions: 3 rounds while you learn the pace.'
  }

  let speed = last?.speed ?? F.start.speed
  let incline = last?.incline ?? F.start.incline
  let adj = null
  if (last?.feel === 'easy') {
    if (incline < F.maxIncline) incline += 1
    else speed = +(speed + 0.5).toFixed(1)
    adj = 'Last time felt easy, so the hard blocks are a step harder.'
  } else if (last?.feel === 'hard') {
    incline = Math.max(F.minIncline, incline - 1)
    adj = 'Last time you had to slow down, so the incline is 1% lower.'
  }
  return { rounds, speed, incline, last, why, adj }
}

export function phasesFor(rounds) {
  const out = [{ kind: 'warm', sec: F.warm, round: 0 }]
  for (let r = 1; r <= rounds; r++) {
    out.push({ kind: 'hard', sec: F.hard, round: r })
    out.push({ kind: r === rounds ? 'cool' : 'easy', sec: F.easy, round: r })
  }
  return out
}

export const cardioMinutes = (rounds) => Math.round(phasesFor(rounds).reduce((a, p) => a + p.sec, 0) / 60)

export function cardioClock(c, now = Date.now()) {
  const phases = phasesFor(c.rounds)
  const total = phases.reduce((a, p) => a + p.sec, 0)
  const elapsed = Math.max(0, ((c.pausedAt ?? now) - c.startedAt - (c.pausedMs || 0)) / 1000)
  let t = 0
  for (let i = 0; i < phases.length; i++) {
    if (elapsed < t + phases[i].sec) return { phases, i, phase: phases[i], remaining: t + phases[i].sec - elapsed, elapsed, total }
    t += phases[i].sec
  }
  return { phases, i: phases.length, phase: null, remaining: 0, elapsed, total, over: true }
}

export const hardDone = (clock) => clock.phases.slice(0, clock.i).filter((p) => p.kind === 'hard').length

export const settingFor = (c, kind) =>
  kind === 'hard' ? { speed: c.speed, incline: c.incline } : kind === 'warm' ? F.warmSet : F.easySet

export const settingText = ({ speed, incline }) => `${incline}% · ${speed} km/h`

// Spoken at the start of each block. Key mode gets just the round and the
// treadmill numbers; full mode adds the block length and the effort target.
export function phaseSpeech(c, phase, full) {
  const s = settingFor(c, phase.kind)
  const machine = `Incline ${s.incline}, speed ${s.speed}.`
  if (phase.kind === 'warm') return `Warm-up, 3 minutes. ${machine}`
  if (phase.kind === 'hard')
    return full
      ? `Round ${phase.round} of ${c.rounds}. Hard for 4 minutes. ${machine} Aim for ${F.hr} heart rate.`
      : `Round ${phase.round} of ${c.rounds}. Hard. ${machine}`
  if (phase.kind === 'cool') return `Last round done. Cool down. ${machine}`
  return full ? `Easy for 3 minutes. ${machine} Breathe.` : `Easy. ${machine}`
}
