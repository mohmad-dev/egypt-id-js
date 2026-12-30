// Express middleware — validate `req.body.nationalId` before your handler.
// npm install @mohmad-dev/egypt-id-js express
import express from 'express';
import {
  getEgyptIdErrorMessage,
  maskEgyptId,
  validateEgyptIdDetailed,
} from '@mohmad-dev/egypt-id-js';

/**
 * @param {{ field?: string, minAge?: number, lang?: 'en'|'ar',
 *           referenceDate?: Date }} [options]
 * Responses (stable codes, full ID is never echoed back):
 *   400 { error: { code: 'missing', message } }
 *   422 { error: { code: <core code>, message } }
 *   403 { error: { code: 'too-young', message } }
 * On success `res.locals.egyptId` holds the parsed EgyptIdInfo.
 */
export function requireEgyptId(options = {}) {
  const { field = 'nationalId', minAge, lang = 'en', referenceDate } = options;
  return (req, res, next) => {
    const value = req.body?.[field];
    if (typeof value !== 'string' || value.trim() === '') {
      return res.status(400).json({
        error: { code: 'missing', message: `${field} is required` },
      });
    }
    const result = validateEgyptIdDetailed(value, referenceDate);
    if (!result.valid || !result.info) {
      const code = result.errors[0]?.code ?? 'invalid-length';
      return res.status(422).json({
        error: { code, message: getEgyptIdErrorMessage(code, lang) },
      });
    }
    if (minAge !== undefined && result.info.age < minAge) {
      return res.status(403).json({
        error: {
          code: 'too-young',
          message:
            lang === 'ar'
              ? `يجب أن يكون العمر ${minAge} سنة أو أكثر.`
              : `You must be ${minAge} or older.`,
        },
      });
    }
    // Personal data: use maskEgyptId(info.id) in logs, never the raw ID.
    res.locals.egyptId = result.info;
    return next();
  };
}

export function createApp(options) {
  const app = express();
  app.use(express.json());
  app.post('/register', requireEgyptId(options), (req, res) => {
    const info = res.locals.egyptId;
    res.status(201).json({
      maskedId: maskEgyptId(info.id),
      birthDate: info.birthDate,
      governorateEn: info.governorateEn,
      gender: info.gender,
    });
  });
  return app;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const server = createApp({ minAge: 18 }).listen(0, async () => {
    const { port } = server.address();
    for (const nationalId of ['29901150101234', '123', '31001150101234']) {
      const res = await fetch(`http://127.0.0.1:${port}/register`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ nationalId }),
      });
      console.log(res.status, await res.json());
    }
    server.close();
  });
}
