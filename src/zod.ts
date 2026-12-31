/**
 * Zod schemas for Egyptian National IDs.
 *
 * This entry point (`@mohmad-dev/egypt-id-js/zod`) is the only part of the
 * package that depends on zod, and zod is an *optional* peer dependency:
 * importing the main entry never pulls zod in, and non-zod users install
 * nothing extra.
 *
 * @example
 * import { egyptIdSchema, egyptIdInfoSchema } from '@mohmad-dev/egypt-id-js/zod';
 *
 * const id = egyptIdSchema({ minAge: 18, lang: 'ar' });
 * id.parse('٢٩٩٠١١٥٠١٠١٢٣٤'); // '29901150101234' (normalized)
 *
 * const info = egyptIdInfoSchema();
 * info.parse('29901150101234'); // EgyptIdInfo { birthDate, age, ... }
 */
import { z } from 'zod';
import {
  normalizeEgyptId,
  validateEgyptIdDetailed,
  type EgyptIdErrorCode,
  type EgyptIdInfo,
} from './index.js';

export type { EgyptIdErrorCode, EgyptIdInfo };

/**
 * Every code a zod issue from these schemas can carry in
 * `issue.params.egyptIdCode`: the core validation codes plus the two
 * age-gate codes that exist only in this layer.
 */
export type EgyptIdZodErrorCode = EgyptIdErrorCode | 'too-young' | 'too-old';

export interface EgyptIdSchemaOptions {
  /**
   * Language of the default error messages. Defaults to `'en'`.
   * An unrecognized value (only possible from untyped JS) falls back
   * to `'en'` instead of throwing during validation.
   */
  lang?: 'en' | 'ar';
  /** Reject IDs whose owner is younger than this many years (`too-young`). */
  minAge?: number;
  /** Reject IDs whose owner is older than this many years (`too-old`). */
  maxAge?: number;
  /**
   * Date ages and future-birth checks are computed against. Captured when
   * the schema is created; omit it to use the current date on every parse.
   */
  referenceDate?: Date;
  /**
   * Per-code message overrides. `{minAge}` / `{maxAge}` placeholders in
   * `too-young` / `too-old` messages are replaced with the configured ages.
   */
  messages?: Partial<Record<EgyptIdZodErrorCode, string>>;
}

const MESSAGES: Record<'en' | 'ar', Record<EgyptIdZodErrorCode, string>> = {
  en: {
    empty: 'National ID is required.',
    'non-digit': 'National ID must contain digits only.',
    'invalid-length': 'National ID must be 14 digits.',
    'invalid-century': 'National ID must start with 2 (1900s) or 3 (2000s).',
    'invalid-date': 'National ID contains an invalid birth date.',
    'future-date': 'Birth date in the National ID is in the future.',
    'unknown-governorate': 'National ID contains an unknown governorate code.',
    'invalid-reference-date': 'Invalid reference date.',
    'too-young': 'You must be at least {minAge} years old.',
    'too-old': 'You must be at most {maxAge} years old.',
  },
  ar: {
    empty: 'الرقم القومي مطلوب.',
    'non-digit': 'يجب أن يحتوي الرقم القومي على أرقام فقط.',
    'invalid-length': 'يجب أن يكون الرقم القومي 14 رقماً.',
    'invalid-century': 'يجب أن يبدأ الرقم القومي بـ 2 (القرن العشرون) أو 3 (القرن الحادي والعشرون).',
    'invalid-date': 'يحتوي الرقم القومي على تاريخ ميلاد غير صالح.',
    'future-date': 'تاريخ الميلاد في الرقم القومي في المستقبل.',
    'unknown-governorate': 'يحتوي الرقم القومي على كود محافظة غير معروف.',
    'invalid-reference-date': 'تاريخ مرجعي غير صالح.',
    'too-young': 'يجب أن يكون عمرك {minAge} سنة على الأقل.',
    'too-old': 'يجب أن يكون عمرك {maxAge} سنة على الأكثر.',
  },
};

function normalizeOptions(
  options: EgyptIdSchemaOptions | null | undefined,
): EgyptIdSchemaOptions {
  return options !== null && options !== undefined && typeof options === 'object'
    ? options
    : {};
}

function assertSaneOptions(options: EgyptIdSchemaOptions): void {
  for (const key of ['minAge', 'maxAge'] as const) {
    const value = options[key];
    if (value !== undefined && (!Number.isFinite(value) || value < 0)) {
      throw new RangeError(`${key} must be a non-negative number.`);
    }
  }
  if (
    options.minAge !== undefined &&
    options.maxAge !== undefined &&
    options.minAge > options.maxAge
  ) {
    throw new RangeError('minAge must not be greater than maxAge.');
  }
}

/**
 * Shared validation core: adds one zod issue per problem found (each with
 * `params.egyptIdCode` set to the stable machine-readable code) and returns
 * the parsed info when the ID is valid and inside the age gate, else null.
 */
function check(
  value: string,
  ctx: z.RefinementCtx,
  options: EgyptIdSchemaOptions,
): EgyptIdInfo | null {
  // Own-property check, not a bare lookup: MESSAGES is an object literal,
  // so an untyped lang like 'constructor' or '__proto__' would otherwise
  // resolve through Object.prototype and crash on the first error message.
  const lang =
    options.lang !== undefined && Object.hasOwn(MESSAGES, options.lang)
      ? options.lang
      : 'en';
  const message = (code: EgyptIdZodErrorCode): string => {
    const override =
      options.messages !== null &&
      options.messages !== undefined &&
      typeof options.messages === 'object' &&
      Object.hasOwn(options.messages, code)
        ? options.messages[code]
        : undefined;
    const template =
      override !== undefined && override !== null
        ? String(override)
        : MESSAGES[lang][code];
    return template
      .replace('{minAge}', String(options.minAge ?? ''))
      .replace('{maxAge}', String(options.maxAge ?? ''));
  };

  const result = validateEgyptIdDetailed(value, options.referenceDate ?? new Date());
  for (const error of result.errors) {
    ctx.addIssue({
      code: 'custom',
      message: message(error.code),
      params: { egyptIdCode: error.code },
    });
  }
  if (!result.valid || !result.info) return null;

  if (options.minAge !== undefined && result.info.age < options.minAge) {
    ctx.addIssue({
      code: 'custom',
      message: message('too-young'),
      params: { egyptIdCode: 'too-young' },
    });
    return null;
  }
  if (options.maxAge !== undefined && result.info.age > options.maxAge) {
    ctx.addIssue({
      code: 'custom',
      message: message('too-old'),
      params: { egyptIdCode: 'too-old' },
    });
    return null;
  }
  return result.info;
}

/**
 * Schema for an Egyptian National ID string.
 *
 * Accepts Western, Arabic-Indic (٠١٢٣) and extended Arabic-Indic (۰۱۲۳)
 * digits, with optional spaces/dashes, and outputs the normalized
 * 14-digit ID so forms store a canonical value.
 */
export function egyptIdSchema(options: EgyptIdSchemaOptions = {}) {
  const opts = normalizeOptions(options);
  assertSaneOptions(opts);
  return z
    .string()
    .superRefine((value, ctx) => {
      check(value, ctx, opts);
    })
    .transform((value) => normalizeEgyptId(value));
}

/**
 * Like {@link egyptIdSchema}, but outputs the parsed {@link EgyptIdInfo}
 * (birth date, governorate, gender, age) instead of the ID string.
 */
export function egyptIdInfoSchema(options: EgyptIdSchemaOptions = {}) {
  const opts = normalizeOptions(options);
  assertSaneOptions(opts);
  return z.string().transform((value, ctx) => {
    const info = check(value, ctx, opts);
    return info ?? z.NEVER;
  });
}
