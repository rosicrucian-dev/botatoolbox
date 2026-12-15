'use client'

import {
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from '@headlessui/react'
import clsx from 'clsx'
import { useState, useSyncExternalStore } from 'react'

import { Button } from '@/components/catalyst/button'
import { MajorImage, MinorImage } from '@/components/tarot/CardImage'
import { TattvaSymbol } from '@/components/tattva/TattvaSymbol'
import { useT } from '@/content/messages/useT'
import type { Quiz, QuizItem, QuizPrompt } from '@/lib/quizzes'

// A quiz, going over a table's column (src/lib/quizzes.ts): the cards
// shuffled and dealt one at a time; pick the answer from the list (type
// to narrow it) or Show it. A card missed or shown comes back a few
// cards later. At the end of the round: how many were right the first
// time, the ones missed, and Again or just the missed ones. NOTHING IS
// SCORED OR SAVED — the round's count is gone with the page, because a
// quiz is for going over, again, not for keeping a mark.
//
// Ported from the Hermetic Order of Atlantis's quiz player, restyled in
// this site's Catalyst and zinc.

/** Cards between a miss and its return. */
const GAP = 3

interface Run {
  queue: ReadonlyArray<string>
  pos: number
  /** Missed or shown at least once this round, in order. */
  missed: ReadonlyArray<string>
  size: number
}

interface Answer {
  given: string
  right: boolean
  shown: boolean
}

function shuffle<T>(items: ReadonlyArray<T>): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const newRun = (keys: ReadonlyArray<string>): Run => ({
  queue: shuffle(keys),
  pos: 0,
  missed: [],
  size: keys.length,
})

// The order is random, so it is dealt in the browser only: the exported
// HTML holds the space the card will take and nothing else.
const noop = () => () => {}

// Every non-image prompt sits in the same frame, so the answer box
// beside it does not move from one quiz to the next.
const FRAME =
  'flex h-56 w-44 flex-col items-center justify-center gap-3 rounded-lg px-4 text-center ring-1 ring-zinc-950/10 sm:h-64 sm:w-52 dark:ring-white/10'
const CAPTION = 'text-sm/6 text-zinc-600 dark:text-zinc-400'

function Prompt({ prompt }: { prompt: QuizPrompt }) {
  if (prompt.kind === 'key') {
    return (
      <div className="w-44 sm:w-52">
        <MajorImage
          card={prompt}
          alt={prompt.name}
          className="w-full rounded-sm"
        />
      </div>
    )
  }
  if (prompt.kind === 'minor') {
    return (
      <div className="w-40 sm:w-48">
        <MinorImage
          card={prompt}
          plain
          alt={prompt.name}
          className="w-full rounded-sm"
        />
      </div>
    )
  }
  // A name: large enough to be the thing looked at, small enough that
  // "Atziluth" fits the frame on one line.
  if (prompt.kind === 'word') {
    return (
      <div className={FRAME}>
        <span className="text-3xl/tight font-medium text-zinc-950 dark:text-white">
          {prompt.word}
        </span>
        {prompt.caption && <span className={CAPTION}>{prompt.caption}</span>}
      </div>
    )
  }
  // A tattva, drawn. The field behind it is WHITE IN EITHER THEME, as on
  // the Five Phases table: the colours are the tradition's, drawn to be
  // seen on a card.
  if (prompt.kind === 'tattva') {
    return (
      <div className={FRAME}>
        <span className="block h-28 w-28 rounded-md bg-white p-2 sm:h-32 sm:w-32">
          <TattvaSymbol main={prompt.main} sub={prompt.sub} />
        </span>
        {prompt.caption && <span className={CAPTION}>{prompt.caption}</span>}
      </div>
    )
  }
  return (
    <div className={FRAME}>
      <span
        lang={prompt.hebrew ? 'he' : undefined}
        dir={prompt.hebrew ? 'rtl' : undefined}
        className="text-8xl/none text-zinc-950 dark:text-white"
      >
        {prompt.glyph}
      </span>
      {prompt.caption && <span className={CAPTION}>{prompt.caption}</span>}
    </div>
  )
}

function AnswerBox({
  quiz,
  answer,
  onPick,
}: {
  quiz: Quiz
  answer: Answer | null
  onPick: (given: string) => void
}) {
  const { t } = useT()
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  // NOTHING UNTIL THE FIRST CHARACTER. A quiz asks the reader to RECALL
  // the answer; a list of every answer offered the moment the field is
  // tapped turns that into recognition, which is a different and much
  // easier thing. So the field opens empty, and the list is what narrows
  // a recalled word down to the one the table uses.
  const options = q
    ? quiz.options.filter((o) => o.toLowerCase().includes(q))
    : []
  return (
    <Combobox
      value={answer?.given ?? null}
      onChange={(v: string | null) => v && onPick(v)}
      disabled={answer !== null}
    >
      <ComboboxInput
        autoFocus
        aria-label={quiz.title}
        placeholder={t('quiz.typeToSearch')}
        autoComplete="off"
        displayValue={(v: string | null) => v ?? ''}
        onChange={(e) => setQuery(e.target.value)}
        className={clsx(
          'block w-full rounded-lg bg-transparent px-3 py-2 text-base/6 text-zinc-950 ring-1 outline-none placeholder:text-zinc-500 focus:ring-2 sm:text-sm/6 dark:bg-white/5 dark:text-white',
          !answer
            ? 'ring-zinc-950/10 focus:ring-zinc-950 dark:ring-white/10 dark:focus:ring-white'
            : // Shown, not answered: the field now holds the answer, and a
              // green ring round it would say the reader produced it.
              answer.shown
              ? 'ring-zinc-950/20 dark:ring-white/20'
              : answer.right
                ? 'ring-2 ring-emerald-600 dark:ring-emerald-500'
                : 'ring-2 ring-red-600 dark:ring-red-500',
        )}
      />
      <ComboboxOptions
        anchor="bottom start"
        className="z-50 mt-1 max-h-64 w-(--input-width) overflow-y-auto rounded-lg bg-white p-1 text-sm shadow-lg ring-1 ring-zinc-950/10 empty:invisible dark:bg-zinc-900 dark:ring-white/10"
      >
        {options.map((o) => (
          <ComboboxOption
            key={o}
            value={o}
            className="cursor-default rounded-md px-2 py-1.5 text-zinc-700 select-none data-focus:bg-zinc-950/5 dark:text-zinc-300 dark:data-focus:bg-white/5"
          >
            {o}
          </ComboboxOption>
        ))}
      </ComboboxOptions>
    </Combobox>
  )
}

export function QuizClient({ quiz }: { quiz: Quiz }) {
  const { t } = useT()
  const byKey = new Map(quiz.items.map((i) => [i.key, i]))
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  )
  const [run, setRun] = useState(() => newRun(quiz.items.map((i) => i.key)))
  const [answer, setAnswer] = useState<Answer | null>(null)
  if (!mounted) return <div className="h-72" />

  const start = (keys: ReadonlyArray<string>) => {
    setRun(newRun(keys))
    setAnswer(null)
  }

  if (run.pos >= run.queue.length) {
    const right = run.size - run.missed.length
    return (
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            {t('quiz.roundDone')}
          </h2>
          <p className="text-base/7 text-zinc-600 dark:text-zinc-400">
            {right === run.size
              ? `${t('quiz.all')} ${run.size} ${t('quiz.rightFirstTime')}`
              : `${right} ${t('quiz.of')} ${run.size} ${t('quiz.rightFirstTime')}`}
          </p>
        </div>
        {run.missed.length > 0 && (
          <ul className="divide-y divide-zinc-200 border-y border-zinc-200 text-sm/6 dark:divide-zinc-800 dark:border-zinc-800">
            {run.missed.map((k) => {
              const item = byKey.get(k)!
              return (
                <li key={k} className="flex justify-between gap-6 py-2">
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {item.label}
                  </span>
                  <span className="text-right text-zinc-600 dark:text-zinc-400">
                    {[item.answer, ...(item.also ?? [])].join(', ')}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            autoFocus
            onClick={() => start(quiz.items.map((i) => i.key))}
          >
            {t('quiz.again')}
          </Button>
          {run.missed.length > 0 && run.missed.length < run.size && (
            <Button type="button" outline onClick={() => start(run.missed)}>
              {`${t('quiz.justMissed')} (${run.missed.length})`}
            </Button>
          )}
        </div>
      </div>
    )
  }

  const key = run.queue[run.pos]
  const item: QuizItem = byKey.get(key)!

  const settle = (a: Answer) => {
    setAnswer(a)
    if (a.right && !a.shown) return
    setRun((r) => {
      const queue = [...r.queue]
      queue.splice(Math.min(r.pos + 1 + GAP, queue.length), 0, key)
      return {
        ...r,
        queue,
        missed: r.missed.includes(key) ? r.missed : [...r.missed, key],
      }
    })
  }
  const pick = (given: string) =>
    settle({
      given,
      right: given === item.answer || (item.also ?? []).includes(given),
      shown: false,
    })
  const next = () => {
    setRun((r) => ({ ...r, pos: r.pos + 1 }))
    setAnswer(null)
  }

  return (
    <div className="space-y-6">
      <p className="text-sm/6 text-zinc-500 tabular-nums dark:text-zinc-400">
        {t('quiz.card')} {run.pos + 1} {t('quiz.of')} {run.queue.length}
        {run.missed.length > 0 && ` · ${run.missed.length} ${t('quiz.missed')}`}
      </p>
      <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-start">
        <Prompt prompt={item.prompt} />
        <div key={run.pos} className="w-full max-w-sm space-y-4">
          <label className="block text-xs/5 font-semibold tracking-wide text-zinc-700 uppercase dark:text-zinc-300">
            {quiz.title}
          </label>
          <AnswerBox quiz={quiz} answer={answer} onPick={pick} />
          {answer === null ? (
            <Button
              type="button"
              outline
              onClick={() =>
                settle({ given: item.answer, right: true, shown: true })
              }
            >
              {t('quiz.show')}
            </Button>
          ) : (
            // THE BUTTON FIRST, THE VERDICT BESIDE IT. With the verdict
            // above, Next sat a line lower than the Show it replaced and
            // jumped on every card — differently for a verdict that
            // wrapped. Show and Next are the same size in the same place,
            // and the words move instead.
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Button type="button" autoFocus onClick={next}>
                {`${t('common.next')} →`}
              </Button>
              {/* Say only what the FIELD cannot. Show fills it with the
                  answer, so what is left to say is the other wordings the
                  table accepts; on a miss, the answer itself, since the
                  field holds what the reader picked instead. */}
              {(!answer.shown || item.also) && (
                <p
                  className={clsx(
                    'text-sm/6',
                    answer.right && !answer.shown
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-zinc-700 dark:text-zinc-300',
                  )}
                >
                  {answer.right && !answer.shown ? (
                    t('quiz.correct')
                  ) : answer.shown ? (
                    <>
                      {t('quiz.also')} {item.also?.join(', ')}.
                    </>
                  ) : (
                    <>
                      {t('quiz.incorrect')}{' '}
                      <span className="font-semibold text-zinc-950 dark:text-white">
                        {item.answer}
                      </span>
                      {item.also &&
                        ` (${t('quiz.or')} ${item.also.join(', ')})`}
                      .
                    </>
                  )}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
