// THE QUIZZES, the first practice of Memorization (2 December 2026).
// Each asks one column of a correspondence table the other way round —
// the Key, recall its letter; the sign, recall its ruler — and each is
// BUILT FROM THE TABLE'S OWN DATA, read through the same accessors the
// table's page reads, so a row corrected in content/data/ corrects its
// quiz with it. Nothing is typed out twice.
//
// Ported from the Hermetic Order of Atlantis (its src/lib/study/
// quizzes.ts), whose rules this keeps:
//
//   - A QUIZ IS KEYED ON ITS TABLE'S FIRST COLUMN. The card shows what
//     the table's first column shows — the symbol for Signs, Planets,
//     the Five Phases (the tattva, drawn) and the Three Principles; the
//     name for the Qabalah tables (`word`); the Key, the minor card, the
//     letter, the number — and the quiz that asks for that column's own
//     name shows it alone, with no caption to give the answer away.
//   - A row with nothing in the column asked is left out, so a quiz is
//     only as long as its column (Pluto rules nothing; Spirit has no
//     kerub; the Neophyte no Sephirah).
//   - Nothing is scored or saved: a quiz is for going over, again.
//
// The quiz chrome (the card, the answer box, the round) is the client
// component beside the quiz route; this file is server-only, since it
// reads the data barrel, and hands a quiz down as a plain object.
//
// The order is src/lib/tables.ts's — the tables, their headings and the
// table titles all come from there — so /memorization lists the quizzes
// as /correspondences lists the tables. Every table has its quizzes:
// a table added there without a builder here fails the build, loudly.

import {
  getAstrology,
  getChakras,
  getElements,
  getForces,
  getFourWorlds,
  getGrades,
  getGunas,
  getHouses,
  getMinorArcana,
  getNumerology,
  getPlanets,
  getSephiroth,
  getStages,
  getTarot,
  getTattvas,
  getThreeVeils,
  type TarotCard,
} from '@/content/data'
import { defineLocalized } from '@/content/data/localized'
import { letters, letterType } from '@/lib/hebrew'
import { type Locale } from '@/lib/locales'
import { tableSlug } from '@/lib/memorization'
import { getTables, TABLE_GROUPS, type TableGroup } from '@/lib/tables'
import {
  LETTER_OF_SENSE,
  SUB_ORDER,
  tattvaByKind,
  tattvas,
  type TattvaKind,
} from '@/lib/tattvas'

/** What a card of the quiz shows. */
export type QuizPrompt =
  | { kind: 'key'; num: number; slug: string; name: string }
  | { kind: 'minor'; slug: string; name: string }
  | {
      kind: 'glyph'
      glyph: string
      /** Shown under the glyph, unless the glyph is what is asked. */
      caption?: string
      hebrew?: boolean
    }
  /** A NAME, where the row has no symbol to show: a Sephirah, a Veil,
   *  a World, a Grade. Set large, but not glyph-large. */
  | { kind: 'word'; word: string; caption?: string }
  /** A tattva symbol, drawn (components/tattva/TattvaSymbol), with a
   *  sub-tattva inside it for the twenty-five compounds. */
  | { kind: 'tattva'; main: TattvaKind; sub?: TattvaKind; caption?: string }

export interface QuizItem {
  key: string
  /** The card in words, for the round's list of misses. */
  label: string
  prompt: QuizPrompt
  answer: string
  /** Also right (a sign with two rulers, a force with two readings). */
  also?: ReadonlyArray<string>
}

export interface Quiz {
  slug: string
  /** The column asked, e.g. "Ruler": the row's name and the box's label. */
  title: string
  items: ReadonlyArray<QuizItem>
  /** Every answer to pick from. */
  options: ReadonlyArray<string>
}

export interface QuizTable {
  /** The table's last path segment: its anchor and its URL segment. */
  slug: string
  /** The table's own page, under /correspondences. */
  href: string
  title: string
  group: TableGroup
  quizzes: ReadonlyArray<Quiz>
}

// Text presentation, not emoji: the zodiac and planet glyphs default to
// colour emoji on Apple platforms. signs.ts already appends it.
const TEXT_VS = '︎'
const asText = (glyph: string) =>
  glyph.endsWith(TEXT_VS) ? glyph : glyph + TEXT_VS

const sorted = (values: Iterable<string>, numeric = false) =>
  [...new Set(values)].sort(
    numeric ? (a, b) => Number(a) - Number(b) : undefined,
  )

function quiz(
  slug: string,
  title: string,
  items: ReadonlyArray<QuizItem>,
  opts: { options?: ReadonlyArray<string>; numeric?: boolean } = {},
): Quiz {
  return {
    slug,
    title,
    items,
    options:
      opts.options ??
      sorted(
        items.flatMap((i) => [i.answer, ...(i.also ?? [])]),
        opts.numeric,
      ),
  }
}

/** One row of a table: its key, its card, and the answers it gives. */
interface Row {
  key: string
  label: string
  prompt: QuizPrompt
}

// A quiz over rows: `answers` gives the answer and any other accepted
// wordings; a row with no answer drops out. `named: false` is the quiz
// that asks for the row's NAME, whose card must not carry it.
function rowsQuiz<T>(
  rows: ReadonlyArray<T>,
  row: (r: T, named: boolean) => Row,
) {
  return (
    slug: string,
    title: string,
    answers: (r: T, i: number) => ReadonlyArray<string | undefined | null>,
    opts: {
      named?: boolean
      options?: ReadonlyArray<string>
      numeric?: boolean
    } = {},
  ) =>
    quiz(
      slug,
      title,
      rows.flatMap((r, i) => {
        const [answer, ...also] = answers(r, i).filter((a): a is string => !!a)
        if (!answer) return []
        return [
          {
            ...row(r, opts.named !== false),
            answer,
            ...(also.length ? { also } : {}),
          },
        ]
      }),
      opts,
    )
}

// A glyph table: the symbol with the row's name under it.
const glyphRow =
  <T extends { slug: string; name: string; glyph: string }>() =>
  (r: T, named: boolean): Row => ({
    key: r.slug,
    label: `${asText(r.glyph)} ${r.name}`,
    prompt: {
      kind: 'glyph',
      glyph: asText(r.glyph),
      caption: named ? r.name : undefined,
    },
  })

type Builder = (locale: Locale) => Quiz[]

// One builder per table, by the table's slug. Each reads what the
// table's page reads (src/app/[locale]/(docs)/correspondences/<slug>).
const BUILDERS: Record<string, Builder> = {
  'major-arcana': (locale) => {
    const { cards } = getTarot(locale)
    const major = rowsQuiz(cards, (k) => ({
      key: k.slug,
      label: `${k.num}. ${k.name}`,
      prompt: { kind: 'key', num: k.num, slug: k.slug, name: k.name },
    }))
    // The table shows the first four and the Intelligence; the Key's
    // own page (/tarot/<slug>) shows the rest, and all are the card's.
    // Its Path column is not asked, as the Hermetic Order's is not.
    return [
      major('letter', 'Letter', (k) => [k.letter]),
      major('astrology', 'Astrology', (k) => [k.astrology]),
      major('color', 'Color', (k) => [k.color]),
      major('note', 'Note', (k) => [k.note]),
      major('alchemy', 'Alchemy', (k) => [k.alchemy]),
      major('intelligence', 'Intelligence', (k) => [k.intelligence]),
      major('power', 'Power', (k) => [k.power]),
      major('human-faculty', 'Human Faculty', (k) => [k.human]),
    ]
  },

  'minor-arcana': (locale) => {
    const { suits, minorCards } = getMinorArcana(locale)
    const minor = (slug: string, title: string, suit?: string) =>
      rowsQuiz(
        minorCards.filter((c) => !suit || c.suit === suit),
        (c) => ({
          key: c.slug,
          label: `${c.num} of ${c.suit}`,
          prompt: {
            kind: 'minor',
            slug: c.slug,
            name: `${c.num} of ${c.suit}`,
          },
        }),
      )(slug, title, (c) => [c.keyword])
    return [
      ...suits.map((s) => minor(s.suit.toLowerCase(), s.suit, s.suit)),
      minor('all', 'All suits'),
    ]
  },

  // The letter's NAME stands under the glyph, as a sign's does under
  // its symbol — except in the quiz that asks for the name.
  hebrew: (locale) => {
    const { cards } = getTarot(locale)
    const hebrew = rowsQuiz(cards, (k: TarotCard, named) => ({
      key: k.slug,
      label: `${letters[k.letter]?.glyph ?? ''} ${k.letter}`,
      prompt: {
        kind: 'glyph',
        glyph: letters[k.letter]?.glyph ?? '',
        caption: named ? k.letter : undefined,
        hebrew: true,
      },
    }))
    return [
      hebrew('name', 'Name', (k) => [k.letter], { named: false }),
      hebrew('transliteration', 'Transliteration', (k) => [k.english]),
      hebrew('meaning', 'Meaning', (k) => [k.significance]),
      hebrew('value', 'Value', (k) => [String(k.gematria)], {
        numeric: true,
      }),
      hebrew('type', 'Type', (k) => [letterType(k.letter)], {
        options: ['Mother', 'Double', 'Single'],
      }),
    ]
  },

  // The Three Principles are captioned by the PRINCIPLE (Sulphur,
  // Mercury, Salt), which is what the table is named for.
  principles: (locale) => {
    const { gunas } = getGunas(locale)
    const principle = rowsQuiz(
      gunas.map((g) => ({ ...g, name: g.alchemy })),
      glyphRow(),
    )
    return [
      principle('principle', 'Principle', (g) => [g.alchemy], {
        named: false,
      }),
      principle('guna', 'Guna', (g) => [g.guna]),
      principle('element', 'Element', (g) => [g.element]),
      principle('color', 'Color', (g) => [g.color]),
      principle('consciousness', 'Consciousness', (g) => [g.consciousness]),
      principle('nature', 'Nature', (g) => [g.principle]),
    ]
  },

  // THE FIVE PHASES ARE ASKED ON THE TATTVA SYMBOL, the one symbol all
  // five rows have (the alchemical triangle exists for four). The four
  // Western columns have nothing for Spirit, so they are four cards.
  phases: (locale) => {
    const { tattvaRows } = getTattvas(locale)
    const { elements } = getElements(locale)
    const west = (kind: string) => elements.find((e) => e.slug === kind)
    const element = rowsQuiz(tattvaRows, (t, named) => ({
      key: t.kind,
      label: `${t.element} (${t.name})`,
      prompt: {
        kind: 'tattva',
        main: t.kind as TattvaKind,
        caption: named ? t.element : undefined,
      },
    }))
    // THE TWENTY-FIVE, named as the table's own grid names them ("Water
    // of Fire": the sub first, as a card is read).
    const compounds = tattvas.flatMap((main) =>
      SUB_ORDER.map((sub) => ({
        key: `${sub}-of-${main.kind}`,
        name: `${tattvaByKind[sub].english} of ${main.english}`,
        main: main.kind,
        sub,
      })),
    )
    return [
      element('element', 'Element', (t) => [t.element], { named: false }),
      element('tattva', 'Tattva', (t) => [t.name], { named: false }),
      element('sense', 'Sense', (t) => [t.sense]),
      element('letter', 'Letter', (t) => [LETTER_OF_SENSE[t.sense]]),
      element('quality', 'Quality', (t) => [west(t.kind)?.quality]),
      element('action', 'Action', (t) => [t.quality]),
      element('relating-to', 'Relating to', (t) => [west(t.kind)?.relatingTo]),
      element('elementals', 'Elementals', (t) => [west(t.kind)?.spirit]),
      element('kerub', 'Kerub', (t) => [west(t.kind)?.kerub]),
      rowsQuiz(compounds, (c) => ({
        key: c.key,
        label: c.name,
        prompt: { kind: 'tattva', main: c.main, sub: c.sub },
      }))('compound', 'Compound', (c) => [c.name]),
    ]
  },

  // THE SEVEN FORCES: the same seven as Planets, read as the Work's.
  // Two are printed with a second reading beside them, and both are
  // right, so the choices hold all nine.
  forces: (locale) => {
    const { forces } = getForces(locale)
    const { planetBySlug } = getAstrology(locale)
    const { chakras } = getChakras(locale)
    const { cardByLetter } = getTarot(locale)
    const rows = forces.map((f) => ({
      ...f,
      planet: planetBySlug[f.slug],
      star: chakras.find((c) => c.planet === f.slug),
    }))
    const force = rowsQuiz(
      rows.map((r) => ({ ...r, name: r.planet.name, glyph: r.planet.glyph })),
      glyphRow(),
    )
    return [
      force('force', 'Force', (r) => [r.planet.name], { named: false }),
      force('power', 'Power', (r) => [cardByLetter[r.planet.letter]?.power]),
      force('opposites', 'Pair of opposites', (r) => [
        r.opposites,
        r.alsoOpposites,
      ]),
      force('metal', 'Metal', (r) => [r.star?.metal]),
      force('center', 'Center', (r) => [r.star?.chakra]),
      force('angel', 'Angel', (r) => [r.star?.angel]),
      force('church', 'Church', (r) => [r.star?.church]),
    ]
  },

  // THE TWELVE CHANNELS are keyed on the sign's glyph: a channel is
  // where the one force works, the stage the work done there. The Key
  // is DERIVED (a sign has a letter, a letter a Key), as on the page.
  channels: (locale) => {
    const { stages } = getStages(locale)
    const { signBySlug } = getAstrology(locale)
    const { cards, cardByLetter } = getTarot(locale)
    const rows = stages.flatMap((x) => {
      const sign = signBySlug[x.sign]
      return sign ? [{ ...x, sign }] : []
    })
    const keyName = (k?: TarotCard) => (k ? `${k.num}. ${k.name}` : undefined)
    const stage = rowsQuiz(rows, (x, named) => ({
      key: x.sign.slug,
      label: `${x.sign.name} (${x.name})`,
      prompt: {
        kind: 'glyph',
        glyph: asText(x.sign.glyph),
        caption: named ? x.sign.name : undefined,
      },
    }))
    return [
      stage('channel', 'Channel', (x) => [x.sign.name], { named: false }),
      stage('stage', 'Stage', (x) => [x.name]),
      stage('process', 'Process', (x) => [x.process]),
      // All 22 Keys to choose from, not only the twelve a sign carries.
      stage('key', 'Key', (x) => [keyName(cardByLetter[x.sign.letter])], {
        options: cards.map((k) => keyName(k)!),
      }),
      stage('body', 'Body', (x) => [x.sign.bodyPart]),
      stage('number', 'Number', (_, i) => [String(i + 1)], { numeric: true }),
    ]
  },

  // A Sephirah is shown by its Hebrew name with the transliteration
  // under it, as the table prints the pair. The data lists them Malkuth
  // first and the page Kether first, so the number is the page's.
  sephiroth: (locale) => {
    const { sephiroth } = getSephiroth(locale)
    const sephirah = rowsQuiz([...sephiroth].reverse(), (s) => ({
      key: s.slug,
      label: s.hebrewName,
      prompt: { kind: 'word', word: s.hebrewName, caption: s.hebrewRoman },
    }))
    return [
      sephirah('meaning', 'Meaning', (s) => [s.name]),
      sephirah('astrological', 'Astrological', (s) => [s.astrological]),
      sephirah('number', 'Number', (_, i) => [String(i + 1)], {
        numeric: true,
      }),
    ]
  },

  // A grade is named by its title with its number under it; the
  // Neophyte has no Sephirah and no Intelligence, so both are ten cards.
  grades: (locale) => {
    const { grades } = getGrades(locale)
    const { sephirahBySlug } = getSephiroth(locale)
    const grade = rowsQuiz(grades, (g) => ({
      key: g.slug,
      label: `${g.name} ${g.gradeNumber}`,
      prompt: { kind: 'word', word: g.name, caption: g.gradeNumber },
    }))
    return [
      grade('sephirah', 'Sephirah', (g) => [
        g.sephirah ? sephirahBySlug[g.sephirah]?.hebrewName : undefined,
      ]),
      grade('intelligence', 'Intelligence', (g) => [g.intelligenceName]),
    ]
  },

  'three-veils': (locale) => {
    const { threeVeils } = getThreeVeils(locale)
    return [
      rowsQuiz(threeVeils, (v) => ({
        key: String(v.num),
        label: v.name,
        prompt: { kind: 'word', word: v.name },
      }))('meaning', 'Meaning', (v) => [v.meaning]),
    ]
  },

  'four-worlds': (locale) => {
    const { fourWorlds } = getFourWorlds(locale)
    const world = rowsQuiz(fourWorlds, (w) => ({
      key: w.slug,
      label: w.world,
      prompt: { kind: 'word', word: w.world },
    }))
    return [
      world('principle', 'Principle', (w) => [w.principle]),
      world('element', 'Element', (w) => [w.element]),
    ]
  },

  signs: (locale) => {
    const { astrologySigns: signs, planetBySlug } = getAstrology(locale)
    const planetOptions = sorted(
      getPlanets(locale).planets.map((p) => planetBySlug[p.slug].name),
    )
    const planetName = (slug: string) => planetBySlug[slug]?.name
    const sign = rowsQuiz(signs, glyphRow())
    return [
      sign('sign', 'Sign', (s) => [s.name], { named: false }),
      sign('ruler', 'Ruler', (s) => s.rulers.map(planetName), {
        options: planetOptions,
      }),
      sign(
        'exaltation',
        'Exaltation',
        (s) => [s.exaltedBy ? planetName(s.exaltedBy) : undefined],
        { options: planetOptions },
      ),
      sign('description', 'Description', (s) => [s.symbol]),
      sign('quality', 'Quality', (s) => [s.quality]),
      sign('alchemy', 'Alchemy', (s) => [s.alchemicalStage]),
      sign('color', 'Color', (s) => [s.color]),
      // The sign opposite: six on, round the twelve.
      sign('opposite', 'Opposite', (_, i) => [
        signs[(i + 6) % signs.length].name,
      ]),
    ]
  },

  // In the data's own order, as the Planets page lists them.
  planets: (locale) => {
    const { planetBySlug, astrologySigns, signBySlug } = getAstrology(locale)
    const planets = getPlanets(locale).planets.map((p) => planetBySlug[p.slug])
    const signOptions = sorted(astrologySigns.map((s) => s.name))
    const signName = (slug: string) => signBySlug[slug]?.name
    const planet = rowsQuiz(planets, glyphRow())
    return [
      planet('planet', 'Planet', (p) => [p.name], { named: false }),
      // A planet rules one sign or two, and both are right.
      planet('rules', 'Rules', (p) => p.rules.map(signName), {
        options: signOptions,
      }),
      planet(
        'exaltation',
        'Exaltation',
        (p) => [p.exaltedIn ? signName(p.exaltedIn) : undefined],
        { options: signOptions },
      ),
      planet('alchemy', 'Alchemy', (p) => [p.alchemy]),
      planet('color', 'Color', (p) => [p.color]),
    ]
  },

  // ONE QUIZ, because the table has one column to ask, keyed on its
  // first column, the house's number.
  houses: (locale) => {
    const { houses } = getHouses(locale)
    return [
      rowsQuiz(houses, (h) => ({
        key: String(h.num),
        label: `House ${h.num}`,
        prompt: { kind: 'glyph', glyph: String(h.num) },
      }))('definition', 'Definition', (h) => [h.definition]),
    ]
  },

  numerology: (locale) => {
    const { numerology } = getNumerology(locale)
    return [
      rowsQuiz(numerology, (n) => ({
        key: String(n.num),
        label: String(n.num),
        prompt: { kind: 'glyph', glyph: String(n.num) },
      }))('meaning', 'Meaning', (n) => [n.meaning]),
    ]
  },
}

export const getQuizTables = defineLocalized(
  (locale): ReadonlyArray<QuizTable> => {
    const tables = getTables(locale)
    for (const slug of Object.keys(BUILDERS)) {
      if (!tables.some((t) => tableSlug(t.href) === slug))
        throw new Error(`quizzes: no table "${slug}" in src/lib/tables.ts`)
    }
    return tables.map((table) => {
      const slug = tableSlug(table.href)
      const build = BUILDERS[slug]
      if (!build)
        throw new Error(
          `quizzes: table ${table.href} has no quizzes in src/lib/quizzes.ts`,
        )
      return { ...table, slug, quizzes: build(locale) }
    })
  },
)

/** The quiz tables under each heading, as /correspondences groups them. */
export const getQuizGroups = defineLocalized((locale) => {
  const tables = getQuizTables(locale)
  return TABLE_GROUPS.map((group) => ({
    group,
    tables: tables.filter((t) => t.group === group),
  })).filter((g) => g.tables.length > 0)
})
