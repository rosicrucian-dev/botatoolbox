import { type Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PageHeading } from '@/components/layout/PageHeading'
import { SetBreadcrumbs } from '@/components/nav/Breadcrumbs'
import { PlayLink } from '@/components/nav/PlayLink'
import { PrevNextGestures } from '@/components/nav/PrevNextGestures'
import { PrevNextNav } from '@/components/nav/PrevNextNav'
import { DefinitionList } from '@/components/ui/DefinitionList'
import { TextLink } from '@/components/ui/TextLink'
import { getAstrology, getTarot } from '@/content/data'
import { DEFAULT_LOCALE, toLocale } from '@/lib/locales'
import { pageMetadata } from '@/lib/nav'
import { describe } from '@/lib/seo'

// Structural (slug) enumeration — English source on purpose.
const { astrologySigns } = getAstrology(DEFAULT_LOCALE)

export function generateStaticParams() {
  return astrologySigns.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params
  const locale = toLocale(rawLocale)
  const { signBySlug, planetBySlug } = getAstrology(locale)
  const sign = signBySlug[slug]
  const card = sign && getTarot(locale).cardByAstrology[sign.name.toLowerCase()]
  const rulers = sign?.rulers
    .map((r) => planetBySlug[r]?.name ?? r)
    .join(' and ')
  const exalted = sign?.exaltedBy && planetBySlug[sign.exaltedBy]?.name
  return pageMetadata(locale, {
    title: sign?.name ?? 'Sign',
    description:
      sign &&
      describe(
        `${sign.name} ${sign.glyph}, the ${sign.symbol}:`,
        card && `Key ${card.num}, ${card.name}, and`,
        `the Hebrew letter ${sign.letter}. A ${sign.quality.toLowerCase()} sign`,
        `ruled by ${rulers}${exalted ? `, ${exalted} exalted` : ''};`,
        `${sign.alchemicalStage}; the ${sign.bodyPart.toLowerCase()}.`,
      ),
    path: `/correspondences/signs/${slug}`,
  })
}

export default async function SignPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale: rawLocale, slug } = await params
  const {
    astrologySigns: signs,
    planetBySlug,
    signBySlug,
  } = getAstrology(toLocale(rawLocale))
  const sign = signBySlug[slug]
  if (!sign) notFound()

  const rulers = sign.rulers
    .map((p) => planetBySlug[p])
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
  const exalts = sign.exaltedBy ? planetBySlug[sign.exaltedBy] : null

  // Cyclic prev/next through the zodiac order in signs.json
  // (Aries → Pisces, then wraps).
  const i = signs.findIndex((s) => s.slug === sign.slug)
  const prev = signs[(i - 1 + signs.length) % signs.length]
  const next = signs[(i + 1) % signs.length]

  return (
    <article className="space-y-6">
      <SetBreadcrumbs
        items={[
          { label: 'Signs', href: '/correspondences/signs' },
          { label: sign.name },
        ]}
      />
      <PrevNextGestures
        prevHref={`/correspondences/signs/${prev.slug}`}
        nextHref={`/correspondences/signs/${next.slug}`}
      />
      <div className="flex items-start justify-between gap-4">
        <PageHeading truncate>{sign.name}</PageHeading>
        <PlayLink href={`/correspondences/signs/${sign.slug}/focus`}>
          Focus ▶
        </PlayLink>
      </div>

      <DefinitionList
        rows={[
          {
            label: 'Ruler',
            value:
              rulers.length === 0 ? (
                <Empty />
              ) : (
                rulers.map((p, i) => (
                  <span key={p.slug}>
                    <PlanetLink planet={p} />
                    {i < rulers.length - 1 ? ', ' : null}
                  </span>
                ))
              ),
          },
          {
            label: 'Exaltation',
            value: exalts ? <PlanetLink planet={exalts} /> : <Empty />,
          },
          { label: 'Symbol', value: sign.symbol },
          { label: 'Body', value: sign.bodyPart },
          { label: 'Quality', value: sign.quality },
          {
            label: 'Alchemy',
            value: `${sign.alchemy} — ${sign.alchemicalStage}`,
          },
          { label: 'Color', value: sign.color },
        ]}
      />

      <PrevNextNav
        prev={{
          href: `/correspondences/signs/${prev.slug}`,
          label: prev.name,
        }}
        next={{
          href: `/correspondences/signs/${next.slug}`,
          label: next.name,
        }}
      />
    </article>
  )
}

function Empty() {
  return <span className="text-zinc-400 dark:text-zinc-600">—</span>
}

function PlanetLink({ planet }: { planet: { slug: string; name: string } }) {
  return (
    <TextLink href={`/correspondences/planets/${planet.slug}`}>
      {planet.name}
    </TextLink>
  )
}
