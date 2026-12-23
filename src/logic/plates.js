export const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25]
export const BAR = 20

// Plates for one side. Barbell loads are totals incl. the 20 kg bar; Smith /
// leg press loads are plates only.
export function perSide(ex, load) {
  if (ex.equip !== 'barbell' && ex.equip !== 'plates') return null
  let side = ex.equip === 'barbell' ? (load - BAR) / 2 : load / 2
  if (side <= 0) return { side: 0, plates: [], rest: 0 }
  const total = side
  const plates = []
  for (const p of PLATES) {
    while (side >= p - 1e-9) {
      plates.push(p)
      side -= p
    }
  }
  return { side: total, plates, rest: +side.toFixed(2) }
}
