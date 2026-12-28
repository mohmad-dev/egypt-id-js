/**
 * Example: a framework-free server handler for a "check this National
 * ID" endpoint with an 18+ age gate. Wire `handleVerifyRequest` into
 * Express/Fastify/Next.js/a serverless function by passing the parsed
 * JSON body and sending back `{ status, body }`.
 *
 * Important: this is *structural* validation only (format, real birth
 * date, known governorate). It does not prove the ID was issued or that
 * it belongs to the caller — see "Limitations" in the README. The full
 * ID is never echoed back; only a masked form is returned.
 * All IDs below are synthetic.
 */
import { isAdult, maskEgyptId, validateEgyptIdDetailed } from '@mohmad-dev/egypt-id-js';

/**
 * @param {unknown} body parsed request JSON, expected `{ nationalId: string }`
 * @param {Date} [referenceDate] injectable for tests; defaults to today
 * @returns {{ status: number, body: object }}
 */
export function handleVerifyRequest(body, referenceDate = new Date()) {
  const nationalId =
    body !== null && typeof body === 'object' ? body.nationalId : undefined;
  if (typeof nationalId !== 'string' || nationalId.trim() === '') {
    return { status: 400, body: { error: 'nationalId is required' } };
  }

  const result = validateEgyptIdDetailed(nationalId, referenceDate);
  if (!result.valid || !result.info) {
    // Stable machine-readable codes; the client localizes them.
    return {
      status: 422,
      body: { error: 'invalid national id', codes: result.errors.map((e) => e.code) },
    };
  }

  if (!isAdult(result.info.id, 18, referenceDate)) {
    return { status: 403, body: { error: 'must be 18 or older' } };
  }

  return {
    status: 200,
    body: {
      maskedId: maskEgyptId(result.info.id, referenceDate),
      birthDate: result.info.birthDate,
      governorateEn: result.info.governorateEn,
      governorateAr: result.info.governorateAr,
      gender: result.info.gender,
      age: result.info.age,
    },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const ref = new Date(Date.UTC(2026, 0, 15));
  console.log(handleVerifyRequest({ nationalId: '29901150101234' }, ref)); // 200, adult
  console.log(handleVerifyRequest({ nationalId: '31501010101234' }, ref)); // 403, born 2015
  console.log(handleVerifyRequest({ nationalId: '29902300101234' }, ref)); // 422, Feb 30
  console.log(handleVerifyRequest({}, ref)); // 400, missing field
}
