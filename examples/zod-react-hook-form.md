# Zod + React Hook Form signup example

Most signup/KYC forms validate the National ID inside a schema, not with a
standalone function call. This example wires `validateEgyptIdDetailed` into a
Zod schema and React Hook Form, so every structural problem comes back as a
field-level message — in Arabic and English — keyed by the stable
`EgyptIdErrorCode`, instead of one generic "invalid ID".

Zod and React Hook Form appear **only in this snippet**. They are not
dependencies of this package; install them in your own app:

```bash
npm install @mohmad-dev/egypt-id-js zod react-hook-form @hookform/resolvers
```

All National IDs below are fabricated.

## Error messages for every code

`validateEgyptIdDetailed` can return eight codes. Map each one to a message
your users can act on:

| Code | English | العربية |
| --- | --- | --- |
| `empty` | National ID is required. | الرقم القومي مطلوب. |
| `non-digit` | National ID must contain digits only. | يجب أن يحتوي الرقم القومي على أرقام فقط. |
| `invalid-length` | National ID must be 14 digits. | يجب أن يكون الرقم القومي 14 رقماً. |
| `invalid-century` | National ID must start with 2 or 3. | يجب أن يبدأ الرقم القومي بـ 2 أو 3. |
| `invalid-date` | The birth date in this ID is not a real date. | تاريخ الميلاد في هذا الرقم غير صحيح. |
| `future-date` | The birth date in this ID is in the future. | تاريخ الميلاد في هذا الرقم في المستقبل. |
| `unknown-governorate` | The governorate code in this ID is not recognized. | كود المحافظة في هذا الرقم غير معروف. |
| `invalid-reference-date` | Could not validate the ID right now. | تعذّر التحقق من الرقم القومي الآن. |

## Schema

Normalize first, so Eastern Arabic digits (`٢٩٩٠١١٥٠١٠١٢٣٤`) typed by the user
are accepted and stored canonically, then run the detailed validator and
surface its first error code as the field message. The schema outputs the
normalized 14-digit ID.

```ts
// signup-schema.ts
import { z } from 'zod';
import {
  normalizeEgyptId,
  validateEgyptIdDetailed,
  type EgyptIdErrorCode,
} from '@mohmad-dev/egypt-id-js';

const MESSAGES: Record<'ar' | 'en', Record<EgyptIdErrorCode, string>> = {
  ar: {
    empty: 'الرقم القومي مطلوب.',
    'non-digit': 'يجب أن يحتوي الرقم القومي على أرقام فقط.',
    'invalid-length': 'يجب أن يكون الرقم القومي 14 رقماً.',
    'invalid-century': 'يجب أن يبدأ الرقم القومي بـ 2 أو 3.',
    'invalid-date': 'تاريخ الميلاد في هذا الرقم غير صحيح.',
    'future-date': 'تاريخ الميلاد في هذا الرقم في المستقبل.',
    'unknown-governorate': 'كود المحافظة في هذا الرقم غير معروف.',
    'invalid-reference-date': 'تعذّر التحقق من الرقم القومي الآن.',
  },
  en: {
    empty: 'National ID is required.',
    'non-digit': 'National ID must contain digits only.',
    'invalid-length': 'National ID must be 14 digits.',
    'invalid-century': 'National ID must start with 2 or 3.',
    'invalid-date': 'The birth date in this ID is not a real date.',
    'future-date': 'The birth date in this ID is in the future.',
    'unknown-governorate': 'The governorate code in this ID is not recognized.',
    'invalid-reference-date': 'Could not validate the ID right now.',
  },
};

export function signupSchema(lang: 'ar' | 'en' = 'ar') {
  return z.object({
    name: z.string().min(2),
    nationalId: z
      .string()
      .transform((value) => normalizeEgyptId(value))
      .superRefine((normalized, ctx) => {
        const result = validateEgyptIdDetailed(normalized);
        if (!result.valid) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: MESSAGES[lang][result.errors[0].code],
            params: { egyptIdCode: result.errors[0].code },
          });
        }
      }),
  });
}

export type SignupForm = z.infer<ReturnType<typeof signupSchema>>;
```

> Prefer ready-made schemas? `@mohmad-dev/egypt-id-js/zod` ships
> `egyptIdSchema({ lang: 'ar' })` with built-in messages — see
> [`zod-form.mjs`](zod-form.mjs). The manual wiring above is for when you
> want your own wording per error code.

## Form component

`zodResolver` runs the schema on submit (and on change after the first
submit, with `mode: 'onBlur'` below). Once the ID is valid, show the parsed
governorate and birth date back as a confirmation step — users spot typos
in their own data faster than any error message.

```tsx
// SignupForm.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { tryParseEgyptId } from '@mohmad-dev/egypt-id-js';
import { signupSchema, type SignupForm } from './signup-schema';

export function SignupForm() {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema('ar')),
    mode: 'onBlur',
  });

  // Live confirmation once the typed ID parses (Arabic digits included).
  const info = tryParseEgyptId(watch('nationalId') ?? '');

  const onSubmit = (data: SignupForm) => {
    // data.nationalId is the normalized 14-digit ID.
    console.log(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <label>
        الاسم
        <input {...register('name')} autoComplete="name" />
      </label>
      {errors.name && <p role="alert">{errors.name.message}</p>}

      <label>
        الرقم القومي
        <input
          {...register('nationalId')}
          inputMode="numeric"
          autoComplete="off"
          aria-invalid={Boolean(errors.nationalId)}
        />
      </label>
      {errors.nationalId && <p role="alert">{errors.nationalId.message}</p>}

      {info && !errors.nationalId && (
        <p>
          {info.governorateAr} · {info.birthDate}
        </p>
      )}

      <button type="submit">إنشاء الحساب</button>
    </form>
  );
}
```

Try it with the fabricated ID `29901150101234` (or the same digits typed in
Arabic: `٢٩٩٠١١٥٠١٠١٢٣٤`) — the confirmation line shows القاهرة ·
1999-01-15. Shorten it to `123` and the field error becomes
"يجب أن يكون الرقم القومي 14 رقماً." (`invalid-length`).

## Always re-validate on the server

Client-side validation is UX, not security. Anyone can bypass the form and
POST directly to your API, so run the same check server-side before trusting
the value — the schema above is plain TypeScript and can be imported by your
server handler unchanged:

```ts
const parsed = signupSchema('ar').safeParse(await request.json());
if (!parsed.success) {
  return Response.json({ errors: parsed.error.flatten() }, { status: 422 });
}
// parsed.data.nationalId is normalized and structurally valid.
```

Structural validation only proves the ID is well-formed (real birth date,
known governorate). It does not prove the ID was issued or belongs to the
person presenting it.
