// Write a redirect page at every address Ann Davies's recordings had before
// the speaker level (December 2026), so bookmarks, shared links and search
// results that point at the old shape still land:
//
//   /recordings/<group>/          -> /recordings/ann-davies/<group>/
//   /recordings/<group>/<slug>/   -> /recordings/ann-davies/<group>/<slug>/
//
// and the same under every translated locale's prefix (/de/recordings/…).
// She was the only speaker then, so only her groups had old addresses.
//
// WHY A FILE PER ADDRESS: the site is a static export on GitHub Pages, which
// has no redirect rules, and Next cannot hold the old two-segment route
// beside the new /recordings/[speaker]/[group] one (two different dynamic
// names at one depth). So each old address is a tiny page that replaces
// itself with the new one, carrying the query and the fragment — a search
// result arrives as ?q=…#p12, and both must survive the hop — with a
// meta refresh for a browser without JavaScript, a canonical link, and
// noindex. Not in the sitemap.
//
// Wired into `postbuild` after hoist:en (it writes the final layout) and
// before gen:sw. Refuses to overwrite a real page: an old address that is a
// page again would be a route collision, not something to paper over.
//
// Run standalone with: npm run gen:redirects [export-dir]

import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import {
  groupHref,
  groupsOf,
  recordingHref,
} from '../src/content/recordings.ts'
import { TRANSLATION_LOCALES } from '../src/lib/locales.ts'

const outDir = process.argv[2] ?? 'out'
if (!existsSync(join(outDir, 'index.html'))) {
  throw new Error(
    `gen-recordings-redirects: ${outDir}/index.html not found — run after next build and hoist:en`,
  )
}

/** The speaker whose recordings had addresses without a speaker segment. */
const LEGACY_SPEAKER = 'ann-davies'

/** Old address -> new address, both without a locale prefix. */
const moves: Array<[string, string]> = []
for (const g of groupsOf(LEGACY_SPEAKER)) {
  moves.push([`/recordings/${g.id}`, groupHref(LEGACY_SPEAKER, g.id)])
  for (const r of g.recordings)
    moves.push([
      `/recordings/${g.id}/${r.slug}`,
      recordingHref(LEGACY_SPEAKER, g.id, r.slug),
    ])
}

function stub(to: string): string {
  const url = JSON.stringify(to)
  const attr = to.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Moved</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${attr}">
<script>location.replace(${url} + location.search + location.hash)</script>
<meta http-equiv="refresh" content="0; url=${attr}">
</head>
<body><p>This recording has moved to <a href="${attr}">${attr}</a>.</p></body>
</html>
`
}

let written = 0
for (const prefix of ['', ...TRANSLATION_LOCALES.map((l) => `/${l}`)]) {
  // A locale that was not exported has nothing to redirect into.
  if (prefix && !existsSync(join(outDir, prefix, 'index.html'))) continue
  for (const [from, to] of moves) {
    const dir = join(outDir, `${prefix}${from}`)
    const file = join(dir, 'index.html')
    if (existsSync(file)) {
      throw new Error(
        `gen-recordings-redirects: ${file} is a real page — the old address ${prefix}${from}/ collides with a route`,
      )
    }
    mkdirSync(dir, { recursive: true })
    writeFileSync(file, stub(`${prefix}${to}/`))
    written++
  }
}
console.log(
  `gen-recordings-redirects: ${written} redirect pages (${moves.length} old addresses per locale) under ${outDir}/`,
)
