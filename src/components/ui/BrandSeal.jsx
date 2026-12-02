import { useId } from 'react'

/**
 * The agency's round emblem (from its shop-sign artwork), redrawn as SVG so it stays sharp at
 * any size: a sky-blue disc with a plane climbing out of gold contrails, "AL-BALAAGH TRAVELS"
 * along the top of a cream ring and "البلاغ" across the foot of the disc.
 */
export default function BrandSeal({ className = '', title = 'Al Balaagh Travels logo' }) {
  const id = useId().replace(/:/g, '')
  const arc = `seal-arc-${id}`
  const sky = `seal-sky-${id}`
  const gold = `seal-gold-${id}`
  const disc = `seal-disc-${id}`

  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={title}>
      <defs>
        <radialGradient id={sky} cx="0.4" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#5fb4ea" />
          <stop offset="0.6" stopColor="#2b86c9" />
          <stop offset="1" stopColor="#1b5f99" />
        </radialGradient>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6d682" />
          <stop offset="0.5" stopColor="#e2b35a" />
          <stop offset="1" stopColor="#b9842f" />
        </linearGradient>
        <clipPath id={disc}>
          <circle cx="100" cy="102" r="70" />
        </clipPath>
        {/* text runs clockwise along the upper part of the ring */}
        <path id={arc} d="M 24 104 A 76 76 0 0 1 176 104" />
      </defs>

      {/* cream ring with a gold rim */}
      <circle cx="100" cy="100" r="96" fill="#f7f0e1" />
      <circle cx="100" cy="100" r="96" fill="none" stroke={`url(#${gold})`} strokeWidth="3" />
      <circle cx="100" cy="100" r="90" fill="none" stroke="#c8963e" strokeOpacity="0.35" strokeWidth="0.8" />

      {/* sky disc, its foot cut by a soft cream wave for the Arabic name */}
      <g clipPath={`url(#${disc})`}>
        <rect x="0" y="0" width="200" height="200" fill={`url(#${sky})`} />
        <path d="M 20 136 C 60 124 110 126 180 140 L 180 200 L 20 200 Z" fill="#f7f0e1" />
      </g>
      <circle cx="100" cy="102" r="70" fill="none" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="1.6" />

      {/* contrails sweeping up towards the plane */}
      <g fill="none" strokeLinecap="round">
        <path d="M 40 132 C 58 100 84 84 106 80" stroke={`url(#${gold})`} strokeWidth="4" />
        <path d="M 48 138 C 66 110 90 95 111 89" stroke="#ffffff" strokeOpacity="0.9" strokeWidth="2.6" />
        <path d="M 58 141 C 76 121 98 106 116 98" stroke={`url(#${gold})`} strokeWidth="2" strokeOpacity="0.85" />
      </g>

      {/* plane, nose up and to the right */}
      <g transform="translate(127 74) rotate(-24) scale(0.78)" fill="#1f2a33">
        <path d="M -30 -2.4 L 20 -3.2 Q 31 0 20 3.2 L -30 2.4 Z" />
        <path d="M -2 -2.6 L -16 -24 L -9.5 -24 L 9 -2.6 Z" />
        <path d="M -2 2.6 L -16 24 L -9.5 24 L 9 2.6 Z" />
        <path d="M -24 -2 L -32 -12 L -27.5 -12 L -18 -2 Z" />
        <path d="M -24 2 L -32 12 L -27.5 12 L -18 2 Z" />
      </g>

      <text
        fill="#1b1b1b"
        fontFamily="'Arial Black', 'Helvetica Neue', Arial, sans-serif"
        fontSize="12.5"
        fontStyle="italic"
        fontWeight="900"
        letterSpacing="0.8"
        textAnchor="middle"
      >
        <textPath href={`#${arc}`} startOffset="50%">
          AL-BALAAGH TRAVELS
        </textPath>
      </text>

      <text
        x="100"
        y="166"
        textAnchor="middle"
        fill="#1b1b1b"
        fontFamily="'Amiri', 'Noto Naskh Arabic', 'Traditional Arabic', 'Segoe UI', serif"
        fontSize="30"
        fontWeight="700"
        direction="rtl"
      >
        البلاغ
      </text>
    </svg>
  )
}
