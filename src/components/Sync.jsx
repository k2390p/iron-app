import { useState } from 'react'
import { useSync } from '../syncState'
import { Sheet } from './ui'

const LABEL = {
  loading: 'Cloud…',
  signedOut: 'Sign in to back up',
  syncing: 'Syncing…',
  synced: 'Backed up',
  offline: 'Offline · saved on phone',
  error: 'Sync error',
}

export function SignInSheet({ onClose }) {
  const api = useSync((s) => s.api)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const run = async (fn) => {
    setBusy(true)
    setError(null)
    const res = await fn(email, password)
    setBusy(false)
    if (res.ok) onClose()
    else setError(res.reason)
  }

  return (
    <Sheet title="Cloud backup" onClose={onClose}>
      <p className="muted small">
        Same account as the Knowledge app. Everything you log is saved on the phone first and copied to the cloud whenever
        there is signal.
      </p>
      <input
        className="text-input"
        type="email"
        autoComplete="username"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        className="text-input mt8"
        type="password"
        autoComplete="current-password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && api && run(api.signIn)}
      />
      {error && <div className="form-error">{error}</div>}
      <button className="btn-primary big" disabled={!api || busy || !email || !password} onClick={() => run(api.signIn)}>
        {!api ? 'Loading…' : busy ? 'Signing in…' : 'Sign in'}
      </button>
      <button className="btn-secondary" disabled={!api || busy || !email || password.length < 6} onClick={() => run(api.signUp)}>
        Create new account
      </button>
    </Sheet>
  )
}

export function SyncPill() {
  const status = useSync((s) => s.status)
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        className={'sync-pill ' + status}
        onClick={() => status === 'signedOut' || status === 'error' ? setOpen(true) : null}
      >
        <i />
        {LABEL[status]}
      </button>
      {open && <SignInSheet onClose={() => setOpen(false)} />}
    </>
  )
}

export function SyncCard() {
  const { status, email, lastSync, error, api } = useSync()
  const [open, setOpen] = useState(false)
  const signedIn = email && status !== 'signedOut'
  return (
    <div className="card">
      <div className="card-title-row">
        <div className="label">Cloud backup</div>
        <div className={'sync-pill static ' + status}>
          <i />
          {LABEL[status]}
        </div>
      </div>
      {signedIn ? (
        <>
          <div className="small">
            Signed in as <b>{email}</b>
          </div>
          <div className="muted small mt4">
            {lastSync ? `Last synced ${new Date(lastSync).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : 'Waiting for connection'}
            {error ? ` · ${error}` : ''}
          </div>
          <div className="two-col">
            <button className="btn-secondary" onClick={() => api?.syncNow()}>
              Sync now
            </button>
            <button
              className="btn-secondary"
              onClick={() => confirm('Sign out? Data stays on this phone.') && api?.signOut()}
            >
              Sign out
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="muted small">
            Sign in once and every set, meal and weigh-in is copied to the cloud, so nothing is lost if the phone is
            reset. Works with your Knowledge app account.
          </p>
          <button className="btn-primary big" onClick={() => setOpen(true)}>
            Sign in
          </button>
        </>
      )}
      {open && <SignInSheet onClose={() => setOpen(false)} />}
    </div>
  )
}
