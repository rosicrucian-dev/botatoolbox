// The recordings: the shared repository rosicrucian-dev/recordings, a git
// submodule at content/recordings (its README is the format). Under its
// recordings/, a folder per speaker (speaker.json), and in each a folder per
// group (group.json, every transcript as <slug>.md and its audio starts as
// <slug>.timings.json). That repository is the master, for this site and for
// hermeticorderofaquarius: a transcript is corrected THERE, never here, and
// the submodule's new revision committed.
//
// Until December 2026 this site kept its own copy of Ann Davies's corpus
// (content/recordings/en/ and content/data/recordings*.json); the copy and
// the scripts that wrote it are gone, so there is one text to correct.
//
// Server-only and kept OUT of the src/content/data barrel on purpose, as
// ./markdown.ts is: it reads the folders with node:fs, and the barrel must
// stay safe for client components. Scripts import it by relative path under
// --experimental-strip-types, so it uses no `@` aliases.

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { splitParagraphs } from '../lib/transcriptParagraphs.ts'

export interface Speaker {
  /** The address segment, /recordings/<id>/. */
  id: string
  name: string
  /** Their order in the repository. */
  sort: number
  /** "sort": list their groups by each group's `sort`, as the repository
   *  orders them (Joseph Nolen's: workshops, lectures, then the chants). */
  groupOrder?: 'sort'
  /** Their years, where known. */
  dates?: string
  /** Who they were, in a sentence or two. */
  note: string
  /** What the recordings are and where they come from. */
  provenance: string
  /** The basis for publishing them. */
  rights: string
  /** How the transcripts were made. */
  transcription?: string
}

export interface Recording {
  /** The identity, and the join to the audio and the timings. Unique across
   *  every speaker (the repository's check.mjs asserts it). */
  slug: string
  /** What this one is called; for Jason Lotterhand, the date he gave it. */
  title: string
  durationSeconds: number
  /** <group>/<slug>.mp3, resolved against the CDN by recordingsAudio.ts. */
  audioPath: string
  /** A BOTA tape number ('5C'), where the recording has one. */
  catalogNumber?: string
  /** ISO date, where the source gives one. */
  date?: string
  /** Anything the source said beyond the date ("Final Talk"), shown on
   *  the recording's own page above the transcript, not in the lists. */
  note?: string
  /** The Major Arcana Key this one is about, where its group is not. */
  key?: number
}

export interface RecordingGroup {
  id: string
  title: string
  sort: number
  /** The Major Arcana Key this group is about (Lotterhand's, one per Key). */
  key?: number
  /** The series it belongs to, where several groups make one ("Thursday
   *  Night Tarot", Lotterhand's twenty-two Keys). A label, not a level:
   *  nothing is addressed by it (seriesRuns). */
  series?: string
  /** In the order this site lists them (see `listOrder`). */
  recordings: ReadonlyArray<Recording>
}

// The working directory is the repository root under `next build`, the
// npm scripts and `npm test` alike, as ./markdown.ts assumes.
const CORPUS = join(process.cwd(), 'content', 'recordings', 'recordings')

const read = <T>(file: string): T => JSON.parse(readFileSync(file, 'utf8')) as T

const dirs = (at: string) =>
  readdirSync(at, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)

const natural = (a: string, b: string) =>
  a.localeCompare(b, undefined, { numeric: true })

/**
 * The order a group's recordings are listed in. Where they carry DATES
 * (Jason Lotterhand's classes), the repository's order, which is the order
 * he gave them. Otherwise the order this page has always used: by tape
 * number where there is one (Services: 5C < 10A), else by title, numerically
 * — so "Class 2" precedes "Class 10". The repository lists some of Ann
 * Davies's series as text sorts them (1, 10, 11, 2), which is not an order
 * anyone reads in.
 */
function listOrder(recordings: ReadonlyArray<Recording>): Recording[] {
  if (recordings.some((r) => r.date)) return [...recordings]
  return [...recordings].sort(
    (a, b) =>
      natural(a.catalogNumber ?? '', b.catalogNumber ?? '') ||
      natural(a.title, b.title),
  )
}

/**
 * The order a speaker's groups are listed in: the repository's where the
 * speaker asks for it (`groupOrder: "sort"`) or any group is a Key
 * (Lotterhand's run 0 to 21, and anything placed before them by its
 * `sort`), else alphabetically by title, as Ann Davies's series have always
 * been listed here.
 */
function groupOrder(
  groups: RecordingGroup[],
  speaker: Speaker,
): RecordingGroup[] {
  if (speaker.groupOrder === 'sort' || groups.some((g) => g.key !== undefined))
    return groups.sort((a, b) => a.sort - b.sort)
  return groups.sort((a, b) => natural(a.title, b.title))
}

let cache: {
  speakers: Speaker[]
  groups: Map<string, RecordingGroup[]>
} | null = null

function load() {
  if (cache) return cache
  if (!existsSync(CORPUS)) {
    throw new Error(
      `content/recordings/recordings is missing — the recordings submodule is not checked out (git submodule update --init)`,
    )
  }
  const speakers: Speaker[] = []
  const groups = new Map<string, RecordingGroup[]>()
  for (const id of dirs(CORPUS)) {
    const speaker = read<Speaker>(join(CORPUS, id, 'speaker.json'))
    speakers.push(speaker)
    groups.set(
      id,
      groupOrder(
        dirs(join(CORPUS, id)).map((g) => {
          const group = read<RecordingGroup>(join(CORPUS, id, g, 'group.json'))
          return { ...group, recordings: listOrder(group.recordings) }
        }),
        speaker,
      ),
    )
  }
  speakers.sort((a, b) => a.sort - b.sort)
  cache = { speakers, groups }
  return cache
}

/** Every speaker, in the repository's order. */
export function getSpeakers(): ReadonlyArray<Speaker> {
  return load().speakers
}

export function getSpeaker(id: string): Speaker | undefined {
  return load().speakers.find((s) => s.id === id)
}

/** A speaker's groups, in the order this site lists them. */
export function groupsOf(speaker: string): ReadonlyArray<RecordingGroup> {
  return load().groups.get(speaker) ?? []
}

export function getGroup(
  speaker: string,
  group: string,
): RecordingGroup | undefined {
  return groupsOf(speaker).find((g) => g.id === group)
}

/** Every recording, with where it sits: the pages, sitemap and search
 *  enumerate this. */
export function allRecordings(): ReadonlyArray<{
  speaker: Speaker
  group: RecordingGroup
  recording: Recording
}> {
  return getSpeakers().flatMap((speaker) =>
    groupsOf(speaker.id).flatMap((group) =>
      group.recordings.map((recording) => ({ speaker, group, recording })),
    ),
  )
}

/**
 * A recording's heading: its own title, with its group's before it where the
 * title alone says nothing about what it is (Lotterhand's are dates:
 * "The Fool, 27 August 1987").
 */
export function recordingHeading(
  group: RecordingGroup,
  recording: Recording,
): string {
  return recording.date || group.key !== undefined
    ? `${group.title}, ${recording.title}`
    : recording.title
}

export const speakerHref = (speaker: string) => `/recordings/${speaker}`

/** A run of a speaker's groups: those of one series, or one group of none. */
export interface SeriesRun {
  series?: string
  groups: ReadonlyArray<RecordingGroup>
}

/**
 * A speaker's groups as their series, in the order they are listed:
 * consecutive groups naming the same `series` are one run, and a group of
 * none is a run of its own. So Jason Lotterhand is two rows -- his Holy
 * Order of MANS lecture and the Thursday Night Tarot -- where his
 * twenty-two Keys made him twenty-three. The same rule as the main site's
 * (hermeticorderofaquarius, src/lib/recordings.ts).
 */
export function seriesRuns(
  groups: ReadonlyArray<RecordingGroup>,
): ReadonlyArray<SeriesRun> {
  const runs: { series?: string; groups: RecordingGroup[] }[] = []
  for (const g of groups) {
    const last = runs.at(-1)
    if (g.series && last?.series === g.series) last.groups.push(g)
    else runs.push({ series: g.series, groups: [g] })
  }
  return runs
}

/** A series' address segment ("thursday-night-tarot"). */
export const seriesSlug = (series: string) =>
  series
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** A series: its name, its address segment, and its groups in order. */
export interface Series {
  series: string
  slug: string
  groups: ReadonlyArray<RecordingGroup>
}

/**
 * A speaker's series. A series is a page of its own at
 * /recordings/<speaker>/<series>, every recording in it under its groups'
 * names, in the same segment as the groups' pages: so the two names must
 * never meet, and this stops the build if they do.
 */
export function seriesOf(speaker: string): ReadonlyArray<Series> {
  const groups = groupsOf(speaker)
  const out = seriesRuns(groups).flatMap(({ series, groups: run }) =>
    series ? [{ series, slug: seriesSlug(series), groups: run }] : [],
  )
  for (const { slug } of out)
    if (groups.some((g) => g.id === slug))
      throw new Error(
        `${speaker}: series "${slug}" has the address of a group of the same name`,
      )
  return out
}

export function getSeries(speaker: string, slug: string): Series | undefined {
  return seriesOf(speaker).find((s) => s.slug === slug)
}

/** A series' own page: the same segment as a group's (seriesOf keeps the
 *  two apart). */
export const seriesHref = (speaker: string, slug: string) =>
  `/recordings/${speaker}/${slug}`
export const groupHref = (speaker: string, group: string) =>
  `/recordings/${speaker}/${group}`
export const recordingHref = (speaker: string, group: string, slug: string) =>
  `/recordings/${speaker}/${group}/${slug}`

/**
 * A transcript's paragraphs and the audio start of each.
 *
 * Returned together and checked against each other, because the paragraph
 * INDEX is the join between the text, its click-to-seek, and where a search
 * result lands. The repository's own check asserts this too, so a failure
 * here means the submodule is half-updated, which is worth stopping the
 * build for rather than quietly serving a transcript that seeks to the
 * wrong place.
 */
export function transcriptOf(
  speaker: string,
  group: string,
  slug: string,
): { paragraphs: string[]; starts: number[] } {
  const dir = join(CORPUS, speaker, group)
  const paragraphs = splitParagraphs(
    readFileSync(join(dir, `${slug}.md`), 'utf8'),
  )
  const starts = read<number[]>(join(dir, `${slug}.timings.json`))
  if (paragraphs.length !== starts.length) {
    throw new Error(
      `${speaker}/${group}/${slug}: ${paragraphs.length} paragraphs but ${starts.length} audio starts — run node check.mjs in content/recordings`,
    )
  }
  return { paragraphs, starts }
}
