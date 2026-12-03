import { DataList } from '@/components/ui/DataList'
import {
  groupHref,
  seriesHref,
  seriesRuns,
  seriesSlug,
  type RecordingGroup,
} from '@/content/recordings'

const count = (n: number) => `${n} ${n === 1 ? 'recording' : 'recordings'}`

// A speaker's work, a row each with its count: the same list on
// /recordings (every speaker) and on /recordings/<speaker> (one), so the
// two cannot word or order it differently. A SERIES (seriesRuns) is one
// row, opening its own page, which lists every recording in it: Jason
// Lotterhand is his Holy Order of MANS lecture and the Thursday Night
// Tarot, at the level of Ann Davies's series.
export function RecordingGroupList({
  speaker,
  groups,
}: {
  speaker: string
  groups: ReadonlyArray<RecordingGroup>
}) {
  return (
    <DataList
      items={seriesRuns(groups)}
      getKey={(r) => (r.series ? seriesSlug(r.series) : r.groups[0].id)}
      getHref={(r) =>
        r.series
          ? seriesHref(speaker, seriesSlug(r.series))
          : groupHref(speaker, r.groups[0].id)
      }
      renderRow={(r) => (
        <>
          <span className="font-medium text-zinc-900 dark:text-zinc-100">
            {r.series ?? r.groups[0].title}
          </span>
          <span className="shrink-0 text-sm text-zinc-500 dark:text-zinc-400">
            {count(r.groups.reduce((n, g) => n + g.recordings.length, 0))}
          </span>
        </>
      )}
    />
  )
}
