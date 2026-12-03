import { type MetadataRoute } from 'next'

import {
  getAstrology,
  getMinorArcana,
  getSephiroth,
  getTarot,
  getTexts,
  getWords,
} from '@/content/data'
import {
  allRecordings,
  getSpeakers,
  groupHref,
  groupsOf,
  recordingHref,
  seriesHref,
  seriesOf,
  speakerHref,
} from '@/content/recordings'
import { DEFAULT_LOCALE, RELEASED_LOCALES, type Locale } from '@/lib/locales'
import { meditations } from '@/lib/meditations'
import { navGroups } from '@/lib/navData'
import { tables } from '@/lib/tables'
import { TOOL_TABS } from '@/lib/tools'

// Slugs are locale-independent — the sitemap enumerates from the
// English source on purpose (both locales' URLs are emitted below).
const { cards } = getTarot(DEFAULT_LOCALE)
const { minorCards } = getMinorArcana(DEFAULT_LOCALE)
const { words } = getWords(DEFAULT_LOCALE)
const { visibleTexts } = getTexts(DEFAULT_LOCALE)
const { sephiroth } = getSephiroth(DEFAULT_LOCALE)
const { astrologySigns, astrologyPlanets } = getAstrology(DEFAULT_LOCALE)

// Recordings are omitted from the sitemap while the section is hidden in the
// nav (single source of truth) — so crawlers don't index the partial,
// audio-less pages before launch. Un-hiding the nav link publishes them here.
const recordingsPublic = !navGroups
  .flatMap((g) => g.links)
  .some((l) => l.href === '/recordings' && l.hidden)

// Required by `output: 'export'` for metadata routes — emits a static
// /sitemap.xml file at build time instead of treating it as dynamic.
export const dynamic = 'force-static'

const SITE = 'https://botatoolbox.org'

// Static routes are DERIVED from the nav (src/lib/nav-data.ts) so the sitemap
// can never drift from the sidebar: every hand-authored, non-hidden
// link, plus each group's landing page. Hidden links are excluded.
// Player routes are intentionally omitted; they're standalone
// meditation tools, not content Google should land users on directly.
const publicGroups = navGroups

// Docs pages with no nav entry of their own: the correspondence
// tables, which stand behind their own index (src/lib/tables.ts); the
// meditations, likewise (src/lib/meditations.ts); a
// tool's other views, which are tabs of its page (src/lib/tools.ts);
// and the Radio, which is reached from the Recordings page — its stream
// and their source are the same broadcast. Everything else in the route
// tree has a nav entry.
const extraRoutes = [
  ...tables.map((t) => t.href),
  ...meditations.map((m) => m.href),
  ...TOOL_TABS.map((t) => t.href),
  '/radio',
]

const staticRoutes = [
  '/',
  ...publicGroups.flatMap((g) =>
    g.links.filter((l) => !l.hidden).map((l) => l.href),
  ),
  ...extraRoutes,
]

// Group landing pages (the card grid for each sidebar group).
const groupRoutes = publicGroups.map((g) => `/${g.slug}`)

export default function sitemap(): MetadataRoute.Sitemap {
  // Each logical page exists once per locale: English unprefixed (the
  // build's /en/ tree is hoisted to the root by scripts/hoist-en.ts) and
  // every translated locale under its /<locale>/ prefix. All rows carry
  // the same hreflang alternates so crawlers pair them up; x-default
  // points at English. Iterates LOCALES, so new locales join
  // automatically.
  //
  // WITH THE TRAILING SLASH (25 November 2026): the export serves
  // /tarot/ and answers /tarot with a 301 (`trailingSlash` in
  // next.config.mjs), so a sitemap of slashless addresses was 400
  // redirects, which Search Console reports as "Page with redirect".
  // The same address each page declares as its canonical (canonicalFor
  // in src/lib/nav.ts).
  function url(locale: Locale, path: string): string {
    const slashed = path.endsWith('/') ? path : `${path}/`
    if (locale === DEFAULT_LOCALE) return `${SITE}${slashed}`
    return `${SITE}/${locale}${slashed}`
  }
  function entries(path: string): MetadataRoute.Sitemap {
    const alternates = {
      languages: {
        ...Object.fromEntries(RELEASED_LOCALES.map((l) => [l, url(l, path)])),
        'x-default': url(DEFAULT_LOCALE, path),
      },
    }
    // No `lastModified`: the only date to hand was the build's, the same
    // for every page on every deploy, and a lastmod that is not true is
    // one a crawler learns to ignore.
    return RELEASED_LOCALES.map((locale) => ({
      url: url(locale, path),
      alternates,
    }))
  }

  return [
    ...staticRoutes,
    ...groupRoutes,
    ...cards.map((c) => `/tarot/${c.slug}`),
    ...minorCards.map((c) => `/tarot/${c.slug}`),
    ...words.map((w) => `/words-of-power/${w.slug}`),
    ...visibleTexts.map((t) => `/texts/${t.slug}`),
    // '/recordings' itself arrives through staticRoutes once its nav link
    // is un-hidden; only the speaker, group and recording pages go here.
    // The old Davies addresses (/recordings/<group>/<slug>) are redirect
    // stubs now (scripts/gen-recordings-redirects.ts) and are not listed.
    ...(recordingsPublic
      ? [
          ...getSpeakers().flatMap((s) => [
            speakerHref(s.id),
            ...groupsOf(s.id).map((g) => groupHref(s.id, g.id)),
            ...seriesOf(s.id).map((x) => seriesHref(s.id, x.slug)),
          ]),
          ...allRecordings().map(({ speaker, group, recording }) =>
            recordingHref(speaker.id, group.id, recording.slug),
          ),
        ]
      : []),
    ...sephiroth.map((s) => `/tree-of-life/${s.slug}`),
    ...astrologySigns.map((s) => `/correspondences/signs/${s.slug}`),
    ...astrologyPlanets.map(
      (p) => `/correspondences/planets/${p.slug}`,
    ),
  ].flatMap(entries)
}
