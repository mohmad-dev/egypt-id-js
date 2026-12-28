# API stability and versioning

This package follows [Semantic Versioning](https://semver.org). This
document says exactly what that promise covers, so you can depend on it
in production forms, imports and APIs. The behaviours listed here are
pinned by `tests/conformance.test.ts`; a change that breaks one of them
is a breaking change and needs a major version bump.

## Stable within a major version

- **Export names.** Every runtime export from the package root (the
  functions and `EGYPT_GOVERNORATES`) keeps its name and stays exported.
  New exports may be added in a minor release.
- **Result shapes.** `EgyptIdInfo`, `EgyptIdValidationResult`,
  `AgeBreakdown`, `EgyptIdBatchSummary` and `DuplicateEgyptId` keep
  their existing fields and types. New fields may be added in a minor
  release; existing fields are not removed or re-typed.
- **Error codes.** The `code` values from `validateEgyptIdDetailed`
  (`empty`, `non-digit`, `invalid-length`, `invalid-century`,
  `invalid-date`, `future-date`, `unknown-governorate`,
  `invalid-reference-date`) keep their meaning. New codes may be added
  in a minor release, so map unknown codes to a generic message. The
  human-readable `message` wording is **not** stable — localize from
  `code`, never parse `message`.
- **Governorate table.** The 28 codes in `EGYPT_GOVERNORATES` (27
  governorates plus `88`, outside Egypt) and their Arabic/English names
  do not change meaning. The table is deeply frozen.
- **Accepted input.** Western digits, Arabic-Indic digits (٠١٢٣),
  extended Arabic-Indic digits (۰۱۲۳), and spaces/dashes as separators
  are accepted and normalize to the same 14 digits. Bidi control marks
  copied from Arabic pages/PDFs are stripped. Anything else (letters,
  fullwidth digits, other separators) is rejected, not repaired.
- **Calendar semantics.** All age/birthday arithmetic is in UTC against
  `referenceDate` (default: today). A month of age completes on the
  same day of the month; a January 31 birth completes its first month
  on March 1, and a February 29 birth turns a year older on March 1 in
  non-leap years. `getAgeBreakdown` agrees with `getAge` and
  `getAgeInMonths` (`years * 12 + months === getAgeInMonths(...)`) and
  its `days` is always in `0..30`.
- **Throwing vs. returning null.** `parseEgyptId`, `formatEgyptId` and
  `maskEgyptId` throw on invalid input. The `get*` / `is*` /
  `tryParse*` helpers and `validateEgyptIdDetailed` do not throw for an
  invalid ID or reference date — they return `null` / `false` / a
  result with error codes. Passing a non-array where an array is
  expected (batch helpers) throws a `TypeError`; that is a programming
  error, not user input.
- **Module formats.** ESM (`import`), CommonJS (`require`) and
  TypeScript declarations are shipped for every release. Node.js 18+
  is supported; dropping a Node version is a major change.

## Not covered by the promise

- Error `message` wording (see above) and the exact text of thrown
  `Error`/`TypeError` messages.
- Anything not exported from the package root. Deep imports into
  `dist/` internals are unsupported.
- The examples in `examples/` — they are copy-and-adapt starting
  points, not a versioned API.

## Scope reminder

Validation is structural: 14 digits, century 2/3, a real non-future
birth date, and a known governorate code. The final check digit is not
verified (its algorithm is not publicly documented), and a well-formed
ID is not proof it was issued or belongs to the person presenting it.
Treat National IDs as personal data: mask them in logs and UIs
(`maskEgyptId`) and never send the full ID anywhere it is not needed.

## Deprecation policy

If an export ever has to go, it will be marked `@deprecated` in the
type declarations and changelog for at least one minor release before
removal in the next major. Bug fixes that make the implementation match
this document (for example, a calendar edge case returning an
impossible value) ship in patch/minor releases and are called out in
the changelog, even if some caller had come to rely on the wrong
result.
