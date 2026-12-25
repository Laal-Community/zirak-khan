// A landmark for every province, painted in the game's miniature style; each chapter plays over its own.
const img = (id: string) => `${import.meta.env.BASE_URL}art/places/${id}.webp`;

export interface Place {
  img: string;
  name: string;
}

export const PLACES: Record<string, Place> = {
  kab: { img: img("kab"), name: "باغ بابر، کابل" },
  par: { img: img("par"), name: "کوه‌های سالنگ و تاکستان‌های چاریکار" },
  kap: { img: img("kap"), name: "درهٔ نجراب، کاپیسا" },
  pan: { img: img("pan"), name: "درهٔ پنجشیر" },
  log: { img: img("log"), name: "مس عینک، لوگر" },
  war: { img: img("war"), name: "باغ‌های زردآلوی میدان وردک" },
  gha: { img: img("gha"), name: "منارهای غزنی" },
  bam: { img: img("bam"), name: "صخره و تاقچه‌های بامیان" },
  day: { img: img("day"), name: "باغ‌های بادام دایکندی" },
  gho: { img: img("gho"), name: "منار جام، غور" },
  her: { img: img("her"), name: "قلعهٔ اختیارالدین، هرات" },
  bdg: { img: img("bdg"), name: "پسته‌زارهای بادغیس" },
  fyb: { img: img("fyb"), name: "میمنه، فاریاب" },
  jow: { img: img("jow"), name: "طلاتپه، جوزجان" },
  sar: { img: img("sar"), name: "درهٔ سرپل" },
  bal: { img: img("bal"), name: "روضهٔ شریف، مزار شریف" },
  sam: { img: img("sam"), name: "تخت رستم، سمنگان" },
  bgl: { img: img("bgl"), name: "سرخ‌کوتل، بغلان" },
  kdz: { img: img("kdz"), name: "دریای کندز" },
  tak: { img: img("tak"), name: "آی‌خانم، تخار" },
  bds: { img: img("bds"), name: "واخان و کول شیوه، بدخشان" },
  nur: { img: img("nur"), name: "قریه‌های چوبی نورستان" },
  knr: { img: img("knr"), name: "دریای کنر" },
  lag: { img: img("lag"), name: "درهٔ علیشنگ، لغمان" },
  nan: { img: img("nan"), name: "باغ‌های جلال‌آباد، ننگرهار" },
  pka: { img: img("pka"), name: "بالاحصار گردیز، پکتیا" },
  kho: { img: img("kho"), name: "جنگل‌های خوست" },
  pia: { img: img("pia"), name: "آب ایستاده، پکتیکا" },
  zab: { img: img("zab"), name: "قلعهٔ قلات، زابل" },
  kan: { img: img("kan"), name: "چهل‌زینه، کندهار" },
  uru: { img: img("uru"), name: "باغ‌های ترینکوت، ارزگان" },
  hel: { img: img("hel"), name: "تاق قلعهٔ بست، هلمند" },
  nim: { img: img("nim"), name: "ریگزارهای سیستان، نیمروز" },
  fra: { img: img("fra"), name: "قلعهٔ فراه" },
};

/** The famous places the home screen moves between, a new one each time the game opens. */
const HOME: Place[] = [
  PLACES.gho, PLACES.bam, { img: img("bandeamir"), name: "بند امیر، بامیان" }, PLACES.bal, PLACES.her, PLACES.kab,
  { img: img("darulaman"), name: "قصر دارالامان، کابل" }, PLACES.gha, PLACES.tak, PLACES.sam, PLACES.hel, PLACES.bds,
  PLACES.nur, PLACES.pan,
];

const KEY = "zirak-khan:home-place";
function chooseHome(): Place {
  let last = -1;
  try {
    last = Number(localStorage.getItem(KEY) ?? -1);
  } catch { /* private mode */ }
  let i = Math.floor(Math.random() * HOME.length);
  if (i === last) i = (i + 1 + Math.floor(Math.random() * (HOME.length - 1))) % HOME.length;
  try {
    localStorage.setItem(KEY, String(i));
  } catch { /* private mode */ }
  return HOME[i];
}

/** Chosen once each time the game is opened. */
export const HOME_PLACE: Place = chooseHome();

export const placeOf = (chapterId: string): Place => PLACES[chapterId] ?? HOME_PLACE;
