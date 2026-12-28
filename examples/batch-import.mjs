/**
 * Example: audit a bulk import (spreadsheet / CSV column of National
 * IDs) before inserting it: which rows are invalid and why, which IDs
 * repeat — including the same ID typed once with Western digits and
 * once with Arabic-Indic digits — and a one-pass summary of the batch.
 * All IDs below are synthetic.
 */
import {
  findDuplicateEgyptIds,
  sortEgyptIdsByAge,
  summarizeEgyptIds,
  validateEgyptIdDetailed,
} from '@mohmad-dev/egypt-id-js';

/**
 * @param {string[]} rows raw cell values, in file order
 * @param {Date} [referenceDate] injectable for tests; defaults to today
 */
export function auditImport(rows, referenceDate = new Date()) {
  const rejected = [];
  rows.forEach((raw, index) => {
    const result = validateEgyptIdDetailed(raw, referenceDate);
    if (!result.valid) {
      rejected.push({
        row: index + 1, // 1-based, as a person reading the sheet counts
        codes: result.errors.map((error) => error.code),
      });
    }
  });
  return {
    summary: summarizeEgyptIds(rows, referenceDate),
    rejected,
    // Duplicates are reported by normalized ID with every row index, so
    // the importer can keep the first occurrence and flag the rest.
    duplicates: findDuplicateEgyptIds(rows).map((dup) => ({
      id: dup.id,
      rows: dup.indexes.map((index) => index + 1),
    })),
    // Valid IDs oldest-first; invalid rows sink to the end.
    oldestFirst: sortEgyptIdsByAge(rows, referenceDate),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const ref = new Date(Date.UTC(2026, 0, 15));
  const rows = [
    '29901150101234', // 1999, Cairo, male
    '٢٩٩٠١١٥٠١٠١٢٣٤', // the same ID in Arabic-Indic digits -> duplicate
    '30508200201241', // 2005, Alexandria, female
    '29902300101234', // Feb 30 -> invalid-date
    '29901159901234', // governorate 99 -> unknown-governorate
    'not-an-id',
  ];
  console.log(JSON.stringify(auditImport(rows, ref), null, 2));
}
