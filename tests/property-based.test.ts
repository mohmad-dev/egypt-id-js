import { describe, expect, it } from 'vitest';
import {
  getBirthDay,
  getBirthMonth,
  getBirthYear,
  getGender,
  getGovernorateCode,
  isFemale,
  isMale,
  isValidEgyptId,
  normalizeEgyptId,
  tryParseEgyptId,
} from '../src/index.js';

// Deterministic seeded generator: same cases on every machine and CI run,
// no extra dependency, and fabricated numbers only (never real National IDs).
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (n: number, w: number) => String(n).padStart(w, '0');

function generatedValidId(rand: () => number) {
  const century = rand() < 0.5 ? 2 : 3;
  const yy = Math.floor(rand() * (century === 2 ? 100 : 27)); // keep birth year <= 2026
  const year = (century === 2 ? 1900 : 2000) + yy;
  const month = 1 + Math.floor(rand() * 12);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const day = 1 + Math.floor(rand() * daysInMonth);
  const serial = Math.floor(rand() * 10000);
  const check = Math.floor(rand() * 10);
  // Governorate 01 (Cairo) keeps the fixture structurally valid.
  const id = `${century}${pad(yy, 2)}${pad(month, 2)}${pad(day, 2)}01${pad(serial, 4)}${check}`;
  return { id, year, month, day };
}

describe('property-based invariants (seeded, fabricated IDs only)', () => {
  it('derived fields agree with the digits for generated valid IDs', () => {
    const rand = mulberry32(20261227);
    for (let i = 0; i < 500; i++) {
      const { id, year, month, day } = generatedValidId(rand);
      expect(isValidEgyptId(id)).toBe(true);
      expect(tryParseEgyptId(id)).not.toBeNull();
      expect(getBirthYear(id)).toBe(year);
      expect(getBirthMonth(id)).toBe(month);
      expect(getBirthDay(id)).toBe(day);
      expect(getGovernorateCode(id)).toBe('01');
      // Gender helpers must agree with each other, whatever the digit is.
      expect(isMale(id)).toBe(getGender(id) === 'male');
      expect(isFemale(id)).toBe(getGender(id) === 'female');
      expect(isMale(id)).not.toBe(isFemale(id));
    }
  });

  it('isValidEgyptId matches tryParseEgyptId on arbitrary strings', () => {
    const rand = mulberry32(42);
    const alphabet = '0123456789٠١٢٣٤٥٦٧٨٩- ';
    for (let i = 0; i < 500; i++) {
      const len = Math.floor(rand() * 20);
      let s = '';
      for (let j = 0; j < len; j++) {
        s += alphabet[Math.floor(rand() * alphabet.length)];
      }
      expect(isValidEgyptId(s)).toBe(tryParseEgyptId(s) !== null);
    }
  });

  it('normalization is idempotent and preserves validity', () => {
    const rand = mulberry32(7);
    for (let i = 0; i < 200; i++) {
      const { id } = generatedValidId(rand);
      const once = normalizeEgyptId(id);
      expect(normalizeEgyptId(once)).toBe(once);
      expect(isValidEgyptId(once)).toBe(true);
    }
  });

  it('impossible birth dates always fail validation', () => {
    const rand = mulberry32(99);
    for (let i = 0; i < 200; i++) {
      const { id } = generatedValidId(rand);
      // Force Feb 30 into the date digits.
      const mutated = `${id[0]}${id.slice(1, 3)}0230${id.slice(7)}`;
      expect(isValidEgyptId(mutated)).toBe(false);
      expect(tryParseEgyptId(mutated)).toBeNull();
    }
  });
});
