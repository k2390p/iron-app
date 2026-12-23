import { useState } from 'react'
import { useStore } from '../store'
import { FOODS, isEggDay } from '../data/foods'
import { todayStr, addDays, fmtDate } from '../logic/dates'
import { Ring, Sheet } from '../components/ui'

export default function Food() {
  const [date, setDate] = useState(todayStr())
  const entries = useStore((s) => s.food[date] || [])
  const customFoods = useStore((s) => s.customFoods)
  const settings = useStore((s) => s.settings)
  const addFood = useStore((s) => s.addFood)
  const removeFood = useStore((s) => s.removeFood)
  const addCustomFood = useStore((s) => s.addCustomFood)
  const removeCustomFood = useStore((s) => s.removeCustomFood)
  const [customOpen, setCustomOpen] = useState(false)
  const [form, setForm] = useState({ name: '', protein: '', kcal: '', save: true })
  const [flash, setFlash] = useState(null)

  const protein = entries.reduce((a, f) => a + f.protein, 0)
  const kcal = entries.reduce((a, f) => a + f.kcal, 0)
  const eggDay = isEggDay(date)
  const isToday = date === todayStr()
  const counts = entries.reduce((m, e) => ({ ...m, [e.itemId]: (m[e.itemId] || 0) + e.qty }), {})

  const add = (item, qty = 1) => {
    addFood(date, item, qty)
    setFlash(item.id)
    setTimeout(() => setFlash(null), 400)
  }

  const items = [...FOODS, ...customFoods]

  return (
    <div className="screen">
      <header className="large-header">
        <div className="date-nav">
          <button className="link" onClick={() => setDate(addDays(date, -1))}>
            ‹ Prev
          </button>
          <div className="eyebrow">{isToday ? 'Today' : fmtDate(date)}</div>
          <button className="link" disabled={isToday} onClick={() => setDate(addDays(date, 1))}>
            Next ›
          </button>
        </div>
        <h1>Food</h1>
      </header>

      <div className="card food-rings">
        <Ring value={protein} max={settings.proteinTarget} color="#5ac8fa" size={132} stroke={15}>
          <div className="ring-num tnum">{Math.round(protein)}</div>
          <div className="ring-unit">/ {settings.proteinTarget} g protein</div>
        </Ring>
        <Ring value={kcal} max={settings.kcalTarget} color="#ff375f" size={132} stroke={15}>
          <div className="ring-num tnum">{kcal.toLocaleString()}</div>
          <div className="ring-unit">/ {settings.kcalTarget.toLocaleString()} kcal</div>
        </Ring>
      </div>
      <div className="remaining tnum">
        <span>
          <b className="cyan">{Math.max(0, Math.round(settings.proteinTarget - protein))} g</b> protein left
        </span>
        <span>
          <b className="pink">{Math.max(0, settings.kcalTarget - kcal).toLocaleString()}</b> kcal left
        </span>
      </div>
      {!eggDay && <div className="banner">No eggs today. Use HP paneer 100 g or soya 50 g for the 25 g gap.</div>}

      <div className="section-title">Quick add</div>
      <div className="food-grid">
        {items.map((f) => {
          const disabled = f.egg && !eggDay
          return (
            <button
              key={f.id}
              className={'food-tile' + (flash === f.id ? ' flash' : '') + (disabled ? ' disabled' : '')}
              onClick={() => !disabled && add(f)}
              onContextMenu={(e) => {
                e.preventDefault()
                if (f.custom && confirm(`Remove "${f.name}" from quick add?`)) removeCustomFood(f.id)
              }}
            >
              {counts[f.id] ? <span className="count">{counts[f.id]}</span> : null}
              <div className="food-name">{f.name}</div>
              <div className="food-macros tnum">
                <span className="cyan">{f.protein} g</span> · {f.kcal}
              </div>
            </button>
          )
        })}
        <button className="food-tile add" onClick={() => setCustomOpen(true)}>
          <div className="food-name">+ Custom</div>
          <div className="food-macros">anything else</div>
        </button>
      </div>

      <div className="section-title">Logged {entries.length ? `· ${entries.length}` : ''}</div>
      <div className="card list">
        {entries.length === 0 && <div className="muted small pad">Nothing yet. Tap a tile above.</div>}
        {[...entries].reverse().map((e) => (
          <div key={e.id} className="food-row">
            <div>
              <div>
                {e.name}
                {e.qty !== 1 ? ` × ${e.qty}` : ''}
              </div>
              <div className="muted small tnum">
                {new Date(e.ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
              </div>
            </div>
            <div className="tnum food-row-macros">
              <span className="cyan">{e.protein} g</span>
              <span>{e.kcal}</span>
            </div>
            <button className="x-btn" onClick={() => removeFood(date, e.id)} aria-label="remove">
              ×
            </button>
          </div>
        ))}
      </div>

      {customOpen && (
        <Sheet title="Custom food" onClose={() => setCustomOpen(false)}>
          <input
            className="text-input"
            placeholder="Name (e.g. Office lunch thali)"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <div className="two-col">
            <input
              className="text-input"
              inputMode="decimal"
              placeholder="Protein g"
              value={form.protein}
              onChange={(e) => setForm({ ...form, protein: e.target.value })}
            />
            <input
              className="text-input"
              inputMode="numeric"
              placeholder="kcal"
              value={form.kcal}
              onChange={(e) => setForm({ ...form, kcal: e.target.value })}
            />
          </div>
          <label className="check-row">
            <input type="checkbox" checked={form.save} onChange={(e) => setForm({ ...form, save: e.target.checked })} />
            Save as a quick-add tile
          </label>
          <button
            className="btn-primary big"
            disabled={!form.name.trim() || form.kcal === ''}
            onClick={() => {
              const item = { name: form.name.trim(), protein: +form.protein || 0, kcal: +form.kcal || 0 }
              if (form.save) addCustomFood(item)
              add({ ...item, id: 'adhoc' })
              setForm({ name: '', protein: '', kcal: '', save: true })
              setCustomOpen(false)
            }}
          >
            Add
          </button>
          <p className="muted small">Long-press a custom tile to remove it.</p>
        </Sheet>
      )}
    </div>
  )
}
