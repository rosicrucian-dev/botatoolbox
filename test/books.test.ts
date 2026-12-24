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
    if (book.year !== undefined) assert.match(book.year, /^\d{4}$/)
    assert.equal(book.pdfUrl, `${PDF_BASE_URL}${book.name}.pdf`)
  }
})

test('the collected serial shows its first year and a single screen PDF', () => {
  const serial = books.find(
    (book) => book.name === 'law-of-chemical-equilibrium',
  )
  assert.ok(serial)
  assert.equal(serial.year, '1909')
  assert.equal(
    serial.title,
    'The Law of Chemical Equilibrium • Collected Articles',
  )
  assert.equal(serial.pdfUrl, `${PDF_BASE_URL}law-of-chemical-equilibrium.pdf`)
  assert.equal(books.find((book) => book.edition === '1933')?.year, '1933')
  assert.equal(
    books.find((book) => book.name === 'oracle-of-tarot')?.year,
    undefined,
  )
})
