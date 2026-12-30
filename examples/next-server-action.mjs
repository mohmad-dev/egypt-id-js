// Next.js Server Action (App Router) — re-validate on the server even if
// the client already did; return stable codes, never echo the full ID.
// In a Next app this file is `app/actions.ts` with types added; the
// 'use server' directive below is what Next looks for.
'use server';

import {
  getEgyptIdErrorMessage,
  maskEgyptId,
  validateEgyptIdDetailed,
} from '@mohmad-dev/egypt-id-js';

/**
 * Factory so options (and tests) can inject minAge/lang/referenceDate.
 * The returned action matches useActionState's (prevState, formData) shape.
 */
export function createRegisterAction(options = {}) {
  const { minAge = 18, lang = 'ar', referenceDate } = options;
  return async function registerAction(_prevState, formData) {
    const value = formData?.get?.('nationalId');
    if (typeof value !== 'string' || value.trim() === '') {
      return {
        ok: false,
        fieldErrors: {
          nationalId: { code: 'missing', message: getEgyptIdErrorMessage('empty', lang) },
        },
      };
    }
    const result = validateEgyptIdDetailed(value, referenceDate);
    if (!result.valid || !result.info) {
      const code = result.errors[0]?.code ?? 'invalid-length';
      return {
        ok: false,
        fieldErrors: {
          nationalId: { code, message: getEgyptIdErrorMessage(code, lang) },
        },
      };
    }
    if (minAge !== undefined && result.info.age < minAge) {
      return {
        ok: false,
        fieldErrors: {
          nationalId: {
            code: 'too-young',
            message:
              lang === 'ar'
                ? `يجب أن يكون العمر ${minAge} سنة أو أكثر.`
                : `You must be ${minAge} or older.`,
          },
        },
      };
    }
    // Persist result.info.id (normalized) server-side; send the client
    // only the masked ID + prefill fields.
    return {
      ok: true,
      maskedId: maskEgyptId(result.info.id, referenceDate),
      prefill: {
        birthDate: result.info.birthDate,
        governorateAr: result.info.governorateAr,
        gender: result.info.gender,
      },
    };
  };
}

export const register = createRegisterAction();
