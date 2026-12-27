import { EGYPT_GOVERNORATES } from './governorates.js';
import { normalizeEgyptId, parseEgyptId, tryParseEgyptId, type EgyptIdInfo } from './parse.js';

export type EgyptIdErrorCode =
  | 'empty' | 'non-digit' | 'invalid-length' | 'invalid-century'
  | 'invalid-date' | 'future-date' | 'unknown-governorate'
  | 'invalid-reference-date';

export interface EgyptIdValidationError { code: EgyptIdErrorCode; message: string }
export interface EgyptIdValidationResult {
  valid: boolean;
  normalized: string;
  errors: EgyptIdValidationError[];
  info: EgyptIdInfo | null;
}

/**
 * Validate an ID and report *why* it failed, with stable machine-readable
 * codes a form UI can map to localized messages. Unlike `parseEgyptId`
 * this never throws, and it collects every problem it can determine
 * (e.g. a bad date and an unknown governorate are both reported).
 */
export function validateEgyptIdDetailed(
  nationalId: string,
  referenceDate: Date = new Date(),
): EgyptIdValidationResult {
  const normalized = typeof nationalId === 'string' ? normalizeEgyptId(nationalId) : '';
  const errors: EgyptIdValidationError[] = [];
  if (!(referenceDate instanceof Date) || Number.isNaN(referenceDate.getTime())) {
    return { valid: false, normalized, info: null,
      errors: [{ code: 'invalid-reference-date',
        message: 'referenceDate must be a valid Date.' }] };
  }
  if (!normalized) {
    return { valid: false, normalized, info: null,
      errors: [{ code: 'empty', message: 'National ID is empty.' }] };
  }
  if (!/^\d+$/.test(normalized)) {
    errors.push({ code: 'non-digit', message: 'National ID must contain digits only.' });
    return { valid: false, normalized, errors, info: null };
  }
  if (normalized.length !== 14) {
    errors.push({ code: 'invalid-length',
      message: `National ID must be 14 digits, got ${normalized.length}.` });
    return { valid: false, normalized, errors, info: null };
  }
  if (normalized[0] !== '2' && normalized[0] !== '3') {
    errors.push({ code: 'invalid-century',
      message: 'National ID must start with 2 (1900s) or 3 (2000s).' });
  } else {
    const century = normalized[0] === '2' ? 1900 : 2000;
    const year = century + Number(normalized.slice(1, 3));
    const month = Number(normalized.slice(3, 5));
    const day = Number(normalized.slice(5, 7));
    const dob = new Date(Date.UTC(year, month - 1, day));
    const realDate = dob.getUTCFullYear() === year && dob.getUTCMonth() === month - 1
      && dob.getUTCDate() === day;
    if (!realDate) {
      errors.push({ code: 'invalid-date',
        message: `Birth date ${year}-${normalized.slice(3, 5)}-${normalized.slice(5, 7)} is not a real calendar date.` });
    } else {
      const ref = Date.UTC(referenceDate.getUTCFullYear(), referenceDate.getUTCMonth(),
        referenceDate.getUTCDate());
      if (dob.getTime() > ref) {
        errors.push({ code: 'future-date', message: 'Birth date is in the future.' });
      }
    }
  }
  const gov = normalized.slice(7, 9);
  if (!EGYPT_GOVERNORATES[gov]) {
    errors.push({ code: 'unknown-governorate',
      message: `Unknown governorate code "${gov}".` });
  }
  const info = errors.length === 0 ? parseEgyptId(normalized, referenceDate) : null;
  return { valid: errors.length === 0, normalized, errors, info };
}

export interface AgeBreakdown { years: number; months: number; days: number; totalDays: number }

/**
 * Exact age as years + months + days (UTC calendar arithmetic), plus the
 * total number of days lived. Returns `null` for invalid IDs or a
 * reference date before the birth date. Feb 29 births roll to Mar 1 in
 * non-leap years, matching `getAge`.
 */
export function getAgeBreakdown(
  nationalId: string,
  referenceDate: Date = new Date(),
): AgeBreakdown | null {
  const info = tryParseEgyptId(nationalId, referenceDate);
  if (!info) return null;
  const [by, bm, bd] = info.birthDate.split('-').map(Number) as [number, number, number];
  const ry = referenceDate.getUTCFullYear();
  const rm = referenceDate.getUTCMonth() + 1;
  const rd = referenceDate.getUTCDate();
  let years = ry - by; let months = rm - bm; let days = rd - bd;
  if (days < 0) {
    months -= 1;
    // days in the month before the reference month
    days += new Date(Date.UTC(ry, rm - 1, 0)).getUTCDate();
  }
  if (months < 0) { years -= 1; months += 12; }
  const totalDays = Math.round(
    (Date.UTC(ry, rm - 1, rd) - Date.UTC(by, bm - 1, bd)) / 86_400_000);
  return { years, months, days, totalDays };
}

export interface EgyptIdBatchSummary {
  total: number; valid: number; invalid: number;
  byGender: { male: number; female: number };
  byGovernorate: Record<string, number>;
  averageAge: number | null; minAge: number | null; maxAge: number | null;
  adults: number; minors: number;
}

/** Aggregate a batch of IDs (e.g. a registration import) in one pass. */
export function summarizeEgyptIds(
  ids: string[],
  referenceDate: Date = new Date(),
): EgyptIdBatchSummary {
  const summary: EgyptIdBatchSummary = {
    total: ids.length, valid: 0, invalid: 0,
    byGender: { male: 0, female: 0 }, byGovernorate: {},
    averageAge: null, minAge: null, maxAge: null, adults: 0, minors: 0,
  };
  let ageSum = 0;
  for (const id of ids) {
    const info = tryParseEgyptId(id, referenceDate);
    if (!info) { summary.invalid += 1; continue; }
    summary.valid += 1;
    summary.byGender[info.gender] += 1;
    summary.byGovernorate[info.governorateEn] =
      (summary.byGovernorate[info.governorateEn] ?? 0) + 1;
    ageSum += info.age;
    summary.minAge = summary.minAge === null ? info.age : Math.min(summary.minAge, info.age);
    summary.maxAge = summary.maxAge === null ? info.age : Math.max(summary.maxAge, info.age);
    if (info.age >= 18) summary.adults += 1; else summary.minors += 1;
  }
  if (summary.valid > 0) {
    summary.averageAge = Math.round((ageSum / summary.valid) * 100) / 100;
  }
  return summary;
}

export interface DuplicateEgyptId { id: string; count: number; indexes: number[] }

/**
 * Find IDs that repeat in a batch after normalization, so the same person
 * typed once with Western digits and once with Eastern Arabic digits (or
 * with spaces/dashes) is still caught. Only 14-digit normalized values are
 * considered; results are ordered by first occurrence.
 */
export function findDuplicateEgyptIds(ids: string[]): DuplicateEgyptId[] {
  const seen = new Map<string, number[]>();
  ids.forEach((raw, index) => {
    if (typeof raw !== 'string') return;
    const id = normalizeEgyptId(raw);
    if (!/^\d{14}$/.test(id)) return;
    const list = seen.get(id);
    if (list) list.push(index); else seen.set(id, [index]);
  });
  return [...seen.entries()]
    .filter(([, indexes]) => indexes.length > 1)
    .map(([id, indexes]) => ({ id, count: indexes.length, indexes }));
}

/**
 * Format the encoded birth date for display via `Intl.DateTimeFormat`
 * (default Arabic/Egypt, e.g. "١٥ يناير ١٩٩٩"). Returns `null` for invalid
 * IDs instead of throwing. Pass any BCP-47 locale / Intl options.
 */
export function formatBirthDate(
  nationalId: string,
  locale: string = 'ar-EG',
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' },
  referenceDate: Date = new Date(),
): string | null {
  const info = tryParseEgyptId(nationalId, referenceDate);
  if (!info) return null;
  const [y, m, d] = info.birthDate.split('-').map(Number) as [number, number, number];
  try {
    return new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' })
      .format(new Date(Date.UTC(y, m - 1, d)));
  } catch {
    return null;
  }
}

/**
 * Compare two IDs by age: negative when `a` is older, positive when `b`
 * is older, 0 for the same birth date. Invalid IDs sort after valid ones;
 * two invalid IDs compare equal.
 */
export function compareEgyptIdAge(
  a: string, b: string, referenceDate: Date = new Date(),
): number {
  const ia = tryParseEgyptId(a, referenceDate);
  const ib = tryParseEgyptId(b, referenceDate);
  if (!ia && !ib) return 0;
  if (!ia) return 1;
  if (!ib) return -1;
  return ia.birthDate < ib.birthDate ? -1 : ia.birthDate > ib.birthDate ? 1 : 0;
}

/**
 * Return the normalized IDs sorted oldest-first (or youngest-first with
 * `order: 'youngest-first'`). Invalid entries are kept, in their original
 * relative order, at the end. The input array is not mutated.
 */
export function sortEgyptIdsByAge(
  ids: string[],
  referenceDate: Date = new Date(),
  order: 'oldest-first' | 'youngest-first' = 'oldest-first',
): string[] {
  const decorated = ids.map((raw, index) => ({
    id: typeof raw === 'string' ? normalizeEgyptId(raw) : '',
    info: tryParseEgyptId(raw, referenceDate),
    index,
  }));
  decorated.sort((x, y) => {
    if (!x.info && !y.info) return x.index - y.index;
    if (!x.info) return 1;
    if (!y.info) return -1;
    const byBirth = x.info.birthDate < y.info.birthDate ? -1
      : x.info.birthDate > y.info.birthDate ? 1 : 0;
    const directed = order === 'oldest-first' ? byBirth : -byBirth;
    return directed !== 0 ? directed : x.index - y.index;
  });
  return decorated.map((d) => d.id);
}
