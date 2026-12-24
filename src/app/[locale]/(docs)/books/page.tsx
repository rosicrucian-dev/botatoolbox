import { PageHeading } from '@/components/layout/PageHeading'
import { SetBreadcrumbs } from '@/components/nav/Breadcrumbs'
import { books } from '@/lib/booksCatalog'
import { localizedMetadata } from '@/lib/nav'

export const generateMetadata = localizedMetadata('Books', '/books')

// THE BOOKS (2 December 2026): Rosicrucian Developers' editions of texts
// in the public domain or published by permission, as PDFs.
// The Archive presents the original documents. Books offers new
// typesettings of named editions. A work can appear on both shelves.
//
// Which books, and in what order, is src/lib/books.ts; what each one is
// comes from the books repository's catalog (src/lib/booksCatalog.ts).
// Each row links directly to the hosted PDF, like the documents in Archive.
const GRID =
  'grid grid-cols-[minmax(0,1fr)_3rem] items-baseline gap-x-3 sm:grid-cols-[minmax(0,1fr)_5rem] sm:gap-x-6'

const ROW = `${GRID} -mx-2 rounded-sm px-2 py-3 transition hover:bg-zinc-50 dark:hover:bg-zinc-800/50`

export default function Books() {
  return (
    <article className="space-y-6">
      <SetBreadcrumbs items={[{ label: 'Books' }]} />
      <PageHeading>Books</PageHeading>
      <div>
        <div
          className={`${GRID} border-b border-zinc-200 pb-2 text-xs font-medium tracking-wide text-zinc-500 uppercase dark:border-zinc-800 dark:text-zinc-400`}
        >
          <span>Title</span>
          <span>Year</span>
        </div>
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {books.map((book) => (
            <li key={book.name}>
              <a href={book.pdfUrl} className={ROW}>
                <div className="space-y-0.5 wrap-anywhere">
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">
                    {book.title}
                    <span className="sr-only"> (PDF)</span>
                  </p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    {book.author}
                  </p>
                </div>
                <span className="text-sm text-zinc-600 tabular-nums dark:text-zinc-400">
                  {book.year}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}
