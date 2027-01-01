// Animated technique demos, keyed like the form guides. Side-view figures face
// right; viewBox is 240×200 with the floor at y=188. `frames` run from the
// start of the rep to its hardest point; tempo is seconds (go, hold, back).

const STAND = [110, 184]
const SLOW = { go: 1, hold: 0.5, back: 2, holdStart: 0.5 }
const PAUSE = { go: 1, hold: 1, back: 2, holdStart: 0.4 }

const bench = (x1, y1, x2, y2, legs = []) => [
  { t: 'line', p: [x1, y1, x2, y2], w: 7 },
  ...legs.map(([x, y]) => ({ t: 'line', p: [x, y, x, 188], w: 4 })),
]

const smithRail = (top, bottom) => [
  { t: 'rect', p: [Math.min(top, bottom) - 20, 184, 72, 4], cls: 'equip-solid' },
  { t: 'line', p: [top, 4, bottom, 188], w: 4, cls: 'rail' },
]

const smithQuad = {
  name: 'Quad (Day 2)',
  view: 'side',
  tempo: SLOW,
  hl: ['quads', 'glutes'],
  scene: smithRail(98, 129),
  props: [{ t: 'plate', at: 'S', dx: -2.5, dy: 0, r: 10 }],
  frames: [
    { ankle: [118, 184], hip: [111.9, 91.7], torso: -6, hand: [104, 38], elbow: -1 },
    { ankle: [118, 184], hip: [102.5, 150.3], torso: 14, hand: [114, 98], elbow: -1 },
  ],
  arrows: [{ from: [80, 34], to: [91, 96] }],
  labels: [
    { at: [4, -18], text: 'Rail tops lean behind you' },
    { at: [4, 120], text: 'Bar drifts toward' },
    { at: [4, 131], text: 'your toes' },
    { at: [236, -18], text: 'Knees travel forward', anchor: 'end' },
  ],
}

const smithGlute = {
  name: 'Glute (turned around)',
  view: 'side',
  tempo: SLOW,
  hl: ['glutes', 'hams'],
  scene: smithRail(122, 91),
  props: [{ t: 'plate', at: 'S', dx: -2.5, dy: 0, r: 10 }],
  frames: [
    { ankle: [130, 184], hip: [114.1, 91.9], torso: 4, hand: [116, 38], elbow: -1 },
    { ankle: [130, 184], hip: [79, 152.5], torso: 30, hand: [105, 106], elbow: -1 },
  ],
  arrows: [{ from: [140, 34], to: [130, 96] }],
  labels: [
    { at: [236, -18], text: 'Rail tops lean in front', anchor: 'end' },
    { at: [236, 120], text: 'Bar drifts toward', anchor: 'end' },
    { at: [236, 131], text: 'your heels', anchor: 'end' },
    { at: [4, -18], text: 'Hips push back' },
  ],
}

function legPress(high) {
  const hip = [80, 150]
  const up = high ? 14 : 0
  const atPlate = (s) => {
    const a = [152 - 28.3 * s + -9.9 * (up / 14), 99.5 + 28.3 * s - 9.9 * (up / 14)]
    return a
  }
  return {
    view: 'side',
    tempo: SLOW,
    hl: high ? ['glutes', 'hams'] : ['quads', 'glutes'],
    scene: [
      { t: 'line', p: [96, 182, 206, 72], w: 4, cls: 'rail' },
      { t: 'line', p: [74, 157, 26, 123], w: 8 },
      { t: 'line', p: [70, 160, 104, 170], w: 8 },
      { t: 'line', p: [84, 168, 84, 188], w: 4 },
    ],
    props: [{ t: 'plat', at: 'A', dx: -2.8 + 9.9 * (up / 14), dy: -8.5 + 9.9 * (up / 14), a: -45, len: 54 }],
    frames: [
      { hip, torso: -55, ankle: atPlate(0), foot: -45, hand: [92, 156], elbow: 1 },
      { hip, torso: -55, ankle: atPlate(1), foot: -45, hand: [92, 156], elbow: 1 },
    ],
    labels: high
      ? [{ at: [4, -18], text: 'Feet high on the plate' }, { at: [4, -6], text: 'Hips stay down on the seat' }]
      : [{ at: [4, -18], text: 'Feet mid-plate, shoulder-width' }, { at: [4, -6], text: 'Lower back stays on the pad' }],
  }
}

const press = (bar, extra = {}) => ({
  view: 'side',
  tempo: SLOW,
  hl: ['chest', 'delts', 'triceps'],
  scene: [...bench(152, 141, 86, 103, [[120, 124]]), { t: 'line', p: [146, 140, 178, 140], w: 7 }],
  props: [bar],
  frames: [
    { hip: [150, 132], torso: 300, ankle: [190, 184], hand: [104, 48], elbow: 1 },
    { hip: [150, 132], torso: 300, ankle: [190, 184], hand: [114, 98], elbow: 1 },
  ],
  labels: [{ at: [4, -18], text: '30° bench' }, { at: [4, -6], text: 'Lower to the upper chest' }],
  ...extra,
})

const seatedPull = (label) => ({
  view: 'side',
  tempo: SLOW,
  hl: ['back', 'biceps'],
  scene: [
    { t: 'line', p: [86, 146, 150, 146], w: 7 },
    { t: 'line', p: [118, 146, 118, 188], w: 4 },
    { t: 'circle', c: [150, 129], r: 6 },
  ],
  props: [{ t: 'cable', from: [104, 0], at: 'W' }, { t: 'handle', at: 'W' }],
  frames: [
    { hip: [110, 140], torso: -12, thigh: 90, shin: 172, hand: [104, 26], elbow: 1 },
    { hip: [110, 140], torso: -15, thigh: 90, shin: 172, hand: [112, 86], elbow: 1 },
  ],
  labels: [{ at: [4, -18], text: label }, { at: [4, -6], text: 'Elbows drive down to your sides' }],
})

const lateral = (extra) => ({
  view: 'front',
  tempo: SLOW,
  hl: ['delts'],
  dumbbells: true,
  frames: [{ abd: 12 }, { abd: 88 }],
  labels: [{ at: [4, -18], text: 'Up to shoulder height, no higher' }, { at: [4, -6], text: 'Lead with the elbows' }],
  ...extra,
})

const topFly = (extra) => ({
  view: 'top',
  tempo: SLOW,
  hl: ['chest'],
  frames: [{ arm: -8 }, { arm: 112 }],
  labels: [{ at: [4, -18], text: 'Seen from above' }, { at: [4, -6], text: 'Big hug: elbows keep a fixed bend' }],
  ...extra,
})

const curl = (extra) => ({
  view: 'side',
  tempo: SLOW,
  hl: ['biceps'],
  props: [{ t: 'db', at: 'W', r: 6 }],
  frames: [
    { ankle: STAND, hip: [110, 90], torso: 0, uarm: 178, farm: 178 },
    { ankle: STAND, hip: [110, 90], torso: 0, uarm: 172, farm: 30 },
  ],
  labels: [{ at: [4, -18], text: 'Elbows stay pinned at your sides' }],
  ...extra,
})

export const DEMOS = {
  'smith-squat': { variants: [smithQuad, smithGlute] },

  'back-squat': {
    view: 'side',
    tempo: SLOW,
    hl: ['quads', 'glutes'],
    scene: [{ t: 'line', p: [117, 20, 117, 120], w: 1, cls: 'guide' }],
    props: [{ t: 'plate', at: 'S', dx: -3, dy: 0, r: 12 }],
    frames: [
      { ankle: STAND, hip: [113, 90], torso: 3, hand: [111, 38], elbow: -1 },
      { ankle: STAND, hip: [82, 148], torso: 35, hand: [111, 106], elbow: -1 },
    ],
    labels: [{ at: [122, 30], text: 'Bar stays over mid-foot' }, { at: [4, -18], text: 'Sit down between your heels' }],
  },

  'leg-press': legPress(false),
  'leg-press-high': legPress(true),

  'leg-curl': {
    view: 'side',
    tempo: PAUSE,
    hl: ['hams'],
    scene: [...bench(80, 137, 150, 137, [[100, 140]]), { t: 'line', p: [86, 136, 76, 80], w: 7 }],
    props: [
      { t: 'pad', bone: ['H', 'K'], u: 0.85, off: 8, side: -1, r: 6 },
      { t: 'pad', bone: ['K', 'A'], u: 0.85, off: 8, side: 1, r: 6 },
    ],
    frames: [
      { hip: [100, 130], torso: -10, thigh: 90, shin: 95, uarm: 175, farm: 110 },
      { hip: [100, 130], torso: -10, thigh: 90, shin: 205, uarm: 175, farm: 110 },
    ],
    labels: [{ at: [4, -18], text: 'Seated: knees line up with the pivot' }, { at: [4, -6], text: 'Curl, pause, lower slowly' }],
  },

  'leg-ext': {
    view: 'side',
    tempo: PAUSE,
    hl: ['quads'],
    scene: [...bench(80, 137, 150, 137, [[100, 140]]), { t: 'line', p: [86, 136, 80, 80], w: 7 }],
    props: [{ t: 'pad', bone: ['K', 'A'], u: 0.85, off: 8, side: -1, r: 6 }],
    frames: [
      { hip: [100, 130], torso: -5, thigh: 90, shin: 178, uarm: 175, farm: 120 },
      { hip: [100, 130], torso: -5, thigh: 90, shin: 96, uarm: 175, farm: 120 },
    ],
    labels: [{ at: [4, -18], text: 'Knee lines up with the pivot' }, { at: [4, -6], text: 'Squeeze 1 s at the top' }],
  },

  'calf-lp': {
    view: 'side',
    tempo: { go: 0.8, hold: 1, back: 1.6, holdStart: 1.2 },
    hl: ['calves'],
    scene: [
      { t: 'line', p: [96, 182, 206, 72], w: 4, cls: 'rail' },
      { t: 'line', p: [74, 157, 26, 123], w: 8 },
      { t: 'line', p: [70, 160, 104, 170], w: 8 },
      { t: 'line', p: [84, 168, 84, 188], w: 4 },
    ],
    props: [{ t: 'plat', at: 'T', dx: -10.6, dy: -14.8, a: -45, len: 40 }],
    frames: [
      { hip: [80, 150], torso: -55, ankle: [158, 101.2], foot: -62, hand: [92, 156], elbow: 1 },
      { hip: [80, 150], torso: -55, ankle: [158, 101.2], foot: 4, hand: [92, 156], elbow: 1 },
    ],
    labels: [{ at: [4, -18], text: 'Knees straight, balls of feet on the edge' }, { at: [4, -6], text: 'Deep stretch, pause at the bottom' }],
  },

  'cable-crunch': {
    view: 'side',
    tempo: PAUSE,
    hl: ['abs'],
    scene: [{ t: 'circle', c: [200, 10], r: 5 }],
    props: [{ t: 'cable', from: [200, 10], at: 'W' }],
    frames: [
      { hip: [110, 134], torso: 18, thigh: 180, shin: 270, foot: 180, hand: [140, 70], elbow: 1, neck: 10 },
      { hip: [110, 134], torso: 66, thigh: 180, shin: 270, foot: 180, hand: [168, 120], elbow: 1, neck: 24 },
    ],
    labels: [{ at: [4, -18], text: 'Round your spine down' }, { at: [4, -6], text: 'Hips stay still' }],
  },

  'incline-bb-press': press({ t: 'plate', at: 'W', r: 11 }),
  'incline-db-press': press({ t: 'db', at: 'W', r: 7 }, { hl: ['chest', 'delts'] }),

  'flat-db-press': {
    view: 'side',
    tempo: SLOW,
    hl: ['chest', 'delts', 'triceps'],
    scene: bench(76, 148, 168, 148, [[90, 151], [156, 151]]),
    props: [{ t: 'db', at: 'W', r: 7 }],
    frames: [
      { hip: [150, 140], torso: 270, ankle: [192, 184], hand: [98, 84], elbow: 1 },
      { hip: [150, 140], torso: 270, ankle: [192, 184], hand: [108, 124], elbow: 1 },
    ],
    labels: [{ at: [4, -18], text: 'Dumbbells down to chest level' }, { at: [4, -6], text: 'Elbows about 45° from your body' }],
  },

  'machine-press': {
    view: 'side',
    tempo: SLOW,
    hl: ['delts', 'triceps'],
    scene: [...bench(84, 146, 140, 146, [[110, 149]]), { t: 'line', p: [92, 146, 82, 76], w: 7 }],
    props: [{ t: 'handle', at: 'W' }],
    frames: [
      { hip: [104, 140], torso: -6, thigh: 90, shin: 175, hand: [106, 80], elbow: 1 },
      { hip: [104, 140], torso: -6, thigh: 90, shin: 175, hand: [104, 28], elbow: 1 },
    ],
    labels: [{ at: [4, -18], text: 'Handles start at shoulder level' }, { at: [4, -6], text: 'Press up, back stays on the pad' }],
  },

  'seated-db-press': {
    view: 'side',
    tempo: SLOW,
    hl: ['delts', 'triceps'],
    scene: [...bench(84, 146, 140, 146, [[110, 149]]), { t: 'line', p: [94, 146, 82, 70], w: 7 }],
    props: [{ t: 'db', at: 'W', r: 7 }],
    frames: [
      { hip: [104, 140], torso: -8, thigh: 90, shin: 175, hand: [108, 80], elbow: 1 },
      { hip: [104, 140], torso: -8, thigh: 90, shin: 175, hand: [100, 28], elbow: 1 },
    ],
    labels: [{ at: [4, -18], text: 'Bench nearly upright' }, { at: [4, -6], text: 'Press up, lower to ear level' }],
  },

  'cs-row': {
    view: 'side',
    tempo: PAUSE,
    hl: ['back', 'delts'],
    scene: [
      ...bench(80, 146, 136, 146, [[104, 149]]),
      { t: 'line', p: [117, 72, 119, 122], w: 9 },
      { t: 'line', p: [140, 125, 140, 188], w: 4 },
    ],
    props: [{ t: 'lever', from: [176, 150], at: 'W' }, { t: 'handle', at: 'W' }],
    frames: [
      { hip: [100, 140], torso: 8, thigh: 90, shin: 172, hand: [160, 96], elbow: 1 },
      { hip: [100, 140], torso: 8, thigh: 90, shin: 172, hand: [124, 100], elbow: 1 },
    ],
    labels: [{ at: [4, -18], text: 'Chest stays on the pad' }, { at: [4, -6], text: 'Pull elbows back, squeeze 1 s' }],
  },

  'pulldown-neutral': seatedPull('Neutral grip, lean back slightly'),
  'pulldown-wide': seatedPull('Wide grip, pull to upper chest'),

  'db-row': {
    view: 'side',
    tempo: PAUSE,
    hl: ['back', 'biceps'],
    scene: [{ t: 'rect', p: [36, 152, 140, 7] }, { t: 'line', p: [50, 159, 50, 188], w: 4 }, { t: 'line', p: [160, 159, 160, 188], w: 4 }],
    props: [{ t: 'db', at: 'W', r: 7 }],
    frames: [
      { hip: [100, 110], torso: 80, ankle: [90, 184], ankle2: [58, 148], foot2: 270, hand: [158, 156], elbow: 1 },
      { hip: [100, 110], torso: 80, ankle: [90, 184], ankle2: [58, 148], foot2: 270, hand: [125, 134], elbow: 1 },
    ],
    labels: [{ at: [4, -18], text: 'Back flat, one knee on the bench' }, { at: [4, -6], text: 'Pull the dumbbell to your hip' }],
  },

  'db-row-chest': {
    view: 'side',
    tempo: PAUSE,
    hl: ['back', 'biceps'],
    scene: [{ t: 'line', p: [91, 132, 146, 86], w: 7 }, { t: 'line', p: [118, 110, 118, 188], w: 4 }],
    props: [{ t: 'db', at: 'W', r: 7 }],
    frames: [
      { hip: [95, 120], torso: 50, ankle: [72, 184], hand: [140, 142], elbow: 1 },
      { hip: [95, 120], torso: 50, ankle: [72, 184], hand: [115, 132], elbow: 1 },
    ],
    labels: [{ at: [4, -18], text: 'Chest on a 30–45° bench' }, { at: [4, -6], text: 'Row the dumbbells up and back' }],
  },

  'cable-row': {
    view: 'side',
    tempo: PAUSE,
    hl: ['back', 'biceps'],
    scene: [{ t: 'rect', p: [64, 166, 70, 8] }, { t: 'line', p: [173, 138, 173, 186], w: 6 }, { t: 'circle', c: [216, 150], r: 5 }],
    props: [{ t: 'cable', from: [216, 150], at: 'W' }, { t: 'handle', at: 'W' }],
    frames: [
      { hip: [90, 160], torso: 14, ankle: [168, 162], foot: 0, hand: [160, 118], elbow: 1 },
      { hip: [90, 160], torso: -4, ankle: [168, 162], foot: 0, hand: [110, 124], elbow: 1 },
    ],
    labels: [{ at: [4, -18], text: 'Sit tall, small lean only' }, { at: [4, -6], text: 'Handle to your belly button' }],
  },

  'rev-pec-deck': topFly({
    hl: ['reardelts'],
    pads: true,
    bend: 4,
    frames: [{ arm: 100 }, { arm: -6 }],
    labels: [{ at: [4, -18], text: 'Seen from above, chest on the pad' }, { at: [4, -6], text: 'Arms sweep wide and back' }],
  }),

  'pec-deck': topFly({ pads: true }),
  'cable-fly-mid': topFly({ cables: true }),
  'cable-fly': {
    view: 'side',
    tempo: SLOW,
    hl: ['chest', 'delts'],
    scene: [{ t: 'circle', c: [70, 184], r: 4 }],
    props: [{ t: 'cable', from: [70, 184], at: 'W' }, { t: 'handle', at: 'W' }],
    frames: [
      { ankle: [120, 184], ankle2: [96, 184], hip: [110, 92], torso: 4, uarm: 186, farm: 176 },
      { ankle: [120, 184], ankle2: [96, 184], hip: [110, 92], torso: 4, uarm: 86, farm: 80 },
    ],
    labels: [{ at: [4, -18], text: 'Low pulleys: sweep up and in' }, { at: [4, -6], text: 'Hands finish at chin height' }],
  },

  'db-lateral': lateral(),
  'seated-lateral': lateral({ frames: [{ abd: 12, seated: true }, { abd: 88, seated: true }], scene: [{ t: 'rect', p: [92, 146, 56, 7] }] }),
  'leanaway-lateral': lateral({
    scene: [{ t: 'line', p: [78, 10, 78, 188], w: 5 }],
    frames: [{ abd: 0, tilt: 15, hold: [82, 96] }, { abd: 88, tilt: 15, hold: [82, 96] }],
    labels: [{ at: [236, -18], text: 'Hold a post, lean away', anchor: 'end' }, { at: [236, -6], text: 'Hardest at the bottom', anchor: 'end' }],
  }),

  'incline-db-curl': curl({
    hl: ['biceps'],
    scene: [...bench(112, 146, 160, 146, [[136, 149]]), { t: 'line', p: [136, 146, 98, 88], w: 7 }],
    frames: [
      { hip: [130, 140], torso: -35, thigh: 80, shin: 172, uarm: 180, farm: 180 },
      { hip: [130, 140], torso: -35, thigh: 80, shin: 172, uarm: 180, farm: 40 },
    ],
    labels: [{ at: [4, -18], text: 'Arms hang behind your body' }, { at: [4, -6], text: 'Upper arm stays still' }],
  }),
  'hammer-curl': curl({
    hl: ['forearm', 'biceps'],
    props: [{ t: 'dbn', at: 'W', rel: ['E', 'W'], ra: -90 }],
    labels: [{ at: [4, -18], text: 'Thumbs up the whole way' }, { at: [4, -6], text: 'Elbows pinned at your sides' }],
  }),
  'cable-curl': curl({
    scene: [{ t: 'circle', c: [200, 184], r: 4 }],
    props: [{ t: 'cable', from: [200, 184], at: 'W' }, { t: 'handle', at: 'W' }],
  }),
  'bayesian-curl': curl({
    scene: [{ t: 'circle', c: [24, 150], r: 5 }],
    props: [{ t: 'cable', from: [24, 150], at: 'W' }, { t: 'handle', at: 'W' }],
    frames: [
      { ankle: [124, 184], ankle2: [88, 184], hip: [106, 96], torso: 4, uarm: 200, farm: 200 },
      { ankle: [124, 184], ankle2: [88, 184], hip: [106, 96], torso: 4, uarm: 198, farm: 15 },
    ],
    labels: [{ at: [236, -18], text: 'Face away, arm starts behind you', anchor: 'end' }, { at: [236, -6], text: 'Elbow stays back as you curl', anchor: 'end' }],
  }),

  'rope-pushdown': {
    view: 'side',
    tempo: PAUSE,
    hl: ['triceps'],
    scene: [{ t: 'circle', c: [160, 6], r: 5 }],
    props: [{ t: 'cable', from: [160, 6], at: 'W' }, { t: 'handle', at: 'W' }],
    frames: [
      { ankle: STAND, hip: [110, 90], torso: 10, uarm: 174, farm: 62 },
      { ankle: STAND, hip: [110, 90], torso: 10, uarm: 174, farm: 176 },
    ],
    labels: [{ at: [4, -18], text: 'Elbows pinned at your sides' }, { at: [4, -6], text: 'Spread the rope at the bottom' }],
  },

  'oh-ext': {
    view: 'side',
    tempo: SLOW,
    hl: ['triceps'],
    scene: [{ t: 'circle', c: [24, 70], r: 5 }],
    props: [{ t: 'cable', from: [24, 70], at: 'W' }, { t: 'handle', at: 'W' }],
    frames: [
      { ankle: [124, 184], ankle2: [88, 184], hip: [104, 98], torso: 25, uarm: 36, farm: 212 },
      { ankle: [124, 184], ankle2: [88, 184], hip: [104, 98], torso: 25, uarm: 36, farm: 396 },
    ],
    labels: [{ at: [236, -18], text: 'Face away from the pulley', anchor: 'end' }, { at: [236, -6], text: 'Elbows point forward, stay still', anchor: 'end' }],
  },

  rdl: {
    view: 'side',
    tempo: SLOW,
    hl: ['hams', 'glutes'],
    props: [{ t: 'plate', at: 'W', r: 12 }],
    frames: [
      { ankle: STAND, hip: [106, 92], torso: 0, hand: [107, 96], elbow: 1 },
      { ankle: STAND, hip: [76, 100], torso: 70, hand: [114, 138], elbow: 1 },
    ],
    labels: [{ at: [4, -18], text: 'Push your hips back' }, { at: [4, -6], text: 'Bar slides down the thighs' }],
  },

  'hip-thrust': {
    view: 'side',
    tempo: PAUSE,
    hl: ['glutes'],
    scene: [{ t: 'rect', p: [10, 140, 60, 10] }, { t: 'line', p: [40, 150, 40, 188], w: 4 }],
    props: [{ t: 'pad', at: 'H', dy: -9, r: 7 }],
    frames: [
      { hip: [96, 166], torso: 305, ankle: [165, 184], hand: [94, 158], elbow: 1, neck: 30 },
      { hip: [117, 136], torso: 272, ankle: [165, 184], hand: [116, 128], elbow: 1, neck: 40 },
    ],
    labels: [{ at: [4, -18], text: 'Shins vertical at the top' }, { at: [4, -6], text: 'Tuck your chin, squeeze 1 s' }],
  },

  'hip-thrust-bb': {
    view: 'side',
    tempo: PAUSE,
    hl: ['glutes'],
    scene: [{ t: 'rect', p: [10, 140, 60, 10] }, { t: 'line', p: [40, 150, 40, 188], w: 4 }],
    props: [{ t: 'plate', at: 'H', dy: -10, r: 14 }],
    frames: [
      { hip: [96, 166], torso: 305, ankle: [165, 184], hand: [94, 156], elbow: 1, neck: 30 },
      { hip: [117, 136], torso: 272, ankle: [165, 184], hand: [116, 126], elbow: 1, neck: 40 },
    ],
    labels: [{ at: [4, -18], text: 'Bar padded across the hips' }, { at: [4, -6], text: 'Shins vertical at the top' }],
  },

  'seated-calf': {
    view: 'side',
    tempo: { go: 0.8, hold: 1, back: 1.6, holdStart: 1.2 },
    hl: ['calves'],
    scene: [...bench(70, 137, 116, 137, [[92, 140]]), { t: 'rect', p: [146, 176, 24, 12] }],
    props: [{ t: 'pad', bone: ['H', 'K'], u: 0.88, off: 8, side: -1, r: 6 }],
    frames: [
      { hip: [90, 130], torso: 0, toe: [154, 175], foot: 66, uarm: 170, farm: 120 },
      { hip: [90, 130], torso: 0, toe: [154, 175], foot: 128, uarm: 170, farm: 120 },
    ],
    labels: [{ at: [4, -18], text: 'Pad just above the knees' }, { at: [4, -6], text: 'Full stretch, pause, then up high' }],
  },

  'knee-raise': {
    view: 'side',
    tempo: PAUSE,
    hl: ['abs'],
    scene: [{ t: 'line', p: [99, 8, 99, 116], w: 7 }, { t: 'rect', p: [104, 63, 46, 6] }, { t: 'line', p: [99, 116, 99, 188], w: 5 }, { t: 'line', p: [146, 69, 146, 188], w: 4 }],
    frames: [
      { hip: [108, 88], torso: 0, thigh: 176, shin: 180, foot: 120, uarm: 180, farm: 90 },
      { hip: [112, 80], torso: -6, thigh: 52, shin: 168, foot: 120, uarm: 180, farm: 90 },
    ],
    labels: [{ at: [236, -18], text: 'Curl your pelvis up', anchor: 'end' }, { at: [236, -6], text: 'Lower slowly, no swinging', anchor: 'end' }],
  },

  'assisted-pullup': {
    view: 'side',
    tempo: PAUSE,
    hl: ['back', 'biceps'],
    scene: [{ t: 'line', p: [80, 6, 150, 6], w: 5 }],
    props: [{ t: 'lever', from: [40, 176], at: 'K', dy: 6 }],
    frames: [
      { hip: [110, 118], torso: 2, thigh: 180, shin: 270, foot: 230, hand: [114, 6], elbow: -1 },
      { hip: [106, 84], torso: -4, thigh: 180, shin: 270, foot: 230, hand: [114, 6], elbow: -1 },
    ],
    labels: [{ at: [4, -18], text: 'Knees on the pad' }, { at: [4, -6], text: 'Chest up to the bar' }],
  },
}

export const demoFor = (id) => DEMOS[id]
