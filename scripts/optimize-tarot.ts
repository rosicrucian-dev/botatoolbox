import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

// Re-encodes the Traditional Major Arcana originals into compressed JPEGs +
// smaller thumbnail variants for the public asset tree. The Minors are
// not made here: their one style, AI Render, is written by ../tarot-studio
// (docs/architecture.md), and the colored Minor set this script also
// encoded was withdrawn on 29 November 2026. Reads from
// `tarot-originals/` (committed source-of-truth) and writes into
// `public/tarot/`. Idempotent; safe to re-run.
//
// Compression settings were picked by comparing q=70/80/85/90 on
// representative cards: q=85 was the lowest where banding disappears
// in the solid-color backgrounds. mozjpeg shaves another ~5-10% off at
// the same visual quality. Thumbnail width is half the largest
// displayed size (max-w-[280px]) for retina sharpness.

const ROOT = path.resolve(import.meta.dirname, '..')

const FULL_QUALITY = 85
const THUMB_QUALITY = 85
const THUMB_WIDTH = 362

// ---- majors --------------------------------------------------------
// The `major` originals are the "Traditional" art style. Other major styles
// (e.g. Modern) are managed outside this pipeline.
// Originals: tarot-originals/major/<num>-<slug>.jpg
// Outputs:   public/tarot/major/traditional/<num>-<slug>.jpg
//          + public/tarot/major/traditional/thumbs/<num>-<slug>.jpg
const MAJOR_SRC = path.join(ROOT, 'tarot-originals/major')
const MAJOR_OUT_FULL = path.join(ROOT, 'public/tarot/major/traditional')
const MAJOR_OUT_THUMBS = path.join(
  ROOT,
  'public/tarot/major/traditional/thumbs',
)

async function encodeFull(src: string, dest: string) {
  await sharp(src)
    .jpeg({ quality: FULL_QUALITY, progressive: true, mozjpeg: true })
    .toFile(dest)
}

async function encodeThumb(src: string, dest: string) {
  await sharp(src)
    .resize({ width: THUMB_WIDTH })
    .jpeg({ quality: THUMB_QUALITY, progressive: true, mozjpeg: true })
    .toFile(dest)
}

async function optimizeMajors() {
  await fs.mkdir(MAJOR_OUT_FULL, { recursive: true })
  await fs.mkdir(MAJOR_OUT_THUMBS, { recursive: true })

  const files = (await fs.readdir(MAJOR_SRC))
    .filter((f) => f.endsWith('.jpg'))
    .sort()

  console.log(`\n=== Major Arcana (${files.length} cards) ===`)
  let totalSrc = 0
  let totalFull = 0
  let totalThumb = 0

  for (const file of files) {
    const src = path.join(MAJOR_SRC, file)
    const fullDest = path.join(MAJOR_OUT_FULL, file)
    const thumbDest = path.join(MAJOR_OUT_THUMBS, file)

    await encodeFull(src, fullDest)
    await encodeThumb(src, thumbDest)

    const [srcStat, fullStat, thumbStat] = await Promise.all([
      fs.stat(src),
      fs.stat(fullDest),
      fs.stat(thumbDest),
    ])
    totalSrc += srcStat.size
    totalFull += fullStat.size
    totalThumb += thumbStat.size
    console.log(
      `${file.padEnd(38)} ${kb(srcStat.size).padStart(7)} → full ${kb(fullStat.size).padStart(7)}  thumb ${kb(thumbStat.size).padStart(6)}`,
    )
  }

  summarize('majors', totalSrc, totalFull, totalThumb)
}

function summarize(name: string, src: number, full: number, thumb: number) {
  console.log()
  console.log(`originals (${name}): ${mb(src)}`)
  console.log(
    `full q${FULL_QUALITY}:  ${mb(full)}  (${pct(full, src)} of originals)`,
  )
  console.log(
    `thumbs (${THUMB_WIDTH}w q${THUMB_QUALITY}): ${mb(thumb)}  (${pct(thumb, src)} of originals)`,
  )
}

function kb(n: number) {
  return `${(n / 1024).toFixed(0)} KB`
}
function mb(n: number) {
  return `${(n / 1024 / 1024).toFixed(2)} MB`
}
function pct(n: number, d: number) {
  return `${((n / d) * 100).toFixed(0)}%`
}

async function main() {
  await optimizeMajors()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
