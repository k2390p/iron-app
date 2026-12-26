// Suggest 1–3 small combos of quick-add foods that close today's protein gap
// inside the calories left.

const SKIP = new Set(['oil', 'coffee', 'fruit'])
const SHAKES = new Set(['whey', 'amul-shake'])
const MAINS = new Set(['hp-paneer', 'soya', 'palak-paneer', 'matar-paneer', 'eggs', 'pb-sandwich', 'soya-tehri'])
const DAILY_MAX = {
  whey: 3, 'amul-shake': 2, eggs: 1, 'hp-paneer': 2, soya: 1, 'palak-paneer': 1, 'matar-paneer': 1, 'pb-sandwich': 1, 'soya-tehri': 2,
}
const PER_PICK = { phulka: 3 }

export function fillGap(items, proteinLeft, kcalLeft, { eggDay = true, counts = {} } = {}) {
  if (proteinLeft < 10 || kcalLeft < 120) return []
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
    r.combo.some((i) => i.id === 'phulka' || i.id === 'rice' || i.id === 'soya-tehri') &&
    !r.combo.some((i) => SHAKES.has(i.id)) &&
    r.combo.filter((i) => MAINS.has(i.id)).length <= 1
  const lead = (r) => [...r.combo].sort((a, b) => b.protein - a.protein)[0].id
  const picked = []
  const take = (r) => r && !picked.includes(r) && picked.push(r)
  // Best fit, the best proper-meal option, then another distinct one.
  take(results[0])
  take(results.find((r) => isMeal(r) && !picked.some((p) => lead(p) === lead(r))))
  take(results.find((r) => !picked.some((p) => lead(p) === lead(r))))

  return picked.slice(0, 3).map((r) => ({
    items: Object.values(r.combo.reduce((m, i) => ({ ...m, [i.id]: { item: i, n: (m[i.id]?.n || 0) + 1 } }), {})),
    protein: Math.round(r.prot),
    kcal: r.kcal,
  }))
}
