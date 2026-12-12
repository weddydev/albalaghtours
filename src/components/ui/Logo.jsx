/**
 * The agency's gold emblem (plane, contrails, "Al-Balaagh Travels" and البلاغ) — the client's own
 * artwork (logo/logo 1.png, red fringe cleaned, trimmed), served as WebP at 256 and 512 px.
 * Used on its own in the preloader and page transition; with the wordmark in <Logo />.
 */
export function LogoBadge({ className = 'h-16 w-16', sizes = '128px', priority = false, decorative = false }) {
  return (
    <img
      src="/images/brand/al-balaagh-logo-256.webp"
      srcSet="/images/brand/al-balaagh-logo-256.webp 256w, /images/brand/al-balaagh-logo-512.webp 512w"
      sizes={sizes}
      alt={decorative ? '' : 'Al Balaagh Travels'}
      width="256"
      height="256"
      decoding="async"
      fetchPriority={priority ? 'high' : undefined}
      className={`drop-shadow-[0_2px_12px_rgb(200_150_62/0.3)] ${className}`}
    />
  )
}

/**
 * Emblem with the "Al Balaagh / TRAVELS" wordmark right beside it.
 * `fit`: the navbar size (smaller on phones, so there is room for the accreditation badges); the
 *   emblem overhangs the bar a little (negative margin) so the bar itself does not grow;
 * `compact`: the smaller size used once the navbar has scrolled, and in the mobile menu.
 */
export default function Logo({ className = '', compact = false, fit = false }) {
  const badge = fit
    ? compact
      ? 'h-11 w-11 sm:h-14 sm:w-14'
      : 'h-12 w-12 -my-1 sm:h-[84px] sm:w-[84px] sm:-my-4'
    : compact
      ? 'h-14 w-14'
      : 'h-24 w-24'
  const name = fit
    ? compact
      ? 'text-[1.1rem] sm:text-[1.4rem]'
      : 'text-[1.15rem] sm:text-[1.7rem]'
    : compact
      ? 'text-[1.4rem]'
      : 'text-[1.9rem]'
  const tag = fit ? 'text-[0.48rem] tracking-[0.3em] sm:text-[0.6rem] sm:tracking-[0.38em]' : 'text-[0.62rem] tracking-[0.38em]'
  return (
    <span className={`inline-flex shrink-0 items-center gap-2 sm:gap-3 ${className}`}>
      {/* the wordmark carries the name, so the emblem itself is decorative here */}
      <LogoBadge decorative priority={fit} sizes={fit || compact ? '84px' : '96px'} className={`shrink-0 transition-[width,height,margin] duration-500 ${badge}`} />
      <span className="flex flex-col whitespace-nowrap leading-none">
        <span className={`text-grad-gold pr-[0.04em] font-display font-semibold tracking-wide transition-[font-size] duration-500 ${name}`}>Al Balaagh</span>
        <span className={`mt-1 font-medium text-gold-200 ${tag}`}>TRAVELS</span>
      </span>
    </span>
  )
}
