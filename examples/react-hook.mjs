// React hook — standalone field state without React Hook Form / Formik.
// (Using RHF? Prefer egyptIdSchema from '@mohmad-dev/egypt-id-js/zod'
// with zodResolver — see zod-schema.mjs.)
// npm install @mohmad-dev/egypt-id-js react
import { useMemo, useState } from 'react';
import { validateNationalIdField } from './plain-form-validation.mjs';

/**
 * Pure field state (exported for tests / non-React use):
 * don't show an error while the user is still typing their first
 * 14 digits — only after blur (touched) or once the value is complete.
 */
export function getEgyptIdFieldState(value, options = {}) {
  const { touched = false, ...validateOptions } = options;
  const result = validateNationalIdField(value, validateOptions);
  const complete = typeof value === 'string' && value.replace(/[\s-]/g, '').length >= 14;
  return {
    ...result,
    showError: !result.valid && value !== '' && (touched || complete),
  };
}

/**
 * const id = useEgyptId({ minAge: 18, lang: 'ar' });
 * <input {...id.inputProps} inputMode="numeric" dir="ltr" autoComplete="off" />
 * {id.showError && <p role="alert">{id.message}</p>}
 * {id.valid && <p>{id.info.governorateAr} · {id.info.birthDate}</p>}
 * Submit id.info.id (normalized), never the raw typed value.
 */
export function useEgyptId(options = {}) {
  const [value, setValue] = useState(options.initialValue ?? '');
  const [touched, setTouched] = useState(false);
  const state = useMemo(
    () => getEgyptIdFieldState(value, { ...options, touched }),
    // options is a small literal in typical call sites; depend on its fields
    [value, touched, options.lang, options.minAge, options.referenceDate],
  );
  return {
    value,
    setValue,
    touched,
    ...state,
    inputProps: {
      value,
      onChange: (event) => setValue(event.target.value),
      onBlur: () => setTouched(true),
      'aria-invalid': state.showError || undefined,
    },
    reset: () => {
      setValue('');
      setTouched(false);
    },
  };
}
