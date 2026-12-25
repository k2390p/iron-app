// Photo demos for the form sheet: one or two frames per exercise (start and
// end of the rep) with numbered cue markers. Files live in public/form as
// `<id>-a.webp` / `<id>-b.webp`. Marker x/y are percentages of the frame; `f`
// is the frame index the marker belongs to.

export const PHOTOS = {
  'incline-bb-press': {
    frames: ['Top', 'Bottom'],
    marks: [
      { f: 0, x: 57, y: 17, t: 'Lockout: bar stacked over the shoulders' },
      { f: 1, x: 55, y: 43, t: 'Touch lightly 3–5 cm below the collarbone' },
      { f: 1, x: 54, y: 54, t: 'Forearms vertical, elbows 45–60° out' },
      { f: 1, x: 31, y: 62, t: 'Butt stays on the bench' },
    ],
  },
  'cs-row': {
    frames: ['Stretch', 'Squeeze'],
    marks: [
      { f: 0, x: 42, y: 38, t: 'Arms long: let the shoulder blades slide forward' },
      { f: 1, x: 78, y: 42, t: 'Elbows back toward the hips, pause 1 s' },
      { f: 1, x: 62, y: 38, t: 'Chest stays on the pad' },
    ],
  },
  'seated-db-press': {
    frames: ['Bottom', 'Top'],
    marks: [
      { f: 0, x: 66, y: 21, t: 'Start with the dumbbells at ear or jaw level' },
      { f: 0, x: 50, y: 40, t: 'Back on the pad, ribs down' },
      { f: 1, x: 52, y: 7, t: 'Press up and slightly in, stop before they touch' },
    ],
  },
  'pulldown-neutral': {
    frames: ['Stretch', 'Pull'],
    marks: [
      { f: 0, x: 61, y: 12, t: 'Arms fully straight at the top' },
      { f: 0, x: 53, y: 58, t: 'Thighs locked under the pad' },
      { f: 1, x: 66, y: 37, t: 'Handle to the top of the chest' },
      { f: 1, x: 73, y: 49, t: 'Elbows drive down to the ribs' },
    ],
  },
  'db-lateral': {
    frames: ['Bottom', 'Top'],
    marks: [
      { f: 0, x: 41, y: 43, t: 'Elbows slightly bent, locked at that angle' },
      { f: 1, x: 89, y: 24, t: 'Stop at shoulder height' },
      { f: 1, x: 44, y: 20, t: 'Shoulders down: long neck' },
    ],
  },
  'smith-squat': {
    frames: ['Top', 'Bottom'],
    note: 'Quad setup (Day 2): back to the plate pegs',
    marks: [
      { f: 0, x: 56, y: 22, t: 'Bar on the upper traps, not the neck' },
      { f: 0, x: 41, y: 45, t: 'Plate pegs behind you: rails lean back' },
      { f: 1, x: 64, y: 64, t: 'Knees travel forward over the toes' },
      { f: 1, x: 55, y: 42, t: 'Torso fairly upright' },
      { f: 1, x: 57, y: 91, t: 'Heels stay down' },
    ],
  },
  'back-squat': {
    frames: ['Top', 'Bottom'],
    marks: [
      { f: 0, x: 57, y: 22, t: 'Bar on the upper traps, elbows down' },
      { f: 1, x: 69, y: 62, t: 'Hip crease to knee level or just below' },
      { f: 1, x: 47, y: 60, t: 'Knees out over the toes' },
      { f: 1, x: 61, y: 40, t: 'Chest up, back neutral' },
    ],
  },
  'leg-press': {
    frames: ['Bottom'],
    marks: [
      { f: 0, x: 64, y: 30, t: 'Feet mid-platform, shoulder-width' },
      { f: 0, x: 43, y: 47, t: 'Stop around 90° at the knee' },
      { f: 0, x: 31, y: 69, t: 'Lower back stays on the pad' },
    ],
  },
  'leg-press-high': {
    frames: ['Bottom'],
    marks: [
      { f: 0, x: 61, y: 27, t: 'Feet high on the platform: push through the heels' },
      { f: 0, x: 33, y: 69, t: 'Hips stay on the pad' },
    ],
  },
  'leg-curl': {
    frames: ['Start', 'Curled'],
    marks: [
      { f: 0, x: 22, y: 51, t: 'Ankle pad just above the heel' },
      { f: 0, x: 46, y: 44, t: 'Thigh pad snug, knee at the pivot' },
      { f: 1, x: 37, y: 74, t: 'Curl all the way back' },
      { f: 1, x: 68, y: 58, t: 'Hips stay down on the seat' },
    ],
  },
  'leg-ext': {
    frames: ['Start', 'Squeeze'],
    marks: [
      { f: 0, x: 32, y: 72, t: 'Shin pad just above the ankle' },
      { f: 0, x: 55, y: 62, t: 'Hold the handles to keep the hips down' },
      { f: 1, x: 24, y: 51, t: 'Straighten fully, squeeze 1 s' },
    ],
  },
  'cable-crunch': {
    frames: ['Top', 'Crunch'],
    marks: [
      { f: 0, x: 57, y: 38, t: 'Hands stay by your ears' },
      { f: 1, x: 61, y: 52, t: 'Curl your ribs toward your hips' },
      { f: 1, x: 61, y: 70, t: 'Hips stay put: don’t sit back' },
    ],
  },
  'pulldown-wide': {
    frames: ['Stretch', 'Pull'],
    marks: [
      { f: 0, x: 72, y: 15, t: 'Grip about 1.5× shoulder-width, arms straight' },
      { f: 0, x: 53, y: 58, t: 'Thighs locked under the pad' },
      { f: 1, x: 65, y: 37, t: 'Bar to the collarbone, chest up to meet it' },
      { f: 1, x: 66, y: 51, t: 'Elbows down toward your back pockets' },
    ],
  },
  'db-row': {
    frames: ['Stretch', 'Top'],
    marks: [
      { f: 0, x: 54, y: 66, t: 'Let it hang under the shoulder' },
      { f: 0, x: 45, y: 31, t: 'Back flat, close to parallel' },
      { f: 1, x: 53, y: 44, t: 'Pull to the hip pocket' },
      { f: 1, x: 42, y: 30, t: 'Elbow close to your side' },
    ],
  },
  'db-row-chest': {
    frames: ['Stretch', 'Top'],
    marks: [
      { f: 0, x: 62, y: 72, t: 'Dumbbells hang straight down' },
      { f: 1, x: 62, y: 55, t: 'Elbows back toward the hips, pause 1 s' },
      { f: 1, x: 70, y: 39, t: 'Chest stays on the bench' },
    ],
  },
  'cable-row': {
    frames: ['Stretch', 'Pull'],
    marks: [
      { f: 0, x: 64, y: 38, t: 'Slight forward lean, back neutral' },
      { f: 1, x: 59, y: 51, t: 'Handle to the belly button' },
      { f: 1, x: 66, y: 33, t: 'Finish upright, not leaning back' },
    ],
  },
  'rev-pec-deck': {
    frames: ['Open'],
    marks: [
      { f: 0, x: 36, y: 39, t: 'Sweep out until the arms line up with your body' },
      { f: 0, x: 62, y: 46, t: 'Rear delts do it: don’t pinch the shoulder blades' },
    ],
  },
  'incline-db-curl': {
    frames: ['Stretch', 'Top'],
    marks: [
      { f: 0, x: 40, y: 60, t: 'Arms hang straight down, behind your torso' },
      { f: 1, x: 37, y: 50, t: 'Elbows stay back: no swinging forward' },
      { f: 1, x: 48, y: 30, t: 'Palms up, curl to the shoulder' },
    ],
  },
  'hammer-curl': {
    frames: ['Bottom', 'Top'],
    marks: [
      { f: 0, x: 56, y: 54, t: 'Palms facing each other' },
      { f: 1, x: 56, y: 36, t: 'Elbows pinned to your sides' },
      { f: 1, x: 58, y: 23, t: 'Curl to the shoulder, lower slowly' },
    ],
  },
  'flat-db-press': {
    frames: ['Top', 'Bottom'],
    marks: [
      { f: 0, x: 42, y: 14, t: 'Press up and slightly in, over the chest' },
      { f: 1, x: 47, y: 39, t: 'Lower until the dumbbells are level with your chest' },
      { f: 1, x: 44, y: 60, t: 'Elbows about 45° from your body' },
      { f: 1, x: 81, y: 88, t: 'Feet flat, shoulder blades pinned' },
    ],
  },
  'incline-db-press': {
    frames: ['Top', 'Bottom'],
    marks: [
      { f: 0, x: 46, y: 12, t: 'Lock out over the upper chest' },
      { f: 1, x: 50, y: 31, t: 'Lower to the upper chest, under the collarbone' },
      { f: 1, x: 47, y: 47, t: 'Elbows 45–60° out, forearms vertical' },
      { f: 1, x: 22, y: 44, t: 'Bench at 30°' },
    ],
  },
  'machine-press': {
    frames: ['Bottom', 'Top'],
    marks: [
      { f: 0, x: 63, y: 28, t: 'Handles come down to ear level' },
      { f: 1, x: 65, y: 11, t: 'Press up without slamming into lockout' },
    ],
  },
  'leanaway-lateral': {
    frames: ['Bottom', 'Top'],
    marks: [
      { f: 0, x: 73, y: 24, t: 'Hold the post, lean away about 15°' },
      { f: 0, x: 39, y: 59, t: 'Tension starts right at the bottom' },
      { f: 1, x: 22, y: 27, t: 'Raise to shoulder height, leading with the elbow' },
      { f: 1, x: 73, y: 24, t: 'Don’t pull yourself upright with this hand' },
    ],
  },
  'seated-lateral': {
    frames: ['Bottom', 'Top'],
    marks: [
      { f: 0, x: 37, y: 45, t: 'Slight bend in the elbows' },
      { f: 1, x: 79, y: 26, t: 'Lead with the elbows to shoulder height' },
      { f: 1, x: 41, y: 23, t: 'No shrug' },
    ],
  },
  'pec-deck': {
    frames: ['Open', 'Squeeze'],
    marks: [
      { f: 0, x: 24, y: 42, t: 'Open until you feel a chest stretch, no further' },
      { f: 1, x: 50, y: 45, t: 'Handles meet: squeeze 1 s' },
      { f: 1, x: 42, y: 41, t: 'Shoulders stay back on the pad' },
    ],
  },
  'cable-fly-mid': {
    frames: ['Open', 'Squeeze'],
    marks: [
      { f: 0, x: 35, y: 38, t: 'Slight elbow bend, kept fixed' },
      { f: 0, x: 50, y: 86, t: 'Staggered stance, slight forward lean' },
      { f: 1, x: 50, y: 45, t: 'Hands meet in front of the chest' },
    ],
  },
  'cable-fly': {
    frames: ['Bottom', 'Top'],
    marks: [
      { f: 0, x: 34, y: 56, t: 'Start low, elbows slightly bent' },
      { f: 1, x: 50, y: 33, t: 'Sweep up and in to chin height' },
      { f: 1, x: 44, y: 45, t: 'Elbows keep the same bend' },
    ],
  },
  'rope-pushdown': {
    frames: ['Bottom'],
    marks: [
      { f: 0, x: 49, y: 39, t: 'Elbows pinned: only the forearms move' },
      { f: 0, x: 55, y: 56, t: 'Spread the rope apart and squeeze' },
    ],
  },
  'oh-ext': {
    frames: ['Stretch', 'Lockout'],
    marks: [
      { f: 0, x: 47, y: 28, t: 'Deep stretch: rope behind the head' },
      { f: 0, x: 59, y: 29, t: 'Elbows point forward, close to your head' },
      { f: 0, x: 50, y: 60, t: 'Back to the stack, staggered stance, lean forward' },
      { f: 1, x: 70, y: 21, t: 'Extend to full lockout' },
      { f: 1, x: 63, y: 28, t: 'Upper arms stay put: elbows don’t flare' },
    ],
  },
  rdl: {
    frames: ['Top', 'Bottom'],
    marks: [
      { f: 0, x: 50, y: 56, t: 'Bar against the thighs, knees soft' },
      { f: 1, x: 50, y: 63, t: 'Bar slides down the legs to around the knee' },
      { f: 1, x: 59, y: 38, t: 'Back flat, chest proud' },
      { f: 1, x: 63, y: 50, t: 'Hips push back' },
    ],
  },
  'hip-thrust': {
    frames: ['Top'],
    marks: [
      { f: 0, x: 56, y: 44, t: 'Hips level with the knees, glutes squeezed' },
      { f: 0, x: 73, y: 52, t: 'Shins vertical at the top' },
      { f: 0, x: 31, y: 27, t: 'Chin tucked, ribs down' },
    ],
  },
  'hip-thrust-bb': {
    frames: ['Top'],
    marks: [
      { f: 0, x: 52, y: 57, t: 'Padded bar on the hip crease, hips level with the knees' },
      { f: 0, x: 73, y: 69, t: 'Shins vertical at the top' },
      { f: 0, x: 32, y: 56, t: 'Upper back on the bench edge, ribs down' },
    ],
  },
  'seated-calf': {
    frames: ['Setup'],
    marks: [
      { f: 0, x: 50, y: 47, t: 'Pad on the lower thighs, just above the knee' },
      { f: 0, x: 54, y: 82, t: 'Balls of the feet on the foot bar' },
    ],
  },
  'knee-raise': {
    frames: ['Bottom', 'Top'],
    marks: [
      { f: 0, x: 55, y: 33, t: 'Back on the pad, forearms on the rests' },
      { f: 1, x: 45, y: 37, t: 'Knees to the chest, pelvis curls up' },
    ],
  },
  'cable-curl': {
    frames: ['Bottom', 'Top'],
    marks: [
      { f: 0, x: 50, y: 44, t: 'Elbows pinned to your sides' },
      { f: 1, x: 45, y: 30, t: 'Squeeze at the top' },
    ],
  },
  'assisted-pullup': {
    frames: ['Bottom', 'Top'],
    marks: [
      { f: 0, x: 56, y: 7, t: 'Full hang at the bottom' },
      { f: 0, x: 42, y: 70, t: 'Knees on the pad' },
      { f: 1, x: 48, y: 14, t: 'Pull your chest toward the bar' },
      { f: 1, x: 57, y: 24, t: 'Elbows down to your ribs' },
    ],
  },
}

export function photoFor(id) {
  const p = PHOTOS[id]
  if (!p) return null
  const src = p.frames.map((_, i) => `${import.meta.env.BASE_URL}form/${id}-${'ab'[i]}.webp`)
  return { ...p, src }
}
