import { type Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PageHeading } from '@/components/layout/PageHeading'
import { QuizMenu } from '@/components/memorization/QuizMenu'
import { quizLinks } from '@/components/memorization/TableHeading'
import { SetBreadcrumbs } from '@/components/nav/Breadcrumbs'
import { DEFAULT_LOCALE, toLocale } from '@/lib/locales'
import { quizHref } from '@/lib/memorization'
import { canonicalFor } from '@/lib/nav'
import { getQuizTables } from '@/lib/quizzes'

import { QuizClient } from './QuizClient'

// ONE QUIZ: a column of a correspondence table asked the other way
// round (src/lib/quizzes.ts), at /memorization/quizzes/<table>/<quiz>,
// opened from the Quiz menu beside its table's heading. Its breadcrumbs
// go back to the table (13 December 2026, when Memorization's index went).
// A docs page and not a player: a quiz is gone over at the reader's own
// pace, with a field to type in, and is not a meditation, so it does not
// run through the slide player. The cards are dealt in the browser
// (QuizClient), the quiz itself built here from the table's data and
// handed down whole.

// Structural (slug) enumeration — English source on purpose.
export function generateStaticParams() {
  return getQuizTables(DEFAULT_LOCALE).flatMap((table) =>
    table.quizzes.map((quiz) => ({ table: table.slug, quiz: quiz.slug })),
  )
}

function find(locale: string, tableSlug: string, quizSlug: string) {
  const table = getQuizTables(toLocale(locale)).find(
    (t) => t.slug === tableSlug,
  )
  const quiz = table?.quizzes.find((q) => q.slug === quizSlug)
  return table && quiz ? { table, quiz } : undefined
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; table: string; quiz: string }>
}): Promise<Metadata> {
  const { locale, table, quiz } = await params
  const found = find(locale, table, quiz)
  return {
    title: found ? `${found.table.title} · ${found.quiz.title}` : 'Quiz',
    alternates: canonicalFor(toLocale(locale), quizHref(table, quiz)),
    // Not for a search engine to land on: the cards are dealt in the
    // browser, so the exported page holds a heading and nothing else —
    // the reason the players are noindex. The table's own page is the
    // page to find, and the quizzes are left out of the sitemap and the
    // search index for the same reason.
    robots: { index: false, follow: true },
  }
}

export default async function QuizPage({
  params,
}: {
  params: Promise<{ locale: string; table: string; quiz: string }>
}) {
  const { locale, table: tableSlug, quiz: quizSlug } = await params
  const found = find(locale, tableSlug, quizSlug)
  if (!found) notFound()
  const { table, quiz } = found
  return (
    <article className="space-y-8">
      <SetBreadcrumbs
        items={[
          { label: 'Correspondences', href: '/correspondences' },
          { label: table.title, href: table.href },
          { label: quiz.title },
        ]}
      />
      {/* The table's Quiz menu at the right, naming this quiz, to change
          to another of the table's (13 December 2026). */}
      <div className="flex items-start justify-between gap-4">
        <PageHeading truncate>{table.title}</PageHeading>
        <QuizMenu quizzes={quizLinks(table)} current={quiz.slug} />
      </div>
      <QuizClient quiz={quiz} />
    </article>
  )
}
