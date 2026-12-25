import { EGYPT_GOVERNORATES } from './governorates.js';

export type EgyptIdGender = 'male' | 'female';

export interface EgyptIdInfo {
  id: string;
  birthDate: string;
  century: 1900 | 2000;
  governorateCode: string;
  governorateAr: string;
  governorateEn: string;
  gender: EgyptIdGender;
  age: number;
}

export function normalizeEgyptId(nationalId: string): string {
  return nationalId
    .trim()
    .replace(/[\s-]+/g, '')
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function parseEgyptId(nationalId: string, referenceDate: Date = new Date()): EgyptIdInfo {
  const id = normalizeEgyptId(nationalId);

  if (!/^[23]\d{13}$/.test(id)) {
    throw new Error('Egyptian National ID must be 14 digits starting with 2 or 3.');
  }

  const century: 1900 | 2000 = id[0] === '2' ? 1900 : 2000;
  const year = century + Number.parseInt(id.slice(1, 3), 10);
  const month = Number.parseInt(id.slice(3, 5), 10);
  const day = Number.parseInt(id.slice(5, 7), 10);

  const dob = new Date(Date.UTC(year, month - 1, day));
  if (
    dob.getUTCFullYear() !== year ||
    dob.getUTCMonth() !== month - 1 ||
    dob.getUTCDate() !== day
  ) {
    throw new Error('Egyptian National ID contains an invalid birth date.');
  }

  const refUtc = new Date(
    Date.UTC(
      referenceDate.getUTCFullYear(),
      referenceDate.getUTCMonth(),
      referenceDate.getUTCDate(),
    ),
  );

  if (dob.getTime() > refUtc.getTime()) {
    throw new Error('Egyptian National ID birth date cannot be in the future.');
  }

  const governorateCode = id.slice(7, 9);
  const governorate = EGYPT_GOVERNORATES[governorateCode];
  if (!governorate) {
    throw new Error(`Unknown Egyptian governorate code [${governorateCode}].`);
  }

  const genderDigit = Number.parseInt(id[12] ?? '0', 10);
  const gender: EgyptIdGender = genderDigit % 2 === 1 ? 'male' : 'female';

  let age = refUtc.getUTCFullYear() - year;
  const mDiff = refUtc.getUTCMonth() - (month - 1);
  if (mDiff < 0 || (mDiff === 0 && refUtc.getUTCDate() < day)) {
    age -= 1;
  }

  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');

  return {
    id,
    birthDate: `${year}-${mm}-${dd}`,
    century,
    governorateCode,
    governorateAr: governorate.ar,
    governorateEn: governorate.en,
    gender,
    age,
  };
}

export function isValidEgyptId(nationalId: string, referenceDate: Date = new Date()): boolean {
  try {
    parseEgyptId(nationalId, referenceDate);
    return true;
  } catch {
    return false;
  }
}

export function maskEgyptId(nationalId: string, referenceDate: Date = new Date()): string {
  const { id } = parseEgyptId(nationalId, referenceDate);
  return `${id.slice(0, 3)}${'*'.repeat(9)}${id.slice(12)}`;
}

export function formatEgyptId(nationalId: string, referenceDate: Date = new Date()): string {
  const { id } = parseEgyptId(nationalId, referenceDate);
  return `${id.slice(0, 3)} ${id.slice(3, 7)} ${id.slice(7, 9)} ${id.slice(9)}`;
}

/**
 * Parse an Egyptian National ID, returning `null` instead of throwing
 * when the ID is invalid.
 *
 * @example
 * const info = tryParseEgyptId('29001010123457');
 * if (info) console.log(info.birthDate);
 */
export function tryParseEgyptId(
  nationalId: string,
  referenceDate: Date = new Date(),
): EgyptIdInfo | null {
  try {
    return parseEgyptId(nationalId, referenceDate);
  } catch {
    return null;
  }
}

/**
 * Parse multiple Egyptian National IDs, preserving input order.
 * Invalid IDs produce `null` in their position instead of throwing.
 *
 * @example
 * const results = parseEgyptIdBatch(['29001010123457', 'invalid']);
 * // results[0]?.birthDate, results[1] === null
 */
export function parseEgyptIdBatch(
  ids: string[],
  referenceDate: Date = new Date(),
): Array<EgyptIdInfo | null> {
  return ids.map((id) => tryParseEgyptId(id, referenceDate));
}

/**
 * Return the birth date (`YYYY-MM-DD`) encoded in an Egyptian National ID,
 * or `null` instead of throwing when the ID is invalid.
 *
 * @example
 * getBirthDate('29901150101234'); // '1999-01-15'
 * getBirthDate('invalid'); // null
 */
export function getBirthDate(
  nationalId: string,
  referenceDate: Date = new Date(),
): string | null {
  return tryParseEgyptId(nationalId, referenceDate)?.birthDate ?? null;
}

/**
 * Return the age in full completed years as of `referenceDate` (defaulting to today),
 * or `null` instead of throwing when the ID is invalid.
 *
 * @example
 * getAge('29901150101234', new Date(Date.UTC(2026, 0, 15))); // 27
 * getAge('invalid'); // null
 */
export function getAge(
  nationalId: string,
  referenceDate: Date = new Date(),
): number | null {
  return tryParseEgyptId(nationalId, referenceDate)?.age ?? null;
}
