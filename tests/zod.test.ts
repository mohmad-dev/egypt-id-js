import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { egyptIdInfoSchema, egyptIdSchema } from '../src/zod.js';

// Born 1999-01-15, Cairo (01). Age 27 on the reference date below.
const VALID = '29901150101234';
const REF = new Date(Date.UTC(2026, 0, 15));

function codes(result: { success: boolean; error?: z.ZodError }): string[] {
  if (result.success || !result.error) return [];
  return result.error.issues.map(
    (issue) =>
      (issue as { params?: { egyptIdCode?: string } }).params?.egyptIdCode ?? '',
  );
}

describe('egyptIdSchema', () => {
  it('parses a valid ID to itself', () => {
    expect(egyptIdSchema({ referenceDate: REF }).parse(VALID)).toBe(VALID);
  });

  it('normalizes Arabic-Indic digits to the canonical 14-digit string', () => {
    const schema = egyptIdSchema({ referenceDate: REF });
    expect(schema.parse('٢٩٩٠١١٥٠١٠١٢٣٤')).toBe(VALID);
    expect(schema.parse('۲۹۹۰۱۱۵۰۱۰۱۲۳۴')).toBe(VALID);
  });

  it('accepts spaces and dashes and strips them', () => {
    const schema = egyptIdSchema({ referenceDate: REF });
    expect(schema.parse('2990115 0101234')).toBe(VALID);
    expect(schema.parse('2990-1150-1012-34')).toBe(VALID);
  });

  it('surfaces every core error code in params.egyptIdCode', () => {
    const schema = egyptIdSchema({ referenceDate: REF });
    const cases: Array<[string, string]> = [
      ['', 'empty'],
      ['2990115010123a', 'non-digit'],
      ['2990115', 'invalid-length'],
      ['49901150101234', 'invalid-century'],
      ['29902300101234', 'invalid-date'],
      ['32612310101234', 'future-date'],
      ['29901159901234', 'unknown-governorate'],
    ];
    for (const [input, code] of cases) {
      const result = schema.safeParse(input);
      expect(result.success).toBe(false);
      expect(codes(result)).toContain(code);
    }
  });

  it('reports an invalid reference date instead of throwing', () => {
    const schema = egyptIdSchema({ referenceDate: new Date(Number.NaN) });
    const result = schema.safeParse(VALID);
    expect(result.success).toBe(false);
    expect(codes(result)).toEqual(['invalid-reference-date']);
  });

  it('collects multiple problems as separate issues', () => {
    const result = egyptIdSchema({ referenceDate: REF }).safeParse('29902309901234');
    expect(result.success).toBe(false);
    expect(codes(result)).toEqual(
      expect.arrayContaining(['invalid-date', 'unknown-governorate']),
    );
  });

  it('uses English messages by default', () => {
    const result = egyptIdSchema({ referenceDate: REF }).safeParse('2990115');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('National ID must be 14 digits.');
    }
  });

  it('uses Arabic messages with lang: ar', () => {
    const result = egyptIdSchema({ referenceDate: REF, lang: 'ar' }).safeParse('2990115');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('يجب أن يكون الرقم القومي 14 رقماً.');
    }
  });

  it('falls back to English for inherited-property and invalid lang values', () => {
    // Regression: MESSAGES[lang] on an object literal resolves
    // 'constructor'/'toString'/'__proto__' through Object.prototype,
    // which used to crash with a TypeError on the first error message
    // instead of returning a failed safeParse. Only reachable from
    // untyped JS or a cast, hence the casts below.
    const badLangs = [
      'constructor',
      'toString',
      'hasOwnProperty',
      'valueOf',
      '__proto__',
      'fr',
      'EN',
      '',
    ] as unknown as Array<'en' | 'ar'>;
    for (const lang of badLangs) {
      const schema = egyptIdSchema({ referenceDate: REF, lang });
      const result = schema.safeParse('2990115');
      expect(result.success).toBe(false);
      expect(codes(result)).toEqual(['invalid-length']);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe(
          'National ID must be 14 digits.',
        );
      }
      // A valid ID still parses; the bad lang must not break the happy path.
      expect(schema.parse(VALID)).toBe(VALID);
    }
  });

  it('falls back to English for age-gate messages with a bad lang', () => {
    const dayBefore = new Date(Date.UTC(2026, 0, 14));
    const schema = egyptIdSchema({
      minAge: 18,
      referenceDate: dayBefore,
      lang: 'constructor' as unknown as 'en',
    });
    const result = schema.safeParse('30801150101234');
    expect(result.success).toBe(false);
    expect(codes(result)).toEqual(['too-young']);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        'You must be at least 18 years old.',
      );
    }
  });

  it('falls back to English in egyptIdInfoSchema with a bad lang', () => {
    const schema = egyptIdInfoSchema({
      referenceDate: REF,
      lang: '__proto__' as unknown as 'en',
    });
    const result = schema.safeParse('29901159901234');
    expect(result.success).toBe(false);
    expect(codes(result)).toEqual(['unknown-governorate']);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        'National ID contains an unknown governorate code.',
      );
    }
  });

  it('lets messages overrides win over both languages', () => {
    const schema = egyptIdSchema({
      referenceDate: REF,
      lang: 'ar',
      messages: { 'invalid-length': 'ID must be exactly 14 digits, please.' },
    });
    const result = schema.safeParse('2990115');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('ID must be exactly 14 digits, please.');
    }
  });

  it('rejects non-string input', () => {
    expect(egyptIdSchema().safeParse(29901150101234).success).toBe(false);
    expect(egyptIdSchema().safeParse(undefined).success).toBe(false);
  });

  it('composes inside an object schema with the right issue path', () => {
    const form = z.object({ nationalId: egyptIdSchema({ referenceDate: REF }) });
    expect(form.parse({ nationalId: '٢٩٩٠١١٥٠١٠١٢٣٤' })).toEqual({ nationalId: VALID });
    const result = form.safeParse({ nationalId: '123' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(['nationalId']);
      expect(codes(result)).toContain('invalid-length');
    }
  });
});

describe('egyptIdSchema age gate', () => {
  // Born 2008-01-15: turns exactly 18 on 2026-01-15.
  const TURNS_18 = '30801150101234';

  it('passes minAge on the exact birthday', () => {
    const schema = egyptIdSchema({ minAge: 18, referenceDate: REF });
    expect(schema.parse(TURNS_18)).toBe(TURNS_18);
  });

  it('fails minAge the day before with too-young', () => {
    const dayBefore = new Date(Date.UTC(2026, 0, 14));
    const result = egyptIdSchema({ minAge: 18, referenceDate: dayBefore }).safeParse(TURNS_18);
    expect(result.success).toBe(false);
    expect(codes(result)).toEqual(['too-young']);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('You must be at least 18 years old.');
    }
  });

  it('renders the Arabic too-young message with the age filled in', () => {
    const dayBefore = new Date(Date.UTC(2026, 0, 14));
    const result = egyptIdSchema({
      minAge: 18,
      lang: 'ar',
      referenceDate: dayBefore,
    }).safeParse(TURNS_18);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('يجب أن يكون عمرك 18 سنة على الأقل.');
    }
  });

  it('supports {minAge} placeholders in message overrides', () => {
    const result = egyptIdSchema({
      minAge: 21,
      referenceDate: REF,
      messages: { 'too-young': 'Adults {minAge}+ only.' },
    }).safeParse(TURNS_18);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Adults 21+ only.');
    }
  });

  it('enforces maxAge inclusively', () => {
    // VALID is 27 on REF.
    expect(egyptIdSchema({ maxAge: 27, referenceDate: REF }).parse(VALID)).toBe(VALID);
    const result = egyptIdSchema({ maxAge: 26, referenceDate: REF }).safeParse(VALID);
    expect(result.success).toBe(false);
    expect(codes(result)).toEqual(['too-old']);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('You must be at most 26 years old.');
    }
  });

  it('does not run the age gate on an otherwise-invalid ID', () => {
    const result = egyptIdSchema({ minAge: 18, referenceDate: REF }).safeParse('123');
    expect(codes(result)).toEqual(['invalid-length']);
  });

  it('rejects nonsensical age options at schema creation', () => {
    expect(() => egyptIdSchema({ minAge: 30, maxAge: 18 })).toThrow(RangeError);
    expect(() => egyptIdSchema({ minAge: -1 })).toThrow(RangeError);
    expect(() => egyptIdInfoSchema({ maxAge: Number.NaN })).toThrow(RangeError);
  });
});

describe('egyptIdInfoSchema', () => {
  it('outputs the full EgyptIdInfo shape', () => {
    const info = egyptIdInfoSchema({ referenceDate: REF }).parse('٢٩٩٠١١٥٠١٠١٢٣٤');
    expect(info).toEqual({
      id: VALID,
      birthDate: '1999-01-15',
      century: 1900,
      governorateCode: '01',
      governorateAr: 'القاهرة',
      governorateEn: 'Cairo',
      gender: 'male',
      age: 27,
    });
  });

  it('fails with the same codes and params as egyptIdSchema', () => {
    const result = egyptIdInfoSchema({ referenceDate: REF }).safeParse('29901159901234');
    expect(result.success).toBe(false);
    expect(codes(result)).toEqual(['unknown-governorate']);
  });

  it('applies the age gate', () => {
    const result = egyptIdInfoSchema({ minAge: 30, referenceDate: REF }).safeParse(VALID);
    expect(result.success).toBe(false);
    expect(codes(result)).toEqual(['too-young']);
  });
});

describe('zod options hardening regressions', () => {
  it('handles null options without throwing TypeError on minAge', () => {
    const idSchema = egyptIdSchema(null as unknown as Parameters<typeof egyptIdSchema>[0]);
    expect(idSchema.parse(VALID)).toBe(VALID);
    const badId = idSchema.safeParse('123');
    expect(badId.success).toBe(false);
    expect(codes(badId)).toEqual(['invalid-length']);

    const infoSchema = egyptIdInfoSchema(
      null as unknown as Parameters<typeof egyptIdInfoSchema>[0],
    );
    expect(infoSchema.parse(VALID).id).toBe(VALID);
    const badInfo = infoSchema.safeParse('123');
    expect(badInfo.success).toBe(false);
    expect(codes(badInfo)).toEqual(['invalid-length']);
  });

  it('handles numeric message overrides in safeParse without crashing at .replace', () => {
    const idSchema = egyptIdSchema({
      referenceDate: REF,
      messages: {
        'invalid-length': 400 as unknown as string,
      },
    });
    const idResult = idSchema.safeParse('123');
    expect(idResult.success).toBe(false);
    expect(codes(idResult)).toEqual(['invalid-length']);
    if (!idResult.success) {
      expect(idResult.error.issues[0]?.message).toBe('400');
    }

    const infoSchema = egyptIdInfoSchema({
      minAge: 30,
      referenceDate: REF,
      messages: {
        'too-young': 30 as unknown as string,
      },
    });
    const infoResult = infoSchema.safeParse(VALID);
    expect(infoResult.success).toBe(false);
    expect(codes(infoResult)).toEqual(['too-young']);
    if (!infoResult.success) {
      expect(infoResult.error.issues[0]?.message).toBe('30');
    }
  });
});
