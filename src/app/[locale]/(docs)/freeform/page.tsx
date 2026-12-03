import { SetBreadcrumbs } from '@/components/nav/Breadcrumbs'
import { FreeformClient } from '@/components/tarot/FreeformClient'
import { freeformDeck } from '@/lib/freeformDeck'
import { toLocale } from '@/lib/locales'
import { localizedMetadata } from '@/lib/nav'

// THE ROW IS CALLED TAROT (29 November 2026). It was Freeform, which
// named how the cards are laid out and not what the tool is, and then
// Tarot Deck for four days. The address and the code keep the first
// word: /freeform is a public URL, and renaming it would have bought a
// stub and nothing else.
export const generateMetadata = localizedMetadata('Tarot', '/freeform')

export default async function FreeformPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const deck = freeformDeck(toLocale((await params).locale))
  return (
    <>
      <SetBreadcrumbs items={[{ label: 'Tarot' }]} />
      <FreeformClient deck={deck} />
    </>
  )
}
