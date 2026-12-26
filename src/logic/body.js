// Sunday tape measurements, a US Navy body-fat estimate from them, and a
// projection that assumes lean mass is kept while the scale drops.
// Entries live in state.waist as { date, cm (waist at the navel), neck, chest, hips, arm, thigh }, all cm.

export const SITES = [
  { k: 'cm', label: 'Waist', how: 'At the navel, relaxed, after breathing out', down: true },
  { k: 'neck', label: 'Neck', how: 'Just below the Adam’s apple, tape sloping slightly down at the front', down: true },
  { k: 'chest', label: 'Chest', how: 'Across the nipples, arms down, after a normal breath out' },
  { k: 'hips', label: 'Hips', how: 'Widest point of the glutes, feet together', down: true },
  { k: 'arm', label: 'Arm', how: 'Right arm flexed, around the peak of the biceps' },
  { k: 'thigh', label: 'Thigh', how: 'Right thigh, midway between hip crease and kneecap, standing' },
]

export const IN = 2.54
export const toUnit = (cm, unit) => (unit === 'in' ? cm / IN : cm)
export const fromUnit = (v, unit) => (unit === 'in' ? v * IN : v)
export const fmtLen = (cm, unit, digits = 1) => (cm == null ? '—' : toUnit(cm, unit).toFixed(digits))

// Hodgdon & Beckett (US Navy) for men, metric form. About ±3–4 % against DEXA.
export function navyBF(waist, neck, height) {
  if (!waist || !neck || !height || waist - neck <= 0) return null
  return 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(height)) - 450
}

export function waistForBF(bf, neck, height) {
  const l = (1.0324 + 0.15456 * Math.log10(height) - 495 / (bf + 450)) / 0.19077
  return neck + 10 ** l
}

// Body fat at a new weight if all the loss is fat.
export const bfAtWeight = (bf, kg, targetKg) => Math.max(5, ((targetKg - kg * (1 - bf / 100)) / targetKg) * 100)

export const STAGES = [31, 28, 25, 21, 17]

// Two neighbouring renders and the mix between them for a body-fat value.
export function stageMix(bf) {
  const v = Math.min(STAGES[0], Math.max(STAGES[STAGES.length - 1], bf))
  for (let i = 0; i < STAGES.length - 1; i++) {
    const [a, b] = [STAGES[i], STAGES[i + 1]]
    if (v <= a && v >= b) return { a, b, t: (a - v) / (a - b) }
  }
  return { a: STAGES[0], b: STAGES[0], t: 0 }
}

const nearestWeight = (weights, date) => {
  const before = weights.filter((w) => w.date <= date)
  const pick = before.length ? before.slice(-3) : weights.slice(0, 3)
  return pick.length ? pick.reduce((a, w) => a + w.kg, 0) / pick.length : null
}

// Start / now / projected snapshot for the physique card.
export function bodySummary({ measures, weights, height, goal }) {
  const withBF = measures
    .map((m) => ({ ...m, kg: nearestWeight(weights, m.date), bf: navyBF(m.cm, m.neck, height) }))
    .filter((m) => m.bf != null)
  if (!withBF.length) return null
  const start = withBF[0]
  const now = withBF[withBF.length - 1]
  const kgNow = now.kg ?? goal.startKg
  const projBF = bfAtWeight(now.bf, kgNow, goal.kg)
  return {
    series: withBF,
    start: { date: start.date, bf: start.bf, kg: start.kg, waist: start.cm },
    now: { date: now.date, bf: now.bf, kg: kgNow, waist: now.cm, lean: kgNow * (1 - now.bf / 100) },
    proj: { date: goal.date, bf: projBF, kg: goal.kg, waist: waistForBF(projBF, now.neck, height) },
  }
}
