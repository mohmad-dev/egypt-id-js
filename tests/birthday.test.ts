import { describe, expect, it } from 'vitest';
import { getDaysUntilNextBirthday } from '../src/index.js';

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
