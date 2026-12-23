import { useEffect, useRef, useState } from 'react'
import { useStore, useActiveSession } from './store'
import { phaseFor, todayStr } from './logic/dates'
import { unlockAudio } from './logic/device'
import { returnFactor } from './logic/schedule'
import { Icon } from './components/ui'
import RestBar from './components/RestBar'
import CardioBar from './components/Cardio'
import Summary from './components/Summary'
import Today from './screens/Today'
import Train from './screens/Train'
import Workout from './screens/Workout'
import Food from './screens/Food'
import Progress from './screens/Progress'

const TABS = [
  { id: 'today', label: 'Today', icon: Icon.today },
  { id: 'train', label: 'Train', icon: Icon.train },
  { id: 'food', label: 'Food', icon: Icon.food },
  { id: 'progress', label: 'Progress', icon: Icon.progress },
]

export default function App() {
  const active = useActiveSession()
  const startSession = useStore((s) => s.startSession)
  const [tab, setTab] = useState(active ? 'train' : 'today')
  const [toast, setToast] = useState(null)
  const [summaryId, setSummaryId] = useState(null)
  const scroller = useRef(null)

  const openOn = (sel) => () => {
    setTab('train')
    setTimeout(() => document.querySelector(sel)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80)
  }

  useEffect(() => {
    scroller.current?.scrollTo(0, 0)
  }, [tab])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2200)
    return () => clearTimeout(t)
  }, [toast])

  const start = (dayId) => {
    unlockAudio()
    if (active) {
      setTab('train')
      return
    }
    const today = todayStr()
    startSession(dayId, phaseFor(today).deload, returnFactor(today, useStore.getState().sessions))
    setTab('train')
  }

  let screen
  if (tab === 'today') screen = <Today onStart={start} go={setTab} />
  else if (tab === 'train')
    screen = active ? (
      <Workout
        session={active}
        onExit={(msg, id) => {
          if (id) setSummaryId(id)
          else setToast(msg)
          setTab('today')
        }}
      />
    ) : (
      <Train onStart={start} />
    )
  else if (tab === 'food') screen = <Food />
  else screen = <Progress />

  return (
    <div className="app">
      <main className="scroller" ref={scroller}>
        {screen}
      </main>
      <RestBar onOpen={openOn('[data-rest-target]')} onTrain={tab === 'train' && !!active} />
      <CardioBar onOpen={openOn('[data-cardio]')} onTrain={tab === 'train' && !!active} />
      {toast && <div className="toast">{toast}</div>}
      {summaryId && <Summary sessionId={summaryId} onClose={() => setSummaryId(null)} />}
      <nav className="tabbar">
        {TABS.map((t) => (
          <button key={t.id} className={'tab' + (tab === t.id ? ' on' : '')} onClick={() => setTab(t.id)}>
            {t.icon}
            <span>{t.label}</span>
            {t.id === 'train' && active && <i className="live-dot" />}
          </button>
        ))}
      </nav>
    </div>
  )
}
