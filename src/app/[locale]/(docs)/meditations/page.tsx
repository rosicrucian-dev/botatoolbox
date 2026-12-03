import { PageHeading } from '@/components/layout/PageHeading'
import { SetBreadcrumbs } from '@/components/nav/Breadcrumbs'
import { DataList } from '@/components/ui/DataList'
import { toLocale } from '@/lib/locales'
import { getMeditations } from '@/lib/meditations'
import { localizedMetadata } from '@/lib/nav'

export const generateMetadata = localizedMetadata('Meditations', '/meditations')

// THE MEDITATIONS' OWN INDEX (25 November 2026). Meditations was a
// sidebar group with a row per meditation and this was its landing, a
// card grid drawn from the nav. It is one row of Practice now, so the
// list is read from src/lib/meditations.ts and drawn as /texts and
// /recordings draw theirs: a row per meditation, the title alone.
export default async function MeditationsIndex({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const meditations = getMeditations(toLocale((await params).locale))
  return (
    <article className="space-y-6">
      <SetBreadcrumbs items={[{ label: 'Meditations' }]} />
      <PageHeading>Meditations</PageHeading>
      <DataList
        items={meditations}
        getKey={(meditation) => meditation.href}
        getHref={(meditation) => meditation.href}
        renderRow={(meditation) => (
          <span className="font-medium text-zinc-900 dark:text-zinc-100">
            {meditation.title}
          </span>
        )}
      />
    </article>
  )
}
