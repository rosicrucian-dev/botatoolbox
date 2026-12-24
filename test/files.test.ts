import assert from 'node:assert/strict'
import { test } from 'node:test'

import { getFiles } from '../src/content/data/index.ts'
import { DEFAULT_LOCALE, LOCALES } from '../src/lib/locales.ts'

test('Archive includes dated and undated documents in displayed title order', () => {
  const documents = getFiles(DEFAULT_LOCALE).files.filter(
    (file) => file.section === 'Archive',
  )
  for (const locale of LOCALES) {
    const { archive, fileBySlug } = getFiles(locale)
    const titles = documents.map((file) => fileBySlug[file.slug].name)
    assert.deepEqual(
      archive.map((file) => file.name),
      titles.toSorted(new Intl.Collator(locale).compare),
      locale,
    )
  }
})
