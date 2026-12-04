// The Gematria Notebooks in the dictionary (gematria-sources.ts:
// `sharded`): every number the dictionary says has notebook text has it in
// its hundred's shard, and every shard's numbers are flagged in the
// dictionary; and the notes' cross-references ("see 214, 37") are found as
// links, and nothing else is.
//
//   npm test

import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'

import { GEMATRIA_SOURCES } from '../src/content/data/gematria-sources.ts'
import { noteSegments } from '../src/lib/gematriaRefs.ts'

const DATA = join(import.meta.dirname, '..', 'public', 'data')

test('every sharded note is in its shard, and every shard entry is flagged', () => {
  const dict = JSON.parse(
    readFileSync(join(DATA, 'gematria-words.json'), 'utf8'),
  ) as Record<string, { sharded?: Array<string> }>
  for (const source of GEMATRIA_SOURCES.filter((s) => s.sharded)) {
    const dir = join(DATA, 'gematria-notes', source.id)
    const inShards = new Map<string, string>()
    for (const file of readdirSync(dir)) {
      const shard = Number(file.replace(/\.json$/, ''))
      const notes = JSON.parse(readFileSync(join(dir, file), 'utf8'))
      for (const [n, text] of Object.entries(notes)) {
        assert.equal(Math.floor(Number(n) / 100), shard, `${n} in ${file}`)
        assert.ok(String(text).trim(), `${source.id} ${n}: empty`)
        inShards.set(n, String(text))
      }
    }
    assert.ok(inShards.size > 1000, `${source.id}: ${inShards.size} numbers`)
    const flagged = Object.entries(dict)
      .filter(([, e]) => e.sharded?.includes(source.id))
      .map(([n]) => n)
    assert.deepEqual(new Set(flagged), new Set(inShards.keys()))
  }
})

const links = (text: string) =>
  noteSegments(text)
    .filter((s) => typeof s !== 'string')
    .map((s) => (s as { n: number }).n)

test('cross-references become links, and only they do', () => {
  assert.deepEqual(links('see 214 (RVCh], 37, 111 [ALP].'), [214, 37, 111])
  assert.deepEqual(links('See 79 (Latin), 193, 701 (Lt).'), [79, 193, 701])
  assert.deepEqual(links('the 22 letters; see #1461 and more'), [1461])
  assert.deepEqual(links('see Genesis 1:2, 37'), [])
  assert.deepEqual(links('Psalm 23:4 see 26:3'), [])
  assert.deepEqual(links('see 12000, 37'), [37])
  assert.deepEqual(links('the number 32 and 50'), [])
  assert.deepEqual(
    links('see 422 or 1552, 620 and 721.'),
    [422, 1552, 620, 721],
  )
})

test('the text is unchanged around its links', () => {
  const text = 'Names: see 12, 21 (Gr), 37. And then 40 more; see 2.'
  const joined = noteSegments(text)
    .map((s) => (typeof s === 'string' ? s : s.label))
    .join('')
  assert.equal(joined, text)
})
