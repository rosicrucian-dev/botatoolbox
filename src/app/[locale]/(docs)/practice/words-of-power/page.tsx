import { MovedTo } from '@/components/nav/MovedTo'

// The Words of Power took a top-level address when the first Practice
// group was retired (10 November 2026), and kept it through Practice and
// back to the Reference (src/lib/navData.ts): the groups are flat, so
// this nested address stays a stub.
export default function WordsOfPowerRedirect() {
  return <MovedTo to="/words-of-power" what="The Words of Power" />
}
