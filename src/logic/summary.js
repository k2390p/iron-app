import { e1rm } from './progression.js'

const est = (s) => e1rm(s.load, s.reps, 0)

// Summary of a finished session against everything logged before it.
export function sessionSummary(session, sessions) {
  const prior = sessions.filter((s) => s.id !== session.id && s.endedAt && s.startedAt < session.startedAt)
  const lastSameDay = [...prior].reverse().find((s) => s.dayId === session.dayId)
  const volume = (s) => s.sets.reduce((a, x) => a + x.load * x.reps, 0)

  const keys = [...new Set(session.sets.map((s) => s.key))]
  const exercises = keys.map((key) => {
    const sets = session.sets.filter((s) => s.key === key).sort((a, b) => a.setNo - b.setNo)
    const top = sets.reduce((b, s) => (est(s) > est(b) ? s : b), sets[0])
    const before = prior.flatMap((p) => p.sets.filter((s) => s.key === key))
    const lastSets = lastSameDay?.sets.filter((s) => s.key === key) || []
    const lastTop = lastSets.length ? lastSets.reduce((b, s) => (est(s) > est(b) ? s : b), lastSets[0]) : null
    const prs = []
    if (before.length) {
      const bestEst = Math.max(...before.map(est))
      const bestLoad = Math.max(...before.map((s) => s.load))
      if (top.load > bestLoad) prs.push(`Heaviest ever: ${top.load} kg`)
      else if (est(top) > bestEst + 0.01) {
        const repsAtLoad = Math.max(0, ...before.filter((s) => s.load === top.load).map((s) => s.reps))
        prs.push(repsAtLoad && top.reps > repsAtLoad ? `Rep record: ${top.load} kg × ${top.reps}` : `Strength record: ${top.load} × ${top.reps}`)
      }
    }
    let change = null
    if (lastTop) {
      if (top.load > lastTop.load) change = `+${+(top.load - lastTop.load).toFixed(2)} kg`
      else if (top.load === lastTop.load && top.reps !== lastTop.reps)
        change = `${top.reps > lastTop.reps ? '+' : ''}${top.reps - lastTop.reps} reps`
      else if (top.load < lastTop.load) change = `${+(top.load - lastTop.load).toFixed(2)} kg`
      else change = 'same'
    }
    return { key, name: sets[0].name, sets: sets.length, top, prs, change, first: !before.length }
  })

  return {
    duration: (session.endedAt || Date.now()) - session.startedAt,
    sets: session.sets.length,
    volume: volume(session),
    lastVolume: lastSameDay ? volume(lastSameDay) : null,
    exercises,
    prs: exercises.flatMap((e) => e.prs.map((p) => ({ name: e.name, text: p }))),
    first: !prior.length,
  }
}
