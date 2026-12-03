// Refreshes src/lib/books-catalog.json: the books repository's catalog
// (its print/catalog.ts, published as pdf.rosicrucian.dev/catalog.json on
// every push there) cut to the books toolbox lists (src/lib/books.ts), in
// that list's order, and to the fields the Books page reads. Committed, so
// a build never depends on the network; re-run it after editing the list,
// or to pick up a corrected title.
//
//   npm run sync:books                                 from pdf.rosicrucian.dev
//   npm run sync:books -- ../books/dist/catalog.json   from a local build

import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { BOOK_FILES, BOOKS_CATALOG_URL } from '../src/lib/books.ts'

const OUT = join('src', 'lib', 'books-catalog.json')

// What the page shows; the catalog carries more (imprint, contents, …).
const KEEP = [
  'work',
  'edition',
  'title',
  'author',
  'pdfs',
] as const

interface CatalogBook {
  pdfs: { print: string; screen: string }
  [key: string]: unknown
}

const from = process.argv[2]
const catalog = (
  from
    ? JSON.parse(readFileSync(from, 'utf8'))
    : await (await fetch(BOOKS_CATALOG_URL)).json()
) as { books: Array<CatalogBook> }

const books = BOOK_FILES.map((file) => {
  const entry = catalog.books.find((b) => b.pdfs.print === `${file}.pdf`)
  if (!entry) throw new Error(`the catalog has no ${file}.pdf`)
  return Object.fromEntries(
    KEEP.filter((k) => entry[k] !== undefined).map((k) => [k, entry[k]]),
  )
})

writeFileSync(OUT, `${JSON.stringify({ books }, null, 2)}\n`)
console.log(`${books.length} books from ${from ?? BOOKS_CATALOG_URL} -> ${OUT}`)
