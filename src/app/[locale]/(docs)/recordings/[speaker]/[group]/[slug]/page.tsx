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
import { canonicalFor } from '@/lib/nav'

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
  return {
    title: found ? recordingHeading(found.g, found.rec) : 'Recording',
    alternates: canonicalFor(
      toLocale(locale),
      `/recordings/${speaker}/${group}/${slug}`,
    ),
  }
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
      <TranscriptPlayer
        src={recordingAudioUrl(rec.audioPath)}
        durationSeconds={rec.durationSeconds}
        paragraphs={paragraphs}
        starts={starts}
      />
    </article>
  )
}
