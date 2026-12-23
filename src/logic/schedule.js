import { addDays, daysBetween, parseDate } from './dates.js'

const ORDER = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6']
const CATCH_UP_OK = ['d2', 'd5']
const KICKOFF_START = '2026-12-23'
const KICKOFF_END = '2026-12-27'

export const weekStart = (date) => {
  if (date >= KICKOFF_START && date <= KICKOFF_END) return KICKOFF_START
  const dow = parseDate(date).getDay()
  return addDays(date, -((dow + 6) % 7))
}

const isSunday = (date) => parseDate(date).getDay() === 0

// Sequence-based: show up any day → next day of the split not yet done this
// week. Missed days push the order back, so Day 6 (pump) is what falls off.
// Sunday is rest, with the next undone day offered as an optional catch-up.
export function todayPlan(date, sessions) {
  const finished = sessions.filter((s) => s.endedAt)
  const doneToday = finished.find((s) => s.date === date)
  const from = weekStart(date)
  const doneThisWeek = new Set(finished.filter((s) => s.date >= from && s.date < date).map((s) => s.dayId))
  const next = ORDER.find((d) => !doneThisWeek.has(d)) || null
  const kickoffCap = from === KICKOFF_START ? 'd4' : 'd6'
  const capped = next && ORDER.indexOf(next) <= ORDER.indexOf(kickoffCap) ? next : null
  const rest = isSunday(date)
  // Sunday catch-up only for a missed legs day — an upper day would collide
  // with Monday's Upper — Heavy.
  const legsMissed = CATCH_UP_OK.find((d) => !doneThisWeek.has(d) && ORDER.indexOf(d) <= ORDER.indexOf(kickoffCap))
  return {
    dayId: rest ? null : capped,
    catchUp: rest ? legsMissed || null : null,
    doneToday,
    doneCount: doneThisWeek.size,
  }
}

// Days off since the last finished workout → lighter return session.
export function returnFactor(date, sessions) {
  const last = sessions.filter((s) => s.endedAt).sort((a, b) => b.startedAt - a.startedAt)[0]
  if (!last) return null
  const gap = daysBetween(last.date, date)
  if (gap >= 11) return { gap, factor: 0.8 }
  if (gap >= 4) return { gap, factor: 0.9 }
  return null
}
