/*
 * Renders an original illustration for the VFS appointments service: a visa form, an appointment
 * calendar with the day marked in gold, a passport and a pen on a warm desk. No third-party logos.
 * Usage: node scripts/vfs-art.mjs public/images/services
 * Writes vfs.webp (1600x1200) and vfs-640.webp.
 */
import sharp from 'sharp'
import { join } from 'node:path'

const OUT = process.argv[2]
const W = 1600
const H = 1200
const SERIF = "Georgia, 'Times New Roman', serif"
const SANS = "'Segoe UI', Arial, sans-serif"

/* calendar grid: 5 rows x 7 days, the appointment on day 18 */
function calendarDays() {
  let s = ''
  const x0 = 46, y0 = 214, cw = 62, ch = 54
  ;['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((d, i) => {
    s += `<text x="${x0 + i * cw + 20}" y="${y0 - 22}" font-family="${SANS}" font-size="20" font-weight="700" fill="#9a7a55" text-anchor="middle">${d}</text>`
  })
  let day = 1
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 7; c++) {
      if (r === 0 && c < 2) continue
      if (day > 31) break
      const cx = x0 + c * cw + 20, cy = y0 + r * ch + 12
      const mark = day === 18
      if (mark) {
        s += `<circle cx="${cx}" cy="${cy - 7}" r="25" fill="url(#gold)"/>`
        s += `<circle cx="${cx}" cy="${cy - 7}" r="31" fill="none" stroke="#c8963e" stroke-opacity="0.45" stroke-width="2"/>`
      }
      s += `<text x="${cx}" y="${cy}" font-family="${SANS}" font-size="21" font-weight="${mark ? 800 : 500}" fill="${mark ? '#1f1510' : c > 4 ? '#b08a62' : '#4a3a2c'}" text-anchor="middle">${day}</text>`
      day++
    }
  }
  return s
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="bg" cx="0.62" cy="0.3" r="0.95">
      <stop offset="0" stop-color="#5a3f29"/>
      <stop offset="0.45" stop-color="#2c1e15"/>
      <stop offset="1" stop-color="#110b08"/>
    </radialGradient>
    <radialGradient id="lamp" cx="0.7" cy="0.18" r="0.55">
      <stop offset="0" stop-color="#ffd690" stop-opacity="0.32"/>
      <stop offset="1" stop-color="#ffd690" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f6e4bf"/>
      <stop offset="1" stop-color="#c8963e"/>
    </linearGradient>
    <linearGradient id="goldH" x1="0" x2="1">
      <stop offset="0" stop-color="#b9862f"/>
      <stop offset="0.5" stop-color="#f3d79c"/>
      <stop offset="1" stop-color="#a87828"/>
    </linearGradient>
    <linearGradient id="paper" x1="0" y1="0" x2="0.3" y2="1">
      <stop offset="0" stop-color="#fbf4e6"/>
      <stop offset="1" stop-color="#eadbc1"/>
    </linearGradient>
    <linearGradient id="card" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fffaf0"/>
      <stop offset="1" stop-color="#efe3cc"/>
    </linearGradient>
    <linearGradient id="pp" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#6b2a26"/>
      <stop offset="1" stop-color="#3e1714"/>
    </linearGradient>
    <linearGradient id="pen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2a1d15"/>
      <stop offset="0.5" stop-color="#4a3528"/>
      <stop offset="1" stop-color="#1a110c"/>
    </linearGradient>
    <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="22"/>
      <feOffset dx="18" dy="30" result="b"/>
      <feComponentTransfer><feFuncA type="linear" slope="0.6"/></feComponentTransfer>
      <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="soft"><feGaussianBlur stdDeviation="1.2"/></filter>
    <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.4" fill="#e6c285" fill-opacity="0.06"/>
    </pattern>
  </defs>

  <!-- desk -->
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#dots)"/>
  <rect width="${W}" height="${H}" fill="url(#lamp)"/>

  <!-- visa application form (back, left) -->
  <g transform="translate(300 230) rotate(-9)" filter="url(#shadow)">
    <rect width="560" height="760" rx="10" fill="url(#paper)"/>
    <rect x="0" y="0" width="560" height="92" rx="10" fill="#2c1e15"/>
    <rect x="0" y="80" width="560" height="12" fill="#2c1e15"/>
    <text x="40" y="58" font-family="${SERIF}" font-size="34" font-weight="700" fill="#f3d79c" letter-spacing="3">VISA APPLICATION</text>
    <!-- photo box -->
    <rect x="404" y="128" width="116" height="144" rx="6" fill="#e2d2b4" stroke="#b9a07a" stroke-width="2"/>
    <circle cx="462" cy="182" r="26" fill="#c8b38f"/>
    <path d="M418 262c8-34 30-48 44-48s36 14 44 48z" fill="#c8b38f"/>
    <!-- fields -->
    ${[0, 1, 2, 3].map((i) => `<text x="40" y="${146 + i * 40}" font-family="${SANS}" font-size="16" font-weight="700" fill="#8a6f50" letter-spacing="2">${['SURNAME', 'GIVEN NAME', 'NATIONALITY', 'PASSPORT NO.'][i]}</text><rect x="40" y="${154 + i * 40}" width="330" height="2" fill="#cbb48f"/>`).join('')}
    ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="40" y="${330 + i * 46}" width="${[480, 420, 470, 300, 450, 380][i]}" height="12" rx="6" fill="#dccaa8"/>`).join('')}
    <!-- check boxes -->
    ${[0, 1, 2].map((i) => `<rect x="40" y="${620 + i * 40}" width="22" height="22" rx="4" fill="none" stroke="#9a7a55" stroke-width="2"/><rect x="78" y="${626 + i * 40}" width="${[220, 260, 180][i]}" height="10" rx="5" fill="#dccaa8"/>`).join('')}
    <path d="M45 631l6 7 11-14" stroke="#7a2c24" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M45 671l6 7 11-14" stroke="#7a2c24" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- round entry stamp -->
    <g transform="translate(280 500) rotate(-16)" opacity="0.8">
      <circle r="78" fill="none" stroke="#8a2f26" stroke-width="5"/>
      <circle r="64" fill="none" stroke="#8a2f26" stroke-width="2"/>
      <text y="-18" font-family="${SANS}" font-size="20" font-weight="800" fill="#8a2f26" text-anchor="middle" letter-spacing="4">DOCUMENTS</text>
      <text y="16" font-family="${SERIF}" font-size="34" font-weight="700" fill="#8a2f26" text-anchor="middle">✓</text>
      <text y="44" font-family="${SANS}" font-size="20" font-weight="800" fill="#8a2f26" text-anchor="middle" letter-spacing="4">CHECKED</text>
    </g>
  </g>

  <!-- appointment calendar (front, right) -->
  <g transform="translate(820 200) rotate(6)" filter="url(#shadow)">
    <rect width="500" height="520" rx="22" fill="url(#card)"/>
    <path d="M0 22a22 22 0 0 1 22-22h456a22 22 0 0 1 22 22v108H0z" fill="url(#goldH)"/>
    <!-- binder rings -->
    ${[120, 250, 380].map((x) => `<rect x="${x - 7}" y="-26" width="14" height="52" rx="7" fill="#3a2a20"/><rect x="${x - 3}" y="-22" width="4" height="40" rx="2" fill="#7a5a40"/>`).join('')}
    <text x="40" y="70" font-family="${SANS}" font-size="20" font-weight="700" fill="#2c1e15" letter-spacing="6">APPOINTMENT</text>
    <text x="40" y="110" font-family="${SERIF}" font-size="34" font-weight="700" fill="#1f1510">Visa submission</text>
    ${calendarDays()}
  </g>

  <!-- "confirmed" badge on the calendar -->
  <g transform="translate(1335 505)" filter="url(#shadow)">
    <circle r="62" fill="#1f1510"/>
    <circle r="62" fill="none" stroke="url(#gold)" stroke-width="4"/>
    <path d="M-24 2l16 17 32-36" stroke="url(#gold)" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </g>

  <!-- passport (front, bottom left) -->
  <g transform="translate(470 700) rotate(14)" filter="url(#shadow)">
    <rect width="300" height="420" rx="16" fill="url(#pp)"/>
    <rect x="14" y="14" width="272" height="392" rx="10" fill="none" stroke="#d9b06a" stroke-opacity="0.35" stroke-width="2"/>
    <text x="150" y="92" font-family="${SERIF}" font-size="30" font-weight="700" fill="#e9c98a" text-anchor="middle" letter-spacing="6">PASSPORT</text>
    <g transform="translate(150 220)" stroke="#e9c98a" stroke-width="3.5" fill="none">
      <circle r="62"/>
      <ellipse rx="28" ry="62"/>
      <path d="M-62 0h124M-54 -30h108M-54 30h108"/>
    </g>
    <rect x="110" y="340" width="80" height="12" rx="6" fill="#e9c98a" fill-opacity="0.8"/>
    <!-- page edges -->
    <path d="M300 30v370" stroke="#f0e2c6" stroke-width="5" stroke-opacity="0.85"/>
  </g>

  <!-- pen (bottom right) -->
  <g transform="translate(1010 950) rotate(-24)" filter="url(#shadow)">
    <rect x="0" y="0" width="420" height="30" rx="15" fill="url(#pen)"/>
    <rect x="300" y="0" width="16" height="30" fill="url(#goldH)"/>
    <rect x="60" y="-8" width="150" height="10" rx="5" fill="url(#goldH)"/>
    <path d="M420 3l52 12-52 12z" fill="url(#goldH)"/>
    <rect x="10" y="6" width="280" height="5" rx="2.5" fill="#ffffff" fill-opacity="0.12"/>
  </g>

  <!-- warm vignette -->
  <rect width="${W}" height="${H}" fill="url(#lamp)" opacity="0.5"/>
</svg>`

const vignette = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><radialGradient id="v" cx="0.55" cy="0.45" r="0.8">
    <stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/>
  </radialGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#v)"/>
</svg>`)

const img = await sharp(Buffer.from(svg)).composite([{ input: vignette }]).png().toBuffer()
await sharp(img).webp({ quality: 84 }).toFile(join(OUT, 'vfs.webp'))
await sharp(img).resize(640, 480).webp({ quality: 80 }).toFile(join(OUT, 'vfs-640.webp'))
console.log('vfs art written to', OUT)
