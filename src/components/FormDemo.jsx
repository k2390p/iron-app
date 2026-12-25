import { useEffect, useRef, useState } from 'react'
import { buildFrame, poseAt } from '../logic/rig'

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function Prim({ p }) {
  switch (p.k) {
    case 'line':
      return <line className={p.cls} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} strokeWidth={p.w} />
    case 'circle':
      return <circle className={p.cls} cx={p.cx} cy={p.cy} r={p.r} />
    case 'rect':
      return <rect className={p.cls} x={p.x} y={p.y} width={p.w} height={p.h} rx={p.rx} />
    case 'poly':
      return <polygon className={p.cls} points={p.pts.map((q) => q.join(',')).join(' ')} />
    case 'text':
      return (
        <text x={p.x} y={p.y} textAnchor={p.anchor}>
          {p.text}
        </text>
      )
    default:
      return null
  }
}

export default function FormDemo({ demo }) {
  const variants = demo.variants || [demo]
  const [vi, setVi] = useState(0)
  const [playing, setPlaying] = useState(() => !reduceMotion())
  const [t, setT] = useState(0)
  const clock = useRef({ base: 0, at: 0 })
  const v = variants[vi] || variants[0]

  useEffect(() => {
    if (!playing) return
    let raf
    clock.current.at = performance.now()
    const step = (now) => {
      setT(clock.current.base + (now - clock.current.at) / 1000)
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(raf)
      clock.current.base += (performance.now() - clock.current.at) / 1000
    }
  }, [playing])

  const { go = 1 } = v.tempo || {}
  const pose = playing || t > 0 ? poseAt(v, t) : poseAt(v, go)
  const prims = buildFrame(v, pose)

  return (
    <div className="demo" data-demo>
      {variants.length > 1 && (
        <div className="demo-variants">
          {variants.map((x, i) => (
            <button key={x.name} className={i === vi ? 'on' : ''} onClick={() => setVi(i)}>
              {x.name}
            </button>
          ))}
        </div>
      )}
      <button className="demo-stage" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause demo' : 'Play demo'}>
        <svg viewBox="0 -30 240 230" role="img" aria-label={`${v.name || 'Technique'} demo`}>
          {prims.map((p, i) => (
            <Prim key={i} p={p} />
          ))}
        </svg>
        {!playing && <span className="demo-play">▶</span>}
      </button>
      <div className="demo-key">
        <span className="demo-swatch" /> Working muscles · tap to {playing ? 'pause' : 'play'}
      </div>
    </div>
  )
}
