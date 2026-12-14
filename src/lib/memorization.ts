// MEMORIZATION'S ADDRESSES, in one dependency-free place (2 December
// 2026), so the server pages and the client components (the Quiz menu
// beside each table's heading) read the same scheme. src/lib/quizzes.ts
// builds the quizzes and reads the data barrel, which a client component
// must not import.
//
//   /memorization/quizzes/<table>/<quiz>   one quiz
//
// /memorization itself was the index until 13 December 2026, and is a
// stub to /correspondences now: a table's quizzes open from the Quiz
// menu beside its heading. `quizzes` is a segment of its own so flash
// cards could come in at /memorization/flashcards/… beside them.

/** A table's slug, from its href (`/correspondences/signs` → `signs`). */
export const tableSlug = (href: string) => href.split('/').pop()!

/** Where a quiz is played. */
export const quizHref = (table: string, quiz: string) =>
  `/memorization/quizzes/${table}/${quiz}`
