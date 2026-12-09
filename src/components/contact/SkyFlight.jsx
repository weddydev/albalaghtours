import { useEffect, useRef } from 'react'
import { gsap, loopsOnlyWhenVisible, useGSAP } from '../../lib/gsap'

/* puffy cloud, 100 × 50 units, flat base */
const CLOUD = 'M10 50a16 16 0 0 1 4-27a20 20 0 0 1 36-12a18 18 0 0 1 32 6a18 18 0 0 1 8 33z'

// [x, y, scale] — each layer is one tile, drawn twice side by side so the drift loops seamlessly
const BACK = [[10, 250, 1.2], [150, 205, 0.8], [290, 270, 1.4], [400, 215, 0.9]]
const MID = [[-20, 330, 1.8], [170, 300, 1.4], [330, 340, 2]]
const FRONT = [[-60, 372, 2.6], [130, 400, 2.0], [300, 368, 2.7], [470, 395, 2.1]]

const STARS = [
  [150, 95, 1.4], [205, 70, 1], [262, 88, 1.6], [318, 66, 1.1], [360, 108, 1.3], [118, 140, 1], [392, 150, 1.2],
  [235, 128, 0.9], [290, 140, 1], [175, 160, 1.1], [340, 175, 0.9], [96, 196, 0.8], [410, 196, 0.9],
]

// the big plane's flight: climbs out of the clouds, loops the loop, exits past the ring
const ROUTE = 'M-40 430C60 420 150 360 230 300C310 240 380 170 340 130C300 90 230 140 260 190C290 240 400 200 540 70'

/** Top-view airliner pointing right, centred on 0,0. */
function Plane({ lights = false }) {
  return (
    <g>
      <path d="M8 -4L-6 -36L-14 -36L-7 -4Z M8 4L-6 36L-14 36L-7 4Z" fill="#e6d6ba" stroke="#a87b30" strokeWidth="0.8" />
      <path d="M-24 -3.5L-31 -15L-36 -15L-32 -3Z M-24 3.5L-31 15L-36 15L-32 3Z" fill="#e6d6ba" stroke="#a87b30" strokeWidth="0.8" />
      <rect x="-3" y="-22" width="9" height="4" rx="2" fill="#c8963e" />
      <rect x="-3" y="18" width="9" height="4" rx="2" fill="#c8963e" />
      <path d="M38 0C38 -3 33 -4.8 27 -4.8L-28 -4C-33 -3.6 -35 -2 -35 0C-35 2 -33 3.6 -28 4L27 4.8C33 4.8 38 3 38 0Z" fill="#f8f1e4" stroke="#a87b30" strokeWidth="0.8" />
      <path d="M-28 0H24" stroke="#c8963e" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M31 -2.6C34 -2 35.5 -1 35.8 0C35.5 1 34 2 31 2.6Z" fill="#33241a" />
      {lights && (
        <>
          <circle className="sf-blink" cx="-11" cy="-36" r="2" fill="#ff5a4e" />
          <circle className="sf-blink" cx="-11" cy="36" r="2" fill="#4ee08a" />
          <circle className="sf-strobe" cx="-35" cy="0" r="2.4" fill="#fff" />
        </>
      )}
    </g>
  )
}

function Clouds({ items, tile, fill }) {
  return [0, tile].map((off) =>
    items.map(([x, y, s]) => <path key={`${off}-${x}`} d={CLOUD} transform={`translate(${x + off} ${y}) scale(${s})`} fill={fill} />),
  )
}

/**
 * Contact hero art: a sunset sky in a gold ring — drifting cloud layers, twinkling stars, a far-off
 * jet crossing, and an airliner that climbs out of the clouds, loops the loop drawing a gold
 * contrail and flies out past the ring. Loops pause off-screen; stays still for reduced motion.
 */
export default function SkyFlight({ className = '' }) {
  const root = useRef(null)

  const { context: gsapCtx } = useGSAP(
    () => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        const q = gsap.utils.selector(root)

        gsap.to(q('.sf-drift-back'), { x: -500, duration: 70, ease: 'none', repeat: -1 })
        gsap.to(q('.sf-drift-mid'), { x: -500, duration: 42, ease: 'none', repeat: -1 })
        gsap.to(q('.sf-drift-front'), { x: -600, duration: 26, ease: 'none', repeat: -1 })
        gsap.to(q('.sf-rays'), { rotation: 360, svgOrigin: '250 380', duration: 90, ease: 'none', repeat: -1 })
        gsap.to(q('.sf-ring-a'), { rotation: 360, svgOrigin: '250 250', duration: 120, ease: 'none', repeat: -1 })
        gsap.to(q('.sf-ring-b'), { rotation: -360, svgOrigin: '250 250', duration: 60, ease: 'none', repeat: -1 })
        gsap.to(q('.sf-sun'), { scale: 1.12, svgOrigin: '250 380', duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 })
        gsap.to(q('.sf-star'), { opacity: 0.15, duration: () => gsap.utils.random(0.8, 2), ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: 0.25, from: 'random' } })
        gsap.to(q('.sf-blink'), { opacity: 0.1, duration: 0.5, ease: 'steps(1)', yoyo: true, repeat: -1 })
        gsap.fromTo(q('.sf-strobe'), { opacity: 0 }, { opacity: 1, duration: 0.08, yoyo: true, repeat: -1, repeatDelay: 0.9 })
        gsap.fromTo(q('.sf-jet'), { x: -80 }, { x: 580, duration: 18, ease: 'none', repeat: -1 })

        // the big plane and its contrail move together: both run on path length with the same ease
        const route = q('.sf-route')[0]
        const flight = { duration: 7, ease: 'power1.inOut' }
        // contrail: its head follows the plane, its tail catches up after the exit
        const trail = { head: 0, tail: 0 }
        const drawTrail = () => gsap.set(q('.sf-trail'), { drawSVG: `${trail.tail}% ${trail.head}%` })
        gsap
          .timeline({ repeat: -1, repeatDelay: 0.6 })
          .to(q('.sf-plane'), { motionPath: { path: route, align: route, alignOrigin: [0.5, 0.5], autoRotate: true }, ...flight }, 0)
          .fromTo(q('.sf-plane-body'), { scale: 0.5 }, { scale: 1.3, ...flight }, 0)
          .fromTo(q('.sf-plane'), { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0)
          .to(q('.sf-plane'), { opacity: 0, duration: 0.5 }, 6.5)
          .fromTo(trail, { head: 0, tail: 0 }, { head: 100, ...flight, onUpdate: drawTrail }, 0)
          .to(trail, { tail: 100, duration: 2.6, ease: 'power2.in', onUpdate: drawTrail }, 5)
      })
    },
    { scope: root },
  )
  // ambient loops rest while this block is off-screen
  useEffect(() => loopsOnlyWhenVisible(gsapCtx, root.current), [gsapCtx])

  return (
    <div ref={root} className={`relative ${className}`} aria-hidden="true">
      <svg viewBox="0 0 500 500" className="block h-auto w-full overflow-visible">
        <defs>
          <clipPath id="sf-clip">
            <circle cx="250" cy="250" r="200" />
          </clipPath>
          <linearGradient id="sf-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#120c09" />
            <stop offset="0.38" stopColor="#33241a" />
            <stop offset="0.66" stopColor="#7e5c24" />
            <stop offset="0.88" stopColor="#d9a84e" />
            <stop offset="1" stopColor="#f3e2bf" />
          </linearGradient>
          <radialGradient id="sf-sun-glow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fff6df" stopOpacity="0.95" />
            <stop offset="0.25" stopColor="#f3e2bf" stopOpacity="0.7" />
            <stop offset="1" stopColor="#d9a84e" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sf-cloud-back" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f3e2bf" stopOpacity="0.32" />
            <stop offset="1" stopColor="#f3e2bf" stopOpacity="0.04" />
          </linearGradient>
          <linearGradient id="sf-cloud-mid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbeed2" stopOpacity="0.75" />
            <stop offset="1" stopColor="#c8963e" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id="sf-cloud-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff8ea" />
            <stop offset="0.55" stopColor="#e6d6ba" />
            <stop offset="1" stopColor="#a87b30" />
          </linearGradient>
          <linearGradient id="sf-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f3e2bf" />
            <stop offset="0.5" stopColor="#c8963e" />
            <stop offset="1" stopColor="#7e5c24" />
          </linearGradient>
          <linearGradient id="sf-jet-trail" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#f3e2bf" stopOpacity="0" />
            <stop offset="1" stopColor="#f3e2bf" stopOpacity="0.7" />
          </linearGradient>
          {/* the front clouds overflow the ring: fade them out at the scene's sides */}
          <linearGradient id="sf-fade-x" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0.04" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.22" stopColor="#fff" />
            <stop offset="0.78" stopColor="#fff" />
            <stop offset="0.96" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="sf-fade-y" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.82" stopColor="#fff" />
            <stop offset="0.95" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="sf-front-mask" maskUnits="userSpaceOnUse" x="-20" y="0" width="540" height="510">
            <rect x="-20" y="0" width="540" height="510" fill="url(#sf-fade-x)" />
          </mask>
          <mask id="sf-front-mask-y" maskUnits="userSpaceOnUse" x="-20" y="0" width="540" height="510">
            <rect x="-20" y="0" width="540" height="510" fill="url(#sf-fade-y)" />
          </mask>
          <filter id="sf-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
          <filter id="sf-shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#120c09" floodOpacity="0.55" />
          </filter>
        </defs>

        {/* halo behind the ring */}
        <circle cx="250" cy="250" r="236" fill="#c8963e" opacity="0.12" filter="url(#sf-glow)" />

        {/* the sky inside the ring */}
        <g clipPath="url(#sf-clip)">
          <rect x="40" y="40" width="420" height="420" fill="url(#sf-sky)" />
          <g className="sf-rays" opacity="0.1" fill="#f3e2bf">
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} d="M250 380L240 80L260 80Z" transform={`rotate(${i * 30} 250 380)`} />
            ))}
          </g>
          {STARS.map(([x, y, r]) => (
            <circle key={`${x}-${y}`} className="sf-star" cx={x} cy={y} r={r} fill="#fff6df" />
          ))}
          <circle className="sf-sun" cx="250" cy="380" r="120" fill="url(#sf-sun-glow)" />
          <circle cx="250" cy="380" r="34" fill="#fff6df" opacity="0.9" />
          <g className="sf-drift-back">
            <Clouds items={BACK} tile={500} fill="url(#sf-cloud-back)" />
          </g>
          {/* a far-off jet, small and slow, with a thin contrail */}
          <g className="sf-jet" transform="translate(0 150)">
            <rect x="-96" y="-0.8" width="88" height="1.6" fill="url(#sf-jet-trail)" />
            <g transform="scale(0.2)" opacity="0.9">
              <Plane />
            </g>
          </g>
          <g className="sf-drift-mid">
            <Clouds items={MID} tile={500} fill="url(#sf-cloud-mid)" />
          </g>
        </g>

        {/* gold ring + two slowly counter-rotating dashed rings */}
        <circle cx="250" cy="250" r="200" fill="none" stroke="url(#sf-ring)" strokeWidth="3" />
        <circle className="sf-ring-a" cx="250" cy="250" r="218" fill="none" stroke="#c8963e" strokeOpacity="0.55" strokeWidth="1.2" strokeDasharray="2 9" />
        <circle className="sf-ring-b" cx="250" cy="250" r="230" fill="none" stroke="#e6c285" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="70 140" strokeLinecap="round" />

        {/* the big plane flies above the ring and the sky, but under the front clouds */}
        <path className="sf-trail" d={ROUTE} fill="none" stroke="#f3e2bf" strokeOpacity="0.2" strokeWidth="8" strokeLinecap="round" filter="url(#sf-glow)" />
        <path className="sf-trail sf-route" d={ROUTE} fill="none" stroke="#e6c285" strokeOpacity="0.85" strokeWidth="2.2" strokeLinecap="round" />
        <g className="sf-plane" transform="translate(334 128) rotate(-55)" filter="url(#sf-shadow)">
          <g className="sf-plane-body">
            <Plane lights />
          </g>
        </g>

        <g mask="url(#sf-front-mask-y)">
          <g mask="url(#sf-front-mask)">
            <g className="sf-drift-front">
              <Clouds items={FRONT} tile={600} fill="url(#sf-cloud-front)" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  )
}
