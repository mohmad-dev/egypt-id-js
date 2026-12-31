# @mohmad-dev/egypt-id-js

<div dir="rtl">


مكتبة TypeScript بدون أي اعتماديات لقراءة الرقم القومي المصري (14 رقمًا)
والتحقق منه: تاريخ الميلاد، القرن، المحافظة، النوع، والعمر — مع دعم
الأرقام العربية المشرقية (٠١٢٣) والممتدة (۰۱۲۳).

> **النطاق:** التحقق هنا *شكلي* فقط: 14 رقمًا، يبدأ بـ 2 أو 3، تاريخ
> ميلاد حقيقي وليس في المستقبل، وكود محافظة معروف. الرقم الأخير
> (رقم التحقق) لا يتم التحقق منه لأن خوارزميته غير موثقة علنًا،
> والرقم السليم شكليًا ليس دليلًا على أنه صدر فعلًا أو أنه يخص الشخص
> الذي يقدمه. انظر [القيود](#القيود).
>
> حزمة Laravel المرافقة: **[mohmad-dev/laravel-egypt-id](https://github.com/mohmad-dev/laravel-egypt-id)**
>
> [English README](README.md) · [أمثلة](examples/README.md) ·
> [ثبات الواجهة البرمجية](docs/api-stability.md)

## التثبيت

</div>

```bash
npm install @mohmad-dev/egypt-id-js
```

<div dir="rtl">


## الاستخدام الأساسي

</div>

```ts
import { isValidEgyptId, parseEgyptId } from '@mohmad-dev/egypt-id-js';

isValidEgyptId('29901150101234'); // true
isValidEgyptId('٢٩٩٠١١٥٠١٠١٢٣٤'); // true — نفس الرقم بأرقام عربية
isValidEgyptId('29902300101234'); // false — 30 فبراير تاريخ غير موجود

// كل الأرقام في هذا الملف أمثلة مصنوعة وليست أرقامًا حقيقية.
parseEgyptId('29901150101234', new Date(Date.UTC(2026, 0, 15)));
// {
//   id: '29901150101234',
//   birthDate: '1999-01-15',
//   century: 1900,
//   governorateCode: '01',
//   governorateAr: 'القاهرة',
//   governorateEn: 'Cairo',
//   gender: 'male',
//   age: 27
// }
```

<div dir="rtl">


## الواجهة البرمجية (API)

### `tryParseEgyptId(id: string, referenceDate?: Date): EgyptIdInfo | null`

مثل `parseEgyptId`، لكنها ترجع `null` بدل رمي استثناء عندما يكون الرقم
غير صالح — مفيدة للتحقق من إدخال المستخدم دون `try`/`catch`.

</div>

```ts
import { tryParseEgyptId } from '@mohmad-dev/egypt-id-js';

const info = tryParseEgyptId(value);
if (info === null) {
  // invalid ID
}
```

<div dir="rtl">


### `getBirthDate(id: string, referenceDate?: Date): string | null`

ترجع تاريخ الميلاد المشفّر في الرقم كنص بصيغة `YYYY-MM-DD`، أو `null`
بدل رمي استثناء عندما يكون الرقم غير صالح. مبنية على `tryParseEgyptId`،
فتطبّق نفس التطبيع والتحقق (بما فيه الأرقام العربية المشرقية وفحص أن
تاريخ الميلاد ليس في المستقبل بالنسبة إلى `referenceDate`).

</div>

```ts
import { getBirthDate } from '@mohmad-dev/egypt-id-js';

getBirthDate('29901150101234'); // '1999-01-15'
getBirthDate('  ٢٩٩٠١١٥٠١٠١٢٣٤  '); // '1999-01-15'
getBirthDate('29902300101234'); // null (Feb 30)
```

<div dir="rtl">


### `isBornInCentury(id: string, century: unknown): boolean`

استخدم الكود المكوّن من رقمين `19` لمواليد القرن العشرين أو `20` لمواليد
القرن الحادي والعشرين. الأرقام غير الصالحة وأي أكواد أخرى ترجع `false`.

</div>

```ts
import { isBornInCentury } from '@mohmad-dev/egypt-id-js';

isBornInCentury('29912310101234', 19); // true
isBornInCentury('30001010101234', 20); // true
isBornInCentury('30001010101234', '20'); // false
```

<div dir="rtl">


### `isBornInGovernorate(id: string, code: unknown): boolean`

ترجع ما إذا كان صاحب الرقم مولودًا في المحافظة (الكود في الرقمين الثامن
والتاسع من الرقم القومي) ذات الكود المعطى. يمكن أن يكون الكود نصًا من
رقمين (`'01'`، وبالأرقام العربية أيضًا) أو رقمًا (`1`). الأرقام والأكواد
غير الصالحة ترجع `false`. جدول الأكواد في `EGYPT_GOVERNORATES`.

</div>

```ts
import { isBornInGovernorate } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixture
isBornInGovernorate('29901150101234', '01'); // true (Cairo)
isBornInGovernorate('29901150101234', 1); // true
isBornInGovernorate('29901150101234', '02'); // false
isBornInGovernorate('invalid', '01'); // false
```

<div dir="rtl">


### `getBirthCentury(id: string): 1900 | 2000 | null`

ترجع `1900` أو `2000` بناءً على سنة الميلاد المتحقق منها. الأرقام غير
الصالحة، بما فيها تواريخ الميلاد المستحيلة أو المستقبلية، ترجع `null`.

</div>

```ts
import { getBirthCentury } from '@mohmad-dev/egypt-id-js';

getBirthCentury('29912310101234'); // 1900 (December 31, 1999)
getBirthCentury('30001010101234'); // 2000 (January 1, 2000)
getBirthCentury('29902300101234'); // null (February 30)
```

<div dir="rtl">


### `getBirthYear(id: string): number | null`

ترجع سنة الميلاد المشفّرة في الرقم بأربعة أرقام، أو `null` بدل رمي
استثناء عندما يكون الرقم غير صالح.

</div>

```ts
import { getBirthYear } from '@mohmad-dev/egypt-id-js';

getBirthYear('29901150101234'); // 1999
getBirthYear('30508200201241'); // 2005
getBirthYear('invalid'); // null
```

<div dir="rtl">


### `isBornInYear(id: string, year: number): boolean | null`

ترجع `true` إذا طابقت سنة الميلاد السنة المعطاة بأربعة أرقام، و`false`
إذا لم تطابقها، أو `null` للأرقام أو السنوات غير الصالحة.

</div>

```ts
import { isBornInYear } from '@mohmad-dev/egypt-id-js';

// Fabricated IDs, for demonstration only.
isBornInYear('29901150101234', 1999); // true
isBornInYear('30508200201241', 1999); // false
isBornInYear('invalid', 1999); // null
isBornInYear('29901150101234', 99); // null
```

<div dir="rtl">


### `getSerialNumber(id: string): string | null`

ترجع أرقام التسلسل الثلاثة التي تسبق رقم النوع كنص (مع الحفاظ على الأصفار
البادئة)، أو `null` بدل رمي استثناء عندما يكون الرقم غير صالح.

</div>

```ts
import { getSerialNumber } from '@mohmad-dev/egypt-id-js';

getSerialNumber('29901150101234'); // '012'
getSerialNumber('invalid'); // null
```

<div dir="rtl">


### `wasBornInLeapYear(id: string): boolean | null`

ترجع `true` عندما تكون سنة الميلاد سنة كبيسة و`false` في غير ذلك، أو
`null` بدل رمي استثناء عندما يكون الرقم غير صالح.

</div>

```ts
import { wasBornInLeapYear } from '@mohmad-dev/egypt-id-js';

wasBornInLeapYear('30002290101234'); // true (2000-02-29)
wasBornInLeapYear('29901150101234'); // false (1999)
wasBornInLeapYear('invalid'); // null
```

<div dir="rtl">


### `isBornOnWeekend(id: string): boolean | null`

ترجع `true` عندما يقع تاريخ الميلاد يوم سبت أو أحد و`false` في أي يوم
آخر، أو `null` بدل رمي استثناء عندما يكون الرقم غير صالح.

</div>

```ts
import { isBornOnWeekend } from '@mohmad-dev/egypt-id-js';

isBornOnWeekend('30001150101234'); // true (Saturday, 2000-01-15)
isBornOnWeekend('30001170101234'); // false (Monday, 2000-01-17)
isBornOnWeekend('invalid'); // null
```

<div dir="rtl">


### `isBornOnDayOfMonth(id: string, day: number): boolean`

ترجع `true` عندما يكون الرقم صالحًا ويوم الميلاد في الشهر يساوي `day`
(من 1 إلى 31)، و`false` للأيام غير المطابقة أو الأرقام غير الصالحة أو
قيم اليوم غير الصالحة.

</div>

```ts
import { isBornOnDayOfMonth } from '@mohmad-dev/egypt-id-js';

// Fabricated IDs, for demonstration only.
isBornOnDayOfMonth('29901150101234', 15); // true (1999-01-15)
isBornOnDayOfMonth('29901150101234', 20); // false
isBornOnDayOfMonth('invalid', 15); // false
isBornOnDayOfMonth('29901150101234', 32); // false
```

<div dir="rtl">


### `getAgeGroup(id: string, referenceDate?: Date): 'child' | 'teen' | 'adult' | 'senior' | null`

ترجع `'child'` (أقل من 13) أو `'teen'` (من 13 إلى 17) أو `'adult'` (من
18 إلى 59) أو `'senior'` (60 فأكثر) اعتبارًا من `referenceDate`
(الافتراضي: اليوم)، أو `null` بدل رمي استثناء عندما يكون الرقم غير صالح.

</div>

```ts
import { getAgeGroup } from '@mohmad-dev/egypt-id-js';

getAgeGroup('29901150101234', new Date(Date.UTC(2026, 0, 15))); // 'adult'
getAgeGroup('30508200201241', new Date(Date.UTC(2026, 0, 15))); // 'adult' (born 2005-08-20)
getAgeGroup('invalid'); // null
```

<div dir="rtl">


### `getAgeInDays(id: string, referenceDate?: Date | string): number | null`

ترجع عدد أيام التقويم بتوقيت UTC من تاريخ الميلاد إلى التاريخ المرجعي
(`0` في يوم الميلاد نفسه). التاريخ الافتراضي هو اليوم، ويمكن تمريره أيضًا
كنص تاريخ قابل للتحليل. الأرقام غير الصالحة والتواريخ المرجعية غير
الصالحة وتواريخ الميلاد بعد التاريخ المرجعي ترجع `null`.

</div>

```ts
import { getAgeInDays } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixture
getAgeInDays('29901150101234', '1999-01-15'); // 0
getAgeInDays('29901150101234', '2000-01-15'); // 365
getAgeInDays('invalid'); // null
```

<div dir="rtl">


### `getBirthMonth(id: string): number | null`

ترجع شهر الميلاد من 1 (يناير) إلى 12 (ديسمبر)، أو `null` لرقم غير صالح.

</div>

```ts
import { getBirthMonth } from '@mohmad-dev/egypt-id-js';

getBirthMonth('29901150101234'); // 1
getBirthMonth('٢٩٩١٢١٥٠١٠١٢٣٤'); // 12
getBirthMonth('invalid'); // null
```

<div dir="rtl">


### `getBirthMonthName(id: string, locale?: 'en' | 'ar'): string | null`

ترجع اسم شهر الميلاد بالإنجليزية (الافتراضي) أو بالعربية كما تُستخدم في
مصر. الأرقام غير الصالحة وأي لغة أخرى ترجع `null`.

</div>

```ts
import { getBirthMonthName } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixture, born in January
getBirthMonthName('29901150101234'); // 'January'
getBirthMonthName('29901150101234', 'ar'); // 'يناير'
getBirthMonthName('29901150101234', 'fr'); // null
getBirthMonthName('invalid'); // null
```

<div dir="rtl">


### `getBirthQuarter(id: string): number | null`

ترجع ربع سنة الميلاد (من 1 إلى 4)، أو `null` لرقم غير صالح.

</div>

```ts
import { getBirthQuarter } from '@mohmad-dev/egypt-id-js';

getBirthQuarter('29901150101234'); // 1
getBirthQuarter('invalid'); // null
```

<div dir="rtl">


### `getBirthSeason(id: string): EgyptIdBirthSeason | null`

ترجع فصل الميلاد بناءً على شهر الميلاد (`'winter'` من ديسمبر إلى فبراير،
و`'spring'` من مارس إلى مايو، و`'summer'` من يونيو إلى أغسطس، و`'autumn'`
من سبتمبر إلى نوفمبر)، أو `null` لرقم غير صالح.

</div>

```ts
import { getBirthSeason } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixtures
getBirthSeason('29912150101234'); // 'winter' (December)
getBirthSeason('29901150101234'); // 'winter' (January)
getBirthSeason('29904150101234'); // 'spring' (April)
getBirthSeason('29907150101234'); // 'summer' (July)
getBirthSeason('29910150101234'); // 'autumn' (October)
getBirthSeason('invalid'); // null
```

<div dir="rtl">


### `getBirthWeekday(id: string): number | null`

ترجع يوم الميلاد في الأسبوع رقمًا من `0` (الأحد) إلى `6` (السبت)، كما
يحسبه `Date.getUTCDay()`، أو `null` لرقم غير صالح.

</div>

```ts
import { getBirthWeekday } from '@mohmad-dev/egypt-id-js';

getBirthWeekday('29005170101234'); // 4 (Thursday, 1990-05-17)
getBirthWeekday('invalid'); // null
```

<div dir="rtl">


### `getBirthWeekdayName(id: string, locale?: 'en' | 'ar'): string | null`

ترجع اسم يوم الميلاد في الأسبوع بالإنجليزية (الافتراضي) أو بالعربية،
مبنية على `getBirthWeekday`. الأرقام غير الصالحة وأي لغة أخرى ترجع `null`.

</div>

```ts
import { getBirthWeekdayName } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixture, born on Thursday (1990-05-17)
getBirthWeekdayName('29005170101234'); // 'Thursday'
getBirthWeekdayName('29005170101234', 'ar'); // 'الخميس'
getBirthWeekdayName('29005170101234', 'fr'); // null
getBirthWeekdayName('invalid'); // null
```

<div dir="rtl">


### `getBirthDay(id: string): number | null`

ترجع يوم الميلاد في الشهر، من 1 إلى 31، أو `null` لرقم غير صالح.

</div>

```ts
import { getBirthDay } from '@mohmad-dev/egypt-id-js';

getBirthDay('29901150101234'); // 15
getBirthDay('29912010101234'); // 1
getBirthDay('invalid'); // null
```

<div dir="rtl">


### `getZodiacSign(id: string): EgyptIdZodiacSign | null`

ترجع برج تاريخ الميلاد (الغربي/المداري) بالإنجليزية، مثل `'Taurus'`، أو
`null` لرقم غير صالح. تبدأ الأبراج في هذه التواريخ: الدلو 20 يناير،
والحوت 19 فبراير، والحمل 21 مارس، والثور 20 أبريل، والجوزاء 21 مايو،
والسرطان 21 يونيو، والأسد 23 يوليو، والعذراء 23 أغسطس، والميزان 23
سبتمبر، والعقرب 23 أكتوبر، والقوس 22 نوفمبر، والجدي 22 ديسمبر.

</div>

```ts
import { getZodiacSign } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixtures
getZodiacSign('29905170101234'); // 'Taurus' (May 17)
getZodiacSign('29901150101234'); // 'Capricorn' (January 15)
getZodiacSign('invalid'); // null
```

<div dir="rtl">


### `getDaysUntilNextBirthday(id: string, referenceDate?: Date | string): number | null`

ترجع عدد أيام التقويم بتوقيت UTC حتى عيد الميلاد التالي (`0` في يوم عيد
الميلاد نفسه)، أو `null` لرقم أو تاريخ مرجعي غير صالح. التاريخ الافتراضي
هو اليوم، ويمكن تمريره أيضًا كنص تاريخ قابل للتحليل. أعياد ميلاد 29
فبراير تُحتسب في 1 مارس في السنوات غير الكبيسة.

</div>

```ts
import { getDaysUntilNextBirthday } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixture
getDaysUntilNextBirthday('29901150101234', '2026-01-14'); // 1
getDaysUntilNextBirthday('29901150101234', '2026-01-15'); // 0
getDaysUntilNextBirthday('invalid'); // null
```

<div dir="rtl">


### `getNextBirthdayDate(id: string, referenceDate?: Date | string): string | null`

ترجع تاريخ عيد الميلاد التالي بتوقيت UTC بصيغة `yyyy-mm-dd` (اليوم
المرجعي نفسه في يوم عيد الميلاد)، أو `null` لرقم أو تاريخ مرجعي غير
صالح. التاريخ الافتراضي هو اليوم، ويمكن تمريره أيضًا كنص تاريخ قابل
للتحليل. أعياد ميلاد 29 فبراير تُحتسب في 1 مارس في السنوات غير الكبيسة.

</div>

```ts
import { getNextBirthdayDate } from '@mohmad-dev/egypt-id-js';

getNextBirthdayDate('29901150101234', '2026-01-15'); // '2026-01-15'
getNextBirthdayDate('29901150101234', '2026-01-16'); // '2027-01-15'
getNextBirthdayDate('invalid'); // null
```

<div dir="rtl">


### `getNextBirthdayAge(id: string, referenceDate?: Date | string): number | null`

ترجع العمر الذي يبلغه صاحب الرقم في عيد ميلاده التالي بتوقيت UTC، بما
فيه العمر الذي يبلغه اليوم إذا كان اليوم عيد ميلاده. الأرقام والتواريخ
المرجعية غير الصالحة ترجع `null`. التاريخ الافتراضي هو اليوم، وأعياد
ميلاد 29 فبراير تُحتسب في 1 مارس في السنوات غير الكبيسة.

</div>

```ts
import { getNextBirthdayAge } from '@mohmad-dev/egypt-id-js';

getNextBirthdayAge('29901150101234', '2026-01-15'); // 27
getNextBirthdayAge('29901150101234', '2026-01-16'); // 28
getNextBirthdayAge('invalid'); // null
```

<div dir="rtl">


### `isBirthdayToday(id: string, referenceDate?: Date | string): boolean | null`

ترجع `true` عندما ترجع `getDaysUntilNextBirthday` صفرًا، و`false` في
الأيام الأخرى، و`null` لرقم أو تاريخ مرجعي غير صالح. تستخدم تاريخ اليوم
بتوقيت UTC افتراضيًا، وتحتسب أعياد ميلاد 29 فبراير في 1 مارس في السنوات
غير الكبيسة.

</div>

```ts
import { isBirthdayToday } from '@mohmad-dev/egypt-id-js';

isBirthdayToday('29901150101234', '2026-01-15'); // true
isBirthdayToday('29901150101234', '2026-01-16'); // false
isBirthdayToday('invalid'); // null
```

<div dir="rtl">


### `getAgeInMonths(id: string, referenceDate?: Date): number | null`

ترجع شهور العمر المكتملة عند التاريخ المرجعي (الافتراضي: اليوم) بتوقيت
UTC، أو `null` لرقم غير صالح أو تاريخ ميلاد بعد التاريخ المرجعي. يكتمل
الشهر عند بلوغ نفس اليوم من الشهر. من وُلد في 31 يناير يكمل شهره الأول
في 1 مارس، وهي نفس القاعدة التي تستخدمها `getAge` لأعياد ميلاد 29 فبراير.

</div>

```ts
import { getAgeInMonths } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixture, born 1999-01-15
getAgeInMonths('29901150101234', new Date('1999-02-14')); // 0
getAgeInMonths('29901150101234', new Date('1999-02-15')); // 1
getAgeInMonths('29901150101234', new Date('2000-01-15')); // 12
getAgeInMonths('invalid'); // null
```

<div dir="rtl">



### `getAge(id: string, referenceDate?: Date): number | null`

ترجع العمر بالسنوات الكاملة اعتبارًا من `referenceDate` (الافتراضي:
اليوم)، أو `null` بدل رمي استثناء عندما يكون الرقم غير صالح. مبنية على
`tryParseEgyptId`، فيزيد العمر في يوم عيد الميلاد نفسه لا في 1 يناير.

</div>

```ts
import { getAge } from '@mohmad-dev/egypt-id-js';

getAge('29901150101234', new Date('2026-01-14')); // 26
getAge('29901150101234', new Date('2026-01-15')); // 27
getAge('29902300101234'); // null (Feb 30)
```

<div dir="rtl">


### `isFemale(id: string): boolean | null`

ترجع `true` عندما تكون صاحبة الرقم أنثى و`false` عندما يكون ذكرًا
(مبنية على `getGender`)، أو `null` بدل رمي استثناء عندما يكون الرقم غير
صالح.

</div>

```ts
import { isFemale } from '@mohmad-dev/egypt-id-js';

isFemale('29901150101244'); // true
isFemale('29901150101234'); // false
isFemale('invalid'); // null
```

<div dir="rtl">


### `getGender(id: string, referenceDate?: Date): EgyptIdGender | null`

ترجع `'male'` أو `'female'` بناءً على الرقم الثالث عشر من رقم قومي مصري
صالح، أو `null` بدل رمي استثناء عندما يكون الرقم غير صالح. مبنية على
`tryParseEgyptId`، فتطبّق نفس قواعد التطبيع والتحقق.

</div>

```ts
import { getGender } from '@mohmad-dev/egypt-id-js';

getGender('29901150101234'); // 'male'
getGender('30508200201241'); // 'female'
getGender('invalid'); // null
```

<div dir="rtl">


### `getGovernorateCode(id: string): string | null`

ترجع كود محافظة الميلاد من رقمين كنص، مع الحفاظ على الصفر البادئ (`'01'`
للقاهرة و`'88'` لخارج الجمهورية)، أو `null` بدل رمي استثناء عندما يكون
الرقم غير صالح. مرّره إلى `getGovernorate` للحصول على الاسم.

</div>

```ts
import { getGovernorate, getGovernorateCode } from '@mohmad-dev/egypt-id-js';

getGovernorateCode('29901150101234'); // '01'
getGovernorate(getGovernorateCode('29901150101234') ?? ''); // { ar: 'القاهرة', en: 'Cairo' }
getGovernorateCode('invalid'); // null
```

<div dir="rtl">


### `getGovernorateNameAr(id: string): string | null`

ترجع اسم المحافظة بالعربية للرقم القومي الصالح (`'القاهرة'` أو `'خارج الجمهورية'` للرقم الصادر خارج مصر)، أو `null` بدل رمي استثناء عندما يكون الرقم غير صالح.

</div>

```ts
import { getGovernorateNameAr } from '@mohmad-dev/egypt-id-js';

// أمثلة لأرقام مصطنعة للاختبار فقط
getGovernorateNameAr('29901150101234'); // 'القاهرة'
getGovernorateNameAr('٢٩٩٠١١٥٢١٠١٢٣٤'); // 'الجيزة'
getGovernorateNameAr('29901158801234'); // 'خارج الجمهورية'
getGovernorateNameAr('invalid'); // null
```

<div dir="rtl">


### `isAdult(id: string, minAge?: number, referenceDate?: Date): boolean | null`

ترجع `true` إذا كان عمر صاحب الرقم `minAge` سنة كاملة على الأقل
(الافتراضي `18`) اعتبارًا من `referenceDate`، و`false` إذا كان أصغر، أو
`null` بدل رمي استثناء عندما يكون الرقم غير صالح. مبنية على `getAge`،
فينقلب الحد في يوم عيد الميلاد نفسه.

</div>

```ts
import { isAdult } from '@mohmad-dev/egypt-id-js';

isAdult('29901150101234', 18, new Date(Date.UTC(2017, 0, 14))); // false (day before 18th birthday)
isAdult('29901150101234', 18, new Date(Date.UTC(2017, 0, 15))); // true (18th birthday)
isAdult('29901150101234', 21, new Date(Date.UTC(2020, 0, 14))); // false (custom minAge)
isAdult('invalid'); // null
```

<div dir="rtl">


### `isMale(id: string): boolean | null`

ترجع `true` عندما يكون صاحب الرقم ذكرًا و`false` عندما تكون أنثى
(مبنية على `getGender`)، أو `null` بدل رمي استثناء عندما يكون الرقم غير
صالح.

</div>

```ts
import { isMale } from '@mohmad-dev/egypt-id-js';

// Fabricated ID fixtures
isMale('29901150101234'); // true
isMale('29901150101244'); // false
isMale('invalid'); // null
```

<div dir="rtl">


### `parseEgyptIdBatch(ids: string[], referenceDate?: Date): Array<EgyptIdInfo | null>`

تحلّل أرقامًا متعددة بالترتيب. الأرقام غير الصالحة تنتج `null` في
موضعها بدل رمي استثناء.

</div>

```ts
import { parseEgyptIdBatch } from '@mohmad-dev/egypt-id-js';

const results = parseEgyptIdBatch(['29901150101234', 'invalid']);
// results[0]?.birthDate === '1999-01-15', results[1] === null
```

<div dir="rtl">


### `isValidEgyptId(id: string, referenceDate?: Date): boolean`

ترجع `true` عندما ينجح تحليل الرقم و`false` في غير ذلك. لا ترمي
استثناءً أبدًا — استخدمها للتحقق في النماذج عندما تحتاج إجابة نعم/لا فقط.

### `normalizeEgyptId(id: string): string`

تحوّل الأرقام العربية المشرقية (`٠١٢٣٤٥٦٧٨٩`) والممتدة (`۰۱۲۳۴۵۶۷۸۹`)
إلى أرقام غربية، وتزيل المسافات والشرطات المستخدمة فواصل، وتنزع علامات
اتجاه النص (bidi) التي تتسلل عند نسخ الرقم من صفحة عربية أو ملف PDF.
مفيدة قبل تخزين الأرقام المكتوبة بلوحة مفاتيح عربية أو مقارنتها.

### `maskEgyptId(id: string, referenceDate?: Date, options?: MaskEgyptIdOptions): string`

تطبّع الرقم وتتحقق منه (عبر `parseEgyptId`)، ثم تستبدل الأرقام الوسطى
بـ`*`. افتراضيًا `visibleStart` يساوي `3` و`visibleEnd` يساوي `2`
(إظهار أول 3 أرقام وآخر رقمين، مثل `299*********34`). يجب أن يكون
الخياران عددين صحيحين غير سالبين وأن يكون
`visibleStart + visibleEnd < 14`. مفيدة للعرض الآمن في جداول الإدارة
وشاشات التأكيد والسجلات. ترمي نفس `Error` الذي ترميه `parseEgyptId` عند
إدخال غير صالح.

</div>

```ts
import { maskEgyptId } from '@mohmad-dev/egypt-id-js';

maskEgyptId('29901150101234'); // '299*********34'
maskEgyptId('  ٢٩٩٠١١٥٠١٠١٢٣٤  '); // '299*********34'
maskEgyptId('29901150101234', new Date(), { visibleStart: 0, visibleEnd: 4 }); // '**********1234'
```

<div dir="rtl">


### `getGovernorate(code: string): GovernorateInfo | undefined`

تبحث عن محافظة بكودها المكوّن من رقمين دون تحليل رقم قومي كامل. تقبل
الأرقام الغربية والعربية المشرقية (`٠١`)، وترجع `undefined` للأكواد غير
المعروفة أو المشوّهة.

</div>

```ts
import { getGovernorate } from '@mohmad-dev/egypt-id-js';

getGovernorate('01'); // { ar: 'القاهرة', en: 'Cairo' }
getGovernorate('٨٨'); // { ar: 'خارج الجمهورية', en: 'Outside Egypt' }
getGovernorate('99'); // undefined
```

<div dir="rtl">


### `formatEgyptId(id: string, referenceDate?: Date): string`

تطبّع الرقم وتتحقق منه (عبر `parseEgyptId`)، ثم ترجع الأرقام الأربعة
عشر مجمّعة بصيغة `XXX XXXX XX XXXXX` لعرض مقروء في النماذج وشاشات
التأكيد. ترمي نفس `Error` الذي ترميه `parseEgyptId` عند إدخال غير صالح.

</div>

```ts
import { formatEgyptId } from '@mohmad-dev/egypt-id-js';

formatEgyptId('29901150101234'); // '299 0115 01 01234'
formatEgyptId('  ٢٩٩٠١١٥٠١٠١٢٣٤  '); // '299 0115 01 01234'
```

<div dir="rtl">


### `parseEgyptId(id: string, referenceDate?: Date): EgyptIdInfo`

تحلّل رقمًا من 14 رقمًا وترجع كائن `EgyptIdInfo`. يمكن أن يكون الإدخال
بأرقام غربية أو عربية مشرقية، وحقل `id` في النتيجة مطبّع دائمًا إلى
أرقام غربية.

`referenceDate` (الافتراضي: اليوم) هو التاريخ الذي يُحسب `age` بالنسبة
إليه — مرّر تاريخًا ثابتًا في الاختبارات، أو تاريخ التسجيل عند فحص العمر
وقت إنشاء الحساب.

#### حقول النتيجة (`EgyptIdInfo`)

| الحقل | النوع | الوصف |
| --- | --- | --- |
| `id` | `string` | الرقم القومي المطبّع من 14 رقمًا (أرقام غربية). |
| `birthDate` | `string` | تاريخ الميلاد بصيغة `YYYY-MM-DD`. |
| `century` | `1900 \| 2000` | قرن الميلاد: الرقم الأول `2` لمواليد القرن العشرين و`3` لمواليد القرن الحادي والعشرين. |
| `governorateCode` | `string` | كود محافظة الميلاد من رقمين، مثل `'01'` للقاهرة و`'88'` لخارج الجمهورية. |
| `governorateAr` | `string` | اسم المحافظة بالعربية، مثل `'القاهرة'`. |
| `governorateEn` | `string` | اسم المحافظة بالإنجليزية، مثل `'Cairo'`. |
| `gender` | `EgyptIdGender` (`'male' \| 'female'`) | من الرقم الثالث عشر: الفردي ذكر والزوجي أنثى. |
| `age` | `number` | العمر بالسنوات الكاملة اعتبارًا من `referenceDate`. |

#### الأخطاء

الإدخال غير الصالح يرمي `Error` عاديًا رسالته توضح ما فشل، ويُفحص بهذا
الترتيب:

| الرسالة | المعنى |
| --- | --- |
| `Egyptian National ID must be 14 digits starting with 2 or 3.` | ليس 14 رقمًا بالضبط بعد التطبيع، أو الرقم الأول ليس `2` (القرن العشرون) / `3` (القرن الحادي والعشرون). |
| `Egyptian National ID contains an invalid birth date.` | الأرقام من 2 إلى 7 ليست تاريخًا حقيقيًا في التقويم (مثل 30 فبراير). |
| `Egyptian National ID birth date cannot be in the future.` | تاريخ الميلاد بعد `referenceDate`. |
| `Unknown Egyptian governorate code [99].` | الرقمان الثامن والتاسع ليسا كود محافظة معروفًا (01-04 أو 11-19 أو 21-29 أو 31-35 أو 88)، والرسالة تحتوي الكود الفعلي. |

ملاحظة: الرقم الأخير (رقم التحقق) **لا** يتم التحقق منه — خوارزميته غير
موثقة علنًا — فقد يكون الرقم السليم شكليًا رقمًا مصنعًا. عامل نجاح
التحليل على أنه «سليم الشكل»، لا دليلًا على الهوية.

### `validateEgyptIdDetailed(id: string, referenceDate?: Date): EgyptIdValidationResult`

التحقق مع سبب الخطأ (لنماذج الإدخال): تتحقق من الرقم وتبلّغ *لماذا* فشل،
بأكواد خطأ ثابتة يمكن لواجهة النموذج ترجمتها إلى رسائل محلية. بخلاف
`parseEgyptId` لا ترمي استثناءً أبدًا، وتجمع كل المشاكل التي يمكن
تحديدها بدل التوقف عند أول مشكلة:

</div>

```ts
import { validateEgyptIdDetailed } from '@mohmad-dev/egypt-id-js';

const result = validateEgyptIdDetailed('29902309901234');
result.valid; // false
result.errors.map((e) => e.code); // ['invalid-date', 'unknown-governorate']

// Full result:
validateEgyptIdDetailed('29902309901234');
// {
//   valid: false,
//   normalized: '29902309901234',
//   errors: [
//     { code: 'invalid-date', message: 'Birth date 1999-02-30 is not a real calendar date.' },
//     { code: 'unknown-governorate', message: 'Unknown governorate code "99".' },
//   ],
//   info: null,
// }
```

<div dir="rtl">


الأكواد الممكنة: `empty`، `non-digit`، `invalid-length`،
`invalid-century`، `invalid-date`، `future-date`،
`unknown-governorate`، `invalid-reference-date`. ترجم من `code`، فصياغة
`message` ليست جزءًا من الواجهة الثابتة (انظر
[docs/api-stability.md](docs/api-stability.md)). عند النجاح تكون
`errors` فارغة ويحتوي `info` على نفس `EgyptIdInfo` الذي ترجعه
`parseEgyptId`. مثال كامل لربطها برسائل عربية وتعبئة باقي النموذج
تلقائيًا موجود في [`examples/form-validation.mjs`](examples/form-validation.mjs).

### `getAgeBreakdown(id: string, referenceDate?: Date): AgeBreakdown | null`

العمر الدقيق مقسّمًا إلى سنوات + شهور + أيام، إضافة إلى إجمالي أيام
العمر، أو `null` للأرقام غير الصالحة. يتبع نفس قواعد الذكرى السنوية في
`getAge`/`getAgeInMonths`: من وُلد في 31 يناير يكمل شهره الأول في 1
مارس، ومن وُلد في 29 فبراير يكبر سنة في 1 مارس في السنوات غير الكبيسة،
فتكون `days` دائمًا في المدى `0..30`:

</div>

```ts
getAgeBreakdown('29901150101234', new Date(Date.UTC(2026, 2, 20)));
// { years: 27, months: 2, days: 5, totalDays: 9926 }
```

<div dir="rtl">


### `summarizeEgyptIds(ids: string[], referenceDate?: Date): EgyptIdBatchSummary`

تلخيص دفعة أرقام (مثل استيراد تسجيلات) في مرور واحد: أعداد الصالح وغير
الصالح، والأعداد حسب النوع والمحافظة، ومتوسط العمر وأصغره وأكبره، وأعداد
البالغين والقاصرين. حقول العمر تكون `null` عندما لا يوجد رقم صالح:

</div>

```ts
summarizeEgyptIds(['29901150101234', '30508200201241', 'bad'], new Date(Date.UTC(2026, 0, 15)));
// { total: 3, valid: 2, invalid: 1, byGender: { male: 1, female: 1 },
//   byGovernorate: { Cairo: 1, Alexandria: 1 }, averageAge: 23.5,
//   minAge: 20, maxAge: 27, adults: 2, minors: 0 }
```

<div dir="rtl">


### `findDuplicateEgyptIds(ids: string[]): DuplicateEgyptId[]`

العثور على الأرقام المكررة في دفعة *بعد التطبيع*، فيُكتشف نفس الشخص حتى
لو كُتب مرة بأرقام غربية ومرة بأرقام عربية (أو بمسافات وشرطات). النتائج
مرتبة حسب أول ظهور، و`indexes` هي المواضع في مصفوفة الإدخال:

</div>

```ts
findDuplicateEgyptIds(['29901150101234', '٢٩٩٠١١٥٠١٠١٢٣٤', '30508200201241']);
// [{ id: '29901150101234', count: 2, indexes: [0, 1] }]
```

<div dir="rtl">


### `formatBirthDate(id: string, locale?: string, options?: Intl.DateTimeFormatOptions, referenceDate?: Date): string | null`

تنسيق تاريخ الميلاد المشفّر للعرض عبر `Intl.DateTimeFormat` (الافتراضي:
العربية/مصر)، أو `null` للأرقام غير الصالحة:

</div>

```ts
formatBirthDate('29901150101234'); // '١٥ يناير ١٩٩٩'
formatBirthDate('29901150101234', 'en-GB'); // '15 January 1999'
```

<div dir="rtl">


### `compareEgyptIdAge(a: string, b: string, referenceDate?: Date): number`

مقارنة رقمين حسب العمر لاستخدامها دالة مقارنة في الفرز: سالبة عندما يكون
`a` أكبر سنًا، وموجبة عندما يكون `b` أكبر، و`0` لنفس تاريخ الميلاد.
الأرقام غير الصالحة تُفرز بعد الصالحة، ورقمان غير صالحين يتساويان.

### `sortEgyptIdsByAge(ids: string[], referenceDate?: Date, order?: 'oldest-first' | 'youngest-first'): string[]`

إرجاع الأرقام المطبّعة مرتبة من الأكبر سنًا إلى الأصغر (أو العكس).
العناصر غير الصالحة تبقى، بترتيبها النسبي الأصلي، في النهاية، ومصفوفة
الإدخال لا تُعدَّل:

</div>

```ts
sortEgyptIdsByAge(['30508200201241', '29901150101234', 'bad']);
// ['29901150101234', '30508200201241', 'bad']
```

<div dir="rtl">


### `EGYPT_GOVERNORATES`

جدول المحافظات الذي يستخدمه المحلّل، مُصدَّر لبناء قوائم الاختيار. وهو
كائن مفاتيحه أكواد من رقمين، وكل قيمة `GovernorateInfo` (`{ ar, en }`) —
المحافظات الـ27 + كود `88` (خارج الجمهورية) بالعربية والإنجليزية:

</div>

```ts
import { EGYPT_GOVERNORATES } from '@mohmad-dev/egypt-id-js';

EGYPT_GOVERNORATES['01']; // { ar: 'القاهرة', en: 'Cairo' }
Object.entries(EGYPT_GOVERNORATES); // all 28 [code, { ar, en }] pairs, e.g. for a <select>
```

<div dir="rtl">


## أمثلة

أمثلة قابلة للتشغيل وبدون اعتماديات موجودة في
[`examples/`](examples/README.md): التحقق في نموذج برسائل خطأ عربية،
وتدقيق استيراد CSV/جدول بيانات (صفوف مرفوضة ومكررة وملخص)، ومعالج API
بدون إطار عمل مع بوابة عمر 18+ لا يعيد الرقم كاملًا أبدًا. انظر أيضًا
[`examples/batch-import.mjs`](examples/batch-import.mjs) لاستيراد ملفات
Excel/CSV.

## مثال: التحقق من حقل في نموذج

</div>

```ts
import { parseEgyptId } from '@mohmad-dev/egypt-id-js';

function validateNationalId(value: string): string | null {
  try {
    const result = parseEgyptId(value);
    // Prefill the form from the ID:
    // result.birthDate, result.governorateAr, result.gender
    return null; // valid
  } catch {
    return 'الرقم القومي غير صحيح';
  }
}
```

<div dir="rtl">


## المزايا

- بدون أي اعتماديات وقت التشغيل؛ ESM + CommonJS + أنواع TypeScript؛
  Node.js 18+، وتعمل في المتصفح أيضًا.
- فحوص القرن وتاريخ التقويم الحقيقي وتاريخ المستقبل والمحافظة.
- إدخال بالأرقام العربية المشرقية (علامات اتجاه النص من النص العربي
  المنسوخ تُنزع)، ودالة إخفاء للسجلات وواجهات الاستخدام.
- تحقق مفصّل بأكواد خطأ ثابتة، وملخصات دفعات وكشف مكرر للاستيراد،
  و[عقد ثبات واجهة برمجية](docs/api-stability.md) موثّق ومثبّت بمجموعة
  اختبارات مطابقة.

## القيود

- التحقق شكلي فقط: لا رقم تحقق أخير، ولا دليل على أن الرقم صدر فعلًا.
- تُقبل فقط أرقام القرن `2` و`3`، وأكواد المحافظات مقصورة على الجدول
  المدمج.
- العمر وفحص تاريخ المستقبل يُحسبان بتوقيت UTC مقابل `referenceDate`.
  من وُلد 29 فبراير يكبر سنة في 1 مارس في السنوات غير الكبيسة، ومن وُلد
  31 يناير يكمل شهره الأول في 1 مارس.
- المسافات والشرطات داخل الرقم مقبولة، وكذلك علامات اتجاه النص (bidi)
  التي تلتصق بالرقم عند نسخه من صفحة عربية أو ملف PDF.
- الرقم القومي بيانات شخصية: لا تسجّله كاملًا في السجلات ولا تعرضه
  كاملًا إلا عند الحاجة، واستخدم `maskEgyptId`.

## الأوامر

</div>

```bash
npm run typecheck
npm test
npm run build
npm run examples
```

<div dir="rtl">


## حزم ذات صلة

- [`@mohmad-dev/arabic-helpers-js`](https://www.npmjs.com/package/@mohmad-dev/arabic-helpers-js) — أدوات نص عربي وبيانات مصرية/سعودية: هواتف وتواريخ وslugs ونقود بالجنيه وصيغ جمع
- [`@mohmad-dev/rtlguard`](https://www.npmjs.com/package/@mohmad-dev/rtlguard) — فاحص RTL وخصائص CSS المنطقية واتجاه النص لـCI ‏(Next.js وReact وLaravel)
- [`@mohmad-dev/bidi-guard`](https://www.npmjs.com/package/@mohmad-dev/bidi-guard) — ضمان جودة التعريب واتجاه النص لـCI: انحراف اللغات وصيغ جمع CLDR وخلط الأرقام
- [`@mohmad-dev/webhook-verify`](https://www.npmjs.com/package/@mohmad-dev/webhook-verify) — التحقق من توقيعات webhooks لـStripe وGitHub وShopify وSlack وغيرها (جاهز للـEdge)
- [`@mohmad-dev/shipproof`](https://www.npmjs.com/package/@mohmad-dev/shipproof) — بوابة إصدار قبل الشحن: تدقيق أسرار وmanifest وCI مع إيصال إثبات قابل للتحقق

## الترخيص

MIT © [mohmad-dev](https://github.com/mohmad-dev)


</div>
