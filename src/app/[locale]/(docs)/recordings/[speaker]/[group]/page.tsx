import { type Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PageHeading } from '@/components/layout/PageHeading'
import { SetBreadcrumbs } from '@/components/nav/Breadcrumbs'
import { DataList } from '@/components/ui/DataList'
import {
  getGroup,
  getSeries,
  getSpeaker,
  getSpeakers,
  groupsOf,
  recordingHref,
  seriesHref,
  seriesOf,
  seriesSlug,
  speakerHref,
  type Recording,
  type Series,
  type Speaker,
} from '@/content/recordings'
import { toLocale } from '@/lib/locales'
import { pageMetadata } from '@/lib/nav'
import { describe } from '@/lib/seo'

// The segment is a GROUP's id or a SERIES' slug (seriesOf keeps the two
// apart): a series is a page of its own, listing every recording in it.
export function generateStaticParams() {
  return getSpeakers().flatMap((s) => [
    ...groupsOf(s.id).map((g) => ({ speaker: s.id, group: g.id })),
    ...seriesOf(s.id).map((x) => ({ speaker: s.id, group: x.slug })),
  ])
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; speaker: string; group: string }>
}): Promise<Metadata> {
  const { locale, speaker, group } = await params
  const who = getSpeaker(speaker)
  const one = getGroup(speaker, group)
  const series = getSeries(speaker, group)
  // Jason Lotterhand's groups are one Key each, and named for it: "Key 4"
  // is what a student searches for.
  const name = one?.title ?? series?.series
  const title =
    name && (one?.key !== undefined ? `Key ${one.key}, ${name}` : name)
  const recordings = one
    ? one.recordings
    : (series?.groups.flatMap((g) => g.recordings) ?? [])
  return pageMetadata(toLocale(locale), {
    title: title && who ? `${title} — ${who.name}` : 'Recordings',
    description:
      title &&
      who &&
      describe(
        `${who.name}, ${title}${one?.series ? ` (${one.series})` : ''}:`,
        recordings.length === 1
          ? 'one recording'
          : `${recordings.length} recordings`,
        `with full transcripts that follow the audio.`,
        // The talks' names, where they are names and not dates.
        one &&
          one.key === undefined &&
          recordings.length > 1 &&
          `${recordings.map((r) => r.title).join(', ')}.`,
      ),
    path: `/recordings/${speaker}/${group}`,
  })
}

function minutes(sec: number): string {
  return `${Math.round(sec / 60)} min`
}

// A GROUP: its recordings, in the reader's order (src/content/recordings.ts:
// by tape number or numbered title for Ann Davies's series, by date for
// Jason Lotterhand's classes on a Key).
export default async function RecordingGroupPage({
  params,
}: {
  params: Promise<{ locale: string; speaker: string; group: string }>
}) {
  const { speaker, group } = await params
  const who = getSpeaker(speaker)
  if (!who) notFound()
  const series = getSeries(speaker, group)
  if (series) return <SeriesPage who={who} series={series} />
  const g = getGroup(speaker, group)
  if (!g) notFound()

  return (
    <article className="space-y-6">
      <SetBreadcrumbs
        items={[
          { label: 'Recordings', href: '/recordings' },
          { label: who.name, href: speakerHref(speaker) },
          // A Key of the Thursday Night Tarot is reached through it, so
          // going up from a Key leads back to the whole series.
          ...(g.series
            ? [
                {
                  label: g.series,
                  href: seriesHref(speaker, seriesSlug(g.series)),
                },
              ]
            : []),
          { label: g.title },
        ]}
      />
      <PageHeading>{g.title}</PageHeading>
      <Recordings speaker={speaker} group={g.id} items={g.recordings} />
    </article>
  )
}

// A SERIES (2 December 2026): every recording in it on one page, under its
// groups' names -- the Thursday Night Tarot's 72 classes under their
// twenty-two Keys. The groups keep their own pages.
function SeriesPage({ who, series }: { who: Speaker; series: Series }) {
  return (
    <article className="space-y-6">
      <SetBreadcrumbs
        items={[
          { label: 'Recordings', href: '/recordings' },
          { label: who.name, href: speakerHref(who.id) },
          { label: series.series },
        ]}
      />
      <PageHeading>{series.series}</PageHeading>
      {series.groups.map((g) => (
        <section key={g.id} className="space-y-3">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            {g.title}
          </h2>
          <Recordings speaker={who.id} group={g.id} items={g.recordings} />
        </section>
      ))}
    </article>
  )
}

/** A group's recordings, a row each: the group's page and a series' alike. */
function Recordings({
  speaker,
  group,
  items,
}: {
  speaker: string
  group: string
  items: ReadonlyArray<Recording>
}) {
  // Only reserve the tape-number column for groups that actually have
  // catalog numbers (Services). Class series have none, so titles start flush.
  const hasNumbers = items.some((r) => r.catalogNumber)
  return (
    <DataList
      items={items}
      getKey={(r) => r.slug}
      getHref={(r) => recordingHref(speaker, group, r.slug)}
      renderRow={(r) => (
        <>
          <span className="flex min-w-0 items-baseline gap-3">
            {/* Fixed-width so titles align regardless of tape-number length
                  (5C vs 10A). Rendered only for numbered groups (Services);
                  unnumbered class series skip the column entirely. */}
            {hasNumbers && (
              <span className="w-9 shrink-0 font-mono text-xs text-zinc-400 tabular-nums dark:text-zinc-500">
                {r.catalogNumber}
              </span>
            )}
            <span className="truncate text-zinc-900 dark:text-zinc-100">
              {r.title}
            </span>
            {/* What the source says beyond the date: Lotterhand's last
                  class is "Final Talk". */}
            {r.note && (
              <span className="truncate text-sm text-zinc-500 dark:text-zinc-400">
                {r.note}
              </span>
            )}
          </span>
          <span className="shrink-0 text-sm text-zinc-500 dark:text-zinc-400">
            {minutes(r.durationSeconds)}
          </span>
        </>
      )}
    />
  )
}
