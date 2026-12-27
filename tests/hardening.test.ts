import { describe, expect, it } from 'vitest';
import {
  EGYPT_GOVERNORATES,
  getAge,
  isValidEgyptId,
  normalizeEgyptId,
  parseEgyptId,
  tryParseEgyptId,
  validateEgyptIdDetailed,
} from '../src/index.js';

// Fabricated ID fixture only.
const ID = '29901150101234';

describe('invalid referenceDate', () => {
  const bad = new Date('not-a-date');

  it('parseEgyptId throws instead of returning age: NaN', () => {
    expect(() => parseEgyptId(ID, bad)).toThrow(TypeError);
    expect(() => parseEgyptId(ID, '2026-01-01' as unknown as Date)).toThrow(TypeError);
  });

  it('non-throwing helpers report invalid instead of valid/NaN', () => {
    expect(isValidEgyptId(ID, bad)).toBe(false);
    expect(tryParseEgyptId(ID, bad)).toBeNull();
    expect(getAge(ID, bad)).toBeNull();
    const result = validateEgyptIdDetailed(ID, bad);
    expect(result.valid).toBe(false);
    expect(result.errors.map((e) => e.code)).toEqual(['invalid-reference-date']);
  });
});

describe('non-string input from plain-JS callers', () => {
  it('normalizeEgyptId throws a clear TypeError', () => {
    expect(() => normalizeEgyptId(null as unknown as string)).toThrow(
      'Egyptian National ID must be a string.',
    );
  });

  it('isValidEgyptId / tryParseEgyptId stay non-throwing', () => {
    expect(isValidEgyptId(null as unknown as string)).toBe(false);
    expect(tryParseEgyptId(undefined as unknown as string)).toBeNull();
  });
});

describe('EGYPT_GOVERNORATES immutability', () => {
  it('the table and its entries are frozen', () => {
    expect(Object.isFrozen(EGYPT_GOVERNORATES)).toBe(true);
    expect(Object.isFrozen(EGYPT_GOVERNORATES['01'])).toBe(true);
  });

  it('consumers cannot poison validation by mutating the table', () => {
    const table = EGYPT_GOVERNORATES as Record<string, { ar: string; en: string }>;
    expect(() => {
      table['99'] = { ar: 'x', en: 'Fake' };
    }).toThrow(TypeError);
    expect(isValidEgyptId('29901159901234')).toBe(false);
    expect(parseEgyptId(ID).governorateEn).toBe('Cairo');
  });
});
