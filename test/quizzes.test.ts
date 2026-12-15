// The Memorization quizzes (src/lib/quizzes.ts): every table's quizzes
// build from the table's own data, every card's answer can be picked,
// every card shows the table's FIRST column, and every quiz and table
// is reachable from the Quiz menu on the table's own page.
// Ported from the Hermetic Order of Atlantis's test/quizzes.test.ts.
//
//   npm test

import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'

import {
  getAstrology,
  getMinorArcana,
  getStages,
  getTarot,
} from '../src/content/data/index.ts'
import { minorImage } from '../src/content/data/tarot-images.ts'
import { MINOR_STYLES } from '../src/content/data/tarot-styles.ts'
import { letters, letterType } from '../src/lib/hebrew.ts'
import { DEFAULT_LOCALE, LOCALES } from '../src/lib/locales.ts'
import { quizHref } from '../src/lib/memorization.ts'
import { getQuizTables } from '../src/lib/quizzes.ts'
import { tables as rawTables } from '../src/lib/tables.ts'

const tables = getQuizTables(DEFAULT_LOCALE)
const all = tables.flatMap((t) => t.quizzes.map((q) => ({ table: t, q })))
const find = (table: string, quiz: string) =>
  all.find((x) => x.table.slug === table && x.q.slug === quiz)!.q

test('the quizzes, by table, in the tables’ own order', () => {
  assert.deepEqual(
    tables.map((t) => [t.slug, t.quizzes.map((q) => q.slug)]),
    [
      [
        'major-arcana',
        [
          'letter',
          'astrology',
          'color',
          'note',
          'alchemy',
          'intelligence',
          'power',
          'human-faculty',
        ],
      ],
      ['minor-arcana', ['all', 'wands', 'cups', 'swords', 'pentacles']],
      ['hebrew', ['name', 'transliteration', 'meaning', 'value', 'type']],
      [
        'principles',
        ['principle', 'guna', 'element', 'color', 'consciousness', 'nature'],
      ],
      [
        'phases',
        [
          'element',
          'tattva',
          'sense',
          'letter',
          'quality',
          'action',
          'relating-to',
          'elementals',
          'kerub',
          'compound',
        ],
      ],
      [
        'forces',
        ['force', 'power', 'opposites', 'metal', 'center', 'angel', 'church'],
      ],
      ['channels', ['channel', 'stage', 'process', 'key', 'body', 'number']],
      ['sephiroth', ['meaning', 'astrological', 'number']],
      ['grades', ['sephirah', 'intelligence']],
      ['three-veils', ['meaning']],
      ['four-worlds', ['principle', 'element']],
      [
        'signs',
        [
          'sign',
          'ruler',
          'exaltation',
          'description',
          'quality',
          'alchemy',
          'color',
          'opposite',
        ],
      ],
      ['planets', ['planet', 'rules', 'exaltation', 'alchemy', 'color']],
      ['houses', ['definition']],
      ['numerology', ['meaning']],
    ],
  )
})

test('every table has its quizzes, in the tables order', () => {
  assert.deepEqual(
    tables.map((t) => t.href),
    rawTables.map((t) => t.href),
  )
})

test('every card has an answer that is among the choices', () => {
  for (const { table, q } of all) {
    const where = `${table.slug}/${q.slug}`
    assert.ok(q.items.length >= 2, `${where}: a quiz of fewer than two cards`)
    assert.equal(new Set(q.items.map((i) => i.key)).size, q.items.length, where)
    assert.equal(new Set(q.options).size, q.options.length, where)
    for (const item of q.items) {
      for (const a of [item.answer, ...(item.also ?? [])]) {
        assert.ok(a, `${where} ${item.key}: no answer`)
        assert.ok(q.options.includes(a), `${where} ${item.key}: ${a}`)
      }
    }
  }
  const sizes = Object.fromEntries(
    all.map(({ table, q }) => [`${table.slug}/${q.slug}`, q.items.length]),
  )
  assert.equal(sizes['major-arcana/letter'], 22)
  assert.equal(sizes['minor-arcana/wands'], 14)
  assert.equal(sizes['minor-arcana/all'], 56)
  assert.equal(sizes['hebrew/type'], 22)
  // Only the signs with an exaltation.
  assert.equal(sizes['signs/ruler'], 12)
  assert.equal(sizes['signs/exaltation'], 7)
  // Ten planets, but Pluto rules nothing and the three outer are exalted
  // nowhere: a quiz is only as long as the column it asks.
  assert.equal(sizes['planets/planet'], 10)
  assert.equal(sizes['planets/rules'], 9)
  assert.equal(sizes['planets/exaltation'], 7)
  assert.equal(sizes['forces/force'], 7)
  assert.equal(sizes['forces/center'], 7)
  assert.equal(sizes['forces/opposites'], 7)
  assert.equal(sizes['houses/definition'], 12)
  assert.equal(sizes['numerology/meaning'], 10)
  // Five rows, east and west in one table: the Western columns have
  // nothing for Spirit, so they are four cards where the rest are five.
  assert.equal(sizes['phases/element'], 5)
  assert.equal(sizes['phases/sense'], 5)
  assert.equal(sizes['phases/kerub'], 4)
  assert.equal(sizes['phases/quality'], 4)
  assert.equal(sizes['phases/compound'], 25)
  assert.equal(sizes['principles/guna'], 3)
  assert.equal(sizes['channels/stage'], 12)
  assert.equal(sizes['channels/key'], 12)
  assert.equal(sizes['sephiroth/meaning'], 10)
  // Eleven grades, but the Neophyte has neither.
  assert.equal(sizes['grades/sephirah'], 10)
  assert.equal(sizes['grades/intelligence'], 10)
  assert.equal(sizes['three-veils/meaning'], 3)
  assert.equal(sizes['four-worlds/element'], 4)
})

test('each card shows its table’s first column', () => {
  const kinds = Object.fromEntries(
    tables.map((t) => [
      t.slug,
      [...new Set(t.quizzes.flatMap((q) => q.items.map((i) => i.prompt.kind)))],
    ]),
  )
  assert.deepEqual(kinds, {
    'major-arcana': ['key'],
    'minor-arcana': ['minor'],
    hebrew: ['glyph'],
    principles: ['glyph'],
    // The tattva symbol, drawn: the one symbol all five rows have.
    phases: ['tattva'],
    forces: ['glyph'],
    channels: ['glyph'],
    // Keyed on a NAME, which is no sign and no card.
    sephiroth: ['word'],
    grades: ['word'],
    'three-veils': ['word'],
    'four-worlds': ['word'],
    signs: ['glyph'],
    planets: ['glyph'],
    houses: ['glyph'],
    numerology: ['glyph'],
  })

  // The Key and the minor card are the cards themselves.
  const { cardBySlug } = getTarot(DEFAULT_LOCALE)
  for (const item of find('major-arcana', 'letter').items) {
    assert.equal(item.prompt.kind === 'key' && item.prompt.slug, item.key)
    assert.ok(cardBySlug[item.key], item.key)
  }
  const { minorBySlug } = getMinorArcana(DEFAULT_LOCALE)
  for (const item of find('minor-arcana', 'all').items)
    assert.ok(minorBySlug[item.key], item.key)

  // A symbol table's glyph is the row's glyph; the quiz that asks for
  // the row's name shows the glyph alone.
  const { signBySlug, planetBySlug } = getAstrology(DEFAULT_LOCALE)
  const glyphOf: Record<string, (key: string) => string | undefined> = {
    signs: (k) => signBySlug[k]?.glyph,
    planets: (k) => planetBySlug[k]?.glyph,
    forces: (k) => planetBySlug[k]?.glyph,
    channels: (k) => signBySlug[k]?.glyph,
  }
  for (const [id, glyph] of Object.entries(glyphOf)) {
    const table = tables.find((t) => t.slug === id)!
    for (const q of table.quizzes)
      for (const item of q.items) {
        assert.ok(item.prompt.kind === 'glyph', `${id}/${q.slug}`)
        if (item.prompt.kind !== 'glyph') continue
        const expected = glyph(item.key)!
        assert.ok(expected, `${id}/${q.slug} ${item.key}`)
        assert.equal(
          item.prompt.glyph.replace('︎', ''),
          expected.replace('︎', ''),
        )
      }
    assert.ok(
      table.quizzes[0].items.every(
        (i) => i.prompt.kind === 'glyph' && !i.prompt.caption,
      ),
      `${id}: the naming quiz carries the name`,
    )
  }
  const principles = tables.find((t) => t.slug === 'principles')!
  assert.ok(
    principles.quizzes[0].items.every(
      (i) => i.prompt.kind === 'glyph' && !i.prompt.caption,
    ),
  )
  // The Five Phases' two naming quizzes (Element, Tattva) show the
  // symbol alone; the rest carry the element under it.
  const phases = tables.find((t) => t.slug === 'phases')!
  for (const q of phases.quizzes)
    for (const item of q.items)
      if (item.prompt.kind === 'tattva')
        assert.equal(
          !!item.prompt.caption,
          !['element', 'tattva', 'compound'].includes(q.slug),
          `phases/${q.slug} ${item.key}`,
        )
})

test('the Hebrew quizzes show the letter, named except where the name is asked', () => {
  const hebrew = tables.find((t) => t.slug === 'hebrew')!
  const { cardBySlug } = getTarot(DEFAULT_LOCALE)
  for (const q of hebrew.quizzes) {
    for (const item of q.items) {
      assert.equal(item.prompt.kind, 'glyph')
      if (item.prompt.kind !== 'glyph') continue
      const letter = cardBySlug[item.key].letter
      assert.equal(item.prompt.glyph, letters[letter].glyph, item.key)
      assert.equal(item.prompt.hebrew, true)
      assert.equal(item.prompt.caption, q.slug === 'name' ? undefined : letter)
    }
  }
})

test('letter types: three Mothers, seven Doubles, twelve Singles', () => {
  const names = Object.keys(letters)
  const count = (type: string) =>
    names.filter((n) => letterType(n) === type).length
  assert.deepEqual(
    [count('Mother'), count('Double'), count('Single')],
    [3, 7, 12],
  )
})

test('a planet rules what the sign it rules says it does', () => {
  const rules = find('planets', 'rules')
  const ruler = find('signs', 'ruler')
  const caption = (i: (typeof rules.items)[number]) =>
    i.prompt.kind === 'glyph' ? i.prompt.caption : ''
  const planetOf = new Map(
    ruler.items.map((i) => [caption(i), [i.answer, ...(i.also ?? [])]]),
  )
  for (const item of rules.items)
    for (const sign of [item.answer, ...(item.also ?? [])])
      assert.ok(
        planetOf.get(sign)?.includes(caption(item)!),
        `${caption(item)} / ${sign}`,
      )
})

test('the Sephiroth are numbered from Kether down', () => {
  const of = new Map(
    find('sephiroth', 'number').items.map((i) => [i.key, i.answer]),
  )
  assert.equal(of.get('kether'), '1')
  assert.equal(of.get('malkuth'), '10')
  assert.equal(of.size, 10)
})

test('opposite signs pair up', () => {
  const opposite = find('signs', 'opposite')
  const of = new Map(
    opposite.items.map((i) => [
      i.prompt.kind === 'glyph' ? i.prompt.caption : '',
      i.answer,
    ]),
  )
  assert.equal(of.get('Aries'), 'Libra')
  for (const [sign, other] of of) assert.equal(of.get(other), sign)
})

test('a channel’s Key is the Key of its sign, and the twelve run in order', () => {
  const { astrologySigns, signBySlug } = getAstrology(DEFAULT_LOCALE)
  const { cardByLetter } = getTarot(DEFAULT_LOCALE)
  assert.deepEqual(
    getStages(DEFAULT_LOCALE).stages.map((x) => x.sign),
    astrologySigns.map((s) => s.slug),
  )
  for (const item of find('channels', 'key').items) {
    const key = cardByLetter[signBySlug[item.key].letter]
    assert.equal(item.answer, `${key.num}. ${key.name}`, item.key)
  }
})

test('every locale builds the same quizzes over the same cards', () => {
  const shape = (locale: (typeof LOCALES)[number]) =>
    getQuizTables(locale).map((t) => [
      t.slug,
      t.quizzes.map((q) => [q.slug, q.items.map((i) => i.key)]),
    ])
  for (const locale of LOCALES)
    assert.deepEqual(shape(locale), shape(DEFAULT_LOCALE), locale)
})

test('every quiz has its page, and every table page has its Quiz menu', () => {
  const docs = join(process.cwd(), 'src/app/[locale]/(docs)')
  assert.ok(
    existsSync(join(docs, 'memorization/quizzes/[table]/[quiz]/page.tsx')),
  )
  const hrefs = all.map(({ table, q }) => quizHref(table.slug, q.slug))
  assert.equal(new Set(hrefs).size, hrefs.length)
  for (const href of hrefs)
    assert.match(href, /^\/memorization\/quizzes\/[a-z-]+\/[a-z-]+$/)
  for (const table of tables) {
    const source = readFileSync(
      join(docs, ...table.href.split('/').filter(Boolean), 'page.tsx'),
      'utf8',
    )
    // The menu beside the heading (13 December 2026): TableHeading
    // finds the table's quizzes by this href.
    assert.ok(
      source.includes(`href="${table.href}"`) &&
        source.includes('<TableHeading'),
      `${table.href} has no Quiz menu`,
    )
  }
})

// The Minor Arcana quizzes ask for the key word, and the AI Render cards
// print it at their foot: the quiz shows the same card without it
// (`plain`, src/content/data/tarot-styles.ts). Every other page keeps it,
// and a style with no plain copy is shown as it is.
test('a minor card in a quiz is the copy without its key word', () => {
  for (const style of MINOR_STYLES) {
    const shown = minorImage({ slug: '3-wands' }, style.id, true)
    assert.equal(
      shown,
      `/tarot/minor/${style.plain ? `${style.id}-plain` : style.id}/3-wands.jpg`,
    )
    assert.ok(existsSync(join('public', shown)), shown)
    assert.equal(
      minorImage({ slug: '3-wands' }, style.id),
      `/tarot/minor/${style.id}/3-wands.jpg`,
    )
  }
  assert.ok(MINOR_STYLES.some((s) => s.plain))
})
