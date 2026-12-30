// Zod schema — uses the built-in `/zod` subpath (zod is an optional peer).
// npm install @mohmad-dev/egypt-id-js zod
import { z } from 'zod';
import { egyptIdInfoSchema, egyptIdSchema } from '@mohmad-dev/egypt-id-js/zod';

// Signup form: string in -> normalized 14-digit string out, 18+ gate,
// Arabic messages. Arabic-Indic digits / spaces / dashes are accepted.
export const signupSchema = z.object({
  name: z.string().min(2),
  nationalId: egyptIdSchema({ minAge: 18, lang: 'ar' }),
});

// KYC variant: string in -> parsed EgyptIdInfo out (birthDate, governorate,
// gender, age), so downstream code never re-parses.
export const kycSchema = z.object({
  nationalId: egyptIdInfoSchema({ minAge: 18 }),
});

/** Extract stable egypt-id error codes from a failed safeParse. */
export function egyptIdCodes(error) {
  return error.issues
    .map((issue) => issue.params?.egyptIdCode)
    .filter(Boolean);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(signupSchema.parse({ name: 'Mona', nationalId: '٢٩٩٠١١٥٠١٠١٢٣٤' }));
  const bad = signupSchema.safeParse({ name: 'Mona', nationalId: '31001150101234' });
  console.log(bad.success, bad.success ? null : egyptIdCodes(bad.error));
}
