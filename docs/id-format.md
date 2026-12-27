# Egyptian National ID format and validation scope

This document explains the 14-digit structure that `egypt-id-js`
parses, what the library validates, and — just as importantly — what
it does not. All example numbers are synthetic.

## Digit layout

| Digits | Meaning | Notes |
| ------ | ------- | ----- |
| 1 | Century | `2` = born in the 1900s, `3` = born in the 2000s. Other values are rejected. |
| 2-7 | Birth date | `YYMMDD` within the century above. Must be a real calendar date (Feb 30 is rejected) and not in the future relative to `referenceDate`. |
| 8-9 | Governorate code | Two-digit code of the governorate of birth (e.g. `01` Cairo, `88` born outside Egypt). Must exist in the built-in `EGYPT_GOVERNORATES` table. |
| 10-13 | Serial | Registration serial within the governorate. Digit 13 encodes gender: odd = male, even = female. |
| 14 | Check digit | **Not verified** — see limitations below. |

Input is normalized before parsing: surrounding whitespace, spaces and
hyphens are removed, and Eastern Arabic digits (٠-٩) are converted to
Western digits, so IDs copied from Arabic-language forms validate the
same way.

## What validation guarantees

A successful `parseEgyptId` (or `isValidEgyptId(...) === true`) means
the number is **structurally well-formed**:

- exactly 14 digits after normalization, starting with `2` or `3`;
- the encoded birth date exists on the calendar and is not in the
  future;
- the governorate code is a known code.

Derived fields (birth date, century, governorate names in Arabic and
English, gender, age) are read directly from those digits. Age and
future-date checks are computed in UTC against `referenceDate`
(default: today), so results are timezone-independent and testable.

## What validation does not guarantee

- **The check digit (digit 14) is not verified.** Its algorithm is not
  publicly documented, so a fabricated number with a plausible
  structure will pass. Treat a successful parse as "well-formed",
  never as proof that an ID was issued or that it belongs to the
  person presenting it.
- The library cannot confirm identity, registration status, or that
  the holder is alive. For anything security-sensitive, combine form
  validation with your own verification process.

## Handling IDs safely

National IDs are sensitive personal data:

- Prefer validating in the browser or at the edge and storing only
  what you need (for example the derived birth date), rather than the
  full number.
- Never log a full ID. Use `maskEgyptId` when an ID must appear in
  logs, support tickets, or a UI.
- Never use a real person's ID in tests, issues, or documentation —
  synthetic numbers with the same structure are enough.
