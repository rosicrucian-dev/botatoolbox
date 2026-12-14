import { MovedTo } from '@/components/nav/MovedTo'

// MEMORIZATION'S INDEX IS GONE (13 December 2026, the user's call). It
// listed every table's quizzes, grouped as /correspondences groups the
// tables, from 2 December; each table's quizzes now open from the Quiz
// menu beside the table's own heading (src/components/memorization/
// TableHeading.tsx), so the index was a second way to the same place.
// The quizzes kept their addresses, /memorization/quizzes/<table>/<quiz>;
// this one, public and crawled, names where to start instead.
export default function MemorizationRedirect() {
  return <MovedTo to="/correspondences" what="The quizzes" />
}
