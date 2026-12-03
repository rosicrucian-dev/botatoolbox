// THE MEDITATIONS, and the one list that orders them. They were the
// three rows of a Meditations sidebar group; Meditations is one row of
// Practice now (src/lib/navData.ts), with /meditations as its index, so
// a meditation is no longer a nav link (25 November 2026).
//
// That is why this file exists, as src/lib/tables.ts does for the
// tables: a page with no nav row needs its title and its place from
// somewhere. The STRUCTURE is below, and the STRINGS stay in the message
// catalog under the `nav.<href>.title` keys they had as nav rows.
//
// The planets and the signs keep /healing/, because that is what the
// practice is called and the pages say so in their own copy ("Healing
// meditation only covers the 7 classical planets"). /meditations/ is
// the Pattern's own address and was the private courses' namespace.
//
// Read by the index (/meditations), the sitemap and the search index.
// The module-load assertion below is the nav's own, for the same reason:
// a missing title should be a loud build failure, not a blank row.

import { defineLocalized } from '@/content/data/localized'
import { en as messages, tKey } from '@/content/messages'

export interface RawMeditation {
  href: string
}

export const meditations: ReadonlyArray<RawMeditation> = [
  { href: '/meditations/pattern-trestleboard' },
  { href: '/healing/planets' },
  { href: '/healing/signs' },
]

for (const meditation of meditations) {
  if (messages[`nav.${meditation.href}.title`] === undefined) {
    throw new Error(
      `meditations: missing "nav.${meditation.href}.title" in content/messages/en.json`,
    )
  }
}

export interface Meditation {
  href: string
  title: string
}

export const getMeditations = defineLocalized(
  (locale): ReadonlyArray<Meditation> =>
    meditations.map((meditation) => ({
      ...meditation,
      title: tKey(locale, `nav.${meditation.href}.title`)!,
    })),
)
