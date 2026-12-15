import { type Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PageHeading } from '@/components/layout/PageHeading'
import { SetBreadcrumbs } from '@/components/nav/Breadcrumbs'
import { TranscriptPlayer } from '@/components/player/TranscriptPlayer'
import {
  allRecordings,
  getGroup,
  getSpeaker,
  groupHref,
  recordingHeading,
  seriesHref,
  seriesSlug,
  speakerHref,
  transcriptOf,
} from '@/content/recordings'
import { recordingAudioUrl } from '@/lib/audio/recordingsAudio'
import { toLocale } from '@/lib/locales'
import { pageMetadata } from '@/lib/nav'
import { describe } from '@/lib/seo'

type Params = Promise<{
  locale: string
  speaker: string
  group: string
  slug: string
}>

export function generateStaticParams() {
  return allRecordings().map(({ speaker, group, recording }) => ({
    speaker: speaker.id,
    group: group.id,
    slug: recording.slug,
  }))
}

function find(speaker: string, group: string, slug: string) {
  const who = getSpeaker(speaker)
  const g = getGroup(speaker, group)
  const rec = g?.recordings.find((r) => r.slug === slug)
  return who && g && rec ? { who, g, rec } : null
}

export async function generateMetadata({
  params,
}: {
  params: Params
}): Promise<Metadata> {
  const { locale, speaker, group, slug } = await params
  const found = find(speaker, group, slug)
  const path = `/recordings/${speaker}/${group}/${slug}`
  if (!found)
    return pageMetadata(toLocale(locale), { title: 'Recording', path })
  const { who, g, rec } = found
  // A group that is one Key (Jason Lotterhand's) is named for the card
  // alone; the number is what a student searches for.
  const heading = `${g.key !== undefined ? `Key ${g.key}, ` : ''}${recordingHeading(g, rec)}`
  // The date, unless it is already the talk's name (Jason Lotterhand's).
  const given =
    rec.date && !heading.includes(rec.date.slice(0, 4))
      ? `, ${new Date(rec.date).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          timeZone: 'UTC',
        })}`
      : ''
  // The speaker's name in the title and the talk's opening words in the
  // description: what someone looking for a lecture searches with, and
  // what tells them it is the one.
  return pageMetadata(toLocale(locale), {
    title: `${heading} — ${who.name}`,
    description: describe(
      `${who.name}, ${heading}${given}, transcribed in full:`,
      // describe cuts it to length; a first paragraph can be one line.
      // A tape that starts mid-sentence is transcribed with a leading
      // "...", which reads as a fault in a search result.
      ...transcriptOf(speaker, group, slug)
        .paragraphs.slice(0, 3)
        .map((p, i) => (i === 0 ? p.replace(/^[\s.…]+/, '') : p)),
    ),
    path,
  })
}

// One recording: its audio and its transcript, every paragraph
// click-to-seek. Every recording in the shared repository has its timings
// (its check.mjs refuses one without), and transcriptOf throws if they
// disagree with the text, so there is no untimed fallback any more.
export default async function RecordingTranscript({
  params,
}: {
  params: Params
}) {
  const { speaker, group, slug } = await params
  const found = find(speaker, group, slug)
  if (!found) notFound()
  const { who, g, rec } = found
  const { paragraphs, starts } = transcriptOf(speaker, group, slug)

  return (
    <article className="space-y-6">
      <SetBreadcrumbs
        items={[
          { label: 'Recordings', href: '/recordings' },
          { label: who.name, href: speakerHref(speaker) },
          ...(g.series
            ? [
                {
                  label: g.series,
                  href: seriesHref(speaker, seriesSlug(g.series)),
                },
              ]
            : []),
          { label: g.title, href: groupHref(speaker, group) },
          { label: rec.title },
        ]}
      />
      <PageHeading>{recordingHeading(g, rec)}</PageHeading>
      {/* What the source says about this talk ("His first lecture in a
          year and a half…"): ours, not the speaker's, so it stands apart
          from the transcript, whose paragraphs are numbered and timed. */}
      {rec.note && (
        <p className="border-l-2 border-zinc-200 pl-3 text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
          {rec.note}
        </p>
      )}
      <TranscriptPlayer
        src={recordingAudioUrl(rec.audioPath)}
        durationSeconds={rec.durationSeconds}
        paragraphs={paragraphs}
        starts={starts}
      />
    </article>
  )
}
