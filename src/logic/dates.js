export const toDateStr = (d) => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export const todayStr = () => toDateStr(new Date())

export const parseDate = (s) => new Date(s + 'T12:00:00')

export const addDays = (s, n) => {
  const d = parseDate(s)
  d.setDate(d.getDate() + n)
  return toDateStr(d)
}

export const daysBetween = (a, b) => Math.round((parseDate(b) - parseDate(a)) / 86400000)

export const fmtDate = (s, opts = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  parseDate(s).toLocaleDateString('en-GB', opts)

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

export const fmtClock = (sec) => {
  const s = Math.max(0, Math.round(sec))
  const m = Math.floor(s / 60)
  return `${m}:${String(s % 60).padStart(2, '0')}`
}

export const fmtDuration = (ms) => {
  const min = Math.round(ms / 60000)
  if (min < 60) return `${min} min`
  return `${Math.floor(min / 60)} h ${min % 60} min`
}

const KICKOFF = {
  '2026-12-23': 'd1',
  '2026-12-24': 'd2',
  '2026-12-25': 'd3',
  '2026-12-26': 'd4',
  '2026-12-27': null,
}
const WEEK1 = '2026-12-28'
const WEEKDAY_DAY = [null, 'd1', 'd2', 'd3', 'd4', 'd5', 'd6']

export const suggestedDayId = (date) => {
  if (date in KICKOFF) return KICKOFF[date]
  return WEEKDAY_DAY[parseDate(date).getDay()]
}

export const CHECKPOINTS = [
  { date: '2027-01-28', label: 'Checkpoint 1', target: '≈ 87 kg · InBody' },
  { date: '2027-03-06', label: 'Checkpoint 2', target: '≈ 82 kg' },
]

export const phaseFor = (date) => {
  if (date < WEEK1) return { label: 'Kick-off week · calibrate', week: 0, deload: false }
  const week = Math.floor(daysBetween(WEEK1, date) / 7) + 1
  if (date > '2027-03-06') return { label: 'Cycle complete', week, deload: false }
  if (week === 6) return { label: 'Week 6 · Deload', week, deload: true }
  return { label: `Week ${week} of 10`, week, deload: false }
}
