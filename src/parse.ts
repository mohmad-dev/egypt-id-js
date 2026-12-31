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
  if (typeof nationalId !== 'string') {
    throw new TypeError('Egyptian National ID must be a string.');
  }
  return nationalId
    .trim()
    // Bidi controls (LRM/RLM, embeddings, isolates) and BOM sneak in when an
    // ID is copy-pasted out of an Arabic RTL page or PDF; they carry no
    // meaning in an ID, so drop them wherever they appear.
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '')
    .replace(/[\s-]+/g, '')
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

/**
 * Resolve a `Date | string` reference date for the non-throwing helpers.
 * Returns `null` for anything that is not a valid Date or a parseable date
 * string (including `null`/numbers from plain-JavaScript callers), so those
 * helpers can return `null` instead of throwing a raw TypeError.
 */
function resolveReferenceDate(referenceDate: Date | string): Date | null {
  const ref = typeof referenceDate === 'string' ? new Date(referenceDate) : referenceDate;
  if (!(ref instanceof Date) || Number.isNaN(ref.getTime())) return null;
  return ref;
}

export function parseEgyptId(nationalId: string, referenceDate: Date = new Date()): EgyptIdInfo {
  if (!(referenceDate instanceof Date) || Number.isNaN(referenceDate.getTime())) {
    throw new TypeError('referenceDate must be a valid Date.');
  }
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

export interface MaskEgyptIdOptions {
  visibleStart?: number;
  visibleEnd?: number;
}

export function maskEgyptId(
  nationalId: string,
  referenceDate: Date = new Date(),
  options: MaskEgyptIdOptions = {},
): string {
  if (options === null || typeof options !== 'object' || Array.isArray(options)) {
    throw new TypeError('options must be an object.');
  }
  const { visibleStart = 3, visibleEnd = 2 } = options;
  if (!Number.isInteger(visibleStart) || visibleStart < 0) {
    throw new Error('visibleStart must be a non-negative integer.');
  }
  if (!Number.isInteger(visibleEnd) || visibleEnd < 0) {
    throw new Error('visibleEnd must be a non-negative integer.');
  }
  if (visibleStart + visibleEnd >= 14) {
    throw new Error('visibleStart + visibleEnd must be less than 14.');
  }

  const { id } = parseEgyptId(nationalId, referenceDate);
  const maskedCount = id.length - visibleStart - visibleEnd;
  const end = visibleEnd === 0 ? '' : id.slice(-visibleEnd);
  return `${id.slice(0, visibleStart)}${'*'.repeat(maskedCount)}${end}`;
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
  if (!Array.isArray(ids)) {
    throw new TypeError('ids must be an array of strings.');
  }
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

/** Return the encoded birth century, or `null` for an invalid ID. */
export function getBirthCentury(nationalId: string): EgyptIdInfo['century'] | null {
  return tryParseEgyptId(nationalId)?.century ?? null;
}

/**
 * Match the two-digit century code (19 for the 1900s, 20 for the 2000s).
 * Invalid IDs and unsupported codes return false.
 */
export function isBornInCentury(nationalId: string, century: unknown): boolean {
  if (century !== 19 && century !== 20) return false;
  return getBirthCentury(nationalId) === century * 100;
}

/**
 * Return whether the ID holder was born in the governorate with the given
 * two-digit code (`'01'` or `1` for Cairo). Invalid IDs and codes return false.
 */
export function isBornInGovernorate(nationalId: string, code: unknown): boolean {
  let wanted: string;
  if (typeof code === 'number') {
    if (!Number.isInteger(code) || code < 0 || code > 99) return false;
    wanted = String(code).padStart(2, '0');
  } else if (typeof code === 'string') {
    wanted = code
      .trim()
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
    if (!/^\d{2}$/.test(wanted)) return false;
  } else {
    return false;
  }
  return tryParseEgyptId(nationalId)?.governorateCode === wanted;
}

/**
 * Return the three serial digits that precede the gender digit as a string
 * (leading zeros preserved), or `null` for invalid IDs.
 *
 * @example
 * getSerialNumber('29901150101234'); // '012'
 * getSerialNumber('invalid'); // null
 */
export function getSerialNumber(nationalId: string): string | null {
  return tryParseEgyptId(nationalId)?.id.slice(9, 12) ?? null;
}

/** Return the two-digit governorate code (e.g. `'01'` for Cairo), or `null` for invalid IDs. */
export function getGovernorateCode(nationalId: string): string | null {
  return tryParseEgyptId(nationalId)?.governorateCode ?? null;
}

/**
 * Return the Arabic governorate name for a valid Egyptian National ID
 * (e.g. `'القاهرة'` for Cairo, `'خارج الجمهورية'` for Outside Egypt),
 * or `null` for invalid IDs.
 *
 * @example
 * getGovernorateNameAr('29901150101234'); // 'القاهرة'
 * getGovernorateNameAr('invalid'); // null
 */
export function getGovernorateNameAr(nationalId: string): string | null {
  return tryParseEgyptId(nationalId)?.governorateAr ?? null;
}

/** Broad geographic region of an Egyptian birth governorate. */
export type EgyptIdGovernorateRegion =
  | 'greater-cairo'
  | 'delta'
  | 'canal'
  | 'upper-egypt'
  | 'frontier';

const GOVERNORATE_REGION_MAP: Readonly<Record<string, EgyptIdGovernorateRegion>> = Object.freeze({
  '01': 'greater-cairo', // Cairo
  '14': 'greater-cairo', // Qalyubia
  '21': 'greater-cairo', // Giza
  '02': 'delta', // Alexandria
  '11': 'delta', // Damietta
  '12': 'delta', // Dakahlia
  '13': 'delta', // Sharqia
  '15': 'delta', // Kafr El Sheikh
  '16': 'delta', // Gharbia
  '17': 'delta', // Monufia
  '18': 'delta', // Beheira
  '03': 'canal', // Port Said
  '04': 'canal', // Suez
  '19': 'canal', // Ismailia
  '22': 'upper-egypt', // Beni Suef
  '23': 'upper-egypt', // Fayoum
  '24': 'upper-egypt', // Minya
  '25': 'upper-egypt', // Assiut
  '26': 'upper-egypt', // Sohag
  '27': 'upper-egypt', // Qena
  '28': 'upper-egypt', // Aswan
  '29': 'upper-egypt', // Luxor
  '31': 'frontier', // Red Sea
  '32': 'frontier', // New Valley
  '33': 'frontier', // Matrouh
  '34': 'frontier', // North Sinai
  '35': 'frontier', // South Sinai
});

/**
 * Return the broad geographic region of the birth governorate for a valid ID,
 * or `null` for invalid IDs, unknown codes, or `'88'` (Outside Egypt).
 */
export function getGovernorateRegion(nationalId: string): EgyptIdGovernorateRegion | null {
  const code = getGovernorateCode(nationalId);
  return code ? (GOVERNORATE_REGION_MAP[code] ?? null) : null;
}

/** Return the birth month (1-12), or `null` for invalid IDs. */
export function getBirthMonth(nationalId: string): number | null {
  const birthDate = getBirthDate(nationalId);
  return birthDate ? Number.parseInt(birthDate.slice(5, 7), 10) : null;
}

const MONTH_NAMES = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
} as const;

export type EgyptIdMonthLocale = keyof typeof MONTH_NAMES;

/**
 * Return the name of the birth month in English (`'en'`, the default) or
 * Arabic (`'ar'`), or `null` for invalid IDs and other locales.
 */
export function getBirthMonthName(nationalId: string, locale: unknown = 'en'): string | null {
  if (locale !== 'en' && locale !== 'ar') return null;
  const month = getBirthMonth(nationalId);
  return month === null ? null : (MONTH_NAMES[locale][month - 1] ?? null);
}

/** Return the day of the month of birth (1-31), or `null` for invalid IDs. */
export function getBirthDay(nationalId: string): number | null {
  const birthDate = getBirthDate(nationalId);
  return birthDate ? Number.parseInt(birthDate.slice(8, 10), 10) : null;
}

export type EgyptIdZodiacSign =
  | 'Capricorn'
  | 'Aquarius'
  | 'Pisces'
  | 'Aries'
  | 'Taurus'
  | 'Gemini'
  | 'Cancer'
  | 'Leo'
  | 'Virgo'
  | 'Libra'
  | 'Scorpio'
  | 'Sagittarius';

// The first day of each sign, by month: Aquarius starts on January 20, and so on.
const ZODIAC_STARTS: ReadonlyArray<readonly [month: number, day: number, sign: EgyptIdZodiacSign]> = [
  [1, 20, 'Aquarius'],
  [2, 19, 'Pisces'],
  [3, 21, 'Aries'],
  [4, 20, 'Taurus'],
  [5, 21, 'Gemini'],
  [6, 21, 'Cancer'],
  [7, 23, 'Leo'],
  [8, 23, 'Virgo'],
  [9, 23, 'Libra'],
  [10, 23, 'Scorpio'],
  [11, 22, 'Sagittarius'],
  [12, 22, 'Capricorn'],
];

/**
 * Return the Western (tropical) zodiac sign for the birth date, in English,
 * or `null` for invalid IDs. Capricorn runs from December 22 to January 19.
 */
export function getZodiacSign(nationalId: string): EgyptIdZodiacSign | null {
  const birthDate = getBirthDate(nationalId);
  if (!birthDate) return null;
  const month = Number.parseInt(birthDate.slice(5, 7), 10);
  const day = Number.parseInt(birthDate.slice(8, 10), 10);
  let sign: EgyptIdZodiacSign = 'Capricorn';
  for (const [startMonth, startDay, name] of ZODIAC_STARTS) {
    if (month > startMonth || (month === startMonth && day >= startDay)) sign = name;
  }
  return sign;
}

/**
 * Count UTC calendar days until the next birthday, or return `null` for
 * invalid IDs or reference dates. February 29 is observed on March 1 in
 * non-leap years, matching the age helper's birthday boundary.
 */
export function getDaysUntilNextBirthday(
  nationalId: string,
  referenceDate: Date | string = new Date(),
): number | null {
  const ref = resolveReferenceDate(referenceDate);
  if (ref === null) return null;
  const birthDate = getBirthDate(nationalId, ref);
  if (birthDate === null) return null;

  const year = ref.getUTCFullYear();
  const month = Number(birthDate.slice(5, 7)) - 1;
  const day = Number(birthDate.slice(8, 10));
  const today = Date.UTC(year, ref.getUTCMonth(), ref.getUTCDate());
  let birthday = Date.UTC(year, month, day);
  // Date.UTC naturally rolls February 29 into March 1 in non-leap years.
  if (birthday < today) birthday = Date.UTC(year + 1, month, day);
  return (birthday - today) / 86_400_000;
}

/**
 * Return the date of the next birthday as `yyyy-mm-dd` in UTC, or `null` for
 * invalid input. On the birthday itself this is that same day.
 *
 * @example
 * getNextBirthdayDate('29901150101234', '2026-01-16'); // '2027-01-15'
 * getNextBirthdayDate('invalid'); // null
 */
export function getNextBirthdayDate(
  nationalId: string,
  referenceDate: Date | string = new Date(),
): string | null {
  const ref = resolveReferenceDate(referenceDate);
  if (ref === null) return null;
  const days = getDaysUntilNextBirthday(nationalId, ref);
  if (days === null) return null;
  const birthday = Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), ref.getUTCDate() + days);
  return new Date(birthday).toISOString().slice(0, 10);
}

/**
 * Return the age the holder turns on their next UTC birthday. On the
 * birthday itself, return the age they turn that day. Invalid input returns `null`.
 */
export function getNextBirthdayAge(
  nationalId: string,
  referenceDate: Date | string = new Date(),
): number | null {
  const ref = resolveReferenceDate(referenceDate);
  if (ref === null) return null;
  const days = getDaysUntilNextBirthday(nationalId, ref);
  if (days === null || !Number.isFinite(days)) return null;
  const age = getAge(nationalId, ref);
  return age === null || days === 0 ? age : age + 1;
}

/** Return whether today is the birthday in UTC, or `null` for invalid input. */
export function isBirthdayToday(
  nationalId: string,
  referenceDate?: Date | string,
): boolean | null {
  const days = getDaysUntilNextBirthday(nationalId, referenceDate);
  return days === null ? null : days === 0;
}

/**
 * Return the age in full completed years as of `referenceDate` (defaulting to today),
 * or `null` instead of throwing when the ID is invalid.
 *
 * @example
 * getAge('29901150101234', new Date(Date.UTC(2026, 0, 15))); // 27
 * getAge('invalid'); // null
 */
/** Return the four-digit birth year, or `null` for invalid IDs. */
export function getBirthYear(nationalId: string): number | null {
  const birthDate = tryParseEgyptId(nationalId)?.birthDate;
  return birthDate ? Number.parseInt(birthDate.slice(0, 4), 10) : null;
}

/** Return whether the ID holder was born in the given four-digit year, or `null` for invalid input. */
export function isBornInYear(nationalId: string, year: number): boolean | null {
  if (!Number.isInteger(year) || year < 1000 || year > 9999) return null;
  const birthYear = getBirthYear(nationalId);
  return birthYear === null ? null : birthYear === year;
}

/** Return whether the birth year is a leap year, or `null` for invalid IDs. */
export function wasBornInLeapYear(nationalId: string): boolean | null {
  const year = getBirthYear(nationalId);
  return year === null ? null : (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Return `true` when the birth date fell on a Saturday or Sunday, `false` on
 * any other day, or `null` for invalid IDs.
 */
export function isBornOnWeekend(nationalId: string): boolean | null {
  const birthDate = tryParseEgyptId(nationalId)?.birthDate;
  if (!birthDate) return null;
  const day = new Date(`${birthDate}T00:00:00Z`).getUTCDay();
  return day === 0 || day === 6;
}

/** Return the birth quarter (1-4), or `null` for invalid IDs. */
export function getBirthQuarter(nationalId: string): number | null {
  const birthDate = tryParseEgyptId(nationalId)?.birthDate;
  if (!birthDate) return null;
  const month = Number.parseInt(birthDate.slice(5, 7), 10);
  return Math.floor((month - 1) / 3) + 1;
}

export type EgyptIdBirthSeason = 'winter' | 'spring' | 'summer' | 'autumn';

/**
 * Return the birth season based on the birth month: `'winter'` (Dec-Feb),
 * `'spring'` (Mar-May), `'summer'` (Jun-Aug), or `'autumn'` (Sep-Nov),
 * or `null` for invalid IDs.
 */
export function getBirthSeason(nationalId: string): EgyptIdBirthSeason | null {
  const month = getBirthMonth(nationalId);
  if (month === null) return null;
  if (month === 12 || month <= 2) return 'winter';
  if (month <= 5) return 'spring';
  if (month <= 8) return 'summer';
  return 'autumn';
}

/**
 * Return the weekday of birth, `0` for Sunday to `6` for Saturday (as
 * `Date.getUTCDay()` counts), or `null` for invalid IDs.
 */
export function getBirthWeekday(nationalId: string): number | null {
  const birthDate = tryParseEgyptId(nationalId)?.birthDate;
  return birthDate ? new Date(`${birthDate}T00:00:00Z`).getUTCDay() : null;
}

const WEEKDAY_NAMES = {
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
} as const;

export type EgyptIdWeekdayLocale = keyof typeof WEEKDAY_NAMES;

/**
 * Return the name of the birth weekday in English (`'en'`, the default) or
 * Arabic (`'ar'`), or `null` for invalid IDs and other locales.
 */
export function getBirthWeekdayName(nationalId: string, locale: unknown = 'en'): string | null {
  if (locale !== 'en' && locale !== 'ar') return null;
  const weekday = getBirthWeekday(nationalId);
  return weekday === null ? null : (WEEKDAY_NAMES[locale][weekday] ?? null);
}

/**
 * Return the completed months of age at `referenceDate` (default today), in
 * UTC, or `null` for invalid IDs. A month is completed once the same day of the
 * month is reached, so someone born on January 31 completes their first month
 * on March 1, the same rule `getAge` uses for February 29 birthdays.
 */
export function getAgeInMonths(
  nationalId: string,
  referenceDate: Date = new Date(),
): number | null {
  const birthDate = tryParseEgyptId(nationalId, referenceDate)?.birthDate;
  if (!birthDate) return null;
  const year = Number.parseInt(birthDate.slice(0, 4), 10);
  const month = Number.parseInt(birthDate.slice(5, 7), 10) - 1;
  const day = Number.parseInt(birthDate.slice(8, 10), 10);
  let months = (referenceDate.getUTCFullYear() - year) * 12 + (referenceDate.getUTCMonth() - month);
  if (referenceDate.getUTCDate() < day) months -= 1;
  return months;
}

export function getAge(
  nationalId: string,
  referenceDate: Date = new Date(),
): number | null {
  return tryParseEgyptId(nationalId, referenceDate)?.age ?? null;
}

/** Return `true` when the ID holder is male, `false` when female, or `null` for invalid IDs. */
export function isMale(nationalId: string): boolean | null {
  const gender = getGender(nationalId);
  return gender === null ? null : gender === 'male';
}

/**
 * Return the gender (`'male' | 'female'`) encoded in an Egyptian National ID,
 * or `null` instead of throwing when the ID is invalid.
 *
 * @example
 * getGender('29901150101234'); // 'male'
 * getGender('30508200201241'); // 'female'
 * getGender('invalid'); // null
 */
export function getGender(
  nationalId: string,
  referenceDate: Date = new Date(),
): EgyptIdGender | null {
  return tryParseEgyptId(nationalId, referenceDate)?.gender ?? null;
}

/** Return `true` when the ID holder is female, `false` when male, or `null` for invalid IDs. */
export function isFemale(nationalId: string): boolean | null {
  const gender = getGender(nationalId);
  return gender === null ? null : gender === 'female';
}

/**
 * Return whether the person encoded in an Egyptian National ID is at least
 * `minAge` full years old (default `18`) as of `referenceDate`, or `null`
 * instead of throwing when the ID is invalid or `minAge` is not a finite,
 * non-negative number.
 *
 * @example
 * isAdult('29901150101234', 18, new Date(Date.UTC(2026, 0, 15))); // true
 * isAdult('invalid'); // null
 */
export function isAdult(
  nationalId: string,
  minAge = 18,
  referenceDate: Date = new Date(),
): boolean | null {
  if (typeof minAge !== 'number' || !Number.isFinite(minAge) || minAge < 0) return null;
  const age = getAge(nationalId, referenceDate);
  return age === null ? null : age >= minAge;
}

/**
 * Return `true` when the person encoded in an Egyptian National ID is under 18
 * full years old as of `referenceDate` (default today), `false` when 18 or
 * older, or `null` instead of throwing when the ID is invalid. Built on
 * `isAdult` so the two helpers always agree.
 *
 * @example
 * isMinor('29901150101234', new Date(Date.UTC(2017, 0, 14))); // true
 * isMinor('29901150101234', new Date(Date.UTC(2017, 0, 15))); // false
 * isMinor('invalid'); // null
 */
export function isMinor(
  nationalId: string,
  referenceDate: Date = new Date(),
): boolean | null {
  const adult = isAdult(nationalId, 18, referenceDate);
  return adult === null ? null : !adult;
}

export type EgyptIdAgeGroup = 'child' | 'teen' | 'adult' | 'senior';

/**
 * Return the age group as of `referenceDate` (defaulting to today): `'child'`
 * (under 13), `'teen'` (13-17), `'adult'` (18-59) or `'senior'` (60+).
 * Invalid IDs return `null` instead of throwing.
 *
 * @example
 * getAgeGroup('29901150101234', new Date(Date.UTC(2026, 0, 15))); // 'adult'
 * getAgeGroup('invalid'); // null
 */
export function getAgeGroup(
  nationalId: string,
  referenceDate: Date = new Date(),
): EgyptIdAgeGroup | null {
  const age = getAge(nationalId, referenceDate);
  if (age === null) return null;
  if (age < 13) return 'child';
  if (age < 18) return 'teen';
  return age < 60 ? 'adult' : 'senior';
}

/**
 * Count the UTC calendar days from the birth date to `referenceDate` (default
 * today), or return `null` for invalid IDs, invalid reference dates and birth
 * dates after the reference date.
 */
export function getAgeInDays(
  nationalId: string,
  referenceDate: Date | string = new Date(),
): number | null {
  const ref = resolveReferenceDate(referenceDate);
  if (ref === null) return null;
  const birthDate = getBirthDate(nationalId, ref);
  if (birthDate === null) return null;
  const today = Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), ref.getUTCDate());
  return (today - Date.parse(`${birthDate}T00:00:00Z`)) / 86_400_000;
}

/**
 * Count the completed weeks of age from the birth date to `referenceDate`
 * (default today), or return `null` for invalid IDs, invalid reference dates
 * and birth dates after the reference date.
 */
export function getAgeInWeeks(
  nationalId: string,
  referenceDate: Date | string = new Date(),
): number | null {
  const days = getAgeInDays(nationalId, referenceDate);
  return days === null ? null : Math.floor(days / 7);
}

/**
 * Return `true` when the National ID is valid and the birth day of the month
 * equals `day` (an integer from 1 to 31), or `false` for non-matching days,
 * invalid IDs, or invalid day values.
 */
export function isBornOnDayOfMonth(nationalId: string, day: number): boolean {
  if (!Number.isInteger(day) || day < 1 || day > 31) return false;
  const birthDay = getBirthDay(nationalId);
  return birthDay !== null && birthDay === day;
}

/**
 * Return `true` when the National ID is valid and the birth month equals
 * `month` (an integer from 1 for January to 12 for December). Invalid IDs and
 * invalid months, including non-numbers, return `false` instead of throwing.
 */
export function isBornInMonth(nationalId: string, month: unknown): boolean {
  if (typeof month !== 'number' || !Number.isInteger(month) || month < 1 || month > 12) return false;
  return getBirthMonth(nationalId) === month;
}

/**
 * Resolve the date for `isBornBefore` as `YYYY-MM-DD`: a valid `Date` (its UTC
 * calendar day) or a `YYYY-MM-DD` string naming a real day. Anything else is `null`.
 */
function resolveCalendarDay(date: unknown): string | null {
  if (date instanceof Date) {
    if (Number.isNaN(date.getTime())) return null;
    return date.toISOString().slice(0, 10);
  }
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date ? date : null;
}

/**
 * Return `true` when the National ID is valid and the birth date is strictly
 * before `date`, a `Date` (compared by its UTC calendar day) or a `YYYY-MM-DD`
 * string. Being born on that day returns `false`, and so do invalid IDs and
 * invalid dates. It never throws.
 */
export function isBornBefore(nationalId: string, date: unknown): boolean {
  const day = resolveCalendarDay(date);
  if (day === null) return false;
  const birthDate = getBirthDate(nationalId);
  return birthDate !== null && birthDate < day;
}

/**
 * Return true when a valid ID's birth date is strictly after the supplied
 * UTC calendar date. Accepts a Date or a strict ISO YYYY-MM-DD string.
 * Invalid input returns false.
 */
export function isBornAfter(nationalId: string, date: unknown): boolean {
  let cutoff: Date;
  if (typeof date === 'string') {
    const day = resolveCalendarDay(date);
    if (day === null) return false;
    cutoff = new Date(`${day}T00:00:00Z`);
  } else if (date instanceof Date) {
    try {
      cutoff = new Date(Date.prototype.getTime.call(date));
    } catch {
      return false;
    }
    if (Number.isNaN(cutoff.getTime())) return false;
  } else {
    return false;
  }

  const birthDate = getBirthDate(nationalId);
  if (birthDate === null) return false;
  // Compare calendar days, not times within the cutoff day.
  cutoff.setUTCHours(0, 0, 0, 0);
  return new Date(`${birthDate}T00:00:00Z`).getTime() > cutoff.getTime();
}
