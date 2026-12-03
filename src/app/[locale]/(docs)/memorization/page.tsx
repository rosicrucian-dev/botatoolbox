import { PageHeading } from '@/components/layout/PageHeading'
import { SetBreadcrumbs } from '@/components/nav/Breadcrumbs'
import { DataList } from '@/components/ui/DataList'
import { toLocale } from '@/lib/locales'
import { quizHref } from '@/lib/memorization'
import { localizedMetadata } from '@/lib/nav'
import { getQuizGroups } from '@/lib/quizzes'

export const generateMetadata = localizedMetadata(
  'Memorization',
  '/memorization',
)

// MEMORIZATION'S OWN INDEX (2 December 2026): the practices that build
// memory, one section per kind. There is one kind so far, the Quizzes,
// and it is listed straight onto this page rather than behind an index
// of its own — a page holding one link would be a click for nothing.
// It carries no heading of its own while it is alone; one goes back
// when Flash cards come to stand beside it (at /memorization/flashcards/…, as the quizzes are at
// /memorization/quizzes/…).
//
// The quizzes are grouped as /correspondences groups the tables
// (src/lib/tables.ts): the same headings, the same tables in the same
// order, each table a subheading over its quizzes, one row per quiz,
// and a row opens the quiz with its first card dealt. Each table's
// block carries the table's slug as its id, which is where the quiet
// link at the foot of the table's own page lands.
export default async function Memorization({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const groups = getQuizGroups(toLocale((await params).locale))
  return (
    <article className="space-y-10">
      <SetBreadcrumbs items={[{ label: 'Memorization' }]} />
      <PageHeading>Memorization</PageHeading>
      {/* No "Quizzes" heading for now (2 December 2026): the quizzes are
          the page's only section. Put the heading back when Flash cards
          arrive to stand beside them. */}
      <section id="quizzes" className="scroll-mt-24">
        <div className="space-y-12">
          {groups.map(({ group, tables }) => (
            <section key={group} className="space-y-8">
              <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                {group}
              </h2>
              {tables.map((table) => (
                <div key={table.slug} id={table.slug} className="scroll-mt-24">
                  <h3 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    {table.title}
                  </h3>
                  <DataList
                    className="mt-1"
                    items={table.quizzes}
                    getKey={(quiz) => quiz.slug}
                    getHref={(quiz) => quizHref(table.slug, quiz.slug)}
                    renderRow={(quiz) => (
                      <span className="font-medium text-zinc-900 dark:text-zinc-100">
                        {quiz.title}
                      </span>
                    )}
                  />
                </div>
              ))}
            </section>
          ))}
        </div>
      </section>
    </article>
  )
}
