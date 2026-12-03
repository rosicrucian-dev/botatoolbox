import { GroupPage } from '@/components/nav/GroupPage'
import { localizedMetadata } from '@/lib/nav'

export const generateMetadata = localizedMetadata('Practice', '/practice')

// The Practice landing: a card per kind of practice (Meditations,
// Memorization, Words of Power), each opening that kind's own index.
// This address was a stub from 10 to 25 November 2026, while the group
// was retired and its rows were filed under Reference
// (src/lib/navData.ts).
export default function PracticeIndex() {
  return <GroupPage slug="practice" />
}
