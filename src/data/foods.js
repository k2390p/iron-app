// `portion` is what one tap means, in grams wherever it can be weighed.
export const FOODS = [
  { id: 'whey', name: 'Whey', portion: '1 scoop · 30 g powder', protein: 24, kcal: 120, group: 'fixed' },
  { id: 'amul-shake', name: 'Amul blueberry shake', portion: '200 ml bottle', protein: 20, kcal: 138, group: 'fixed' },
  { id: 'eggs', name: 'Eggs', portion: '2 whole + 4 whites · 230 g', protein: 27, kcal: 212, group: 'fixed', egg: true },
  { id: 'hp-paneer', name: 'HP paneer', portion: '100 g Milky Mist high-protein', protein: 25, kcal: 204, group: 'protein' },
  { id: 'soya', name: 'Soya chunks', portion: '50 g dry', protein: 26, kcal: 175, group: 'protein' },
  { id: 'pb-sandwich', name: 'PB sandwich', portion: '32 g Pintola HP + 50 g bread (2 slices)', protein: 16, kcal: 310, group: 'protein' },
  { id: 'curd', name: 'Curd', portion: '150 g', protein: 5, kcal: 90, group: 'protein' },
  { id: 'palak-paneer', name: 'Palak paneer', portion: '100 g Milky Mist paneer + 150 g gravy', protein: 22, kcal: 400, group: 'meal', paneer: 'regular', alt: 'palak-paneer-hp' },
  { id: 'palak-paneer-hp', name: 'Palak paneer (HP)', portion: '100 g Milky Mist high-protein paneer + 150 g gravy', protein: 28, kcal: 315, group: 'meal', paneer: 'hp', alt: 'palak-paneer' },
  { id: 'matar-paneer', name: 'Matar paneer', portion: '100 g Milky Mist paneer + 75 g peas + gravy', protein: 24, kcal: 430, group: 'meal', paneer: 'regular', alt: 'matar-paneer-hp' },
  { id: 'matar-paneer-hp', name: 'Matar paneer (HP)', portion: '100 g Milky Mist high-protein paneer + 50 g peas + gravy', protein: 29, kcal: 320, group: 'meal', paneer: 'hp', alt: 'matar-paneer' },
  {
    id: 'soya-tehri', name: 'Soya tehri', portion: '400 g cooked · ⅓ of the pot', protein: 25, kcal: 465, group: 'meal',
    recipe: {
      makes: '3 plates of about 400 g · 25 g protein, 465 kcal each',
      ingredients: [
        '1 cup basmati rice (about 180 g raw), soaked 20 min',
        '100 g dry soya chunks (about 2 cups), soaked 10 min in hot salted water, squeezed hard',
        '1 onion, 1 tomato, 1 potato, 1 carrot, ½ cup peas, a handful of cauliflower or beans',
        '1 tbsp oil or ghee, no more',
        'Jeera, 1 bay leaf, 2 cloves, ginger-garlic paste, haldi, red chilli, dhaniya powder, garam masala, salt',
        '2 cups water',
      ],
      steps: [
        'Heat the oil; add jeera, bay leaf and cloves.',
        'Add the onion and cook until golden, then the ginger-garlic paste.',
        'Add the tomato and powdered spices; cook 2 minutes.',
        'Add the vegetables and squeezed soya; stir 2–3 minutes.',
        'Add the drained rice and mix gently for 1 minute.',
        'Add the water and salt. High heat for 1 whistle, then let the pressure drop on its own (about 10 min).',
        'Garnish with coriander and split into 3 equal portions.',
      ],
      tips: [
        'Weigh the empty pot first, then divide the cooked weight by 3 so each plate matches the tile.',
        'Squeeze the soya well and keep to 1 tbsp oil: each extra tbsp adds about 40 kcal a plate.',
        'Keeps 2 days in the fridge. With 150 g curd it’s about 30 g protein, 555 kcal.',
      ],
    },
  },
  { id: 'dal', name: 'Dal', portion: '150 g cooked', protein: 7, kcal: 120, group: 'meal' },
  { id: 'phulka', name: 'Phulka', portion: '1 · 30 g atta', protein: 3, kcal: 100, group: 'meal' },
  { id: 'methi-roti', name: 'Methi roti', portion: '1 · 30 g atta + ½ tsp oil in the dough', protein: 3.5, kcal: 125, group: 'meal' },
  { id: 'rice', name: 'Rice', portion: '150 g cooked', protein: 4, kcal: 200, group: 'meal' },
  { id: 'sabzi', name: 'Sabzi', portion: '150 g', protein: 3, kcal: 100, group: 'meal' },
  { id: 'fruit', name: 'Fruit', portion: '150 g', protein: 1, kcal: 80, group: 'meal' },
  { id: 'guava', name: 'Thai guava', portion: '150 g · about ⅓ of a big one', protein: 4, kcal: 100, group: 'meal' },
  { id: 'papaya', name: 'Papaya, ripe', portion: '200 g · 1 bowl of cubes', protein: 1, kcal: 85, group: 'meal' },
  { id: 'pomegranate', name: 'Pomegranate', portion: '100 g seeds · about ½ a fruit', protein: 2, kcal: 85, group: 'meal' },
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

// Paneer dishes come in regular and high-protein versions; the Food tab's
// paneer setting picks which one shows in Quick add and the menu.
const BY_ID = Object.fromEntries(FOODS.map((f) => [f.id, f]))
export const paneerId = (id, pref) => {
  const f = BY_ID[id]
  return f?.paneer && f.paneer !== pref && f.alt ? f.alt : id
}
export const forPaneer = (items, pref) => items.filter((f) => !f.paneer || f.paneer === pref)

export const menuFor = (date, pref = 'regular') => {
  const m = MENUS[isEggDay(date) ? 'egg' : 'veg']
  return { ...m, slots: m.slots.map((s) => ({ ...s, items: s.items.map((id) => paneerId(id, pref)) })) }
}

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
