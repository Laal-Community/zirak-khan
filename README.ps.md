# زیرک‌خان (Zirak Khan)

<p align="center">
  <a href="README.md">دری</a> | <a href="README.ps.md">پښتو</a>
</p>

زیرک‌خان په دري ژبه د کلمو لوبه ده: د څرخ توري د ګوتې په کشولو سره سره ونښلوئ، کلمه جوړه کړئ او جدول ډک کړئ. هره مرحله د یوې **طلايي دري کلمې** پر شاوخوا جوړه شوې ده (لکه کرمچ، تربوز، داکتر، چاینک) څو دري کلمې ډېرې ولیدل شي. د هرې مرحلې وروسته، د هرې کلمې مانا په یوه ټچ سره په [واژه‌یاب](https://vajehyab.com) کې خلاصېږي.

> ازمایښتي نسخه (MVP) · یوازې دري · په موبایل کې له براوزر نه نصبېږي (PWA) او له انټرنېټ پرته هم کار کوي.

## څه لري

- **۳۳ مرحلې په دوو فصلونو کې**: کابل (۱۸ مرحلې) او هرات (۱۵ مرحلې)، له درې توریز څرخ نه تر شپږ توریز پورې.
- په هره مرحله کې **طلايي دري کلمه**، په جدول کې د طلايي خونو سره.
- **«په دري وايو»**: که لوبغاړی د یوې دري کلمې ایراني معادل جوړ کړي (لکه دکتر)، لوبه دري کلمه ښيي (داکتر).
- **اضافي کلمې**: هره بله سمه کلمه چې له تورو جوړه شي یوه سکه ورکوي.
- **سکې او لارښود**: هر لارښود یوه خونه خلاصوي (۲۵ سکې)؛ هره مرحله ۱۰ سکې ورکوي.
- د هرې مرحلې وروسته **د کلمو کارتونه** او **زما کلمې** پاڼه، د واژه‌یاب د مانا له لینک سره.
- پرمختګ په خپله وسیله کې ساتل کېږي؛ حساب ته اړتیا نشته.

## چلول

```bash
npm install
npm run dev        # http://localhost:5173/zirak-khan/
npm test           # د لوبې د انجن او ټولو مرحلو ازموینه
npm run build      # PWA په dist/ کې
```

## د مرحلو جوړول

مرحلې د `npm run levels` (یعنې `scripts/build_levels.py`) په واسطه جوړېږي او په `src/data/levels.json` کې ساتل کېږي. هره مرحله د [dataset-dari-persian-differences](https://github.com/Laal-Community/dataset-dari-persian-differences) له یوې دري کلمې پیلېږي. د نوي فصل لپاره، د هغه دري کلمې په `scripts/build_levels.py` کې `CHAPTERS` ته ور زیاتې کړئ او سکرېپټ بیا وچلوئ. ناسمې کلمې `scripts/data/blocklist.txt` ته ور زیاتې کړئ.

## خپرول

له هر push سره `main` ته، لوبه په GitHub Pages کې خپرېږي. یو ځل په Settings → Pages کې سرچینه **GitHub Actions** وټاکئ.

## د معلوماتو سرچینې

- دري کلمې: [dataset-dari-persian-differences](https://github.com/Laal-Community/dataset-dari-persian-differences) او [dataset-dari-spelling](https://github.com/Laal-Community/dataset-dari-spelling).
- عامې کلمې: [rezakhosro/farsi-common-words](https://github.com/rezakhosro/farsi-common-words) (CC BY 4.0).
- د کلمو د کارونې ترتیب: [hermitdave/FrequencyWords](https://github.com/hermitdave/FrequencyWords) (MIT).
- مانا: [واژه‌یاب](https://vajehyab.com) ته لینک؛ واژه‌یاب ډېری د ایران فارسي پوښي او ښايي ځینې دري کلمې ونه لري.

## جواز

د لوبې کوډ د [LICENSE.md](LICENSE.md) لاندې دی؛ معلومات د خپلې سرچینې جواز لري.
