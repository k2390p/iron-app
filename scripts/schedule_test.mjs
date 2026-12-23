import { todayPlan, returnFactor } from '../src/logic/schedule.js'

const s = (date, dayId) => ({ id: date + dayId, date, dayId, startedAt: Date.parse(date), endedAt: Date.parse(date) + 1 })
const show = (label, date, sessions) => {
  const p = todayPlan(date, sessions)
  const r = returnFactor(date, sessions)
  console.log(label.padEnd(52), date, '→', p.dayId || (p.catchUp ? `rest (catch-up ${p.catchUp})` : 'rest'), r ? `| return ${r.factor} after ${r.gap}d` : '')
}

show('Start today (Wed), nothing logged', '2026-12-23', [])
show('Skip today, start Thu', '2026-12-24', [])
const k = [s('2026-12-24', 'd1'), s('2026-12-25', 'd2'), s('2026-12-26', 'd3')]
show('Started Thu: Sat after d1,d2', '2026-12-26', k.slice(0, 2))
show('Started Thu: Sunday after d1–d3 (d4 missed)', '2026-12-27', k)
show('Kick-off: only d1 done, Sunday', '2026-12-27', [s('2026-12-24', 'd1')])
show('Week: d1,d2,d3,d4 done, missed d5 → Sunday', '2027-01-03', [s('2026-12-28', 'd1'), s('2026-12-29', 'd2'), s('2026-12-30', 'd3'), s('2026-12-31', 'd4')])
show('Week 1 Monday', '2026-12-28', k)
const wk = [s('2026-12-28', 'd1'), s('2026-12-30', 'd2')]
show('Missed Tue; Wed after d1(Mon), d2(Wed)… Thu', '2026-12-31', wk)
show('Missed whole week → next Monday', '2027-01-11', [s('2027-01-02', 'd6')])
show('Two weeks off', '2027-01-20', [s('2027-01-02', 'd6')])
