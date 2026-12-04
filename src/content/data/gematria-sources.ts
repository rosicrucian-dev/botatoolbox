// The gematria dictionary's sources, in display order. This registry is the
// single source of truth for what sources exist, how they're labeled, and the
// order they render in — top to bottom. Nothing is merged across sources: each
// number lists every source's take on it independently.
//
// Two shapes of source:
//   - 'note'  — keyed by the NUMBER. One prose block (no Hebrew headword).
//               Paul Case's number-keyed dictionaries.
//   - 'words' — keyed by the number too, but a LIST of Hebrew words, each with
//               one or more definitions. Crowley (one curated gloss per word)
//               and Strong's (every sense of every spelling at the value).
//
// Adding a source is a one-liner here plus its data (a JSON file for notes; a
// vendored lexicon for words) — the generator and both gematria pages iterate
// this list, so no schema or UI change is needed.
//
// A 'note' source too large to ride in the dictionary file is `sharded`: its
// text is served in files of a hundred numbers each
// (/data/gematria-notes/<id>/<n div 100>.json), fetched when a number of that
// hundred is shown; the dictionary file only says which numbers have it
// (an entry's `sharded`). The Gematria Notebooks (some 2.7 MB of text) are.
//
// Dependency-free on purpose: imported by the runtime (via the @/ alias) AND by
// scripts/gen-gematria-words.ts (relative path, under --experimental-strip-
// types), so it must stay plain data with no framework imports.

export type GematriaSourceId =
  | 'case-fundamentals'
  | 'case-notebooks'
  | 'crowley'
  | 'strongs'

export type GematriaSourceKind = 'note' | 'words'

export interface GematriaSource {
  id: GematriaSourceId
  label: string
  kind: GematriaSourceKind
  /** A 'note' source served in shards of a hundred numbers (above). */
  sharded?: boolean
}

export const GEMATRIA_SOURCES: ReadonlyArray<GematriaSource> = [
  {
    id: 'case-fundamentals',
    label: 'Paul Case',
    kind: 'note',
  },
  // The Gematria Notebooks of Paul Foster Case, as Ron Ferrare copied and
  // enlarged them: the books repository's edition (by permission), built
  // into scripts/vendor/gematria-notebooks.json by gen-gematria-notebooks.ts.
  {
    id: 'case-notebooks',
    label: 'Paul Case: Gematria Notebooks',
    kind: 'note',
    sharded: true,
  },
  { id: 'crowley', label: 'Crowley', kind: 'words' },
  { id: 'strongs', label: "Strong's", kind: 'words' },
]
