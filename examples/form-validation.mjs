/**
 * Example: validate a National ID form field and prefill the rest of the
 * form from it, with Arabic error messages keyed by the stable error
 * codes from `validateEgyptIdDetailed` (see docs/api-stability.md).
 *
 * Works in any framework: call `validateNationalIdField` on submit (or
 * on blur) and render `error` / `prefill` however your UI does it.
 * All IDs below are synthetic.
 */
import { maskEgyptId, validateEgyptIdDetailed } from '@mohmad-dev/egypt-id-js';

const ERROR_MESSAGES_AR = {
  empty: 'من فضلك أدخل الرقم القومي',
  'non-digit': 'الرقم القومي يجب أن يحتوي على أرقام فقط',
  'invalid-length': 'الرقم القومي يجب أن يكون 14 رقمًا',
  'invalid-century': 'الرقم القومي يجب أن يبدأ بـ 2 أو 3',
  'invalid-date': 'تاريخ الميلاد داخل الرقم القومي غير صحيح',
  'future-date': 'تاريخ الميلاد داخل الرقم القومي في المستقبل',
  'unknown-governorate': 'كود المحافظة داخل الرقم القومي غير معروف',
  'invalid-reference-date': 'حدث خطأ، حاول مرة أخرى',
};

/**
 * @param {string} value raw input, Western or Arabic-Indic digits
 * @param {Date} [referenceDate] injectable for tests; defaults to today
 * @returns {{ ok: true, error: null, prefill: object, maskedId: string }
 *          | { ok: false, error: string, prefill: null, maskedId: null }}
 */
export function validateNationalIdField(value, referenceDate = new Date()) {
  const result = validateEgyptIdDetailed(value, referenceDate);
  if (!result.valid || !result.info) {
    const first = result.errors[0];
    return {
      ok: false,
      error: ERROR_MESSAGES_AR[first?.code] ?? 'الرقم القومي غير صحيح',
      prefill: null,
      maskedId: null,
    };
  }
  const { info } = result;
  return {
    ok: true,
    error: null,
    // Safe to show back to the user / put in a confirmation screen.
    // Never log or display the full ID when the masked form will do.
    maskedId: maskEgyptId(info.id, referenceDate),
    prefill: {
      birthDate: info.birthDate,
      governorateAr: info.governorateAr,
      gender: info.gender,
      age: info.age,
    },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const ref = new Date(Date.UTC(2026, 0, 15));
  console.log(validateNationalIdField('29901150101234', ref)); // valid, Cairo
  console.log(validateNationalIdField('٢٩٩٠١١٥٠١٠١٢٣٤', ref)); // same ID, Arabic-Indic digits
  console.log(validateNationalIdField('29902300101234', ref)); // Feb 30 -> invalid-date
  console.log(validateNationalIdField('123', ref)); // too short -> invalid-length
}
