// Suggest 1–3 small combos of quick-add foods that close today's protein gap
// inside the calories left. When calories are used up but protein is still
// well short, fall back to a lean shake even if it goes a little over: the
// target already sits ~600 kcal under maintenance.

const SKIP = new Set(['oil', 'coffee', 'fruit', 'guava', 'papaya', 'pomegranate'])
const SHAKES = new Set(['whey', 'amul-shake'])
const MAINS = new Set(['hp-paneer', 'soya', 'palak-paneer', 'palak-paneer-hp', 'matar-paneer', 'matar-paneer-hp', 'eggs', 'pb-sandwich', 'soya-tehri'])
const DAILY_MAX = {
  whey: 3, 'amul-shake': 2, eggs: 1, 'hp-paneer': 2, soya: 1, 'palak-paneer': 1, 'palak-paneer-hp': 1, 'matar-paneer': 1,
  'matar-paneer-hp': 1, 'pb-sandwich': 1, 'soya-tehri': 2,
}
const PER_PICK = { phulka: 3, 'methi-roti': 3 }
const OVER_OK = 200

// kcalLeft may be negative when the day is already over target.
export function fillGap(items, proteinLeft, kcalLeft, { eggDay = true, counts = {} } = {}) {
  if (proteinLeft < 10) return []
  const found = kcalLeft >= 120 ? combos(items, proteinLeft, kcalLeft, { eggDay, counts }) : []
  return found.length || proteinLeft < 20 ? found : leanTopUp(items, proteinLeft, kcalLeft, counts)
}

function leanTopUp(items, proteinLeft, kcalLeft, counts) {
  const shakes = items.filter((i) => SHAKES.has(i.id))
  const left = (i) => (DAILY_MAX[i.id] ?? 3) - (counts[i.id] || 0)
  const opts = []
  for (const a of shakes) {
    if (left(a) >= 1) opts.push([a])
    for (const b of shakes) if (b.id >= a.id && left(b) >= (a.id === b.id ? 2 : 1) && left(a) >= 1) opts.push([a, b])
  }
  return opts
    .map((combo) => ({ combo, prot: combo.reduce((t, i) => t + i.protein, 0), kcal: combo.reduce((t, i) => t + i.kcal, 0) }))
    .filter((r) => r.kcal - kcalLeft <= OVER_OK)
    .sort((x, y) => Math.abs(Math.min(x.prot, proteinLeft) - proteinLeft) - Math.abs(Math.min(y.prot, proteinLeft) - proteinLeft) || x.kcal - y.kcal)
    .slice(0, 2)
    .map((r) => ({ ...pack(r), over: Math.max(0, r.kcal - kcalLeft) }))
}

const pack = (r) => ({
  items: Object.values(r.combo.reduce((m, i) => ({ ...m, [i.id]: { item: i, n: (m[i.id]?.n || 0) + 1 } }), {})),
  protein: Math.round(r.prot),
  kcal: r.kcal,
})

function combos(items, proteinLeft, kcalLeft, { eggDay, counts }) {
  const pool = items.filter((i) => !SKIP.has(i.id) && i.protein >= 3 && i.kcal > 0 && !(i.egg && !eggDay))
  const room = (i) => {
    const daily = DAILY_MAX[i.id] ?? 3
    return Math.max(0, Math.min(PER_PICK[i.id] ?? 1, daily - (counts[i.id] || 0)))
  }

  const results = []
  const pick = (start, combo, prot, kcal) => {
    if (combo.length) {
      const score =
        Math.min(prot, proteinLeft) * 4 -
        Math.max(0, prot - proteinLeft - 8) * 1.5 -
        combo.length * 3 -
        Math.max(0, kcal - kcalLeft) * 10
      if (kcal <= kcalLeft + 40) results.push({ combo: [...combo], prot, kcal, score })
    }
    if (combo.length >= 4) return
    for (let i = start; i < pool.length; i++) {
      const item = pool[i]
      const used = combo.filter((c) => c.id === item.id).length
      if (used >= room(item)) continue
      combo.push(item)
      pick(i, combo, prot + item.protein, kcal + item.kcal)
      combo.pop()
    }
  }
  pick(0, [], 0, 0)

  results.sort((a, b) => b.score - a.score)
  const isMeal = (r) =>
    r.combo.some((i) => ['phulka', 'methi-roti', 'rice', 'soya-tehri'].includes(i.id)) &&
    !r.combo.some((i) => SHAKES.has(i.id)) &&
    r.combo.filter((i) => MAINS.has(i.id)).length <= 1
  const lead = (r) => [...r.combo].sort((a, b) => b.protein - a.protein)[0].id
  const picked = []
  const take = (r) => r && !picked.includes(r) && picked.push(r)
  // Best fit, the best proper-meal option, then another distinct one.
  take(results[0])
  take(results.find((r) => isMeal(r) && !picked.some((p) => lead(p) === lead(r))))
  take(results.find((r) => !picked.some((p) => lead(p) === lead(r))))

  return picked.slice(0, 3).map(pack)
}
