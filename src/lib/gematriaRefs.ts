// The cross-references in a gematria note ("see 214 (RVCh], 37, 111 [ALP]"),
// found so the dictionary can make each number a link. Pure (no React), so
// test/gematria-notes.test.ts can run it.
//
// "see" (or "See") followed by a number opens a run; each reference in it is
// a number (optionally "#"), then whatever qualifies it up to the next comma
// ("(Latin)", "[ALP]"); another follows a comma, "or" or "and". A number followed by ":" is a
// chapter and verse ("see Genesis 1:2" opens no run at all), and a number past
// the dictionary's ceiling stays text.

export type NoteSegment = string | { n: number; label: string }

const SEE = /\b[Ss]ee\s+(?=#?\d)/g
const REFERENCE =
  /^(\s*#?)(\d{1,5})(?![\d:])((?:(?!\s+(?:or|and)\s+#?\d)[^,.;\n"])*)/
export const MAX_LINKABLE = 9999

export function noteSegments(text: string): Array<NoteSegment> {
  const out: Array<NoteSegment> = []
  let at = 0
  for (const see of text.matchAll(SEE)) {
    let i = see.index + see[0].length
    if (i < at) continue
    out.push(text.slice(at, i))
    for (;;) {
      const m = REFERENCE.exec(text.slice(i))
      if (!m) break
      const [whole, lead, digits, rest] = m
      const n = Number(digits)
      out.push(lead)
      out.push(n > 0 && n <= MAX_LINKABLE ? { n, label: digits } : digits)
      out.push(rest)
      i += whole.length
      const next = /^(?:,|\s+or|\s+and)(?=\s*#?\d)/.exec(text.slice(i))
      if (!next) break
      out.push(next[0])
      i += next[0].length
    }
    at = i
  }
  out.push(text.slice(at))
  return out.filter((s) => s !== '')
}
