/*
 * Original sunset-silhouette illustrations for the destinations (no photos, no third-party art).
 * One warm gold-brown style for every scene: sky + sun, haze, far / mid / near silhouettes,
 * water with reflections where there is water. Each scene also gets a "-rays" copy.
 *   node scripts/destination-art.mjs            → writes into public/images
 *   node scripts/destination-art.mjs <dir>      → writes into <dir> (preview)
 * Output per scene: name.webp (1600x1200), name-640.webp, name-rays.webp, name-rays-640.webp.
 */
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'

const OUT = process.argv[2] ?? 'public/images'
let W = 1600 // per scene: a scene may set build.size = [w, h]
let H = 1200

/* ---------- helpers ---------- */
function rng(seed) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const f = (n) => n.toFixed(1)
const FAR = '#9a6640'
const MID = '#4a3020'
const NEAR = 'url(#near)'
const GLOW = '#ffd27a'

/** glowing windows scattered over a rectangle */
function windows(r, x, y, w, h, density = 0.012, size = 4) {
  let s = ''
  const n = Math.floor(w * h * density * 0.01)
  for (let i = 0; i < n; i++) {
    const wx = x + 4 + r() * (w - 8), wy = y + 6 + r() * (h - 10)
    s += `<rect x="${f(wx)}" y="${f(wy)}" width="${size}" height="${f(size * 1.4)}" fill="${GLOW}" opacity="${f(0.35 + r() * 0.5)}"/>`
  }
  return s
}
/** a city block of simple towers between x0 and x1 standing on y */
function towers(r, x0, x1, y, minH, maxH, fill, win = false) {
  let s = ''
  let x = x0
  while (x < x1) {
    const w = 26 + r() * 60
    const h = minH + r() * (maxH - minH)
    const top = y - h
    const kind = r()
    if (kind < 0.15) s += `<path d="M${f(x)} ${y}V${f(top + 30)}L${f(x + w / 2)} ${f(top)}L${f(x + w)} ${f(top + 30)}V${y}Z" fill="${fill}"/>`
    else if (kind < 0.3) s += `<path d="M${f(x)} ${y}V${f(top + 12)}Q${f(x + w / 2)} ${f(top - 10)} ${f(x + w)} ${f(top + 12)}V${y}Z" fill="${fill}"/>`
    else s += `<rect x="${f(x)}" y="${f(top)}" width="${f(w)}" height="${f(h)}" fill="${fill}"/>`
    if (kind > 0.7) s += `<rect x="${f(x + w / 2 - 1.5)}" y="${f(top - 26)}" width="3" height="26" fill="${fill}"/>`
    if (win) s += windows(r, x, top + 10, w, h - 10, 0.1, 3)
    x += w + r() * 6
  }
  return s
}
/** a teardrop hot-air balloon */
function balloon(cx, cy, rad, tone = 0) {
  const r = rad
  const id = `bl${Math.round(cx)}${Math.round(cy)}`
  return `<defs><radialGradient id="${id}" cx="0.35" cy="0.35" r="0.85">
      <stop offset="0" stop-color="${tone ? '#c98a4c' : '#b8743c'}"/><stop offset="0.6" stop-color="#6a3e24"/><stop offset="1" stop-color="#2c1a10"/></radialGradient></defs>
    <path d="M${f(cx - r)} ${f(cy)}A${f(r)} ${f(r)} 0 0 1 ${f(cx + r)} ${f(cy)}Q${f(cx + r * 0.92)} ${f(cy + r * 0.85)} ${f(cx + r * 0.28)} ${f(cy + r * 1.32)}L${f(cx - r * 0.28)} ${f(cy + r * 1.32)}Q${f(cx - r * 0.92)} ${f(cy + r * 0.85)} ${f(cx - r)} ${f(cy)}Z" fill="url(#${id})"/>
    <path d="M${f(cx)} ${f(cy - r)}Q${f(cx - r * 0.5)} ${f(cy + r * 0.4)} ${f(cx - r * 0.18)} ${f(cy + r * 1.32)}M${f(cx)} ${f(cy - r)}Q${f(cx + r * 0.5)} ${f(cy + r * 0.4)} ${f(cx + r * 0.18)} ${f(cy + r * 1.32)}M${f(cx)} ${f(cy - r)}V${f(cy + r * 1.32)}" stroke="#2a180e" stroke-opacity="0.5" stroke-width="${f(r * 0.03)}" fill="none"/>
    <path d="M${f(cx - r * 0.95)} ${f(cy - r * 0.25)}A${f(r)} ${f(r)} 0 0 1 ${f(cx + r * 0.2)} ${f(cy - r * 0.98)}" stroke="#ffd690" stroke-opacity="0.55" stroke-width="${f(r * 0.05)}" fill="none" stroke-linecap="round"/>
    <path d="M${f(cx - r * 0.26)} ${f(cy + r * 1.32)}L${f(cx - r * 0.16)} ${f(cy + r * 1.55)}M${f(cx + r * 0.26)} ${f(cy + r * 1.32)}L${f(cx + r * 0.16)} ${f(cy + r * 1.55)}" stroke="#2a180e" stroke-width="${f(r * 0.025)}"/>
    <rect x="${f(cx - r * 0.17)}" y="${f(cy + r * 1.55)}" width="${f(r * 0.34)}" height="${f(r * 0.24)}" rx="${f(r * 0.04)}" fill="#24150c"/>`
}
/** palm tree leaning from (x,y) */
function palm(x, y, hgt, lean, fill) {
  const tx = x + lean, ty = y - hgt
  let s = `<path d="M${x - 14} ${y}Q${f(x + lean * 0.2)} ${f(y - hgt * 0.55)} ${f(tx - 4)} ${f(ty)}L${f(tx + 6)} ${f(ty + 4)}Q${f(x + lean * 0.3 + 10)} ${f(y - hgt * 0.5)} ${x + 14} ${y}Z" fill="${fill}"/>`
  const fronds = [[-200, 40], [-150, -50], [-60, -110], [60, -100], [170, -30], [210, 70], [-110, 110], [110, 120]]
  for (const [dx, dy] of fronds) {
    const ex = tx + dx, ey = ty + dy + 60
    const mx = tx + dx * 0.5, my = ty + Math.min(dy, 0) * 0.9 - 30
    s += `<path d="M${f(tx)} ${f(ty)}Q${f(mx)} ${f(my)} ${f(ex)} ${f(ey)}Q${f(mx + 10)} ${f(my + 26)} ${f(tx)} ${f(ty + 8)}Z" fill="${fill}"/>`
  }
  return s
}

/* ---------- the shared frame: sky, sun, haze, water, rays ---------- */
function frame({ sun, horizon, water = false, far = '', mid = '', near = '', sky = '', seed = 1 }) {
  const r = rng(seed)
  let cirrus = ''
  for (let i = 0; i < 9; i++) {
    const y = 80 + r() * (horizon - 340)
    const x = -200 + r() * 1500
    const len = 300 + r() * 700
    cirrus += `<path d="M${f(x)} ${f(y)}q${f(len * 0.3)} ${f(-14 - r() * 20)} ${f(len * 0.6)} 0t${f(len * 0.4)} ${f(6)}" stroke="${r() > 0.35 ? '#f2b066' : '#4a2c1c'}" stroke-opacity="${f(0.1 + r() * 0.18)}" stroke-width="${f(6 + r() * 14)}" fill="none" stroke-linecap="round" filter="url(#cblur)"/>`
  }
  let shimmer = ''
  if (water) {
    for (let i = 0; i < 46; i++) {
      const t = i / 46
      const y = horizon + 6 + t * t * (H - horizon)
      const w = (60 + r() * 120) * (1 + t * 3)
      shimmer += `<rect x="${f(sun.x - w / 2 + (r() - 0.5) * 40 * (1 + t * 2))}" y="${f(y)}" width="${f(w)}" height="${f(2 + t * 7)}" rx="3" fill="#ffe0a0" opacity="${f((1 - t) * 0.7 * (0.4 + r() * 0.6))}"/>`
    }
    for (let i = 0; i < 60; i++) {
      const t = r()
      const y = horizon + 10 + t * t * (H - horizon)
      shimmer += `<rect x="${f(r() * W)}" y="${f(y)}" width="${f(30 + r() * 140 * (1 + t * 2))}" height="${f(1.5 + t * 3)}" rx="2" fill="#f0b86a" opacity="${f(0.08 + r() * 0.12)}"/>`
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="${horizon}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#1e1410"/><stop offset="0.3" stop-color="#3e2618"/><stop offset="0.6" stop-color="#8a4c26"/>
      <stop offset="0.82" stop-color="#d9893a"/><stop offset="0.95" stop-color="#f6c070"/><stop offset="1" stop-color="#ffe2a6"/>
    </linearGradient>
    <radialGradient id="sunglow" cx="${sun.x}" cy="${sun.y}" r="700" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fff2c8" stop-opacity="0.95"/><stop offset="0.08" stop-color="#ffd890" stop-opacity="0.7"/>
      <stop offset="0.35" stop-color="#f0a050" stop-opacity="0.25"/><stop offset="1" stop-color="#f0a050" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="haze" x1="0" y1="${horizon - 260}" x2="0" y2="${horizon + 40}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#f6c070" stop-opacity="0"/><stop offset="0.85" stop-color="#f8cf88" stop-opacity="0.55"/><stop offset="1" stop-color="#ffe2a6" stop-opacity="0.2"/>
    </linearGradient>
    <linearGradient id="sea" x1="0" y1="${horizon}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#c47a3a"/><stop offset="0.25" stop-color="#6a4028"/><stop offset="1" stop-color="#1a110c"/>
    </linearGradient>
    <linearGradient id="ground" x1="0" y1="${horizon}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#9a6238"/><stop offset="0.3" stop-color="#4a2f1f"/><stop offset="1" stop-color="#160e0a"/>
    </linearGradient>
    <linearGradient id="near" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2e1e15"/><stop offset="1" stop-color="#120b08"/>
    </linearGradient>
    <clipPath id="waterclip"><rect x="0" y="${horizon}" width="${W}" height="${H - horizon}"/></clipPath>
    <filter id="cblur" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="7"/></filter>
    <filter id="rblur"><feGaussianBlur stdDeviation="3 1.5"/></filter>
    <filter id="soft"><feGaussianBlur stdDeviation="1"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  ${cirrus}
  <rect width="${W}" height="${H}" fill="url(#sunglow)"/>
  <circle cx="${sun.x}" cy="${sun.y}" r="${sun.r ?? 62}" fill="#fff4d2"/>
  ${sky}
  ${water ? `<rect x="0" y="${horizon}" width="${W}" height="${H - horizon}" fill="url(#sea)"/>
  <g clip-path="url(#waterclip)"><g transform="translate(0 ${2 * horizon}) scale(1 -1)" opacity="0.4" filter="url(#rblur)">${far}${mid}</g></g>
  ${shimmer}` : ''}
  <g opacity="0.85">${far}</g>
  ${water ? '' : `<rect x="0" y="${horizon}" width="${W}" height="${H - horizon}" fill="url(#ground)"/>`}
  <rect x="0" y="0" width="${W}" height="${horizon + 40}" fill="url(#haze)"/>
  ${mid}
  ${near}
</svg>`
}

function raysOverlay(sun) {
  const r = rng(77)
  let paths = ''
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI * (0.02 + (i / 26) * 0.96) + (r() - 0.5) * 0.06
    const sp = 0.015 + r() * 0.03
    const len = 1700
    paths += `<path d="M${sun.x} ${sun.y}L${f(sun.x + Math.cos(a - sp) * len)} ${f(sun.y + Math.sin(a - sp) * len)}L${f(sun.x + Math.cos(a + sp) * len)} ${f(sun.y + Math.sin(a + sp) * len)}Z" fill="url(#ray)" opacity="${f(0.45 + r() * 0.55)}"/>`
  }
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><radialGradient id="ray" gradientUnits="userSpaceOnUse" cx="${sun.x}" cy="${sun.y}" r="1200">
    <stop offset="0" stop-color="#fff2cc" stop-opacity="0.7"/><stop offset="0.45" stop-color="#ffd690" stop-opacity="0.2"/><stop offset="1" stop-color="#ffd690" stop-opacity="0"/>
  </radialGradient><filter id="b"><feGaussianBlur stdDeviation="14"/></filter></defs>
  <g filter="url(#b)">${paths}</g></svg>`)
}

/* ---------- scenes ---------- */
const scenes = {}

scenes['destinations/dubai'] = () => {
  const r = rng(11)
  const horizon = 800
  const sun = { x: 520, y: 650 }
  const far = towers(r, 0, 1600, horizon, 40, 170, FAR)
  const burj = `<path d="M918 ${horizon}V560H934V420H947V300H958V205H968L972 110L977 22L982 110L988 230H998V330H1010V470H1024V620H1042V${horizon}Z" fill="${MID}"/>`
  const midCity = towers(r, 560, 900, horizon, 120, 300, MID, true) + towers(r, 1060, 1600, horizon, 100, 330, MID, true)
  const sail = `<path d="M232 ${horizon}V500Q330 540 372 ${horizon}Z" fill="${MID}"/><path d="M226 ${horizon}V470" stroke="${MID}" stroke-width="8"/>`
  const mid = midCity + burj + windows(r, 925, 230, 110, 560, 0.08, 3) + sail
  const dhow = `<g transform="translate(1180 1010)"><path d="M-170 0Q-60 34 150 0L190 -30Q40 -6 -150 -22Z" fill="${NEAR}"/><path d="M-20 -24L10 -250L140 -40Z" fill="${NEAR}"/><path d="M10 -250V-20" stroke="#120b08" stroke-width="5"/></g>`
  return { horizon, sun, water: true, far, mid, near: dhow, seed: 11 }
}

scenes['services/holiday'] = () => {
  // Türkiye: balloons over Cappadocia, Istanbul's domes on the horizon
  const r = rng(22)
  const horizon = 900
  const sun = { x: 820, y: 760 }
  const mosque = (cx, y, s, fill) => {
    let p = `<path d="M${cx - 150 * s} ${y}V${y - 70 * s}H${cx + 150 * s}V${y}Z" fill="${fill}"/>`
    p += `<path d="M${cx - 95 * s} ${y - 70 * s}A${95 * s} ${80 * s} 0 0 1 ${cx + 95 * s} ${y - 70 * s}Z" fill="${fill}"/>`
    p += `<path d="M${cx - 150 * s} ${y - 70 * s}A${50 * s} ${40 * s} 0 0 1 ${cx - 60 * s} ${y - 70 * s}ZM${cx + 60 * s} ${y - 70 * s}A${50 * s} ${40 * s} 0 0 1 ${cx + 150 * s} ${y - 70 * s}Z" fill="${fill}"/>`
    p += `<rect x="${cx - 3 * s}" y="${y - 175 * s}" width="${6 * s}" height="${30 * s}" fill="${fill}"/>`
    for (const mx of [-210, -180, 180, 210]) {
      p += `<path d="M${cx + mx * s - 6 * s} ${y}V${y - 210 * s}L${cx + mx * s} ${y - 250 * s}L${cx + mx * s + 6 * s} ${y - 210 * s}V${y}Z" fill="${fill}"/><rect x="${cx + mx * s - 9 * s}" y="${y - 160 * s}" width="${18 * s}" height="${5 * s}" fill="${fill}"/>`
    }
    return p
  }
  const far = mosque(1180, horizon - 10, 0.9, FAR) + mosque(420, horizon - 6, 0.55, FAR) + towers(r, 0, 1600, horizon, 10, 50, FAR)
  // fairy chimneys
  let near = `<path d="M0 ${H}V1010Q200 960 420 990T860 980T1300 970T1600 990V${H}Z" fill="${NEAR}"/>`
  const chim = [[90, 300], [210, 210], [330, 360], [1180, 330], [1300, 230], [1440, 380], [1560, 260]]
  for (const [x, h] of chim) {
    const w = 70 + r() * 40
    near += `<path d="M${x - w} ${H}C${x - w * 0.7} ${1000 - h * 0.4} ${x - w * 0.45} ${1000 - h * 0.8} ${x - w * 0.3} ${1000 - h}H${x + w * 0.3}C${x + w * 0.45} ${1000 - h * 0.8} ${x + w * 0.7} ${1000 - h * 0.4} ${x + w} ${H}Z" fill="${NEAR}"/>`
    near += `<ellipse cx="${x}" cy="${1000 - h}" rx="${w * 0.42}" ry="${w * 0.28}" fill="${NEAR}"/>`
    if (r() > 0.4) near += `<rect x="${x - 8}" y="${1000 - h * 0.6}" width="14" height="20" rx="7" fill="${GLOW}" opacity="0.7"/>`
  }
  const sky = balloon(300, 250, 95, 1) + balloon(640, 420, 60) + balloon(1080, 200, 130, 1) + balloon(1340, 520, 70) + balloon(880, 600, 40) + balloon(140, 600, 45) + balloon(1500, 260, 38)
  return { horizon, sun, water: false, far, mid: '', near, sky, seed: 22 }
}

scenes['destinations/maldives'] = () => {
  const horizon = 720
  const sun = { x: 560, y: 610 }
  let mid = ''
  // overwater villas receding to the right
  const villas = [[760, 0.45], [880, 0.55], [1010, 0.68], [1160, 0.82], [1340, 1.0]]
  for (const [x, s] of villas) {
    const base = horizon + 40 + s * 70
    const w = 170 * s, hh = 60 * s, rh = 70 * s
    mid += `<rect x="${x}" y="${base - 10 * s}" width="${w}" height="${8 * s}" fill="${MID}"/>`
    for (let i = 0; i <= 4; i++) mid += `<rect x="${x + (w / 4) * i - 2}" y="${base}" width="${4 * s}" height="${40 * s}" fill="${MID}"/>`
    mid += `<rect x="${x + 14 * s}" y="${base - 10 * s - hh}" width="${w - 28 * s}" height="${hh}" fill="${MID}"/>`
    mid += `<path d="M${x - 10 * s} ${base - 10 * s - hh}L${x + w / 2} ${base - 10 * s - hh - rh}L${x + w + 10 * s} ${base - 10 * s - hh}Z" fill="${MID}"/>`
    mid += `<rect x="${x + w * 0.35}" y="${base - 10 * s - hh * 0.7}" width="${w * 0.3}" height="${hh * 0.45}" fill="${GLOW}" opacity="0.65"/>`
  }
  // walkway from the bottom right toward the villas
  mid += `<path d="M1600 1090L1600 1050L1180 ${horizon + 130}L1160 ${horizon + 140}Z" fill="${MID}"/>`
  for (let i = 0; i < 14; i++) {
    const t = i / 13
    const x = 1170 + t * 420, y = horizon + 140 + t * 220
    mid += `<rect x="${x}" y="${y}" width="${3 + t * 6}" height="${20 + t * 70}" fill="${MID}"/>`
  }
  const near = palm(170, 1200, 620, 160, NEAR) + palm(40, 1200, 420, 90, NEAR) + `<path d="M0 1200V1120Q160 1090 340 1130T520 1200Z" fill="${NEAR}"/>`
  return { horizon, sun, water: true, far: '', mid, near, seed: 33 }
}

scenes['destinations/thailand'] = () => {
  const horizon = 760
  const sun = { x: 1050, y: 560 }
  const karst = (x, w, h, fill, y = horizon) =>
    `<path d="M${x} ${y}C${x + w * 0.05} ${y - h * 0.5} ${x + w * 0.02} ${y - h * 0.95} ${x + w * 0.3} ${y - h}C${x + w * 0.55} ${y - h * 1.04} ${x + w * 0.75} ${y - h * 0.9} ${x + w * 0.82} ${y - h * 0.6}C${x + w * 0.9} ${y - h * 0.4} ${x + w} ${y - h * 0.3} ${x + w} ${y}Z" fill="${fill}"/>`
  const far = karst(820, 260, 300, FAR) + karst(1060, 180, 220, FAR) + karst(1260, 320, 260, FAR) + karst(560, 160, 180, FAR)
  const mid = karst(120, 380, 470, MID) + karst(430, 200, 300, MID) + karst(1380, 300, 520, MID)
  const boat = `<g transform="translate(560 1040)">
    <path d="M-420 -10Q-100 40 330 -6Q400 -20 440 -110L452 -104Q430 -10 360 26Q0 70 -400 22Z" fill="${NEAR}"/>
    <path d="M-160 -12V-120H130V-8" fill="none" stroke="#120b08" stroke-width="7"/>
    <path d="M-190 -120Q-10 -170 160 -120Z" fill="${NEAR}"/>
    <path d="M446 -108q30 -10 26 30M446 -108q42 4 30 44" stroke="#c9863f" stroke-width="4" fill="none" opacity="0.8"/>
    <path d="M-400 6L-470 60" stroke="#120b08" stroke-width="8"/></g>`
  let birds = ''
  for (const [x, y, s] of [[700, 300, 1], [760, 330, 0.8], [820, 290, 0.7], [380, 380, 0.6]]) birds += `<path d="M${x} ${y}q${12 * s} ${-10 * s} ${24 * s} 0q${12 * s} ${-10 * s} ${24 * s} 0" stroke="#2a180e" stroke-width="3" fill="none"/>`
  return { horizon, sun, water: true, far, mid, near: boat, sky: birds, seed: 44 }
}

scenes['destinations/singapore'] = () => {
  const r = rng(55)
  const horizon = 820
  const sun = { x: 1200, y: 640 }
  // Petronas-style twin towers far left (Malaysia), city to the right
  const twin = (cx) => `<path d="M${cx - 22} ${horizon}V430L${cx - 14} 400V360L${cx - 6} 340L${cx} 250L${cx + 6} 340L${cx + 14} 360V400L${cx + 22} 430V${horizon}Z" fill="${FAR}"/>`
  const far = towers(r, 0, 1600, horizon, 30, 160, FAR) + twin(150) + twin(240) + `<rect x="160" y="560" width="74" height="8" fill="${FAR}"/>`
  // Marina Bay Sands: three towers and the skypark
  let mbs = ''
  for (const x of [430, 590, 750]) mbs += `<path d="M${x} ${horizon}L${x + 14} 520H${x + 96}L${x + 110} ${horizon}Z" fill="${MID}"/>` + windows(r, x + 16, 530, 90, 280, 0.12, 3)
  mbs += `<path d="M380 506Q400 492 430 494H880Q920 492 940 512L930 520H392Z" fill="${MID}"/>`
  // supertrees
  let trees = ''
  for (const [x, h, w] of [[1000, 300, 110], [1110, 230, 90], [1200, 330, 120], [1300, 200, 80]]) {
    trees += `<path d="M${x - 8} ${horizon}L${x - 6} ${horizon - h + 40}L${x - w / 2} ${horizon - h}H${x + w / 2}L${x + 6} ${horizon - h + 40}L${x + 8} ${horizon}Z" fill="${MID}"/>`
    for (let i = -3; i <= 3; i++) trees += `<path d="M${x} ${horizon - h + 46}L${x + (i * w) / 6} ${horizon - h}" stroke="${GLOW}" stroke-opacity="0.35" stroke-width="2"/>`
  }
  const mid = towers(r, 1340, 1600, horizon, 140, 340, MID, true) + mbs + trees
  return { horizon, sun, water: true, far, mid, near: '', seed: 55 }
}

scenes['destinations/baku'] = () => {
  const r = rng(66)
  const horizon = 870
  const sun = { x: 420, y: 660 }
  const hill = `<path d="M0 ${horizon}V760Q300 700 620 640T1080 600T1600 700V${horizon}Z" fill="${MID}"/>`
  const flame = (x, base, h, w, lean) => {
    const id = `fl${x}`
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a2618"/><stop offset="0.5" stop-color="#6a4126"/><stop offset="1" stop-color="#2a1a10"/></linearGradient></defs>
      <path d="M${x - w / 2} ${base}C${x - w * 0.6} ${base - h * 0.45} ${x - w * 0.25 + lean * 0.4} ${base - h * 0.85} ${x + lean} ${base - h}C${x + w * 0.35 + lean * 0.3} ${base - h * 0.75} ${x + w * 0.62} ${base - h * 0.4} ${x + w / 2} ${base}Z" fill="url(#${id})"/>
      ${Array.from({ length: 9 }, (_, i) => `<path d="M${x - w * 0.42 + i * 2} ${base - 30 - i * h * 0.08}H${x + w * 0.42 - i * 3}" stroke="${GLOW}" stroke-opacity="${f(0.25 + 0.04 * i)}" stroke-width="2"/>`).join('')}`
  }
  const far = towers(r, 0, 1600, horizon, 20, 90, FAR)
  const mid = hill + towers(r, 0, 820, 760, 20, 70, MID, true) + flame(900, 640, 360, 120, -10) + flame(1030, 620, 420, 130, 4) + flame(1150, 640, 330, 115, 14) + towers(r, 1240, 1600, 700, 20, 60, MID, true)
  let near = `<rect x="0" y="1080" width="${W}" height="120" fill="${NEAR}"/><rect x="0" y="1062" width="${W}" height="6" fill="#1a110c"/>`
  for (let x = 20; x < W; x += 34) near += `<rect x="${x}" y="1040" width="4" height="40" fill="#1a110c"/>`
  near += `<rect x="0" y="1036" width="${W}" height="5" fill="#1a110c"/>`
  for (const x of [180, 620, 1060, 1500]) near += `<path d="M${x} 1080V830M${x} 840q-40 0 -50 30M${x} 840q40 0 50 30" stroke="#120b08" stroke-width="7" fill="none"/><circle cx="${x - 50}" cy="874" r="11" fill="${GLOW}"/><circle cx="${x + 50}" cy="874" r="11" fill="${GLOW}"/><circle cx="${x - 50}" cy="874" r="26" fill="${GLOW}" opacity="0.2"/><circle cx="${x + 50}" cy="874" r="26" fill="${GLOW}" opacity="0.2"/>`
  return { horizon, sun, water: true, far, mid, near, seed: 66 }
}

scenes['makkah-clocktower'] = () => {
  const r = rng(77)
  const horizon = 920
  const sun = { x: 380, y: 720 }
  const far = towers(r, 0, 1600, horizon, 30, 150, FAR)
  let mid = ''
  // the clock tower complex
  mid += `<rect x="560" y="520" width="150" height="${horizon - 520}" fill="${MID}"/><rect x="930" y="500" width="160" height="${horizon - 500}" fill="${MID}"/>`
  mid += `<rect x="620" y="640" width="420" height="${horizon - 640}" fill="${MID}"/>`
  mid += `<path d="M760 640V330H900V640Z" fill="${MID}"/>`
  mid += `<rect x="742" y="200" width="176" height="150" fill="${MID}"/>`
  mid += `<path d="M752 200L770 150H890L908 200Z" fill="${MID}"/><path d="M790 150L810 90H850L870 150Z" fill="${MID}"/><path d="M820 90L830 40L840 90Z" fill="${MID}"/>`
  mid += `<path d="M830 40V14" stroke="${MID}" stroke-width="4"/><path d="M842 16a13 13 0 1 1 -12 -16a10 10 0 1 0 12 16z" fill="#e9c98a"/>`
  mid += `<circle cx="830" cy="275" r="58" fill="#fff0c4"/><circle cx="830" cy="275" r="70" fill="${GLOW}" opacity="0.25"/><circle cx="830" cy="275" r="52" fill="none" stroke="#8a6a3a" stroke-width="3"/>`
  mid += `<path d="M830 275V238M830 275L856 290" stroke="#5a3e22" stroke-width="5" stroke-linecap="round"/>`
  mid += windows(r, 565, 530, 140, 380, 0.1, 3) + windows(r, 935, 510, 150, 400, 0.1, 3) + windows(r, 765, 360, 130, 270, 0.1, 3)
  // the Haram in front: arcade + minarets
  let near = `<rect x="0" y="1020" width="${W}" height="180" fill="${NEAR}"/><rect x="0" y="1004" width="${W}" height="16" fill="#1e140e"/>`
  for (let x = 24; x < W; x += 58) near += `<path d="M${x} 1110V1066A17 20 0 0 1 ${x + 34} 1066V1110Z" fill="#ffcf7a" opacity="0.22"/>`
  for (let x = 0; x < W; x += 116) near += `<path d="M${x + 20} 1004A38 26 0 0 1 ${x + 96} 1004Z" fill="#1e140e"/>`
  for (const x of [250, 330, 1270, 1350]) {
    near += `<path d="M${x - 14} 1000V560L${x - 10} 520V470L${x - 6} 450L${x} 380L${x + 6} 450L${x + 10} 470V520L${x + 14} 560V1000Z" fill="${NEAR}"/>`
    near += `<rect x="${x - 22}" y="700" width="44" height="10" fill="${NEAR}"/><rect x="${x - 20}" y="540" width="40" height="9" fill="${NEAR}"/>`
    near += `<path d="M${x + 7} 372a9 9 0 1 1 -8 -11a7 7 0 1 0 8 11z" fill="#e9c98a"/>`
  }
  return { horizon, sun, water: false, far, mid, near, seed: 77 }
}

scenes['albania/tirana'] = () => {
  const r = rng(88)
  const horizon = 860
  const sun = { x: 1150, y: 620 }
  const ridge = (y0, amp, fill, seed) => {
    const rr = rng(seed)
    let d = `M0 ${H}V${y0}`
    for (let x = 0; x <= W; x += 80) d += `L${x} ${f(y0 - amp * (0.5 + 0.5 * Math.sin(x / 260 + seed)) - rr() * amp * 0.4)}`
    return `<path d="${d}V${H}Z" fill="${fill}"/>`
  }
  const far = ridge(700, 220, FAR, 3) + ridge(780, 140, '#7a4c30', 7)
  let mid = towers(r, 0, 1600, horizon, 40, 200, MID, true)
  // clock tower + mosque dome and minaret
  mid += `<rect x="610" y="520" width="56" height="${horizon - 520}" fill="${MID}"/><path d="M600 520H676L666 490H610Z" fill="${MID}"/><path d="M616 490L638 440L660 490Z" fill="${MID}"/><circle cx="638" cy="560" r="14" fill="${GLOW}" opacity="0.8"/>`
  mid += `<path d="M720 ${horizon}V720H860V${horizon}Z" fill="${MID}"/><path d="M730 720A60 56 0 0 1 850 720Z" fill="${MID}"/><path d="M880 ${horizon}V560L886 520L892 560V${horizon}Z" fill="${MID}"/>`
  const plane = `<path d="M200 300Q600 200 1000 250" stroke="#ffe0a8" stroke-opacity="0.45" stroke-width="4" fill="none" stroke-dasharray="1 0"/>
    <g transform="translate(1010 248) rotate(4)"><path d="M0 0l-70 -6l-30 -40h-14l14 40l-40 -3l-12 -14h-10l6 20l-6 20h10l12 -14l40 -3l-14 40h14l30 -40l70 -6q12 0 0 0z" fill="#2a180e"/></g>`
  const near = ridge(1080, 50, NEAR, 11)
  return { horizon, sun, water: false, far, mid, near, sky: plane, seed: 88 }
}

scenes['services/holiday-santorini'] = () => {
  const r = rng(99)
  const horizon = 760
  const sun = { x: 1180, y: 640 }
  // cliffside village on the left, sea and a sailboat to the right
  let mid = `<path d="M0 ${H}V420Q180 400 360 470T620 640T820 900L860 ${H}Z" fill="${MID}"/>`
  const houses = []
  for (let i = 0; i < 46; i++) {
    const x = r() * 760, top = 420 + (x / 760) ** 1.6 * 480 + r() * 40
    houses.push([x, top - 10 - r() * 60, 40 + r() * 50, 30 + r() * 40])
  }
  houses.sort((a, b) => a[1] - b[1])
  for (const [x, y, w, h] of houses) {
    mid += `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="#5a3a26" stroke="#2a1a10" stroke-width="2"/>`
    if (r() > 0.5) mid += `<rect x="${f(x + w * 0.35)}" y="${f(y + h * 0.3)}" width="${f(w * 0.22)}" height="${f(h * 0.35)}" fill="${GLOW}" opacity="0.75"/>`
  }
  for (const [x, y, rad] of [[180, 400, 40], [420, 500, 32], [600, 640, 28]]) {
    mid += `<rect x="${x - rad}" y="${y}" width="${rad * 2}" height="${rad * 1.6}" fill="#5a3a26" stroke="#2a1a10" stroke-width="2"/><path d="M${x - rad} ${y}A${rad} ${rad} 0 0 1 ${x + rad} ${y}Z" fill="#3a2418"/><path d="M${x - rad * 0.9} ${y - rad * 0.3}A${rad} ${rad} 0 0 1 ${x} ${y - rad}" stroke="#ffd690" stroke-opacity="0.6" stroke-width="3" fill="none"/><path d="M${x} ${y - rad}V${y - rad - 24}M${x - 8} ${y - rad - 14}H${x + 8}" stroke="#3a2418" stroke-width="4"/>`
  }
  // windmill on the ridge
  mid += `<path d="M60 430L72 340H96L108 430Z" fill="#3a2418"/><g transform="translate(84 340)">${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M0 0L${f(Math.cos((a * Math.PI) / 180) * 70)} ${f(Math.sin((a * Math.PI) / 180) * 70)}" stroke="#3a2418" stroke-width="4"/>`).join('')}</g>`
  const boat = `<g transform="translate(1260 900)"><path d="M-110 0Q0 26 120 0L100 22Q0 40 -90 22Z" fill="${NEAR}"/><path d="M0 -4V-230L90 -10Z" fill="${NEAR}"/><path d="M-6 -200L-80 -14H-6Z" fill="${NEAR}"/></g>`
  return { horizon, sun, water: true, far: '', mid, near: boat, seed: 99 }
}

// Contact page, "Visit our office": Charminar at sunset (portrait, for the arch frame)
scenes['office/charminar'] = Object.assign(
  () => {
    const r = rng(121)
    const horizon = 1000
    const sun = { x: 300, y: 760, r: 54 }
    const far = towers(r, 0, W, horizon, 30, 140, FAR)
    const B = '#3a2619' // the monument, a touch lighter than the foreground
    const hole = (d) => `<path d="${d}" fill="url(#sunglow)"/><path d="${d}" fill="#f2b465" opacity="0.55"/>`
    const arch = (cx, top, w, bottom) => `M${cx - w / 2} ${bottom}V${top + w / 2}A${w / 2} ${w / 1.6} 0 0 1 ${cx + w / 2} ${top + w / 2}V${bottom}Z`
    let mid = ''
    // body, galleries and parapet
    mid += `<rect x="230" y="560" width="440" height="${horizon - 560}" fill="${B}"/>`
    mid += `<rect x="216" y="548" width="468" height="16" fill="${B}"/><rect x="240" y="470" width="420" height="80" fill="${B}"/><rect x="226" y="460" width="448" height="12" fill="${B}"/>`
    for (let x = 236; x < 664; x += 16) mid += `<path d="M${x} 460v-14l6 -8l6 8v14z" fill="${B}"/>`
    // the great arch and side arches
    mid += hole(arch(450, 690, 190, horizon))
    mid += hole(arch(300, 780, 70, 900)) + hole(arch(600, 780, 70, 900))
    // gallery arcades
    for (let i = 0; i < 11; i++) mid += hole(arch(270 + i * 36, 576, 22, 616))
    for (let i = 0; i < 11; i++) mid += hole(arch(270 + i * 36, 486, 20, 528))
    // the four minarets (two seen in front)
    for (const x of [222, 678]) {
      mid += `<rect x="${x - 26}" y="360" width="52" height="${horizon - 360}" fill="${B}"/>`
      for (const y of [760, 610, 470, 380]) mid += `<rect x="${x - 38}" y="${y}" width="76" height="12" fill="${B}"/><rect x="${x - 34}" y="${y - 22}" width="68" height="22" fill="${B}"/>`
      for (const y of [740, 590, 452]) for (let k = -1; k <= 1; k++) mid += `<rect x="${x + k * 16 - 4}" y="${y - 16}" width="8" height="12" rx="4" fill="#f2b465" opacity="0.5"/>`
      mid += `<rect x="${x - 20}" y="300" width="40" height="62" fill="${B}"/>`
      mid += `<path d="M${x - 30} 300C${x - 32} 262 ${x - 8} 246 ${x} 226C${x + 8} 246 ${x + 32} 262 ${x + 30} 300Z" fill="${B}"/>`
      mid += `<path d="M${x} 226V196" stroke="${B}" stroke-width="5"/><circle cx="${x}" cy="194" r="5" fill="#e9c98a"/>`
      mid += `<path d="M${x - 28} 296C${x - 30} 266 ${x - 10} 252 ${x - 2} 232" stroke="#ffd690" stroke-opacity="0.5" stroke-width="3" fill="none"/>`
    }
    // street: stalls, lamps, an auto-rickshaw
    let near = `<rect x="0" y="1040" width="${W}" height="${H - 1040}" fill="${NEAR}"/>`
    near += `<path d="M0 1050L40 990H200L240 1050Z" fill="${NEAR}"/><path d="M660 1050L700 990H860L900 1050Z" fill="${NEAR}"/>`
    near += `<rect x="20" y="1000" width="200" height="6" fill="${GLOW}" opacity="0.45"/><rect x="680" y="1000" width="200" height="6" fill="${GLOW}" opacity="0.45"/>`
    for (const x of [120, 780]) near += `<path d="M${x} 1050V880" stroke="#120b08" stroke-width="6"/><circle cx="${x}" cy="874" r="10" fill="${GLOW}"/><circle cx="${x}" cy="874" r="24" fill="${GLOW}" opacity="0.2"/>`
    near += `<g transform="translate(470 1110)"><path d="M-90 0V-70Q-86 -110 -40 -112H40Q70 -112 76 -80L92 -40V0Z" fill="#120b08"/><path d="M-80 -62V-96Q-76 -104 -48 -104H30L40 -62Z" fill="#2a1a10" opacity="0.8"/><circle cx="-56" cy="6" r="22" fill="#0a0604"/><circle cx="64" cy="6" r="22" fill="#0a0604"/><circle cx="-56" cy="6" r="8" fill="#3a2619"/><circle cx="64" cy="6" r="8" fill="#3a2619"/><circle cx="88" cy="-30" r="6" fill="${GLOW}"/></g>`
    let birds = ''
    for (const [x, y, s] of [[560, 230, 1], [610, 260, 0.8], [650, 220, 0.7], [140, 320, 0.6], [180, 300, 0.5]]) birds += `<path d="M${x} ${y}q${12 * s} ${-10 * s} ${24 * s} 0q${12 * s} ${-10 * s} ${24 * s} 0" stroke="#2a180e" stroke-width="3" fill="none"/>`
    return { horizon, sun, water: false, far, mid, near, sky: birds, seed: 121 }
  },
  { size: [900, 1200] },
)

/* ---------- render ---------- */
const only = process.argv[3]
for (const [name, build] of Object.entries(scenes)) {
  if (only && name !== only) continue
  ;[W, H] = build.size ?? [1600, 1200]
  const s = build()
  const base = await sharp(Buffer.from(frame(s))).png().toBuffer()
  const rays = await sharp(base).composite([{ input: raysOverlay(s.sun), blend: 'screen' }]).png().toBuffer()
  const out = join(OUT, name)
  await mkdir(dirname(out), { recursive: true })
  await sharp(base).webp({ quality: 84 }).toFile(`${out}.webp`)
  await sharp(base).resize(640).webp({ quality: 80 }).toFile(`${out}-640.webp`)
  await sharp(rays).webp({ quality: 84 }).toFile(`${out}-rays.webp`)
  await sharp(rays).resize(640).webp({ quality: 80 }).toFile(`${out}-rays-640.webp`)
  console.log('wrote', name)
}
