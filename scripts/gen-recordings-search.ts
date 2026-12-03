// Build public/data/recordings-search.json — the recordings full-text search
// index — and one section-text file per recording beside it.
//
//   npm run gen:search:recordings
//
// Reads every speaker's recordings from the shared recordings repository
// (content/recordings, through src/content/recordings.ts). A recording is one
// document: its heading, and its paragraphs as the sections — the SAME
// paragraphs the transcript page renders (transcriptOf), so a result's section
// index is a `#p<n>` deep link and the paragraph the audio timings are keyed
// by. A document's id is the recording's slug, which the repository keeps
// unique across speakers, so the section-text files keep their flat paths. Built with the shared engine's buildIndex, which
// records how it tokenized so the dialog can never query differently.
//
// Shipped as static /public files and fetched on demand (like
// gematria-words.json), not bundled. The section texts are kept out of the
// index: together they are the whole 6.6 MB corpus, and every reader downloads
// the index merely to type. The dialog fetches only the rows it shows.
//
// Run under node --experimental-strip-types (relative imports; no @ aliases).

import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

import { buildIndex, loadIndex, type SearchDocument } from '@rosicrucian/search'
import {
  allRecordings,
  recordingHeading,
  recordingHref,
  transcriptOf,
} from '../src/content/recordings.ts'
import {
  RECORDINGS_TOKENIZER,
  type SearchTrackMeta,
} from '../src/lib/collectionSearch.ts'

const ROOT = resolve(import.meta.dirname, '..')
const OUT = join(ROOT, 'public/data/recordings-search.json')
const SECTIONS_DIR = join(ROOT, 'public/data/recordings-snippets')

/** Strip markdown mechanics so markup never pollutes the word list or an
 *  excerpt. The transcripts are plain prose with the odd emphasis or link. */
function stripMarkdown(md: string): string {
  return md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ') // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // links → text
    .replace(/\[\^[^\]]*\]:?/g, ' ') // footnote refs/defs
    .replace(/<[^>]+>/g, ' ') // HTML tags
    .replace(/[#>*_`~]/g, ' ') // heading/emphasis/code marks
}

const recordings = allRecordings()

const docs: SearchDocument<SearchTrackMeta>[] = recordings.map(
  ({ speaker, group, recording: r }) => {
    // transcriptOf throws if a transcript and its timings disagree, which
    // would also break the page's click-to-seek: stopping here is the point.
    const { paragraphs } = transcriptOf(speaker.id, group.id, r.slug)
    const heading = recordingHeading(group, r)
    return {
      id: r.slug,
      title: heading,
      meta: {
        // Who, and where it sits when the heading does not already say so
        // (Lotterhand's headings carry their Key; Davies's do not carry
        // their series).
        subtitle: heading.startsWith(`${group.title}, `)
          ? speaker.name
          : `${speaker.name} · ${group.title}`,
        href: recordingHref(speaker.id, group.id, r.slug),
      },
      // No anchors: the section INDEX is the paragraph number, and the
      // transcript page already answers to `#p<n>`.
      sections: paragraphs.map((p) => ({ text: stripMarkdown(p) })),
    }
  },
)

const { index, sections } = buildIndex(docs, {
  tokenizer: RECORDINGS_TOKENIZER,
})

// Rebuilt whole, so a recording that leaves the repository leaves no file.
rmSync(SECTIONS_DIR, { recursive: true, force: true })
mkdirSync(SECTIONS_DIR, { recursive: true })
let sectionBytes = 0
for (const [id, texts] of Object.entries(sections)) {
  const json = JSON.stringify(texts)
  writeFileSync(join(SECTIONS_DIR, `${id}.json`), json)
  sectionBytes += Buffer.byteLength(json)
}

// A round trip through JSON and loadIndex proves the file on disk is one the
// dialog will accept, before it is written.
const json = JSON.stringify(index)
loadIndex(JSON.parse(json))
mkdirSync(dirname(OUT), { recursive: true })
writeFileSync(OUT, json)

console.log(
  `Wrote search index: ${index.docs.length} recordings, ` +
    `${index.terms.length} unique words, ` +
    `${(Buffer.byteLength(json) / 1024).toFixed(0)} KB → ${OUT.replace(ROOT + '/', '')}`,
)
console.log(
  `Wrote section texts: ${recordings.length} recordings, ` +
    `${(sectionBytes / 1024 / 1024).toFixed(1)} MB total, ` +
    `${(sectionBytes / 1024 / recordings.length).toFixed(0)} KB average → ` +
    `${SECTIONS_DIR.replace(ROOT + '/', '')}/`,
)
