import { Link } from '@/components/locale/LocaleLink'
import { type Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PageHeading } from '@/components/layout/PageHeading'
import { SetBreadcrumbs } from '@/components/nav/Breadcrumbs'
import { PrevNextGestures } from '@/components/nav/PrevNextGestures'
import { PrevNextNav } from '@/components/nav/PrevNextNav'
import { MajorImage } from '@/components/tarot/CardImage'
import {
  DefinitionList,
  type DefinitionRow,
} from '@/components/ui/DefinitionList'
import { TextLink } from '@/components/ui/TextLink'
import {
  getGrades,
  getSephiroth,
  getTarot,
  type TarotCard,
} from '@/content/data'
import { romanToLetters } from '@/lib/hebrew'
import { DEFAULT_LOCALE, toLocale, type Locale } from '@/lib/locales'
import { pageMetadata } from '@/lib/nav'
import { describe } from '@/lib/seo'

// Structural (slug) enumeration — English source on purpose.
const { grades } = getGrades(DEFAULT_LOCALE)

export function generateStaticParams() {
  return grades.map((g) => ({ slug: g.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params
  const locale = toLocale(rawLocale)
  const grade = getGrades(locale).grades.find((g) => g.slug === slug)
  const sephirah =
    grade?.sephirah && getSephiroth(locale).sephirahBySlug[grade.sephirah]
  return pageMetadata(locale, {
    title: grade ? `${grade.name} ${grade.gradeNumber}` : 'Grade',
    description:
      grade &&
      describe(
        `${grade.name} ${grade.gradeNumber}, a grade of the Tree of Life`,
        sephirah
          ? `in ${sephirah.hebrewName} (${sephirah.name})${grade.intelligenceName ? `, the ${grade.intelligenceName} Intelligence` : ''}.`
          : 'before the first Sephirah.',
      ),
    path: `/correspondences/grades/${slug}`,
  })
}

// Strip of tarot key thumbnails (one per Hebrew letter) under a small
// subtitle. flex-1 squeezes them evenly across the article width.
function KeyStrip({
  locale,
  subtitle,
  letters,
}: {
  locale: Locale
  subtitle: string
  letters: ReadonlyArray<string>
}) {
  const { cardByLetter } = getTarot(locale)
  const keys = letters
    .map((l) => cardByLetter[l])
    .filter((c): c is TarotCard => Boolean(c))
  if (keys.length === 0) return null
  return (
    <div className="space-y-3">
      <h2 className="text-2xl font-semibold tracking-tight dark:text-white">
        {subtitle}
      </h2>
      <div className="flex gap-2">
        {keys.map((card, idx) => (
          <Link
            key={`${card.slug}-${idx}`}
            href={`/tarot/${card.slug}`}
            className="block flex-1 transition hover:-translate-y-0.5 hover:opacity-90"
            aria-label={`${card.num}. ${card.name}`}
            title={`${card.num}. ${card.name}`}
          >
            <MajorImage
              card={card}
              thumb
              alt={`${card.num}. ${card.name}`}
              width={362}
              height={600}
              loading="lazy"
              className="w-full shadow-sm ring-1 ring-zinc-200 dark:ring-zinc-800"
            />
          </Link>
        ))}
      </div>
    </div>
  )
}

export default async function GradePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale: rawLocale, slug } = await params
  const locale = toLocale(rawLocale)
  const { grades } = getGrades(locale)
  const { sephirahBySlug } = getSephiroth(locale)
  const i = grades.findIndex((g) => g.slug === slug)
  if (i === -1) notFound()
  const grade = grades[i]
  const prev = i > 0 ? grades[i - 1] : undefined
  const next = i < grades.length - 1 ? grades[i + 1] : undefined
  const prevHref = prev ? `/correspondences/grades/${prev.slug}` : undefined
  const nextHref = next ? `/correspondences/grades/${next.slug}` : undefined

  const seph = grade.sephirah ? sephirahBySlug[grade.sephirah] : null

  // Row order: Grade → Sephirah → Intelligence. Sephirah/Intelligence
  // share the "<english>, <hebrew> (<roman>)" format below.
  const rows: Array<DefinitionRow> = [
    { label: 'Grade', value: grade.gradeNumber },
  ]
  if (seph) {
    rows.push({
      label: 'Sephirah',
      value: (
        <TextLink href={`/tree-of-life/${seph.slug}`}>
          {seph.name}, <em className="italic">{seph.hebrewName}</em>
          {seph.hebrewRoman && (
            <span className="ml-1 text-zinc-500 dark:text-zinc-400">
              ({seph.hebrewRoman})
            </span>
          )}
        </TextLink>
      ),
    })
  }
  if (grade.intelligenceName) {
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
  return (
    <article className="space-y-6">
      <SetBreadcrumbs
        items={[
          { label: 'Grades', href: '/correspondences/grades' },
          { label: grade.name },
        ]}
      />
      <PrevNextGestures prevHref={prevHref} nextHref={nextHref} />
      <PageHeading>{grade.name}</PageHeading>

      <DefinitionList rows={rows} />

      {seph?.hebrewRoman && (
        <KeyStrip
          locale={locale}
          subtitle={seph.name}
          letters={romanToLetters(seph.hebrewRoman)}
        />
      )}
      {grade.intelligenceName && grade.intelligenceRoman && (
        <KeyStrip
          locale={locale}
          subtitle={grade.intelligenceName}
          letters={romanToLetters(grade.intelligenceRoman)}
        />
      )}

      <PrevNextNav
        ariaLabel="Grade navigation"
        prev={
          prev
            ? { href: `/correspondences/grades/${prev.slug}`, label: prev.name }
            : undefined
        }
        next={
          next
            ? { href: `/correspondences/grades/${next.slug}`, label: next.name }
            : undefined
        }
      />
    </article>
  )
}
