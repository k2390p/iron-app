import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { FOODS, isEggDay, menuFor, menuStatus, forPaneer } from '../data/foods'
import { todayStr, addDays, fmtDate } from '../logic/dates'
import { fillGap } from '../logic/gap'
import { Ring, Sheet, Icon, useLongPress } from '../components/ui'

const short = (name) => name.split(' · ')[0]

function RecipeSheet({ item, onClose }) {
  const r = item.recipe
  return (
    <Sheet title={item.name} onClose={onClose}>
      <p className="muted small">{r.makes}</p>
      <div className="form-h">Ingredients</div>
      <ul className="recipe-list">
        {r.ingredients.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <div className="form-h">Method</div>
      <ol className="form-steps">
        {r.steps.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ol>
      <div className="form-h">Tips</div>
      <ul className="recipe-list">
        {r.tips.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </Sheet>
  )
}

function MenuCard({ date, entries, byId, paneer, onAdd, onRemove }) {
  const menu = menuFor(date, paneer)
  const status = menuStatus(menu, entries)
  const sum = (ids) =>
    ids.reduce((t, id) => ({ protein: t.protein + (byId[id]?.protein || 0), kcal: t.kcal + (byId[id]?.kcal || 0) }), { protein: 0, kcal: 0 })
  const total = sum(menu.slots.flatMap((s) => s.items))
  return (
    <div className="card menu-card">
      <div className="menu-head">
        <div>
          <div className="label">
            {date === todayStr() ? "Today's menu" : 'Menu'} · {menu.label}
          </div>
          <div className="muted small tnum">
            {total.protein} g protein · {total.kcal.toLocaleString()} kcal if you eat it all
          </div>
        </div>
        <span className="muted small tnum">
          {status.filter((s) => s.complete).length}/{status.length}
        </span>
      </div>
      {status.map(({ slot, done, complete }) => {
        const items = slot.items.map((id, i) => byId[id] && { ...byId[id], slot: slot.id, entry: done[i] }).filter(Boolean)
        const t = sum(slot.items)
        return (
          <div key={slot.id} className={'menu-slot' + (complete ? ' done' : '')}>
            <button
              className="menu-tick"
              aria-label={complete ? `Remove ${slot.label}` : `Log ${slot.label}`}
              onClick={() =>
                complete ? onRemove([...new Set(done)]) : onAdd(items.filter((it) => !it.entry), slot.label)
              }
            >
              {complete && Icon.check}
            </button>
            <div className="menu-body">
              <div className="menu-slot-head">
                <span>{slot.label}</span>
                <span className="muted small tnum">
                  <span className="cyan">{t.protein} g</span> · {t.kcal}
                </span>
              </div>
              {items.map((it, i) => (
                <button
                  key={it.id + i}
                  className={'menu-item' + (it.entry ? ' on' : '')}
                  onClick={() => (it.entry ? onRemove([it.entry]) : onAdd([it], it.name))}
                >
                  <span className="menu-item-name">{it.name}</span>
                  <span className="menu-item-portion">{it.portion}</span>
                </button>
              ))}
            </div>
          </div>
        )
      })}
      <p className="muted small">Tap a circle to log the whole slot, or one line for just that item. Tap again to remove it.</p>
    </div>
  )
}

function groupEntries(entries) {
  const map = new Map()
  for (const e of entries) {
    const k = e.itemId === 'adhoc' ? e.id : e.itemId
    const g = map.get(k) || { key: k, itemId: e.itemId, name: e.name, qty: 0, protein: 0, kcal: 0, ids: [], ts: 0, unit: e }
    g.qty += e.qty
    g.protein += e.protein
    g.kcal += e.kcal
    g.ids.push(e.id)
    g.ts = Math.max(g.ts, e.ts)
    map.set(k, g)
  }
  return [...map.values()].sort((a, b) => b.ts - a.ts)
}

const mealTotals = (meal, byId) =>
  meal.items.reduce(
    (t, { itemId, n }) => {
      const it = byId[itemId]
      return it ? { protein: t.protein + it.protein * n, kcal: t.kcal + it.kcal * n } : t
    },
    { protein: 0, kcal: 0 }
  )

function MealEditor({ meal, items, byId, todayCounts, onSave, onDelete, onClose }) {
  const [name, setName] = useState(meal?.name || '')
  const [counts, setCounts] = useState(() => Object.fromEntries((meal?.items || []).map((i) => [i.itemId, i.n])))
  const list = Object.entries(counts)
    .filter(([, n]) => n > 0)
    .map(([itemId, n]) => ({ itemId, n }))
  const tot = mealTotals({ items: list }, byId)
  const bump = (id, d) => setCounts((c) => ({ ...c, [id]: Math.max(0, (c[id] || 0) + d) }))
  return (
    <Sheet title={meal ? 'Edit meal' : 'New meal'} onClose={onClose}>
      <input className="text-input" placeholder="Name (e.g. Usual dinner)" value={name} onChange={(e) => setName(e.target.value)} />
      {!meal && Object.keys(todayCounts).length > 0 && (
        <button className="link" onClick={() => setCounts({ ...todayCounts })}>
          Start from today's log
        </button>
      )}
      <div className="meal-items">
        {items.map((it) => (
          <div key={it.id} className={'meal-item' + (counts[it.id] ? ' on' : '')}>
            <div>
              <div>{short(it.name)}</div>
              <div className="muted small tnum">
                {it.portion ? `${it.portion} · ` : ''}
                {it.protein} g · {it.kcal} kcal
              </div>
            </div>
            <div className="mini-step">
              <button onClick={() => bump(it.id, -1)} disabled={!counts[it.id]}>
                −
              </button>
              <span className="tnum">{counts[it.id] || 0}</span>
              <button onClick={() => bump(it.id, 1)}>+</button>
            </div>
          </div>
        ))}
      </div>
      <div className="meal-total tnum">
        <span className="cyan">{Math.round(tot.protein)} g protein</span> · {Math.round(tot.kcal)} kcal
      </div>
      <button
        className="btn-primary big"
        disabled={!name.trim() || !list.length}
        onClick={() => onSave({ id: meal?.id, name: name.trim(), items: list })}
      >
        Save meal
      </button>
      {meal && (
        <button className="link danger center" onClick={onDelete}>
          Delete meal
        </button>
      )}
    </Sheet>
  )
}

export default function Food() {
  const [date, setDate] = useState(todayStr())
  const entries = useStore((s) => s.food[date] || [])
  const customFoods = useStore((s) => s.customFoods)
  const meals = useStore((s) => s.meals)
  const settings = useStore((s) => s.settings)
  const addFoods = useStore((s) => s.addFoods)
  const removeFood = useStore((s) => s.removeFood)
  const removeFoods = useStore((s) => s.removeFoods)
  const addCustomFood = useStore((s) => s.addCustomFood)
  const removeCustomFood = useStore((s) => s.removeCustomFood)
  const saveMeal = useStore((s) => s.saveMeal)
  const deleteMeal = useStore((s) => s.deleteMeal)
  const setSetting = useStore((s) => s.setSetting)
  const paneer = settings.paneer ?? 'hp'
  const hold = useLongPress()
  const [recipe, setRecipe] = useState(null)
  const [customOpen, setCustomOpen] = useState(false)
  const [mealEdit, setMealEdit] = useState(null)
  const [form, setForm] = useState({ name: '', protein: '', kcal: '', save: true })
  const [flash, setFlash] = useState(null)
  const [undo, setUndo] = useState(null)
  const lastAdd = useRef(null)

  useEffect(() => {
    if (!undo) return
    const t = setTimeout(() => setUndo(null), 4500)
    return () => clearTimeout(t)
  }, [undo])

  const protein = entries.reduce((a, f) => a + f.protein, 0)
  const kcal = entries.reduce((a, f) => a + f.kcal, 0)
  const eggDay = isEggDay(date)
  const isToday = date === todayStr()
  const counts = entries.reduce((m, e) => ({ ...m, [e.itemId]: (m[e.itemId] || 0) + e.qty }), {})
  const items = [...FOODS, ...customFoods]
  const byId = Object.fromEntries(items.map((i) => [i.id, i]))
  const proteinLeft = Math.max(0, Math.round(settings.proteinTarget - protein))
  const kcalLeft = Math.max(0, settings.kcalTarget - kcal)
  const shown = forPaneer(items, paneer)
  const gap = isToday ? fillGap(shown, proteinLeft, settings.kcalTarget - kcal, { eggDay, counts }) : []

  const addMany = (list, text) => {
    const ids = addFoods(date, list)
    setUndo({ ids, text })
  }

  const add = (item) => {
    const now = Date.now()
    const again = lastAdd.current && lastAdd.current.id === item.id && now - lastAdd.current.ts < 2500
    lastAdd.current = { id: item.id, ts: now }
    addMany([item], again ? `${short(item.name)} added again (×${(counts[item.id] || 0) + 1}). Double tap?` : `Added ${short(item.name)}`)
    setFlash(item.id)
    setTimeout(() => setFlash(null), 400)
  }

  const portionOf = (g) => byId[g.itemId]?.portion || g.name.split(' · ').slice(1).join(' · ')

  const itemForGroup = (g) =>
    byId[g.itemId] || { id: g.itemId, name: g.name, protein: g.unit.protein / g.unit.qty, kcal: g.unit.kcal / g.unit.qty }

  const addMeal = (meal) => {
    const list = meal.items.flatMap(({ itemId, n }) => (byId[itemId] ? Array(n).fill(byId[itemId]) : []))
    if (list.length) addMany(list, `Added ${meal.name} (${list.length} items)`)
  }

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
          <b className="cyan">{proteinLeft} g</b> protein left
        </span>
        <span>
          <b className="pink">{kcalLeft.toLocaleString()}</b> kcal left
        </span>
      </div>
      <MenuCard
        date={date}
        entries={entries}
        byId={byId}
        paneer={paneer}
        onAdd={(list, what) => list.length && addMany(list, `Added ${what}`)}
        onRemove={(ids) => removeFoods(date, ids)}
      />

      {gap.length > 0 && (
        <>
          <div className="section-title">Fill the gap</div>
          <div className="card gap-card">
            {gap.map((g) => (
              <div key={g.items.map((x) => x.item.id + x.n).join()} className="gap-row">
                <div>
                  <div>{g.items.map(({ item, n }) => (n > 1 ? `${n}× ` : '') + short(item.name)).join(' + ')}</div>
                  <div className="muted small tnum">
                    <span className="cyan">+{g.protein} g</span> · {g.kcal} kcal → {Math.round(protein + g.protein)} g ·{' '}
                    {(kcal + g.kcal).toLocaleString()} kcal
                    {g.over > 0 && <div className="orange">{g.over} kcal over target, still a deficit. Worth it for the protein.</div>}
                  </div>
                </div>
                <button
                  className="pill"
                  onClick={() =>
                    addMany(
                      g.items.flatMap(({ item, n }) => Array(n).fill(item)),
                      `Added ${g.items.length} item${g.items.length > 1 ? 's' : ''}`
                    )
                  }
                >
                  Add
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="section-title">Meals</div>
      <div className="food-grid">
        {meals.map((m) => {
          const t = mealTotals(m, byId)
          return (
            <button
              key={m.id}
              className="food-tile meal"
              {...hold(
                () => setMealEdit(m),
                () => addMeal(m)
              )}
            >
              <div className="food-name">{m.name}</div>
              <div className="food-macros tnum">
                <span className="cyan">{Math.round(t.protein)} g</span> · {Math.round(t.kcal)}
              </div>
            </button>
          )
        })}
        <button className="food-tile add" onClick={() => setMealEdit('new')}>
          <div className="food-name">+ New meal</div>
          <div className="food-macros">one-tap combo</div>
        </button>
      </div>
      {meals.length > 0 && <p className="muted small">Hold a meal to edit it.</p>}

      <div className="section-title quick-head">
        <span>Quick add</span>
        <span className="seg paneer-seg" role="group" aria-label="Paneer">
          {[
            ['regular', 'Paneer'],
            ['hp', 'HP paneer'],
          ].map(([k, l]) => (
            <button key={k} className={paneer === k ? 'on' : ''} onClick={() => setSetting('paneer', k)}>
              {l}
            </button>
          ))}
        </span>
      </div>
      <div className="food-grid">
        {shown.map((f) => {
          const disabled = f.egg && !eggDay
          return (
            <button
              key={f.id}
              className={'food-tile' + (flash === f.id ? ' flash' : '') + (disabled ? ' disabled' : '')}
              {...hold(
                () => {
                  if (f.recipe) setRecipe(f)
                  else if (f.custom && confirm(`Remove "${f.name}" from quick add?`)) removeCustomFood(f.id)
                },
                () => !disabled && add(f)
              )}
            >
              {f.recipe && <span className="recipe-tag">Recipe</span>}
              {counts[f.id] ? <span className="count">{counts[f.id]}</span> : null}
              <div className="food-name">{f.name}</div>
              {f.portion && <div className="food-portion">{f.portion}</div>}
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
      <p className="muted small">Hold a tile marked Recipe to see how to make it. Hold a custom tile to remove it.</p>

      <div className="section-title">Logged {entries.length ? `· ${entries.length}` : ''}</div>
      <div className="card list">
        {entries.length === 0 && <div className="muted small pad">Nothing yet. Tap a tile above.</div>}
        {groupEntries(entries).map((g) => (
          <div key={g.key} className="food-row">
            <div>
              <div>
                {short(g.name)}
                {g.qty !== 1 && <b className="qty-badge tnum">×{+g.qty.toFixed(2)}</b>}
              </div>
              <div className="muted small tnum">
                {new Date(g.ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                {portionOf(g) && ` · ${portionOf(g)}`}
              </div>
            </div>
            <div className="tnum food-row-macros">
              <span className="cyan">{+g.protein.toFixed(1)} g</span>
              <span>{g.kcal}</span>
            </div>
            {g.itemId === 'adhoc' ? (
              <button className="x-btn" onClick={() => removeFood(date, g.ids[0])} aria-label="remove">
                ×
              </button>
            ) : (
              <div className="mini-step">
                <button onClick={() => removeFood(date, g.ids[g.ids.length - 1])} aria-label="one less">
                  −
                </button>
                <button onClick={() => add(itemForGroup(g))} aria-label="one more">
                  +
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {undo && (
        <div className="undo-toast">
          <span>{undo.text}</span>
          <button
            onClick={() => {
              removeFoods(date, undo.ids)
              setUndo(null)
              lastAdd.current = null
            }}
          >
            Undo
          </button>
        </div>
      )}

      {recipe && <RecipeSheet item={recipe} onClose={() => setRecipe(null)} />}

      {mealEdit && (
        <MealEditor
          meal={mealEdit === 'new' ? null : mealEdit}
          items={items.filter((f) => !f.paneer || f.paneer === paneer || mealEdit.items?.some((i) => i.itemId === f.id))}
          byId={byId}
          todayCounts={Object.fromEntries(Object.entries(counts).filter(([id]) => byId[id]))}
          onSave={(m) => {
            saveMeal(m)
            setMealEdit(null)
          }}
          onDelete={() => {
            if (confirm('Delete this meal?')) {
              deleteMeal(mealEdit.id)
              setMealEdit(null)
            }
          }}
          onClose={() => setMealEdit(null)}
        />
      )}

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
              addMany([{ ...item, id: 'adhoc' }], `Added ${item.name}`)
              setForm({ name: '', protein: '', kcal: '', save: true })
              setCustomOpen(false)
            }}
          >
            Add
          </button>
          <p className="muted small">Hold a custom tile to remove it.</p>
        </Sheet>
      )}

      <p className="muted small build-stamp">App version {__BUILD__}</p>
    </div>
  )
}
