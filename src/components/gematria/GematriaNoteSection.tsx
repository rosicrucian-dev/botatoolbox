'use client'

import { type GematriaSource } from '@/content/data/gematria-sources'
import { type GematriaNumberEntry } from '@/content/data/gematria-words'
import { useShardedNote } from '@/lib/hooks/useShardedNote'

import { SourceTitle, SubSection } from './GematriaHeadings'
import { GematriaNumberRow } from './GematriaNumberRow'

// A number-keyed 'note' source (Paul Case's dictionaries): the source title,
// then a "Number N" sub-section holding the prose for this number. Long entries
// (the Gematria Notebooks) collapse behind "Show more". `onNumber` makes the
// prose's cross-references change the number in place (the dictionary).
export function GematriaNoteSection({
  label,
  text,
  number,
  onNumber,
}: {
  label: string
  text: string
  number: number
  onNumber?: (n: number) => void
}) {
  return (
    <section>
      <SourceTitle>{label}</SourceTitle>
      <div className="mt-3">
        <SubSection title={`Number ${number}`}>
          <GematriaNumberRow text={text} collapsible onNumber={onNumber} />
        </SubSection>
      </div>
    </section>
  )
}

// A note source's section for `number`, its text from the dictionary entry or,
// for a sharded source, fetched from its hundred's file. Renders nothing when
// the source has no text for the number.
export function GematriaNoteSource({
  source,
  entry,
  number,
  onNumber,
}: {
  source: GematriaSource
  entry: GematriaNumberEntry | undefined
  number: number
  onNumber?: (n: number) => void
}) {
  const inline = entry?.notes?.[source.id]
  if (inline) {
    return (
      <GematriaNoteSection
        label={source.label}
        text={inline}
        number={number}
        onNumber={onNumber}
      />
    )
  }
  if (!entry?.sharded?.includes(source.id)) return null
  return (
    <ShardedNoteSection source={source} number={number} onNumber={onNumber} />
  )
}

function ShardedNoteSection({
  source,
  number,
  onNumber,
}: {
  source: GematriaSource
  number: number
  onNumber?: (n: number) => void
}) {
  const { status, text, retry } = useShardedNote(source.id, number)
  if (status === 'ready') {
    return text ? (
      <GematriaNoteSection
        label={source.label}
        text={text}
        number={number}
        onNumber={onNumber}
      />
    ) : null
  }
  return (
    <section>
      <SourceTitle>{source.label}</SourceTitle>
      <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
        {status === 'loading' ? (
          <>Looking up&hellip;</>
        ) : (
          <>
            This entry failed to load.{' '}
            <button
              type="button"
              onClick={retry}
              className="font-medium text-zinc-900 underline underline-offset-2 dark:text-zinc-100"
            >
              Try again
            </button>
          </>
        )}
      </p>
    </section>
  )
}
