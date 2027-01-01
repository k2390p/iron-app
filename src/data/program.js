// Load conventions: barbell = total incl. 20 kg bar · db = per dumbbell ·
// plates = plates added (Smith, leg press, calf) · machine/cable = stack number.

const ex = (id, name, sets, repMin, repMax, rest, rir, rirDefault, start, equip, extra = {}) => ({
  id, name, sets, repMin, repMax, rest, rir, rirDefault, start, equip, ...extra,
})

const GENERAL = ['5 min elliptical', 'Shoulder circles, arm swings, band pull-aparts · 2 min']

// VO2 max finisher after the upper days that aren't followed by a leg day.
// Hard target is 85–95% of max HR (~183 at 36). Speeds in km/h, incline in %.
export const FINISHER = {
  name: 'Treadmill 4×4',
  warm: 180,
  hard: 240,
  easy: 180,
  hr: '155–170',
  warmSet: { speed: 5, incline: 4 },
  easySet: { speed: 4.5, incline: 2 },
  start: { speed: 5.5, incline: 10 },
  maxIncline: 15,
  minIncline: 4,
}

export const DAYS = [
  {
    id: 'd1', num: 1, weekday: 'Mon', title: 'Upper — Heavy', minutes: 70,
    warmup: [...GENERAL],
    exercises: [
      ex('incline-bb-press', 'Incline barbell press', 4, 6, 8, 180, '2 (last set 1)', 2, 50, 'barbell',
        { setup: 'Bench 30° · 1st–2nd notch', note: 'Aim for 55–60 kg by week 3', ramp: 'heavy' }),
      ex('cs-row', 'Chest-supported row machine', 3, 6, 10, 120, '1–2', 2, 40, 'machine', { note: 'Pause 1 s at the top' }),
      ex('seated-db-press', 'Seated DB shoulder press', 3, 8, 10, 120, '1–2', 2, 15, 'db', { setup: 'Bench 80–85°' }),
      ex('pulldown-neutral', 'Lat pulldown, neutral grip', 3, 8, 12, 120, '1–2', 2, 50, 'machine', { note: 'Elbows down to ribs', ramp: 'light' }),
      ex('db-lateral', 'Standing DB lateral raise', 4, 12, 20, 60, '0–1', 1, 7.5, 'db',
        { note: 'Reps first: move up only at 20 reps on all sets', repsFirst: true }),
    ],
  },
  {
    id: 'd2', num: 2, weekday: 'Tue', title: 'Legs — Squat', minutes: 70,
    warmup: [
      ...GENERAL,
      'Mobility: pass-throughs 2 × 10, doorway chest stretch 30 s/side, lat stretch 30 s/side',
      'Back-squat test: empty bar, wide thumbs-over grip, 3 × 5',
    ],
    exercises: [
      ex('smith-squat', 'Smith machine squat', 4, 6, 10, 180, '2', 2, 40, 'plates',
        { setup: 'Bar travels toward your toes · feet under the bar', note: 'Hip crease below knee. Swap to barbell back squat once the bar test is comfortable', ramp: 'heavy' }),
      ex('leg-press', 'Leg press', 3, 10, 15, 120, '1–2', 2, 100, 'plates', { note: "Don't lock knees" }),
      ex('leg-curl', 'Leg curl', 3, 10, 12, 90, '1', 1, 30, 'machine', { note: '2 s lowering' }),
      ex('leg-ext', 'Leg extension', 3, 12, 15, 60, '0–1', 1, 30, 'machine', { note: '1 s squeeze at top' }),
      ex('calf-lp', 'Calf raise on leg press', 3, 10, 15, 60, '1', 1, 80, 'plates', { note: '2 s pause at the stretch' }),
      ex('cable-crunch', 'Cable crunch', 3, 10, 15, 60, '1', 1, 30, 'machine', { note: 'Ribs to hips' }),
    ],
  },
  {
    id: 'd3', num: 3, weekday: 'Wed', title: 'Back Width + Rear Delts + Biceps', minutes: 65, finisher: true,
    warmup: [...GENERAL],
    exercises: [
      ex('pulldown-wide', 'Wide-grip lat pulldown', 4, 8, 12, 120, '1–2', 2, 45, 'machine', { note: 'Chest up, pull to collarbone', ramp: 'medium' }),
      ex('db-row', 'One-arm dumbbell row', 3, 8, 12, 90, '1–2', 2, 27.5, 'db', { setup: 'Reps per arm', note: 'Alternate arms' }),
      ex('cable-row', 'Seated cable row', 3, 10, 12, 90, '1', 1, 40, 'machine', { note: 'Squeeze shoulder blades 1 s' }),
      ex('rev-pec-deck', 'Reverse pec deck', 3, 12, 20, 60, '0–1', 1, 25, 'machine'),
      ex('incline-db-curl', 'Incline dumbbell curl', 3, 10, 12, 60, '0–1', 1, 8, 'db',
        { setup: 'Bench 60° → 45°', note: 'Start at 60°; 45° once elbow is fine. Achy → cable curl' }),
      ex('hammer-curl', 'Hammer curl', 2, 10, 12, 60, '0–1', 1, 10, 'db'),
    ],
  },
  {
    id: 'd4', num: 4, weekday: 'Thu', title: 'Shoulders + Chest + Triceps', minutes: 70,
    warmup: [...GENERAL],
    exercises: [
      ex('flat-db-press', 'Flat dumbbell press', 4, 6, 10, 150, '1–2', 2, 27.5, 'db', { ramp: 'heavy' }),
      ex('machine-press', 'Machine shoulder press', 3, 8, 12, 120, '1–2', 2, 30, 'machine', { note: 'Calibrate on set 1' }),
      ex('leanaway-lateral', 'Lean-away single-arm DB lateral', 4, 12, 15, 60, '0–1', 1, 7.5, 'db',
        { setup: 'Reps per arm', note: 'Hold rack, lean ~15°, alternate arms', repsFirst: true }),
      ex('pec-deck', 'Pec deck', 3, 12, 15, 60, '0–1', 1, 30, 'machine'),
      ex('rope-pushdown', 'Rope pushdown', 3, 10, 15, 60, '0–1', 1, 25, 'machine'),
      ex('oh-ext', 'Overhead cable extension', 2, 12, 15, 60, '1', 1, 15, 'machine', { note: 'Elbow aches → 2 more pushdown sets instead' }),
    ],
  },
  {
    id: 'd5', num: 5, weekday: 'Fri', title: 'Legs — Hinge', minutes: 70,
    warmup: [...GENERAL, 'Glute bridge 2 × 12, bodyweight good morning 1 × 10'],
    exercises: [
      ex('rdl', 'Romanian deadlift', 4, 6, 10, 180, '2', 2, 50, 'barbell', { note: 'Soft knees, bar close, stop at hamstring stretch', ramp: 'heavy' }),
      ex('hip-thrust', 'Hip thrust machine', 3, 8, 12, 120, '1', 1, 40, 'barbell', { bar: 10, setup: 'Log plates + the 10 kg arm', note: '1 s squeeze at top' }),
      ex('leg-press-high', 'Leg press, feet high', 3, 10, 15, 120, '1–2', 2, 90, 'plates'),
      ex('leg-curl-2', 'Leg curl', 3, 10, 15, 90, '0–1', 1, 27.5, 'machine'),
      ex('leg-ext-2', 'Leg extension', 2, 15, 20, 60, '0–1', 1, 25, 'machine'),
      ex('seated-calf', 'Seated calf raise', 3, 12, 15, 60, '1', 1, 20, 'plates'),
      ex('knee-raise', 'Vertical knee raise', 3, 10, 15, 60, '1', 1, 0, 'bw', { note: 'No swinging' }),
    ],
  },
  {
    id: 'd6', num: 6, weekday: 'Sat', title: 'Upper — Pump', minutes: 55, finisher: true,
    warmup: [...GENERAL],
    exercises: [
      ex('incline-db-press', 'Incline dumbbell press', 3, 10, 12, 0, '1', 1, 20, 'db', { tag: 'A1', setup: 'Bench 30°', next: 'cs-row-pump', ramp: 'light' }),
      ex('cs-row-pump', 'Chest-supported row', 3, 12, 15, 60, '1', 1, 30, 'machine', { tag: 'A2' }),
      ex('cable-fly', 'Low-to-high cable fly', 3, 12, 15, 0, '1', 1, 7.5, 'machine',
        { tag: 'B1', setup: 'Pulleys lowest · kg per side', note: 'Hands finish at chin height', next: 'rear-delt-deck' }),
      ex('rear-delt-deck', 'Rear-delt pec deck', 2, 15, 20, 60, '1', 1, 20, 'machine', { tag: 'B2' }),
      ex('seated-lateral', 'Seated DB lateral raise', 3, 15, 20, 45, '0–1', 1, 5, 'db', { tag: 'C', repsFirst: true }),
      ex('bayesian-curl', 'Bayesian cable curl', 3, 12, 15, 0, '1', 1, 7.5, 'machine',
        { tag: 'D1', setup: 'One arm at a time · pulley low, face away', next: 'oh-ext-pump' }),
      ex('oh-ext-pump', 'Overhead cable extension', 3, 12, 15, 60, '1', 1, 15, 'machine', { tag: 'D2', note: 'Elbow aches → rope pushdown instead' }),
    ],
  },
]

export const SWAPS = {
  'cs-row': ['DB row chest-down on 30–45° bench'],
  'cs-row-pump': ['DB row chest-down on 30–45° bench'],
  'pulldown-neutral': ['Assisted pull-up'],
  'pulldown-wide': ['Assisted pull-up'],
  'leg-press': ['Smith squat'],
  'leg-press-high': ['Smith squat'],
  'pec-deck': ['Cable fly'],
  'hip-thrust': ['Smith hip thrust', 'Barbell hip thrust'],
  'machine-press': ['Seated DB shoulder press'],
  'cable-row': ['Chest-supported row machine'],
  'smith-squat': ['Barbell back squat'],
  'incline-db-curl': ['Cable curl'],
  'oh-ext': ['Rope pushdown'],
  'oh-ext-pump': ['Rope pushdown'],
  'bayesian-curl': ['Cable curl'],
}

export const dayById = (id) => DAYS.find((d) => d.id === id)

export const exById = (id) => {
  for (const d of DAYS) {
    const e = d.exercises.find((x) => x.id === id)
    if (e) return e
  }
  return null
}

export const EQUIP_LABEL = {
  barbell: 'kg total',
  db: 'kg / DB',
  plates: 'kg plates',
  machine: 'kg',
  bw: 'bodyweight',
}
