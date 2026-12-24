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

// Ticks menu items off against what's logged, slot by slot in order, so a
// tile tapped by hand still counts toward the menu.
export function menuStatus(menu, entries) {
  const left = {}
  for (const e of entries) left[e.itemId] = (left[e.itemId] || 0) + e.qty
  return menu.slots.map((slot) => {
    const done = slot.items.map((id) => {
      if ((left[id] || 0) >= 1) {
        left[id] -= 1
        return true
      }
      return false
    })
    return { slot, done, complete: done.every(Boolean) }
  })
}
