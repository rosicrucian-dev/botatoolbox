'use client'

import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'

import { Link } from '@/components/locale/LocaleLink'
import { useT } from '@/content/messages/useT'

// THE QUIZ MENU (13 December 2026, the user's call): the button at the
// right of a correspondence table's heading, a menu of that table's
// quizzes, or with only one a link straight to it. On a quiz page it
// names the quiz it is on, to change to another. It is the Hermetic Order
// of Atlantis's (src/components/study/quiz-menu.tsx there), brought here
// so the two sites' table pages work alike; it replaced the one quiet
// "Quiz yourself on this table" link at the foot of each table, which
// went to the table's quizzes on /memorization. That index went the same
// day, so this menu is the way into a table's quizzes.

export interface QuizLink {
  slug: string
  title: string
  href: string
}

const BUTTON =
  'inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-3 py-1 text-sm font-semibold whitespace-nowrap text-zinc-900 ring-1 ring-zinc-900/15 transition hover:bg-zinc-50 data-open:bg-zinc-50 dark:bg-white/5 dark:text-white dark:ring-white/15 dark:hover:bg-white/10 dark:data-open:bg-white/10'

function Chevron() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden className="size-4">
      <path
        fillRule="evenodd"
        d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z"
        clipRule="evenodd"
      />
    </svg>
  )
}

export function QuizMenu({
  quizzes,
  current,
}: {
  quizzes: ReadonlyArray<QuizLink>
  /** The quiz this page is, on a quiz page. */
  current?: string
}) {
  const { t } = useT()
  if (quizzes.length === 0) return null
  if (quizzes.length === 1 && !current) {
    return (
      <Link href={quizzes[0].href} className={BUTTON}>
        {`${t('quiz.menu')} →`}
      </Link>
    )
  }
  const on = quizzes.find((q) => q.slug === current)
  return (
    <Menu>
      <MenuButton className={BUTTON}>
        {on ? on.title : t('quiz.menu')}
        <Chevron />
      </MenuButton>
      <MenuItems
        anchor="bottom end"
        className="z-50 mt-2 w-52 rounded-lg bg-white p-1 text-sm shadow-lg ring-1 ring-zinc-900/10 focus:outline-none dark:bg-zinc-900 dark:ring-white/10"
      >
        {quizzes.map((q) => (
          <MenuItem key={q.slug}>
            <Link
              href={q.href}
              aria-current={q.slug === current ? 'page' : undefined}
              className="block rounded-md px-2 py-1.5 text-zinc-700 aria-[current=page]:font-semibold aria-[current=page]:text-zinc-900 data-focus:bg-zinc-900/5 dark:text-zinc-300 dark:aria-[current=page]:text-white dark:data-focus:bg-white/5"
            >
              {q.title}
            </Link>
          </MenuItem>
        ))}
      </MenuItems>
    </Menu>
  )
}
