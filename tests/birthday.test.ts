import { describe, expect, it, vi } from 'vitest';
import { getDaysUntilNextBirthday, getNextBirthdayAge, getNextBirthdayDate, isBirthdayToday } from '../src/index.js';

// The first ID is the existing fabricated README fixture. The leap-day
// fixture is derived from it by changing the encoded birth date only.
const januaryId = '29901150101234';
const leapId = '30002290101234';

describe('getDaysUntilNextBirthday', () => {
  it('returns zero for a birthday today, ignoring time of day', () => {
    expect(getDaysUntilNextBirthday(januaryId, '2026-01-15T23:59:00Z')).toBe(0);
  });

  it('counts calendar days to a birthday later this year', () => {
    expect(getDaysUntilNextBirthday(januaryId, new Date(Date.UTC(2026, 0, 1)))).toBe(14);
  });

  it('wraps into the next year if the birthday already passed', () => {
    expect(getDaysUntilNextBirthday(januaryId, '2026-12-31')).toBe(15);
  });

  it('uses March 1 for leap-day birthdays in non-leap years', () => {
    expect(getDaysUntilNextBirthday(leapId, '2025-02-28')).toBe(1);
    expect(getDaysUntilNextBirthday(leapId, '2025-03-01')).toBe(0);
    expect(getDaysUntilNextBirthday(leapId, '2024-02-28')).toBe(1);
    expect(getDaysUntilNextBirthday(leapId, '2024-02-29')).toBe(0);
  });

  it('returns null for invalid IDs and invalid reference dates', () => {
    expect(getDaysUntilNextBirthday('invalid', '2026-01-01')).toBeNull();
    expect(getDaysUntilNextBirthday(januaryId, 'not a date')).toBeNull();
    expect(getDaysUntilNextBirthday(januaryId, new Date(NaN))).toBeNull();
    expect(getDaysUntilNextBirthday(januaryId, '1990-01-01')).toBeNull();
  });
});

describe('getNextBirthdayDate', () => {
  it('returns the same day for a birthday today, ignoring time of day', () => {
    expect(getNextBirthdayDate(januaryId, '2026-01-15T00:00:00Z')).toBe('2026-01-15');
    expect(getNextBirthdayDate(januaryId, new Date('2026-01-15T23:59:00Z'))).toBe('2026-01-15');
  });

  it('returns a birthday later this year', () => {
    expect(getNextBirthdayDate(januaryId, new Date(Date.UTC(2026, 0, 1)))).toBe('2026-01-15');
  });

  it('wraps into the next year if the birthday already passed', () => {
    expect(getNextBirthdayDate(januaryId, '2026-01-16')).toBe('2027-01-15');
    expect(getNextBirthdayDate(januaryId, '2026-12-31')).toBe('2027-01-15');
  });

  it('uses the UTC day of a reference date with an offset', () => {
    // Already January 16 in Cairo, still January 15 in UTC.
    expect(getNextBirthdayDate(januaryId, '2026-01-16T01:00:00+02:00')).toBe('2026-01-15');
  });

  it('uses March 1 for leap-day birthdays in non-leap years', () => {
    expect(getNextBirthdayDate(leapId, '2025-02-28')).toBe('2025-03-01');
    expect(getNextBirthdayDate(leapId, '2025-03-01')).toBe('2025-03-01');
    expect(getNextBirthdayDate(leapId, '2024-02-28')).toBe('2024-02-29');
    expect(getNextBirthdayDate(leapId, '2024-02-29')).toBe('2024-02-29');
    expect(getNextBirthdayDate(leapId, '2024-03-01')).toBe('2025-03-01');
    expect(getNextBirthdayDate(leapId, '2027-03-02')).toBe('2028-02-29');
  });

  it('uses today when no reference date is given', () => {
    vi.useFakeTimers({ now: new Date('2026-06-01T12:00:00Z') });
    try {
      expect(getNextBirthdayDate(januaryId)).toBe('2027-01-15');
    } finally {
      vi.useRealTimers();
    }
  });

  it('returns null for invalid IDs and invalid reference dates', () => {
    expect(getNextBirthdayDate('invalid', '2026-01-01')).toBeNull();
    expect(getNextBirthdayDate(januaryId, 'not a date')).toBeNull();
    expect(getNextBirthdayDate(januaryId, new Date(NaN))).toBeNull();
    expect(getNextBirthdayDate(januaryId, '1990-01-01')).toBeNull();
  });
});

describe('getNextBirthdayAge', () => {
  it('returns the age on the next birthday, including the current UTC day', () => {
    expect(getNextBirthdayAge(januaryId, '2026-01-14')).toBe(27);
    expect(getNextBirthdayAge(januaryId, new Date('2026-01-15T23:59:00Z'))).toBe(27);
    expect(getNextBirthdayAge(januaryId, '2026-01-16T01:00:00+02:00')).toBe(27);
    expect(getNextBirthdayAge(januaryId, '2026-01-16')).toBe(28);
  });

  it('uses March 1 for leap-day birthdays in non-leap years', () => {
    expect(getNextBirthdayAge(leapId, '2024-02-29')).toBe(24);
    expect(getNextBirthdayAge(leapId, '2025-02-28')).toBe(25);
    expect(getNextBirthdayAge(leapId, '2025-03-01')).toBe(25);
    expect(getNextBirthdayAge(leapId, '2025-03-02')).toBe(26);
  });

  it('defaults to today and returns null for invalid input', () => {
    vi.useFakeTimers({ now: new Date('2026-01-14T12:00:00Z') });
    try {
      expect(getNextBirthdayAge(januaryId)).toBe(27);
    } finally {
      vi.useRealTimers();
    }
    expect(getNextBirthdayAge('invalid', '2026-01-15')).toBeNull();
    expect(getNextBirthdayAge(januaryId, 'not a date')).toBeNull();
    expect(getNextBirthdayAge(januaryId, new Date(NaN))).toBeNull();
    expect(getNextBirthdayAge(januaryId, '1990-01-01')).toBeNull();
  });
});

describe('isBirthdayToday', () => {
  it('distinguishes a birthday from the days around it in UTC', () => {
    expect(isBirthdayToday(januaryId, '2026-01-14')).toBe(false);
    expect(isBirthdayToday(januaryId, new Date('2026-01-15T23:59:00Z'))).toBe(true);
    expect(isBirthdayToday(januaryId, '2026-01-16')).toBe(false);
  });

  it('observes leap-day birthdays on March 1 in non-leap years', () => {
    expect(isBirthdayToday(leapId, '2025-02-28')).toBe(false);
    expect(isBirthdayToday(leapId, '2025-03-01')).toBe(true);
    expect(isBirthdayToday(leapId, '2024-02-29')).toBe(true);
  });

  it('returns null for invalid IDs and invalid reference dates', () => {
    expect(isBirthdayToday('invalid', '2026-01-15')).toBeNull();
    expect(isBirthdayToday(januaryId, 'not a date')).toBeNull();
    expect(isBirthdayToday(januaryId, new Date(NaN))).toBeNull();
  });
});
