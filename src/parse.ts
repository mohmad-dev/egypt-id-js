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

const EASTERN_MAP: Record<string, string> = {
  '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
  '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
};

export function normalizeEgyptId(nationalId: string): string {
  return nationalId.trim().replace(/[٠-٩]/g, (d) => EASTERN_MAP[d] ?? d);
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
