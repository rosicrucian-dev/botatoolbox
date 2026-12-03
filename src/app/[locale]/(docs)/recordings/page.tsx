import { Button } from '@/components/catalyst/button'
import { PageToolbar } from '@/components/layout/PageToolbar'
import { SetBreadcrumbs } from '@/components/nav/Breadcrumbs'
import { RecordingGroupList } from '@/components/player/RecordingGroupList'
import { RecordingsSearch } from '@/components/search/RecordingsSearch'
import { TextLink } from '@/components/ui/TextLink'
import { t } from '@/content/messages'
import { getSpeakers, groupsOf, speakerHref } from '@/content/recordings'
import { toLocale } from '@/lib/locales'
import { localizedTitle, pageMetadata } from '@/lib/nav'
import { toolbarButtonSize } from '@/lib/toolbarButton'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const locale = toLocale((await params).locale)
  return pageMetadata(locale, {
    title: localizedTitle(locale, 'Recordings'),
    description: t(locale, 'meta./recordings.description'),
    path: '/recordings',
  })
}

// Every speaker's groups, under the speaker's name, from the shared
// recordings repository (content/recordings; src/content/recordings.ts).
// The transcripts are English only, so the locale changes nothing here.
export default function Recordings() {
  return (
    <article className="space-y-6">
      <SetBreadcrumbs items={[{ label: 'Recordings' }]} />
      <PageToolbar
        title="Recordings"
        // THE RADIO IS AN ACTION, NOT A ROW (November 2026). It was a
        // sidebar row of its own under Resources, and it belongs here:
        // the stream is BOTA NZ's broadcast of these very lectures, and
        // the archive below was captured from it. Not a row of the list,
        // because every row there is a series with a count and a page of
        // transcripts — a live stream has neither, and it would have sat
        // among them as a series with an empty count. A quiet button
        // beside Search says what it is: another way to hear this, now
        // rather than by the page.
        secondaryActions={
          <Button href="/radio" outline className={toolbarButtonSize}>
            Radio
          </Button>
        }
        primaryAction={<RecordingsSearch />}
      />
      <div
        role="note"
        className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800 dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-blue-200"
      >
        These recordings were transcribed using Whisper, and may contain errors.
        You can help correct any issues on{' '}
        <a
          href="https://github.com/rosicrucian-dev/recordings"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium underline underline-offset-2 hover:text-blue-600 dark:hover:text-blue-100"
        >
          GitHub
        </a>
        .
      </div>
      {/* One section per speaker, headed the way Files heads its
          sections; the name leads to the speaker's own page, which says
          who they were and where the recordings come from. */}
      {getSpeakers().map((speaker) => (
        <section key={speaker.id} className="space-y-3">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            <TextLink href={speakerHref(speaker.id)}>{speaker.name}</TextLink>
          </h2>
          <RecordingGroupList
            speaker={speaker.id}
            groups={groupsOf(speaker.id)}
          />
        </section>
      ))}
    </article>
  )
}
