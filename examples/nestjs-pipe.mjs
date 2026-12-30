// NestJS pipe — validate a National ID param/body field and hand your
// controller the parsed EgyptIdInfo instead of a raw string.
// npm install @mohmad-dev/egypt-id-js
//
// TypeScript usage (decorators live in your .ts file, logic is identical):
//
//   @Injectable()
//   export class ParseEgyptIdPipe implements PipeTransform<string, EgyptIdInfo> {
//     transform(value: string) { return parseEgyptIdOrThrow(value, { minAge: 18 }); }
//   }
//
//   @Post('register')
//   register(@Body('nationalId', ParseEgyptIdPipe) egyptId: EgyptIdInfo) { … }
//
// Or validate a whole DTO field with class-validator:
//   @ValidateIf(...) / custom @IsEgyptId() decorator calling
//   validateEgyptIdDetailed(value).valid — see the README NestJS section.
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import {
  getEgyptIdErrorMessage,
  validateEgyptIdDetailed,
} from '@mohmad-dev/egypt-id-js';

/**
 * @param {unknown} value
 * @param {{ minAge?: number, lang?: 'en'|'ar', referenceDate?: Date }} [options]
 * @returns {import('@mohmad-dev/egypt-id-js').EgyptIdInfo}
 * @throws BadRequestException 400 { code, message } on a malformed ID
 * @throws ForbiddenException  403 { code: 'too-young', message } under minAge
 */
export function parseEgyptIdOrThrow(value, options = {}) {
  const { minAge, lang = 'en', referenceDate } = options;
  if (typeof value !== 'string' || value.trim() === '') {
    throw new BadRequestException({
      code: 'missing',
      message: 'nationalId is required',
    });
  }
  const result = validateEgyptIdDetailed(value, referenceDate);
  if (!result.valid || !result.info) {
    const code = result.errors[0]?.code ?? 'invalid-length';
    throw new BadRequestException({
      code,
      message: getEgyptIdErrorMessage(code, lang),
    });
  }
  if (minAge !== undefined && result.info.age < minAge) {
    throw new ForbiddenException({
      code: 'too-young',
      message:
        lang === 'ar'
          ? `يجب أن يكون العمر ${minAge} سنة أو أكثر.`
          : `You must be ${minAge} or older.`,
    });
  }
  return result.info;
}

/** PipeTransform-shaped class (add @Injectable() in TypeScript). */
export class ParseEgyptIdPipe {
  constructor(options = {}) {
    this.options = options;
  }
  transform(value /* , metadata */) {
    return parseEgyptIdOrThrow(value, this.options);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const pipe = new ParseEgyptIdPipe({ minAge: 18 });
  console.log(pipe.transform('٢٩٩٠١١٥٠١٠١٢٣٤'));
  try {
    pipe.transform('123');
  } catch (err) {
    console.log(err.getStatus(), err.getResponse());
  }
}
