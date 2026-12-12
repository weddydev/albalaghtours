/*
 * Generates the share-preview images (1200×630 JPG) shown when a page is posted on WhatsApp,
 * Facebook, LinkedIn or X — one per page, from the site's own photos — plus the logo PNG used in
 * the structured data and the iOS home-screen icon. Run after changing pages or photos:
 *   npm run og-images
 * Output goes to /public (committed), so the normal build does not depend on this script.
 */
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { albania, contact, services } from '../src/data/content.js'
import { seoLinks } from '../src/data/seo.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const pub = join(root, 'public')
const outDir = join(pub, 'og')
const W = 1200
const H = 630

/* key → [photo in /public (the client's own photos only), headline]. A missing photo → plain brand background. */
const CARDS = {
  home: ['/images/hajj-umrah/umrah-kaaba-night.webp', 'Holidays, Visas, Hajj & Umrah from Hyderabad'],
  packages: ['/images/services/holiday-london.webp', 'Holiday, Hajj & Umrah Packages'],
  destinations: ['/images/destinations/europe-london.webp', 'Top Destinations from Hyderabad'],
  hotels: ['/images/hotels/hotel-lobby-1.webp', 'Umrah Hotels in Makkah & Madinah'],
  contact: [null, 'Visit Us in Mehdipatnam, Hyderabad'],
  'albania-work-visa': ['/images/albania/albania-team-1.webp', albania.meta.title.split(' — ')[0]],
  ...Object.fromEntries(services.filter((s) => !s.path).map((s) => [s.slug, [s.image, s.title]])),
  ...Object.fromEntries(seoLinks.map((p) => [p.slug, [p.image, p.label.replace(/^./, (c) => c.toUpperCase())]])),
}

/** Background when a page has no photo of its own yet: the site's warm dark gradient. */
const PLAIN = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><radialGradient id="bg" cx="0.75" cy="0.2" r="0.9">
    <stop offset="0" stop-color="#6b4a2e"/><stop offset="0.45" stop-color="#33241a"/><stop offset="1" stop-color="#17110d"/>
  </radialGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
</svg>`)

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Greedy word wrap to at most `max` characters per line. */
function wrap(textLine, max) {
  const lines = []
  let line = ''
  for (const word of textLine.split(' ')) {
    if (line && (line + ' ' + word).length > max) {
      lines.push(line)
      line = word
    } else line = line ? `${line} ${word}` : word
  }
  if (line) lines.push(line)
  return lines
}

function overlay(title) {
  const size = title.length > 34 ? 68 : 78
  const lines = wrap(title, title.length > 34 ? 22 : 18).slice(0, 3)
  const lh = size * 1.08
  const top = H / 2 - ((lines.length - 1) * lh) / 2 + size * 0.32
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="shade" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="#17110d" stop-opacity="0.96"/>
      <stop offset="0.55" stop-color="#17110d" stop-opacity="0.78"/>
      <stop offset="1" stop-color="#17110d" stop-opacity="0.15"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#f6e4bf"/><stop offset="1" stop-color="#c8963e"/>
    </linearGradient>
    <linearGradient id="rule" x1="0" x2="1">
      <stop offset="0" stop-color="#d9a84e"/><stop offset="1" stop-color="#d9a84e" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#shade)"/>
  <rect x="24" y="24" width="${W - 48}" height="${H - 48}" rx="18" fill="none" stroke="#c8963e" stroke-opacity="0.45" stroke-width="1.5"/>
  <text x="80" y="118" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600" letter-spacing="5" fill="#d9a84e">AL BALAAGH TRAVELS · HYDERABAD</text>
  <rect x="80" y="140" width="260" height="2" fill="url(#rule)"/>
  ${lines
    .map((l, i) => `<text x="76" y="${(top + i * lh).toFixed(0)}" font-family="Georgia, 'Times New Roman', serif" font-size="${size}" font-weight="700" fill="${i === lines.length - 1 ? 'url(#gold)' : '#f8f1e4'}">${esc(l)}</text>`)
    .join('\n  ')}
  <text x="80" y="${H - 78}" font-family="Segoe UI, Arial, sans-serif" font-size="24" fill="#e6d6ba">Mehdipatnam, Hyderabad  ·  ${esc(contact.phones[0].label)}</text>
</svg>`)
}

await mkdir(outDir, { recursive: true })
for (const [key, [photo, title]] of Object.entries(CARDS)) {
  const base =
    photo && existsSync(join(pub, photo))
      ? await sharp(join(pub, photo))
          .resize(W, H, { fit: 'cover', position: 'attention' })
          .modulate({ saturation: 0.9 })
          .toBuffer()
      : await sharp(PLAIN).png().toBuffer()
  await sharp(base)
    .composite([{ input: overlay(title) }])
    .jpeg({ quality: 82, progressive: true, mozjpeg: true })
    .toFile(join(outDir, `${key}.jpg`))
}

// logo (structured data), favicons and the iOS home-screen icon, from the agency's gold emblem
const icon = join(pub, 'images/brand/al-balaagh-logo-512.webp')
await sharp(icon).png({ palette: true, quality: 92, compressionLevel: 9 }).toFile(join(outDir, 'logo.png'))
// favicons: the emblem on a dark disc, so its thin gold lines still read on light browser tabs
for (const s of [32, 48, 192]) {
  const disc = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}"><circle cx="${s / 2}" cy="${s / 2}" r="${s / 2}" fill="#1f1510"/></svg>`)
  const inner = Math.round(s * 0.9)
  const mark = await sharp(icon).resize(inner, inner).toBuffer()
  const off = Math.round((s - inner) / 2)
  await sharp(disc).composite([{ input: mark, left: off, top: off }]).png().toFile(join(pub, `favicon-${s}.png`))
}
// iOS needs an opaque square: the emblem on the site's dark background, with a little room around it
const touch = await sharp(icon).resize(152, 152).toBuffer()
await sharp({ create: { width: 180, height: 180, channels: 4, background: '#1f1510' } }).composite([{ input: touch, left: 14, top: 14 }]).png().toFile(join(pub, 'apple-touch-icon.png'))

console.log(`og-images: ${Object.keys(CARDS).length} share images, logo.png, favicons and apple-touch-icon.png written`)
