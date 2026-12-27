# Adding a PDS section

Each wizard section is self-contained. To add one (e.g. `eligibility`), touch these places:

| What              | Where                                                                                          | Registry line to add                                                                  |
| ----------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Copy (English)    | `src/i18n/en/<section>.ts` — `{ <section>: {...}, issues: {...} }`                             | `src/i18n/en/form.ts`: import, `<section>: x.<section>`, `...x.issues`                |
| Copy (Filipino)   | `src/i18n/fil/<section>.ts`, typed `DeepStrings<typeof en>`                                    | `src/i18n/fil.ts`: same three lines                                                   |
| Rules and helpers | `src/forms/<section>.ts` (row counts, suggestions, empty entry)                                | —                                                                                     |
| Validation        | `src/forms/validate/<section>.ts` — `validateX(p)` with `issueCollector`, exports `XIssueCode` | `validate/types.ts` (`IssueCode` union), `validate/index.ts` (`VALIDATORS`)           |
| Preview / export  | `src/forms/render/sections/<section>.ts` — cell map with `on.C2(...)` and `renderX(ctx)`       | `render/sections/index.ts` (`SECTION_RENDERERS`, form order, with the section's name) |
| Step UI           | `src/features/wizard/<Section>Step.tsx` using `useSectionForm(validateX, '<section>')`         | `src/features/wizard/sections.ts` (`SECTION_COMPONENTS`)                              |
| Progress          | already in `src/features/wizard/progress.ts`                                                   | —                                                                                     |

## Shared parts to reuse

- Fields (`src/components/form/`): `TextField` (with `suggestions`), `TextAreaField` (long text),
  `DateField` (version date order, with a calendar button), `YearField`, `NumberField`, `ChoiceGroup` (with optional
  `description`), `YesNoQuestion` (a Yes/No card whose follow-up fields show after Yes),
  `SelectField`, `CheckboxField`, `NotApplicable`, `RepeatableList` (add/remove/move/sort,
  page-capacity note), `StringList` (a `RepeatableList` for lists stored as plain strings, e.g.
  skills), `FieldSection`.
  Every text input needs a `maxLength` within the schema limit (`TEXT_MAX`, `LONG_TEXT_MAX`).
- `bind(path)` from `useSectionForm` gives a field its error/warning/blur. Paths are relative to
  the section and use entry ids for list items (`${entry.id}.agency`).
- Validation helpers (`src/forms/validate/rules.ts`): `filled`, `isTelephone`, `isMobile`, `isNA`,
  `isEmail`, `digitsOnly`, `issueCollector`, `dateRangeIssues` and `hoursIssues` (list entries
  with inclusive dates and hours); `abbreviationWarnings` for names that must not be
  abbreviated (schools, agencies, sponsors, organizations).
- Render context (`src/forms/render/context.ts`): `put`, `putOrNa` (N/A once that part of the form
  is started), `date` (version format), `tick` (tick box by label or VML id), `note` (message key
  under `preview.`, e.g. continuation-sheet notes; give `sheet` to show it under that page).
- Lists longer than their rows on the page: place each entry with `placeEntry` from
  `src/forms/render/continuation.ts`, and add the section to `continuationSpecs` and
  `continuationPages`. Continuation sheets (C5–C11) are cut from the official page, so they use the
  same cell references. The Excel export copies the official sheet in the same way.
- Cell positions differ between versions on some pages: read them from the compiled layouts
  (`src/forms/layouts/pds-20xx.json`), never guess.

## Tests every section has

Validator unit tests, render-model tests (cells per version), a step component test (every text
input has `maxLength`, conditional fields, list behaviour), a `.govtrabaho` round-trip case in
`src/session/codec.test.ts`, and an e2e spec using `tests/e2e/fixtures.ts` helpers (`startAt`,
`openPreview`, `partProgress`, `expectAccessible`, `expectNoHorizontalScroll`).
