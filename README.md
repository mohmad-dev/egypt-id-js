# @mohmad-dev/egypt-id-js

[![npm version](https://img.shields.io/npm/v/%40mohmad-dev%2Fegypt-id-js?style=flat-square)](https://www.npmjs.com/package/@mohmad-dev/egypt-id-js)
[![npm downloads](https://img.shields.io/npm/dw/%40mohmad-dev%2Fegypt-id-js?style=flat-square)](https://www.npmjs.com/package/@mohmad-dev/egypt-id-js)
[![CI](https://img.shields.io/github/actions/workflow/status/mohmad-dev/egypt-id-js/ci.yml?branch=main&label=tests&style=flat-square)](https://github.com/mohmad-dev/egypt-id-js/actions)
[![types](https://img.shields.io/npm/types/%40mohmad-dev%2Fegypt-id-js?style=flat-square)](https://www.npmjs.com/package/@mohmad-dev/egypt-id-js)
[![zero dependencies](https://img.shields.io/badge/dependencies-0-brightgreen?style=flat-square)](package.json)
[![License](https://img.shields.io/github/license/mohmad-dev/egypt-id-js?style=flat-square)](LICENSE)

Zero-dependency TypeScript parser and validator for **14-digit Egyptian
National IDs** — birth date, age, gender, and governorate (Arabic +
English names) from one call, with Arabic-Indic digit input (`٠١٢٣…`)
handled for you. Works in Node.js, browsers, and Next.js/React/Express
apps; no network calls, IDs never leave your process.

- **Real validation, not a regex:** real calendar birth dates (Feb 30 is
  rejected), no future birth dates, known governorate codes only.
- **Form-ready errors:** `validateEgyptIdDetailed` returns stable error
  codes you can map to Arabic or English messages.
- **Messy input welcome:** Arabic-Indic and extended Arabic-Indic digits,
  spaces, dashes, and bidi marks from copy-pasted Arabic text.
- **Typed and tree-shakeable:** ESM + CommonJS + TypeScript types,
  `sideEffects: false`, Node.js 18+.
- **Honest scope:** structural validation only — the final check digit
  is not verified (its algorithm is not publicly documented), so a
  well-formed ID is not proof it was ever issued. See
  [Limitations](#limitations).

> Companion Laravel package: **[mohmad-dev/laravel-egypt-id](https://github.com/mohmad-dev/laravel-egypt-id)**
>
> [التوثيق بالعربية](README.ar.md) · [Examples](examples/README.md) ·
> [ID format](docs/id-format.md) · [API stability](docs/api-stability.md)

[Installation](#installation) · [Quick start](#quick-start) ·
[Why not just a regex?](#why-not-just-a-regex) · [Examples](#examples) ·
[Zod schemas](#zod-schemas-zod-subpath) · [API](#api) · [FAQ](#faq)

## Installation

```bash
npm install @mohmad-dev/egypt-id-js
# or: pnpm add @mohmad-dev/egypt-id-js
# or: yarn add @mohmad-dev/egypt-id-js
# or: bun add @mohmad-dev/egypt-id-js
```

## Quick start

```ts
import { isValidEgyptId, parseEgyptId } from '@mohmad-dev/egypt-id-js';

isValidEgyptId('29901150101234'); // true
isValidEgyptId('29902300101234'); // false — February 30 is not a real date
isValidEgyptId('٢٩٩٠١١٥٠١٠١٢٣٤'); // true — Arabic-Indic digits work too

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

Need to tell the user *why* an ID failed? `validateEgyptIdDetailed`
never throws and returns stable, machine-readable error codes:

```ts
import { validateEgyptIdDetailed } from '@mohmad-dev/egypt-id-js';

validateEgyptIdDetailed('29902309901234');
// {
//   valid: false,
//   normalized: '29902309901234',
//   errors: [
//     { code: 'invalid-date', message: 'Birth date 1999-02-30 is not a real calendar date.' },
//     { code: 'unknown-governorate', message: 'Unknown governorate code "99".' },
//   ],
//   info: null,
// }
```

Using [Zod](https://zod.dev)? Since v1.29.0 there is a ready-made schema
in the `./zod` subpath (Zod is an optional peer dependency — the main
entry stays zero-dependency):

```ts
import { egyptIdSchema } from '@mohmad-dev/egypt-id-js/zod';

const nationalId = egyptIdSchema({ minAge: 18, lang: 'ar' });
nationalId.parse('٢٩٩٠١١٥٠١٠١٢٣٤'); // '29901150101234' (normalized)
```

See [Zod schemas](#zod-schemas-zod-subpath) for the full options and a
React Hook Form example.

CommonJS works too: `const { parseEgyptId } = require('@mohmad-dev/egypt-id-js');`

## Why not just a regex?

`/^[23]\d{13}$/` is where most codebases start — and it accepts IDs that
cannot exist, while rejecting real users who type on an Arabic keyboard:

| Case | Regex | `@mohmad-dev/egypt-id-js` |
| --- | --- | --- |
| `29902300101234` (born Feb 30) | ✅ passes | ❌ `invalid-date` |
| Birth date in the future | ✅ passes | ❌ `future-date` |
| Governorate code `99` (doesn't exist) | ✅ passes | ❌ `unknown-governorate` |
| `٢٩٩٠١١٥٠١٠١٢٣٤` (Arabic-Indic digits) | ❌ fails | ✅ normalized, then validated |
| `299 0115 01 01234` (spaces/dashes, copy-paste) | ❌ fails | ✅ normalized, then validated |
| Bidi control marks from an Arabic page/PDF | ❌ fails | ✅ stripped, then validated |
| Birth date, age, gender, governorate | hand-roll it | `parseEgyptId(...)` |
| Age gate that flips on the exact birthday | hand-roll it | `isAdult(id, 18)` |
| Error message per failure, in Arabic | hand-roll it | stable codes from `validateEgyptIdDetailed` |
| Safe display in logs/admin tables | hand-roll it | `maskEgyptId(id)` → `299*********34` |
| Duplicates typed in two digit systems | hand-roll it | `findDuplicateEgyptIds(ids)` |

One honest limit, shared by every structural validator: the final check
digit is **not** verified, because its algorithm is not publicly
documented. A well-formed ID can still be fabricated — treat a pass as
"plausible", never as proof of identity. See [Limitations](#limitations).

## Examples

Runnable, dependency-free examples live in [`examples/`](examples/README.md):
form validation with Arabic error messages, auditing a CSV/spreadsheet
import (rejected rows, duplicates, summary), a framework-free API
handler with an 18+ age gate that never echoes the full ID, and a Zod
form example ([`examples/zod-form.mjs`](examples/zod-form.mjs)).

Prefer to try it first? Open the [interactive playground](docs/playground.html) — paste a fabricated ID and see the parsed fields or detailed error codes live, entirely in your browser.

### Which integration do I need?

| Your stack | Use | Runnable example |
|---|---|---|
| Zod (any framework) | `egyptIdSchema` from `/zod` | [`examples/zod-schema.mjs`](examples/zod-schema.mjs) |
| React Hook Form | `egyptIdSchema` + `zodResolver` | [React Hook Form](#react-hook-form) |
| Yup / Formik | `egyptIdYup()` test schema | [`examples/yup-schema.mjs`](examples/yup-schema.mjs) |
| React, no form library | `useEgyptId()` hook | [`examples/react-hook.mjs`](examples/react-hook.mjs) |
| Next.js | Server Action re-validation | [`examples/next-server-action.mjs`](examples/next-server-action.mjs) |
| Express | `requireEgyptId()` middleware | [`examples/express-middleware.mjs`](examples/express-middleware.mjs) |
| NestJS | `ParseEgyptIdPipe` | [`examples/nestjs-pipe.mjs`](examples/nestjs-pipe.mjs) |
| No framework | `validateEgyptIdDetailed` + `getEgyptIdErrorMessage` | [`examples/plain-form-validation.mjs`](examples/plain-form-validation.mjs) |
| Laravel / PHP | companion package | [Laravel / PHP](#laravel--php) |

Whichever you pick: validate again on the server, store the normalized
14-digit ID, and mask it (`maskEgyptId`) anywhere it is shown or logged.

### Next.js Server Action

Validate on the server, return stable error codes, and never echo the
full ID back:

```ts
// app/actions.ts
'use server';

import { isAdult, maskEgyptId, validateEgyptIdDetailed } from '@mohmad-dev/egypt-id-js';

export async function register(_prev: unknown, formData: FormData) {
  const nationalId = String(formData.get('nationalId') ?? '');
  const result = validateEgyptIdDetailed(nationalId);

  if (!result.valid || !result.info) {
    // Map codes to your own messages, e.g. 'invalid-date' -> 'تاريخ الميلاد غير صحيح'
    return { ok: false, codes: result.errors.map((e) => e.code) };
  }
  if (!isAdult(result.info.id, 18)) {
    return { ok: false, codes: ['under-age'] };
  }

  // result.info.birthDate / governorateAr / gender are ready to prefill or store.
  return { ok: true, maskedId: maskEgyptId(result.info.id) };
}
```

### React Hook Form + Zod

See [React Hook Form](#react-hook-form) under Zod schemas below — the
`egyptIdSchema({ minAge: 18, lang: 'ar' })` schema drops straight into a
`zodResolver`, and the stored value is always the normalized 14-digit ID
even if the user types Arabic-Indic digits.

### Express middleware

```ts
import type { NextFunction, Request, Response } from 'express';
import { isAdult, validateEgyptIdDetailed, type EgyptIdInfo } from '@mohmad-dev/egypt-id-js';

/** Reject requests whose `nationalId` is not a well-formed Egyptian National ID. */
export function requireEgyptId(minAge?: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const nationalId = (req.body as { nationalId?: unknown })?.nationalId;
    if (typeof nationalId !== 'string') {
      return res.status(400).json({ error: 'nationalId is required' });
    }

    const result = validateEgyptIdDetailed(nationalId);
    if (!result.valid || !result.info) {
      return res.status(422).json({
        error: 'invalid national id',
        codes: result.errors.map((e) => e.code),
      });
    }
    if (minAge !== undefined && !isAdult(result.info.id, minAge)) {
      return res.status(403).json({ error: `must be ${minAge} or older` });
    }

    // Parsed fields for downstream handlers. Treat as personal data:
    // do not log res.locals.egyptId.id unmasked — use maskEgyptId.
    res.locals.egyptId = result.info satisfies EgyptIdInfo;
    next();
  };
}

// app.post('/register', requireEgyptId(18), handler);
```

### NestJS pipe

Hand your controller the parsed info instead of a raw string
(runnable version: [`examples/nestjs-pipe.mjs`](examples/nestjs-pipe.mjs)):

```ts
import { BadRequestException, Body, Controller, Injectable, PipeTransform, Post } from '@nestjs/common';
import { getEgyptIdErrorMessage, maskEgyptId, validateEgyptIdDetailed, type EgyptIdInfo } from '@mohmad-dev/egypt-id-js';

@Injectable()
export class ParseEgyptIdPipe implements PipeTransform<string, EgyptIdInfo> {
  transform(value: string): EgyptIdInfo {
    const result = typeof value === 'string' ? validateEgyptIdDetailed(value) : null;
    if (!result?.valid || !result.info) {
      const code = result?.errors[0]?.code ?? 'empty';
      throw new BadRequestException({ code, message: getEgyptIdErrorMessage(code, 'ar') });
    }
    if (result.info.age < 18) {
      throw new BadRequestException({ code: 'too-young', message: 'يجب أن يكون العمر 18 سنة أو أكثر.' });
    }
    return result.info;
  }
}

@Controller('register')
export class RegisterController {
  @Post()
  register(@Body('nationalId', ParseEgyptIdPipe) egyptId: EgyptIdInfo) {
    // egyptId.birthDate / governorateAr / gender — ready to store or prefill.
    return { maskedId: maskEgyptId(egyptId.id) };
  }
}
```

Using class-validator DTOs instead? A custom constraint is one line of
logic: `validate: (v) => validateEgyptIdDetailed(String(v)).valid`, with
`defaultMessage` returning `getEgyptIdErrorMessage(code, 'ar')`.

### Yup / Formik

```ts
import * as yup from 'yup';
import { getEgyptIdErrorMessage, validateEgyptIdDetailed } from '@mohmad-dev/egypt-id-js';

// Full factory (minAge/maxAge/lang, code in error.params.egyptIdCode):
// examples/yup-schema.mjs
const schema = yup.object({
  nationalId: yup.string().required().test('egypt-id', 'الرقم القومي غير صحيح', (value) =>
    value ? validateEgyptIdDetailed(value).valid : false),
});
```

### React hook (no form library)

```tsx
const id = useEgyptId({ minAge: 18, lang: 'ar' }); // examples/react-hook.mjs
<input {...id.inputProps} inputMode="numeric" dir="ltr" autoComplete="off" />
{id.showError && <p role="alert">{id.message}</p>}
{id.valid && <p>{id.info.governorateAr} · {id.info.birthDate}</p>}
```

Errors stay hidden while the user is still typing and appear on blur or
once 14 digits are entered. Submit `id.info.id` (normalized), not the raw
typed value. Using React Hook Form? Prefer the Zod schema below.

### Laravel / PHP

Using Laravel on the backend? The companion package
**[mohmad-dev/laravel-egypt-id](https://github.com/mohmad-dev/laravel-egypt-id)**
validates the same IDs server-side in PHP, so your API and frontend
agree on what is well-formed.

### Validating a form field (no framework)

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

## Zod schemas (`/zod` subpath)

If your app already uses [Zod](https://zod.dev) (v3.23+ or v4), import
ready-made schemas from the `/zod` subpath. Zod is an **optional peer
dependency**: the main entry stays zero-dependency, and nothing changes
for non-Zod users.

```bash
npm install @mohmad-dev/egypt-id-js zod
```

```ts
import { z } from 'zod';
import { egyptIdSchema, egyptIdInfoSchema } from '@mohmad-dev/egypt-id-js/zod';

// String in -> normalized 14-digit string out.
// Arabic-Indic digits (٠١٢٣), spaces and dashes are accepted.
const nationalId = egyptIdSchema();
nationalId.parse('٢٩٩٠١١٥٠١٠١٢٣٤'); // '29901150101234'

// Age gate + Arabic error messages:
const adultId = egyptIdSchema({ minAge: 18, lang: 'ar' });

// String in -> parsed EgyptIdInfo out:
const info = egyptIdInfoSchema().parse('29901150101234');
// { id, birthDate: '1999-01-15', century: 1900, governorateCode: '01',
//   governorateAr: 'القاهرة', governorateEn: 'Cairo', gender: 'male', age: 27 }
```

Options for both schemas: `lang` (`'en'` | `'ar'`, default `'en'`),
`minAge`, `maxAge`, `referenceDate` (defaults to today on every parse),
and `messages` — per-code message overrides (`{minAge}` / `{maxAge}`
placeholders are filled in for the age messages):

```ts
const schema = egyptIdSchema({
  minAge: 21,
  messages: {
    'invalid-length': 'National ID must be exactly 14 digits.',
    'too-young': 'You must be {minAge} or older to register.',
  },
});
```

Every issue carries a stable machine-readable code in
`issue.params.egyptIdCode` — the core codes (`empty`, `non-digit`,
`invalid-length`, `invalid-century`, `invalid-date`, `future-date`,
`unknown-governorate`, `invalid-reference-date`) plus `too-young` /
`too-old` from the age gate — so you can map codes to your own copy
instead of using the built-in messages.

### React Hook Form

```tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { egyptIdSchema } from '@mohmad-dev/egypt-id-js/zod';

const formSchema = z.object({
  name: z.string().min(2),
  // Stored value is always the normalized 14-digit ID,
  // even if the user types Arabic-Indic digits.
  nationalId: egyptIdSchema({ minAge: 18, lang: 'ar' }),
});

type FormValues = z.infer<typeof formSchema>;

export function RegistrationForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(formSchema) });

  return (
    <form onSubmit={handleSubmit((values) => console.log(values))}>
      <input {...register('name')} />
      <input {...register('nationalId')} inputMode="numeric" dir="ltr" />
      {errors.nationalId && <p>{errors.nationalId.message}</p>}
      <button type="submit">Register</button>
    </form>
  );
}
```

See [`examples/zod-form.mjs`](examples/zod-form.mjs) for a runnable
Node example.

### Error codes

Map codes to your own copy; never parse `message` text.

| Code | Meaning |
|---|---|
| `empty` | No value provided |
| `non-digit` | Characters other than digits/separators |
| `invalid-length` | Not 14 digits after normalization |
| `invalid-century` | First digit is not 2 (1900s) or 3 (2000s) |
| `invalid-date` | Birth date does not exist (e.g. Feb 30) |
| `future-date` | Birth date is after the reference date |
| `unknown-governorate` | Governorate code not in `EGYPT_GOVERNORATES` |
| `invalid-reference-date` | Bad `referenceDate` argument (programmer error) |
| `too-young` / `too-old` | Age gate (`minAge`/`maxAge`) in schema/example layer |

`getEgyptIdErrorMessage(code, 'ar' | 'en')` returns a ready-made message
for every core code.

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

### `isBornAfter(id: string, date: Date | string): boolean`

Returns true if the valid ID's birth date is strictly after the supplied UTC calendar day. Accepts a valid `Date` or an ISO `YYYY-MM-DD` string. Equal dates, invalid IDs and invalid dates return false.

```ts
import { isBornAfter } from '@mohmad-dev/egypt-id-js';

isBornAfter('29901150101234', '1999-01-14'); // true
isBornAfter('29901150101234', '1999-01-15'); // false
isBornAfter('29901150101234', new Date('1999-01-16T00:00:00Z')); // false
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

### `isBornInMonth(id: string, month: unknown): boolean`

Returns `true` when the ID is valid and the birth month equals `month` (1 for January to 12 for December), and `false` for other months, invalid IDs, or invalid month values. It never throws.

```ts
import { isBornInMonth } from '@mohmad-dev/egypt-id-js';

// Fabricated IDs, for demonstration only.
isBornInMonth('29901150101234', 1); // true (1999-01-15)
isBornInMonth('29901150101234', 2); // false
isBornInMonth('invalid', 1); // false
isBornInMonth('29901150101234', 13); // false
isBornInMonth('29901150101234', '1'); // false (month must be a number)
```

### `isBornBefore(id: string, date: Date | string): boolean`

Returns `true` when the ID is valid and the birth date is strictly before `date`. `date` is a `Date`, compared by its UTC calendar day, or a `YYYY-MM-DD` string. Being born on that day returns `false`, and so do invalid IDs and invalid dates. It never throws.

```ts
import { isBornBefore } from '@mohmad-dev/egypt-id-js';

// Fabricated IDs, for demonstration only.
isBornBefore('29901150101234', '2000-01-01'); // true (born 1999-01-15)
isBornBefore('29901150101234', '1999-01-15'); // false (same day)
isBornBefore('29901150101234', new Date(Date.UTC(1999, 0, 16))); // true
isBornBefore('invalid', '2000-01-01'); // false
isBornBefore('29901150101234', '2000-02-30'); // false (not a real date)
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

### `getAgeInWeeks(id: string, referenceDate?: Date | string): number | null`

Returns the number of completed weeks of age from the birth date to the reference date (default today), built on `getAgeInDays`. Invalid IDs, invalid reference dates and birth dates after the reference date return `null`.

```ts
import { getAgeInWeeks } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixture
getAgeInWeeks('29901150101234', '1999-01-21'); // 0
getAgeInWeeks('29901150101234', '1999-01-22'); // 1
getAgeInWeeks('invalid'); // null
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

### `getGovernorateNameAr(id: string): string | null`

Returns the Arabic governorate name for a valid ID (`'القاهرة'` for Cairo, `'خارج الجمهورية'` for Outside Egypt), or `null` instead of throwing when the ID is invalid.

```ts
import { getGovernorateNameAr } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixtures
getGovernorateNameAr('29901150101234'); // 'القاهرة'
getGovernorateNameAr('٢٩٩٠١١٥٢١٠١٢٣٤'); // 'الجيزة'
getGovernorateNameAr('29901158801234'); // 'خارج الجمهورية'
getGovernorateNameAr('invalid'); // null
```

### `getGovernorateRegion(id: string): EgyptIdGovernorateRegion | null`

Returns the broad geographic region of the birth governorate for a valid ID: `'greater-cairo'`, `'delta'`, `'canal'`, `'upper-egypt'`, `'frontier'`, or `null` for invalid IDs, unknown codes, or `'88'` (Outside Egypt).

| Region | Governorate Codes |
| --- | --- |
| `'greater-cairo'` | `01` Cairo, `14` Qalyubia, `21` Giza |
| `'delta'` | `02` Alexandria, `11` Damietta, `12` Dakahlia, `13` Sharqia, `15` Kafr El Sheikh, `16` Gharbia, `17` Monufia, `18` Beheira |
| `'canal'` | `03` Port Said, `04` Suez, `19` Ismailia |
| `'upper-egypt'` | `22` Beni Suef, `23` Fayoum, `24` Minya, `25` Assiut, `26` Sohag, `27` Qena, `28` Aswan, `29` Luxor |
| `'frontier'` | `31` Red Sea, `32` New Valley, `33` Matrouh, `34` North Sinai, `35` South Sinai |
| `null` | `88` Outside Egypt, unknown codes, invalid IDs |

```ts
import { getGovernorateRegion } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixtures
getGovernorateRegion('29901150101234'); // 'greater-cairo'
getGovernorateRegion('29901150201234'); // 'delta'
getGovernorateRegion('29901150301234'); // 'canal'
getGovernorateRegion('29901152501234'); // 'upper-egypt'
getGovernorateRegion('29901153101234'); // 'frontier'
getGovernorateRegion('29901158801234'); // null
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

### `isMinor(id: string, referenceDate?: Date): boolean | null`

Returns `true` when the person encoded in the ID is under 18 as of `referenceDate` (default today), `false` when they are 18 or older, or `null` instead of throwing when the ID is invalid. Built on `isAdult`, so they always agree on the birthday boundary.

```ts
import { isMinor } from '@mohmad-dev/egypt-id-js';

isMinor('29901150101234', new Date(Date.UTC(2017, 0, 14))); // true (day before 18th birthday)
isMinor('29901150101234', new Date(Date.UTC(2017, 0, 15))); // false (18th birthday)
isMinor('invalid'); // null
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

Converts Eastern Arabic digits (`٠١٢٣٤٥٦٧٨٩`) and extended Arabic-Indic digits (`۰۱۲۳۴۵۶۷۸۹`) to Western digits, removes spaces and dashes used as separators, and strips bidi control marks that sneak in when an ID is copy-pasted from an Arabic page or PDF. Useful before storing or comparing IDs typed on an Arabic keyboard.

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

### `validateEgyptIdDetailed(id: string, referenceDate?: Date): EgyptIdValidationResult`

Validate an ID and report *why* it failed, with stable machine-readable
error codes a form UI can map to localized messages. Unlike
`parseEgyptId` this never throws, and it collects every problem it can
determine instead of stopping at the first:

```ts
validateEgyptIdDetailed('29902309901234');
// {
//   valid: false,
//   normalized: '29902309901234',
//   errors: [
//     { code: 'invalid-date', message: 'Birth date 1999-02-30 is not a real calendar date.' },
//     { code: 'unknown-governorate', message: 'Unknown governorate code "99".' },
//   ],
//   info: null,
// }
```

Codes: `empty`, `non-digit`, `invalid-length`, `invalid-century`,
`invalid-date`, `future-date`, `unknown-governorate`,
`invalid-reference-date`. Localize from `code`; the `message` wording
is not part of the stable API (see
[docs/api-stability.md](docs/api-stability.md)). On success `errors` is
empty and `info` holds the same `EgyptIdInfo` as `parseEgyptId`.

### `getEgyptIdErrorMessage(code, locale?): string | null`

Ready-to-show message for a `validateEgyptIdDetailed` error code, in
English (`'en'`, the default) or Arabic (`'ar'`) — so your form does
not hand-write the same translation table as every other app. Returns
`null` for unknown codes or locales, never throws, and messages never
echo the ID itself:

```ts
import { getEgyptIdErrorMessage, validateEgyptIdDetailed } from '@mohmad-dev/egypt-id-js';

const result = validateEgyptIdDetailed('123');
if (!result.valid) {
  getEgyptIdErrorMessage(result.errors[0].code, 'ar');
  // 'يجب أن يكون الرقم القومي 14 رقماً.'
  getEgyptIdErrorMessage(result.errors[0].code);
  // 'National ID must be 14 digits.'
}
```

### `getAgeBreakdown(id: string, referenceDate?: Date): AgeBreakdown | null`

Exact age split into years + months + days, plus total days lived, or
`null` for invalid IDs. It follows the same anniversary rules as
`getAge`/`getAgeInMonths`: a January 31 birth completes its first month
on March 1, and a February 29 birth turns a year older on March 1 in
non-leap years, so `days` is always in `0..30`:

```ts
getAgeBreakdown('29901150101234', new Date(Date.UTC(2026, 2, 20)));
// { years: 27, months: 2, days: 5, totalDays: 9926 }
```

### `summarizeEgyptIds(ids: string[], referenceDate?: Date): EgyptIdBatchSummary`

Aggregate a batch (e.g. a registration import) in one pass: valid /
invalid counts, counts by gender and governorate, average/min/max age,
and adult/minor counts. Age fields are `null` when no ID is valid:

```ts
summarizeEgyptIds(['29901150101234', '30508200201241', 'bad'], new Date(Date.UTC(2026, 0, 15)));
// { total: 3, valid: 2, invalid: 1, byGender: { male: 1, female: 1 },
//   byGovernorate: { Cairo: 1, Alexandria: 1 }, averageAge: 23.5,
//   minAge: 20, maxAge: 27, adults: 2, minors: 0 }
```

### `findDuplicateEgyptIds(ids: string[]): DuplicateEgyptId[]`

Find IDs that repeat in a batch *after normalization*, so the same
person typed once with Western digits and once with Arabic-Indic digits
(or with spaces/dashes) is still caught. Results are ordered by first
occurrence; `indexes` are positions in the input array:

```ts
findDuplicateEgyptIds(['29901150101234', '٢٩٩٠١١٥٠١٠١٢٣٤', '30508200201241']);
// [{ id: '29901150101234', count: 2, indexes: [0, 1] }]
```

### `formatBirthDate(id: string, locale?: string, options?: Intl.DateTimeFormatOptions, referenceDate?: Date): string | null`

Format the encoded birth date for display via `Intl.DateTimeFormat`
(default Arabic/Egypt), or `null` for invalid IDs:

```ts
formatBirthDate('29901150101234'); // '١٥ يناير ١٩٩٩'
formatBirthDate('29901150101234', 'en-GB'); // '15 January 1999'
```

### `compareEgyptIdAge(a: string, b: string, referenceDate?: Date): number`

Compare two IDs by age for use as a sort comparator: negative when `a`
is older, positive when `b` is older, `0` for the same birth date.
Invalid IDs sort after valid ones; two invalid IDs compare equal.

### `sortEgyptIdsByAge(ids: string[], referenceDate?: Date, order?: 'oldest-first' | 'youngest-first'): string[]`

Return the normalized IDs sorted oldest-first (or youngest-first).
Invalid entries are kept, in their original relative order, at the end;
the input array is not mutated:

```ts
sortEgyptIdsByAge(['30508200201241', '29901150101234', 'bad']);
// ['29901150101234', '30508200201241', 'bad']
```

### `EGYPT_GOVERNORATES`

The governorate table used by the parser, exported for building dropdowns. It is an object keyed by two-digit code; each value is a `GovernorateInfo` (`{ ar, en }`):

```ts
import { EGYPT_GOVERNORATES } from '@mohmad-dev/egypt-id-js';

EGYPT_GOVERNORATES['01']; // { ar: 'القاهرة', en: 'Cairo' }
Object.entries(EGYPT_GOVERNORATES); // all 28 [code, { ar, en }] pairs, e.g. for a <select>
```

## FAQ

### Does a valid result mean the ID is real?

No. Validation is structural: 14 digits starting with `2` or `3`, a real
calendar birth date that is not in the future, and a known governorate
code. The final check digit is **not** verified — its algorithm is not
publicly documented — and the library cannot confirm an ID was issued or
belongs to the person presenting it. For anything security-sensitive,
combine this with your own verification process.

### Are Arabic-Indic digits supported?

Yes. `٢٩٩٠١١٥٠١٠١٢٣٤` and `29901150101234` are the same ID here.
Extended Arabic-Indic digits (`۰۱۲۳…`), spaces, dashes, and invisible
bidi marks from copy-pasted Arabic text are normalized away before
validation, and results always use Western digits. `normalizeEgyptId`
exposes the same cleanup for storage and comparison.

### Is my users' data sent anywhere?

No. The package has zero runtime dependencies and makes no network
calls; parsing happens entirely in your process or the user's browser.
National IDs are still sensitive personal data — prefer storing only
what you need (e.g. the derived birth date), and use `maskEgyptId`
(`299*********34`) anywhere an ID appears in logs or admin UIs.

### What do the parsed fields mean?

Digit 1 is the birth century (`2` = 1900s, `3` = 2000s), digits 2–7 the
birth date (`YYMMDD`), digits 8–9 the governorate of birth (`01` Cairo …
`88` born outside Egypt; names in Arabic and English), digit 13 the
gender (odd = male, even = female). `age` is whole years as of
`referenceDate` (default today, computed in UTC so results are
timezone-independent and testable). See [docs/id-format.md](docs/id-format.md).

### Does it work in the browser and in Node.js?

Both. The package ships ESM and CommonJS builds with TypeScript types,
is tree-shakeable (`sideEffects: false`), and uses no Node-only APIs, so
the same import works in browsers, Next.js (client or server), React,
and Express. Node.js 18+ is required on the server.

### I'm using TypeScript — are types included?

Yes, types ship in the package; no `@types/...` install is needed.
`parseEgyptId` returns an `EgyptIdInfo`, and helpers return `null`
instead of throwing on invalid input, so `strict` null checks guide you.

### Which function should I use?

`isValidEgyptId` for a yes/no check, `parseEgyptId` when you want the
fields (it throws on invalid input), `tryParseEgyptId` for the same
fields without `try`/`catch`, and `validateEgyptIdDetailed` when your UI
needs to explain *why* an ID failed, with stable error codes you map to
your own Arabic or English messages. With Zod, use `egyptIdSchema` /
`egyptIdInfoSchema` from `@mohmad-dev/egypt-id-js/zod`.

### Is there a PHP/Laravel version?

Yes — the companion package
[mohmad-dev/laravel-egypt-id](https://github.com/mohmad-dev/laravel-egypt-id)
covers Laravel backends, so a Laravel API and a JS frontend can validate
the same way.

## Features

- Zero runtime dependencies; ESM + CommonJS + TypeScript types; Node.js 18+.
- Century, real calendar-date, future-date and governorate checks.
- Eastern Arabic digit input (bidi marks from copy-pasted Arabic text are
  stripped); masking helper for logs and UIs.
- Detailed validation with stable error codes, batch summaries and
  duplicate detection for imports, and a documented
  [API-stability contract](docs/api-stability.md) pinned by a
  conformance test suite.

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
npm run examples
```

For changes to packaging or public types, contributors can run `npm run test:smoke` to validate the packed ESM, CJS and TypeScript entry points.

## Related packages

- [`mohmad-dev/laravel-egypt-id`](https://github.com/mohmad-dev/laravel-egypt-id) — Laravel/PHP companion: validate the same Egyptian National IDs server-side
- [`@mohmad-dev/arabic-helpers-js`](https://www.npmjs.com/package/@mohmad-dev/arabic-helpers-js) — Arabic text & Egyptian/Saudi data helpers: phones, dates, slugs, EGP money, plurals
- [`@mohmad-dev/rtlguard`](https://www.npmjs.com/package/@mohmad-dev/rtlguard) — RTL / CSS logical-properties / bidi checker for CI (Next.js, React, Laravel)
- [`@mohmad-dev/bidi-guard`](https://www.npmjs.com/package/@mohmad-dev/bidi-guard) — Arabic i18n & bidi QA for CI: locale drift, CLDR plurals, digit mix-ups
- [`@mohmad-dev/webhook-verify`](https://www.npmjs.com/package/@mohmad-dev/webhook-verify) — webhook signature verification for Stripe, GitHub, Shopify, Slack & more (Edge-ready)
- [`@mohmad-dev/shipproof`](https://www.npmjs.com/package/@mohmad-dev/shipproof) — pre-ship release gate: secret/manifest/CI audit with a verifiable proof receipt

## License

MIT © [mohmad-dev](https://github.com/mohmad-dev)
