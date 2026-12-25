// Stick-figure rig for the form demos. Angles are degrees clockwise from
// straight up; the side-view figure faces right (+x). Every builder returns a
// flat list of primitives that FormDemo and the render-check script both draw.

const R = Math.PI / 180
export const LEN = { shin: 46, thigh: 48, torso: 56, uarm: 31, farm: 29, foot: 16, neck: 18, head: 10 }

const dir = (a) => [Math.sin(a * R), -Math.cos(a * R)]
const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]]
const dist = (v) => Math.hypot(v[0], v[1])
const angleOf = (v) => Math.atan2(v[0], -v[1]) / R
const lerp = (a, b, t) => a + (b - a) * t

// Middle joint of a two-bone chain. side -1 bends counter-clockwise of a→c
// (knees forward on a right-facing figure), +1 clockwise.
function ik(a, c, l1, l2, side) {
  const v = sub(c, a)
  const d = Math.min(Math.max(dist(v), Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01)
  const cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)
  return add(a, dir(angleOf(v) + side * Math.acos(Math.max(-1, Math.min(1, cosA))) / R), l1)
}

const chain = (root, target, l1, l2, side) => {
  const mid = ik(root, target, l1, l2, side)
  return [mid, add(mid, dir(angleOf(sub(target, mid))), l2)]
}

export function lerpPose(a, b, t) {
  if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, t)
  if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => lerpPose(x, b[i], t))
  if (a && b && typeof a === 'object') {
    const out = { ...a }
    for (const k of Object.keys(b)) out[k] = k in a ? lerpPose(a[k], b[k], t) : b[k]
    return out
  }
  return t < 0.5 ? a : b
}

export function sideJoints(p) {
  const footA = p.foot ?? (p.thigh != null ? p.shin - 90 : 90)
  const ankleTarget = p.toe ? add(p.toe, dir(footA), -LEN.foot) : p.ankle
  const H = p.hip
  let K, A
  if (p.thigh != null) {
    K = add(H, dir(p.thigh), LEN.thigh)
    A = add(K, dir(p.shin), LEN.shin)
  } else [K, A] = chain(H, ankleTarget, LEN.thigh, LEN.shin, p.knee ?? -1)
  const T = add(A, dir(footA), LEN.foot)
  const S = add(H, dir(p.torso), LEN.torso)
  const N = add(S, dir(p.torso + (p.neck ?? 0)), LEN.neck)
  let E, W
  if (p.hand) [E, W] = chain(S, p.hand, LEN.uarm, LEN.farm, p.elbow ?? 1)
  else {
    E = add(S, dir(p.uarm ?? 180), LEN.uarm)
    W = add(E, dir(p.farm ?? 180), LEN.farm)
  }
  const j = { H, K, A, T, S, N, E, W }
  if (p.ankle2) {
    const [K2, A2] = chain(H, p.ankle2, LEN.thigh, LEN.shin, p.knee2 ?? p.knee ?? -1)
    Object.assign(j, { K2, A2, T2: add(A2, dir(p.foot2 ?? 90), LEN.foot) })
  }
  return j
}

const line = (a, b, cls, w) => ({ k: 'line', x1: a[0], y1: a[1], x2: b[0], y2: b[1], cls, w })
const circle = (c, r, cls) => ({ k: 'circle', cx: c[0], cy: c[1], r, cls })

function offsetLine(a, b, side, d, t0, t1) {
  const v = sub(b, a)
  const n = dir(angleOf(v) + side * 90)
  return line(add(add(a, v, t0), n, d), add(add(a, v, t1), n, d), 'hl', 4)
}

const SIDE_HL = {
  quads: (j) => [offsetLine(j.H, j.K, -1, 2, 0.12, 0.92)],
  hams: (j) => [offsetLine(j.H, j.K, 1, 2, 0.12, 0.92)],
  glutes: (j) => [offsetLine(j.H, j.K, 1, 2, 0, 0.35), offsetLine(j.H, j.S, -1, 2, 0, 0.22)],
  calves: (j) => [offsetLine(j.K, j.A, 1, 2, 0.08, 0.6)],
  chest: (j) => [offsetLine(j.H, j.S, 1, 2, 0.55, 0.92)],
  abs: (j) => [offsetLine(j.H, j.S, 1, 2, 0.1, 0.55)],
  back: (j) => [offsetLine(j.H, j.S, -1, 2, 0.35, 0.92)],
  delts: (j) => [circle(j.S, 5, 'hl-dot')],
  biceps: (j) => [offsetLine(j.S, j.E, -1, 2, 0.15, 0.85)],
  triceps: (j) => [offsetLine(j.S, j.E, 1, 2, 0.15, 0.85)],
  forearm: (j) => [offsetLine(j.E, j.W, -1, 2, 0.1, 0.8)],
}

// A prop sits at a joint (`at`), or part-way along a bone (`bone`, `u`) and
// `off` px to one side of it (-1 front/top, +1 back/under, as for highlights).
function prop(pr, j) {
  let at = j[pr.at] || pr.at
  if (pr.bone) {
    const [a, b] = pr.bone.map((k) => j[k])
    const v = sub(b, a)
    at = add(add(a, v, pr.u ?? 0.5), dir(angleOf(v) + (pr.side ?? -1) * 90), pr.off || 0)
  }
  const p = add(at, [pr.dx || 0, pr.dy || 0])
  if (pr.rel) pr = { ...pr, a: angleOf(sub(j[pr.rel[1]], j[pr.rel[0]])) + (pr.ra || 0) }
  switch (pr.t) {
    case 'plate':
      return [circle(p, pr.r || 9, 'plate'), circle(p, 2, 'plate-hub')]
    case 'db':
      return [circle(p, pr.r || 6, 'plate')]
    case 'dbn': {
      const v = dir(pr.a ?? 90)
      return [line(add(p, v, -10), add(p, v, 10), 'db-bar', 7)]
    }
    case 'handle':
      return [circle(p, 3, 'handle')]
    case 'cable':
      return [line(pr.from, p, 'cable', 1.2)]
    case 'lever':
      return [line(pr.from, p, 'lever', 5), circle(pr.from, 4, 'equip')]
    case 'pad':
      return [circle(p, pr.r || 6, 'equip')]
    case 'plat': {
      const v = dir(pr.a ?? 0)
      const h = (pr.len || 44) / 2
      return [line(add(p, v, -h), add(p, v, h), 'equip-solid', 6)]
    }
    default:
      return []
  }
}

function scene(shapes = []) {
  return shapes.map((s) => {
    const cls = s.cls || 'equip'
    if (s.t === 'line') return line([s.p[0], s.p[1]], [s.p[2], s.p[3]], cls, s.w || 6)
    if (s.t === 'rect') return { k: 'rect', x: s.p[0], y: s.p[1], w: s.p[2], h: s.p[3], rx: s.r ?? 3, cls }
    if (s.t === 'circle') return circle(s.c, s.r, cls)
    if (s.t === 'poly') return { k: 'poly', pts: s.pts, cls }
    return null
  }).filter(Boolean)
}

function labels(demo) {
  const out = []
  for (const a of demo.arrows || []) {
    const v = sub(a.to, a.from)
    const u = dir(angleOf(v))
    const n = dir(angleOf(v) + 90)
    const tip = a.to
    const back = add(tip, u, -7)
    out.push(line(a.from, back, 'arrow', 2))
    out.push({ k: 'poly', pts: [tip, add(back, n, 4.5), add(back, n, -4.5)], cls: 'arrow-head' })
  }
  for (const l of demo.labels || []) out.push({ k: 'text', x: l.at[0], y: l.at[1], text: l.text, anchor: l.anchor || 'start' })
  return out
}

function buildSide(demo, p) {
  const j = sideJoints(p)
  const out = [...scene(demo.scene)]
  if (j.A2) out.push(line(j.H, j.K2, 'body-far', 8), line(j.K2, j.A2, 'body-far', 8), line(j.A2, j.T2, 'body-far', 6))
  for (const pr of demo.props || []) if (pr.under) out.push(...prop(pr, j))
  out.push(
    line(j.H, j.K, 'body', 8),
    line(j.K, j.A, 'body', 8),
    line(j.A, j.T, 'body', 6),
    line(j.H, j.S, 'body', 10),
    circle(j.N, LEN.head, 'head'),
    line(j.S, j.E, 'body', 7),
    line(j.E, j.W, 'body', 6),
  )
  for (const m of demo.hl || []) out.push(...(SIDE_HL[m]?.(j) || []))
  for (const pr of demo.props || []) if (!pr.under) out.push(...prop(pr, j))
  return out
}

// Front view: abduction angle for laterals. Pivot tilts the whole figure.
function buildFront(demo, p) {
  const rot = (pt, pivot, deg) => {
    const c = Math.cos(deg * R)
    const s = Math.sin(deg * R)
    const x = pt[0] - pivot[0]
    const y = pt[1] - pivot[1]
    return [pivot[0] + x * c - y * s, pivot[1] + x * s + y * c]
  }
  const pivot = p.seated ? [120, 120] : [120, 184]
  const tilt = p.tilt || 0
  const r = (pt) => rot(pt, pivot, tilt)
  const hipC = [120, 120]
  const neck = [120, 62]
  const out = [...scene(demo.scene)]
  if (p.seated) {
    for (const s of [-1, 1]) {
      out.push(line(r([120 + s * 12, 120]), r([120 + s * 18, 146]), 'body', 9))
      out.push(line(r([120 + s * 18, 146]), r([120 + s * 18, 184]), 'body', 8))
    }
  } else {
    for (const s of [-1, 1]) {
      out.push(line(r([120 + s * 12, 120]), r([120 + s * 16, 182]), 'body', 9))
      out.push(line(r([120 + s * 16, 182]), r([120 + s * 25, 184]), 'body', 6))
    }
  }
  out.push(line(r(neck), r(hipC), 'body', 16))
  out.push(line(r([96, 64]), r([144, 64]), 'body', 9))
  out.push(circle(r([120, 42]), 11, 'head'))
  for (const s of [-1, 1]) {
    const sh = r([120 + s * 24, 64])
    const hold = s < 0 && p.hold
    if (hold) {
      const [e, w] = chain(sh, p.hold, LEN.uarm, LEN.farm, -1)
      out.push(line(sh, e, 'body', 7), line(e, w, 'body', 6))
      continue
    }
    const a = s < 0 && p.restAbd != null ? p.restAbd : p.abd
    const e = add(sh, [s * Math.sin(a * R), Math.cos(a * R)], LEN.uarm)
    const er = rot(e, sh, tilt)
    const a2 = Math.max(0, a - 10)
    const w = rot(add(e, [s * Math.sin(a2 * R), Math.cos(a2 * R)], LEN.farm), sh, tilt)
    out.push(line(sh, er, 'body', 7), line(er, w, 'body', 6))
    if ((demo.hl || []).includes('delts') && !(s < 0 && p.restAbd != null)) out.push(circle(sh, 6, 'hl-dot'))
    if (demo.dumbbells && !(s < 0 && p.restAbd != null)) out.push(line(add(w, [0, -6]), add(w, [0, 6]), 'db-bar', 7))
  }
  out.push(...labels(demo))
  return out
}

// Top view, looking down: arm 0° = straight out to the sides, 90° = forward.
function buildTop(demo, p) {
  const out = [...scene(demo.scene)]
  const hl = demo.hl || []
  out.push(line([92, 130], [148, 130], 'body', 14))
  if (hl.includes('chest')) out.push(line([102, 121], [138, 121], 'hl', 5))
  for (const s of [-1, 1]) {
    const sh = [120 + s * 28, 130]
    const a = p.arm
    const e = add(sh, [s * Math.cos(a * R), -Math.sin(a * R)], 34)
    const a2 = a + (demo.bend ?? 14)
    const w = add(e, [s * Math.cos(a2 * R), -Math.sin(a2 * R)], 30)
    if (demo.pads) out.push(line(add(e, sub(w, e), 0.1), add(e, sub(w, e), 0.9), 'equip-solid', 9))
    out.push(line(sh, e, 'body', 7), line(e, w, 'body', 6))
    if (demo.cables) out.push(line(w, [s > 0 ? 232 : 8, 150], 'cable', 1.2))
    out.push(circle(w, 3.5, 'handle'))
    if (hl.includes('reardelts')) out.push(circle(add(sh, [0, 5]), 5, 'hl-dot'))
  }
  out.push(circle([120, 128], 12, 'head'))
  out.push(...labels(demo))
  return out
}

export function buildFrame(demo, pose) {
  if (demo.view === 'top') return buildTop(demo, pose)
  const floor = line([0, 188], [240, 188], 'floor', 2)
  if (demo.view === 'front') return [floor, ...buildFront(demo, pose)]
  return [floor, ...buildSide(demo, pose), ...labels(demo)]
}

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

// Pose at time `sec`: start → (frames…) → end over `go`, hold, back over
// `back`, hold. Middle frames shape the path (e.g. a fly's arc).
export function poseAt(demo, sec) {
  const { go = 1, back = 2, hold = 0.4, holdStart = 0.4 } = demo.tempo || {}
  const cycle = go + hold + back + holdStart
  let t = sec % cycle
  const f = demo.frames
  const along = (u) => {
    const seg = Math.min(f.length - 2, Math.floor(u * (f.length - 1)))
    const local = u * (f.length - 1) - seg
    return lerpPose(f[seg], f[seg + 1], local)
  }
  if (t < go) return along(ease(t / go))
  t -= go
  if (t < hold) return f[f.length - 1]
  t -= hold
  if (t < back) return along(1 - ease(t / back))
  return f[0]
}

export const cycleLength = (demo) => {
  const { go = 1, back = 2, hold = 0.4, holdStart = 0.4 } = demo.tempo || {}
  return go + hold + back + holdStart
}
