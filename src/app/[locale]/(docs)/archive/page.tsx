import { PageHeading } from '@/components/layout/PageHeading'
import { SetBreadcrumbs } from '@/components/nav/Breadcrumbs'
import { getFiles } from '@/content/data'
import { toLocale } from '@/lib/locales'
import { localizedMetadata } from '@/lib/nav'

export const generateMetadata = localizedMetadata('Archive', '/archive')

// THE ARCHIVE (2 December 2026): the old documents that were the Archive
// section of /files — the Dissertation, the Gematria Notebook, The Life
// Power and the rest — as a Library shelf of their own. They are read,
// not handed out, so they sit with the Recordings and the Texts. The
// rows are still files.json entries (src/content/data/files.ts), every
// one `direct`: a plain link to the asset on the CDN, which the browser
// opens inline, so it is an <a> and not a LocaleLink.
//
// A CATALOGUE, NOT A BARE LIST: a museum collection seen over time, so
// each row carries what a reader of old documents asks first — when it
// is from, and what it is. Oldest first (getFiles sorts), the undated
// last with the Date cell left empty. The columns are a grid on every row, header included, so a
// further column (an author, a source) is one more track and one more
// cell. Format is read from the file's extension, never stored: the
// data repository keeps nothing derived.

const GRID =
  'grid grid-cols-[minmax(0,1fr)_5.5rem_3.5rem] items-baseline gap-x-4 sm:grid-cols-[minmax(0,1fr)_7rem_4rem]'

const ROW = `${GRID} -mx-2 rounded-sm px-2 py-3 transition hover:bg-zinc-50 dark:hover:bg-zinc-800/50`

const META = 'text-sm text-zinc-500 tabular-nums dark:text-zinc-400'

function formatOf(src: string): string {
  const ext = src.split(/[?#]/)[0].split('.').pop()?.toLowerCase() ?? ''
  if (ext === 'pdf') return 'PDF'
  if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'tif', 'tiff'].includes(ext))
    return 'Image'
  return ext.toUpperCase()
}

// `date` is YYYY, YYYY-MM or YYYY-MM-DD, as precisely as it is known;
// the list shows the year alone, so the column reads as one scale. Blank
// when it is not known.
function yearOf(date: string | undefined): string {
  return date?.slice(0, 4) ?? ''
}

export default async function Archive({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { archive } = getFiles(toLocale((await params).locale))
  return (
    <article className="space-y-6">
      <SetBreadcrumbs items={[{ label: 'Archive' }]} />
      <PageHeading>Archive</PageHeading>
      <div>
        <div
          className={`${GRID} border-b border-zinc-200 pb-2 text-xs font-medium tracking-wide text-zinc-500 uppercase dark:border-zinc-800 dark:text-zinc-400`}
        >
          <span>Title</span>
          <span>Date</span>
          <span>Format</span>
        </div>
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {archive.map((f) => (
            <li key={f.slug}>
              <a href={encodeURI(f.src)} className={ROW}>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {f.name}
                </span>
                <span className={META}>{yearOf(f.date)}</span>
                <span className={META}>{formatOf(f.src)}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}
