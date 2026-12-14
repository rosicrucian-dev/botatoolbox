import { PageHeading } from '@/components/layout/PageHeading'
import { toLocale } from '@/lib/locales'
import { quizHref } from '@/lib/memorization'
import { getQuizTables, type QuizTable } from '@/lib/quizzes'

import { QuizMenu } from './QuizMenu'

// A correspondence table's heading, with its Quiz menu at the right (13
// December 2026, as the Hermetic Order of Atlantis's table pages have
// it). Server-only: the quizzes are built from the data barrel, and only
// their titles and addresses go down to the menu.

/** A table's quizzes as the menu lists them. */
export const quizLinks = (table: QuizTable) =>
  table.quizzes.map((q) => ({
    slug: q.slug,
    title: q.title,
    href: quizHref(table.slug, q.slug),
  }))

export function TableHeading({
  title,
  href,
  locale,
}: {
  title: string
  /** The table's own page, as src/lib/tables.ts lists it. */
  href: string
  locale: string
}) {
  const table = getQuizTables(toLocale(locale)).find((t) => t.href === href)
  return (
    <div className="flex items-start justify-between gap-4">
      <PageHeading truncate>{title}</PageHeading>
      {table && <QuizMenu quizzes={quizLinks(table)} />}
    </div>
  )
}
