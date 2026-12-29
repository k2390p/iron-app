import { useState } from 'react'
import { useStore } from '../store'
import { Sheet, Icon } from './ui'
import FormDemo from './FormDemo'
import FormPhoto from './FormPhoto'

function MachineNote({ noteKey }) {
  const notes = useStore((s) => s.settings.machineNotes) || {}
  const setSetting = useStore((s) => s.setSetting)
  return (
    <label className="machine-note">
      <span className="form-k">My machine settings</span>
      <input
        value={notes[noteKey] || ''}
        placeholder="e.g. backrest notch 3, seat 5"
        onChange={(e) => setSetting('machineNotes', { ...notes, [noteKey]: e.target.value })}
      />
    </label>
  )
}

export default function FormSheet({ name, guide, demo, photo, scale, targetRir, ex, plan, noteKey, onClose }) {
  const [view, setView] = useState(photo ? 'photo' : 'demo')
  return (
    <Sheet title={name} onClose={onClose}>
      {noteKey && <MachineNote noteKey={noteKey} />}
      {!guide ? (
        <p className="muted">No guide for this exercise yet. Stop each set with the reps-left target and keep the movement slow and controlled.</p>
      ) : (
        <div className="form-guide">
          {photo && demo && (
            <div className="form-view" role="tablist">
              <button role="tab" aria-selected={view === 'photo'} className={view === 'photo' ? 'on' : ''} onClick={() => setView('photo')}>
                Photo
              </button>
              <button role="tab" aria-selected={view === 'demo'} className={view === 'demo' ? 'on' : ''} onClick={() => setView('demo')}>
                Movement
              </button>
            </div>
          )}
          {photo && view === 'photo' ? <FormPhoto photo={photo} /> : demo && <FormDemo demo={demo} />}
          <div className="form-muscles">{guide.muscles}</div>
          <div className="form-feel">
            <span className="form-k">Feel it in</span> {guide.feel}
          </div>
          {(plan || ex?.setup || ex?.note) && (
            <div className="form-program">
              {plan && (
                <div className="form-plan">
                  <b className="tnum">{plan.text}</b> · stop with {plan.rir === 4 ? '4+' : plan.rir} left
                  <div className="muted small">{plan.reason}</div>
                </div>
              )}
              {ex?.setup && <div>{ex.setup}</div>}
              {ex?.note && <div>{ex.note}</div>}
            </div>
          )}

          <div className="form-h">Setup</div>
          <ol className="form-steps">
            {guide.setup.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>

          <div className="form-h">Key cues</div>
          <ul className="form-list cues">
            {guide.cues.map((c) => (
              <li key={c}>
                <span className="form-ico ok">{Icon.check}</span>
                {c}
              </li>
            ))}
          </ul>

          <div className="form-h">Avoid</div>
          <ul className="form-list">
            {guide.mistakes.map((m) => (
              <li key={m}>
                <span className="form-ico bad">×</span>
                {m}
              </li>
            ))}
          </ul>

          {guide.faq.length > 0 && (
            <>
              <div className="form-h">Questions</div>
              {guide.faq.map((f, i) => (
                <details key={f.q} className="form-faq" open={i === 0}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </>
          )}

          {scale && (
            <>
              <div className="form-h">Judging reps left</div>
              <ul className="effort-scale">
                {[4, 3, 2, 1, 0].map((n) => (
                  <li key={n} className={n === targetRir ? 'on' : ''}>
                    <span className="effort-n tnum">{n === 4 ? '4+' : n}</span>
                    <span>{scale[n]}</span>
                  </li>
                ))}
              </ul>
              <p className="muted small effort-tip">
                Most people guess fewer reps left than they really have, by about one rep on average and more on high-rep
                sets. If you’re unsure, do one more.
              </p>
              <p className="muted small effort-tip">
                To calibrate: once a week, on the last set of a machine or cable exercise, keep going until no clean rep
                is left, and notice how many came after the point you’d have called 2 left. Never on squats or
                free-weight presses.
              </p>
            </>
          )}

          <div className="form-h">Breathing</div>
          <p className="form-breathe">{guide.breathe}</p>
        </div>
      )}
    </Sheet>
  )
}
