// Cloud sync: Firebase Auth (same project/accounts as knowledge-upgrade) +
// Firestore at users/{uid}/iron/{docId}.
//
// The local zustand store (localStorage) stays the source the UI reads from,
// so the app works fully offline. State is split into small docs:
//   meta        swaps, settings, custom foods, meals, check-ins, daily logs, activeId
//   s_{id}      one workout session
//   f_{date}    one day's food entries
// Each device remembers the hash of every doc as last seen on the server
// (`prev`). On a remote snapshot: unchanged locally → take remote; changed
// locally → keep local and push; never synced on this device → union merge.

import { initializeApp } from 'firebase/app'
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  connectAuthEmulator,
} from 'firebase/auth'
import {
  initializeFirestore,
  getFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  collection,
  doc,
  onSnapshot,
  setDoc,
  deleteDoc,
  connectFirestoreEmulator,
} from 'firebase/firestore'
import { useStore } from './store'
import { useSync } from './syncState'

const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
})
const auth = getAuth(app)
let db
try {
  db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })
} catch {
  db = getFirestore(app)
}
if (import.meta.env.VITE_USE_EMULATOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}

const SYNCED_KEYS = ['sessions', 'food', 'swaps', 'settings', 'customFoods', 'weights', 'activity', 'water', 'sleep', 'waist', 'meals', 'checkins', 'activeId']
const DEFAULT_SETTINGS = { proteinTarget: 160, kcalTarget: 1900, waterTarget: 3500, voice: 'key', beeps: true }

const stable = (v) => {
  if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']'
  if (v && typeof v === 'object')
    return (
      '{' +
      Object.keys(v)
        .filter((k) => v[k] !== undefined)
        .sort()
        .map((k) => JSON.stringify(k) + ':' + stable(v[k]))
        .join(',') +
      '}'
    )
  return JSON.stringify(v ?? null)
}

const hash = (str) => {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 2654435761)
    h2 = Math.imul(h2 ^ c, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36)
}

const clean = (v) => JSON.parse(JSON.stringify(v))

function buildChunks(s) {
  const out = {
    meta: {
      swaps: s.swaps,
      settings: s.settings,
      customFoods: s.customFoods,
      weights: s.weights,
      activity: s.activity,
      water: s.water,
      sleep: s.sleep,
      waist: s.waist,
      meals: s.meals,
      checkins: s.checkins,
      activeId: s.activeId ?? null,
    },
  }
  for (const x of s.sessions) out['s_' + x.id] = x
  for (const [date, entries] of Object.entries(s.food)) if (entries.length) out['f_' + date] = { entries }
  return out
}

function assemble(chunks) {
  const meta = chunks.meta || {}
  const sessions = []
  const food = {}
  for (const [id, v] of Object.entries(chunks)) {
    if (id.startsWith('s_')) sessions.push(v)
    else if (id.startsWith('f_')) food[id.slice(2)] = v.entries || []
  }
  sessions.sort((a, b) => a.startedAt - b.startedAt)
  const activeId = sessions.some((x) => x.id === meta.activeId && !x.endedAt) ? meta.activeId : null
  return {
    sessions,
    food,
    swaps: meta.swaps || {},
    settings: { ...DEFAULT_SETTINGS, ...(meta.settings || {}) },
    customFoods: meta.customFoods || [],
    weights: meta.weights || [],
    activity: meta.activity || {},
    water: meta.water || {},
    sleep: meta.sleep || {},
    waist: meta.waist || [],
    meals: meta.meals || [],
    checkins: meta.checkins || [],
    activeId,
  }
}

const unionBy = (a = [], b = [], key) => [...new Map([...a, ...b].map((x) => [x[key], x])).values()]

function mergeChunk(id, local, remote) {
  if (id === 'meta') {
    return {
      swaps: { ...(remote.swaps || {}), ...(local.swaps || {}) },
      settings: local.settings || remote.settings,
      customFoods: unionBy(remote.customFoods, local.customFoods, 'id'),
      weights: unionBy(remote.weights, local.weights, 'date').sort((a, b) => a.date.localeCompare(b.date)),
      activity: { ...(remote.activity || {}), ...(local.activity || {}) },
      water: { ...(remote.water || {}), ...(local.water || {}) },
      sleep: { ...(remote.sleep || {}), ...(local.sleep || {}) },
      waist: unionBy(remote.waist, local.waist, 'date').sort((a, b) => a.date.localeCompare(b.date)),
      meals: unionBy(remote.meals, local.meals, 'id'),
      checkins: unionBy(remote.checkins, local.checkins, 'week').sort((a, b) => a.week.localeCompare(b.week)),
      activeId: local.activeId ?? remote.activeId ?? null,
    }
  }
  if (id.startsWith('s_')) {
    const score = (x) =>
      (x.endedAt ? 1000 : 0) + (x.sets?.length || 0) + (x.cardio?.endedAt ? 50 : x.cardio?.startedAt ? 25 : 0) + (x.cardio?.feel ? 1 : 0)
    return score(remote) > score(local) ? remote : local
  }
  return { entries: unionBy(remote.entries, local.entries, 'id').sort((a, b) => a.ts - b.ts) }
}

let uid = null
let prev = {}
let serverSeen = false
let applying = false
let saveTimer = null
let unsubDocs = null

const prevKey = (u) => 'iron-sync:' + u
const loadPrev = (u) => {
  try {
    return JSON.parse(localStorage.getItem(prevKey(u)) || '{}')
  } catch {
    return {}
  }
}
const savePrev = () => uid && localStorage.setItem(prevKey(uid), JSON.stringify(prev))
const setStatus = (status, extra = {}) => useSync.setState({ status, ...extra })

function applyRemote(snap) {
  const remote = {}
  snap.docs.forEach((d) => (remote[d.id] = d.data()))
  const local = buildChunks(useStore.getState())
  const result = {}

  for (const id of new Set([...Object.keys(remote), ...Object.keys(local)])) {
    const l = local[id]
    const r = remote[id]
    const lh = l && hash(stable(l))
    const rh = r && hash(stable(r))
    const p = prev[id]
    if (!r) {
      // Deleted on another device if we last saw it unchanged; otherwise new/edited here.
      if (!(p !== undefined && lh === p)) result[id] = l
      if (p !== undefined && lh === p) delete prev[id]
      continue
    }
    if (!l) {
      if (!(p !== undefined && rh === p)) {
        result[id] = r
        prev[id] = rh
      }
      continue
    }
    if (lh === rh) result[id] = l
    else if (p === undefined) result[id] = mergeChunk(id, l, r)
    else if (lh !== p) result[id] = l
    else result[id] = r
    prev[id] = rh
  }
  savePrev()

  const next = assemble(result)
  const cur = useStore.getState()
  const changed = SYNCED_KEYS.some(
    (k) => stable(next[k]) !== stable(cur[k])
  )
  if (changed) {
    applying = true
    useStore.setState(next)
    applying = false
  }
}

async function save() {
  saveTimer = null
  if (!uid || !serverSeen) return
  const local = buildChunks(useStore.getState())
  const writes = []
  for (const [id, data] of Object.entries(local)) {
    const h = hash(stable(data))
    if (h !== prev[id]) {
      prev[id] = h
      writes.push(setDoc(doc(db, 'users', uid, 'iron', id), clean(data)))
    }
  }
  for (const id of Object.keys(prev)) {
    if (!local[id]) {
      delete prev[id]
      writes.push(deleteDoc(doc(db, 'users', uid, 'iron', id)))
    }
  }
  savePrev()
  if (!writes.length) {
    if (navigator.onLine) setStatus('synced', { lastSync: Date.now(), error: null })
    return
  }
  setStatus(navigator.onLine ? 'syncing' : 'offline')
  try {
    await Promise.all(writes)
    setStatus('synced', { lastSync: Date.now(), error: null })
  } catch (e) {
    setStatus('error', { error: e.code || e.message })
  }
}

const scheduleSave = (ms = 600) => {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(save, ms)
}

useStore.subscribe((s, p) => {
  if (applying || !uid) return
  if (SYNCED_KEYS.some((k) => s[k] !== p[k])) scheduleSave()
})

onAuthStateChanged(auth, (user) => {
  unsubDocs?.()
  unsubDocs = null
  serverSeen = false
  if (!user) {
    uid = null
    setStatus('signedOut', { email: null })
    return
  }
  uid = user.uid
  prev = loadPrev(uid)
  setStatus('syncing', { email: user.email, error: null })
  unsubDocs = onSnapshot(
    collection(db, 'users', uid, 'iron'),
    { includeMetadataChanges: true },
    (snap) => {
      if (snap.metadata.hasPendingWrites) return
      applyRemote(snap)
      if (!snap.metadata.fromCache) {
        const first = !serverSeen
        serverSeen = true
        if (first) scheduleSave(0)
        if (!saveTimer) setStatus('synced', { lastSync: Date.now() })
      } else if (!navigator.onLine) {
        setStatus('offline')
      }
    },
    (err) => setStatus('error', { error: err.code || err.message })
  )
})

window.addEventListener('online', () => uid && scheduleSave(0))
window.addEventListener('offline', () => uid && setStatus('offline'))
window.addEventListener('pagehide', () => {
  if (saveTimer) {
    clearTimeout(saveTimer)
    save()
  }
})

const friendly = (e) => {
  const code = e?.code || ''
  if (['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found'].includes(code))
    return 'Wrong email or password.'
  if (code === 'auth/email-already-in-use') return 'Account exists. Use Sign in.'
  if (code === 'auth/weak-password') return 'Use at least 6 characters.'
  if (code === 'auth/invalid-email') return 'That email looks wrong.'
  if (code === 'auth/network-request-failed') return 'No connection. Try again with signal.'
  if (code === 'auth/too-many-requests') return 'Too many attempts. Wait a few minutes.'
  return e?.message || 'Sign-in failed.'
}

const wrap = (fn) => async (email, password) => {
  try {
    await fn(auth, email.trim(), password)
    return { ok: true }
  } catch (e) {
    return { ok: false, reason: friendly(e), code: e?.code }
  }
}

useSync.setState({
  api: {
    signIn: wrap(signInWithEmailAndPassword),
    signUp: wrap(createUserWithEmailAndPassword),
    signOut: () => signOut(auth),
    syncNow: () => scheduleSave(0),
  },
})
