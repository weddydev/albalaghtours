/*
 * Renders an original "above the clouds at golden sunset, over the wing" scene for the hero.
 * Usage: node scripts/hero-sky.mjs public/images/services   (about 45 s)
 * Writes air.webp, air-640.webp, air-rays.webp, air-rays-640.webp (1600x1280 + 640x512).
 */
import sharp from 'sharp'
import { join } from 'node:path'

const OUT = process.argv[2]
const W = 1600
const H = 1280
const HOR = Math.round(H * 0.5) // horizon line
const SUN = { x: W * 0.5, y: HOR - 34 }

/* ---------- 2D Perlin noise ---------- */
const perm = new Uint8Array(512)
{
  const p = Array.from({ length: 256 }, (_, i) => i)
  let seed = 20261212
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[p[i], p[j]] = [p[j], p[i]]
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255]
}
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10)
const lerp = (a, b, t) => a + (b - a) * t
function grad(h, x, y) {
  switch (h & 7) {
    case 0: return x + y
    case 1: return -x + y
    case 2: return x - y
    case 3: return -x - y
    case 4: return x
    case 5: return -x
    case 6: return y
    default: return -y
  }
}
function noise(x, y) {
  const X = Math.floor(x), Y = Math.floor(y)
  const xf = x - X, yf = y - Y
  const xi = X & 255, yi = Y & 255
  const u = fade(xf), v = fade(yf)
  const aa = perm[perm[xi] + yi], ab = perm[perm[xi] + yi + 1]
  const ba = perm[perm[xi + 1] + yi], bb = perm[perm[xi + 1] + yi + 1]
  return lerp(lerp(grad(aa, xf, yf), grad(ba, xf - 1, yf), u), lerp(grad(ab, xf, yf - 1), grad(bb, xf - 1, yf - 1), u), v)
}
/* billowy fbm in ~[0,1]: abs-noise octaves give puffy, cauliflower cumulus */
function billow(x, y, oct = 6) {
  let s = 0, a = 0.5, f = 1, n = 0
  for (let i = 0; i < oct; i++) {
    s += a * (1 - Math.abs(noise(x * f, y * f)) * 1.6)
    n += a
    a *= 0.5
    f *= 2.03
  }
  return s / n
}
function fbm(x, y, oct = 5) {
  let s = 0, a = 0.5, f = 1, n = 0
  for (let i = 0; i < oct; i++) {
    s += a * noise(x * f, y * f)
    n += a
    a *= 0.5
    f *= 2.07
  }
  return s / n
}

/* ---------- colour helpers ---------- */
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const smooth = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0))
  return t * t * (3 - 2 * t)
}
function ramp(stops, t) {
  t = clamp(t)
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0]) {
      const [t0, c0] = stops[i - 1], [t1, c1] = stops[i]
      return mix(c0, c1, (t - t0) / (t1 - t0))
    }
  }
  return stops[stops.length - 1][1]
}

// sky from the top of the frame (0) down to the horizon (1)
const SKY = [
  [0, hex('#1e1410')],
  [0.22, hex('#3a2418')],
  [0.48, hex('#7a4426')],
  [0.7, hex('#c7742f')],
  [0.86, hex('#efab52')],
  [0.96, hex('#ffd48a')],
  [1, hex('#fff0c8')],
]
const HAZE = hex('#ffd99a') // light at the horizon
const CLOUD_LIT = hex('#fff1d0')
const CLOUD_MID = hex('#e0a06a')
const CLOUD_SHADE = hex('#8a5640')
const CLOUD_DEEP = hex('#3a2419')
const SUNCORE = hex('#fff6dc')

const img = new Float32Array(W * H * 3)
const put = (x, y, c) => {
  const i = (y * W + x) * 3
  img[i] = c[0]
  img[i + 1] = c[1]
  img[i + 2] = c[2]
}
const sunDist = (x, y) => {
  const dxs = (x - SUN.x) / W
  const dys = (y - SUN.y) / H
  return Math.sqrt(dxs * dxs + dys * dys * 1.6)
}

/* ---- pass 1: sky with thin cirrus streaks ---- */
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const t = Math.min(1, y / HOR)
    let c = ramp(SKY, t)
    const cx = x / W, cy = y / H
    const streak = fbm(cx * 2.2 + 3.1, cy * 18 + fbm(cx * 3, cy * 3) * 1.4, 5)
    const band = smooth(0.08, 0.42, streak) * smooth(0.06, 0.3, t) * (1 - smooth(0.82, 0.97, t))
    const streakCol = mix(hex('#f0a35a'), hex('#ffd9a0'), clamp(1 - sunDist(x, y) * 2.2))
    c = mix(c, streakCol, band * 0.55)
    const dark = smooth(0.18, 0.5, fbm(cx * 1.6 + 9, cy * 12 + 4, 4)) * smooth(0.1, 0.45, t) * (1 - smooth(0.7, 0.9, t))
    c = mix(c, hex('#3a2218'), dark * 0.35)
    put(x, y, c)
  }
}

/* ---- pass 2: sea of cumulus, a height field seen in perspective (column by column, front to back) ---- */
const F = W * 0.95 // focal length in px
const CAM = 2.6 // camera height above the cloud base
const AMP = 1.55 // tallest cloud tops
const NS = 0.42 // noise scale (puff size)
/* hash → [0,1) for a cell and a channel */
function hash(ix, iz, k) {
  let h = (ix * 374761393 + iz * 668265263 + k * 2147483647) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
/* a field of domes (sphere caps), one per jittered cell: the building block of a cumulus heap */
function domes(x, z, cell, seed) {
  const gx = Math.floor(x / cell), gz = Math.floor(z / cell)
  let best = 0
  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      const cx = (gx + i + hash(gx + i, gz + j, seed) * 0.9 + 0.05) * cell
      const cz = (gz + j + hash(gx + i, gz + j, seed + 1) * 0.9 + 0.05) * cell
      const r = cell * (0.55 + 0.45 * hash(gx + i, gz + j, seed + 2))
      const d2 = (x - cx) ** 2 + (z - cz) ** 2
      if (d2 < r * r) best = Math.max(best, Math.sqrt(r * r - d2))
    }
  }
  return best
}
function surface(X, Z) {
  // where the cloud deck is thick or broken
  const cover = smooth(-0.25, 0.35, fbm(X * 0.09 + 5.3, Z * 0.09 + 1.7, 3))
  // big heaps, then smaller puffs piled on them (detail fades with distance to avoid shimmer)
  const h1 = domes(X, Z, 3.2, 11) * (0.45 + 0.55 * cover)
  const lift = smooth(0, 0.5, h1)
  const f2 = 1 - smooth(60, 160, Z)
  const f3 = 1 - smooth(25, 70, Z)
  const h2 = f2 > 0 ? domes(X + 0.7, Z + 0.3, 1.25, 23) * lift * f2 : 0
  const h3 = f3 > 0 ? domes(X + 0.2, Z + 0.9, 0.5, 37) * lift * f3 : 0
  // a little noise so the puffs are not perfect spheres
  const wob = fbm(X * 0.9 + 3.3, Z * 0.9 + 8.1, 3) * 0.22 * lift
  return Math.max(0, Math.min(AMP, (h1 * 0.55 + h2 * 0.55 + h3 * 0.22) * 0.62 + wob))
}
// sun direction in world space (ahead, a little above the horizon)
const sunV = (() => {
  const v = [(SUN.x - W / 2) / F, (HOR - SUN.y) / F + 0.05, 1]
  const l = Math.hypot(...v)
  return v.map((a) => a / l)
})()
function shadeCloud(X, Z, h, sx) {
  const e = 0.03 + Z * 0.002
  const hx = surface(X + e, Z), hz = surface(X, Z + e)
  let n = [-(hx - h) / e, 1, -(hz - h) / e]
  const nl = Math.hypot(...n)
  n = n.map((a) => a / nl)
  const diff = clamp(n[0] * sunV[0] + n[1] * sunV[1] + n[2] * sunV[2])
  // rim/silver lining: surfaces seen edge-on, toward the sun
  const view = [-sx / F, CAM - h, -Z]
  const vl = Math.hypot(...view)
  const nv = Math.abs((n[0] * view[0] + n[1] * view[1] + n[2] * view[2]) / vl)
  const rim = Math.pow(1 - nv, 3)
  const top = clamp(h / AMP)
  let c = ramp(
    [
      [0, CLOUD_DEEP],
      [0.3, CLOUD_SHADE],
      [0.62, CLOUD_MID],
      [1, CLOUD_LIT],
    ],
    clamp(0.08 + top * 0.18 + diff * 0.62 + n[1] * 0.3),
  )
  c = mix(c, hex('#fff4d6'), clamp(rim * (0.35 + diff) * 1.1))
  // forward scattering: clouds in line with the sun glow
  const toward = Math.exp(-((sx - (SUN.x - W / 2)) ** 2) / (2 * (W * 0.14) ** 2))
  c = mix(c, hex('#ffdc9c'), toward * 0.5 * (0.5 + diff))
  // fine texture
  const tex = fbm(X * 2.3, Z * 2.3, 3)
  c = mix(c, tex > 0 ? CLOUD_LIT : CLOUD_SHADE, Math.abs(tex) * 0.08)
  // atmospheric perspective toward the bright horizon
  const fog = 1 - Math.exp(-Z / 55)
  return mix(c, HAZE, clamp(fog * 1.08))
}
for (let x = 0; x < W; x++) {
  const sx = x - W / 2
  let ybuf = H // lowest row still to fill
  let prev = null
  for (let Z = 0.9; Z < 600; Z *= 1.0016) {
    const X = (sx * Z) / F
    const h = surface(X, Z)
    const yf = HOR + ((CAM - h) * F) / Z
    const y = Math.max(0, Math.floor(yf))
    if (y < ybuf) {
      const c = shadeCloud(X, Z, h, sx)
      const from = prev ?? c
      const n = ybuf - y
      for (let yy = ybuf - 1, k = 0; yy >= y; yy--, k++) {
        if (yy < H) put(x, yy, mix(from, c, n > 1 ? (k + 1) / n : 1))
      }
      ybuf = y
      prev = c
    } else if (prev) {
      // hidden sample: still blend toward it so the next visible segment stays smooth
      prev = mix(prev, shadeCloud(X, Z, h, sx), 0)
    }
  }
  // soften the skyline into the haze for a few px
  for (let k = 1; k <= 3 && ybuf - k >= 0; k++) {
    const i = ((ybuf - k) * W + x) * 3
    const t = 1 - k / 4
    img[i] = lerp(img[i], HAZE[0], t * 0.6)
    img[i + 1] = lerp(img[i + 1], HAZE[1], t * 0.6)
    img[i + 2] = lerp(img[i + 2], HAZE[2], t * 0.6)
  }
}

/* ---- pass 3: sun core, glow and halo; darken the near foreground ---- */
const buf = Buffer.alloc(W * H * 3)
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3
    let c = [img[i], img[i + 1], img[i + 2]]
    const d = sunDist(x, y)
    const core = Math.exp(-(d * d) / (2 * 0.012 ** 2))
    const glow = Math.exp(-(d * d) / (2 * 0.05 ** 2))
    const halo = Math.exp(-(d * d) / (2 * 0.2 ** 2))
    c = mix(c, hex('#ffcf80'), halo * 0.3)
    c = mix(c, hex('#fff0c4'), glow * (y < HOR ? 0.7 : 0.35))
    if (y < HOR) c = mix(c, SUNCORE, clamp(core * 1.4))
    c = mix(c, CLOUD_DEEP, smooth(0.7, 1, y / H) * 0.3)
    buf[i] = clamp(c[0], 0, 255)
    buf[i + 1] = clamp(c[1], 0, 255)
    buf[i + 2] = clamp(c[2], 0, 255)
  }
}

/* ---------- wing (silhouette with a warm rim light), from the right edge ---------- */
const wing = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="wg" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stop-color="#3a2a20"/>
      <stop offset="0.55" stop-color="#22170f"/>
      <stop offset="1" stop-color="#140d09"/>
    </linearGradient>
    <linearGradient id="wl" x1="0" y1="1" x2="0.2" y2="0">
      <stop offset="0" stop-color="#2a1d15"/>
      <stop offset="1" stop-color="#4a3528"/>
    </linearGradient>
    <linearGradient id="rim" x1="0" x2="1">
      <stop offset="0" stop-color="#ffe2a6" stop-opacity="0.95"/>
      <stop offset="1" stop-color="#ffbf6a" stop-opacity="0.35"/>
    </linearGradient>
    <filter id="soft"><feGaussianBlur stdDeviation="1.2"/></filter>
  </defs>
  <!-- main wing: leading edge from the root (right) out to the tip -->
  <path d="M${W + 20} ${H * 0.43} L${W * 0.705} ${H * 0.535} L${W * 0.695} ${H * 0.552} L${W * 0.72} ${H * 0.56} L${W + 20} ${H * 0.66} Z" fill="url(#wg)"/>
  <!-- flap line and panel seams -->
  <path d="M${W * 0.74} ${H * 0.555} L${W + 20} ${H * 0.6}" stroke="#0e0906" stroke-opacity="0.7" stroke-width="2"/>
  <path d="M${W * 0.86} ${H * 0.535} L${W * 0.88} ${H * 0.6}" stroke="#0e0906" stroke-opacity="0.45" stroke-width="1.5"/>
  <!-- winglet rising from the tip -->
  <path d="M${W * 0.705} ${H * 0.535} L${W * 0.668} ${H * 0.385} L${W * 0.676} ${H * 0.382} L${W * 0.735} ${H * 0.527} Z" fill="url(#wl)"/>
  <!-- rim light on the leading edges, facing the sun -->
  <path d="M${W + 20} ${H * 0.43} L${W * 0.705} ${H * 0.535}" stroke="url(#rim)" stroke-width="3.2" stroke-linecap="round" filter="url(#soft)"/>
  <path d="M${W * 0.705} ${H * 0.535} L${W * 0.668} ${H * 0.385}" stroke="#ffe7b4" stroke-opacity="0.85" stroke-width="2.4" stroke-linecap="round" filter="url(#soft)"/>
  <!-- navigation light at the tip -->
  <circle cx="${W * 0.671}" cy="${H * 0.39}" r="3" fill="#ffffff" opacity="0.9"/>
  <circle cx="${W * 0.671}" cy="${H * 0.39}" r="9" fill="#ffe9c0" opacity="0.25"/>
</svg>`)

/* ---------- baked light rays from the sun (for the "-rays" copy) ---------- */
function raysSvg() {
  let paths = ''
  let seed = 7
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
  for (let i = 0; i < 22; i++) {
    const a = -Math.PI + (i / 22) * Math.PI * 1.0 + rnd() * 0.08 - 0.02 // upper half fan
    const spread = 0.018 + rnd() * 0.03
    const len = W * (0.7 + rnd() * 0.5)
    const x1 = SUN.x + Math.cos(a - spread) * len, y1 = SUN.y + Math.sin(a - spread) * len
    const x2 = SUN.x + Math.cos(a + spread) * len, y2 = SUN.y + Math.sin(a + spread) * len
    paths += `<path d="M${SUN.x} ${SUN.y} L${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="url(#ray)" opacity="${(0.5 + rnd() * 0.5).toFixed(2)}"/>`
  }
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="ray" gradientUnits="userSpaceOnUse" cx="${SUN.x}" cy="${SUN.y}" r="${W * 0.75}">
      <stop offset="0" stop-color="#fff2cc" stop-opacity="0.8"/>
      <stop offset="0.5" stop-color="#ffd690" stop-opacity="0.26"/>
      <stop offset="1" stop-color="#ffd690" stop-opacity="0"/>
    </radialGradient>
    <filter id="b"><feGaussianBlur stdDeviation="14"/></filter>
  </defs>
  <g filter="url(#b)">${paths}</g>
</svg>`)
}

/* fine grain so the gradients don't band in WebP */
const grain = Buffer.alloc(W * H * 4)
{
  let seed = 99
  for (let i = 0; i < W * H; i++) {
    seed = (seed * 1103515245 + 12345) >>> 0
    const g = 128 + ((seed >>> 16) % 15) - 7
    grain[i * 4] = grain[i * 4 + 1] = grain[i * 4 + 2] = g
    grain[i * 4 + 3] = 22
  }
}

const sky = await sharp(buf, { raw: { width: W, height: H, channels: 3 } }).blur(0.9).png().toBuffer()
const grainPng = await sharp(grain, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer()

async function build(withRays) {
  const layers = []
  if (withRays) layers.push({ input: raysSvg(), blend: 'screen' })
  layers.push({ input: wing }, { input: grainPng, blend: 'overlay' })
  return sharp(sky).composite(layers).png().toBuffer()
}

const plain = await build(false)
const rays = await build(true)
await sharp(plain).webp({ quality: 84 }).toFile(join(OUT, 'air.webp'))
await sharp(plain).resize(640, 512).webp({ quality: 80 }).toFile(join(OUT, 'air-640.webp'))
await sharp(rays).webp({ quality: 84 }).toFile(join(OUT, 'air-rays.webp'))
await sharp(rays).resize(640, 512).webp({ quality: 80 }).toFile(join(OUT, 'air-rays-640.webp'))
console.log('hero sky written to', OUT)
