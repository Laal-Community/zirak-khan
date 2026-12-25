# زیرک‌خان (Zirak Khan)

<p align="center">
  <a href="README.md">دری</a> | <a href="README.ps.md">پښتو</a>
</p>

زیرک‌خان یک بازی واژه به دری است: حرف‌های روی چرخ را با کشیدن انگشت به هم وصل کن، واژه بساز و جدول را پر کن. هر مرحله دور یک **واژهٔ طلایی دری** ساخته شده است (مثل کرمچ، تربوز، داکتر، چاینک) تا واژه‌های دری بیشتر دیده شوند. بعد از هر مرحله، معنی هر واژه با یک لمس در [واژه‌یاب](https://vajehyab.com) باز می‌شود.

> نسخهٔ آزمایشی (MVP) · فقط دری · روی موبایل از مرورگر نصب می‌شود (PWA) و بدون اینترنت هم کار می‌کند.

## چه چیزی دارد

- **۳۳ مرحله در دو فصل**: کابل (۱۸ مرحله) و هرات (۱۵ مرحله)، از چرخ سه‌حرفی تا شش‌حرفی.
- **واژهٔ طلایی دری** در هر مرحله، با خانه‌های طلایی در جدول.
- **«به دری می‌گوییم»**: اگر بازیکن معادل ایرانی یک واژهٔ دری را بسازد (مثلاً دکتر)، بازی واژهٔ دری را نشان می‌دهد (داکتر).
- **واژه‌های اضافه**: هر واژهٔ درست دیگری که از حرف‌ها ساخته شود یک سکه می‌دهد.
- **سکه و راهنما**: هر راهنما یک خانه را باز می‌کند (۲۵ سکه)؛ هر مرحله ۱۰ سکه می‌دهد.
- **کارت واژه‌ها** بعد از هر مرحله و صفحهٔ **واژه‌های من**، با لینک معنی در واژه‌یاب.
- پیشرفت روی خود دستگاه ذخیره می‌شود؛ حساب کاربری لازم نیست.

## اجرا

```bash
npm install
npm run dev        # http://localhost:5173/zirak-khan/
npm test           # آزمون موتور بازی و همهٔ مرحله‌ها
npm run build      # خروجی PWA در dist/
```

## ساختن مرحله‌ها

مرحله‌ها با `npm run levels` (یعنی `scripts/build_levels.py`) ساخته می‌شوند و در `src/data/levels.json` می‌نشینند:

1. هر مرحله از یک واژهٔ دری در [dataset-dari-persian-differences](https://github.com/Laal-Community/dataset-dari-persian-differences) شروع می‌شود؛ حرف‌های آن چرخ را می‌سازند.
2. جواب‌ها واژه‌های رایجی‌اند که همین حرف‌ها می‌سازند (حداکثر شش واژه، چیده‌شده در جدول متقاطع).
3. باقی واژه‌های درست «واژهٔ اضافه» می‌شوند.
4. غلط‌های املایی [dataset-dari-spelling](https://github.com/Laal-Community/dataset-dari-spelling) و واژه‌های `scripts/data/blocklist.txt` هیچ‌وقت جواب نمی‌شوند.

برای افزودن فصل تازه، واژه‌های دری آن را به `CHAPTERS` در `scripts/build_levels.py` اضافه کنید و اسکریپت را دوباره اجرا کنید. اگر واژهٔ نامناسبی در جواب‌ها دیدید، آن را به `blocklist.txt` بیفزایید.

## انتشار

با هر push به `main`، بازی روی GitHub Pages منتشر می‌شود. یک بار لازم است در Settings → Pages منبع را **GitHub Actions** بگذارید.

## منبع داده‌ها

- واژه‌های دری: [Laal-Community/dataset-dari-persian-differences](https://github.com/Laal-Community/dataset-dari-persian-differences) و [dataset-dari-spelling](https://github.com/Laal-Community/dataset-dari-spelling).
- فهرست واژه‌های رایج: [rezakhosro/farsi-common-words](https://github.com/rezakhosro/farsi-common-words) (CC BY 4.0).
- ترتیب رایج بودن واژه‌ها: [hermitdave/FrequencyWords](https://github.com/hermitdave/FrequencyWords) (MIT).
- معنی واژه‌ها: لینک به [واژه‌یاب](https://vajehyab.com)؛ واژه‌یاب بیشتر فارسی ایران را پوشش می‌دهد و ممکن است بعضی واژه‌های دری را نداشته باشد.

## مشارکت

گزارش واژهٔ نادرست، پیشنهاد واژهٔ دری یا فصل تازه را در Issues بنویسید. راهنمای کامل در [CONTRIBUTING.md](CONTRIBUTING.md) است.

## مجوز

کد بازی زیر مجوز [LICENSE.md](LICENSE.md) است؛ داده‌ها مجوز منبع خودشان را دارند.
