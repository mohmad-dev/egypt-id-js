import { describe, expect, it } from 'vitest';
import * as lib from '../src/index.js';
import {
  EGYPT_GOVERNORATES,
  findDuplicateEgyptIds,
  getAge,
  getAgeBreakdown,
  getAgeInDays,
  getAgeInMonths,
  getDaysUntilNextBirthday,
  getGender,
  getNextBirthdayAge,
  getNextBirthdayDate,
  isAdult,
  isBirthdayToday,
  isValidEgyptId,
  maskEgyptId,
  normalizeEgyptId,
  parseEgyptId,
  parseEgyptIdBatch,
  sortEgyptIdsByAge,
  summarizeEgyptIds,
  tryParseEgyptId,
  validateEgyptIdDetailed,
} from '../src/index.js';

/**
 * Conformance suite: the behavioural contract documented in
 * docs/api-stability.md, checked exhaustively where the input space is
 * small (governorate codes, gender digit) and by invariant sweeps where
 * it is not (calendar arithmetic). All IDs are fabricated: a century
 * digit, a YYMMDD birth date, a governorate code and made-up digits.
 */
const REF = new Date(Date.UTC(2026, 0, 15)); // 2026-01-15
const ID = '29901150101234'; // born 1999-01-15, Cairo, male

function mkId(
  century: string,
  yymmdd: string,
  governorate = '01',
  serial = '012',
  genderDigit = '3',
  checkDigit = '4',
): string {
  return `${century}${yymmdd}${governorate}${serial}${genderDigit}${checkDigit}`;
}

describe('public API surface (stability contract)', () => {
  it('exports exactly the documented runtime names', () => {
    expect(Object.keys(lib).sort()).toEqual([
      'EGYPT_GOVERNORATES',
      'compareEgyptIdAge',
      'findDuplicateEgyptIds',
      'formatBirthDate',
      'formatEgyptId',
      'getAge',
      'getAgeBreakdown',
      'getAgeGroup',
      'getAgeInDays',
      'getAgeInMonths',
      'getAgeInWeeks',
      'getBirthCentury',
      'getBirthDate',
      'getBirthDay',
      'getBirthMonth',
      'getBirthMonthName',
      'getBirthQuarter',
      'getBirthSeason',
      'getBirthWeekday',
      'getBirthWeekdayName',
      'getBirthYear',
      'getDaysUntilNextBirthday',
      'getEgyptIdErrorMessage',
      'getGender',
      'getGovernorate',
      'getGovernorateCode',
      'getGovernorateNameAr',
      'getGovernorateRegion',
      'getNextBirthdayAge',
      'getNextBirthdayDate',
      'getSerialNumber',
      'getZodiacSign',
      'isAdult',
      'isBirthdayToday',
      'isBornAfter',
      'isBornBefore',
      'isBornInCentury',
      'isBornInGovernorate',
      'isBornInMonth',
      'isBornInYear',
      'isBornOnDayOfMonth',
      'isBornOnWeekend',
      'isFemale',
      'isMale',
      'isMinor',
      'isValidEgyptId',
      'maskEgyptId',
      'normalizeEgyptId',
      'parseEgyptId',
      'parseEgyptIdBatch',
      'sortEgyptIdsByAge',
      'summarizeEgyptIds',
      'tryParseEgyptId',
      'validateEgyptIdDetailed',
      'wasBornInLeapYear',
    ]);
  });

  it('every export except the governorate table is a function', () => {
    for (const [name, value] of Object.entries(lib)) {
      if (name === 'EGYPT_GOVERNORATES') continue;
      expect(typeof value, name).toBe('function');
    }
  });
});

describe('governorate codes, exhaustively', () => {
  it('the table holds 27 governorates plus 88 (outside Egypt), all named', () => {
    const codes = Object.keys(EGYPT_GOVERNORATES);
    expect(codes).toHaveLength(28);
    expect(codes).toContain('88');
    for (const code of codes) {
      expect(code).toMatch(/^\d{2}$/);
      expect(EGYPT_GOVERNORATES[code]?.ar.length).toBeGreaterThan(0);
      expect(EGYPT_GOVERNORATES[code]?.en.length).toBeGreaterThan(0);
    }
  });

  it('an ID is valid for exactly the codes in the table (00-99)', () => {
    for (let n = 0; n <= 99; n += 1) {
      const code = String(n).padStart(2, '0');
      const id = mkId('2', '990115', code);
      expect(isValidEgyptId(id, REF), code).toBe(code in EGYPT_GOVERNORATES);
    }
  });
});

describe('gender digit, exhaustively', () => {
  it('odd 13th digit is male, even is female, for every digit 0-9', () => {
    for (let d = 0; d <= 9; d += 1) {
      const id = mkId('2', '990115', '01', '012', String(d));
      expect(getGender(id, REF), String(d)).toBe(d % 2 === 1 ? 'male' : 'female');
    }
  });
});

describe('century and calendar-date rules', () => {
  it.each([
    ['1900-02-29 does not exist (1900 is not a leap year)', mkId('2', '000229'), false],
    ['2000-02-29 exists (2000 is a leap year)', mkId('3', '000229'), true],
    ['2024-02-29 exists', mkId('3', '240229'), true],
    ['2023-02-29 does not exist', mkId('3', '230229'), false],
    ['April has 30 days', mkId('2', '990431'), false],
    ['month 00', mkId('2', '990015'), false],
    ['month 13', mkId('2', '991315'), false],
    ['day 00', mkId('2', '990100'), false],
    ['century digit 1', mkId('1', '990115'), false],
    ['century digit 4', mkId('4', '990115'), false],
  ])('%s', (_label, id, valid) => {
    expect(isValidEgyptId(id, REF)).toBe(valid);
  });

  it('the future-date boundary is the reference day itself (UTC)', () => {
    const bornOnRef = mkId('3', '260115');
    expect(parseEgyptId(bornOnRef, REF).age).toBe(0);
    expect(isValidEgyptId(mkId('3', '260116'), REF)).toBe(false); // born tomorrow
    expect(isValidEgyptId(bornOnRef, new Date(Date.UTC(2026, 0, 14)))).toBe(false);
  });
});

describe('normalization equivalence classes', () => {
  const variants: Array<[string, string]> = [
    ['western digits', ID],
    ['Arabic-Indic digits', '٢٩٩٠١١٥٠١٠١٢٣٤'],
    ['extended Arabic-Indic digits', '۲۹۹۰۱۱۵۰۱۰۱۲۳۴'],
    ['mixed digit scripts', '٢99٠115٠1٠1234'],
    ['spaces', '299 0115 01 01234'],
    ['dashes', '299-0115-01-01234'],
    ['tabs and newlines', '\t2990115\n0101234 '],
    ['BOM from a copied file', '\ufeff' + ID],
    ['right-to-left mark from an Arabic page', '\u200f' + ID],
    ['left-to-right mark at the end', ID + '\u200e'],
    ['bidi embedding controls', '\u202a' + ID + '\u202c'],
    ['bidi isolate controls', '\u2066' + ID + '\u2069'],
  ];

  it.each(variants)('%s parse identically', (_label, variant) => {
    expect(normalizeEgyptId(variant)).toBe(ID);
    expect(parseEgyptId(variant, REF)).toEqual(parseEgyptId(ID, REF));
  });

  it.each([
    ['fullwidth digits', '２９９０１１５０１０１２３４'],
    ['letters', '2990115010123a'],
    ['underscores', '299_0115_01_01234'],
    ['slashes', '299/0115/01/01234'],
    ['13 digits', '2990115010123'],
    ['15 digits', '299011501012345'],
  ])('%s are rejected, not silently repaired', (_label, variant) => {
    expect(isValidEgyptId(variant, REF)).toBe(false);
  });
});

describe('validateEgyptIdDetailed agrees with parseEgyptId', () => {
  const knownCodes = new Set([
    'empty',
    'non-digit',
    'invalid-length',
    'invalid-century',
    'invalid-date',
    'future-date',
    'unknown-governorate',
    'invalid-reference-date',
  ]);

  it('across a century x date x governorate matrix', () => {
    let checked = 0;
    for (const century of ['1', '2', '3', '4']) {
      for (const yymmdd of ['990115', '990230', '000229', '260116', '991315']) {
        for (const gov of ['01', '88', '00', '99']) {
          const id = mkId(century, yymmdd, gov);
          const result = validateEgyptIdDetailed(id, REF);
          const parsed = tryParseEgyptId(id, REF);
          expect(result.valid, id).toBe(parsed !== null);
          expect(result.errors.length === 0, id).toBe(result.valid);
          for (const error of result.errors) {
            expect(knownCodes.has(error.code), `${id} ${error.code}`).toBe(true);
            expect(error.message.length).toBeGreaterThan(0);
          }
          if (result.valid) expect(result.info).toEqual(parsed);
          else expect(result.info).toBeNull();
          checked += 1;
        }
      }
    }
    expect(checked).toBe(80);
  });

  it('collects every determinable problem, not just the first', () => {
    const badDateAndGov = validateEgyptIdDetailed(mkId('2', '990230', '99'), REF);
    expect(badDateAndGov.errors.map((e) => e.code)).toEqual([
      'invalid-date',
      'unknown-governorate',
    ]);
    const badCenturyAndGov = validateEgyptIdDetailed(mkId('1', '990115', '99'), REF);
    expect(badCenturyAndGov.errors.map((e) => e.code)).toEqual([
      'invalid-century',
      'unknown-governorate',
    ]);
  });
});

describe('getAgeBreakdown calendar contract', () => {
  it('month-end births never produce negative days (regression)', () => {
    // Born 2020-01-31: first month completes on 2020-03-01, not in February.
    const jan31 = mkId('3', '200131');
    expect(getAgeBreakdown(jan31, new Date(Date.UTC(2020, 1, 29)))).toEqual({
      years: 0, months: 0, days: 29, totalDays: 29,
    });
    expect(getAgeBreakdown(jan31, new Date(Date.UTC(2020, 2, 1)))).toEqual({
      years: 0, months: 1, days: 0, totalDays: 30,
    });
    // Same in a non-leap year, and for a March 31 birth in April.
    expect(getAgeBreakdown(mkId('3', '190131'), new Date(Date.UTC(2019, 2, 1)))).toEqual({
      years: 0, months: 1, days: 0, totalDays: 29,
    });
    expect(getAgeBreakdown(mkId('2', '990331'), new Date(Date.UTC(1999, 3, 30)))).toEqual({
      years: 0, months: 0, days: 30, totalDays: 30,
    });
  });

  it('February 29 births turn a year older on March 1 in non-leap years', () => {
    const feb29 = mkId('3', '200229');
    expect(getAgeBreakdown(feb29, new Date(Date.UTC(2021, 1, 28)))).toEqual({
      years: 0, months: 11, days: 30, totalDays: 365,
    });
    expect(getAgeBreakdown(feb29, new Date(Date.UTC(2021, 2, 1)))).toEqual({
      years: 1, months: 0, days: 0, totalDays: 366,
    });
  });

  it('invariants hold across a birth-date x reference-date sweep', () => {
    let checked = 0;
    for (const [century, yy] of [['2', '99'], ['3', '00'], ['3', '19'], ['3', '20']] as const) {
      for (let month = 1; month <= 12; month += 1) {
        for (const day of [1, 15, 28, 29, 30, 31]) {
          const yymmdd = `${yy}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`;
          const id = mkId(century, yymmdd);
          const birth = tryParseEgyptId(id, new Date(Date.UTC(2026, 0, 15)));
          if (!birth) continue; // e.g. Feb 30, Apr 31
          const birthMs = Date.parse(`${birth.birthDate}T00:00:00Z`);
          for (let offset = 0; offset <= 1826; offset += 17) {
            const ref = new Date(birthMs + offset * 86_400_000);
            const breakdown = getAgeBreakdown(id, ref);
            // Plain checks instead of expect(): this loop runs tens of
            // thousands of times and assertion overhead dominates.
            const ok =
              breakdown !== null &&
              breakdown.years === getAge(id, ref) &&
              breakdown.years * 12 + breakdown.months === getAgeInMonths(id, ref) &&
              breakdown.months >= 0 &&
              breakdown.months <= 11 &&
              breakdown.days >= 0 &&
              breakdown.days <= 30 &&
              breakdown.totalDays === offset &&
              breakdown.totalDays === getAgeInDays(id, ref);
            if (!ok) {
              throw new Error(
                `age-breakdown invariant failed for ${id} +${offset}d: ${JSON.stringify(breakdown)}`,
              );
            }
            checked += 1;
          }
        }
      }
    }
    expect(checked).toBeGreaterThan(10_000);
  });
});

describe('reference-date handling in the Date | string helpers', () => {
  const helpers = [
    ['getAgeInDays', (ref: unknown) => getAgeInDays(ID, ref as Date)],
    ['getDaysUntilNextBirthday', (ref: unknown) => getDaysUntilNextBirthday(ID, ref as Date)],
    ['getNextBirthdayDate', (ref: unknown) => getNextBirthdayDate(ID, ref as Date)],
    ['getNextBirthdayAge', (ref: unknown) => getNextBirthdayAge(ID, ref as Date)],
    ['isBirthdayToday', (ref: unknown) => isBirthdayToday(ID, ref as Date)],
  ] as const;

  it.each(helpers)('%s returns null (never throws) for invalid reference dates', (_n, fn) => {
    for (const bad of [null, undefined, 42, {}, [], 'not a date', new Date(Number.NaN)]) {
      // `undefined` means "use today" for these helpers, so it is the one
      // value allowed to produce a result instead of null.
      if (bad === undefined) continue;
      expect(fn(bad)).toBeNull();
    }
  });

  it('an ISO date string and the equivalent UTC Date agree', () => {
    expect(getAgeInDays(ID, '2026-01-15')).toBe(getAgeInDays(ID, REF));
    expect(getDaysUntilNextBirthday(ID, '2026-01-15')).toBe(0);
    expect(isBirthdayToday(ID, '2026-01-15')).toBe(true);
    expect(getNextBirthdayDate(ID, '2026-01-16')).toBe('2027-01-15');
    expect(getNextBirthdayAge(ID, '2026-01-16')).toBe(28);
  });
});

describe('plain-JavaScript caller guards', () => {
  it('batch helpers reject non-arrays instead of iterating strings', () => {
    const notArray = '29901150101234' as unknown as string[];
    expect(() => parseEgyptIdBatch(notArray)).toThrow(TypeError);
    expect(() => summarizeEgyptIds(notArray)).toThrow(TypeError);
    expect(() => findDuplicateEgyptIds(notArray)).toThrow(TypeError);
    expect(() => sortEgyptIdsByAge(notArray)).toThrow(TypeError);
    expect(() => sortEgyptIdsByAge([ID], REF, 'sideways' as never)).toThrow(TypeError);
  });

  it('isAdult returns null for a nonsensical minAge', () => {
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, -1]) {
      expect(isAdult(ID, bad, REF)).toBeNull();
    }
    expect(isAdult(ID, 18, REF)).toBe(true);
    expect(isAdult(ID, 0, REF)).toBe(true);
  });

  it('maskEgyptId rejects non-object options with a clear TypeError', () => {
    expect(() => maskEgyptId(ID, REF, null as never)).toThrow('options must be an object.');
    expect(maskEgyptId(ID, REF)).toBe('299*********34');
  });
});
