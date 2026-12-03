// The slug rule Ann Davies's recordings were named by. It named the slugs
// and audio paths her transcripts carry in the shared recordings repository
// (content/recordings) and the R2 objects her audio was uploaded as; the
// generator that used it beside stage-r2-audio.ts is retired (December 2026),
// so stage-r2-audio.ts now checks what it stages against the repository.

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’.]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
