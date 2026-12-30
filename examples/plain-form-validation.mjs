// Plain form validation — no framework, no build step.
// Works in the browser (<script type="module">) and in Node.
// npm install @mohmad-dev/egypt-id-js
import {
  getEgyptIdErrorMessage,
  maskEgyptId,
  validateEgyptIdDetailed,
} from '@mohmad-dev/egypt-id-js';

/**
 * Validate one National ID field.
 * Returns everything a form needs: localized message for the user,
 * a stable `errorCode` for your own copy/analytics, prefill data on
 * success, and a masked ID safe to show/log. Never throws on bad input.
 *
 * @param {unknown} value raw input value (Arabic-Indic digits OK)
 * @param {{ lang?: 'en'|'ar', minAge?: number, referenceDate?: Date }} [options]
 */
export function validateNationalIdField(value, options = {}) {
  const { lang = 'ar', minAge, referenceDate } = options;
  if (typeof value !== 'string' || value.trim() === '') {
    return failure('empty', lang);
  }
  const result = validateEgyptIdDetailed(value, referenceDate);
  if (!result.valid || !result.info) {
    return failure(result.errors[0]?.code ?? 'invalid-length', lang);
  }
  if (minAge !== undefined && result.info.age < minAge) {
    return {
      valid: false,
      errorCode: 'too-young',
      message:
        lang === 'ar'
          ? `يجب أن يكون العمر ${minAge} سنة أو أكثر.`
          : `You must be ${minAge} or older.`,
      info: result.info,
      maskedId: maskEgyptId(result.info.id, referenceDate),
    };
  }
  return {
    valid: true,
    errorCode: null,
    message: null,
    // Prefill birthDate / governorateAr / gender from here instead of
    // asking the user to type them again (and disagree with the ID).
    info: result.info,
    maskedId: maskEgyptId(result.info.id, referenceDate),
  };
}

function failure(errorCode, lang) {
  return {
    valid: false,
    errorCode,
    message: getEgyptIdErrorMessage(errorCode, lang),
    info: null,
    maskedId: null,
  };
}

// Browser wiring (skipped in Node): <form id="signup"><input name="nationalId">
// <p id="nationalId-error"></p> … </form>
if (typeof document !== 'undefined') {
  const form = document.querySelector('#signup');
  form?.addEventListener('submit', (event) => {
    const input = form.querySelector('[name="nationalId"]');
    const errorEl = document.querySelector('#nationalId-error');
    const { valid, message } = validateNationalIdField(input.value, { minAge: 18 });
    if (!valid) {
      event.preventDefault();
      if (errorEl) errorEl.textContent = message;
      input.setAttribute('aria-invalid', 'true');
      input.focus();
    }
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(validateNationalIdField('٢٩٩٠١١٥٠١٠١٢٣٤', { minAge: 18 }));
  console.log(validateNationalIdField('123'));
}
