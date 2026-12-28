# @mohmad-dev/egypt-id-js

<div dir="rtl">

مكتبة TypeScript بدون أي اعتماديات لقراءة الرقم القومي المصري (14 رقمًا)
والتحقق منه: تاريخ الميلاد، القرن، المحافظة، النوع، والعمر — مع دعم
الأرقام العربية المشرقية (٠١٢٣) والممتدة (۰۱۲۳).

> **النطاق:** التحقق هنا *شكلي* فقط: 14 رقمًا، يبدأ بـ 2 أو 3، تاريخ
> ميلاد حقيقي وليس في المستقبل، وكود محافظة معروف. الرقم الأخير
> (رقم التحقق) لا يتم التحقق منه لأن خوارزميته غير موثقة علنًا،
> والرقم السليم شكليًا ليس دليلًا على أنه صدر فعلًا أو أنه يخص الشخص
> الذي يقدمه.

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

## التحقق مع سبب الخطأ (لنماذج الإدخال)

`validateEgyptIdDetailed` لا ترمي استثناءً أبدًا، وتجمع كل المشاكل التي
يمكن تحديدها، وترجع أكواد خطأ ثابتة يمكن ترجمتها لرسائل عربية في
واجهة المستخدم:

</div>

```ts
import { validateEgyptIdDetailed } from '@mohmad-dev/egypt-id-js';

const result = validateEgyptIdDetailed('29902309901234');
result.valid; // false
result.errors.map((e) => e.code); // ['invalid-date', 'unknown-governorate']
```

<div dir="rtl">

الأكواد الممكنة: `empty`، `non-digit`، `invalid-length`،
`invalid-century`، `invalid-date`، `future-date`،
`unknown-governorate`، `invalid-reference-date`. مثال كامل لربطها
برسائل عربية وتعبئة باقي النموذج تلقائيًا موجود في
[`examples/form-validation.mjs`](examples/form-validation.mjs).

## دوال مفيدة

- `tryParseEgyptId(id)` — مثل `parseEgyptId` لكن ترجع `null` بدل رمي استثناء.
- `getAge(id)` / `isAdult(id, 18)` — العمر بالسنوات الكاملة / هل بلغ سنًا معينًا.
- `getAgeBreakdown(id)` — العمر مفصلًا: سنوات + شهور + أيام + إجمالي الأيام.
- `maskEgyptId(id)` — إخفاء الرقم للعرض والسجلات، مثل `299*********34`.
- `formatBirthDate(id)` — تاريخ الميلاد بالعربية، مثل «١٥ يناير ١٩٩٩».
- `summarizeEgyptIds(ids)` و`findDuplicateEgyptIds(ids)` — تلخيص دفعة
  أرقام وكشف المكرر منها (حتى لو كُتب مرة بأرقام غربية ومرة بعربية)،
  وهو مفيد عند استيراد ملفات Excel/CSV. انظر
  [`examples/batch-import.mjs`](examples/batch-import.mjs).
- `EGYPT_GOVERNORATES` — جدول المحافظات الـ27 + كود `88` (خارج
  الجمهورية) بالعربية والإنجليزية، لبناء قوائم الاختيار.

القائمة الكاملة للدوال موثقة في [README بالإنجليزية](README.md)،
وسياسة ثبات الواجهة البرمجية في
[`docs/api-stability.md`](docs/api-stability.md).

## ملاحظات مهمة

- كل حسابات العمر وأعياد الميلاد بتوقيت UTC مقابل `referenceDate`
  (الافتراضي: اليوم). من وُلد 29 فبراير يكبر سنة في 1 مارس في السنوات
  غير الكبيسة، ومن وُلد 31 يناير يكمل شهره الأول في 1 مارس.
- المسافات والشرطات داخل الرقم مقبولة، وكذلك علامات اتجاه النص
  (bidi) التي تلتصق بالرقم عند نسخه من صفحة عربية أو ملف PDF.
- الرقم القومي بيانات شخصية: لا تسجّله كاملًا في السجلات ولا تعرضه
  كاملًا إلا عند الحاجة، واستخدم `maskEgyptId`.
- تعمل المكتبة في المتصفح وNode.js 18+، وتدعم ESM وCommonJS وأنواع
  TypeScript، وبدون أي اعتماديات وقت التشغيل.

## الترخيص

MIT © [mohmad-dev](https://github.com/mohmad-dev)

</div>
