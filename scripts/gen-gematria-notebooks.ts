// Build `scripts/vendor/gematria-notebooks.json` — The Gematria Notebooks of
// Paul Foster Case, number by number ({ number → text }), from the books
// repository's edition of them (books/gematria-notebooks/2009-compilation,
// published by permission: its RIGHTS.md).
//
//   npm run gen:gematria-notebooks                    from ../books
//   npm run gen:gematria-notebooks -- <books root>    from elsewhere
//
// The edition is Markdown (the books format): the Master Gematria File's
// pages ("Numbers 1 to 9", …) hold an entry per number, each a `## N …`
// heading and its paragraphs. Each entry becomes plain text with its
// paragraphs kept (the dictionary shows notes with `whitespace-pre-line`):
// the format's escapes undone, its labels (**Greek**) as a line of their
// own, its editors' gaps in square brackets. The heading's words after the
// number (its factors, "(prime) The Monad") open the text. The smaller
// notebooks (Tarot, the Paths, Genesis, the glossaries) are not keyed by
// number and are not taken.
//
// Then `npm run gen:gematria-words`, which serves this source in shards
// (gematria-sources.ts: `sharded`).

import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')
const BOOKS = resolve(process.argv[2] ?? join(ROOT, '..', 'books'))
const EDITION = join(BOOKS, 'books/gematria-notebooks/2009-compilation')
const OUT = join(ROOT, 'scripts/vendor/gematria-notebooks.json')

const book = JSON.parse(readFileSync(join(EDITION, 'book.json'), 'utf8')) as {
  contents: Array<string>
}

// The books format as plain text: escapes undone, labels and gaps as text.
function plain(markdown: string): string {
  return markdown
    .replace(/<EditorGap>(.*?)<\/EditorGap>/g, '[$1]')
    .replace(/<EditorNote>(.*?)<\/EditorNote>/gs, '[$1]')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) =>
      String.fromCodePoint(parseInt(hex, 16)),
    )
    .replace(/^\*\*(.+)\*\*$/gm, '$1')
    .replace(/\\([\\`*_{}[\]<>~|#+\-=.)])/g, '$1')
}

const out: Record<string, string> = {}
let files = 0
for (const [i, label] of book.contents.entries()) {
  if (!label.startsWith('Numbers')) continue
  const file = `${String(i + 1).padStart(2, '0')}.mdx`
  files++
  const text = readFileSync(join(EDITION, file), 'utf8')
  // Split on the entry headings: "## 214 (2\*107)" … up to the next.
  for (const chunk of text.split(/^(?=## \d)/m)) {
    const m = /^## (\d+)(.*)\n?([\s\S]*)$/.exec(chunk)
    if (!m) continue
    const [, num, rest, body] = m
    const head = plain(rest.trim())
    const paragraphs = body
      .split(/\n{2,}/)
      .map((p) => plain(p.trim()))
      .filter(Boolean)
    if (!paragraphs.length) continue // a number the notebooks give no words
    out[num] = [head, ...paragraphs].filter(Boolean).join('\n\n')
  }
}

if (!files || Object.keys(out).length < 1000) {
  throw new Error(`expected the Master Gematria File; read ${files} pages`)
}
// The edition's files are read in order, so the keys already run upward.
const sorted = Object.fromEntries(
  Object.entries(out).sort(([a], [b]) => Number(a) - Number(b)),
)
writeFileSync(OUT, JSON.stringify(sorted, null, 1) + '\n')
console.log(
  `${Object.keys(sorted).length} numbers from ${files} pages of ${EDITION.replace(
    resolve(ROOT, '..') + '/',
    '../',
  )} -> ${OUT.replace(ROOT + '/', '')}`,
)
