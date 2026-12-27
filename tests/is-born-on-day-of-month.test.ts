import { describe, expect, it } from 'vitest';
import { isBornOnDayOfMonth } from '../src/index.js';

// Fabricated IDs only: century digit, YYMMDD birth date, governorate 01 and made-up digits.
describe('isBornOnDayOfMonth', () => {
  it('returns true when the birth day of the month matches', () => {
    expect(isBornOnDayOfMonth('29901150101234', 15)).toBe(true); // 1999-01-15
    expect(isBornOnDayOfMonth('30002290101234', 29)).toBe(true); // 2000-02-29
    expect(isBornOnDayOfMonth('30508010201241', 1)).toBe(true);  // 2005-08-01
    expect(isBornOnDayOfMonth('29912310101234', 31)).toBe(true); // 1999-12-31
  });

  it('returns false when the birth day of the month does not match', () => {
    expect(isBornOnDayOfMonth('29901150101234', 16)).toBe(false);
    expect(isBornOnDayOfMonth('30508200201241', 15)).toBe(false);
  });

  it('returns false for invalid IDs without throwing', () => {
    expect(isBornOnDayOfMonth('invalid', 15)).toBe(false);
    expect(isBornOnDayOfMonth('', 15)).toBe(false);
    expect(isBornOnDayOfMonth('30002300101234', 30)).toBe(false); // invalid date 2000-02-30
  });

  it('returns false for invalid day values without throwing', () => {
    expect(isBornOnDayOfMonth('29901150101234', 0)).toBe(false);
    expect(isBornOnDayOfMonth('29901150101234', 32)).toBe(false);
    expect(isBornOnDayOfMonth('29901150101234', -15)).toBe(false);
    expect(isBornOnDayOfMonth('29901150101234', 15.5)).toBe(false);
    expect(isBornOnDayOfMonth('29901150101234', Number.NaN)).toBe(false);
    expect(isBornOnDayOfMonth('29901150101234', Number.POSITIVE_INFINITY)).toBe(false);
  });
});
