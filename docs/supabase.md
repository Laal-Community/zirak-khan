# ورود با گوگل و ذخیرهٔ پیشرفت (Supabase)

زیرک‌خان فقط پیشرفت بازی را ذخیره می‌کند: مرحله‌ها، سکه‌ها، واژه‌ها، گفته‌ها و تنظیمات صدا؛ هر بازیکن یک ردیف که فقط خودش می‌تواند بخواند و تغییر بدهد. بدون این تنظیمات بازی مثل قبل کار می‌کند و دکمهٔ ورود دیده نمی‌شود.

## ۱. جدول
Supabase → **SQL Editor** → محتوای [`supabase/schema.sql`](../supabase/schema.sql) را اجرا کن.

## ۲. کلاینت گوگل
Google Cloud Console → **APIs & Services → Credentials → Create credentials → OAuth client ID**
- نوع: **Web application**
- **Authorized JavaScript origins**: نشانی سایت (مثلاً `https://zirak-khan.vercel.app`)
- **Authorized redirect URIs**: `https://<project-ref>.supabase.co/auth/v1/callback`

اگر OAuth consent screen ساخته نشده، اول آن را بساز (External، نام برنامه «زیرک‌خان»، ایمیل پشتیبانی).

## ۳. Supabase
- **Authentication → Sign In / Providers → Google**: روشن کن و Client ID و Client Secret را بگذار.
- **Authentication → URL Configuration**:
  - **Site URL**: نشانی ورسل
  - **Redirect URLs**: نشانی ورسل، `https://laal-community.github.io/zirak-khan/`، `http://localhost:5173/zirak-khan/` و برای اپ‌ها `af.laal.zirakkhan://login`

## ۴. کلیدها
Supabase → **Project Settings → API**: `Project URL` و کلید `anon public`.
- **Vercel** → Project → Settings → Environment Variables: `VITE_SUPABASE_URL` و `VITE_SUPABASE_ANON_KEY`، بعد Redeploy.
- **ساخت اپ در GitHub Actions**: در مخزن → Settings → Secrets and variables → Actions → **Variables** همین دو نام را بساز (`docs/release-app.yml` آن‌ها را می‌خواند). نسخهٔ GitHub Pages فعلاً بدون ورود ساخته می‌شود.
- برای کار روی کامپیوتر خودت: `.env.example` را به `.env.local` کپی کن و پر کن.

کلید anon عمومی است و در خود برنامه دیده می‌شود؛ امنیت را سیاست‌های ردیف (RLS) در `schema.sql` نگه می‌دارند. کلید `service_role` را هیچ‌وقت اینجا نگذار.

## اپ اندروید و iOS
گوگل بعد از ورود به `af.laal.zirakkhan://login` برمی‌گردد؛ این نشانی در `AndroidManifest.xml` و `Info.plist` ثبت شده است.
