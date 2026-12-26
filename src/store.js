import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { todayStr, uid } from './logic/dates'

const DATA_KEYS = [
  'sessions', 'activeId', 'weights', 'food', 'swaps', 'customFoods', 'settings', 'activity', 'water', 'sleep', 'waist',
  'meals', 'checkins',
]

const foodEntry = (item, qty) => ({
  id: uid(),
  itemId: item.id,
  name: item.portion ? `${item.name} · ${item.portion}` : item.name,
  protein: +(item.protein * qty).toFixed(1),
  kcal: Math.round(item.kcal * qty),
  qty,
  ts: Date.now(),
  ...(item.slot && { slot: item.slot }),
})

const mapActive = (s, fn) => s.sessions.map((x) => (x.id === s.activeId ? fn(x) : x))

export const useStore = create(
  persist(
    (set, get) => ({
      sessions: [],
      activeId: null,
      weights: [],
      food: {},
      swaps: {},
      customFoods: [],
      activity: {},
      water: {},
      sleep: {},
      waist: [],
      meals: [],
      checkins: [],
      rest: null,
      settings: { proteinTarget: 160, kcalTarget: 1900, waterTarget: 3500, voice: 'key', beeps: true, heightCm: 170, measureUnit: 'in' },
      setSetting: (key, value) => set((s) => ({ settings: { ...s.settings, [key]: value } })),

      addWater: (date, ml) =>
        set((s) => ({ water: { ...s.water, [date]: Math.max(0, (s.water[date] || 0) + ml) } })),
      logSleep: (date, patch) => set((s) => ({ sleep: { ...s.sleep, [date]: { ...(s.sleep[date] || {}), ...patch } } })),
      logMeasures: (entry, date = todayStr()) =>
        set((s) => ({
          waist: [...s.waist.filter((w) => w.date !== date), { ...entry, date }].sort((a, b) => a.date.localeCompare(b.date)),
        })),
      deleteMeasures: (date) => set((s) => ({ waist: s.waist.filter((w) => w.date !== date) })),

      startSession: (dayId, deload, returning) => {
        const id = uid()
        set((s) => ({
          sessions: [
            ...s.sessions,
            {
              id, dayId, date: todayStr(), startedAt: Date.now(), endedAt: null, sets: [], flags: {},
              deload: !!deload, returning: returning || null,
            },
          ],
          activeId: id,
        }))
        return id
      },
      logSet: (entry) =>
        set((s) => ({ sessions: mapActive(s, (x) => ({ ...x, sets: [...x.sets, { id: uid(), ts: Date.now(), ...entry }] })) })),
      updateSet: (setId, patch) =>
        set((s) => ({
          sessions: mapActive(s, (x) => ({ ...x, sets: x.sets.map((y) => (y.id === setId ? { ...y, ...patch } : y)) })),
        })),
      deleteSet: (setId) =>
        set((s) => ({ sessions: mapActive(s, (x) => ({ ...x, sets: x.sets.filter((y) => y.id !== setId) })) })),
      toggleWarm: (id) =>
        set((s) => ({
          sessions: mapActive(s, (x) => ({ ...x, warm: { ...x.warm, [id]: !x.warm?.[id] } })),
        })),
      setCardio: (cardio) => set((s) => ({ sessions: mapActive(s, (x) => ({ ...x, cardio })), rest: null })),
      updateCardio: (patch) =>
        set((s) => ({ sessions: mapActive(s, (x) => ({ ...x, cardio: { ...(x.cardio || {}), ...patch } })) })),
      logActivity: (date, patch) =>
        set((s) => ({ activity: { ...s.activity, [date]: { ...(s.activity[date] || {}), ...patch } } })),
      toggleFlag: (key) =>
        set((s) => ({
          sessions: mapActive(s, (x) => ({ ...x, flags: { ...x.flags, [key]: !x.flags?.[key] } })),
        })),
      finishSession: () =>
        set((s) => ({
          sessions: s.sessions
            .map((x) => (x.id === s.activeId ? { ...x, endedAt: Date.now() } : x))
            .filter((x) => x.id !== s.activeId || x.sets.length > 0 || x.cardio?.roundsDone > 0),
          activeId: null,
          rest: null,
        })),
      discardSession: () =>
        set((s) => ({ sessions: s.sessions.filter((x) => x.id !== s.activeId), activeId: null, rest: null })),
      deleteSession: (id) => set((s) => ({ sessions: s.sessions.filter((x) => x.id !== id) })),

      setSwap: (exId, name) =>
        set((s) => {
          const swaps = { ...s.swaps }
          if (name) swaps[exId] = name
          else delete swaps[exId]
          return { swaps }
        }),

      startRest: (seconds, label, extra = {}) =>
        set({ rest: { id: uid(), endsAt: Date.now() + seconds * 1000, total: seconds, label, ...extra } }),
      extendRest: (sec) =>
        set((s) => {
          if (!s.rest) return {}
          const endsAt = Math.max(Date.now() + 1000, s.rest.endsAt + sec * 1000)
          return { rest: { ...s.rest, endsAt, total: Math.max(1, s.rest.total + (endsAt - s.rest.endsAt) / 1000) } }
        }),
      clearRest: () => set({ rest: null }),

      logWeight: (kg, date = todayStr()) =>
        set((s) => ({
          weights: [...s.weights.filter((w) => w.date !== date), { date, kg }].sort((a, b) => a.date.localeCompare(b.date)),
        })),
      deleteWeight: (date) => set((s) => ({ weights: s.weights.filter((w) => w.date !== date) })),

      addFood: (date, item, qty = 1) => get().addFoods(date, [item], qty)[0],
      addFoods: (date, items, qty = 1) => {
        const entries = items.map((item) => foodEntry(item, qty))
        set((s) => ({ food: { ...s.food, [date]: [...(s.food[date] || []), ...entries] } }))
        return entries.map((e) => e.id)
      },
      removeFood: (date, id) => set((s) => ({ food: { ...s.food, [date]: (s.food[date] || []).filter((f) => f.id !== id) } })),
      removeFoods: (date, ids) =>
        set((s) => ({ food: { ...s.food, [date]: (s.food[date] || []).filter((f) => !ids.includes(f.id)) } })),
      saveMeal: (meal) =>
        set((s) => {
          const m = { ...meal, id: meal.id || 'm-' + uid() }
          return { meals: [...s.meals.filter((x) => x.id !== m.id), m] }
        }),
      deleteMeal: (id) => set((s) => ({ meals: s.meals.filter((m) => m.id !== id) })),
      addCheckin: (c) =>
        set((s) => ({
          checkins: [...s.checkins.filter((x) => x.week !== c.week), c].sort((a, b) => a.week.localeCompare(b.week)),
          settings: { ...s.settings, kcalTarget: c.to },
        })),
      addCustomFood: (item) => set((s) => ({ customFoods: [...s.customFoods, { ...item, id: 'c-' + uid(), custom: true }] })),
      removeCustomFood: (id) => set((s) => ({ customFoods: s.customFoods.filter((f) => f.id !== id) })),

      exportData: () => {
        const s = get()
        return Object.fromEntries(DATA_KEYS.map((k) => [k, s[k]]))
      },
      importData: (data) => set(Object.fromEntries(DATA_KEYS.filter((k) => k in data).map((k) => [k, data[k]]))),
    }),
    {
      name: 'iron-v2',
      version: 1,
      merge: (persisted, current) => ({
        ...current,
        ...persisted,
        meals: persisted?.meals || [],
        checkins: persisted?.checkins || [],
        settings: { ...current.settings, ...(persisted?.settings || {}) },
      }),
    }
  )
)

export const useActiveSession = () => useStore((s) => s.sessions.find((x) => x.id === s.activeId) || null)
