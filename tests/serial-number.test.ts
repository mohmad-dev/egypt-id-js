import { describe, expect, it } from 'vitest';
import { getSerialNumber } from '../src/index.js';

describe('getSerialNumber', () => {
  it('returns the three-digit sequence and preserves leading zeroes', () => {
    expect(getSerialNumber('29901150101234')).toBe('012');
    expect(getSerialNumber('30508200201241')).toBe('012');
    expect(getSerialNumber('29001010123457')).toBe('234');
  });

  it('normalizes grouped and Eastern Arabic digit input', () => {
    expect(getSerialNumber('  ٢٩٩-٠١١٥-٠١-٠١٢٣٤  ')).toBe('012');
  });

  it('returns null instead of throwing for invalid IDs', () => {
    const invalidIds = [
      '',
      'invalid',
      '2990115010123',
      '29902300101234',
      '29901159901234',
    ];

    for (const id of invalidIds) {
      expect(getSerialNumber(id)).toBeNull();
    }
  });
});
