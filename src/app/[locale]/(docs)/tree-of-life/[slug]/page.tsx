import { type Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PageHeading } from '@/components/layout/PageHeading'
import { SetBreadcrumbs } from '@/components/nav/Breadcrumbs'
import { PrevNextGestures } from '@/components/nav/PrevNextGestures'
import { PrevNextNav } from '@/components/nav/PrevNextNav'
import {
  DefinitionList,
  type DefinitionRow,
} from '@/components/ui/DefinitionList'
import { TextLink } from '@/components/ui/TextLink'
import {
  SEPHIROTH_DESCENT_SLUGS,
  getGrades,
  getSephiroth,
  getWords,
} from '@/content/data'
import { DEFAULT_LOCALE, toLocale } from '@/lib/locales'
import { pageMetadata } from '@/lib/nav'
import { describe } from '@/lib/seo'

// Structural (slug) enumeration — English source on purpose.
const { sephirahBySlug, sephiroth } = getSephiroth(DEFAULT_LOCALE)

export function generateStaticParams() {
  return sephiroth.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params
  const locale = toLocale(rawLocale)
  const sephirah = getSephiroth(locale).sephirahBySlug[slug]
  if (!sephirah) {
    return pageMetadata(locale, {
      title: 'Sephirah',
      path: `/tree-of-life/${slug}`,
    })
  }
  const n = (SEPHIROTH_DESCENT_SLUGS as ReadonlyArray<string>).indexOf(slug) + 1
  const name = getWords(locale).words.find(
    (w) => w.slug === sephirah.mantraSlug,
  )
  const grade = getGrades(locale).grades.find((g) => g.sephirah === slug)
  return pageMetadata(locale, {
    title: `${sephirah.hebrewName} (${sephirah.name})`,
    description: describe(
      `${sephirah.hebrewName} (${sephirah.name}), Sephirah ${n} of the Tree`,
      `of Life:`,
      name &&
        `the Name of God ${name.name}${name.english ? ` (${name.english})` : ''},`,
      sephirah.astrological && `${sephirah.astrological},`,
      `${sephirah.element}${grade ? `, the grade of ${grade.name} ${grade.gradeNumber}` : ''}.`,
      sephirah.situationOnTree && `${sephirah.situationOnTree}.`,
    ),
    path: `/tree-of-life/${slug}`,
  })
}

export default async function SephirahPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale: rawLocale, slug } = await params
  const locale = toLocale(rawLocale)
  const { sephirahBySlug } = getSephiroth(locale)
  const { gradeBySephirahSlug } = getGrades(locale)
  const { words } = getWords(locale)
  const sephirah = sephirahBySlug[slug]
  if (!sephirah) notFound()

  const mantra = sephirah.mantraSlug
    ? words.find((w) => w.slug === sephirah.mantraSlug)
    : null

  // Prev/next in tree-descent order (Kether → Malkuth). No wrap-around:
  // Kether has no prev, Malkuth has no next.
  const descentIdx = SEPHIROTH_DESCENT_SLUGS.indexOf(slug as never)
  const prevSlug =
    descentIdx > 0 ? SEPHIROTH_DESCENT_SLUGS[descentIdx - 1] : null
  const nextSlug =
    descentIdx >= 0 && descentIdx < SEPHIROTH_DESCENT_SLUGS.length - 1
      ? SEPHIROTH_DESCENT_SLUGS[descentIdx + 1]
      : null
  const prev = prevSlug ? sephirahBySlug[prevSlug] : null
  const next = nextSlug ? sephirahBySlug[nextSlug] : null
  const prevHref = prev ? `/tree-of-life/${prev.slug}` : undefined
  const nextHref = next ? `/tree-of-life/${next.slug}` : undefined

  const grade = gradeBySephirahSlug[sephirah.slug]

  // Row order: Name → Intelligence → Grade → Name of God → Element → Color.
  // Name + Intelligence reuse the same `<english>, <hebrew> (<roman>)`
  // formatting as the Grade detail page.
  const rows: Array<DefinitionRow> = []
  rows.push({
    label: 'Name',
    value: (
      <span>
        {sephirah.name}, <em className="italic">{sephirah.hebrewName}</em>
        {sephirah.hebrewRoman && (
          <span className="ml-1 text-zinc-500 dark:text-zinc-400">
            ({sephirah.hebrewRoman})
          </span>
        )}
      </span>
    ),
  })
  if (grade?.intelligenceName) {
    rows.push({
      label: 'Intelligence',
      value: (
        <span>
          {grade.intelligenceName}
          {grade.intelligenceHebrew && (
            <>
              , <em className="italic">{grade.intelligenceHebrew}</em>
            </>
          )}
          {grade.intelligenceRoman && (
            <span className="ml-1 text-zinc-500 dark:text-zinc-400">
              ({grade.intelligenceRoman})
            </span>
          )}
        </span>
      ),
    })
  }
  if (grade) {
    rows.push({
      label: 'Grade',
      value: (
        <TextLink href={`/correspondences/grades/${grade.slug}`}>
          {grade.name} {grade.gradeNumber}
        </TextLink>
      ),
    })
  }
  rows.push({
    label: 'Name of God',
    value: mantra ? (
      <TextLink href={`/words-of-power/${mantra.slug}`}>{mantra.name}</TextLink>
    ) : (
      '—'
    ),
  })
  if (sephirah.element) rows.push({ label: 'Element', value: sephirah.element })
  if (sephirah.briaticColors)
    rows.push({ label: 'Color', value: sephirah.briaticColors })

  return (
    <article className="space-y-6">
      <SetBreadcrumbs
        items={[
          { label: 'Tree of Life', href: '/tree-of-life' },
          { label: sephirah.hebrewName },
        ]}
      />
      <PrevNextGestures prevHref={prevHref} nextHref={nextHref} />
      <PageHeading>{sephirah.hebrewName}</PageHeading>

      <DefinitionList rows={rows} />

      <PrevNextNav
        ariaLabel="Sephirah navigation"
        prev={
          prev
            ? { href: `/tree-of-life/${prev.slug}`, label: prev.name }
            : undefined
        }
        next={
          next
            ? { href: `/tree-of-life/${next.slug}`, label: next.name }
            : undefined
        }
      />
    </article>
  )
}
