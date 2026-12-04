# Sseynoy interface · December 2026

Implemented from the screens in the supplied [Figma design-system file](https://www.figma.com/design/4MdfNhfBHUqXbsfddFM3YR?node-id=99-70). The app remains static HTML, CSS, and JavaScript.

| View | Desktop Figma node | Implementation |
|---|---|---|
| Learning path | 101:73 | `sseynoy-app.js` · `learn`, `learningPlan` |
| Unit overview | 101:83 | `preview` |
| Exercise and feedback | 101:93, 108:747 | `renderQuestion`, `check` |
| Practice | 114:1045 | `practice`, `practiceReviewPlan` |
| Dictionary | 101:102 | `words`, `filterWords`, `selectLibraryEntry` |
| Linguistic reference | 101:112 | `sseynoy-about.html`, `sseynoy-about.css` |
| Creator review | 101:122 | `curriculum-review.html`, `curriculum-review.js` |

The shared shell is `sseynoy-shell.js`; design tokens, controls, layouts, and responsive rules are in `sseynoy.css`. Inter weights 400–800 and the exact Figma SVG exports are in `assets/`, with the font license and asset provenance.

The implementation uses actual lesson completion, due reviews, and curriculum status. Prototype sample progress is not embedded. Course IDs, grading, scheduling, saved progress, proposal isolation, review decisions, and JSON import/export are preserved. The complete reference is retained rather than shortened to the illustrative Figma excerpt.

Desktop uses a 76px header, 224px sidebar, and 48px horizontal main padding. Mobile uses 16px outer margins and four bottom destinations. Cards use 16px corners; featured panels use 24px; controls use 10px. The Amber accent is `#FFC53D` (Amber 600) with neutral ink; hover uses `#FCB321` (700), pressed uses `#FA9E1E` (800), and disabled accents use the opaque `#FFE8C2` (300p). Reading and editing surfaces remain opaque; word glosses use a frosted surface with opaque fallbacks.

## Validation

The full workspace browser suite passed after implementation: core and expansion lessons, saved/retired sessions, delayed recall, tone grading, all 20,434 character readings independently recomputed, 40 approvals / 2 revisions / 36 pending, and creator-review JSON round trips.

`tests/redesign.cjs` additionally checks the screens at 320, 390, 768, 1280, and 1440 pixels, loaded image assets, keyboard scope tabs, menu focus restoration, review selection, 所 só, and the article's Wikipedia concept links. Screenshots are written to a temporary folder by default; set `SSEYNOY_SHOTS` to choose another directory. Set `SSEYNOY_ORIGIN` to test a served or published site.

The article generator remains in the full source workspace at `scripts/build_about.py`, with correspondence analysis in `scripts/sino_section.py`. Generated article markup includes the shared styles and shell, so rebuilding preserves the redesign.

## Amber update · 2026-12-04

Rechecked [Foundations](https://www.figma.com/design/4MdfNhfBHUqXbsfddFM3YR?node-id=1-140), specifically Amber `226:133`, usage `227:70`, pairing recipes `227:96`, and color hierarchy `233:70`. Exact `--color-rainbow-amber-*` values are preserved in the app stylesheet and aliased to its existing accent roles. Main surfaces, typography, navigation, and default controls retain the neutral hierarchy.

Amber accents remain opaque in default, hover, pressed, and disabled states. A neutral grey progress track provides at least 3:1 contrast with the Amber fill; neutral ink on active Amber buttons exceeds 4.5:1. The guide's colored status roles are independent of this app's chosen accent family.

The 16 Figma screen headers now use linked Select instances for language choice, and the design notes document the Amber states and bilingual behavior. Source component masters, global variables, and the original prototype connections are unchanged.

## English / 日本語 · 2026-12-04

Every active page has a persistent language selector in the shared header, accessible at mobile widths and during focused exercises. Japanese uses the same layout and neutral/Amber tokens, with Japanese system-font fallbacks. The representative Figma prototype remains in English and specifies the shared selector; the complete Japanese text is available in the live app.

The translation layer changes display text and accessible labels, preserving links, inline linguistic forms, question identities, grading, and stored learner progress. Original Sseynoy/English review inputs and JSON export fields remain source evidence. Archived documents and bibliographic titles keep their original language. Japanese meanings are searchable in the dictionary and creator-review list.

`tests/i18n.cjs` verifies persistent choice, switching during a typed exercise, canonical grading of translated choices, unchanged language data, Japanese search, preserved Wikipedia links and gloss interactions, original review export fields, and layouts from 320 to 1440 pixels.
