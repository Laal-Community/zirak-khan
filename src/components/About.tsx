import { CAST, type Who } from "../game/cast";
import { TOTAL, CHAPTERS } from "../game/data";
import { VAJEHKADEH, fa } from "../game/engine";

const LAAL = "https://laalcommunity.vercel.app/";
const DATA = [
  ["ولایات افغانستان", "dataset-afghanistan-provinces", "فصل‌های بازی"],
  ["شهرها و قریه‌ها", "dataset-afghanistan-cities-villages", "نام هر مرحله"],
  ["فارسی افغانستان و ایران", "dataset-dari-persian-differences", "واژه‌های طلایی دری"],
  ["املای دری", "dataset-dari-spelling", "املای درست"],
  ["ضرب‌المثل‌ها و اصطلاحات", "dataset-proverbs-idioms", "گفته‌های زیرک‌خان"],
  ["واژَکده", "vajeyab-data", "معنی واژه‌ها"],
];

export function About({ onBack }: { onBack: () => void }) {
  return (
    <div className="screen about">
      <header className="bar">
        <button className="icon" onClick={onBack} aria-label="برگشت">‹</button>
        <div className="title">دربارهٔ زیرک‌خان</div>
        <div />
      </header>
      <div className="card paper">
        <p>
          زیرک‌خان یک بازی واژه به دری است: حرف‌های چرخ را به هم وصل کن، جدول را پر کن و با زیرک‌خان، پری و امید از
          کابل تا فراه، {fa(CHAPTERS.length)} ولایت و {fa(TOTAL)} مرحله را سفر کن.
        </p>
      </div>
      <ul className="cast-list">
        {(Object.keys(CAST) as Who[]).map((w) => (
          <li key={w}>
            <img src={CAST[w].face} alt="" width={64} height={64} />
            <div><strong>{CAST[w].name}</strong><span>{CAST[w].role}</span></div>
          </li>
        ))}
      </ul>
      <h2>داده‌ها از لعل</h2>
      <ul className="cards">
        {DATA.map(([name, repo, use]) => (
          <li key={repo} className="card">
            <a href={repo === "vajeyab-data" ? VAJEHKADEH : `https://github.com/Laal-Community/${repo}`} target="_blank" rel="noopener noreferrer">{name}</a>
            <span className="meaning">{use}</span>
          </li>
        ))}
      </ul>
      <p className="sub small">
        برای بررسی درستی واژه‌ها از دو فهرست آزاد واژه‌های پرکاربرد فارسی (CC BY 4.0 و MIT) هم استفاده می‌شود؛ هر واژه‌ای که
        در بازی می‌بینید باید به‌مرور به واژَکده برسد.
      </p>
      <a className="laal-badge" href={LAAL} target="_blank" rel="noopener noreferrer">
        ساخته‌شده در <strong>لعل کامیونیتی</strong> 🇦🇫
      </a>
      <p className="sub small">نسخهٔ {fa(__APP_VERSION__)}</p>
    </div>
  );
}
