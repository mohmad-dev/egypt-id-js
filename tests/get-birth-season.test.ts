import { describe, expect, it } from 'vitest';
import { getBirthSeason } from '../src/index.js';

// Fabricated IDs only: century digit, YYMMDD birth date, governorate 01 and made-up digits.
const bornInMonth = (month: string) => `299${month}150101234`;

describe('getBirthSeason', () => {
  it('returns winter for December, January, and February', () => {
    expect(getBirthSeason(bornInMonth('12'))).toBe('winter');
    expect(getBirthSeason(bornInMonth('01'))).toBe('winter');
    expect(getBirthSeason(bornInMonth('02'))).toBe('winter');
  });

  it('returns spring for March, April, and May', () => {
    expect(getBirthSeason(bornInMonth('03'))).toBe('spring');
    expect(getBirthSeason(bornInMonth('04'))).toBe('spring');
    expect(getBirthSeason(bornInMonth('05'))).toBe('spring');
  });

  it('returns summer for June, July, and August', () => {
    expect(getBirthSeason(bornInMonth('06'))).toBe('summer');
    expect(getBirthSeason(bornInMonth('07'))).toBe('summer');
    expect(getBirthSeason(bornInMonth('08'))).toBe('summer');
  });

  it('returns autumn for September, October, and November', () => {
    expect(getBirthSeason(bornInMonth('09'))).toBe('autumn');
    expect(getBirthSeason(bornInMonth('10'))).toBe('autumn');
    expect(getBirthSeason(bornInMonth('11'))).toBe('autumn');
  });

  it('supports leap-day births and Eastern Arabic digits', () => {
    expect(getBirthSeason('30002290101234')).toBe('winter');
    expect(getBirthSeason('٢٩٩١٢١٥٠١٠١٢٣٤')).toBe('winter');
  });

  it('returns null for invalid IDs', () => {
    expect(getBirthSeason('invalid')).toBeNull();
    expect(getBirthSeason('')).toBeNull();
    expect(getBirthSeason('29900150101234')).toBeNull(); // month 00
    expect(getBirthSeason('29913150101234')).toBeNull(); // month 13
    expect(getBirthSeason('29902300101234')).toBeNull(); // Feb 30
    expect(getBirthSeason('29901159901234')).toBeNull(); // unknown governorate 99
    expect(getBirthSeason('39901150101234')).toBeNull(); // future birth date (2099)
  });
});
