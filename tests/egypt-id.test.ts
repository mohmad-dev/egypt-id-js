import { describe, expect, it } from 'vitest';
import { EGYPT_GOVERNORATES, formatEgyptId, getAge, getBirthCentury, getBirthDate, getBirthDay, getBirthMonth, getBirthYear, getGender, getGovernorate, getSerialNumber, isAdult, isBornInCentury, isValidEgyptId, maskEgyptId, normalizeEgyptId, parseEgyptId, parseEgyptIdBatch, tryParseEgyptId, wasBornInLeapYear } from '../src/index.js';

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

  it('matches the two supported birth century codes using fabricated IDs', () => {
    expect(isBornInCentury('29912310101234', 19)).toBe(true);
    expect(isBornInCentury('29912310101234', 20)).toBe(false);
    expect(isBornInCentury('30001010101234', 20)).toBe(true);
    expect(isBornInCentury('29902300101234', 19)).toBe(false);
    expect(isBornInCentury('invalid', 20)).toBe(false);
  });

  it.each([21, 2000, '20', null, undefined])('rejects invalid century %s', (century) => {
    expect(isBornInCentury('30001010101234', century)).toBe(false);
  });

  it('getBirthCentury returns the century only after validating the full ID', () => {
    expect(getBirthCentury('29912310101234')).toBe(1900);
    expect(getBirthCentury('30001010101234')).toBe(2000);
    expect(getBirthCentury('٣٠٠٠٢٢٩٠١٠١٢٣٤')).toBe(2000);
    expect(getBirthCentury('20002290101234')).toBeNull();
    expect(getBirthCentury('29902300101234')).toBeNull();
    expect(getBirthCentury('invalid')).toBeNull();
  });

  it('getSerialNumber returns the serial digits as a string or null', () => {
    expect(getSerialNumber('29901150101234')).toBe('012');
    expect(getSerialNumber('30508200201241')).toBe('012');
    expect(getSerialNumber('29901150100034')).toBe('000');
    expect(getSerialNumber('invalid')).toBeNull();
  });

  it('wasBornInLeapYear follows Gregorian leap rules and returns null for invalid IDs', () => {
    expect(wasBornInLeapYear('30002290101234')).toBe(true);
    expect(wasBornInLeapYear('30408200201241')).toBe(true);
    expect(wasBornInLeapYear('29901150101234')).toBe(false);
    expect(wasBornInLeapYear('20001150101234')).toBe(false);
    expect(wasBornInLeapYear('29902300101234')).toBeNull();
    expect(wasBornInLeapYear('invalid')).toBeNull();
  });

  it('getBirthYear returns the birth year or null', () => {
    expect(getBirthYear('29901150101234')).toBe(1999);
    expect(getBirthYear('30508200201241')).toBe(2005);
    expect(getBirthYear('invalid')).toBeNull();
  });

  it('getBirthMonth returns a one-based month or null for invalid IDs', () => {
    expect(getBirthMonth('29901150101234')).toBe(1);
    expect(getBirthMonth('29912150101234')).toBe(12);
    expect(getBirthMonth('29902300101234')).toBeNull();
    expect(getBirthMonth('invalid')).toBeNull();
  });

  it('getBirthDay returns the day of the month or null for invalid IDs', () => {
    expect(getBirthDay('29901150101234')).toBe(15);
    expect(getBirthDay('29912010101234')).toBe(1);
    expect(getBirthDay('٢٩٩٠١٣١٠١٠١٢٣٤')).toBe(31);
    expect(getBirthDay('29902300101234')).toBeNull();
    expect(getBirthDay('invalid')).toBeNull();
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

    it('supports custom visibleStart and visibleEnd options', () => {
      expect(maskEgyptId('29901150101234', ref, { visibleStart: 0, visibleEnd: 4 })).toBe('**********1234');
      expect(maskEgyptId('29901150101234', ref, { visibleStart: 5, visibleEnd: 0 })).toBe('29901*********');
      expect(maskEgyptId('29901150101234', ref, { visibleStart: 0, visibleEnd: 0 })).toBe('**************');
      expect(maskEgyptId('29901150101234', ref, { visibleStart: 6 })).toBe('299011******34');
      expect(maskEgyptId('29901150101234', ref, { visibleEnd: 4 })).toBe('299*******1234');
    });

    it('throws a clear error for invalid visibleStart or visibleEnd options', () => {
      expect(() => maskEgyptId('29901150101234', ref, { visibleStart: -1 })).toThrow(
        'visibleStart must be a non-negative integer.',
      );
      expect(() => maskEgyptId('29901150101234', ref, { visibleEnd: 1.5 })).toThrow(
        'visibleEnd must be a non-negative integer.',
      );
      expect(() => maskEgyptId('29901150101234', ref, { visibleStart: 10, visibleEnd: 4 })).toThrow(
        'visibleStart + visibleEnd must be less than 14.',
      );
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

describe('getGovernorate', () => {
  it('looks up known codes in Arabic and English', () => {
    expect(getGovernorate('01')).toEqual({ ar: 'القاهرة', en: 'Cairo' });
    expect(getGovernorate('88')).toEqual({ ar: 'خارج الجمهورية', en: 'Outside Egypt' });
  });

  it('accepts Arabic-Indic and extended Arabic-Indic digits', () => {
    expect(getGovernorate('٠١')?.en).toBe('Cairo');
    expect(getGovernorate('۸۸')?.en).toBe('Outside Egypt');
    expect(getGovernorate(' 02 ')?.en).toBe('Alexandria');
  });

  it('returns undefined for unknown or malformed codes', () => {
    expect(getGovernorate('99')).toBeUndefined();
    expect(getGovernorate('1')).toBeUndefined();
    expect(getGovernorate('012')).toBeUndefined();
    expect(getGovernorate('ab')).toBeUndefined();
    expect(getGovernorate('')).toBeUndefined();
  });
});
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
    expect(normalizeEgyptId('۲۹۹۰۱۱۵۰۱۰۱۲۳۴')).toBe('29901150101234');
    expect(normalizeEgyptId('299 0115-01 01234')).toBe('29901150101234');
    expect(normalizeEgyptId('٢٩٩-٠١١٥ 01-۰۱۲۳۴')).toBe('29901150101234');
  });

  it('parses extended Arabic-Indic digits (۰-۹) and grouped input identically to ASCII', () => {
    const expected = parseEgyptId('29901150101234', ref);
    expect(parseEgyptId('۲۹۹۰۱۱۵۰۱۰۱۲۳۴', ref)).toEqual(expected);
    expect(parseEgyptId('299 0115 01 01234', ref)).toEqual(expected);
    expect(parseEgyptId('299-0115-01-01234', ref)).toEqual(expected);
    expect(parseEgyptId('٢٩٩-٠١١٥ 01-۰۱۲۳۴', ref)).toEqual(expected);
    expect(isValidEgyptId('۲۹۹-۰۱۱۵ ۰۱-۰۱۲۳۴', ref)).toBe(true);
    expect(() => parseEgyptId('۲۹۹-۰۲۳۰-۰۱-۰۱۲۳۴', ref)).toThrow(
      'Egyptian National ID contains an invalid birth date.',
    );
    expect(() => parseEgyptId('۲۹۹ ۰۱۱۵ ۹۹ ۰۱۲۳۴', ref)).toThrow(
      'Unknown Egyptian governorate code [99].',
    );
    expect(() => parseEgyptId('299-0115-01-0123', ref)).toThrow(
      'Egyptian National ID must be 14 digits starting with 2 or 3.',
    );
    expect(() => parseEgyptId('299_0115_01_01234', ref)).toThrow(
      'Egyptian National ID must be 14 digits starting with 2 or 3.',
    );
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

describe('tryParseEgyptId', () => {
  const ref = new Date(Date.UTC(2026, 11, 24));

  it('returns parsed info for a valid fabricated ID', () => {
    expect(tryParseEgyptId('29901150101234', ref)?.birthDate).toBe('1999-01-15');
  });

  it('returns null instead of throwing for invalid IDs', () => {
    expect(tryParseEgyptId('123', ref)).toBeNull();
    expect(tryParseEgyptId('29902300101234', ref)).toBeNull();
    expect(tryParseEgyptId('29901159901234', ref)).toBeNull();
    expect(tryParseEgyptId('', ref)).toBeNull();
  });
});


describe('parseEgyptIdBatch', () => {
  const ref = new Date(Date.UTC(2026, 11, 24));

  it('parses all-valid fabricated IDs in order', () => {
    const results = parseEgyptIdBatch(['29901150101234', '29001010123457'], ref);
    expect(results).toHaveLength(2);
    expect(results[0]?.birthDate).toBe('1999-01-15');
    expect(results[1]?.birthDate).toBe('1990-01-01');
  });

  it('returns null in position for invalid IDs in a mixed batch', () => {
    const results = parseEgyptIdBatch(['29901150101234', '123', '29001010123457'], ref);
    expect(results[0]?.birthDate).toBe('1999-01-15');
    expect(results[1]).toBeNull();
    expect(results[2]?.birthDate).toBe('1990-01-01');
  });

  it('returns an empty array for empty input', () => {
    expect(parseEgyptIdBatch([], ref)).toEqual([]);
  });

  describe('getBirthDate', () => {
    it('returns the YYYY-MM-DD birth date for valid fabricated IDs', () => {
      expect(getBirthDate('29901150101234', ref)).toBe('1999-01-15');
      expect(getBirthDate('30508200201241', ref)).toBe('2005-08-20');
      expect(getBirthDate('29901150101234', ref)).toBe(parseEgyptId('29901150101234', ref).birthDate);
    });

    it('returns null instead of throwing for invalid input', () => {
      expect(getBirthDate('invalid', ref)).toBeNull();
      expect(getBirthDate('', ref)).toBeNull();
      expect(getBirthDate('2990115010123', ref)).toBeNull(); // 13 digits
      expect(getBirthDate('49901150101234', ref)).toBeNull(); // unsupported century digit
      expect(getBirthDate('29902300101234', ref)).toBeNull(); // Feb 30
      expect(getBirthDate('29901159901234', ref)).toBeNull(); // unknown governorate
    });

    it('accepts Eastern Arabic digits and surrounding whitespace', () => {
      expect(getBirthDate('٢٩٩٠١١٥٠١٠١٢٣٤', ref)).toBe('1999-01-15');
      expect(getBirthDate('  ٢٩٩٠١١٥٠١٠١٢٣٤  ', ref)).toBe('1999-01-15');
    });

    it('returns null when the birth date is after the reference date', () => {
      expect(getBirthDate('32701010101234', ref)).toBeNull();
      expect(getBirthDate('32701010101234', new Date(Date.UTC(2027, 0, 1)))).toBe('2027-01-01');
    });
  });

  describe('getAge', () => {
    it('returns full completed years and increments on the birthday', () => {
      expect(getAge('29901150101234', new Date(Date.UTC(2026, 0, 14)))).toBe(26);
      expect(getAge('29901150101234', new Date(Date.UTC(2026, 0, 15)))).toBe(27);
      expect(getAge('29901150101234', new Date(Date.UTC(2026, 11, 24)))).toBe(27);
    });

    it('returns null instead of throwing for invalid fabricated IDs', () => {
      expect(getAge('invalid', ref)).toBeNull();
      expect(getAge('', ref)).toBeNull();
      expect(getAge('29902300101234', ref)).toBeNull();
    });
  });

  describe('getGender', () => {
    it('returns male or female matching parseEgyptId for valid fabricated IDs', () => {
      expect(getGender('29901150101234', ref)).toBe('male');
      expect(getGender('30508200201241', ref)).toBe('female');
      expect(getGender('29901150101234', ref)).toBe(parseEgyptId('29901150101234', ref).gender);
    });

    it('returns null instead of throwing for invalid fabricated IDs', () => {
      expect(getGender('invalid', ref)).toBeNull();
      expect(getGender('2990115010123', ref)).toBeNull();
      expect(getGender('29902300101234', ref)).toBeNull();
      expect(getGender('29901159901234', ref)).toBeNull();
    });
  });

  describe('isAdult', () => {
    it('flips from false to true on the exact birthday for default minAge 18', () => {
      expect(isAdult('29901150101234', undefined, new Date(Date.UTC(2017, 0, 14)))).toBe(false);
      expect(isAdult('29901150101234', undefined, new Date(Date.UTC(2017, 0, 15)))).toBe(true);
      expect(isAdult('29901150101234', 18, new Date(Date.UTC(2026, 11, 24)))).toBe(true);
    });

    it('respects custom minAge values', () => {
      expect(isAdult('29901150101234', 21, new Date(Date.UTC(2020, 0, 14)))).toBe(false);
      expect(isAdult('29901150101234', 21, new Date(Date.UTC(2020, 0, 15)))).toBe(true);
      expect(isAdult('30508200201241', 25, new Date(Date.UTC(2026, 11, 24)))).toBe(false);
    });

    it('returns null instead of throwing for invalid fabricated IDs', () => {
      expect(isAdult('invalid', 18, ref)).toBeNull();
      expect(isAdult('2990115010123', 18, ref)).toBeNull();
      expect(isAdult('29902300101234', 18, ref)).toBeNull();
      expect(isAdult('29901159901234', 18, ref)).toBeNull();
    });
  });
});
