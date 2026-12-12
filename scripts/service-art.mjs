/*
 * Original desk-style illustrations for the Visa, Travel insurance and Attestation services,
 * in the same warm style as scripts/vfs-art.mjs. No third-party logos or emblems.
 *   node scripts/service-art.mjs            → writes into public/images/services
 *   node scripts/service-art.mjs <dir>      → writes into <dir> (preview)
 * Output per scene: name.webp (1600x1200) and name-640.webp.
 */
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'

const OUT = process.argv[2] ?? 'public/images/services'
let W = 1600 // per scene: a scene may set build.size = [w, h]
let H = 1200
const SERIF = "Georgia, 'Times New Roman', serif"
const SANS = "'Segoe UI', Arial, sans-serif"

const DEFS = `
    <radialGradient id="bg" cx="0.62" cy="0.3" r="0.95">
      <stop offset="0" stop-color="#5a3f29"/><stop offset="0.45" stop-color="#2c1e15"/><stop offset="1" stop-color="#110b08"/>
    </radialGradient>
    <radialGradient id="lamp" cx="0.7" cy="0.18" r="0.55">
      <stop offset="0" stop-color="#ffd690" stop-opacity="0.3"/><stop offset="1" stop-color="#ffd690" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e4bf"/><stop offset="1" stop-color="#c8963e"/></linearGradient>
    <linearGradient id="goldH" x1="0" x2="1"><stop offset="0" stop-color="#b9862f"/><stop offset="0.5" stop-color="#f3d79c"/><stop offset="1" stop-color="#a87828"/></linearGradient>
    <linearGradient id="paper" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#fbf4e6"/><stop offset="1" stop-color="#eadbc1"/></linearGradient>
    <linearGradient id="pp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6b2a26"/><stop offset="1" stop-color="#3e1714"/></linearGradient>
    <linearGradient id="leather" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a36"/><stop offset="1" stop-color="#4a2e1c"/></linearGradient>
    <linearGradient id="wood" x1="0" x2="1"><stop offset="0" stop-color="#4a2e1c"/><stop offset="0.5" stop-color="#8a5a36"/><stop offset="1" stop-color="#3a2416"/></linearGradient>
    <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="22"/><feOffset dx="18" dy="30" result="b"/>
      <feComponentTransfer><feFuncA type="linear" slope="0.6"/></feComponentTransfer>
      <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.8 1.2" result="m"/>
      <feComposite in="SourceGraphic" in2="m" operator="in"/></filter>
    <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="#e6c285" fill-opacity="0.06"/></pattern>`

const page = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>${DEFS}</defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/><rect width="${W}" height="${H}" fill="url(#dots)"/><rect width="${W}" height="${H}" fill="url(#lamp)"/>
  ${body}
</svg>`

/** a round rubber-stamp impression */
const roundStamp = (x, y, rot, col, top, bottom, mid = '✈') => `<g transform="translate(${x} ${y}) rotate(${rot})" opacity="0.92" filter="url(#ink)">
    <circle r="70" fill="none" stroke="${col}" stroke-width="5"/><circle r="56" fill="none" stroke="${col}" stroke-width="2"/>
    <text y="-20" font-family="${SANS}" font-size="17" font-weight="800" fill="${col}" text-anchor="middle" letter-spacing="3">${top}</text>
    <text y="14" font-family="${SANS}" font-size="30" fill="${col}" text-anchor="middle">${mid}</text>
    <text y="40" font-family="${SANS}" font-size="17" font-weight="800" fill="${col}" text-anchor="middle" letter-spacing="3">${bottom}</text></g>`
const rectStamp = (x, y, rot, col, l1, l2) => `<g transform="translate(${x} ${y}) rotate(${rot})" opacity="0.92" filter="url(#ink)">
    <rect x="-90" y="-46" width="180" height="92" rx="8" fill="none" stroke="${col}" stroke-width="5"/>
    <text y="-6" font-family="${SANS}" font-size="24" font-weight="800" fill="${col}" text-anchor="middle" letter-spacing="4">${l1}</text>
    <text y="26" font-family="${SANS}" font-size="17" font-weight="700" fill="${col}" text-anchor="middle" letter-spacing="2">${l2}</text></g>`

const scenes = {}

scenes.visa = () =>
  page(`
  <!-- boarding pass (back) -->
  <g transform="translate(940 170) rotate(10)" filter="url(#shadow)">
    <rect width="520" height="210" rx="16" fill="url(#paper)"/>
    <rect width="140" height="210" rx="16" fill="#2c1e15"/><rect x="124" width="16" height="210" fill="#2c1e15"/>
    <path d="M140 14v182" stroke="#b9a07a" stroke-dasharray="8 8" stroke-width="2"/>
    <text x="70" y="96" font-family="${SANS}" font-size="44" fill="#f3d79c" text-anchor="middle">✈</text>
    <text x="70" y="140" font-family="${SANS}" font-size="15" font-weight="700" fill="#f3d79c" text-anchor="middle" letter-spacing="3">BOARDING</text>
    <text x="180" y="70" font-family="${SANS}" font-size="16" font-weight="700" fill="#9a7a55" letter-spacing="3">FROM</text>
    <text x="180" y="116" font-family="${SERIF}" font-size="48" font-weight="700" fill="#2c1e15">HYD</text>
    <text x="330" y="112" font-family="${SANS}" font-size="30" fill="#c8963e">→</text>
    <text x="390" y="70" font-family="${SANS}" font-size="16" font-weight="700" fill="#9a7a55" letter-spacing="3">TO</text>
    <text x="390" y="116" font-family="${SERIF}" font-size="48" font-weight="700" fill="#2c1e15">DXB</text>
    ${Array.from({ length: 30 }, (_, i) => `<rect x="${180 + i * 10}" y="150" width="${i % 3 ? 4 : 7}" height="36" fill="#2c1e15"/>`).join('')}
  </g>

  <!-- open passport -->
  <g transform="translate(250 330) rotate(-6)" filter="url(#shadow)">
    <rect x="-16" y="-14" width="1032" height="648" rx="26" fill="url(#pp)"/>
    <rect width="500" height="620" rx="12" fill="url(#paper)"/>
    <rect x="500" width="500" height="620" rx="12" fill="url(#paper)"/>
    <rect x="490" y="0" width="20" height="620" fill="#d8c6a4" opacity="0.7"/>
    <!-- guilloche lines -->
    ${Array.from({ length: 14 }, (_, i) => `<path d="M20 ${60 + i * 40}q120 -18 230 0t230 0" stroke="#e0cfae" stroke-width="2" fill="none"/><path d="M520 ${60 + i * 40}q120 -18 230 0t230 0" stroke="#e0cfae" stroke-width="2" fill="none"/>`).join('')}
    <!-- visa sticker on the left page -->
    <g transform="translate(40 60)">
      <rect width="420" height="290" rx="10" fill="#f6ead2" stroke="#c8963e" stroke-width="3"/>
      <rect width="420" height="56" rx="10" fill="url(#goldH)"/><rect y="46" width="420" height="10" fill="url(#goldH)"/>
      <text x="24" y="40" font-family="${SERIF}" font-size="32" font-weight="700" fill="#2c1e15" letter-spacing="5">VISA</text>
      <text x="396" y="38" font-family="${SANS}" font-size="14" font-weight="700" fill="#2c1e15" text-anchor="end" letter-spacing="2">MULTIPLE ENTRY</text>
      <rect x="24" y="80" width="110" height="140" rx="6" fill="#e2d2b4" stroke="#b9a07a" stroke-width="2"/>
      <circle cx="79" cy="130" r="24" fill="#c8b38f"/><path d="M38 212c8-32 26-44 41-44s33 12 41 44z" fill="#c8b38f"/>
      ${[0, 1, 2, 3].map((i) => `<text x="156" y="${100 + i * 40}" font-family="${SANS}" font-size="13" font-weight="700" fill="#9a7a55" letter-spacing="2">${['NAME', 'PASSPORT NO.', 'VALID FROM', 'VALID UNTIL'][i]}</text><rect x="156" y="${110 + i * 40}" width="${[220, 170, 140, 140][i]}" height="10" rx="5" fill="#d6c3a0"/>`).join('')}
      <circle cx="360" cy="240" r="30" fill="url(#gold)" opacity="0.9"/><circle cx="360" cy="240" r="20" fill="none" stroke="#fff6dc" stroke-width="2" opacity="0.8"/>
      <text x="24" y="262" font-family="'Courier New', monospace" font-size="15" fill="#7a6a55" letter-spacing="1">VIS&lt;&lt;TRAVELLER&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</text>
    </g>
    ${rectStamp(250, 470, -8, '#7a2c24', 'ENTRY', 'ARRIVED ✓')}
    <!-- entry / exit stamps on the right page -->
    ${roundStamp(640, 150, -14, '#7a2c24', 'ARRIVAL', 'IMMIGRATION')}
    ${rectStamp(850, 170, 9, '#8a6a2a', 'ADMITTED', 'DURATION 30 DAYS')}
    ${roundStamp(860, 380, 18, '#3a5a4a', 'DEPARTED', 'THANK YOU')}
    ${rectStamp(640, 420, -4, '#5a3a7a', 'VISA', 'ON ARRIVAL')}
    ${roundStamp(700, 560, 8, '#8a2f26', 'ENTRY', 'WELCOME', '★')}
  </g>`)

scenes.insurance = () =>
  page(`
  <!-- policy document (back) -->
  <g transform="translate(260 200) rotate(-8)" filter="url(#shadow)">
    <rect width="560" height="740" rx="10" fill="url(#paper)"/>
    <rect width="560" height="100" rx="10" fill="#2c1e15"/><rect y="88" width="560" height="12" fill="#2c1e15"/>
    <text x="40" y="48" font-family="${SANS}" font-size="16" font-weight="700" fill="#c8963e" letter-spacing="5">POLICY DOCUMENT</text>
    <text x="40" y="82" font-family="${SERIF}" font-size="32" font-weight="700" fill="#f3d79c">Travel Insurance</text>
    ${[['Medical emergencies', 1], ['Trip cancellation', 1], ['Lost baggage', 1], ['Flight delay', 1], ['Personal accident', 1]].map(([t], i) => `<circle cx="58" cy="${158 + i * 58}" r="15" fill="url(#gold)"/><path d="M50 ${158 + i * 58}l6 6 11-12" stroke="#2c1e15" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text x="88" y="${165 + i * 58}" font-family="${SANS}" font-size="22" font-weight="600" fill="#3a2a1e">${t}</text>`).join('')}
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="40" y="${470 + i * 40}" width="${[470, 420, 450, 300, 380][i]}" height="12" rx="6" fill="#dccaa8"/>`).join('')}
    <path d="M330 690q30 -40 60 -6t60 -8t50 4" stroke="#2c1e15" stroke-width="3" fill="none"/>
  </g>

  <!-- vintage suitcase -->
  <g transform="translate(330 700) rotate(-3)" filter="url(#shadow)">
    <path d="M200 0V-50a26 26 0 0 1 26 -26h148a26 26 0 0 1 26 26V0" fill="none" stroke="#3a2416" stroke-width="22"/>
    <rect width="600" height="380" rx="34" fill="url(#leather)"/>
    <rect x="0" y="60" width="600" height="10" fill="#3a2416" opacity="0.6"/>
    <rect x="110" y="0" width="44" height="380" fill="#3a2416" opacity="0.75"/><rect x="446" y="0" width="44" height="380" fill="#3a2416" opacity="0.75"/>
    <rect x="104" y="40" width="56" height="44" rx="6" fill="url(#goldH)"/><rect x="440" y="40" width="56" height="44" rx="6" fill="url(#goldH)"/>
    <rect x="270" y="30" width="60" height="40" rx="6" fill="url(#goldH)"/>
    ${[[18, 18], [582, 18], [18, 362], [582, 362]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="url(#gold)"/>`).join('')}
    <!-- luggage tag -->
    <path d="M520 120q40 30 30 80" stroke="#c8963e" stroke-width="4" fill="none"/>
    <g transform="translate(560 200) rotate(14)"><rect x="-50" y="0" width="100" height="140" rx="12" fill="url(#paper)"/><circle cy="20" r="9" fill="#4a2e1c"/><text y="80" font-family="${SANS}" font-size="34" fill="#c8963e" text-anchor="middle">✈</text></g>
  </g>

  <!-- the shield (front) -->
  <g transform="translate(1150 470)" filter="url(#shadow)">
    <path d="M0 -330L250 -240V-30C250 140 130 250 0 320C-130 250 -250 140 -250 -30V-240Z" fill="url(#goldH)"/>
    <path d="M0 -296L218 -218V-34C218 120 112 218 0 282C-112 218 -218 120 -218 -34V-218Z" fill="#1f1510"/>
    <path d="M0 -296L218 -218V-34C218 120 112 218 0 282Z" fill="#ffffff" opacity="0.04"/>
    <path d="M-92 -10L-24 60L108 -84" stroke="url(#gold)" stroke-width="40" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <text y="190" font-family="${SANS}" font-size="20" font-weight="800" fill="#e6c285" text-anchor="middle" letter-spacing="6">PROTECTED</text>
  </g>

  <!-- small badges: medical + plane -->
  <g transform="translate(1420 230)" filter="url(#shadow)"><circle r="64" fill="#1f1510"/><circle r="64" fill="none" stroke="url(#gold)" stroke-width="4"/><path d="M-12 -36h24v24h24v24h-24v24h-24v-24h-24v-24h24z" fill="url(#gold)"/></g>
  <g transform="translate(860 210)" filter="url(#shadow)"><circle r="54" fill="#1f1510"/><circle r="54" fill="none" stroke="url(#gold)" stroke-width="4"/><text y="17" font-family="${SANS}" font-size="50" fill="#e6c285" text-anchor="middle">✈</text></g>`)

scenes.attestation = () =>
  page(`
  <!-- certificate -->
  <g transform="translate(200 230) rotate(-5)" filter="url(#shadow)">
    <rect width="980" height="700" rx="8" fill="url(#paper)"/>
    <rect x="26" y="26" width="928" height="648" fill="none" stroke="#c8963e" stroke-width="5"/>
    <rect x="42" y="42" width="896" height="616" fill="none" stroke="#c8963e" stroke-width="1.5"/>
    ${[[42, 42], [938, 42], [42, 658], [938, 658]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" fill="url(#gold)"/>`).join('')}
    <text x="490" y="150" font-family="${SERIF}" font-size="64" font-weight="700" fill="#2c1e15" text-anchor="middle" letter-spacing="10">CERTIFICATE</text>
    <text x="490" y="196" font-family="${SANS}" font-size="20" font-weight="700" fill="#9a7a55" text-anchor="middle" letter-spacing="8">OF DEGREE</text>
    <path d="M330 222H650" stroke="#c8963e" stroke-width="2"/>
    <text x="490" y="276" font-family="${SERIF}" font-size="24" font-style="italic" fill="#6a5440" text-anchor="middle">This is to certify that</text>
    <path d="M280 336H700" stroke="#9a7a55" stroke-width="2"/>
    <text x="490" y="326" font-family="${SERIF}" font-size="42" font-style="italic" fill="#3a2a1e" text-anchor="middle">A. Traveller</text>
    ${[0, 1, 2].map((i) => `<rect x="${200 + i * 20}" y="${380 + i * 34}" width="${580 - i * 40}" height="12" rx="6" fill="#dccaa8"/>`).join('')}
    <path d="M140 590q30 -40 60 -6t60 -8t50 4" stroke="#2c1e15" stroke-width="3" fill="none"/><path d="M120 610H340" stroke="#9a7a55" stroke-width="2"/>
    <text x="230" y="640" font-family="${SANS}" font-size="15" font-weight="700" fill="#9a7a55" text-anchor="middle" letter-spacing="3">REGISTRAR</text>
    <!-- ribbon seal -->
    <g transform="translate(800 560)">
      <path d="M-40 30L-70 160L-30 135L-10 175L10 40Z" fill="#7a2c24"/><path d="M40 30L70 160L30 135L10 175L-10 40Z" fill="#8a3a2a"/>
      ${Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return `<circle cx="${(Math.cos(a) * 66).toFixed(1)}" cy="${(Math.sin(a) * 66).toFixed(1)}" r="14" fill="url(#goldH)"/>` }).join('')}
      <circle r="66" fill="url(#goldH)"/><circle r="50" fill="none" stroke="#7a5a20" stroke-width="2"/>
      <text y="12" font-family="${SERIF}" font-size="36" fill="#5a3e14" text-anchor="middle">★</text>
    </g>
    <!-- fresh "attested" impression -->
    ${roundStamp(600, 520, -18, '#2c4a7a', 'ATTESTED', 'VERIFIED', '✓')}
  </g>

  <!-- rubber stamp + ink pad -->
  <g transform="translate(1250 760)" filter="url(#shadow)">
    <rect x="-130" y="120" width="260" height="70" rx="12" fill="#2a1d15"/><rect x="-112" y="128" width="224" height="40" rx="8" fill="#2c3a5a"/>
  </g>
  <g transform="translate(1290 620) rotate(8)" filter="url(#shadow)">
    <rect x="-100" y="150" width="200" height="34" rx="6" fill="#1a110c"/>
    <rect x="-86" y="110" width="172" height="44" rx="10" fill="url(#wood)"/>
    <path d="M-26 110V20h52v90z" fill="url(#wood)"/>
    <ellipse cy="0" rx="78" ry="70" fill="url(#wood)"/>
    <ellipse cx="-22" cy="-22" rx="26" ry="18" fill="#ffffff" opacity="0.12"/>
    <rect x="-90" y="120" width="180" height="8" fill="url(#goldH)"/>
  </g>

  <!-- wax seal on the desk -->
  <g transform="translate(1340 300)" filter="url(#shadow)">
    <path d="M0 -78c22 6 36 -8 54 8s4 34 22 52s-4 34 -2 56s-30 22 -44 40s-38 0 -60 4s-28 -24 -46 -36s4 -36 -6 -58s18 -30 30 -48s30 -12 52 -18z" fill="#7a2c24"/>
    <circle r="52" fill="#8a3a2a"/><circle r="40" fill="none" stroke="#5a1f18" stroke-width="3"/>
    <text y="16" font-family="${SERIF}" font-size="44" font-weight="700" fill="#5a1f18" text-anchor="middle">✓</text>
  </g>`)

/** a glass of Irani chai on a saucer, with steam */
const chai = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="66" rx="92" ry="24" fill="#e9dcc4"/><ellipse cx="0" cy="62" rx="70" ry="16" fill="#d6c6a8"/>
    <path d="M-48 -60L-38 58Q0 72 38 58L48 -60Z" fill="#c98a4c" opacity="0.92"/>
    <path d="M-48 -60L-46 -40Q0 -30 46 -40L48 -60Z" fill="#f0d8b0" opacity="0.9"/>
    <ellipse cx="0" cy="-60" rx="48" ry="12" fill="#e8c89a"/><ellipse cx="0" cy="-60" rx="48" ry="12" fill="none" stroke="#fff6e4" stroke-opacity="0.7" stroke-width="3"/>
    <path d="M-34 -40L-28 50" stroke="#ffffff" stroke-opacity="0.35" stroke-width="6" stroke-linecap="round"/>
    <path d="M-14 -90q-16 -26 0 -50t0 -50M14 -96q-16 -26 0 -50t0 -46" stroke="#fff4dc" stroke-opacity="0.28" stroke-width="7" fill="none" stroke-linecap="round"/></g>`

/** a travel brochure */
const brochure = (x, y, rot, bg, ink, title, sub, icon) => `<g transform="translate(${x} ${y}) rotate(${rot})" filter="url(#shadow)">
    <rect width="250" height="350" rx="10" fill="${bg}"/>
    <rect x="16" y="16" width="218" height="318" rx="6" fill="none" stroke="${ink}" stroke-opacity="0.45" stroke-width="2"/>
    <g transform="translate(125 112)" fill="${ink}" stroke="${ink}">${icon}</g>
    <text x="125" y="226" font-family="${SERIF}" font-size="36" font-weight="700" fill="${ink}" text-anchor="middle">${title}</text>
    <text x="125" y="262" font-family="${SANS}" font-size="13" font-weight="700" fill="${ink}" fill-opacity="0.75" text-anchor="middle" letter-spacing="2">${sub}</text></g>`

// Contact page, "Visit our office": a welcome on our desk (portrait, for the arch frame).
// The name is relative to OUT (public/images/services), so this lands in public/images/office.
scenes['../office/welcome-desk'] = Object.assign(
  () =>
    page(`
  <!-- brochures fanned out -->
  ${brochure(70, 270, -12, '#2c1e15', '#e9c98a', 'Hajj', '2027 PROGRAMME', '<path d="M-42 -20L0 -40L42 -20V40L0 60L-42 40Z" stroke="none"/><path d="M-42 -20L0 0L42 -20M0 0V60" fill="none" stroke="#2c1e15" stroke-width="3"/><path d="M-42 -4L0 16L42 -4" fill="none" stroke="#2c1e15" stroke-width="7"/>')}
  ${brochure(326, 220, 0, 'url(#paper)', '#3a2a1e', 'Umrah', 'ZIYARATH SPECIAL', '<path d="M18 -52A56 56 0 1 0 18 52A44 44 0 1 1 18 -52Z" stroke="none"/>')}
  ${brochure(590, 250, 12, '#6b2a26', '#f3d79c', 'Holidays', 'WORLDWIDE', '<text y="26" font-family="${SANS}" font-size="76" text-anchor="middle" stroke="none">✈</text>')}

  <!-- small desk globe -->
  <g transform="translate(720 800)" filter="url(#shadow)">
    <rect x="-70" y="150" width="140" height="24" rx="10" fill="url(#wood)"/><path d="M0 150V110" stroke="url(#goldH)" stroke-width="10"/>
    <circle r="110" fill="#2a4a4a"/>
    <path d="M-60 -60q30 -20 50 0t40 10q20 20 0 40t-40 0q-30 -10 -50 -20zM20 30q30 -10 50 10t-10 40q-30 10 -40 -20zM-90 20q20 0 30 20t-10 40q-20 0 -20 -20z" fill="#c8a868" opacity="0.85"/>
    <circle r="110" fill="url(#lamp)" opacity="0.8"/>
    <path d="M-124 30A128 128 0 0 0 30 -124" stroke="url(#goldH)" stroke-width="10" fill="none" transform="rotate(200)"/>
    <ellipse cx="-36" cy="-44" rx="30" ry="18" fill="#ffffff" opacity="0.15"/>
  </g>

  <!-- chai and Osmania biscuits -->
  ${chai(250, 810, 1.15)}
  ${chai(470, 860, 1)}
  <g transform="translate(330 1040)" filter="url(#shadow)">
    <ellipse rx="190" ry="54" fill="#efe3cc"/><ellipse rx="160" ry="40" fill="#e2d2b4"/>
    ${[[-80, -6], [-20, 6], [40, -4], [96, 6], [-40, -26], [20, -22], [72, -20]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="40" ry="16" fill="#d9a65e"/><ellipse cx="${x}" cy="${y - 2}" rx="34" ry="11" fill="#e8bb76"/>`).join('')}
  </g>

  <!-- name plate -->
  <g transform="translate(450 140)" filter="url(#shadow)">
    <path d="M-260 0H260L240 -70H-240Z" fill="#1f1510"/><rect x="-232" y="-62" width="464" height="54" fill="none" stroke="url(#gold)" stroke-width="2"/>
    <text y="-26" font-family="${SERIF}" font-size="28" font-weight="700" fill="url(#gold)" text-anchor="middle" letter-spacing="4">AL BALAAGH TRAVELS</text>
  </g>`),
  { size: [900, 1200] },
)

const vignette = () => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><radialGradient id="v" cx="0.55" cy="0.45" r="0.8"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#v)"/></svg>`)

for (const [name, build] of Object.entries(scenes)) {
  ;[W, H] = build.size ?? [1600, 1200]
  const img = await sharp(Buffer.from(build())).composite([{ input: vignette() }]).png().toBuffer()
  await mkdir(dirname(join(OUT, name)), { recursive: true })
  await sharp(img).webp({ quality: 84 }).toFile(join(OUT, `${name}.webp`))
  await sharp(img).resize(640).webp({ quality: 80 }).toFile(join(OUT, `${name}-640.webp`))
  console.log('wrote', name)
}
