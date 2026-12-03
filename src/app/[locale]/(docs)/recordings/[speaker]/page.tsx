import { type Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PageHeading } from '@/components/layout/PageHeading'
import { SetBreadcrumbs } from '@/components/nav/Breadcrumbs'
import { RecordingGroupList } from '@/components/player/RecordingGroupList'
import { getSpeaker, getSpeakers, groupsOf } from '@/content/recordings'
import { toLocale } from '@/lib/locales'
import { pageMetadata } from '@/lib/nav'
import { describe } from '@/lib/seo'

// A SPEAKER: who they were, where the recordings come from, and their
// groups (Ann Davies's series, Jason Lotterhand's Keys). The speaker is a
// segment of the address because the two corpora divide differently and
// are maintained apart; nothing here flattens them into one namespace.
export function generateStaticParams() {
  return getSpeakers().map((s) => ({ speaker: s.id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; speaker: string }>
}): Promise<Metadata> {
  const { locale, speaker } = await params
  const who = getSpeaker(speaker)
  const count = groupsOf(speaker).reduce((n, g) => n + g.recordings.length, 0)
  return pageMetadata(toLocale(locale), {
    title: who ? `${who.name} — Recordings` : 'Recordings',
    description:
      who &&
      describe(
        `${count} recorded talks by ${who.name}, with full transcripts.`,
        who.note,
      ),
    path: `/recordings/${speaker}`,
  })
}

export default async function RecordingSpeaker({
  params,
}: {
  params: Promise<{ locale: string; speaker: string }>
}) {
  const { speaker } = await params
  const who = getSpeaker(speaker)
  if (!who) notFound()
  return (
    <article className="space-y-6">
      <SetBreadcrumbs
        items={[
          { label: 'Recordings', href: '/recordings' },
          { label: who.name },
        ]}
      />
      <PageHeading>{who.name}</PageHeading>
      <div className="space-y-3 text-zinc-600 dark:text-zinc-400">
        {who.dates && <p className="text-sm">{who.dates}</p>}
        <p>{who.note}</p>
        <p>{who.provenance}</p>
      </div>
      <RecordingGroupList speaker={who.id} groups={groupsOf(who.id)} />
    </article>
  )
}
