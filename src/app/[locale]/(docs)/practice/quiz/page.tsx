import { MovedTo } from '@/components/nav/MovedTo'

// THE QUIZ IS BACK, AT /memorization (2 December 2026). It was retired
// here on 10 November 2026, when the Hermetic Order of Aquarius carried
// the same quizzes built from each table's own data and keeping a
// second copy meant two places to fix a fact; this stub then pointed at
// the Reference, "a redirect to the school" being a decision still to
// be made. That site has since switched its Reference section off, so
// the quizzes came home as Memorization's first practice, and this
// address — public and crawled — now names where they are.
export default function QuizRedirect() {
  return <MovedTo to="/memorization" what="The quiz" />
}
