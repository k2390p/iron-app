import { addDays, parseDate } from './dates.js'
import { weekStart } from './schedule.js'
import { PROGRAM_START, dayKcal, proteinHit } from './stats.js'

export const KCAL_MIN = 1700
export const KCAL_MAX = 2200

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)

// On Sunday review the current Mon–Sun week; on other days the last full one.
export function checkinWeek(today) {
  const ws = weekStart(today)
  const start = parseDate(today).getDay() === 0 ? ws : addDays(ws, -7)
  return { start, end: addDays(start, 6) }
}

export const checkinDue = (state, today) => {
  const dow = parseDate(today).getDay()
  if (dow !== 0 && dow !== 1) return false
  const { start, end } = checkinWeek(today)
  return end >= PROGRAM_START && !(state.checkins || []).some((c) => c.week === start)
}

export function weeklyReview(state, today) {
  const { start, end } = checkinWeek(today)
  const prevStart = addDays(start, -7)
  const prevEnd = addDays(start, -1)
  const within = (a, b) => (x) => x.date >= a && x.date <= b
  const wNow = state.weights.filter(within(start, end))
  const wPrev = state.weights.filter(within(prevStart, prevEnd))
  const avg = mean(wNow.map((x) => x.kg))
  const avgPrev = mean(wPrev.map((x) => x.kg))
  const rate = wNow.length >= 3 && wPrev.length >= 3 ? avgPrev - avg : null

  const days = []
  for (let d = start; d <= end && d <= today; d = addDays(d, 1)) days.push(d)
  const logged = days.filter((d) => (state.food[d] || []).length)
  const avgKcal = mean(logged.map((d) => dayKcal(state.food, d)))
  const proteinDays = days.filter((d) => proteinHit(state.food, d, state.settings.proteinTarget)).length
  const workouts = state.sessions.filter((s) => s.endedAt && s.date >= start && s.date <= end).length
  const sleep = mean(days.map((d) => state.sleep?.[d]?.hours).filter((h) => h != null))
  const steps = mean(days.map((d) => state.activity?.[d]?.steps).filter((n) => n != null))
  const waistAt = (d) => [...(state.waist || [])].reverse().find((w) => w.date <= d)?.cm ?? null
  const waistNow = waistAt(end)
  const waistPrev = waistAt(prevEnd)

  const kcal = state.settings.kcalTarget
  const bw = avg ?? avgPrev ?? 91
  const lo = 0.005 * bw
  const hi = 0.01 * bw
  const kickoffNext = prevStart <= weekStart(PROGRAM_START)
  let rec
  if (rate == null)
    rec = {
      to: kcal,
      title: `Keep ${kcal.toLocaleString()} kcal`,
      why: 'Not enough weigh-ins to judge the trend yet. Weigh in at least 3 mornings a week so the next check-in can adjust.',
    }
  else if (logged.length < 5 || (avgKcal != null && avgKcal > kcal + 150))
    rec = {
      to: kcal,
      title: `Keep ${kcal.toLocaleString()} kcal`,
      why: `Food was logged on ${logged.length} of ${days.length} days${avgKcal ? `, averaging ${Math.round(avgKcal).toLocaleString()} kcal` : ''}. Tighten logging first; changing the target won't help until the log is reliable.`,
    }
  else if (rate < lo)
    rec = {
      to: Math.max(KCAL_MIN, kcal - 100),
      title: `Drop to ${Math.max(KCAL_MIN, kcal - 100).toLocaleString()} kcal`,
      why: `Lost ${rate.toFixed(2)} kg this week, under the ${lo.toFixed(1)}–${hi.toFixed(1)} kg target. Trim 100 kcal (about one phulka) or add 2,000 steps a day.`,
    }
  else if (rate > hi * 1.2 && kickoffNext)
    rec = {
      to: kcal,
      title: `Keep ${kcal.toLocaleString()} kcal`,
      why: `Lost ${rate.toFixed(2)} kg. The first weeks of a cut drop extra water and glycogen, so a fast start is normal. Reassess next week.`,
    }
  else if (rate > hi * 1.2)
    rec = {
      to: Math.min(KCAL_MAX, kcal + 100),
      title: `Raise to ${Math.min(KCAL_MAX, kcal + 100).toLocaleString()} kcal`,
      why: `Lost ${rate.toFixed(2)} kg, faster than ${hi.toFixed(1)} kg a week. Losing this fast risks muscle and strength; add 100 kcal, mostly carbs around training.`,
    }
  else
    rec = {
      to: kcal,
      title: `On pace. Keep ${kcal.toLocaleString()} kcal`,
      why: `Lost ${rate.toFixed(2)} kg, inside the ${lo.toFixed(1)}–${hi.toFixed(1)} kg a week target.`,
    }

  return {
    start, end, avg, avgPrev, rate, weighIns: wNow.length, avgKcal, loggedDays: logged.length, days: days.length,
    proteinDays, workouts, sleep, steps, waistNow, waistPrev, rec,
  }
}
