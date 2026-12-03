import { PageHeading } from '@/components/layout/PageHeading'
import { SetBreadcrumbs } from '@/components/nav/Breadcrumbs'
import { books } from '@/lib/booksCatalog'
import { localizedMetadata } from '@/lib/nav'

export const generateMetadata = localizedMetadata('Books', '/books')

// THE BOOKS (2 December 2026): Rosicrucian Developers' editions of the
// public-domain texts, as PDFs. The other half of the Archive: the Archive
// is each document as it survived, the nearest thing to the primary
// source; a Book is a text set fresh from a named edition to be read. So
// a work can be on both shelves (The Life Power, the 1919 Thirty-Two
// Paths), and that is meant.
//
// Which books, and in what order, is src/lib/books.ts; what each one is
// comes from the books repository's catalog (src/lib/booksCatalog.ts).
// The PDFs are on pdf.rosicrucian.dev, so the links are plain <a>s and
// not LocaleLinks. A row is not one link, as an Archive row is, because a
// book has two PDFs: one for screens, one for printing.
//
// The same catalogue grid as the Archive (title, then the right-hand
// columns), so the two shelves read alike.

const GRID =
  'grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 sm:grid-cols-[minmax(0,1fr)_9rem]'

const PDF_LINK =
  'text-sm font-medium text-zinc-900 underline decoration-zinc-300 underline-offset-4 transition hover:decoration-zinc-900 dark:text-zinc-100 dark:decoration-zinc-600 dark:hover:decoration-zinc-100'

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
          <span>PDF</span>
        </div>
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {books.map((book) => (
            <li key={book.pdfs.print} className={`${GRID} py-3`}>
              <div className="space-y-0.5">
                <p className="font-medium text-zinc-900 dark:text-zinc-100">
                  {book.title}
                </p>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {book.author}
                </p>
              </div>
              <div className="flex gap-4">
                <a
                  href={book.screenUrl}
                  className={PDF_LINK}
                  aria-label={`${book.title}, PDF for screens`}
                >
                  Screen
                </a>
                <a
                  href={book.printUrl}
                  className={PDF_LINK}
                  aria-label={`${book.title}, PDF for printing`}
                >
                  Print
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}
