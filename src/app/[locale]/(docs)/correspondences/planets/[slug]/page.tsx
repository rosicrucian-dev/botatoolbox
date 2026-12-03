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

export function generateStaticParams() {
  // Structural (slug) enumeration — English source on purpose.
  return getAstrology(DEFAULT_LOCALE).astrologyPlanets.map((p) => ({
    slug: p.slug,
  }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params
  const locale = toLocale(rawLocale)
  const { planetBySlug, signBySlug } = getAstrology(locale)
  const planet = planetBySlug[slug]
  const card =
    planet && getTarot(locale).cardByAstrology[planet.name.toLowerCase()]
  const rules = planet?.rules.map((r) => signBySlug[r]?.name ?? r).join(' and ')
  const exalted = planet?.exaltedIn && signBySlug[planet.exaltedIn]?.name
  // Pluto rules nothing here and has no exaltation or chakra.
  const facts = [
    rules && `Rules ${rules}`,
    exalted && `exalted in ${exalted}`,
    planet?.chakra && `the ${planet.chakra.toLowerCase()}`,
  ]
    .filter(Boolean)
    .join('; ')
  return pageMetadata(locale, {
    title: planet?.name ?? 'Planet',
    description:
      planet &&
      describe(
        `${planet.name} ${planet.glyph}:`,
        card && `Key ${card.num}, ${card.name}, and`,
        `the Hebrew letter ${planet.letter}.`,
        facts && `${facts}.`,
      ),
    path: `/correspondences/planets/${slug}`,
  })
}

export default async function PlanetPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale: rawLocale, slug } = await params
  const { astrologyPlanets, planetBySlug, signBySlug } = getAstrology(
    toLocale(rawLocale),
  )
  const planet = planetBySlug[slug]
  if (!planet) notFound()

  const ruled = planet.rules
    .map((s) => signBySlug[s])
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
  const exalts = planet.exaltedIn ? signBySlug[planet.exaltedIn] : null

  // Cyclic prev/next through the chakra-meditation order in planets.json
  // (Saturn → Pluto, then wraps).
  const i = astrologyPlanets.findIndex((p) => p.slug === planet.slug)
  const prev =
    astrologyPlanets[
      (i - 1 + astrologyPlanets.length) % astrologyPlanets.length
    ]
  const next = astrologyPlanets[(i + 1) % astrologyPlanets.length]

  return (
    <article className="space-y-6">
      <SetBreadcrumbs
        items={[
          { label: 'Planets', href: '/correspondences/planets' },
          { label: planet.name },
        ]}
      />
      <PrevNextGestures
        prevHref={`/correspondences/planets/${prev.slug}`}
        nextHref={`/correspondences/planets/${next.slug}`}
      />
      <div className="flex items-start justify-between gap-4">
        <PageHeading truncate>{planet.name}</PageHeading>
        <PlayLink href={`/correspondences/planets/${planet.slug}/focus`}>
          Focus ▶
        </PlayLink>
      </div>

      <DefinitionList
        rows={[
          {
            label: 'Ruler',
            value:
              ruled.length === 0 ? (
                <Empty />
              ) : (
                ruled.map((s, i) => (
                  <span key={s.slug}>
                    <SignLink sign={s} />
                    {i < ruled.length - 1 ? ', ' : null}
                  </span>
                ))
              ),
          },
          {
            label: 'Exaltation',
            value: exalts ? <SignLink sign={exalts} /> : <Empty />,
          },
          { label: 'Alchemy', value: planet.alchemy },
          { label: 'Color', value: planet.color },
        ]}
      />

      <PrevNextNav
        prev={{
          href: `/correspondences/planets/${prev.slug}`,
          label: prev.name,
        }}
        next={{
          href: `/correspondences/planets/${next.slug}`,
          label: next.name,
        }}
      />
    </article>
  )
}

function Empty() {
  return <span className="text-zinc-400 dark:text-zinc-600">—</span>
}

function SignLink({ sign }: { sign: { slug: string; name: string } }) {
  return (
    <TextLink href={`/correspondences/signs/${sign.slug}`}>
      {sign.name}
    </TextLink>
  )
}
