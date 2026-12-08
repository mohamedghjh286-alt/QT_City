# QT City V1 — Starter

النسخة الأولى التأسيسية لموقع QT City باستخدام Next.js وSupabase.

## المزايا الحالية
- واجهة عربية RTL ومتجاوبة.
- إنشاء حساب وتسجيل الدخول والخروج بالبريد الإلكتروني.
- إنشاء ملف اللاعب في `player_profiles` ومحفظة برصيد صفر في `player_wallets` تلقائيًا عند التسجيل.
- عرض اسم اللاعب والمحفظة.
- قراءة إعدادات `world_settings` عبر RPC وعرض ساعة العالم.
- أقسام المدينة ظاهرة كواجهات أولية، وسيتم تنفيذ وظائفها في المراحل التالية.

## 1. Supabase
1. افتح مشروع Supabase الحالي.
2. افتح SQL Editor.
3. شغّل محتوى `supabase/01_setup.sql` مرة واحدة.
4. تأكد أن Email مفعّل من Authentication > Providers.
5. أثناء الاختبار يمكن تعطيل تأكيد البريد مؤقتًا من إعدادات Email، ثم إعادته قبل الإطلاق العام.

الملف لا ينشئ الجداول الـ28 ولا يحذف أي بيانات. يضيف Trigger لإنشاء اللاعب والمحفظة ودالة RPC لقراءة ساعة العالم.

## 2. التشغيل على جهازك
تحتاج Node.js حديثًا وnpm.
```bash
npm install
```
انسخ `.env.example` إلى `.env.local` وضع بيانات Supabase:
```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```
تجدها في Supabase > Project Settings > API / API Keys. استخدم المفتاح العام anon أو publishable فقط. ممنوع وضع `service_role` أو أي secret key في الموقع أو GitHub أو متغير يبدأ بـ `NEXT_PUBLIC_`.

ثم:
```bash
npm run dev
```
افتح http://localhost:3000

## 3. GitHub
أنشئ Repository باسم `qt-city` ثم نفّذ من مجلد المشروع:
```bash
git init
git add .
git commit -m "Initialize QT City V1"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/qt-city.git
git push -u origin main
```
لا ترفع `.env.local`؛ هو مستثنى في `.gitignore`.

## 4. Vercel
1. Add New > Project ثم استورد Repository.
2. أضف Environment Variables: `NEXT_PUBLIC_SUPABASE_URL` و`NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Deploy.

## 5. الاختبار
أنشئ حسابًا تجريبيًا، ثم تحقق في Table Editor من ظهور صف في `player_profiles` وصف في `player_wallets` برصيد 0.

## ملاحظات
هذه بداية قابلة للتشغيل وليست اللعبة المكتملة. لا توجد عمليات تحويل أو تعديل رصيد من المتصفح. عند برمجة الاقتصاد سننفذ المعاملات المالية من PostgreSQL RPC أو Edge Functions بشكل ذري. سياسات RLS الحالية يجب اختبارها قبل فتح التسجيل للعامة.
