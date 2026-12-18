# Learn Sseynoy

A self-contained static learning site. Open `index.html` directly, or serve this folder with a local HTTP server. No backend or build step is needed to use the supplied files.

## December 2026 redesign

The live interface implements the [Sseynoy Figma screens](https://www.figma.com/design/4MdfNhfBHUqXbsfddFM3YR?node-id=101-73), using Inter, neutral reading surfaces, a desktop sidebar, mobile bottom navigation, and focused exercises. The dictionary pairs scoped search results with an entry detail; creator review pairs a sentence list with its editor. Fonts and the exact exported Figma icons are bundled locally.

The full specialist article, Wikipedia links, and 漢字音体系 / Middle Chinese comparison are retained. Learning state and creator-review storage keys are unchanged. See `DESIGN.md` for screen mappings and validation.

## English and Japanese

Use the **English / 日本語** selector in the header on any current page. The choice persists across pages and browser restarts; English is the default. A link ending in `?lang=ja` selects and saves Japanese directly.

Japanese covers navigation, lessons and exercise feedback, dictionary meanings and search, the complete linguistic reference, supporting guides, and the creator-review interface. Switching languages during an exercise preserves the question, typed answer, assistance state, and progress. Sseynoy forms, accents, canonical answers, source evidence, and review-file fields retain their original values; source archives and bibliographic titles remain in their original languages.

`sseynoy-i18n.js` handles display localization and `locales/ja.js` supplies Japanese strings and prose. Run `node tests/i18n.cjs` for bilingual verification. Like the responsive test, it accepts `PLAYWRIGHT_MODULE`, `CHROME_PATH`, and `SSEYNOY_ORIGIN`.

## Core lexicon and plural suffix

The Words tab searches the expanded core vocabulary by Sseynoy spelling, characters, English, or Japanese. See [Core lexicon](CORE-LEXICON.md) for the source acknowledgments and [TSV download](core-lexicon.tsv) for the headwords.

Plural pronouns and possessives use `-say` (儕), as do the attested animate-noun plurals `rinsay` and `kuínsay`. The lesson engine migrates older saved forms when resuming an exercise. `tests/lexicon.cjs` checks bilingual lookup and standalone dictionary navigation when the dictionary checkout is available.

The deployable repository has a standalone responsive smoke test: `node tests/redesign.cjs`. In the full workspace, run `node app/tests/redesign.cjs`. Both accept `PLAYWRIGHT_MODULE` and `CHROME_PATH`. The full language and learning regression suite below requires the full workspace and source evidence.

## Course and proposal preview

- **Original core:** 14 units and 37 short lessons. The old quantified-water model is superseded by the creator’s later judgment; its exercise slot now uses an approved cup request.
- **Expansion review status:** 40 approved sentences, 2 request revisions, and 36 not yet reviewed, across 13 units / 26 short lessons.
- Six fully approved expansion units appear in the regular learning path. Approved sentences in the partly reviewed requests unit are also available to ordinary practice and search. Seven partly/unreviewed units remain in the optional preview.
- The two repaired requests omit sah with mass coy/zhae, but their complete new wording is still proposed. The creator’s comments and the original wording remain available in the review evidence.
- Core models, stable IDs, XP, and completed-unit progress are preserved. Older saved questions containing a retired model are refreshed using the approved replacement.
- Each short lesson moves from a goal and models to comprehension, sentence building, and recall. **Save & leave** preserves unsubmitted work and whether assistance was used.
- The responsive interface and its sources are explained in `interface-design.html`.

## Review the new language

Open `curriculum-review.html`. Each expansion sentence includes grammar-frame examples and lexical evidence. Pending sentences have review questions; imported approvals are labeled integrated. The page starts at the first unit that still needs review. The four new Sino-derived noun candidates are checked against the current character system; their independent lexical use and register remain proposals.

Edit a sentence or meaning, add comments, and mark it approved, needing revision, or rejected. Decisions persist in this browser. **Export review file** saves portable JSON; an earlier file can be imported. An edit to an approved sentence reopens its review. New local decisions do not silently alter the teaching dataset; return the exported file for integration. The current sentence pack is `expansion-review.json`. Both returned reviews are preserved and integrated. Current status: 40 approved, 2 needing revision, 36 pending.

## Character readings

The library contains **20,434 characters and 26,316 listed Sino/colloquial readings**, including supported aliases. It uses the complete character source and reading engine with the later **7,812-character approved override map**, installed before conversion. The public site's retrieved map has 6,521 character keys and predates the supplied handoff.

The complete Sino inventory reproduces all 2,256 attested tone-neutral combinations in the approved handoff. The export preserves tones, polyphony, and explicit creator corrections, including **所 só** and modern **soi/je**. A character reading never automatically replaces an attested colloquial word. `reading-system.html`, the current character TSV, and the JSON audit explain the sources and their precedence.

## Preview

From the full package root:

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory app
```

Open http://127.0.0.1:8765/ . These are local files; no publishing is implied.

## Verification and rebuilding

From the full workspace, with Playwright and a compatible browser:

```sh
node app/tests/learning.cjs
```

`PLAYWRIGHT_MODULE` may name an installed module path; `CHROME_PATH` may name a Chrome executable. The suite covers the original course, schedule behavior, the complete reading export independently recomputed from source, every proposed lesson and activity, preview isolation, pause/resume, creator-review export/import, source links, and layouts at 320, 390, 768, and 1280 pixels.

The full workspace also contains source snapshots, immutable upstream handoffs, `curriculum/expansion.json`, and build scripts. Rebuild in order:

```sh
node scripts/build_readings.cjs
node scripts/build_expansion.cjs
node scripts/build_sino_analysis.cjs
python3 scripts/build_about.py
```

The downloadable app uses already generated bundles and does not require these development sources at runtime.

The About article's **Sino-derived readings and Middle Chinese (漢字音体系)** section compares initials, rimes, divisions, medials, codas, and tone classes with the source categories. `build_sino_analysis.cjs` produces the source alignment and audit used by the article; run it again whenever the current reading bundle or its source engine changes. The alignment distinguishes regular readings, lexical redistributions, and explicit creator corrections, and records entering-tone exceptions without changing them.

To integrate a returned human review in the full workspace, run `node scripts/import_review.cjs /path/to/Sseynoy-Curriculum-Review.json`, then rebuild the expansion. The importer validates every ID/baseline, preserves the exact input with its SHA-256 in `curriculum/reviews/`, and promotes only records explicitly marked approved and retains revision feedback. Structured repairs are proposals until separately approved. Pending records do not revoke or create approvals.
