# Changelog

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

