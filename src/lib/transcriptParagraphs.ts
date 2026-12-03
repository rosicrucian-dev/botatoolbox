// How a published transcript body divides into paragraphs — defined ONCE.
//
// The paragraph is the unit of everything the transcript UI does: each one gets
// an audio start time (its recording's <slug>.timings.json in the shared
// recordings repository), is click-to-seek, and is what a search result lands
// on. Its INDEX is the join between all of them, so every consumer has to
// split identically or the audio jumps to the wrong place. This is the same
// one line as the repository's own (content/recordings/check.mjs exports it),
// read here by:
//
//   src/content/recordings.ts             (the pages, through transcriptOf)
//   scripts/gen-recordings-search.ts      (the search index's sections)
//
// Scripts import this by relative path, as they already do for the search
// engine; the app imports it by alias.

export function splitParagraphs(md: string): string[] {
  return md
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
}
