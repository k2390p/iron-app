import { useEffect, useMemo } from 'react'
import { useStore } from '../store'
import { dayById } from '../data/program'
import { sessionSummary } from '../logic/summary'
import { fmtDuration } from '../logic/dates'
import { say, spokenKg } from '../logic/voice'
import { settingText } from '../logic/cardio'

const COLORS = ['#a6ff00', '#5ac8fa', '#ff375f', '#ff9f0a', '#ffffff']

function Confetti() {
  const bits = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        dur: 1.8 + Math.random() * 1.4,
        rot: Math.random() * 360,
        color: COLORS[i % COLORS.length],
        w: 6 + Math.random() * 6,
      })),
    []
  )
  return (
    <div className="confetti" aria-hidden>
      {bits.map((b, i) => (
        <i
          key={i}
          style={{
            left: `${b.left}%`,
            animationDelay: `${b.delay}s`,
            animationDuration: `${b.dur}s`,
            background: b.color,
            width: b.w,
            height: b.w * 0.45,
            transform: `rotate(${b.rot}deg)`,
          }}
        />
      ))}
    </div>
  )
}

export default function Summary({ sessionId, onClose }) {
  const sessions = useStore((s) => s.sessions)
  const session = sessions.find((s) => s.id === sessionId)
  const sum = session ? sessionSummary(session, sessions) : null

  useEffect(() => {
    if (!sum) return
    const prs = sum.exercises.filter((e) => e.prs.length)
    say(
      prs.length
        ? `Workout saved. ${prs.length} personal record${prs.length > 1 ? 's' : ''}. ` +
            prs.map((e) => `${e.name}, ${e.top.load ? `${spokenKg(e.top.load)} kilos for ` : ''}${e.top.reps}`).join('. ')
        : 'Workout saved. Nice work.',
      { full: true }
    )
  }, [sessionId])

  if (!sum) return null
  const day = dayById(session.dayId)
  const volDelta = sum.lastVolume ? Math.round(((sum.volume - sum.lastVolume) / sum.lastVolume) * 100) : null

  return (
    <div className="summary-screen">
      {sum.prs.length > 0 && <Confetti />}
      <div className="summary-inner">
        <div className="eyebrow green">Workout saved</div>
        <h1 className="summary-title">{day?.title}</h1>
        <div className="summary-grid">
          <div>
            <div className="big-num tnum">{fmtDuration(sum.duration)}</div>
            <div className="muted small">duration</div>
          </div>
          <div>
            <div className="big-num tnum">{sum.sets}</div>
            <div className="muted small">sets</div>
          </div>
          <div>
            <div className="big-num tnum">{Math.round(sum.volume).toLocaleString()}</div>
            <div className="muted small">
              kg volume
              {volDelta != null && (
                <span className={volDelta >= 0 ? ' green' : ' pink'}>
                  {' '}
                  {volDelta >= 0 ? '+' : ''}
                  {volDelta}%
                </span>
              )}
            </div>
          </div>
        </div>

        {sum.prs.length > 0 ? (
          <div className="pr-box">
            <div className="pr-head">
              {sum.prs.length} personal record{sum.prs.length > 1 ? 's' : ''}
            </div>
            {sum.prs.map((p) => (
              <div key={p.name + p.text} className="pr-row">
                <span className="pr-star">★</span>
                <div>
                  <div>{p.name}</div>
                  <div className="muted small">{p.text}</div>
                </div>
              </div>
            ))}
          </div>
        ) : sum.first || sum.exercises.every((e) => e.first) ? (
          <div className="pr-box quiet">
            <div className="pr-head">Baseline set</div>
            <div className="muted small">First time on these lifts. Every session from here is measured against today.</div>
          </div>
        ) : null}

        <div className="section-title">Exercises</div>
        <div className="card list">
          {sum.exercises.map((e) => (
            <div key={e.key} className="sum-row">
              <div>
                <div>{e.name}</div>
                <div className="muted small tnum">
                  {e.sets} sets · best {e.top.load ? `${e.top.load} kg × ` : ''}
                  {e.top.reps}
                </div>
              </div>
              {e.prs.length > 0 ? (
                <span className="sum-badge pr">PR</span>
              ) : e.change ? (
                <span className={'sum-badge' + (e.change.startsWith('+') ? ' up' : e.change.startsWith('-') ? ' down' : '')}>
                  {e.change === 'same' ? 'same as last' : e.change}
                </span>
              ) : (
                <span className="sum-badge">new</span>
              )}
            </div>
          ))}
        </div>
        {session.cardio?.roundsDone > 0 && (
          <div className="card list">
            <div className="sum-row">
              <div>
                <div>Treadmill 4×4</div>
                <div className="muted small tnum">
                  {session.cardio.roundsDone} of {session.cardio.rounds} rounds · hard at {settingText(session.cardio)}
                </div>
              </div>
              <span className="sum-badge up">VO2</span>
            </div>
          </div>
        )}
        <p className="muted small">Next session's weights are already set from today's sets.</p>
        <button className="btn-primary big" onClick={onClose}>
          Done
        </button>
      </div>
    </div>
  )
}
