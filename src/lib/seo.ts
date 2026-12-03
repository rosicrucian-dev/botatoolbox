// WHAT A SEARCH RESULT SAYS ABOUT A PAGE (3 December 2026).
//
// Until now every page carried the site's one description, "An
// unofficial set of advanced tools…", so Google's results read the same
// under The Emperor as under a lecture on Binah, and it wrote its own
// snippets instead. Each page now says what it is, from the data the
// page already shows: a Key's letter, sign and path, a lecture's
// speaker and its opening words. Written for the people the site is
// for, BOTA members looking something up, in the words they search
// with ("Key 4", "Ann Davies").
//
// Static pages take theirs from the message catalog
// (`meta.<path>.description`, read by `localizedMetadata` in ./nav.ts);
// pages drawn from data build theirs with `describe` here, in English:
// German is not yet released and is noindex (src/app/[locale]/layout.tsx).
// Either way the page's metadata is `pageMetadata` (./nav.ts), beside
// the canonical URL it carries.

/** Google shows about 155–160 characters of a description. */
const MAX = 158

/**
 * A description from its parts: blanks dropped, joined with a space,
 * whitespace and Markdown emphasis flattened, and cut at a word with an
 * ellipsis when it runs past what a result shows.
 */
export function describe(
  ...parts: ReadonlyArray<string | false | null | undefined>
): string {
  const text = parts
    .filter(Boolean)
    .join(' ')
    .replace(/[*_`]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (text.length <= MAX) return text
  const cut = text.slice(0, MAX - 1)
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.—–-]+$/, '')}…`
}
