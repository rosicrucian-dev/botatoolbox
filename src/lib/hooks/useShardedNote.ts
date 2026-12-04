import { useCallback, useEffect, useState } from 'react'

import { type GematriaSourceId } from '@/content/data/gematria-sources'
import { fetchShardedNote } from '@/content/data/gematria-words'

// The text of a sharded note source (gematria-sources.ts: `sharded`) for one
// number, fetched from its hundred's file. Same states as useGematriaDict, so
// callers can show loading and offer a retry on failure.
export type ShardedNoteState =
  | { status: 'loading'; text: null }
  | { status: 'ready'; text: string | undefined }
  | { status: 'error'; text: null }

export function useShardedNote(
  id: GematriaSourceId,
  n: number,
): ShardedNoteState & { retry: () => void } {
  const [attempt, setAttempt] = useState(0)
  // The settled result, tagged with the request it answers: until the one
  // for the current number arrives, the number is loading.
  const key = `${id}:${n}:${attempt}`
  const [settled, setSettled] = useState<
    (ShardedNoteState & { key: string }) | null
  >(null)

  useEffect(() => {
    let alive = true
    fetchShardedNote(id, n)
      .then((text) => {
        if (alive) setSettled({ key, status: 'ready', text })
      })
      .catch(() => {
        if (alive) setSettled({ key, status: 'error', text: null })
      })
    return () => {
      alive = false
    }
  }, [id, n, key])

  const retry = useCallback(() => setAttempt((a) => a + 1), [])
  const state: ShardedNoteState =
    settled?.key === key
      ? settled.status === 'ready'
        ? { status: 'ready', text: settled.text }
        : { status: 'error', text: null }
      : { status: 'loading', text: null }
  return { ...state, retry }
}
