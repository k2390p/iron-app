import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { beep } from '../logic/device'
import { fmtClock } from '../logic/dates'

export default function RestBar() {
  const rest = useStore((s) => s.rest)
  const extendRest = useStore((s) => s.extendRest)
  const clearRest = useStore((s) => s.clearRest)
  const [now, setNow] = useState(Date.now())
  const firedFor = useRef(null)

  useEffect(() => {
    if (!rest) return
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [rest])

  const remaining = rest ? (rest.endsAt - now) / 1000 : 0

  useEffect(() => {
    if (!rest) return
    if (remaining <= 0 && firedFor.current !== rest.endsAt) {
      firedFor.current = rest.endsAt
      if (remaining > -3) beep(3)
    }
    if (remaining < -20) clearRest()
  }, [rest, remaining, clearRest])

  if (!rest) return null
  const done = remaining <= 0
  const pct = Math.min(1, Math.max(0, 1 - remaining / rest.total))

  return (
    <div className={'restbar' + (done ? ' done' : '')}>
      <div className="restbar-fill" style={{ transform: `scaleX(${pct})` }} />
      <div className="restbar-content">
        <div>
          <div className="restbar-label">{done ? 'GO — next set' : 'Rest'}</div>
          <div className="restbar-sub">{rest.label}</div>
        </div>
        <div className="restbar-time">{done ? '0:00' : fmtClock(remaining)}</div>
        <div className="restbar-actions">
          {!done && (
            <button className="pill" onClick={() => extendRest(15)}>
              +15s
            </button>
          )}
          <button className="pill" onClick={clearRest}>
            {done ? 'OK' : 'Skip'}
          </button>
        </div>
      </div>
    </div>
  )
}
