export const FOODS = [
  { id: 'whey', name: 'Whey scoop', protein: 24, kcal: 120, group: 'fixed' },
  { id: 'amul-shake', name: 'Amul blueberry shake', protein: 20, kcal: 138, group: 'fixed' },
  { id: 'eggs', name: 'Eggs 2 whole + 4 whites', protein: 27, kcal: 212, group: 'fixed', egg: true },
  { id: 'hp-paneer', name: 'HP paneer 100 g', protein: 25, kcal: 170, group: 'protein' },
  { id: 'soya', name: 'Soya chunks 50 g dry', protein: 26, kcal: 175, group: 'protein' },
  { id: 'pb-sandwich', name: 'PB sandwich · Pintola HP 2 tbsp + 2 Zero Maida', protein: 16, kcal: 310, group: 'protein' },
  { id: 'curd', name: 'Curd 1 bowl', protein: 5, kcal: 90, group: 'protein' },
  { id: 'palak-paneer', name: 'Palak paneer · 100 g Milky Mist paneer', protein: 22, kcal: 400, group: 'meal' },
  { id: 'soya-tehri', name: 'Soya tehri · 1 plate (⅓ of the pot)', protein: 25, kcal: 465, group: 'meal' },
  { id: 'dal', name: 'Dal 1 katori', protein: 7, kcal: 120, group: 'meal' },
  { id: 'phulka', name: 'Phulka', protein: 3, kcal: 100, group: 'meal' },
  { id: 'rice', name: 'Rice 1 cup', protein: 4, kcal: 200, group: 'meal' },
  { id: 'sabzi', name: 'Sabzi 1 katori', protein: 3, kcal: 100, group: 'meal' },
  { id: 'fruit', name: 'Fruit', protein: 1, kcal: 80, group: 'meal' },
  { id: 'oil', name: 'Oil / ghee 1 tsp', protein: 0, kcal: 45, group: 'meal' },
  { id: 'coffee', name: 'Sleepy Owl vanilla coffee · 150 ml milk', protein: 5, kcal: 95, group: 'meal' },
]

export const isEggDay = (date) => {
  const d = new Date(date + 'T12:00:00').getDay()
  return d !== 2 && d !== 4
}
