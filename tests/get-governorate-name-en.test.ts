import { describe, expect, it } from 'vitest';
import { getGovernorateNameEn } from '../src/index.js';

// Fabricated IDs only: century digit, YYMMDD birth date, governorate code and made-up digits.
describe('getGovernorateNameEn', () => {
  it('returns the English governorate name for a valid ID', () => {
    expect(getGovernorateNameEn('29901150101234')).toBe('Cairo');
    expect(getGovernorateNameEn('29901150201234')).toBe('Alexandria');
    expect(getGovernorateNameEn('29901158801234')).toBe('Outside Egypt');
  });

  it('reads an ID written with Arabic-Indic digits or spaces', () => {
    expect(getGovernorateNameEn('٢٩٩٠١١٥٠١٠١٢٣٤')).toBe('Cairo');
    expect(getGovernorateNameEn('2 990115 01 01234')).toBe('Cairo');
  });

  it('returns null for invalid IDs, an unknown governorate included', () => {
    expect(getGovernorateNameEn('invalid')).toBeNull();
    expect(getGovernorateNameEn('')).toBeNull();
    expect(getGovernorateNameEn('29901159901234')).toBeNull(); // no governorate 99
  });
});
