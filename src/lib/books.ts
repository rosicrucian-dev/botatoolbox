// THE BOOKS TOOLBOX LISTS (2 December 2026), at /books, a Library row.
//
// Rosicrucian Developers publishes public-domain texts and texts used
// by permission. The books repository (github.com/rosicrucian-dev/books)
// keeps the Markdown sources and publishes the default PDF for each
// book at pdf.rosicrucian.dev.
// Nothing of a book is stored here: the PDFs stay on that host, and what
// each book IS (its title and author) is the repository's catalog,
// snapshotted into ./books-catalog.json by `npm run sync:books`.
//
// THIS LIST IS THE ONE THING EDITED BY HAND: which of the published books
// toolbox shows, and in what order. It is the site's own choice, as
// rosicrucian.dev's (../website, src/lib/books.ts) and the Hermetic Order
// of Aquarius's (src/data/books.json) are theirs; it began as a copy of
// rosicrucian.dev's seven. To add a book: publish it in the books
// repository (its publication.json), add its catalog name here, then
// `npm run sync:books`.
//
// Dependency-free (pure literals): scripts/sync-books.ts imports it under
// plain node.

/** Each book by its stable catalog name: the work, and the
 *  edition where the work has more than one (the repository's rule). */
export const BOOK_FILES: ReadonlyArray<string> = [
  'chaldean-oracles-1895-westcott',
  'cloud-upon-the-sanctuary-1909-de-steiger',
  'confessio-fraternitatis-1887-vaughan-waite',
  'fama-fraternitatis-1887-vaughan-waite',
  'kybalion-1908',
  'law-of-chemical-equilibrium',
  'oracle-of-tarot',
  'school-of-ageless-wisdom',
  'true-and-invisible-rosicrucian-order-1927',
  'true-and-invisible-rosicrucian-order-1933',
  'gematria-notebooks',
]

/** A word after a book's title on the list, `title • word`, where the
 *  title alone would pass for another book: Case's 1927 first edition of
 *  The True and Invisible Rosicrucian Order is a different text from the
 *  enlarged editions that kept its name. Toolbox's own: the catalog's
 *  title stays the book's title (it is set on the PDF's title page). */
export const TITLE_QUALIFIERS: Readonly<Record<string, string>> = {
  'law-of-chemical-equilibrium': 'Collected Articles',
  'true-and-invisible-rosicrucian-order-1927': 'Original Edition',
  'true-and-invisible-rosicrucian-order-1933': 'Third Edition',
}

/** The dated New Thought issues span two years. The PDF identifies
 * the 1922 reprints used for the first two articles separately. */
export const YEAR_LABELS: Readonly<Record<string, string>> = {
  'law-of-chemical-equilibrium': '1909–1910',
}

export const PDF_BASE_URL = 'https://pdf.rosicrucian.dev/'
export const BOOKS_CATALOG_URL = `${PDF_BASE_URL}catalog.json`
