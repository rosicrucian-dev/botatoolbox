// The recordings, as this site reads them from the shared repository
// (content/recordings, a submodule; src/content/recordings.ts).
//
// What is worth pinning: the paragraph INDEX is the join between a
// transcript, its click-to-seek and where a search result lands, so every
// recording's paragraphs must equal its timings; and every address Ann
// Davies's recordings had before the speaker level must still lead to one
// of hers (scripts/gen-recordings-redirects.ts writes the redirect pages
// from the same groups).

import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'

import {
  allRecordings,
  getSeries,
  getSpeakers,
  groupsOf,
  recordingHeading,
  seriesRuns,
  transcriptOf,
} from '../src/content/recordings.ts'

const present = existsSync('content/recordings/recordings')

test(
  'every speaker is read, each with groups',
  { skip: !present && 'recordings submodule not checked out' },
  () => {
    assert.deepEqual(
      getSpeakers().map((s) => s.id),
      ['ann-davies', 'jason-lotterhand', 'joseph-nolen'],
    )
    for (const s of getSpeakers()) assert.ok(groupsOf(s.id).length > 0, s.id)
  },
)

test(
  "a speaker with groupOrder 'sort' keeps the repository's order",
  { skip: !present && 'recordings submodule not checked out' },
  () => {
    const sorts = groupsOf('joseph-nolen').map((g) => g.sort)
    assert.deepEqual(sorts, [...sorts].sort((a, b) => a - b))
  },
)

test(
  'every transcript agrees with its timings, and slugs are unique',
  { skip: !present && 'recordings submodule not checked out' },
  () => {
    const seen = new Set<string>()
    let n = 0
    for (const { speaker, group, recording } of allRecordings()) {
      const { paragraphs, starts } = transcriptOf(
        speaker.id,
        group.id,
        recording.slug,
      )
      assert.equal(paragraphs.length, starts.length, recording.slug)
      assert.ok(!seen.has(recording.slug), `duplicate slug ${recording.slug}`)
      seen.add(recording.slug)
      n++
    }
    assert.ok(n >= 283, `${n} recordings`)
  },
)

test(
  "Ann Davies's series read in number order, not text order",
  { skip: !present && 'recordings submodule not checked out' },
  () => {
    const attainment = groupsOf('ann-davies').find(
      (g) => g.id === 'attainment-on-the-tree-of-life',
    )
    assert.ok(attainment)
    assert.deepEqual(
      attainment.recordings.slice(0, 3).map((r) => r.title),
      [
        'Attainment on the Tree of Life - Class 1',
        'Attainment on the Tree of Life - Class 2',
        'Attainment on the Tree of Life - Class 3',
      ],
    )
  },
)

test(
  "Jason Lotterhand's groups are the Keys, and a class's heading names its Key",
  { skip: !present && 'recordings submodule not checked out' },
  () => {
    const keys = groupsOf('jason-lotterhand')
      .map((g) => g.key)
      .filter((k) => k !== undefined)
    assert.deepEqual(
      keys,
      Array.from({ length: 22 }, (_, i) => i),
    )
    const fool = groupsOf('jason-lotterhand').find((g) => g.key === 0)!
    assert.equal(
      recordingHeading(fool, fool.recordings[0]),
      `The Fool, ${fool.recordings[0].title}`,
    )
  },
)

test(
  'Jason Lotterhand is two series: the Holy Order lecture, the Thursday classes',
  { skip: !present && 'recordings submodule not checked out' },
  () => {
    const runs = seriesRuns(groupsOf('jason-lotterhand'))
    assert.deepEqual(
      runs.map((r) => [r.series ?? r.groups[0].id, r.groups.length]),
      [
        ['holy-order-of-mans', 1],
        ['Thursday Night Tarot', 22],
      ],
    )
    // Ann Davies's groups are her series: each one a row, as before.
    const davies = groupsOf('ann-davies')
    assert.equal(seriesRuns(davies).length, davies.length)
    // The series is a page of its own, holding every one of the 72 classes.
    const tnt = getSeries('jason-lotterhand', 'thursday-night-tarot')
    assert.equal(tnt?.groups.length, 22)
    assert.equal(tnt?.groups.flatMap((g) => g.recordings).length, 72)
  },
)
