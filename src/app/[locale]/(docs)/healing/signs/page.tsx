import { PageHeading } from '@/components/layout/PageHeading'
import { SetBreadcrumbs } from '@/components/nav/Breadcrumbs'
import { DataList } from '@/components/ui/DataList'
import { getSigns } from '@/content/data'
import { getLetterMeta } from '@/lib/hebrew'
import { toLocale } from '@/lib/locales'
import { localizedMetadata } from '@/lib/nav'

export const generateMetadata = localizedMetadata('Signs', '/healing/signs')

export default async function Signs({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale: rawLocale } = await params
  const { signs } = getSigns(toLocale(rawLocale))
  // Signs player has no setup card; idx is direct.
  const signsWithIdx = signs.map((s, i) => ({ ...s, idx: i }))
  return (
    <article className="space-y-6">
      {/* /healing/ is under no nav row, so the trail has no group to
          derive: the page names Practice and Meditations itself. */}
      <SetBreadcrumbs
        items={[
          { label: 'Practice', href: '/practice' },
          { label: 'Meditations', href: '/meditations' },
          { label: 'Signs' },
        ]}
      />
      <PageHeading>Signs</PageHeading>

      <DataList
        items={signsWithIdx}
        getKey={(s) => s.name}
        getHref={(s) => `/healing/signs/play?idx=${s.idx}`}
        player
        renderRow={(s) => {
          const meta = getLetterMeta(s.letter)
          return (
            <>
              <div>
                <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {s.name}
                </div>
                {s.bodyPart && (
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    {s.bodyPart}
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
