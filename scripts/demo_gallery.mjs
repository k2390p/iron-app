import { writeFileSync } from 'node:fs'
import { DEMOS } from '../src/data/demos.js'
import { buildFrame, lerpPose } from '../src/logic/rig.js'

const only = process.argv[2]?.split(',')

const svg = (prims) =>
  prims
    .map((p) => {
      if (p.k === 'line') return `<line class="${p.cls}" x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}" stroke-width="${p.w}"/>`
      if (p.k === 'circle') return `<circle class="${p.cls}" cx="${p.cx}" cy="${p.cy}" r="${p.r}"/>`
      if (p.k === 'rect') return `<rect class="${p.cls}" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${p.rx}"/>`
      if (p.k === 'poly') return `<polygon class="${p.cls}" points="${p.pts.map((q) => q.join(',')).join(' ')}"/>`
      if (p.k === 'text') return `<text x="${p.x}" y="${p.y}" text-anchor="${p.anchor}">${p.text}</text>`
      return ''
    })
    .join('')

const cells = []
for (const [id, d] of Object.entries(DEMOS)) {
  if (only && !only.includes(id)) continue
  for (const v of d.variants || [d]) {
    const f = v.frames
    const shots = [f[0], lerpPose(f[0], f[f.length - 1], 0.5), f[f.length - 1]]
    cells.push(
      `<div class="row"><h3>${id}${v.name ? ' · ' + v.name : ''}</h3>` +
        shots.map((p) => `<svg viewBox="0 -30 240 230">${svg(buildFrame(v, p))}</svg>`).join('') +
        '</div>',
    )
  }
}

const css = `
body{background:#111;color:#ddd;font:12px system-ui;margin:10px}
.row{display:flex;gap:8px;align-items:center;margin-bottom:6px}
h3{width:150px;font-size:12px;margin:0}
svg{width:240px;height:230px;background:#1b1d22;border-radius:8px}
.body{stroke:#e8e8e8;stroke-linecap:round}.body-far{stroke:#777;stroke-linecap:round}
.head{fill:#e8e8e8}.hl{stroke:#ff6a3d;stroke-linecap:round}.hl-dot{fill:#ff6a3d}
.equip{stroke:#4a5060;fill:#4a5060;stroke-linecap:round}.equip-solid{stroke:#5a6070;fill:#5a6070;stroke-linecap:round}
.rail{stroke:#8a92a6;stroke-linecap:round}.floor{stroke:#333}.guide{stroke:#888;stroke-dasharray:3 3}
.plate{fill:#3a3f4b;stroke:#9aa3b5;stroke-width:2}.plate-hub{fill:#9aa3b5}
.db-bar{stroke:#9aa3b5;stroke-linecap:round}.handle{fill:#ffd166}.cable{stroke:#aaa}
.lever{stroke:#5a6070;stroke-linecap:round}.arrow{stroke:#5ec8ff}.arrow-head{fill:#5ec8ff}
text{fill:#bbb;font-size:9px}`

writeFileSync('shots/demos.html', `<!doctype html><style>${css}</style>${cells.join('')}`)
console.log(cells.length, 'rows')
