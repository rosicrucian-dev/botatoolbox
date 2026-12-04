# Generated data — do not hand-edit

Files in this folder are **produced by build scripts**, not written by
hand. Editing them directly will be overwritten the next time the
generator runs. To change this data, edit the _source_ and regenerate.
The outputs are committed, so a fresh clone builds and runs without
executing any generator.

| File (output path)                                     | Generator                        | Source                                                                                                                      |
| ------------------------------------------------------ | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `public/data/gematria-words.json`                      | `npm run gen:gematria-words`     | `scripts/vendor/sepher-sephiroth.source.json` + `strongs-hebrew.source.json` + `paul-case.json` + `gematria-notebooks.json` |
| `public/data/gematria-notes/<source>/<n div 100>.json` | `npm run gen:gematria-words`     | a `sharded` note source's text (`gematria-notebooks.json`), a file per hundred numbers                                      |
| `scripts/vendor/gematria-notebooks.json`               | `npm run gen:gematria-notebooks` | `../books`: `books/gematria-notebooks/2009-compilation`                                                                     |

Each generated file still has a Zod schema in
`src/content/data/schemas.ts`; the generator validates its output against
that schema before writing, so a malformed build fails loudly.

> Note: these files are large, so they live in `public/` and are
> **fetched on demand** (not bundled): the dictionary when a gematria page
> opens, a note shard when a number of its hundred is shown. See
> `src/content/data/gematria-words.ts` and `gematria-sources.ts`.
