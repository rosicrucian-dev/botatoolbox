# Vendored build inputs

## `sepher-sephiroth.source.json`

A number-indexed dictionary of Hebrew words from Aleister Crowley's
**Sepher Sephiroth** (first published 1909 in _The Equinox_ I(8); also in
_777 and Other Qabalistic Writings_). The underlying text is **public
domain**.

This particular JSON serialization was produced by the
[alanwillms/sepher-sephiroth](https://github.com/alanwillms/sepher-sephiroth)
parser. We vendor it only as a **build input** — `scripts/gen-gematria-words.ts`
transforms it into our own derived dataset at
`public/data/gematria-words.json` (recomputing every value with this
app's gematria scheme, re-bucketing, and cleaning the Hebrew). The shipped
artifact is the derived file, not this source.

## `strongs-hebrew.source.json`

James Strong's _A Concise Dictionary of the Words in the Hebrew Bible_
(1894, public domain), in the JSON serialization from
[openscriptures/strongs](https://github.com/openscriptures/strongs)
(**CC-BY-SA**, © Open Scriptures). 8,674 lemmas with definitions. The
build matches these to the Sepher Sephiroth words by consonantal spelling
to fill in a plain definition where Crowley's gloss is terse or absent.

> Attribution note: because this input is CC-BY-SA, the gematria
> dictionary it feeds is a derivative — credit Open Scriptures / Strong's
> wherever the data is surfaced (e.g. an About/credits line).

## `paul-case.json`

Number-keyed notes from Paul Foster Case's gematria writings, built by
`scripts/gen-paul-case.ts` from OCR'd source documents that are **not
in the repo** (they're private scans; the `ocr/` directory is
gitignored). This vendored JSON is therefore the effective source of
truth for contributors — treat it as regenerable only by a maintainer
with the scans.

## `gematria-notebooks.json`

_The Gematria Notebooks of Paul Foster Case_, number by number, built by
`scripts/gen-gematria-notebooks.ts` (`npm run gen:gematria-notebooks`)
from the books repository's edition (`../books`,
`books/gematria-notebooks/2009-compilation`): Case's notebooks as Ron
Ferrare copied and enlarged them, published by permission of B.O.T.A. and
the Fraternity of the Hidden Light (the edition's `RIGHTS.md`; not CC0 and
not public domain). The edition is where its text is corrected; regenerate
this from it, then `gen:gematria-words`, which serves it in shards.

## Regenerate

The vendored inputs above feed one build (after `npm run
gen:gematria-notebooks` when the books edition changed):

```
npm run gen:gematria-words
```
