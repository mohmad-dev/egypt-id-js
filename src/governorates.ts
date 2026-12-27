export interface GovernorateInfo {
  ar: string;
  en: string;
}

/**
 * Governorate table keyed by the two-digit code in digits 8-9 of the ID.
 * Deeply frozen: consumers must not be able to mutate the table the
 * parser validates against.
 */
export const EGYPT_GOVERNORATES: Readonly<Record<string, Readonly<GovernorateInfo>>> =
  Object.freeze({
    '01': Object.freeze({ ar: 'القاهرة', en: 'Cairo' }),
    '02': Object.freeze({ ar: 'الإسكندرية', en: 'Alexandria' }),
    '03': Object.freeze({ ar: 'بورسعيد', en: 'Port Said' }),
    '04': Object.freeze({ ar: 'السويس', en: 'Suez' }),
    '11': Object.freeze({ ar: 'دمياط', en: 'Damietta' }),
    '12': Object.freeze({ ar: 'الدقهلية', en: 'Dakahlia' }),
    '13': Object.freeze({ ar: 'الشرقية', en: 'Sharqia' }),
    '14': Object.freeze({ ar: 'القليوبية', en: 'Qalyubia' }),
    '15': Object.freeze({ ar: 'كفر الشيخ', en: 'Kafr El Sheikh' }),
    '16': Object.freeze({ ar: 'الغربية', en: 'Gharbia' }),
    '17': Object.freeze({ ar: 'المنوفية', en: 'Monufia' }),
    '18': Object.freeze({ ar: 'البحيرة', en: 'Beheira' }),
    '19': Object.freeze({ ar: 'الإسماعيلية', en: 'Ismailia' }),
    '21': Object.freeze({ ar: 'الجيزة', en: 'Giza' }),
    '22': Object.freeze({ ar: 'بني سويف', en: 'Beni Suef' }),
    '23': Object.freeze({ ar: 'الفيوم', en: 'Fayoum' }),
    '24': Object.freeze({ ar: 'المنيا', en: 'Minya' }),
    '25': Object.freeze({ ar: 'أسيوط', en: 'Assiut' }),
    '26': Object.freeze({ ar: 'سوهاج', en: 'Sohag' }),
    '27': Object.freeze({ ar: 'قنا', en: 'Qena' }),
    '28': Object.freeze({ ar: 'أسوان', en: 'Aswan' }),
    '29': Object.freeze({ ar: 'الأقصر', en: 'Luxor' }),
    '31': Object.freeze({ ar: 'البحر الأحمر', en: 'Red Sea' }),
    '32': Object.freeze({ ar: 'الوادي الجديد', en: 'New Valley' }),
    '33': Object.freeze({ ar: 'مطروح', en: 'Matrouh' }),
    '34': Object.freeze({ ar: 'شمال سيناء', en: 'North Sinai' }),
    '35': Object.freeze({ ar: 'جنوب سيناء', en: 'South Sinai' }),
    '88': Object.freeze({ ar: 'خارج الجمهورية', en: 'Outside Egypt' }),
  });

/**
 * Look up a governorate by its two-digit code, without parsing a full ID.
 * Accepts Western, Arabic-Indic (٠١٢٣), and extended Arabic-Indic (۰۱۲۳)
 * digits, with optional surrounding whitespace. Returns undefined for
 * unknown or malformed codes.
 *
 * @example getGovernorate('01') // { ar: 'القاهرة', en: 'Cairo' }
 * @example getGovernorate('٨٨') // { ar: 'خارج الجمهورية', en: 'Outside Egypt' }
 */
export function getGovernorate(code: string): GovernorateInfo | undefined {
  if (typeof code !== 'string') return undefined;
  const normalized = code
    .trim()
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  if (!/^\d{2}$/.test(normalized)) return undefined;
  return EGYPT_GOVERNORATES[normalized];
}
