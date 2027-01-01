import { DAYS } from '../data/program.js'
import { addDays, daysBetween, parseDate } from './dates.js'
import { weekStart } from './schedule.js'

export const PROGRAM_START = '2026-12-23'

export const MUSCLES = {
  chest: ['incline-bb-press', 'flat-db-press', 'pec-deck', 'incline-db-press', 'cable-fly'],
  back: ['cs-row', 'pulldown-neutral', 'pulldown-wide', 'db-row', 'cable-row', 'cs-row-pump'],
  'side delts': ['db-lateral', 'leanaway-lateral', 'seated-lateral'],
  'front delts': ['seated-db-press', 'machine-press'],
  'rear delts': ['rev-pec-deck', 'rear-delt-deck'],
  biceps: ['incline-db-curl', 'hammer-curl', 'cable-curl', 'bayesian-curl'],
  triceps: ['rope-pushdown', 'oh-ext', 'pushdown-pump', 'oh-ext-pump'],
  quads: ['smith-squat', 'leg-press', 'leg-ext', 'leg-press-high', 'leg-ext-2'],
  'hams + glutes': ['rdl', 'hip-thrust', 'leg-curl', 'leg-curl-2'],
  calves: ['calf-lp', 'seated-calf'],
  abs: ['cable-crunch', 'knee-raise'],
}
const MUSCLE_OF = Object.fromEntries(Object.entries(MUSCLES).flatMap(([m, ids]) => ids.map((id) => [id, m])))

export const PLANNED_SETS = Object.fromEntries(
  Object.entries(MUSCLES).map(([m, ids]) => [
    m,
    DAYS.flatMap((d) => d.exercises).filter((e) => ids.includes(e.id)).reduce((a, e) => a + e.sets, 0),
  ])
)

export function setsByMuscle(sessions, from, to) {
  const out = Object.fromEntries(Object.keys(MUSCLES).map((m) => [m, 0]))
  for (const s of sessions) {
    if (!s.endedAt || s.date < from || s.date > to) continue
    for (const set of s.sets) {
      const m = MUSCLE_OF[set.exId]
      if (m) out[m]++
    }
  }
  return out
}

export const dayProtein = (food, date) => (food[date] || []).reduce((a, f) => a + f.protein, 0)
export const dayKcal = (food, date) => (food[date] || []).reduce((a, f) => a + f.kcal, 0)
export const proteinHit = (food, date, target) => dayProtein(food, date) >= target - 10

export function weekSummary(state, start, today) {
  const kickoff = start === PROGRAM_START
  const end = kickoff ? '2026-12-27' : addDays(start, 6)
  const need = kickoff ? 3 : 5
  const workouts = state.sessions.filter((s) => s.endedAt && s.date >= start && s.date <= end).length
  let proteinDays = 0
  for (let d = start; d <= end && d <= today; d = addDays(d, 1))
    if (proteinHit(state.food, d, state.settings.proteinTarget)) proteinDays++
  return { start, end, workouts, proteinDays, need, onPlan: workouts >= need && proteinDays >= need, done: end < today }
}

const dailyStreak = (today, ok) => {
  let d = ok(today) ? today : addDays(today, -1)
  let n = 0
  while (d >= PROGRAM_START && ok(d)) {
    n++
    d = addDays(d, -1)
  }
  return n
}

export function streaks(state, today) {
  const current = weekSummary(state, weekStart(today), today)
  let weeks = current.onPlan ? 1 : 0
  let start = weekStart(addDays(weekStart(today), -1))
  while (start >= PROGRAM_START) {
    const w = weekSummary(state, start, today)
    if (!w.onPlan) break
    weeks++
    if (start === PROGRAM_START) break
    start = weekStart(addDays(start, -1))
  }
  const weighed = new Set(state.weights.map((w) => w.date))
  return {
    weeks,
    current,
    protein: dailyStreak(today, (d) => proteinHit(state.food, d, state.settings.proteinTarget)),
    weighIns: dailyStreak(today, (d) => weighed.has(d)),
  }
}

const PATH = [
  ['2026-12-23', 92],
  ['2027-01-28', 87],
  ['2027-03-06', 84],
]
export function targetWeight(date) {
  if (date <= PATH[0][0]) return PATH[0][1]
  for (let i = 1; i < PATH.length; i++) {
    const [d0, w0] = PATH[i - 1]
    const [d1, w1] = PATH[i]
    if (date <= d1) return w0 + ((w1 - w0) * daysBetween(d0, date)) / daysBetween(d0, d1)
  }
  return PATH[PATH.length - 1][1]
}
export const TARGET_PATH = PATH

export const monthDays = (year, month) => {
  const first = new Date(year, month, 1, 12)
  const lead = (first.getDay() + 6) % 7
  const count = new Date(year, month + 1, 0).getDate()
  return { lead, count }
}

export const isSunday = (date) => parseDate(date).getDay() === 0
