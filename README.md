# @mohmad-dev/egypt-id-js

[![CI](https://img.shields.io/github/actions/workflow/status/mohmad-dev/egypt-id-js/ci.yml?branch=main&label=tests&style=flat-square)](https://github.com/mohmad-dev/egypt-id-js/actions)
[![License](https://img.shields.io/github/license/mohmad-dev/egypt-id-js?style=flat-square)](LICENSE)

Zero-dependency TypeScript parser and validator for **14-digit Egyptian National IDs** (birth date, century, governorate, gender, age, and Eastern Arabic digit support).

> **Scope:** this is *structural* validation only. The final check digit is
> not verified (its algorithm is not publicly documented) and a well-formed
> ID is not proof that it was ever issued. See [Limitations](#limitations).
>
> Companion Laravel package: **[mohmad-dev/laravel-egypt-id](https://github.com/mohmad-dev/laravel-egypt-id)**

## Installation

```bash
npm install @mohmad-dev/egypt-id-js
```

## Usage

```ts
import { isValidEgyptId, parseEgyptId } from '@mohmad-dev/egypt-id-js';

isValidEgyptId('29901150101234'); // true
isValidEgyptId('29902300101234'); // false (Feb 30)

// All IDs in this README are synthetic examples.
parseEgyptId('29901150101234', new Date(Date.UTC(2026, 11, 24)));
// {
//   id: '29901150101234',
//   birthDate: '1999-01-15',
//   century: 1900,
//   governorateCode: '01',
//   governorateAr: 'القاهرة',
//   governorateEn: 'Cairo',
//   gender: 'male',
//   age: 27
// }
```

## API

### `tryParseEgyptId(id: string, referenceDate?: Date): EgyptIdInfo | null`

Like `parseEgyptId`, but returns `null` instead of throwing when the ID is invalid — handy when validating user input without a `try`/`catch`.

```ts
import { tryParseEgyptId } from '@mohmad-dev/egypt-id-js';

const info = tryParseEgyptId(value);
if (info === null) {
  // invalid ID
}
```

### `getBirthDate(id: string, referenceDate?: Date): string | null`

Returns the birth date encoded in the ID as a `YYYY-MM-DD` string, or `null` instead of throwing when the ID is invalid. Built on `tryParseEgyptId`, so it applies the same normalization and validation (including Eastern Arabic digits and the future-birth-date check against `referenceDate`).

```ts
import { getBirthDate } from '@mohmad-dev/egypt-id-js';

getBirthDate('29901150101234'); // '1999-01-15'
getBirthDate('  ٢٩٩٠١١٥٠١٠١٢٣٤  '); // '1999-01-15'
getBirthDate('29902300101234'); // null (Feb 30)
```

### `isBornInCentury(id: string, century: unknown): boolean`

Use the two-digit code `19` for the 1900s or `20` for the 2000s. Invalid IDs and all other codes return `false`.

```ts
import { isBornInCentury } from '@mohmad-dev/egypt-id-js';

isBornInCentury('29912310101234', 19); // true
isBornInCentury('30001010101234', 20); // true
isBornInCentury('30001010101234', '20'); // false
```

### `isBornInGovernorate(id: string, code: unknown): boolean`

Returns whether the ID holder was born in the governorate (the code in digits 8 and 9 of the ID) with the given code. The code can be a two-digit string (`'01'`, also in Arabic-Indic digits) or a number (`1`). Invalid IDs and codes return `false`. `EGYPT_GOVERNORATES` lists the codes.

```ts
import { isBornInGovernorate } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixture
isBornInGovernorate('29901150101234', '01'); // true (Cairo)
isBornInGovernorate('29901150101234', 1); // true
isBornInGovernorate('29901150101234', '02'); // false
isBornInGovernorate('invalid', '01'); // false
```

### `getBirthCentury(id: string): 1900 | 2000 | null`

Returns `1900` or `2000` based on the validated birth year. Invalid IDs, including impossible or future birth dates, return `null`.

```ts
import { getBirthCentury } from '@mohmad-dev/egypt-id-js';

getBirthCentury('29912310101234'); // 1900 (December 31, 1999)
getBirthCentury('30001010101234'); // 2000 (January 1, 2000)
getBirthCentury('29902300101234'); // null (February 30)
```

### `getBirthYear(id: string): number | null`

Returns the four-digit birth year encoded in the ID, or `null` instead of throwing when the ID is invalid.

```ts
import { getBirthYear } from '@mohmad-dev/egypt-id-js';

getBirthYear('29901150101234'); // 1999
getBirthYear('30508200201241'); // 2005
getBirthYear('invalid'); // null
```

### `isBornInYear(id: string, year: number): boolean | null`

Returns `true` if the birth year matches the given four-digit integer, `false` if it does not, or `null` for invalid IDs or years.

```ts
import { isBornInYear } from '@mohmad-dev/egypt-id-js';

// Fabricated IDs, for demonstration only.
isBornInYear('29901150101234', 1999); // true
isBornInYear('30508200201241', 1999); // false
isBornInYear('invalid', 1999); // null
isBornInYear('29901150101234', 99); // null
```

### `getSerialNumber(id: string): string | null`

Returns the three serial digits that precede the gender digit as a string (leading zeros preserved), or `null` instead of throwing when the ID is invalid.

```ts
import { getSerialNumber } from '@mohmad-dev/egypt-id-js';

getSerialNumber('29901150101234'); // '012'
getSerialNumber('invalid'); // null
```

### `wasBornInLeapYear(id: string): boolean | null`

Returns `true` when the birth year is a leap year and `false` otherwise, or `null` instead of throwing when the ID is invalid.

```ts
import { wasBornInLeapYear } from '@mohmad-dev/egypt-id-js';

wasBornInLeapYear('30002290101234'); // true (2000-02-29)
wasBornInLeapYear('29901150101234'); // false (1999)
wasBornInLeapYear('invalid'); // null
```

### `isBornOnWeekend(id: string): boolean | null`

Returns `true` when the birth date fell on a Saturday or Sunday and `false` on any other day, or `null` instead of throwing when the ID is invalid.

```ts
import { isBornOnWeekend } from '@mohmad-dev/egypt-id-js';

isBornOnWeekend('30001150101234'); // true (Saturday, 2000-01-15)
isBornOnWeekend('30001170101234'); // false (Monday, 2000-01-17)
isBornOnWeekend('invalid'); // null
```

### `isBornOnDayOfMonth(id: string, day: number): boolean`

Returns `true` when the ID is valid and the birth day of the month equals `day` (1–31), and `false` for non-matching days, invalid IDs, or invalid day values.

```ts
import { isBornOnDayOfMonth } from '@mohmad-dev/egypt-id-js';

// Fabricated IDs, for demonstration only.
isBornOnDayOfMonth('29901150101234', 15); // true (1999-01-15)
isBornOnDayOfMonth('29901150101234', 20); // false
isBornOnDayOfMonth('invalid', 15); // false
isBornOnDayOfMonth('29901150101234', 32); // false
```

### `getAgeGroup(id: string, referenceDate?: Date): 'child' | 'teen' | 'adult' | 'senior' | null`

Returns `'child'` (under 13), `'teen'` (13-17), `'adult'` (18-59) or `'senior'` (60+) as of `referenceDate` (defaults to today), or `null` instead of throwing when the ID is invalid.

```ts
import { getAgeGroup } from '@mohmad-dev/egypt-id-js';

getAgeGroup('29901150101234', new Date(Date.UTC(2026, 0, 15))); // 'adult'
getAgeGroup('30508200201241', new Date(Date.UTC(2026, 0, 15))); // 'adult' (born 2005-08-20)
getAgeGroup('invalid'); // null
```

### `getAgeInDays(id: string, referenceDate?: Date | string): number | null`

Returns the number of UTC calendar days from the birth date to the reference date (`0` on the day of birth). The date defaults to today and can also be passed as a parseable date string. Invalid IDs, invalid reference dates and birth dates after the reference date return `null`.

```ts
import { getAgeInDays } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixture
getAgeInDays('29901150101234', '1999-01-15'); // 0
getAgeInDays('29901150101234', '2000-01-15'); // 365
getAgeInDays('invalid'); // null
```

### `getBirthMonth(id: string): number | null`

Returns the birth month from 1 (January) to 12 (December), or `null` for an invalid ID.

```ts
import { getBirthMonth } from '@mohmad-dev/egypt-id-js';

getBirthMonth('29901150101234'); // 1
getBirthMonth('٢٩٩١٢١٥٠١٠١٢٣٤'); // 12
getBirthMonth('invalid'); // null
```

### `getBirthMonthName(id: string, locale?: 'en' | 'ar'): string | null`

Returns the name of the birth month in English (the default) or Arabic, as used in Egypt. Invalid IDs and any other locale return `null`.

```ts
import { getBirthMonthName } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixture, born in January
getBirthMonthName('29901150101234'); // 'January'
getBirthMonthName('29901150101234', 'ar'); // 'يناير'
getBirthMonthName('29901150101234', 'fr'); // null
getBirthMonthName('invalid'); // null
```

### `getBirthQuarter(id: string): number | null`

Returns the quarter of the birth year (1-4), or `null` for an invalid ID.

```ts
import { getBirthQuarter } from '@mohmad-dev/egypt-id-js';

getBirthQuarter('29901150101234'); // 1
getBirthQuarter('invalid'); // null
```

### `getBirthSeason(id: string): EgyptIdBirthSeason | null`

Returns the season of birth based on the birth month (`'winter'` for Dec–Feb, `'spring'` for Mar–May, `'summer'` for Jun–Aug, `'autumn'` for Sep–Nov), or `null` for an invalid ID.

```ts
import { getBirthSeason } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixtures
getBirthSeason('29912150101234'); // 'winter' (December)
getBirthSeason('29901150101234'); // 'winter' (January)
getBirthSeason('29904150101234'); // 'spring' (April)
getBirthSeason('29907150101234'); // 'summer' (July)
getBirthSeason('29910150101234'); // 'autumn' (October)
getBirthSeason('invalid'); // null
```

### `getBirthWeekday(id: string): number | null`

Returns the weekday of birth as a number from `0` (Sunday) to `6` (Saturday), as `Date.getUTCDay()` counts, or `null` for an invalid ID.

```ts
import { getBirthWeekday } from '@mohmad-dev/egypt-id-js';

getBirthWeekday('29005170101234'); // 4 (Thursday, 1990-05-17)
getBirthWeekday('invalid'); // null
```

### `getBirthWeekdayName(id: string, locale?: 'en' | 'ar'): string | null`

Returns the name of the birth weekday in English (the default) or Arabic, built on `getBirthWeekday`. Invalid IDs and any other locale return `null`.

```ts
import { getBirthWeekdayName } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixture, born on Thursday (1990-05-17)
getBirthWeekdayName('29005170101234'); // 'Thursday'
getBirthWeekdayName('29005170101234', 'ar'); // 'الخميس'
getBirthWeekdayName('29005170101234', 'fr'); // null
getBirthWeekdayName('invalid'); // null
```

### `getBirthDay(id: string): number | null`

Returns the day of the month of birth, from 1 to 31, or `null` for an invalid ID.

```ts
import { getBirthDay } from '@mohmad-dev/egypt-id-js';

getBirthDay('29901150101234'); // 15
getBirthDay('29912010101234'); // 1
getBirthDay('invalid'); // null
```

### `getZodiacSign(id: string): EgyptIdZodiacSign | null`

Returns the Western (tropical) zodiac sign of the birth date in English, such as `'Taurus'`, or `null` for an invalid ID. The signs start on these dates: Aquarius January 20, Pisces February 19, Aries March 21, Taurus April 20, Gemini May 21, Cancer June 21, Leo July 23, Virgo August 23, Libra September 23, Scorpio October 23, Sagittarius November 22 and Capricorn December 22.

```ts
import { getZodiacSign } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixtures
getZodiacSign('29905170101234'); // 'Taurus' (May 17)
getZodiacSign('29901150101234'); // 'Capricorn' (January 15)
getZodiacSign('invalid'); // null
```

### `getDaysUntilNextBirthday(id: string, referenceDate?: Date | string): number | null`

Returns the number of UTC calendar days to the next birthday (`0` on the birthday itself), or `null` for an invalid ID or reference date. The date defaults to today and can also be passed as a parseable date string. February 29 birthdays are observed on March 1 in non-leap years.

```ts
import { getDaysUntilNextBirthday } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixture
getDaysUntilNextBirthday('29901150101234', '2026-01-14'); // 1
getDaysUntilNextBirthday('29901150101234', '2026-01-15'); // 0
getDaysUntilNextBirthday('invalid'); // null
```

### `getNextBirthdayDate(id: string, referenceDate?: Date | string): string | null`

Returns the UTC date of the next birthday as `yyyy-mm-dd` (the reference day itself on the birthday), or `null` for an invalid ID or reference date. The date defaults to today and can also be passed as a parseable date string. February 29 birthdays are observed on March 1 in non-leap years.

```ts
import { getNextBirthdayDate } from '@mohmad-dev/egypt-id-js';

getNextBirthdayDate('29901150101234', '2026-01-15'); // '2026-01-15'
getNextBirthdayDate('29901150101234', '2026-01-16'); // '2027-01-15'
getNextBirthdayDate('invalid'); // null
```

### `getNextBirthdayAge(id: string, referenceDate?: Date | string): number | null`

Returns the age the holder turns on their next UTC birthday, including the age they turn today if today is their birthday. Invalid IDs and reference dates return `null`. The date defaults to today, and February 29 birthdays are observed on March 1 in non-leap years.

```ts
import { getNextBirthdayAge } from '@mohmad-dev/egypt-id-js';

getNextBirthdayAge('29901150101234', '2026-01-15'); // 27
getNextBirthdayAge('29901150101234', '2026-01-16'); // 28
getNextBirthdayAge('invalid'); // null
```

### `isBirthdayToday(id: string, referenceDate?: Date | string): boolean | null`

Returns `true` when `getDaysUntilNextBirthday` returns zero, `false` on other days, and `null` for an invalid ID or reference date. It uses today's UTC date by default and observes February 29 birthdays on March 1 in non-leap years.

```ts
import { isBirthdayToday } from '@mohmad-dev/egypt-id-js';

isBirthdayToday('29901150101234', '2026-01-15'); // true
isBirthdayToday('29901150101234', '2026-01-16'); // false
isBirthdayToday('invalid'); // null
```

### `getAgeInMonths(id: string, referenceDate?: Date): number | null`

Returns the completed months of age at the reference date (default today), in UTC, or `null` for an invalid ID or a birth date after the reference date. A month is completed once the same day of the month is reached. Someone born on January 31 completes their first month on March 1, the same rule `getAge` uses for February 29 birthdays.

```ts
import { getAgeInMonths } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixture, born 1999-01-15
getAgeInMonths('29901150101234', new Date('1999-02-14')); // 0
getAgeInMonths('29901150101234', new Date('1999-02-15')); // 1
getAgeInMonths('29901150101234', new Date('2000-01-15')); // 12
getAgeInMonths('invalid'); // null
```

### `getAge(id: string, referenceDate?: Date): number | null`

Returns the age in full completed years as of `referenceDate` (defaulting to today), or `null` instead of throwing when the ID is invalid. Built on `tryParseEgyptId`, so it increments on the exact birthday rather than on January 1.

```ts
import { getAge } from '@mohmad-dev/egypt-id-js';

getAge('29901150101234', new Date('2026-01-14')); // 26
getAge('29901150101234', new Date('2026-01-15')); // 27
getAge('29902300101234'); // null (Feb 30)
```

### `isFemale(id: string): boolean | null`

Returns `true` when the ID holder is female and `false` when male (built on `getGender`), or `null` instead of throwing when the ID is invalid.

```ts
import { isFemale } from '@mohmad-dev/egypt-id-js';

isFemale('29901150101244'); // true
isFemale('29901150101234'); // false
isFemale('invalid'); // null
```

### `getGender(id: string, referenceDate?: Date): EgyptIdGender | null`

Returns `'male'` or `'female'` based on digit 13 of a valid Egyptian National ID, or `null` instead of throwing when the ID is invalid. Built on `tryParseEgyptId`, so it applies the same normalization and validation rules.

```ts
import { getGender } from '@mohmad-dev/egypt-id-js';

getGender('29901150101234'); // 'male'
getGender('30508200201241'); // 'female'
getGender('invalid'); // null
```

### `getGovernorateCode(id: string): string | null`

Returns the two-digit governorate code of a valid ID as a string, keeping the leading zero (`'01'` for Cairo, `'88'` for outside Egypt), or `null` instead of throwing when the ID is invalid. Pass it to `getGovernorate` for the name.

```ts
import { getGovernorate, getGovernorateCode } from '@mohmad-dev/egypt-id-js';

getGovernorateCode('29901150101234'); // '01'
getGovernorate(getGovernorateCode('29901150101234') ?? ''); // { ar: 'القاهرة', en: 'Cairo' }
getGovernorateCode('invalid'); // null
```

### `isAdult(id: string, minAge?: number, referenceDate?: Date): boolean | null`

Returns `true` if the person encoded in the ID is at least `minAge` full years old (default `18`) as of `referenceDate`, `false` if younger, or `null` instead of throwing when the ID is invalid. Built on `getAge`, so the boundary flips on the exact birthday.

```ts
import { isAdult } from '@mohmad-dev/egypt-id-js';

isAdult('29901150101234', 18, new Date(Date.UTC(2017, 0, 14))); // false (day before 18th birthday)
isAdult('29901150101234', 18, new Date(Date.UTC(2017, 0, 15))); // true (18th birthday)
isAdult('29901150101234', 21, new Date(Date.UTC(2020, 0, 14))); // false (custom minAge)
isAdult('invalid'); // null
```

### `isMale(id: string): boolean | null`

Returns `true` when the ID holder is male and `false` when female (built on `getGender`), or `null` instead of throwing when the ID is invalid.

```ts
import { isMale } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixtures
isMale('29901150101234'); // true
isMale('29901150101244'); // false
isMale('invalid'); // null
```

### `parseEgyptIdBatch(ids: string[], referenceDate?: Date): Array<EgyptIdInfo | null>`

Parses multiple IDs in order. Invalid IDs produce `null` in their position instead of throwing.

```ts
import { parseEgyptIdBatch } from '@mohmad-dev/egypt-id-js';

const results = parseEgyptIdBatch(['29901150101234', 'invalid']);
// results[0]?.birthDate === '1999-01-15', results[1] === null
```

### `isValidEgyptId(id: string, referenceDate?: Date): boolean`

Returns `true` when the ID parses successfully, `false` otherwise. Never throws — use it for form validation where you only need a yes/no answer.

### `normalizeEgyptId(id: string): string`

Converts Eastern Arabic digits (`٠١٢٣٤٥٦٧٨٩`) to Western digits and trims surrounding whitespace. Useful before storing or comparing IDs typed on an Arabic keyboard.

### `maskEgyptId(id: string, referenceDate?: Date, options?: MaskEgyptIdOptions): string`

Normalizes and validates the ID (via `parseEgyptId`), then replaces the middle digits with `*`. By default, `visibleStart` is `3` and `visibleEnd` is `2` (showing the first 3 and last 2 digits, e.g. `299*********34`). Both options must be non-negative integers with `visibleStart + visibleEnd < 14`. Useful for safe display in admin tables, confirmation screens, and logs. Throws the same `Error` as `parseEgyptId` on invalid input.

```ts
import { maskEgyptId } from '@mohmad-dev/egypt-id-js';

maskEgyptId('29901150101234'); // '299*********34'
maskEgyptId('  ٢٩٩٠١١٥٠١٠١٢٣٤  '); // '299*********34'
maskEgyptId('29901150101234', new Date(), { visibleStart: 0, visibleEnd: 4 }); // '**********1234'
```

### `getGovernorate(code: string): GovernorateInfo | undefined`

Looks up a governorate by its two-digit code without parsing a full ID. Accepts Western and Eastern Arabic digits (`٠١`); returns `undefined` for unknown or malformed codes.

```ts
import { getGovernorate } from '@mohmad-dev/egypt-id-js';

getGovernorate('01'); // { ar: 'القاهرة', en: 'Cairo' }
getGovernorate('٨٨'); // { ar: 'خارج الجمهورية', en: 'Outside Egypt' }
getGovernorate('99'); // undefined
```

### `formatEgyptId(id: string, referenceDate?: Date): string`

Normalizes and validates the ID (via `parseEgyptId`), then returns the 14 digits grouped as `XXX XXXX XX XXXXX` for readable display in forms and confirmation screens. Throws the same `Error` as `parseEgyptId` on invalid input.

```ts
import { formatEgyptId } from '@mohmad-dev/egypt-id-js';

formatEgyptId('29901150101234'); // '299 0115 01 01234'
formatEgyptId('  ٢٩٩٠١١٥٠١٠١٢٣٤  '); // '299 0115 01 01234'
```

### `parseEgyptId(id: string, referenceDate?: Date): EgyptIdInfo`

Parses a 14-digit ID and returns an `EgyptIdInfo` object. Input may use Western or Eastern Arabic digits; the result's `id` field is always normalized to Western digits.

`referenceDate` (default: today) is the date the `age` is calculated against — pass a fixed date in tests, or a registration date when checking age at signup.

#### Result fields (`EgyptIdInfo`)

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | The normalized 14-digit ID (Western digits). |
| `birthDate` | `string` | Birth date as `YYYY-MM-DD`. |
| `century` | `1900 \| 2000` | Birth century: digit 1 is `2` for the 1900s, `3` for the 2000s. |
| `governorateCode` | `string` | Two-digit governorate code, e.g. `'01'` for Cairo, `'88'` for born outside Egypt. |
| `governorateAr` | `string` | Governorate name in Arabic, e.g. `'القاهرة'`. |
| `governorateEn` | `string` | Governorate name in English, e.g. `'Cairo'`. |
| `gender` | `EgyptIdGender` (`'male' \| 'female'`) | From digit 13: odd is male, even is female. |
| `age` | `number` | Age in whole years as of `referenceDate`. |

#### Errors

Invalid input throws a plain `Error` whose message says what failed, checked in this order:

| Message | Meaning |
| --- | --- |
| `Egyptian National ID must be 14 digits starting with 2 or 3.` | Not exactly 14 digits after normalization, or digit 1 is not `2` (1900s) / `3` (2000s). |
| `Egyptian National ID contains an invalid birth date.` | Digits 2-7 are not a real calendar date (e.g. Feb 30). |
| `Egyptian National ID birth date cannot be in the future.` | Birth date is after `referenceDate`. |
| `Unknown Egyptian governorate code [99].` | Digits 8-9 are not a known governorate code (01-04, 11-19, 21-29, 31-35, or 88); the message contains the actual code. |

Note: the final check digit is **not** verified — its algorithm is not publicly documented — so a structurally valid ID can still be a fabricated number. Treat a successful parse as "well-formed", not as proof of identity.

### `EGYPT_GOVERNORATES`

The governorate table used by the parser, exported for building dropdowns. It is an object keyed by two-digit code; each value is a `GovernorateInfo` (`{ ar, en }`):

```ts
import { EGYPT_GOVERNORATES } from '@mohmad-dev/egypt-id-js';

EGYPT_GOVERNORATES['01']; // { ar: 'القاهرة', en: 'Cairo' }
Object.entries(EGYPT_GOVERNORATES); // all 28 [code, { ar, en }] pairs, e.g. for a <select>
```

## Example: validating a form field

```ts
import { parseEgyptId } from '@mohmad-dev/egypt-id-js';

function validateNationalId(value: string): string | null {
  try {
    const result = parseEgyptId(value);
    // Prefill the form from the ID:
    // result.birthDate, result.governorateAr, result.gender
    return null; // valid
  } catch {
    return 'الرقم القومي غير صحيح';
  }
}
```

## Features

- Zero runtime dependencies; ESM + CommonJS + TypeScript types; Node.js 18+.
- Century, real calendar-date, future-date and governorate checks.
- Eastern Arabic digit input; masking helper for logs and UIs.

## Limitations

- Format validation only: no check digit, and no proof an ID was ever issued.
- Only century digits `2` and `3` are accepted; governorate codes are limited to the built-in table.
- Age and the future-date check are computed in UTC against `referenceDate`.
- National IDs are personal data; avoid logging them unmasked.

## Scripts

```bash
npm run typecheck
npm test
npm run build
```

## License

MIT © [mohmad-dev](https://github.com/mohmad-dev)
