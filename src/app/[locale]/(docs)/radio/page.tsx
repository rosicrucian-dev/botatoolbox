import { PageHeading } from '@/components/layout/PageHeading'
import { SetBreadcrumbs } from '@/components/nav/Breadcrumbs'
import { TextLink } from '@/components/ui/TextLink'
import { getSpeaker, groupsOf, speakerHref } from '@/content/recordings'
import { localizedMetadata } from '@/lib/nav'

export const generateMetadata = localizedMetadata('Radio', '/radio')

// BOTA NZ's live stream of the Ann Davies lectures. Reached from the
// Recordings page (a button beside its Search), not from the sidebar:
// the stream and the archive are the same broadcast, and this is the
// one of the two you cannot search. It keeps its sitemap entry and its
// search entry, which name it from the manifest side rather than the
// nav (src/app/sitemap.ts, src/lib/search.ts).
//
// NAMED "ANN DAVIES RADIO" (December 2026), the phrase people search
// for: the title (title.Radio), the heading and the description say it,
// and the paragraph under the player is the page's only text a search engine can
// read (the player is BOTA NZ's, in a frame). The address stays /radio:
// GitHub Pages has no real redirects, and a slug weighs little.
const ANN = 'ann-davies'

export default function Radio() {
  const ann = getSpeaker(ANN)
  const count = groupsOf(ANN).reduce((n, g) => n + g.recordings.length, 0)
  return (
    <article className="space-y-6">
      <SetBreadcrumbs
        items={[
          { label: 'Recordings', href: '/recordings' },
          { label: 'Radio' },
        ]}
      />
      <PageHeading>Ann Davies Radio</PageHeading>
      <div
        className="overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800"
        style={{ backgroundColor: '#25292c' }}
      >
        <iframe
          src="https://botanz.airtime.pro/embed/player?stream=auto&skin=2"
          title="Ann Davies Radio"
          className="block h-[396px] w-full"
          allow="autoplay"
          style={{ backgroundColor: '#25292c' }}
        />
      </div>
      <p className="text-zinc-600 dark:text-zinc-400">
        Ann Davies Radio is BOTA New Zealand&rsquo;s live stream of the recorded
        lectures of Ann Davies{ann?.dates ? ` (${ann.dates})` : ''}, Paul
        Foster Case&rsquo;s successor at the Builders of the Adytum, on the
        Tarot, the Qabalah and the Tree of Life. To find a particular talk or
        read along, all {count} of her recordings are here with full,
        searchable transcripts:{' '}
        <TextLink href={speakerHref(ANN)} className="underline">
          Ann Davies&rsquo;s recordings
        </TextLink>
        .
      </p>
    </article>
  )
}
