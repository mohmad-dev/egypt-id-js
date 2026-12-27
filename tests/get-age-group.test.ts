import { describe, expect, it } from 'vitest';
import { getAgeGroup } from '../src/index.js';

const ref = new Date(Date.UTC(2026, 0, 15));

describe('getAgeGroup', () => {
  it.each([
    ['31301160101234', 'child'], // 12
    ['31301150101234', 'teen'], // 13
    ['30801160101234', 'teen'], // 17
    ['30801150101234', 'adult'], // 18
    ['26601160101234', 'adult'], // 59
    ['26601150101234', 'senior'], // 60
  ])('classifies %s as %s', (id, group) => {
    expect(getAgeGroup(id, ref)).toBe(group);
  });

  it('uses the reference date', () => {
    expect(getAgeGroup('29901150101234', new Date(Date.UTC(2010, 0, 15)))).toBe('child');
  });

  it('returns null for invalid IDs', () => {
    expect(getAgeGroup('invalid')).toBeNull();
    expect(getAgeGroup('')).toBeNull();
    expect(getAgeGroup('29902300101234', ref)).toBeNull();
  });
});
