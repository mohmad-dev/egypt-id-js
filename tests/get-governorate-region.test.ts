import { describe, expect, it } from 'vitest';
import { getGovernorateRegion } from '../src/index.js';

// Fabricated IDs only (century 2, birth date 99-01-15, governorate code GG, serial 01234)
function mkId(govCode: string): string {
  return `2990115${govCode}01234`;
}

describe('getGovernorateRegion', () => {
  it('maps Greater Cairo governorates to "greater-cairo"', () => {
    for (const code of ['01', '14', '21']) {
      expect(getGovernorateRegion(mkId(code)), code).toBe('greater-cairo');
    }
  });

  it('maps Nile Delta / Alexandria governorates to "delta"', () => {
    for (const code of ['02', '11', '12', '13', '15', '16', '17', '18']) {
      expect(getGovernorateRegion(mkId(code)), code).toBe('delta');
    }
  });

  it('maps Suez Canal governorates to "canal"', () => {
    for (const code of ['03', '04', '19']) {
      expect(getGovernorateRegion(mkId(code)), code).toBe('canal');
    }
  });

  it('maps Upper Egypt governorates to "upper-egypt"', () => {
    for (const code of ['22', '23', '24', '25', '26', '27', '28', '29']) {
      expect(getGovernorateRegion(mkId(code)), code).toBe('upper-egypt');
    }
  });

  it('maps frontier governorates to "frontier"', () => {
    for (const code of ['31', '32', '33', '34', '35']) {
      expect(getGovernorateRegion(mkId(code)), code).toBe('frontier');
    }
  });

  it('returns null for code 88 (Outside Egypt), unknown codes, and invalid IDs', () => {
    expect(getGovernorateRegion(mkId('88'))).toBeNull();
    expect(getGovernorateRegion(mkId('99'))).toBeNull();
    expect(getGovernorateRegion(mkId('00'))).toBeNull();
    expect(getGovernorateRegion('invalid')).toBeNull();
    expect(getGovernorateRegion('')).toBeNull();
  });

  it('supports Arabic-Indic digits', () => {
    expect(getGovernorateRegion('٢٩٩٠١١٥٠١٠١٢٣٤')).toBe('greater-cairo');
  });
});
