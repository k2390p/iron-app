import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export function Ring({ value, max, color, size = 120, stroke = 14, children }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const pct = max > 0 ? Math.min(value / max, 1) : 0
  const over = max > 0 && value > max
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeOpacity="0.22" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={over ? '#ff9f0a' : color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset .6s ease' }}
        />
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  )
}

export function Stepper({ value, onDec, onInc, onSet, unit, decimals }) {
  const [text, setText] = useState(String(value))
  useEffect(() => setText(String(value)), [value])
  return (
    <div className="stepper">
      <button className="step-btn" onClick={onDec} aria-label="decrease">
        −
      </button>
      <div className="step-value">
        <input
          inputMode={decimals ? 'decimal' : 'numeric'}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={(e) => e.target.select()}
          onBlur={() => {
            const n = parseFloat(text.replace(',', '.'))
            if (!Number.isNaN(n) && n >= 0) onSet(n)
            else setText(String(value))
          }}
        />
        <span className="step-unit">{unit}</span>
      </div>
      <button className="step-btn" onClick={onInc} aria-label="increase">
        +
      </button>
    </div>
  )
}

export function Sparkline({ values, width = 120, height = 36, color = '#a6ff00' }) {
  if (values.length < 2) return <div style={{ width, height }} className="spark-empty" />
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const pts = values.map((v, i) => [
    (i / (values.length - 1)) * (width - 6) + 3,
    height - 3 - ((v - min) / span) * (height - 6),
  ])
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')
  const last = pts[pts.length - 1]
  return (
    <svg width={width} height={height}>
      <path d={d} stroke={color} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r="3.5" fill={color} />
    </svg>
  )
}

// Hold-to-act for buttons. iOS Safari never fires contextmenu on a long
// press, so time it from the pointer events; contextmenu still covers
// Android and desktop right-click. A tap after a hold is swallowed.
export function useLongPress(ms = 500) {
  const timer = useRef(null)
  const fired = useRef(false)
  const origin = useRef(null)
  const cancel = () => clearTimeout(timer.current)
  return (onLong, onTap) => ({
    onPointerDown: (e) => {
      fired.current = false
      origin.current = [e.clientX, e.clientY]
      cancel()
      timer.current = setTimeout(() => {
        fired.current = true
        navigator.vibrate?.(10)
        onLong()
      }, ms)
    },
    onPointerMove: (e) => {
      const [x, y] = origin.current || [e.clientX, e.clientY]
      if (Math.hypot(e.clientX - x, e.clientY - y) > 10) cancel()
    },
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onPointerLeave: cancel,
    onContextMenu: (e) => {
      e.preventDefault()
      cancel()
      if (!fired.current) {
        fired.current = true
        onLong()
      }
    },
    onClick: (e) => {
      if (fired.current) {
        fired.current = false
        return
      }
      onTap?.(e)
    },
  })
}

// Rendered on <body> so the tab bar and the screen's scroll container can't
// cover or clip it (iOS Safari), with the page behind frozen while open.
let openSheets = 0

export function Sheet({ title, onClose, children, className = '' }) {
  useEffect(() => {
    if (openSheets++ === 0) document.body.classList.add('sheet-open')
    return () => {
      if (--openSheets === 0) document.body.classList.remove('sheet-open')
    }
  }, [])
  return createPortal(
    <div className="sheet-backdrop" onClick={onClose}>
      <div className={'sheet ' + className} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grab" />
        <div className="sheet-head">
          <h3>{title}</h3>
          <button className="link" onClick={onClose}>
            Done
          </button>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>,
    document.body
  )
}

export const Icon = {
  today: (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </svg>
  ),
  train: (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />
    </svg>
  ),
  food: (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v8M3 3v8a2 2 0 0 0 2 2M17 21V3c2.5 1 4 4 4 8h-4" />
    </svg>
  ),
  progress: (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 20h18M5 16l4-5 4 3 6-8" />
    </svg>
  ),
  check: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  ),
  expand: (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
    </svg>
  ),
}
