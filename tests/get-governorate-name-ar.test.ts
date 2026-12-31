import { describe, expect, it } from 'vitest';
import { EGYPT_GOVERNORATES, getGovernorateNameAr } from '../src/index.js';

// Fabricated IDs only: century digit, YYMMDD birth date, governorate code and made-up digits.
describe('getGovernorateNameAr', () => {
  it('returns the Arabic governorate name for valid IDs', () => {
    expect(getGovernorateNameAr('29901150101234')).toBe('القاهرة');
    expect(getGovernorateNameAr('29901150201234')).toBe('الإسكندرية');
    expect(getGovernorateNameAr('29901151801234')).toBe('البحيرة');
    expect(getGovernorateNameAr('30205102901234')).toBe('الأقصر');
    expect(getGovernorateNameAr('29901158801234')).toBe('خارج الجمهورية');
  });

  it('matches every code in EGYPT_GOVERNORATES', () => {
    for (const [code, info] of Object.entries(EGYPT_GOVERNORATES)) {
      expect(getGovernorateNameAr(`2990115${code}01234`)).toBe(info.ar);
    }
  });

  it('normalizes Arabic-Indic digits, extended digits, separators, and bidi marks', () => {
    expect(getGovernorateNameAr('٢٩٩٠١١٥٠١٠١٢٣٤')).toBe('القاهرة');
    expect(getGovernorateNameAr('۲۹۹۰۱۱۵۱۹۰۱۲۳۴')).toBe('الإسماعيلية');
    expect(getGovernorateNameAr('\u200f299-0115-01-01234\u200e')).toBe('القاهرة');
  });

  it('returns null without throwing for invalid IDs and non-string runtime input', () => {
    expect(getGovernorateNameAr('invalid')).toBeNull();
    expect(getGovernorateNameAr('')).toBeNull();
    expect(getGovernorateNameAr('29901159901234')).toBeNull(); // unknown governorate 99
    expect(getGovernorateNameAr('29902300101234')).toBeNull(); // invalid date Feb 30
    expect(getGovernorateNameAr('39901150101234')).toBeNull(); // future birth date
    expect(getGovernorateNameAr(null as unknown as string)).toBeNull();
    expect(getGovernorateNameAr(undefined as unknown as string)).toBeNull();
  });
});
