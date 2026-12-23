// Parses the text an iOS Shortcut copies from Apple Health, e.g.
//   "iron steps=8,123 kcal=540.2 sleep=7.3 weight=90.6 date=2026-12-23"
// Every field is optional; numbers may carry units or thousands separators.

const num = (text, key) => {
  const m = text.match(new RegExp(`${key}\\s*[=:]\\s*(\\d[\\d.,\\s\\u00a0\\u202f]*\\d|\\d)`, 'i'))
  if (!m) return null
  const raw = m[1].replace(/[\s\u00a0\u202f]/g, '').replace(/,(?=\d{3}\b)/g, '').replace(',', '.')
  const n = parseFloat(raw)
  return Number.isFinite(n) ? n : null
}

export function parseHealth(text) {
  if (!text || !/(steps|kcal|sleep|weight)\s*[=:]/i.test(text)) return null
  const date = text.match(/date\s*[=:]\s*(\d{4}-\d{2}-\d{2})/i)?.[1] || null
  const out = { date }
  const steps = num(text, 'steps')
  const kcal = num(text, 'kcal')
  const sleep = num(text, 'sleep')
  const weight = num(text, 'weight')
  if (steps != null) out.steps = Math.round(steps)
  if (kcal != null) out.kcal = Math.round(kcal)
  if (sleep != null && sleep > 0 && sleep < 16) out.sleep = Math.round(sleep * 4) / 4
  if (weight != null && weight > 30 && weight < 250) out.weight = +weight.toFixed(1)
  return Object.keys(out).length > 1 ? out : null
}
