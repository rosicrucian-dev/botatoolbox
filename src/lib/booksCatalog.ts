// The Books page's data: the books toolbox lists (./books.ts), each with
// its entry from the committed snapshot of the books repository's catalog
// (./books-catalog.json, `npm run sync:books`). Parsed here, so a snapshot
// of the wrong shape, or a list edited without a re-sync, fails the build
// with the command that fixes it rather than drawing an empty row.
// English only: the books are.

import { z } from 'zod'

import { BOOK_FILES, PDF_BASE_URL, TITLE_QUALIFIERS } from './books'
import snapshot from './books-catalog.json'

const CatalogBookSchema = z.object({
  work: z.string(),
  edition: z.string(),
  title: z.string(),
  author: z.string(),
  pdfs: z.object({ print: z.string(), screen: z.string() }),
})

export interface ListedBook extends z.infer<typeof CatalogBookSchema> {
  /** The source edition's year, when known. */
  year?: string
  /** The edition for screens: a 6 × 8.5in page, for a tablet or computer. */
  screenUrl: string
  /** The edition for printing, on US Letter. */
  printUrl: string
}

const catalog = z
  .object({ books: z.array(CatalogBookSchema) })
  .parse(snapshot).books

export const books: ReadonlyArray<ListedBook> = BOOK_FILES.map((file) => {
  const entry = catalog.find((b) => b.pdfs.print === `${file}.pdf`)
  if (!entry) {
    throw new Error(
      `src/lib/books.ts lists ${file}, which src/lib/books-catalog.json lacks: run npm run sync:books`,
    )
  }
  const qualifier = TITLE_QUALIFIERS[file]
  return {
    ...entry,
    // Dated edition IDs are a year with optional labels (1887-vaughan-waite).
    // The catalog's 'published' field dates the modern PDFs.
    year: /^(\d{4})(?:-[a-z]+)*$/.exec(entry.edition)?.[1],
    title: qualifier ? `${entry.title} • ${qualifier}` : entry.title,
    screenUrl: PDF_BASE_URL + entry.pdfs.screen,
    printUrl: PDF_BASE_URL + entry.pdfs.print,
  }
})
