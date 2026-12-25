# @mohmad-dev/egypt-id-js

[![CI](https://img.shields.io/github/actions/workflow/status/mohmad-dev/egypt-id-js/ci.yml?branch=main&label=tests&style=flat-square)](https://github.com/mohmad-dev/egypt-id-js/actions)
[![License](https://img.shields.io/github/license/mohmad-dev/egypt-id-js?style=flat-square)](LICENSE)

Zero-dependency TypeScript parser and validator for **14-digit Egyptian National IDs** (birth date, century, 27 governorates + outside Egypt, gender, age, and Eastern Arabic digit support).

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

parseEgyptId('29901150101234');
// {
//   id: '29901150101234',
//   birthDate: '1999-01-15',
//   century: 1900,
//   governorateCode: '01',
//   governorateAr: 'القاهرة',
//   governorateEn: 'Cairo',
//   gender: 'male',
//   age: ...
// }
```

## API

### `isValidEgyptId(id: string): boolean`

Returns `true` when the ID parses successfully, `false` otherwise. Never throws — use it for form validation where you only need a yes/no answer.

### `normalizeEgyptId(id: string): string`

Converts Eastern Arabic digits (`٠١٢٣٤٥٦٧٨٩`) to Western digits and trims surrounding whitespace. Useful before storing or comparing IDs typed on an Arabic keyboard.

### `maskEgyptId(id: string, referenceDate?: Date): string`

Normalizes and validates the ID (via `parseEgyptId`), then returns the first 3 and last 2 digits visible with the middle 9 replaced by `*`. Useful for safe display in admin tables, confirmation screens, and logs. Throws the same `Error` as `parseEgyptId` on invalid input.

```ts
import { maskEgyptId } from '@mohmad-dev/egypt-id-js';

maskEgyptId('29901150101234'); // '299*********34'
maskEgyptId('  ٢٩٩٠١١٥٠١٠١٢٣٤  '); // '299*********34'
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
| `Egyptian national ID must contain 14 digits.` | Not exactly 14 digits after normalization. |
| `Egyptian national ID century digit must be 2 or 3.` | Digit 1 is not `2` (1900s) or `3` (2000s). |
| `Egyptian national ID contains an invalid birth date.` | Digits 2-7 are not a real calendar date (e.g. Feb 30). |
| `Egyptian national ID birth date cannot be in the future.` | Birth date is after `referenceDate`. |
| `Egyptian national ID contains an unknown governorate code.` | Digits 8-9 are not a known governorate code (01-04, 11-19, 21-29, 31-35, or 88). |

Note: the final check digit is **not** verified — its algorithm is not publicly documented — so a structurally valid ID can still be a fabricated number. Treat a successful parse as "well-formed", not as proof of identity.

### `EGYPT_GOVERNORATES`

The governorate table used by the parser, exported for building dropdowns. Each entry is a `GovernorateInfo` (`{ code, ar, en }`):

```ts
import { EGYPT_GOVERNORATES } from '@mohmad-dev/egypt-id-js';

EGYPT_GOVERNORATES['01']; // { code: '01', ar: 'القاهرة', en: 'Cairo' }
Object.values(EGYPT_GOVERNORATES); // all 28 entries, for a <select>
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

## Scripts

```bash
npm run typecheck
npm test
npm run build
```

## License

MIT © [mohmad-dev](https://github.com/mohmad-dev)
