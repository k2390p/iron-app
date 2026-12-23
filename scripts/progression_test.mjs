import { planFor, adjustAfterSet } from '../src/logic/progression.js'
import { exById } from '../src/data/program.js'

const incline = exById('incline-bb-press')
const lateral = exById('db-lateral')
const sess = (sets) => ({ date: '2026-12-23', startedAt: 1, sets: sets.map(([load, reps, rir], i) => ({ load, reps, rir, setNo: i + 1 })) })
const show = (label, p) => console.log(label.padEnd(46), '→', `${p.load} × ${p.reps}`, '|', p.reason)

show('Incline: 4×(50×8) all RIR 4+', planFor(incline, [sess([[50, 8, 4], [50, 8, 4], [50, 8, 4], [50, 8, 4]])]))
show('Incline: 4×(50×8) RIR 3,3,2,2', planFor(incline, [sess([[50, 8, 3], [50, 8, 3], [50, 8, 2], [50, 8, 2]])]))
show('Incline: 50×8,8,7,6 at RIR 2', planFor(incline, [sess([[50, 8, 2], [50, 8, 2], [50, 7, 2], [50, 6, 1]])]))
show('Incline: took in-session jump 50→55', planFor(incline, [sess([[50, 8, 4], [55, 7, 2], [55, 6, 2], [55, 6, 1]])]))
show('Incline: way too heavy 50×3,3,2', planFor(incline, [sess([[50, 3, 0], [50, 3, 0], [50, 2, 0]])]))
show('Lateral 7.5: 4×15 RIR 3 (reps-first)', planFor(lateral, [sess([[7.5, 15, 3], [7.5, 15, 3], [7.5, 15, 3], [7.5, 15, 3]])]))
show('Lateral 7.5: 4×20', planFor(lateral, [sess([[7.5, 20, 1], [7.5, 20, 1], [7.5, 20, 0], [7.5, 20, 0]])]))
const p = planFor(incline, [])
console.log('In-session after 50×8 @4+:'.padEnd(46), '→', adjustAfterSet(incline, { load: 50, reps: 8, rir: 4 }, p))
