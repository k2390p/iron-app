import { useEffect, useState } from 'react'

const HOLD_MS = 1800
const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export default function FormPhoto({ photo }) {
  const n = photo.frames.length
  const [fi, setFi] = useState(0)
  const [playing, setPlaying] = useState(() => n > 1 && !reduceMotion())

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setFi((i) => (i + 1) % n), HOLD_MS)
    return () => clearInterval(id)
  }, [playing, n])

  const pick = (i) => {
    setPlaying(false)
    setFi(i)
  }
  const marks = photo.marks.map((m, i) => ({ ...m, n: i + 1 }))

  return (
    <div className="fphoto" data-photo>
      <button
        className="fphoto-stage"
        onClick={() => n > 1 && setPlaying((p) => !p)}
        aria-label={n > 1 ? (playing ? 'Pause photos' : 'Play photos') : photo.frames[0]}
      >
        {photo.src.map((src, i) => (
          <img key={src} src={src} alt={photo.frames[i]} className={i === fi ? 'on' : ''} decoding="async" draggable="false" />
        ))}
        {marks.map((m) => (
          <span key={m.n} className={`fphoto-dot${m.f === fi ? ' on' : ''}`} style={{ left: `${m.x}%`, top: `${m.y}%` }}>
            {m.n}
          </span>
        ))}
        <span className="fphoto-tag">{photo.frames[fi]}</span>
        {n > 1 && !playing && <span className="demo-play">▶</span>}
      </button>
      {n > 1 && (
        <div className="fphoto-frames">
          {photo.frames.map((f, i) => (
            <button key={f} className={i === fi ? 'on' : ''} onClick={() => pick(i)}>
              {f}
            </button>
          ))}
        </div>
      )}
      {photo.note && <div className="fphoto-note">{photo.note}</div>}
      <ol className="fphoto-cues">
        {marks.map((m) => (
          <li key={m.n} className={m.f === fi ? 'on' : ''} onClick={() => n > 1 && pick(m.f)}>
            <span className="fphoto-n">{m.n}</span>
            <span>
              {n > 1 && <b>{photo.frames[m.f]}: </b>}
              {m.t}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
