import { PageHeading } from '@/components/layout/PageHeading'
import { SetBreadcrumbs } from '@/components/nav/Breadcrumbs'
import { PlayLink } from '@/components/nav/PlayLink'
import { DataList } from '@/components/ui/DataList'
import { getPlanets } from '@/content/data'
import { getLetterMeta } from '@/lib/hebrew'
import { toLocale } from '@/lib/locales'
import { localizedMetadata } from '@/lib/nav'

export const generateMetadata = localizedMetadata('Planets', '/healing/planets')

export default async function Planets({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale: rawLocale } = await params
  const { planets } = getPlanets(toLocale(rawLocale))
  // Healing meditation only covers the 7 classical planets — the modern
  // triples (Uranus/Neptune/Pluto) have no chakra attribution.
  // Player offsets list rows by 1 (idx=0 is the setup card).
  const healingPlanets = planets.filter((p) => p.chakra)
  const planetsWithIdx = healingPlanets.map((p, i) => ({ ...p, idx: i + 1 }))
  return (
    <article className="space-y-6">
      {/* /healing/ is under no nav row, so the trail has no group to
          derive: the page names Practice and Meditations itself. */}
      <SetBreadcrumbs
        items={[
          { label: 'Practice', href: '/practice' },
          { label: 'Meditations', href: '/meditations' },
          { label: 'Planets' },
        ]}
      />
      <div className="flex items-start justify-between gap-4">
        <PageHeading truncate>Planets</PageHeading>
        <PlayLink href="/healing/planets/play">Start Exercise ▶</PlayLink>
      </div>

      <DataList
        items={planetsWithIdx}
        getKey={(p) => p.name}
        getHref={(p) => `/healing/planets/play?idx=${p.idx}`}
        player
        renderRow={(p) => {
          const meta = getLetterMeta(p.letter)
          return (
            <>
              <div>
                <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {p.name}
                </div>
                {p.chakra && (
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    {p.chakra}
                  </div>
                )}
              </div>
              <div
                className="font-serif text-3xl leading-none text-zinc-900 dark:text-zinc-100"
                dir="rtl"
                lang="he"
              >
                {meta.glyph}
              </div>
            </>
          )
        }}
      />
    </article>
  )
}
