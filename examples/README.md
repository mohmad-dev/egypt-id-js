# Examples

Runnable, dependency-free examples. Each file exports a small function
you can copy into your own project and also runs a synthetic demo when
executed directly. All National IDs in the examples are fabricated.

| File | Shows |
| --- | --- |
| [`form-validation.mjs`](form-validation.mjs) | Form-field validation with Arabic error messages keyed by error code, plus prefill data (birth date, governorate, gender, age) and a masked ID for display. |
| [`batch-import.mjs`](batch-import.mjs) | Auditing a spreadsheet/CSV import: rejected rows with error codes, duplicates across Western/Arabic-Indic digits, batch summary, oldest-first ordering. |
| [`zod-react-hook-form.md`](zod-react-hook-form.md) | Signup form with Zod + React Hook Form: detailed error codes mapped to Arabic/English field messages, Arabic-digit input, parsed governorate/birth-date confirmation, and a server-side re-validation note. Snippet only — Zod/RHF are not package dependencies. |
| [`nextjs-form-validation.md`](nextjs-form-validation.md) | Next.js App Router form: marks an invalid ID with `isValidEgyptId`, then shows the parsed birth date and governorate with `tryParseEgyptId`. Snippet only. |
| [`api-handler.mjs`](api-handler.mjs) | A framework-free server handler with an 18+ age gate that returns stable error codes and never echoes the full ID. |
| [`hono.mjs`](hono.mjs) | A Hono route handler (`app.post('/verify', verifyNationalId)`) with an 18+ age gate; dependency-free and runnable on its own via a fake Hono context. |
| [`../docs/playground.html`](../docs/playground.html) | Interactive browser playground: paste a fabricated ID, see parsed fields or detailed EN/AR error messages live. Runs 100% client-side, stores nothing. |

In your own project, after `npm install @mohmad-dev/egypt-id-js`:

```bash
node form-validation.mjs
node batch-import.mjs
node api-handler.mjs
node hono.mjs
```

From a checkout of this repository, the examples import the package by
name (Node self-referencing), so build first:

```bash
npm run build
node examples/form-validation.mjs
# or all three:
npm run examples
```

Validation here is structural only — format, real birth date, known
governorate. It does not prove an ID was issued or belongs to the
person presenting it. See "Limitations" in the main README.
