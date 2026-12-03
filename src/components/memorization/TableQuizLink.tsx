'use client'

import { Link } from '@/components/locale/LocaleLink'
import { useT } from '@/content/messages/useT'
import { tableQuizzesHref } from '@/lib/memorization'

// The one quiet link at the foot of a correspondence table's page, to
// that table's quizzes on /memorization (2 December 2026). A link and
// not a menu: the table page is for looking the table up, and the list
// of what can be asked of it is Memorization's to draw. `href` is the
// table's own address.
export function TableQuizLink({ href }: { href: string }) {
  const { t } = useT()
  return (
    <p className="text-sm">
      <Link
        href={tableQuizzesHref(href)}
        className="text-zinc-600 underline-offset-2 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100"
      >
        {`${t('quiz.tableLink')} →`}
      </Link>
    </p>
  )
}
