import assert from 'node:assert/strict'
import { test } from 'node:test'

import { BOOK_FILES, PDF_BASE_URL } from '../src/lib/books.ts'
import { books } from '../src/lib/booksCatalog.ts'

test('each book has one default download at its permanent address', () => {
  assert.deepEqual(
    books.map((book) => book.name),
    BOOK_FILES,
  )
  for (const book of books) {
    assert.equal(book.pdfUrl, `${PDF_BASE_URL}${book.name}.pdf`)
  }
})
