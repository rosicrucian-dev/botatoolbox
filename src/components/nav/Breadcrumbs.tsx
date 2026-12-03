'use client'

import { Link } from '@/components/locale/LocaleLink'
import clsx from 'clsx'
import { usePathname } from 'next/navigation'
import {
  createContext,
  Fragment,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

import { useLocale } from '@/components/locale/LocaleProvider'
import { useLocalizedTitle, useNavData } from '@/components/nav/NavProvider'
import { useT } from '@/content/messages/useT'
import { localeHref, stripLocale, type Locale } from '@/lib/locales'

// Breadcrumb trail for the top bar, ported from the Compass template and
// adapted to the toolbox's shared Header. A page declares its trail by
// rendering <SetBreadcrumbs items={…} />; the Header reads it from context
// and renders <BreadcrumbTrail />. Pages that set nothing show no trail
// (the Header falls back to the logo) — breadcrumbs are never forced.

export interface Crumb {
  label: string
  /** Omit on the current (last) page. */
  href?: string
  /** Rendered muted and non-interactive — used for the collapsed "…". */
  muted?: boolean
}

// The stored trail is tagged with the pathname it was set for. The Header
// only renders it when that tag matches the live pathname, so a trail left
// over from the previous page is ignored the instant the route changes —
// no unmount-order races, and unlabeled pages fall back to the logo.
interface Entry {
  path: string
  items: Array<Crumb>
}

const BreadcrumbContext = createContext<{
  entry: Entry
  setEntry: (e: Entry) => void
}>({ entry: { path: '', items: [] }, setEntry: () => {} })

export function BreadcrumbProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [entry, setEntry] = useState<Entry>({ path: '', items: [] })
  return (
    <BreadcrumbContext.Provider value={{ entry, setEntry }}>
      {children}
    </BreadcrumbContext.Provider>
  )
}

/** Declare the current page's breadcrumb trail (leaf last, no href). */
export function SetBreadcrumbs({ items }: { items: Array<Crumb> }) {
  const { setEntry } = useContext(BreadcrumbContext)
  const pathname = usePathname()
  const key = JSON.stringify(items)
  const stableItems = useMemo(() => JSON.parse(key) as Array<Crumb>, [key])
  useEffect(() => {
    setEntry({ path: pathname, items: stableItems })
  }, [pathname, stableItems, setEntry])
  return <BreadcrumbJsonLd items={stableItems} />
}

const SITE = 'https://botatoolbox.org'

// THE TRAIL FOR SEARCH ENGINES (3 December 2026), as schema.org
// BreadcrumbList, so a result reads "botatoolbox.org › Tarot › The
// Emperor" rather than a bare address. Rendered here, in the page's own
// HTML, because the visible trail is not: the Header draws it from
// context after an effect, which the static export never runs. The same
// `useTrail` builds both, so the two cannot disagree. A page whose trail
// is Home alone gets none: one crumb is no trail.
function BreadcrumbJsonLd({ items }: { items: Array<Crumb> }) {
  const { trail, locale, path } = useTrail(items)
  const crumbs = trail.filter((c) => !c.muted)
  if (crumbs.length < 2) return null
  const url = (href: string) =>
    SITE + localeHref(locale, href.endsWith('/') ? href : `${href}/`)
  const list = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.label,
      // The leaf is this page; its crumb carries no href.
      item: url(i === crumbs.length - 1 ? path : (c.href ?? path)),
    })),
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(list).replace(/</g, '\\u003c'),
      }}
    />
  )
}

/** The live trail for the current route, or [] if the page set none. */
export function useBreadcrumbs(): Array<Crumb> {
  const { entry } = useContext(BreadcrumbContext)
  const pathname = usePathname()
  return useMemo(
    () => (entry.path === pathname ? entry.items : []),
    [entry, pathname],
  )
}

// Every page sits under a sidebar group (Reference, Library, Tools, …),
// and every group now has a landing page at `/<group>` (lowercased title).
// Map each top-level route segment to its group so the trail can link the
// group crumb to that page. Two kinds of segment map to a group:
//   - a member's first segment (`/correspondences/hebrew` →
//     correspondences → Reference; for a flat group this is the short
//     canonical URL, `/cube-of-space` → Reference, and a page under a
//     member takes the member's group, `/meditations/pattern-trestleboard`
//     → meditations → Practice), and
//   - the group's own slug (`/reference` → Reference).
//
// A segment belonging to no group simply has no derived crumb, which is
// what the tarot cards rely on: `/tarot/the-fool` is under no group
// since the Tarot group was dissolved (November 2026), and the card page
// names its own parent, `Major Arcana`.
// Mapping is built from the nav's slugs/hrefs, which are
// locale-independent; values are group SLUGS — displayed labels come
// from the localized nav at render time.
function buildGroupBySegment(
  groups: ReadonlyArray<{
    slug: string
    links: ReadonlyArray<{ href: string }>
  }>,
): Record<string, string> {
  const map: Record<string, string> = {}
  for (const group of groups) {
    if (!(group.slug in map)) map[group.slug] = group.slug
    for (const link of group.links) {
      const seg = link.href.split('/')[1]
      if (seg && !(seg in map)) map[seg] = group.slug
    }
  }
  return map
}

// Groups whose crumb is intentionally suppressed: their member pages show
// just `Home / <Leaf>` (e.g. `Home / About`), not `Home / Website / About`.
// The group's own landing page (/website) still shows `Home / Website` via
// its items — only the derived parent crumb is dropped.
const HIDE_GROUP_CRUMB = new Set(['website'])

function groupForPath(
  pathname: string,
  groupBySegment: Record<string, string>,
): { slug: string; href: string } | null {
  const slug = groupBySegment[pathname.split('/')[1] ?? '']
  if (!slug || HIDE_GROUP_CRUMB.has(slug)) return null
  return { slug, href: `/${slug}` }
}

function Separator() {
  // shrink-0 so the slash keeps its own width (and the gap-x-2 on either
  // side) even when the trail is tight — it must never get squeezed onto a
  // neighbouring label.
  return <span className="shrink-0 text-zinc-900/25 dark:text-white/25">/</span>
}

// A single crumb. `truncate` (only used on the leaf) must sit on a block-level
// element — overflow:hidden is a no-op on inline elements, which is what let a
// shrunk label spill past its box and jam the next "/".
function Crumb({
  crumb,
  current,
  truncate,
}: {
  crumb: Crumb
  current: boolean
  truncate?: boolean
}) {
  const color =
    crumb.muted || current
      ? 'text-zinc-500 dark:text-zinc-400'
      : 'text-zinc-900 dark:text-white'
  const cls = clsx(
    truncate ? 'block truncate' : 'block whitespace-nowrap',
    color,
  )
  return crumb.href && !current ? (
    <Link href={crumb.href} className={cls}>
      {crumb.label}
    </Link>
  ) : (
    <span className={cls}>{crumb.label}</span>
  )
}

// Renders the trail (`useTrail`) in the Header.
//
// Sizing is pure CSS — the full trail shows whenever it fits, with NO
// measurement. Every ancestor crumb is shrink-0 (kept intact, since home /
// group / parent are the "go back up" targets), and only the LEAF may shrink
// and ellipsis ("The Fo…") when the bar is too narrow. So it only ever
// truncates when there genuinely isn't room, and it's always the far-right
// detail that gives way (which is also the page's <h1>).
/**
 * "Home / <Group> / …items" for the current route, labels localized,
 * with the route's locale and its unprefixed path (trailing slash
 * included). Home links to /; the group crumb links to that group's
 * landing page (dropped when we're already on it — the group page's own
 * leaf comes through `items`).
 */
function useTrail(items: Array<Crumb>): {
  trail: Array<Crumb>
  locale: Locale
  path: string
} {
  const pathname = usePathname()
  const locale = useLocale()
  const { t } = useT()
  const nav = useNavData()
  const localizedTitle = useLocalizedTitle()
  const groupBySegment = useMemo(
    () => buildGroupBySegment(nav?.groups ?? []),
    [nav],
  )
  // Centralized label localization: labels that mirror a nav title
  // (nearly every static page's leaf crumb) swap for their translation;
  // data-driven labels arrive already localized and pass through.
  const localizedItems = items.map((c) => ({
    ...c,
    label: localizedTitle(c.label),
  }))
  // Under /de/ the pathname carries a locale prefix that nav hrefs never
  // have — strip it before any comparison (the crumb hrefs stay in
  // unprefixed English form; the locale-aware Link re-adds the prefix).
  // English is built under /en/ and served from the root (hoist-en.ts),
  // so the static render sees /en/ where a browser sees none: strip that
  // too, or the exported trail would differ from the live one.
  const stripped = stripLocale(pathname).path
  const path = stripped.replace(/^\/en(?=\/|$)/, '') || '/'
  // trailingSlash: true means usePathname() returns "/devices/", so compare
  // against the group href with any trailing slash stripped (but keep "/").
  const normalized = path.replace(/(.)\/$/, '$1')
  const group = groupForPath(path, groupBySegment)
  const onGroupPage = group ? normalized === group.href : false
  const isHome = normalized === '/'
  // On the home page the leaf IS home, so show a single "Home" crumb (from
  // items) with no duplicated root prefix. Everywhere else, prepend the
  // "Home" root (and the group crumb) ahead of the page's own items.
  const trail: Array<Crumb> = isHome
    ? localizedItems
    : [
        { label: t('breadcrumbs.home'), href: '/' },
        ...(group && !onGroupPage
          ? [
              {
                // Localized group title, looked up by the stable slug.
                label:
                  nav?.groups.find((g) => g.slug === group.slug)?.title ??
                  group.slug,
                href: group.href,
              },
            ]
          : []),
        ...localizedItems,
      ]
  return { trail, locale, path: normalized === '/' ? '/' : `${normalized}/` }
}

export function BreadcrumbTrail({ items }: { items: Array<Crumb> }) {
  const { trail } = useTrail(items)
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex w-full min-w-0 items-center gap-x-2 overflow-hidden text-sm/6"
    >
      {trail.map((crumb, i) => {
        const first = i === 0
        const last = i === trail.length - 1
        return (
          <Fragment key={i}>
            {!first && <Separator />}
            {/* Only the leaf shrinks (min-w-0 + truncate); ancestors stay at
                natural width so the trail collapses from the right only. */}
            <span className={last ? 'min-w-0' : 'shrink-0'}>
              <Crumb crumb={crumb} current={last} truncate={last} />
            </span>
          </Fragment>
        )
      })}
    </nav>
  )
}
