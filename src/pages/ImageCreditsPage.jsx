import { imageCredits } from '../data/imageCredits'
import { metaFor } from '../data/seo'
import { useSeo } from '../hooks/useDocumentMeta'

const day = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

function Out({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-gold-200 underline underline-offset-4 transition hover:text-cream-50">
      {children}
    </a>
  )
}

/** Licence record for every free-licence photo on the site (data: src/data/imageCredits.js). */
export default function ImageCreditsPage() {
  useSeo(metaFor('/image-credits'))

  return (
    <section className="mx-auto max-w-[1100px] px-5 pb-24 pt-36 sm:px-8 lg:px-10 lg:pt-44">
      <p className="eyebrow">Licence record</p>
      <h1 className="mt-5 font-display text-[clamp(2.4rem,5vw,4rem)] font-semibold leading-none text-cream-50">
        Image credits <span className="text-grad-gold">&amp; licences</span>
      </h1>
      <div className="mt-6 max-w-3xl space-y-4 leading-relaxed text-mist-300">
        <p>
          The photos listed here were released by their authors into the public domain or under <Out href="https://creativecommons.org/publicdomain/zero/1.0/">CC0 1.0</Out>. They
          are free for commercial use, with no fee and no credit required. We credit the authors anyway, with thanks.
        </p>
        <p>
          Under CC0 the release is permanent: the author gives up their rights irrevocably, so a later change of licence does not affect copies already released (
          <Out href="/image-licences/CC0-1.0-legal-text.txt">read the full legal text</Out>). For each photo we keep the date we checked it, a link to the exact version of the
          source page, and our own saved copy of that page.
        </p>
      </div>

      <ul className="mt-12 space-y-5">
        {imageCredits.map((c) => (
          <li key={c.file} className="glass grid gap-5 rounded-[24px] p-4 sm:grid-cols-[200px_1fr] sm:p-5">
            <img src={c.file.replace(/\.webp$/, '-640.webp')} alt={c.shows} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-[16px] object-cover" />
            <div className="min-w-0">
              <h2 className="font-display text-2xl font-semibold text-cream-50">{c.shows}</h2>
              <dl className="mt-3 grid gap-x-4 gap-y-1.5 text-sm text-mist-300 sm:grid-cols-[8.5rem_1fr] [&_dd]:min-w-0 [&_dd]:break-words [&_dt]:text-mist-500">
                <dt>Author</dt>
                <dd>{c.author}</dd>
                <dt>Licence</dt>
                <dd>
                  <Out href={c.licenseUrl}>{c.license}</Out>
                </dd>
                <dt>Source</dt>
                <dd>
                  <Out href={c.source}>{c.title}</Out>, Wikimedia Commons
                </dd>
                {c.via && (
                  <>
                    <dt>First published</dt>
                    <dd>{c.via}</dd>
                  </>
                )}
                <dt>Licence checked</dt>
                <dd>{day(c.checked)}</dd>
                <dt>Proof</dt>
                <dd>
                  <Out href={c.permalink}>Exact page version</Out> · <Out href={c.record}>Our saved record</Out>
                </dd>
                <dt>File fingerprint</dt>
                <dd className="font-mono text-xs leading-5">SHA-1 {c.sha1}</dd>
              </dl>
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-10 text-sm text-mist-500">All other photos and artwork on this website are our own or were supplied to us, and are not covered by this list.</p>
    </section>
  )
}
