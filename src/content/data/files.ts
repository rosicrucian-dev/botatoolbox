// Downloadable files shown under /files, grouped by section. Most entries
// have a viewer route at /files/<slug>; entries marked `direct` link
// straight to `src` as a download and have no viewer page.
//
// THE ARCHIVE SECTION IS ITS OWN PAGE (2 December 2026): the documents
// whose English `section` is "Archive" (the Dissertation, the Gematria
// Notebook, The Life Power, …) are listed on /archive, a Library row,
// and not on /files, which keeps the site's own downloads. They stay in
// files.json because they are the same kind of asset on the same CDN.
// Matched on the English section because `section` is translatable.
//
// The assets themselves are NOT in the repo: they live on Cloudflare R2,
// served via cdn.botatoolbox.org (free egress, real CDN; the repo stays
// small). files.json keeps the canonical `/files/<name>` paths;
// `downloadUrl` maps them to the CDN base at load time. Local copies live
// in local/files/ (gitignored). To add or update an asset:
//   rclone copy local/files rosicruciandev:botatoolbox/files
//
// German display fields come from `de/files.json` via getFiles(locale).

import { z } from 'zod'

import filesData from '@content/data/en/files.json'
import { FileDownloadSchema, FileEntrySchema } from '@content/data/schemas'
import { byKey } from './helpers'
import { defineLocalized } from './localized'
import { localizedRaw } from './overlay'

export type FileEntry = z.infer<typeof FileEntrySchema>
export type FileDownload = z.infer<typeof FileDownloadSchema>

// Base URL for the R2-hosted file assets, overridable via
// NEXT_PUBLIC_FILES_BASE (same pattern as recordingAudioUrl). Default is the
// production CDN.
export const FILES_BASE_URL =
  process.env.NEXT_PUBLIC_FILES_BASE ?? 'https://cdn.botatoolbox.org/files/'

// `/files/<name>` → the CDN asset URL. Non-/files/ paths (e.g. a preview
// image reused from public/tarot) pass through untouched.
export function downloadUrl(src: string): string {
  return src.startsWith('/files/')
    ? FILES_BASE_URL + src.slice('/files/'.length)
    : src
}

const rawFor = localizedRaw('files', filesData)

const ARCHIVE_SECTION = 'Archive'
const archiveSlugs = new Set(
  filesData.filter((f) => f.section === ARCHIVE_SECTION).map((f) => f.slug),
)

export const getFiles = defineLocalized((locale) => {
  const files: ReadonlyArray<FileEntry> = z
    .array(FileEntrySchema)
    .parse(rawFor(locale))
    .map((f) => ({
      ...f,
      src: downloadUrl(f.src),
      downloads: f.downloads?.map((d) => ({ ...d, src: downloadUrl(d.src) })),
    }))

  const fileBySlug = byKey(files, 'slug', 'file.slug')

  // The /archive page's list, oldest first: a collection read over
  // time. A dated entry sorts by its `date` (YYYY[-MM[-DD]], so a plain
  // string compare is chronological, and a bare year goes before the
  // months of that year); the undated follow, in manifest order (the
  // sort is stable).
  const archive = files
    .filter((f) => archiveSlugs.has(f.slug))
    .toSorted((a, b) =>
      a.date && b.date
        ? a.date.localeCompare(b.date)
        : Number(!a.date) - Number(!b.date),
    )

  // Stable section ordering for the /files index (insertion order of
  // first occurrence in `files`). The Archive is not one of them: it has
  // its own page, so a section filter on /files never reaches it.
  const sectionsInOrder: ReadonlyArray<string> = (() => {
    const seen = new Set<string>()
    const out: Array<string> = []
    for (const f of files) {
      if (archiveSlugs.has(f.slug)) continue
      if (!seen.has(f.section)) {
        seen.add(f.section)
        out.push(f.section)
      }
    }
    return out
  })()

  return { files, fileBySlug, sectionsInOrder, archive }
})
