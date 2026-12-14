// Hand-authored navigation STRUCTURE — hrefs, grouping, flags. Display
// strings (group titles, link titles/descriptions) live in the message
// catalog (content/messages/en.json) under keys derived from the slugs
// and hrefs here: `nav.group.<slug>.title`, `nav.<href>.title`,
// `nav.<href>.description`. Assembly + localization + the assertion
// that every entry has its catalog keys happen in ./nav.ts.
//
// Deliberately dependency-free (pure literals): the generator scripts
// import this under plain node, so it must not pull in webpack-alias
// imports.

export interface RawNavLink {
  href: string
  // This member keeps its OWN namespace instead of nesting under the
  // group's slug — because the namespace names the thing and the group
  // does not. The integrity check asks for this explicitly rather than
  // letting any href into any group. No link uses it today: the healing
  // meditations did, at /healing/…, while they were rows of a
  // Meditations group, and every group is `flat` now.
  outside?: true
  // Unlisted: hidden from the sidebar, home TOC, and search, but still
  // reachable by direct URL.
  hidden?: boolean
}

export interface RawNavGroup {
  // Stable locale-independent id; also the group landing page's URL
  // segment (/<slug>) and the catalog key segment.
  slug: string
  links: Array<RawNavLink>
  // URL scheme. Members of a `flat` group (library, practice,
  // reference, tools, website: every group today) live at a short
  // top-level URL — the `href`, e.g. `/cube-of-space` — with the group
  // page at `/<group>` above them only in the nav, not the URL. A group
  // without it nests: `href` is the `/<group>/<item>` form. This keeps the
  // top-level namespace reserved for a few well-known pages and avoids
  // collisions between the many nested items. content/integrity.ts
  // enforces the href shape and that every href has a page.
  flat?: true
}

// THE ORDER HERE IS THE ORDER ON SCREEN, groups and links alike
// (nav.ts does not sort).
//
// THE GROUPS ARE ALPHABETICAL (25 November 2026): Library, Practice,
// Reference, Tools, Website. They were ordered by what the reader does
// with each — doing first, reading last — which a reader looking for a
// heading had no way to know; the alphabet is the order nobody has to
// learn. By slug, which is the English title, so the order is the same
// in every locale. A new group goes in at its letter. The LINKS inside
// a group keep the order each group's comment gives for them.
export const navGroups: Array<RawNavGroup> = [
  {
    // LIBRARY: what is READ and LISTENED TO, a row per shelf and the
    // shelf's own index behind it. The texts were a group with a row
    // per text, generated from content/data/en/texts.json — a list that
    // can only grow, and in time longer than the rest of the sidebar —
    // so /texts is the index now, as /recordings already was. The
    // individual texts stay in the sitemap and the search index, which
    // read the manifest rather than the nav. Archive, Books, Recordings,
    // then Texts: alphabetical, like the groups. The Archive (2 December
    // 2026) is the old documents that were a section of the Files; the
    // Books (the same day) are the books repository's PDFs.
    slug: 'library',
    flat: true,
    links: [
      { href: '/archive' },
      { href: '/books' },
      { href: '/recordings' },
      { href: '/texts' },
    ],
  },
  {
    // PRACTICE: what the reader DOES, a row per kind of doing and that
    // kind's own index behind it (25 November 2026). Meditations is the
    // guided sittings, which were a group of their own with a row each;
    // /meditations lists them now (src/lib/meditations.ts), the way
    // /texts lists the texts. The Words of Power stood here from 25
    // November to 13 December 2026, and are the Reference's last row
    // again (see there).
    //
    // MEMORIZATION (2 December 2026, the user's call) is the quizzes on
    // the correspondence tables, filed as a practice of their own
    // because flash cards and other memory work are to stand beside
    // them; /memorization lists them (src/lib/quizzes.ts). The quizzes
    // were retired here on 10 November 2026 because the Hermetic Order
    // carried them; that site has since switched its Reference section
    // off, so this is their only home again.
    //
    // There was a Practice group before, the Quiz and the Words of
    // Power, retired on 10 November 2026; /practice/quiz (now a stub to
    // /memorization) and /practice/words-of-power are its stubs. Flat,
    // because every row keeps its own top-level namespace. Alphabetical:
    // Meditations, Memorization.
    slug: 'practice',
    flat: true,
    links: [{ href: '/meditations' }, { href: '/memorization' }],
  },
  {
    // REFERENCE: what is LOOKED UP. A row per thing rather than per
    // shelf of things — Correspondences (the tables' own index,
    // src/lib/tables.ts), the two Arcana, the Cube of Space and the
    // Tree of Life. It was eight table rows, and beside it stood
    // a Devices group (the Cube and the Tree) and a Tarot group (four
    // pages, two of them tables), so the same material was spread over
    // three headings by HOW it is drawn instead of by what it is.
    //
    // Flat, because each of these keeps its own top-level namespace:
    // /major-arcana is the tableau and /correspondences/major-arcana is
    // the Keys' table, which is a table and is filed with the tables.
    //
    // THE WORDS OF POWER ARE THE LAST ROW (13 December 2026, the user's
    // call), back from Practice: the names with their letters and how
    // each is said, looked up as the rest of the Reference is, a player
    // behind each row. The Hermetic Order of Atlantis's Reference ends
    // with them too, so the two sites agree. Their address, /words-of-power,
    // did not move.
    slug: 'reference',
    flat: true,
    links: [
      { href: '/correspondences' },
      { href: '/major-arcana' },
      { href: '/minor-arcana' },
      { href: '/cube-of-space' },
      { href: '/tree-of-life' },
      { href: '/words-of-power' },
    ],
  },
  {
    // TOOLS. One row per tool, each row landing on the tool's first
    // view; its other views are tabs of that page, off the sidebar but
    // in the sitemap and the search index (src/lib/tools.ts). Flat,
    // because a tool keeps its own top-level namespace — /gematria is
    // the calculator and /gematria/dictionary is a tab of it — rather
    // than nesting under /tools/.
    slug: 'tools',
    flat: true,
    // Alphabetical by title, like the groups: Astrology, Gematria,
    // Keyboard, Tarot. /freeform is the Tarot row: it was Freeform,
    // renamed in November 2026, and kept its address.
    links: [
      { href: '/astrology' },
      { href: '/gematria' },
      { href: '/keyboard' },
      { href: '/freeform' },
    ],
  },
  {
    // The site itself, and what it hands out: the Files came from a
    // Resources group that held them beside the Links and the Radio.
    // The Radio has gone to the Recordings page, whose stream it is, and
    // the Files are not read or looked up — they are a download, which
    // is as much "about this site" as the About page is. Their Archive
    // section was the exception — documents to read — and is the
    // Library's /archive now (2 December 2026).
    //
    // THE LINKS PAGE IS GONE (25 November 2026): a short list of other
    // people's sites, removed as not useful. No stub at /links, because
    // nothing here holds that list now; the About page still links to
    // B.O.T.A. and the School of Ageless Wisdom.
    //
    // THE COMMUNITY PAGE IS GONE TOO (29 November 2026). It was one
    // sentence pointing at the PFC List forum, and that link is a row of
    // the About page's other projects now; /community is a stub to
    // /about, because About does hold what it held.
    slug: 'website',
    flat: true,
    links: [{ href: '/about' }, { href: '/files' }, { href: '/settings' }],
  },
]
