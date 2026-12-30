# Next.js form validation

This example checks an Egyptian National ID in a Next.js App Router form. It works the same way in any React app.

```bash
npm install @mohmad-dev/egypt-id-js
```

Create `app/national-id/page.tsx`:

```tsx
'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { isValidEgyptId, tryParseEgyptId } from '@mohmad-dev/egypt-id-js';

export default function NationalIdPage() {
  const [nationalId, setNationalId] = useState('');
  const [message, setMessage] = useState('');

  const showError = nationalId !== '' && !isValidEgyptId(nationalId);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const info = tryParseEgyptId(nationalId);
    setMessage(
      info
        ? `Born ${info.birthDate} in ${info.governorateEn}`
        : 'Enter a valid 14-digit National ID.',
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="national-id">National ID</label>
      <input
        id="national-id"
        inputMode="numeric"
        value={nationalId}
        onChange={(event) => {
          setNationalId(event.target.value);
          setMessage('');
        }}
        aria-invalid={showError}
      />
      <button type="submit">Check</button>
      <p role="status">{message}</p>
    </form>
  );
}
```

Run `npm run dev`, open `/national-id` and enter the fabricated ID `29901150101234`. The page shows `Born 1999-01-15 in Cairo`.

- `isValidEgyptId` returns `true` or `false`, which is enough to mark the field as invalid.
- `tryParseEgyptId` returns the parsed details, or `null` for an invalid ID, so no `try`/`catch` is needed.
- Both accept Eastern Arabic digits. Use `normalizeEgyptId` before you store the value.

Browser checks can be bypassed, so validate the ID again on the server before you use it. A valid result means that the ID is well-formed, not that it was issued. Use fabricated IDs only in tests and examples.
