// Yup schema — for Formik / Yup-based forms (no built-in subpath needed).
// npm install @mohmad-dev/egypt-id-js yup
import * as yup from 'yup';
import {
  getEgyptIdErrorMessage,
  validateEgyptIdDetailed,
} from '@mohmad-dev/egypt-id-js';

/**
 * Yup string schema for an Egyptian National ID.
 * - Accepts Arabic-Indic digits, spaces and dashes; the cast value is the
 *   normalized 14-digit ID, so Formik submits a canonical value.
 * - Failures carry a stable code in `error.params.egyptIdCode`
 *   (core codes, plus 'too-young' / 'too-old' from the age gate).
 *
 * @param {{ lang?: 'en'|'ar', minAge?: number, maxAge?: number,
 *           referenceDate?: Date, message?: string }} [options]
 */
export function egyptIdYup(options = {}) {
  const { lang = 'en', minAge, maxAge, referenceDate, message } = options;
  return yup
    .string()
    .transform((value) =>
      typeof value === 'string'
        ? validateEgyptIdDetailed(value, referenceDate).normalized || value
        : value,
    )
    .test('egypt-id', message ?? 'Invalid National ID', function (value) {
      if (value == null || value === '') return true; // let .required() own emptiness
      const result = validateEgyptIdDetailed(value, referenceDate);
      if (!result.valid || !result.info) {
        const code = result.errors[0]?.code ?? 'invalid-length';
        return this.createError({
          message: message ?? getEgyptIdErrorMessage(code, lang),
          params: { egyptIdCode: code },
        });
      }
      if (minAge !== undefined && result.info.age < minAge) {
        return this.createError({
          message:
            message ??
            (lang === 'ar'
              ? `يجب أن يكون العمر ${minAge} سنة أو أكثر.`
              : `You must be ${minAge} or older.`),
          params: { egyptIdCode: 'too-young' },
        });
      }
      if (maxAge !== undefined && result.info.age > maxAge) {
        return this.createError({
          message:
            message ??
            (lang === 'ar'
              ? `يجب أن يكون العمر ${maxAge} سنة أو أقل.`
              : `You must be ${maxAge} or younger.`),
          params: { egyptIdCode: 'too-old' },
        });
      }
      return true;
    });
}

export const signupSchema = yup.object({
  name: yup.string().min(2).required(),
  nationalId: egyptIdYup({ minAge: 18, lang: 'ar' }).required(),
});

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(await signupSchema.validate({ name: 'Mona', nationalId: '٢٩٩٠١١٥٠١٠١٢٣٤' }));
  try {
    await signupSchema.validate({ name: 'Mona', nationalId: '123' });
  } catch (err) {
    console.log(err.errors, err.params?.egyptIdCode);
  }
}
