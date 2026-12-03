import { type Metadata } from 'next'
import { notFound } from 'next/navigation'

import { SetBreadcrumbs } from '@/components/nav/Breadcrumbs'
import { getMinorArcana, getSephiroth, getTarot, paths } from '@/content/data'
import { DEFAULT_LOCALE, toLocale } from '@/lib/locales'
import { pageMetadata } from '@/lib/nav'
import { describe } from '@/lib/seo'
import { MajorCard } from './MajorCard'
import { MinorCard } from './MinorCard'

// Structural (slug) enumeration — English source on purpose.
const { minorBySlug } = getMinorArcana(DEFAULT_LOCALE)
const { cards } = getTarot(DEFAULT_LOCALE)

export function generateStaticParams() {
  // Both halves of the deck share /tarot/<slug>. Major cards are also reachable
  // by numeric alias (two entries each); minor cards by their <num>-<suit> slug.
  return [
    ...cards.flatMap((card) => [
      { slug: card.slug },
      { slug: String(card.num) },
    ]),
    ...Object.keys(minorBySlug).map((slug) => ({ slug })),
  ]
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params
  const locale = toLocale(rawLocale)
  const major = getTarot(locale).cardBySlugOrNum(slug)
  if (major) {
    // "Key 4" in the title: what a BOTA student calls the card, and what
    // they search for.
    const p = paths.find((tp) => tp.slug === major.slug)
    const { sephirahBySlug } = getSephiroth(locale)
    const from = p && sephirahBySlug[p.from]
    const to = p && sephirahBySlug[p.to]
    const route = from && to ? ` (${from.hebrewName} to ${to.hebrewName})` : ''
    return pageMetadata(locale, {
      title: `${major.name}, Key ${major.num}`,
      description: describe(
        `Key ${major.num}, ${major.name}, in the BOTA Tarot: the letter`,
        `${major.letter} (${major.significance}), ${major.astrology}, path`,
        `${major.path}${route}, color ${major.color.toLowerCase()}, note`,
        `${major.note}. ${major.intelligence}.`,
      ),
      // A Key answers to its number as well (/tarot/0): one page, so the
      // canonical names it by its slug whichever address was asked for.
      path: `/tarot/${major.slug}`,
    })
  }
  const minor = getMinorArcana(locale).minorBySlug[slug]
  const name = minor ? `${minor.num} of ${minor.suit}` : 'Card'
  const when = minor && [minor.sign, minor.dates].filter(Boolean).join(', ')
  return pageMetadata(locale, {
    title: name,
    description:
      minor &&
      describe(
        `${name}, ${minor.keyword}, in the BOTA Tarot${when ? `: ${when}` : ''}.`,
      ),
    path: `/tarot/${slug}`,
  })
}

// One route for the whole deck. The slug resolves to a major card (named or
// numeric) or a minor card; each renders its own detail layout.
export default async function TarotCardPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale: rawLocale, slug } = await params
  const locale = toLocale(rawLocale)
  const major = getTarot(locale).cardBySlugOrNum(slug)
  if (major)
    return (
      <>
        <SetBreadcrumbs
          items={[
            { label: 'Major Arcana', href: '/major-arcana' },
            { label: major.name },
          ]}
        />
        <MajorCard card={major} locale={locale} />
      </>
    )
  const minor = getMinorArcana(locale).minorBySlug[slug]
  if (minor)
    return (
      <>
        <SetBreadcrumbs
          items={[
            { label: 'Minor Arcana', href: '/minor-arcana' },
            { label: `${minor.num} of ${minor.suit}` },
          ]}
        />
        <MinorCard card={minor} locale={locale} />
      </>
    )
  notFound()
}
