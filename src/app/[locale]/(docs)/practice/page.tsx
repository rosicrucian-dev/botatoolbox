import { GroupPage } from '@/components/nav/GroupPage'
import { localizedMetadata } from '@/lib/nav'

export const generateMetadata = localizedMetadata('Practice', '/practice')

// The Practice landing: a card per kind of practice (Meditations,
// Memorization), each opening that kind's own index. The Words of Power
// were a third until 13 December 2026, and are the Reference's now.
// This address was a stub from 10 to 25 November 2026, while the group
// was retired and its rows were filed under Reference
// (src/lib/navData.ts).
export default function PracticeIndex() {
  return <GroupPage slug="practice" />
}
