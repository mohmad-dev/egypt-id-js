import { describe, expect, it } from 'vitest';
import { EGYPT_GOVERNORATES, formatEgyptId, isValidEgyptId, maskEgyptId, normalizeEgyptId, parseEgyptId } from '../src/index.js';

describe('@mohmad-dev/egypt-id-js', () => {
  const ref = new Date(Date.UTC(2026, 11, 24));

  it('parses valid 1900s and 2000s IDs with accurate age, governorate, and gender', () => {
    const male = parseEgyptId('29901150101234', ref);
    expect(male).toEqual({
      id: '29901150101234',
      birthDate: '1999-01-15',
      century: 1900,
      governorateCode: '01',
      governorateAr: 'القاهرة',
      governorateEn: 'Cairo',
      gender: 'male',
      age: 27,
    });

    const female = parseEgyptId('30508200201241', ref);
    expect(female.birthDate).toBe('2005-08-20');
    expect(female.century).toBe(2000);
    expect(female.governorateAr).toBe('الإسكندرية');
    expect(female.gender).toBe('female');
    expect(female.age).toBe(21);
  });

  it('accepts Eastern Arabic digits', () => {
    expect(parseEgyptId('٢٩٩٠١١٥٠١٠١٢٣٤', ref).id).toBe('29901150101234');
  });

  it('rejects invalid length, century, calendar date (Feb 30), or unknown governorate', () => {
    expect(isValidEgyptId('2990115010123', ref)).toBe(false);
    expect(isValidEgyptId('49901150101234', ref)).toBe(false);
    expect(isValidEgyptId('29902300101234', ref)).toBe(false);
    expect(isValidEgyptId('29901159901234', ref)).toBe(false);
    expect(() => parseEgyptId('29902300101234', ref)).toThrow();
  });

  describe('maskEgyptId', () => {
    it('masks the middle 9 digits while keeping the first 3 and last 2 visible', () => {
      expect(maskEgyptId('29901150101234', ref)).toBe('299*********34');
    });

    it('normalizes Eastern Arabic digits and surrounding whitespace', () => {
      expect(maskEgyptId('  ٢٩٩٠١١٥٠١٠١٢٣٤  ', ref)).toBe('299*********34');
    });

    it('throws the same error as parseEgyptId for invalid inputs', () => {
      expect(() => maskEgyptId('2990115010123', ref)).toThrow(
        'Egyptian National ID must be 14 digits starting with 2 or 3.',
      );
      expect(() => maskEgyptId('29902300101234', ref)).toThrow(
        'Egyptian National ID contains an invalid birth date.',
      );
      expect(() => maskEgyptId('29901159901234', ref)).toThrow(
        'Unknown Egyptian governorate code [99].',
      );
    });
  });

  describe('formatEgyptId', () => {
    it('formats a valid 14-digit ID into readable groups (3-4-2-5)', () => {
      expect(formatEgyptId('29901150101234', ref)).toBe('299 0115 01 01234');
    });

    it('normalizes Eastern Arabic digits and surrounding whitespace', () => {
      expect(formatEgyptId('  ٢٩٩٠١١٥٠١٠١٢٣٤  ', ref)).toBe('299 0115 01 01234');
    });

    it('throws the same error as parseEgyptId for invalid inputs', () => {
      expect(() => formatEgyptId('2990115010123', ref)).toThrow(
        'Egyptian National ID must be 14 digits starting with 2 or 3.',
      );
      expect(() => formatEgyptId('29902300101234', ref)).toThrow(
        'Egyptian National ID contains an invalid birth date.',
      );
      expect(() => formatEgyptId('29901159901234', ref)).toThrow(
        'Unknown Egyptian governorate code [99].',
      );
    });
  });
});

describe('edge cases', () => {
  const ref = new Date(Date.UTC(2026, 11, 24));

  it('normalizes whitespace and Eastern Arabic digits', () => {
    expect(normalizeEgyptId(' \u0662\u0669\u0669\u0660\u0661\u0661\u0665\u0660\u0661\u0660\u0661\u0662\u0663\u0664 ')).toBe('29901150101234');
  });

  it('rejects birth dates in the future', () => {
    expect(isValidEgyptId('39901150101234', ref)).toBe(false);
  });

  it('computes age the day before and on the birthday', () => {
    expect(parseEgyptId('29901150101234', new Date(Date.UTC(2026, 0, 14))).age).toBe(26);
    expect(parseEgyptId('29901150101234', new Date(Date.UTC(2026, 0, 15))).age).toBe(27);
  });

  it('exposes the Outside Egypt governorate', () => {
    expect(EGYPT_GOVERNORATES['88']?.en).toBe('Outside Egypt');
  });
});