// MEMORIZATION'S ADDRESSES, in one dependency-free place (2 December
// 2026), so the server pages and the client link at the foot of each
// table read the same scheme. src/lib/quizzes.ts builds the quizzes and
// reads the data barrel, which a client component must not import.
//
//   /memorization                          the index, a section per kind
//   /memorization#<table>                  a table's quizzes on it
//   /memorization/quizzes/<table>/<quiz>   one quiz
//
// `quizzes` is a segment of its own so flash cards can come in at
// /memorization/flashcards/… beside them.

/** A table's slug, from its href (`/correspondences/signs` → `signs`). */
export const tableSlug = (href: string) => href.split('/').pop()!

/** Where a quiz is played. */
export const quizHref = (table: string, quiz: string) =>
  `/memorization/quizzes/${table}/${quiz}`

/** A table's place on /memorization, which its page's foot links to. */
export const tableQuizzesHref = (tableHref: string) =>
  `/memorization#${tableSlug(tableHref)}`
