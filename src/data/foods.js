// `portion` is what one tap means, in grams wherever it can be weighed.
export const FOODS = [
  { id: 'whey', name: 'Whey', portion: '1 scoop · 30 g powder', protein: 24, kcal: 120, group: 'fixed' },
  { id: 'amul-shake', name: 'Amul blueberry shake', portion: '200 ml bottle', protein: 20, kcal: 138, group: 'fixed' },
  { id: 'eggs', name: 'Eggs', portion: '2 whole + 4 whites · 230 g', protein: 27, kcal: 212, group: 'fixed', egg: true },
  { id: 'hp-paneer', name: 'HP paneer', portion: '100 g', protein: 25, kcal: 170, group: 'protein' },
  { id: 'soya', name: 'Soya chunks', portion: '50 g dry', protein: 26, kcal: 175, group: 'protein' },
  { id: 'pb-sandwich', name: 'PB sandwich', portion: '32 g Pintola HP + 50 g bread (2 slices)', protein: 16, kcal: 310, group: 'protein' },
  { id: 'curd', name: 'Curd', portion: '150 g', protein: 5, kcal: 90, group: 'protein' },
  { id: 'palak-paneer', name: 'Palak paneer', portion: '100 g Milky Mist paneer + 150 g gravy', protein: 22, kcal: 400, group: 'meal' },
  { id: 'matar-paneer', name: 'Matar paneer', portion: '100 g Milky Mist paneer + 75 g peas + gravy', protein: 24, kcal: 430, group: 'meal' },
  { id: 'soya-tehri', name: 'Soya tehri', portion: '400 g cooked · ⅓ of the pot', protein: 25, kcal: 465, group: 'meal' },
  { id: 'dal', name: 'Dal', portion: '150 g cooked', protein: 7, kcal: 120, group: 'meal' },
  { id: 'phulka', name: 'Phulka', portion: '1 · 30 g atta', protein: 3, kcal: 100, group: 'meal' },
  { id: 'rice', name: 'Rice', portion: '150 g cooked', protein: 4, kcal: 200, group: 'meal' },
  { id: 'sabzi', name: 'Sabzi', portion: '150 g', protein: 3, kcal: 100, group: 'meal' },
  { id: 'fruit', name: 'Fruit', portion: '150 g', protein: 1, kcal: 80, group: 'meal' },
  { id: 'oil', name: 'Oil / ghee', portion: '5 g · 1 tsp', protein: 0, kcal: 45, group: 'meal' },
  { id: 'coffee', name: 'Sleepy Owl coffee', portion: '2 g coffee + 150 ml milk', protein: 5, kcal: 95, group: 'meal' },
]

export const isEggDay = (date) => {
  const d = new Date(date + 'T12:00:00').getDay()
  return d !== 2 && d !== 4
}

// The standing daily menu, by time of day. Egg days ≈ 167 g / 1,823 kcal,
// veg days (Tue, Thu) ≈ 170 g / 1,891 kcal.
export const MENUS = {
  egg: {
    label: 'Egg day',
    slots: [
      { id: 'morning', label: 'Morning', items: ['coffee', 'amul-shake'] },
      { id: 'breakfast', label: 'Breakfast', items: ['eggs'] },
      { id: 'lunch', label: 'Lunch', items: ['pb-sandwich', 'amul-shake'] },
      { id: 'post', label: 'After gym', items: ['whey'] },
      { id: 'dinner', label: 'Dinner', items: ['palak-paneer', 'rice', 'curd'] },
      { id: 'night', label: 'Night', items: ['whey'] },
    ],
  },
  veg: {
    label: 'Veg day',
    slots: [
      { id: 'morning', label: 'Morning', items: ['coffee', 'amul-shake'] },
      { id: 'breakfast', label: 'Breakfast', items: ['pb-sandwich'] },
      { id: 'lunch', label: 'Lunch', items: ['soya-tehri', 'curd'] },
      { id: 'post', label: 'After gym', items: ['whey'] },
      { id: 'evening', label: 'Evening', items: ['amul-shake'] },
      { id: 'dinner', label: 'Dinner', items: ['hp-paneer', 'phulka', 'sabzi', 'oil'] },
      { id: 'night', label: 'Night', items: ['whey'] },
    ],
  },
}

export const menuFor = (date) => MENUS[isEggDay(date) ? 'egg' : 'veg']

// Ticks menu items off against what's logged. Entries logged from a slot go
// back to that slot; anything else (a tile tapped by hand) fills the
// remaining slots in order. `done[i]` is the id of the entry that ticked
// item i, or null.
export function menuStatus(menu, entries) {
  const slotItems = new Map(menu.slots.map((s) => [s.id, s.items]))
  const owned = (e) => !!slotItems.get(e.slot)?.includes(e.itemId)
  const left = new Map(entries.map((e) => [e.id, e.qty]))
  const take = (e) => {
    left.set(e.id, left.get(e.id) - 1)
    return e.id
  }
  const done = menu.slots.map((slot) =>
    slot.items.map((id) => {
      const e = entries.find((x) => x.slot === slot.id && x.itemId === id && left.get(x.id) >= 1)
      return e ? take(e) : null
    })
  )
  menu.slots.forEach((slot, s) =>
    slot.items.forEach((id, i) => {
      if (done[s][i]) return
      const e = entries.find((x) => !owned(x) && x.itemId === id && left.get(x.id) >= 1)
      if (e) done[s][i] = take(e)
    })
  )
  return menu.slots.map((slot, s) => ({ slot, done: done[s], complete: done[s].every(Boolean) }))
}
