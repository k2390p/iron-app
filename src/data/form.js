// Form guides shown in the in-app quick view. `cues[0]` is the one cue shown
// on the exercise card and during rest, so it should be the most useful one.

const PRESS_ARCH = {
  q: 'Should I arch my back?',
  a: 'A moderate arch, yes. Pull your shoulder blades back and down and keep them pinned. That lifts your chest and gives a natural arch in the upper and mid back. Butt stays on the bench, feet flat and pushing into the floor. A flat hand should slide under your lower back, not a fist. A big powerlifting arch shortens the movement, which is not the goal here.',
}

const BRACE = 'Big breath into your belly at the top, hold it while you lower and push, breathe out at the top.'

export const FORM = {
  'incline-bb-press': {
    muscles: 'Upper chest, front delts, triceps',
    feel: 'Upper chest, just below the collarbone. Not the front of the shoulder.',
    setup: [
      'Bench at 30°. Eyes under the bar when you lie back.',
      'Grip a little wider than shoulders, so forearms are vertical when the bar touches your chest.',
      'Shoulder blades back and down, chest up, feet flat.',
      'Unrack with straight arms and bring the bar over your upper chest.',
    ],
    cues: [
      'Shoulder blades pinned back and down the whole set',
      'Lower to the upper chest, just below the collarbone',
      'Elbows about 45–60° from your body, not flared straight out',
      'Press up and slightly back, finishing over your shoulders',
    ],
    mistakes: [
      'Bouncing the bar off the chest. Touch lightly, then press.',
      'Butt lifting off the bench to grind a rep.',
      'Shoulders rolling forward at the top. Keep the blades pinned.',
    ],
    faq: [
      { ...PRESS_ARCH, a: 'Less than on a flat bench, because the incline already angles you. Blades back and down, small natural arch, butt down, feet planted.' },
      { q: 'Where exactly should the bar touch?', a: 'Upper chest, roughly 3–5 cm below the collarbone. If it lands on your neck or mid-chest, shift where you sit on the bench.' },
      { q: 'Safety without a spotter?', a: 'Set the safety arms or pins just below chest height. Stop the set with 1–2 reps left. Never go to failure alone on a barbell press.' },
    ],
    breathe: BRACE,
  },

  'cs-row': {
    muscles: 'Mid back, lats, rear delts',
    feel: 'Between and below your shoulder blades.',
    setup: [
      'Seat height so the handles line up with your lower chest.',
      'Chest pad set so you can just reach the handles with straight arms.',
      'Chest stays on the pad for every rep.',
    ],
    cues: [
      'Drive elbows back toward your hips, then pause 1 s',
      'Let the shoulder blades slide forward at the stretch',
      'Squeeze, don\u2019t yank: the weight should never slam',
    ],
    mistakes: [
      'Peeling your chest off the pad to finish the rep.',
      'Shrugging up toward the ears.',
      'Cutting the stretch short at the front.',
    ],
    faq: [
      { q: 'Which grip?', a: 'Neutral (palms facing) is easiest on elbows and shoulders. Wide overhand hits the upper back and rear delts more. Use the same one each week so progress is comparable.' },
    ],
    breathe: 'Breathe out as you pull, in as the handles go forward.',
  },

  'seated-db-press': {
    muscles: 'Front and side delts, triceps',
    feel: 'Front and top of the shoulders.',
    setup: [
      'Bench at 80–85°, not fully upright.',
      'Sit with your back on the pad, feet wide and flat.',
      'Kick the dumbbells up from your knees one at a time to shoulder height.',
    ],
    cues: [
      'Ribs down: don\u2019t arch into an incline press',
      'Start with dumbbells at ear or jaw level, elbows slightly in front of you',
      'Press up and slightly in, stopping just short of clanging them',
      'Lower slowly to ear level every rep',
    ],
    mistakes: [
      'Big lower-back arch to finish reps. That turns it into a chest press.',
      'Half reps that stop at forehead height.',
      'Elbows flared straight out to the sides. Keep them about 30° forward.',
    ],
    faq: [
      { q: 'Should my back be arched?', a: 'Only the natural curve. Back stays on the pad and ribs stay down. If you have to lean back hard to finish, the weight is too heavy.' },
      { q: 'How do I put them down safely?', a: 'Bring them back to shoulder height, then lower to your knees as you sit up. Don\u2019t drop them out to the sides.' },
    ],
    breathe: 'Breathe in at the bottom, out as you press.',
  },

  'pulldown-neutral': {
    muscles: 'Lats, mid back, biceps',
    feel: 'The sides of your back, under the armpits. Biceps should be a distant second.',
    setup: [
      'Thigh pad tight so you can\u2019t lift off the seat.',
      'Neutral (palms-facing) handle, arms fully straight at the top.',
      'Sit tall, then lean back about 10–20° from the hips.',
    ],
    cues: [
      'Elbows down to your ribs; think of the hands as hooks',
      'Pull the handle to the top of your chest',
      'Keep the same lean the whole set, no rocking',
      'Let the arms go fully straight at the top for the stretch',
    ],
    mistakes: [
      'Swinging the torso back to move the weight.',
      'Stopping at chin height.',
      'Shrugging up at the top, then pulling with the arms only.',
    ],
    faq: [
      { q: 'How much should I lean back or arch?', a: 'Lean back about 10–20°, like leaning into a car seat. Keep your chest up and your lower back in its natural curve, not a hard arch. Stay at that angle for the whole set. If you need to lean past about 30° or rock to finish, the weight is too heavy.' },
      { q: 'Where does the handle go?', a: 'Top of your chest, just under the collarbone, with elbows tucked toward your ribs.' },
      { q: 'I feel it mostly in my biceps', a: 'Loosen your grip slightly and start each rep by pulling your shoulder blades down, then bend the elbows.' },
    ],
    breathe: 'Breathe out as you pull down, in on the way up.',
  },

  'db-lateral': {
    muscles: 'Side delts',
    feel: 'The outside of your shoulders. Not your traps or neck.',
    setup: [
      'Stand with feet hip-width, slight forward lean from the hips.',
      'Dumbbells at your sides, elbows slightly bent and locked at that angle.',
    ],
    cues: [
      'Lead with the elbows, out and slightly forward',
      'Raise to shoulder height, no higher',
      'Lower over 2 seconds',
      'Shoulders stay down: long neck',
    ],
    mistakes: [
      'Swinging with the hips to start the rep.',
      'Shrugging. If your traps burn first, go lighter.',
      'Dropping the weights quickly on the way down.',
    ],
    faq: [
      { q: 'Should the pinkie be up?', a: 'No. Keep your hands roughly level or thumbs slightly up. Tipping the pinkie up can pinch the shoulder.' },
      { q: 'Straight out to the sides or in front?', a: 'About 20–30° in front of your body. That\u2019s the natural line of the shoulder blade and feels smoother on the joint.' },
    ],
    breathe: 'Breathe out on the way up, in on the way down.',
  },

  'smith-squat': {
    muscles: 'Quads, glutes',
    feel: 'Mostly the front of the thighs, glutes second.',
    setup: [
      'Stand so the tops of the rails lean back, behind you. The bar then travels down and slightly toward your toes. On the Cult machine: back to the plate-storage pegs.',
      'Bar on your upper traps, not your neck. Hands just outside shoulders.',
      'Feet shoulder-width, under the bar or a few cm in front of it, toes slightly out.',
      'Set the safety stops just below your lowest position. Unrack by twisting the bar, then brace.',
    ],
    cues: [
      'Brace, then sit straight down: knees travel forward over your toes',
      'Torso stays fairly upright; lean back into the bar a little',
      'Hip crease just below the knee, as long as your lower back stays neutral',
      'Drive up through the whole foot, heels down',
    ],
    mistakes: [
      'Facing the wrong way for the day: bar drifting toward your heels turns it into a glute squat.',
      'Lower back rounding at the bottom ("butt wink"). Only go as deep as you stay neutral.',
      'Knees caving in on the way up.',
      'Heels lifting. Move your feet a little further forward.',
    ],
    faq: [
      {
        q: 'Which way do I face on an angled Smith?',
        a: 'It depends on what you want to train. With the tops of the rails leaning back behind you, the bar travels down and toward your toes, your knees bend more and the quads do most of the work. Turned around, the bar travels down and back toward your heels, your hips push back and the glutes take over. Day 2 is the quad day, so use the first way. Test with the empty bar: it should drift slightly toward your toes on the way down. Always face the same way so your weights compare.',
      },
      {
        q: 'Where do my feet go?',
        a: 'Under the bar to a few cm in front, so your heels stay down at the bottom. Feet further in front shift work toward the glutes and hamstrings, closer in toward the quads. Studies disagree on the exact split, so pick the spot where you feel your thighs working with heels flat, and use it every week.',
      },
      { q: 'Should my back be arched?', a: 'Neutral: chest up and the natural lower-back curve. Don\u2019t over-arch at the top and don\u2019t let it round at the bottom.' },
    ],
    breathe: BRACE,
  },

  'back-squat': {
    muscles: 'Quads, glutes, adductors',
    feel: 'Thighs and glutes.',
    setup: [
      'Bar in the rack at mid-chest height. Safety arms just below your bottom position.',
      'Wide thumbs-over grip, bar on upper traps, elbows pointing down.',
      'Step back two or three short steps. Feet shoulder-width, toes out 15–30°.',
    ],
    cues: [
      'Brace, then sit down between your heels',
      'Knees out over the toes',
      'Chest up and back neutral the whole way',
      'Stand up through the mid-foot',
    ],
    mistakes: [
      'Shoulders too tight to hold the bar. Widen the grip.',
      'Bar sliding up onto the neck.',
      'Rounding at the bottom. Cut depth until it stays neutral.',
    ],
    faq: [
      { q: 'Shoulder feels tight holding the bar', a: 'Widen the grip and keep thumbs over the bar. Keep doing the pass-throughs and doorway stretch before squat days.' },
    ],
    breathe: BRACE,
  },

  'leg-press': {
    muscles: 'Quads, glutes',
    feel: 'Front of the thighs.',
    setup: [
      'Backrest: the most upright notch that still lets your tailbone stay on the pad at the bottom. If your belly or thighs block the depth, recline one notch.',
      'Back and hips flat on the pad.',
      'Feet in the middle of the platform, shoulder-width, toes slightly out.',
      'Release the safety handles once your legs hold the sled.',
    ],
    cues: [
      'Lower until your knees are about 90° or just before your hips start to curl up',
      'Push through the whole foot',
      'Stop just short of locking your knees',
    ],
    mistakes: [
      'Lower back lifting off the pad at the bottom. That\u2019s your depth limit.',
      'Locking the knees out hard at the top.',
      'Bouncing out of the bottom.',
    ],
    faq: [
      { q: 'How deep?', a: 'As deep as you can while your lower back and hips stay glued to the pad. For most people that\u2019s around 90° at the knee.' },
      { q: 'Which backrest notch?', a: 'Usually the middle notches, roughly 45° from flat. Do one empty rep to 90° at the knee: if your hips curl off the pad, recline a notch; if your knees jam into your belly before 90°, recline a notch too. Once it feels right, save the notch below so you don\u2019t have to find it again.' },
    ],
    breathe: 'Breathe in on the way down, out as you push.',
  },

  'leg-press-high': {
    muscles: 'Glutes, hamstrings, quads',
    feel: 'Glutes and the back of the thighs more than the front.',
    setup: [
      'Backrest: the most upright notch that still lets your tailbone stay on the pad at the bottom. If your belly or thighs block the depth, recline one notch.',
      'Feet at the top of the platform, shoulder-width or a little wider.',
      'Back and hips flat on the pad.',
    ],
    cues: [
      'Push through your heels',
      'Lower until your hips are about to curl up, not further',
      'Don\u2019t lock your knees at the top',
    ],
    mistakes: ['Heels lifting at the bottom.', 'Lower back rounding off the pad.'],
    faq: [],
    breathe: 'Breathe in on the way down, out as you push.',
  },

  'leg-curl': {
    muscles: 'Hamstrings',
    feel: 'Back of the thighs.',
    setup: [
      'Line your knee up with the machine\u2019s pivot point.',
      'Ankle pad just above the heel.',
      'Seated: thigh pad snug. Lying: hips pressed into the bench.',
    ],
    cues: [
      'Curl all the way, then lower over 2 seconds',
      'Hips stay down: no lifting your butt to finish',
      'Point toes toward your shins for a stronger curl',
    ],
    mistakes: ['Hips rising to cheat the last reps.', 'Letting the weight drop on the way down.'],
    faq: [
      {
        q: 'Seated or lying?',
        a: 'Seated if the gym has one. Sitting puts the hamstrings on a stretch, and a 2021 study found seated curls built noticeably more hamstring muscle than lying curls over 12 weeks.',
      },
    ],
    breathe: 'Breathe out as you curl, in as you lower.',
  },

  'leg-ext': {
    muscles: 'Quads',
    feel: 'Front of the thighs, especially just above the knee.',
    setup: [
      'Back against the pad, knee lined up with the pivot.',
      'Shin pad just above the ankle.',
      'Hold the handles to keep your hips down.',
    ],
    cues: ['Straighten fully and squeeze for 1 second', 'Lower under control', 'Hips stay on the seat'],
    mistakes: ['Kicking the weight up with momentum.', 'Hips lifting off the seat.'],
    faq: [{ q: 'Knee feels uncomfortable', a: 'Move the pad slightly higher on your shin and reduce the range at the bottom. Sharp pain means stop.' }],
    breathe: 'Breathe out as you straighten, in as you lower.',
  },

  'calf-lp': {
    muscles: 'Calves',
    feel: 'Calves, with a deep stretch at the bottom.',
    setup: [
      'Balls of your feet on the bottom edge of the platform, heels hanging off.',
      'Knees straight but not locked.',
      'Keep the safety handles within reach.',
    ],
    cues: ['Pause 2 seconds at the deep stretch', 'Push up onto your big toe', 'Slow and controlled, no bouncing'],
    mistakes: ['Bouncing at the bottom.', 'Bending the knees to help.', 'Feet slipping. Go lighter until they\u2019re secure.'],
    faq: [],
    breathe: 'Normal breathing.',
  },

  'cable-crunch': {
    muscles: 'Abs',
    feel: 'Abs. Not your arms or hip flexors.',
    setup: [
      'Rope on a high pulley. Kneel facing the stack.',
      'Hold the rope beside your ears and keep your hands there.',
    ],
    cues: ['Curl your ribs toward your hips', 'Hips stay still: don\u2019t sit back on your heels', 'Breathe out hard at the bottom'],
    mistakes: ['Pulling with the arms.', 'Bending at the hips instead of rounding the spine.'],
    faq: [{ q: 'Is rounding the back okay here?', a: 'Yes. On this exercise rounding the spine is the movement. Keep it slow and controlled.' }],
    breathe: 'Breathe out as you crunch, in as you come up.',
  },

  'pulldown-wide': {
    muscles: 'Lats, upper back',
    feel: 'Outer back, under the armpits.',
    setup: [
      'Thigh pad tight.',
      'Grip about 1.5× shoulder-width, not on the very ends of the bar.',
      'Lean back about 15–20°, chest up.',
    ],
    cues: [
      'Pull to your collarbone with your chest up to meet the bar',
      'Elbows down and back toward your back pockets',
      'Arms fully straight at the top',
    ],
    mistakes: ['Pulling behind the neck.', 'Rocking back and forth.', 'Grip so wide that the range gets tiny.'],
    faq: [
      { q: 'How much should I lean back?', a: 'Around 15–20°, held steady. Chest up, natural lower-back curve, no swinging. More lean turns it into a row.' },
    ],
    breathe: 'Breathe out as you pull down, in on the way up.',
  },

  'db-row': {
    muscles: 'Lats, mid back',
    feel: 'Side of your back on the working arm.',
    setup: [
      'One knee and the same-side hand on a flat bench.',
      'Back flat, roughly parallel to the floor.',
      'Dumbbell hanging straight down under your shoulder.',
    ],
    cues: ['Pull the dumbbell to your hip pocket', 'Elbow close to your side', 'Let it stretch fully at the bottom'],
    mistakes: ['Twisting the torso to heave the weight up.', 'Pulling to the chest instead of the hip.'],
    faq: [],
    breathe: 'Breathe out as you pull, in as you lower.',
  },

  'db-row-chest': {
    muscles: 'Mid back, lats',
    feel: 'Between the shoulder blades.',
    setup: ['Bench at 30–45°. Lie chest-down, chin just over the top.', 'Dumbbells hanging straight down.'],
    cues: ['Drive elbows back toward your hips', 'Chest stays on the bench', 'Pause 1 second at the top'],
    mistakes: ['Lifting your chest off the bench.', 'Shrugging the weight up.'],
    faq: [],
    breathe: 'Breathe out as you pull.',
  },

  'cable-row': {
    muscles: 'Mid back, lats',
    feel: 'Middle of the back.',
    setup: ['Feet on the platform, knees slightly bent.', 'Sit tall with a neutral back.'],
    cues: [
      'Pull the handle to your belly button',
      'Squeeze your shoulder blades together for 1 second',
      'Reach forward a little at the stretch, return to upright as you pull',
    ],
    mistakes: ['Leaning far back to finish the rep.', 'Rounding the lower back at the front.'],
    faq: [{ q: 'How much should I move my torso?', a: 'A little: lean slightly forward at the stretch and come back to upright as you pull. Not past about 10° behind vertical.' }],
    breathe: 'Breathe out as you pull.',
  },

  'rev-pec-deck': {
    muscles: 'Rear delts, upper back',
    feel: 'The back of your shoulders.',
    setup: ['Face the pad, chest against it.', 'Handles at shoulder height, arms nearly straight.'],
    cues: ['Sweep your arms back in a wide arc until in line with your body', 'Lead with your knuckles, not by squeezing the shoulder blades', 'Light weight, slow return'],
    mistakes: ['Bending the elbows into a row.', 'Squeezing the shoulder blades hard. That moves the work to the traps.'],
    faq: [],
    breathe: 'Breathe out as you open.',
  },

  'incline-db-curl': {
    muscles: 'Biceps (long head)',
    feel: 'Biceps, with a stretch at the bottom.',
    setup: ['Bench at 60° to start, 45° once elbows are comfortable.', 'Back flat on the bench, arms hanging straight down.'],
    cues: ['Upper arms stay still, hanging behind you', 'Curl with palms up', 'Full stretch at the bottom'],
    mistakes: ['Elbows swinging forward.', 'Lifting your head and shoulders off the bench.'],
    faq: [{ q: 'Elbow aches', a: 'Raise the bench angle or switch to cable curls for the day and tap the Elbow flag.' }],
    breathe: 'Breathe out as you curl.',
  },

  'hammer-curl': {
    muscles: 'Brachialis, brachioradialis (forearm), biceps',
    feel: 'Front of the upper arm and the top of the forearm.',
    setup: ['Stand tall, dumbbells at your sides, palms facing each other.'],
    cues: ['Elbows pinned to your sides', 'Curl to the shoulder, lower slowly', 'No body swing'],
    mistakes: ['Swinging the weights up.', 'Elbows drifting forward.'],
    faq: [],
    breathe: 'Breathe out as you curl.',
  },

  'flat-db-press': {
    muscles: 'Chest, front delts, triceps',
    feel: 'Mid chest.',
    setup: [
      'Sit at the end of the bench with dumbbells on your knees.',
      'Lie back and use your knees to kick them up to your chest.',
      'Shoulder blades back and down, feet flat.',
    ],
    cues: [
      'Shoulder blades pinned, chest up',
      'Lower until the dumbbells are level with your chest',
      'Elbows about 45° from your body',
      'Press up and slightly in',
    ],
    mistakes: ['Elbows flared straight out at 90°.', 'Lowering only halfway.', 'Dropping the dumbbells out to the sides at the end.'],
    faq: [
      PRESS_ARCH,
      { q: 'How do I finish the set safely?', a: 'Bring the dumbbells to your chest, then rock up to sitting with them resting on your knees.' },
    ],
    breathe: 'Breathe in on the way down, out as you press.',
  },

  'incline-db-press': {
    muscles: 'Upper chest, front delts',
    feel: 'Upper chest.',
    setup: ['Bench at 30°.', 'Kick the dumbbells up from your knees.', 'Shoulder blades back and down.'],
    cues: ['Lower to the upper chest', 'Elbows 45–60° from your body', 'Press up and slightly in'],
    mistakes: ['Bench too steep: more shoulder, less chest.', 'Half reps.'],
    faq: [{ ...PRESS_ARCH, a: 'Small natural arch only. Blades pinned, butt on the bench, feet planted.' }],
    breathe: 'Breathe in on the way down, out as you press.',
  },

  'machine-press': {
    muscles: 'Front and side delts, triceps',
    feel: 'Shoulders.',
    setup: ['Seat height so the handles start at shoulder or ear level.', 'Back flat against the pad.'],
    cues: ['Press up without slamming into lockout', 'Lower until the handles reach ear level', 'Back stays on the pad'],
    mistakes: ['Arching off the pad.', 'Short reps at the bottom.'],
    faq: [],
    breathe: 'Breathe out as you press.',
  },

  'leanaway-lateral': {
    muscles: 'Side delts',
    feel: 'The outside of the working shoulder.',
    setup: ['Hold a sturdy post with one hand, feet close to it.', 'Lean away about 15°, dumbbell in the free hand.'],
    cues: ['Raise out to shoulder height, leading with the elbow', 'Keep the lean steady', 'Slow on the way down'],
    mistakes: ['Pulling yourself upright with the post hand.', 'Shrugging.'],
    faq: [{ q: 'Why lean away?', a: 'The lean keeps tension on the shoulder at the bottom of the rep, where a normal lateral raise goes slack.' }],
    breathe: 'Breathe out on the way up.',
  },

  'seated-lateral': {
    muscles: 'Side delts',
    feel: 'The outside of the shoulders.',
    setup: ['Sit at the end of a bench, back tall.', 'Dumbbells at your sides, slight bend in the elbows.'],
    cues: ['Lead with the elbows to shoulder height', 'No swinging: sitting removes momentum', 'Lower over 2 seconds'],
    mistakes: ['Shrugging.', 'Leaning back to lift.'],
    faq: [],
    breathe: 'Breathe out on the way up.',
  },

  'pec-deck': {
    muscles: 'Chest',
    feel: 'Inner and mid chest.',
    setup: ['Seat height so the handles are at mid-chest.', 'Back on the pad, shoulder blades back.'],
    cues: ['Bring the handles together and squeeze 1 second', 'Keep a slight, fixed bend in the elbows', 'Open until you feel a chest stretch, not further'],
    mistakes: ['Shoulders rolling forward at the squeeze.', 'Opening so far it pulls on the front of the shoulder.'],
    faq: [],
    breathe: 'Breathe out as you squeeze.',
  },

  'cable-fly-mid': {
    muscles: 'Chest',
    feel: 'Mid chest.',
    setup: ['Pulleys at chest height.', 'One step forward, staggered stance, slight forward lean.'],
    cues: ['Hug a big tree: arms in an arc', 'Hands meet in front of the chest', 'Slow return to a stretch'],
    mistakes: ['Turning it into a press by bending the elbows more.'],
    faq: [],
    breathe: 'Breathe out as you bring the hands together.',
  },

  'cable-fly': {
    muscles: 'Upper chest',
    feel: 'Upper chest, under the collarbone.',
    setup: ['Pulleys at the lowest setting.', 'Stand in the middle, one step forward.', 'Slight bend in the elbows, kept fixed.'],
    cues: ['Sweep up and in until your hands reach chin height', 'Squeeze the upper chest at the top', 'Control the way down'],
    mistakes: ['Shrugging at the top.', 'Bending the elbows to press the weight up.'],
    faq: [],
    breathe: 'Breathe out on the way up.',
  },

  'rope-pushdown': {
    muscles: 'Triceps',
    feel: 'Back of the upper arms.',
    setup: ['Rope on a high pulley.', 'Stand close, slight forward lean, elbows at your sides.'],
    cues: ['Elbows pinned: only the forearms move', 'Spread the rope apart at the bottom and squeeze', 'Come up until forearms are just past parallel'],
    mistakes: ['Elbows drifting forward and up.', 'Leaning over the rope to push with body weight.'],
    faq: [],
    breathe: 'Breathe out as you push down.',
  },

  'oh-ext': {
    muscles: 'Triceps (long head)',
    feel: 'Back of the upper arms, with a stretch behind the head.',
    setup: ['Rope on a low or mid pulley. Face away from the stack.', 'Staggered stance, lean forward, rope behind your head.'],
    cues: ['Elbows point forward, close to your head', 'Extend to full lockout', 'Deep stretch behind the head'],
    mistakes: ['Elbows flaring wide.', 'Arching the lower back.'],
    faq: [
      { q: 'Why overhead and not just pushdowns?', a: 'With the arms overhead the long head of the triceps is stretched. A 2023 study found overhead extensions grew the triceps about 1.4× more than pushdowns over 12 weeks.' },
      { q: 'Elbow aches', a: 'Stop and do 2 more sets of rope pushdowns instead. Tap the Elbow flag so the app remembers.' },
    ],
    breathe: 'Breathe out as you extend.',
  },

  rdl: {
    muscles: 'Hamstrings, glutes, lower back',
    feel: 'A strong stretch in the back of the thighs. Not your lower back.',
    setup: [
      'Take the bar from a rack at hip height.',
      'Feet hip-width, overhand grip just outside the thighs.',
      'Knees softly bent and kept at that bend.',
    ],
    cues: [
      'Push your hips back like closing a car door with your butt',
      'Bar slides down your thighs, close to your legs',
      'Back flat, chest proud',
      'Stop at the hamstring stretch, then drive hips forward to stand',
    ],
    mistakes: [
      'Rounding the back to reach lower.',
      'Bar drifting away from the legs.',
      'Squatting it down by bending the knees more.',
      'Leaning back at the top.',
    ],
    faq: [
      { q: 'Should my back be arched?', a: 'Neutral: keep the natural lower-back curve and your chest up, as if showing off a logo on your shirt. Never round, and don\u2019t over-arch either.' },
      { q: 'How low should I go?', a: 'Until your hamstrings are fully stretched while your back stays flat. Usually just below the knee to mid-shin. Lower is not better.' },
    ],
    breathe: BRACE,
  },

  'hip-thrust': {
    muscles: 'Glutes',
    feel: 'Glutes. Not your lower back or hamstrings.',
    setup: ['Upper back against the pad, belt or pad across the hips.', 'Feet placed so your shins are vertical at the top.'],
    cues: ['Chin tucked, ribs down', 'Drive through your heels and squeeze the glutes 1 second', 'Top position: tuck the pelvis, don\u2019t arch'],
    mistakes: ['Over-arching the lower back at the top.', 'Feet too far out, so it becomes a hamstring exercise.'],
    faq: [{ q: 'Should my back be arched?', a: 'No. At the top, tuck your pelvis under and keep ribs down so the glutes finish the rep, not your lower back.' }],
    breathe: 'Breathe out as you drive up.',
  },

  'hip-thrust-bb': {
    muscles: 'Glutes',
    feel: 'Glutes.',
    setup: ['Upper back on the edge of a bench, bar padded across the hips.', 'Feet so shins are vertical at the top.'],
    cues: ['Chin tucked, ribs down', 'Drive through your heels, squeeze 1 second', 'Pelvis tucked at the top'],
    mistakes: ['Over-arching at the top.'],
    faq: [],
    breathe: 'Breathe out as you drive up.',
  },

  'seated-calf': {
    muscles: 'Calves (soleus)',
    feel: 'Lower calves.',
    setup: ['Pad on your lower thighs just above the knee.', 'Balls of the feet on the platform.'],
    cues: ['Deep stretch at the bottom with a pause', 'Push all the way up', 'Slow, no bouncing'],
    mistakes: ['Bouncing.', 'Half reps.'],
    faq: [],
    breathe: 'Normal breathing.',
  },

  'knee-raise': {
    muscles: 'Abs (rectus abdominis), hip flexors',
    feel: 'Low in the abs. Curling the pelvis up is what makes the abs work; just lifting the knees is mostly hip flexors.',
    setup: ['Back against the pad, forearms on the arm rests.', 'Legs hanging straight down.'],
    cues: ['Curl your pelvis up as the knees come to your chest', 'No swinging', 'Lower slowly'],
    mistakes: ['Swinging the legs up with momentum.', 'Only lifting the knees to hip height.'],
    faq: [],
    breathe: 'Breathe out as the knees come up.',
  },

  'cable-curl': {
    muscles: 'Biceps',
    feel: 'Biceps.',
    setup: ['Straight or EZ bar on a low pulley.', 'Stand tall, elbows at your sides.'],
    cues: ['Elbows stay pinned', 'Squeeze at the top', 'Lower over 2 seconds'],
    mistakes: ['Leaning back to start the rep.'],
    faq: [],
    breathe: 'Breathe out as you curl.',
  },

  'bayesian-curl': {
    muscles: 'Biceps (long head)',
    feel: 'A stretch in the biceps at the bottom, then a hard squeeze at the top.',
    setup: [
      'D-handle on a low pulley. Stand facing away from the stack.',
      'Step forward until the cable pulls your arm slightly behind your body.',
      'Staggered stance, chest up. The other hand can hold the frame.',
    ],
    cues: [
      'Start with the arm straight and a little behind you: feel the stretch',
      'Curl without letting the elbow swing forward',
      'Squeeze at the top, lower over 2 seconds',
      'All reps on one arm, then the other',
    ],
    mistakes: ['Elbow drifting forward, which turns it into a normal curl.', 'Twisting the torso to move the weight.', 'Cutting the stretch short at the bottom.'],
    faq: [
      { q: 'Why this instead of a normal cable curl?', a: 'With the arm behind the body the biceps is worked in a stretched position, where training tends to build more size. It suits Saturday because Wednesday\u2019s incline curl already covers the heavier work.' },
      { q: 'What weight?', a: 'Lighter than you\u2019d think: start around half of what you use for a two-arm cable curl, per arm.' },
    ],
    breathe: 'Breathe out as you curl.',
  },

  'assisted-pullup': {
    muscles: 'Lats, biceps',
    feel: 'Lats.',
    setup: ['Knees on the pad. More counterweight means more help.', 'Grip about shoulder-width.'],
    cues: ['Pull your chest toward the bar', 'Full hang at the bottom', 'Elbows down to your ribs'],
    mistakes: ['Half reps.', 'Kicking.'],
    faq: [{ q: 'How do I progress?', a: 'Here the logged weight is the counterweight, so lower is stronger. When you hit the top of the rep range, drop the assistance by one step instead of following the app\u2019s "go up".' }],
    breathe: 'Breathe out as you pull up.',
  },
}

const ALIAS = {
  'cs-row-pump': 'cs-row',
  'leg-curl-2': 'leg-curl',
  'leg-ext-2': 'leg-ext',
  'pushdown-pump': 'rope-pushdown',
  'oh-ext-pump': 'oh-ext',
  'rear-delt-deck': 'rev-pec-deck',
}

const SWAP_GUIDE = {
  'DB row chest-down on 30–45° bench': 'db-row-chest',
  'Assisted pull-up': 'assisted-pullup',
  'Smith squat': 'smith-squat',
  'Cable fly': 'cable-fly-mid',
  'Smith hip thrust': 'hip-thrust-bb',
  'Barbell hip thrust': 'hip-thrust-bb',
  'Seated DB shoulder press': 'seated-db-press',
  'Chest-supported row machine': 'cs-row',
  'Barbell back squat': 'back-squat',
  'Cable curl': 'cable-curl',
  'Rope pushdown': 'rope-pushdown',
}

// How each movement shows you're running out: [first slow-down sign, what
// breaks when there's nothing clean left].
const PRESS = ['the dumbbells slow in the middle of the press', 'they wobble, drift apart or your butt lifts off the bench']
const OVERHEAD = ['the press slows just above head height', 'your back arches off the pad']
const LATERAL = ['your arms stop short of shoulder height', 'you swing your body or shrug']
const PULLDOWN = ['the handle slows before it reaches your chest', 'you lean way back or jerk it down']
const SQUAT = ['the bar slows halfway up', 'your chest drops forward or your knees cave in']
const LEGPRESS = ['the sled slows in the middle of the push', 'your lower back lifts off the pad or your knees cave in']
const CURL = ['the weight slows halfway up', 'your elbows swing forward or you lean back']
const THRUST = ['you can\u2019t hold the squeeze at the top', 'your lower back arches instead of your hips locking out']

const EFFORT = {
  'incline-bb-press': ['the bar slows in the middle of the press', 'the bar stalls or your butt lifts off the bench'],
  'cs-row': ['you can\u2019t hold the squeeze at the back for a second', 'your chest comes off the pad'],
  'seated-db-press': OVERHEAD,
  'pulldown-neutral': PULLDOWN,
  'db-lateral': LATERAL,
  'smith-squat': SQUAT,
  'back-squat': [SQUAT[0], 'your hips shoot up before your chest, or your knees cave in'],
  'leg-press': LEGPRESS,
  'leg-press-high': LEGPRESS,
  'leg-curl': ['you can\u2019t pause at the full curl', 'your hips lift or you jerk the weight'],
  'leg-ext': ['you can\u2019t hold the top for a second', 'you kick the weight up or your hips lift'],
  'calf-lp': ['you can\u2019t rise as high on your toes', 'you bounce out of the stretch or bend your knees'],
  'cable-crunch': ['you can\u2019t curl down as far', 'your hips sit back instead of your spine rounding'],
  'pulldown-wide': PULLDOWN,
  'db-row': ['the dumbbell no longer reaches your hip', 'you twist your torso or yank it up'],
  'db-row-chest': ['the dumbbells stop short of bench height', 'your chest lifts off the bench'],
  'cable-row': ['the handle slows before it reaches your belly', 'you rock back to finish'],
  'rev-pec-deck': ['your arms stop short of straight out to the sides', 'you shrug or your chest leaves the pad'],
  'incline-db-curl': [CURL[0], 'your elbows swing forward or your shoulders roll'],
  'hammer-curl': CURL,
  'flat-db-press': PRESS,
  'incline-db-press': PRESS,
  'machine-press': OVERHEAD,
  'leanaway-lateral': LATERAL,
  'seated-lateral': LATERAL,
  'pec-deck': ['the handles no longer meet in front', 'your shoulders roll forward off the pad'],
  'cable-fly-mid': ['your hands stop short of meeting', 'your elbows bend to press it instead of hugging'],
  'cable-fly': ['your hands stop short of chin height', 'your elbows bend or you lean back'],
  'rope-pushdown': ['you can\u2019t fully straighten your arms', 'your elbows drift forward or you lean over the rope'],
  'oh-ext': ['you can\u2019t fully straighten your arms overhead', 'your elbows flare out or drop'],
  rdl: ['the bar slows on the way up from the bottom', 'your lower back starts to round'],
  'hip-thrust': THRUST,
  'hip-thrust-bb': THRUST,
  'seated-calf': ['you can\u2019t rise as high', 'you bounce out of the bottom'],
  'knee-raise': ['your knees stop short of hip height', 'you swing your legs'],
  'cable-curl': CURL,
  'bayesian-curl': ['you slow before your forearm passes vertical', 'your elbow swings forward or your torso twists'],
  'assisted-pullup': ['you slow before your chin reaches the bar', 'you kick, or your chin no longer clears the bar'],
}

// What each "reps left" answer looks like on this exercise. 3 = the first
// clearly slower rep: speed loss is the most reliable sign you can feel.
export function effortScale(key) {
  const [tell, fail] = EFFORT[key] || ['the reps clearly slow down', 'your form breaks']
  return {
    4: 'Reps still quick and smooth. You could do several more.',
    3: `The first rep where ${tell}.`,
    2: 'Clearly slow now, form still clean. You\u2019d get 2 more, not 3.',
    1: 'Grinding. One more clean rep, and you\u2019re not sure about it.',
    0: `Nothing clean left: the next rep would fail, or only happen if ${fail}.`,
  }
}

export function formKey(ex, swaps = {}) {
  const swapped = swaps[ex.id]
  return swapped ? SWAP_GUIDE[swapped] : ALIAS[ex.id] || ex.id
}

export function formFor(ex, swaps = {}) {
  return FORM[formKey(ex, swaps)] || null
}
