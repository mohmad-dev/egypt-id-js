# Changelog

## Unreleased

- Fix: the Zod schemas (`egyptIdSchema` / `egyptIdInfoSchema`) no longer
  throw a `TypeError` when untyped JavaScript passes `null` options or a
  non-string message override; null options fall back to the defaults and
  overrides are stringified, so `safeParse` returns a normal failure (#125).

## v1.30.3 — 2026-12-30

- Integration examples for the stacks people actually ship: NestJS pipe,
  Yup/Formik schema, standalone React hook, Express middleware, Next.js
  Server Action, Zod schema and plain form validation
  (`examples/nestjs-pipe.mjs`, `examples/yup-schema.mjs`,
  `examples/react-hook.mjs`, `examples/express-middleware.mjs`,
  `examples/next-server-action.mjs`, `examples/zod-schema.mjs`,
  `examples/plain-form-validation.mjs`), all returning stable error codes
  and never echoing the full ID.
- README: "Which integration do I need?" decision table, NestJS/Yup/React
  sections, and an error-code reference table.
- Add `getGovernorateRegion(id)` helper (thanks @Akash-C17, #124) and a
  Next.js form validation example (thanks @blazze-dev, #123).

## v1.30.2 — 2026-12-30

- Add `getAgeInWeeks(id, referenceDate?)` helper (#112).
- Add `isBornInMonth(id, month)` helper (#114).
- Add `isBornBefore(id, date)` helper (#118).
- Add `isBornAfter(id, date)` helper (#119).
- Add `isMinor(id, referenceDate?)` helper (#121).
- Add packed ESM, CJS, and TypeScript consumer smoke test
  (`scripts/smoke-test.mjs`, #113).
- Docs/metadata: add `homepage` and expanded `keywords` in `package.json`.

## v1.30.1 — 2026-12-29

- Dual ESM/CJS types for the root export: `import` resolves
  `dist/index.d.ts` and `require` resolves `dist/index.cjs` with
  `dist/index.d.cts`, so CommonJS TypeScript consumers under
  `moduleResolution: node16`/`nodenext` no longer get ESM declarations
  masquerading as CJS. (The `./zod` subpath already had dual types.)

## v1.30.0 — 2026-12-29

- Add `getEgyptIdErrorMessage(code, locale = 'en')`: ready-to-show English
  and Arabic messages for every `EgyptIdErrorCode`, so forms don't each
  hand-write the same translation table. Returns `null` for unknown codes
  or locales and never throws; messages never echo the ID itself. New
  exported type `EgyptIdErrorLocale`.
- Fix: the Zod schemas (`egyptIdSchema` / `egyptIdInfoSchema`) no longer
  throw a `TypeError` on the first error message when `lang` is an
  unrecognized value from untyped JavaScript (including inherited
  `Object.prototype` names like `"constructor"` or `"__proto__"`); they
  fall back to English messages and `safeParse` returns a normal failure.
- Examples: Hono route-handler example (`examples/hono.mjs`), Zod + React
  Hook Form signup example (thanks @zeyadsleem, #110), and an interactive
  browser playground in `docs/playground.html` (thanks @zeyadsleem, #111).

## v1.29.0 — 2026-12-28

- Add `@mohmad-dev/egypt-id-js/zod` subpath with `egyptIdSchema` and
  `egyptIdInfoSchema` for Zod users (optional peer dependency
  `zod ^3.23.0 || ^4.0.0`; the main entry remains zero-dependency).
  Schemas accept Arabic-Indic digits/spaces/dashes, output the normalized
  14-digit ID (or the parsed `EgyptIdInfo`), support `minAge`/`maxAge`
  gates, English/Arabic messages with per-code overrides, and expose the
  stable error code as `issue.params.egyptIdCode`.

## v1.28.1 — 2026-12-28

- Docs/metadata: expanded npm keywords and description, and added
  Related packages cross-links for discoverability. No runtime changes.

## v1.28.0 — 2026-12-28

- Fix: an invalid `referenceDate` no longer produces `age: NaN` with
  `isValidEgyptId` returning `true`. `parseEgyptId` throws a `TypeError`;
  the non-throwing helpers return `false`/`null`, and
  `validateEgyptIdDetailed` reports the new `invalid-reference-date` code.
- Fix: `EGYPT_GOVERNORATES` is now deeply frozen (and typed `Readonly`), so
  consumers cannot mutate the table the parser validates against.
- Fix: `normalizeEgyptId` throws a clear `TypeError` for non-string input
  from plain-JavaScript callers.
- Docs: corrected the `getAgeGroup` README example, documented the
  `referenceDate` parameter of `isValidEgyptId`, and stated the
  structural-validation scope up front.
- Add `SECURITY.md`, issue/PR templates and Dependabot; harden CI
  (least-privilege permissions, `npm ci`, Node 24) and the npm publish
  workflow (typecheck + tests before build, provenance, release-tag /
  package-version match).

- Fix: `getAgeBreakdown` no longer returns negative `days` for month-end
  births (e.g. born Jan 31, reference Mar 1 returned `days: -1`). It now
  follows the same anniversary rules as `getAge`/`getAgeInMonths`, so
  `years * 12 + months === getAgeInMonths(...)` and `days` is in `0..30`.
- Fix: the `Date | string` helpers (`getAgeInDays`,
  `getDaysUntilNextBirthday`, `getNextBirthdayDate`, `getNextBirthdayAge`,
  `isBirthdayToday`) return `null` for `null`/non-date reference dates
  from plain-JavaScript callers instead of throwing a raw `TypeError`.
- Fix: `isAdult` returns `null` for a non-finite or negative `minAge`
  (previously `NaN` silently meant "not adult"); batch helpers throw a
  clear `TypeError` for non-array input instead of iterating a string;
  `maskEgyptId` rejects non-object `options` clearly.
- Normalize: bidi control marks (LRM/RLM, embeddings, isolates) and BOM
  are stripped, so IDs copy-pasted from Arabic pages/PDFs validate.
- Docs: documented the seven previously undocumented exports
  (`validateEgyptIdDetailed`, `getAgeBreakdown`, `summarizeEgyptIds`,
  `findDuplicateEgyptIds`, `formatBirthDate`, `compareEgyptIdAge`,
  `sortEgyptIdsByAge`), added an Arabic README (`README.ar.md`), an
  API-stability contract (`docs/api-stability.md`), and three runnable
  examples (form validation with Arabic messages, batch-import audit,
  API handler with an age gate) under `examples/`, now shipped in the
  npm tarball; run them with `npm run examples`.
- Tests: added a conformance suite pinning the stability contract —
  exact export surface, all 100 governorate codes, gender-digit parity,
  century/leap-year rules, normalization equivalence classes,
  detailed-vs-throwing validator agreement, and an age-breakdown
  invariant sweep over tens of thousands of birth/reference dates.

## v1.27.0 — 2026-12-27

- Add `isBornInYear(id, year)` helper that returns true if the birth year matches, or `null` for invalid IDs or years. Thanks @Devesh-Yadav10 for this contribution in PR #89!

- Add `isBornOnDayOfMonth(id, day)` helper that returns true if the birth day matches, or `false` for invalid IDs or days. Thanks @namanraii for this contribution in PR #93!

## v1.26.0 — 2026-12-27

- Add `getBirthSeason(id)` helper that returns the season of birth ('winter' Dec–Feb, 'spring' Mar–May, 'summer' Jun–Aug, 'autumn' Sep–Nov), or `null` for invalid IDs. Thanks @LokeshBalaji-11 for this contribution in PR #86!
- Add `getBirthWeekdayName(id, locale?)` helper that returns the birth weekday name in English or Arabic, or `null` for invalid IDs and other locales. Thanks @Shubham-Mohite7 for this contribution in PR #87!

## v1.25.0 — 2026-12-27

- Add `isMale(id)` helper that returns whether a valid Egyptian National ID holder is male, or `null` for invalid IDs. Thanks @mahabub407 for this contribution in PR #77!
- Add `isBornInGovernorate(id, code)` helper that returns whether a valid Egyptian National ID holder was born in the given governorate code, or `false` for invalid IDs or codes. Thanks @mahabub407 for this contribution in PR #78!
- Add `getAgeInDays(id, referenceDate?)` helper that returns the age in whole UTC days, or `null` for invalid IDs. Thanks @mahabub407 for this contribution in PR #79!
- Add `getAgeInMonths(id, referenceDate?)` helper that returns the completed months of age, or `null` for invalid IDs. Thanks @mahabub407 for this contribution in PR #81!
- Add `getBirthMonthName(id, locale?)` helper that returns the birth month name in English or Arabic, or `null` for invalid IDs and other locales. Thanks @mahabub407 for this contribution in PR #82!
- Add `getZodiacSign(id)` helper that returns the Western zodiac sign of the birth date, or `null` for invalid IDs. Thanks @mahabub407 for this contribution in PR #83!

## v1.24.0 — 2026-12-27

- Add `getBirthWeekday(id)` helper that returns the weekday of birth of a valid Egyptian National ID holder, or `null` for invalid IDs. Thanks @mahabub407 for this contribution in PR #64!
- Add `getGovernorateCode(id)` helper that returns the governorate code of a valid Egyptian National ID holder, or `null` for invalid IDs. Thanks @mahabub407 for this contribution in PR #65!
- Add `isFemale(id)` helper that returns whether a valid Egyptian National ID holder is female, or `null` for invalid IDs. Thanks @mahabub407 for this contribution in PR #66!

## v1.23.0 — 2026-12-27

- Add `isBornOnWeekend(id)` helper that returns whether a valid Egyptian National ID holder was born on a weekend (Saturday or Sunday, UTC), or `null` for invalid IDs. Thanks @mahabub407 for this contribution in PR #63!

## v1.22.0 — 2026-12-27

- Add `wasBornInLeapYear(id)` helper that returns whether a valid Egyptian National ID holder was born in a leap year, or `null` for invalid IDs. Thanks @rajumuke-dev for this contribution in PR #59!

## v1.21.0 — 2026-12-27

- Add `getAgeGroup(id)` helper that returns the age group of a valid Egyptian National ID holder, or `null` for invalid IDs. Thanks @rajumuke-dev for this contribution in PR #58!

## v1.20.0 — 2026-12-27

- Add `getBirthQuarter(id)` helper that returns the calendar quarter of birth (1-4), or `null` for invalid IDs. Thanks @TariQMah for this contribution in PR #57!

## v1.19.0 — 2026-12-27

- Add `getSerialNumber(id)` helper that returns the serial number digits of a valid Egyptian National ID holder, or `null` for invalid IDs. Thanks @rajumuke-dev for this contribution in PR #55!

## v1.18.0 — 2026-12-26

- Add `isBornInCentury(id, century)` helper matching two-digit century codes 19/20, false for invalid IDs/codes. Thanks @IrisBud for this contribution in PR #41!

## v1.17.0 — 2026-12-26

- Add `getBirthCentury(id)` helper that returns the century of birth, or `null` for invalid IDs. Thanks @k48561276-a11y for this contribution in PR #39!


## v1.16.0 — 2026-12-26

- Add `getBirthMonth(id)` helper that returns the birth month (1-12) of a valid Egyptian National ID holder, or `null` for invalid IDs. Thanks @k48561276-a11y for this contribution in PR #35!
- Add `getBirthDay(id)` helper that returns the day of the month of birth (1-31) of a valid Egyptian National ID holder, or `null` for invalid IDs. Thanks @Siddardha-CH for this contribution in PR #37!

## v1.15.0 — 2026-12-26

- Add `getBirthYear(id)` helper that returns the birth year of a valid Egyptian National ID holder, or `null` for invalid IDs. Thanks @aaqilmohamedkt for this contribution in PR #33!

## v1.14.0 — 2026-12-26

- Add `getNextBirthdayAge(id, referenceDate?)` helper that returns the age a valid Egyptian National ID holder turns on their next UTC birthday (the age they turn that day on the birthday itself, observing Feb 29 birthdays on Mar 1 in non-leap years), or `null` instead of throwing when the ID or reference date is invalid. Thanks @ShahadatTest for this contribution in PR #31!

## v1.13.0 — 2026-12-26

- Add `getNextBirthdayDate(id, referenceDate?)` helper that returns the next birthday of a valid Egyptian National ID holder as a `yyyy-mm-dd` UTC date (the reference day itself on the birthday, observing Feb 29 birthdays on Mar 1 in non-leap years), or `null` instead of throwing when the ID or reference date is invalid. Thanks @karabarez for this contribution in PR #29!

## v1.12.0 — 2026-12-26

- Add `isBirthdayToday(id, referenceDate?)` helper that returns whether a valid Egyptian National ID holder's birthday falls on the reference UTC calendar day (observing Feb 29 birthdays on Mar 1 in non-leap years), or `null` instead of throwing when the ID or reference date is invalid. Thanks @stefanraito for this contribution in PR #27!

## v1.11.0 — 2026-12-26

- Add `getDaysUntilNextBirthday(id, referenceDate?)` helper that returns the number of UTC calendar days until the next birthday for a valid Egyptian National ID (observing Feb 29 birthdays on Mar 1 in non-leap years), or `null` instead of throwing when the ID or reference date is invalid. Thanks @senarais for this contribution in PR #25!

## v1.10.0 — 2026-12-25

- Add `isAdult(id, minAge?, referenceDate?)` helper that returns whether the holder of a valid Egyptian National ID is at least `minAge` years old (default `18`), or `false` instead of throwing when the ID is invalid. Thanks @MikeiasYuri for this contribution in PR #23!

## v1.9.0 — 2026-12-25

- Add `getGender(id, referenceDate?)` helper that returns `'male' | 'female'` for a valid Egyptian National ID, or `null` instead of throwing when the ID is invalid. Thanks @MikeiasYuri for this contribution in PR #21!
- Add `visibleStart` / `visibleEnd` options to `maskEgyptId(id, options?)` (defaults `3` and `2`, preserving previous behavior), with validation and an exported `MaskEgyptIdOptions` type. Thanks @MikeiasYuri for this contribution in PR #20!

## v1.8.0 — 2026-12-25

- Add `getAge(id, referenceDate?)` helper that returns the age in full years completed (incrementing on the birthday) for a valid Egyptian National ID, or `null` instead of throwing when the ID is invalid. Thanks @elmehdibajji45-lang for this contribution in PR #18!

## v1.7.0 — 2026-12-25

- Add `getBirthDate(id, referenceDate?)` helper that returns the birth date (`YYYY-MM-DD`) encoded in a valid Egyptian National ID, or `null` instead of throwing when the ID is invalid. Thanks @MalcolmChen97 for this contribution in PR #16!

## v1.6.0 — 2026-12-25

- Add `parseEgyptIdBatch(ids, referenceDate?)` helper that parses multiple IDs in order, returning `null` in position for invalid IDs instead of throwing. Thanks @aaqilmohamedkt for this contribution in PR #14!

## v1.5.0 — 2026-12-25

- Add `tryParseEgyptId(id, referenceDate?)` helper that returns `EgyptIdInfo | null` instead of throwing on invalid input. Thanks @aaqilmohamedkt for this contribution in PR #11!

## v1.4.0 — 2026-12-25

- Accept Extended Arabic-Indic digits (۰۱۲۳۴۵۶۷۸۹) and grouped input (spaces/hyphens) when parsing Egyptian National IDs. Thanks @MikeiasYuri for this contribution in PR #9!

## v1.3.0 — 2026-12-25

- Add `getGovernorate(code)` lookup helper: look up a governorate by its two-digit code (Western or Eastern Arabic digits) without parsing a full ID; returns `undefined` for unknown or malformed codes.

## v1.2.0 — 2026-12-25

- Add `formatEgyptId` grouped display helper for Egyptian National IDs. Thanks @Akash-C17 for this contribution in PR #5!

## v1.1.0 — 2026-12-25

- Add `maskEgyptId` helper for safely displaying Egyptian National IDs, with tests and README documentation. Thanks to @aaas72 for this contribution in PR #3!
