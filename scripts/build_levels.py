"""Build Zirak Khan's levels: src/data/index.json and one file per chapter in src/data/chapters/.

Inputs
  scripts/data/farsi-common-words.txt  common Persian words, used only to check that a word is real
                                       (rezakhosro/farsi-common-words, CC BY 4.0)
  scripts/data/frequency-rank.txt      the same words ordered by use (hermitdave/FrequencyWords fa, MIT)
  scripts/data/blocklist.txt           words never shown as answers or bonus words
  scripts/data/two-letter.txt          the everyday two-letter words allowed (all others are left out)
  Laal datasets (cloned at build time, everything the player reads comes from these):
    dataset-afghanistan-provinces        the 34 chapters, their capitals and regions
    dataset-afghanistan-cities-villages  a real village or city of the province names each level
    dataset-dari-persian-differences     Dari words (golden words) and their Iranian equivalents
    dataset-dari-spelling                standard Dari spelling
    dataset-proverbs-idioms              the old man's sayings
    vajeyab-data                         meanings from Vajehkadeh

Every wheel is the letters of one seed word; the answers are the common words those letters spell, laid out
as a crossword. Thousands of seeds give thousands of levels, sorted from easy (3 letters) to hard (7 letters)
and spread over the provinces. The output is deterministic: the same inputs give the same levels.

Run: python3 scripts/build_levels.py   (LAAL_DATA_DIR=dir reuses cloned datasets)
"""
import collections, glob, json, os, random, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "scripts", "data")
OUT = os.path.join(ROOT, "src", "data")
AL = set("ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیآ")
BIT = {ch: 1 << i for i, ch in enumerate(sorted(AL))}
CORE_RANK = 12000
MAX_WORDS = 7
MAX_BONUS = 40
FIRST_CHAPTER = 40       # levels in the first chapter; later chapters grow
SAYING_EVERY = 20        # Baba Zirak shares a saying every N levels
IRAN_SKIP = {"مهر", "کره", "مه", "گرم", "شکر", "پست", "دی"}
# Kabul opens the game, then a road trip around the country.
ORDER = ["کابل", "پروان", "کاپیسا", "پنجشیر", "لوگر", "میدان وردک", "غزنی", "بامیان", "دایکندی", "غور", "هرات",
         "بادغیس", "فاریاب", "جوزجان", "سرپل", "بلخ", "سمنگان", "بغلان", "کندز", "تخار", "بدخشان", "نورستان", "کنر",
         "لغمان", "ننگرهار", "پکتیا", "خوست", "پکتیکا", "زابل", "کندهار", "ارزگان", "هلمند", "نیمروز", "فراه"]
ALIAS = {"کندوز": "کندز", "اروزگان": "ارزگان", "قندهار": "کندهار", "وردک": "میدان وردک", "سر پل": "سرپل"}


def norm(w):
    return w.replace("ي", "ی").replace("ك", "ک").replace("ى", "ی").replace("ۀ", "ه").strip()


def ok(w):
    return bool(w) and all(c in AL for c in w)


def mask(w):
    m = 0
    for c in w:
        m |= BIT[c]
    return m


def lines(name):
    return [norm(l) for l in open(os.path.join(DATA, name), encoding="utf-8") if l.strip()]


def clone(repo, tmp):
    path = os.path.join(tmp, repo)
    if not os.path.isdir(path):
        subprocess.run(["git", "clone", "-q", "--depth", "1", f"https://github.com/Laal-Community/{repo}.git", path], check=True)
    return path


def dataset(repo, tmp):
    recs = []
    for f in sorted(glob.glob(os.path.join(clone(repo, tmp), "api", "data", "page-*.json"))):
        recs += json.load(open(f, encoding="utf-8"))
    return recs


def layout(words):
    """A compact crossword: longest word first, every other word crossing one already placed."""
    grid, placed = {}, []

    def fits(w, r, c, d):
        hits = 0
        for i, ch in enumerate(w):
            rr, cc = (r, c + i) if d == "h" else (r + i, c)
            g = grid.get((rr, cc))
            if g:
                if g != ch:
                    return -1
                hits += 1
            else:
                side = [(rr - 1, cc), (rr + 1, cc)] if d == "h" else [(rr, cc - 1), (rr, cc + 1)]
                if any(s in grid for s in side):
                    return -1
        before = (r, c - 1) if d == "h" else (r - 1, c)
        after = (r, c + len(w)) if d == "h" else (r + len(w), c)
        if before in grid or after in grid or hits == len(w):
            return -1
        return hits

    def put(w, r, c, d):
        for i, ch in enumerate(w):
            grid[(r, c + i) if d == "h" else (r + i, c)] = ch
        placed.append({"word": w, "row": r, "col": c, "dir": d})

    words = sorted(words, key=len, reverse=True)
    put(words[0], 0, 0, "h")
    for w in words[1:]:
        best = None
        for p in placed:
            d = "v" if p["dir"] == "h" else "h"
            for i, ch in enumerate(p["word"]):
                pr, pc = (p["row"], p["col"] + i) if p["dir"] == "h" else (p["row"] + i, p["col"])
                for j, cw in enumerate(w):
                    if cw != ch:
                        continue
                    r, c = (pr - j, pc) if d == "v" else (pr, pc - j)
                    k = fits(w, r, c, d)
                    if k > 0:
                        rs = [x[0] for x in grid] + [r, r + (len(w) - 1 if d == "v" else 0)]
                        cs = [x[1] for x in grid] + [c, c + (len(w) - 1 if d == "h" else 0)]
                        h, wd = max(rs) - min(rs) + 1, max(cs) - min(cs) + 1
                        if h > 9 or wd > 9:
                            continue
                        score = k * 10 - h * wd
                        if best is None or score > best[0]:
                            best = (score, r, c, d)
        if best:
            put(w, best[1], best[2], best[3])
    r0 = min(p["row"] for p in placed)
    c0 = min(p["col"] for p in placed)
    for p in placed:
        p["row"] -= r0
        p["col"] -= c0
    return placed


def main():
    tmp = os.environ.get("LAAL_DATA_DIR") or tempfile.mkdtemp()
    rnd = random.Random(1404)
    common = {w for w in lines("farsi-common-words.txt") if ok(w)}
    rank = {w: i for i, w in reversed(list(enumerate(lines("frequency-rank.txt"))))}
    block = set(lines("blocklist.txt"))
    two = set(lines("two-letter.txt"))  # the only two-letter words used: everyday ones, chosen by hand

    dari = {}
    for r in dataset("dataset-dari-persian-differences", tmp):
        w = norm(r["dari"]["text"])
        if r["kind"] == "lexical" and ok(w):
            dari[w] = {"iran": norm(r["iran"]["text"]), "en": r["meaning"].get("en", ""), "source": r["id"]}
    spell = dataset("dataset-dari-spelling", tmp)
    std = {norm(r["standard"]) for r in spell if ok(norm(r["standard"]))}
    wrong = {norm(o) for r in spell for o in r.get("others", [])}

    # Meanings from Vajehkadeh: a Dari definition when there is one, else the English gloss.
    mean = {}
    for f in glob.glob(os.path.join(clone("vajeyab-data", tmp), "entries", "**", "*.json"), recursive=True):
        e = json.load(open(f, encoding="utf-8"))
        w = norm(e.get("headword", ""))
        if not ok(w):
            continue
        for s in e.get("senses", []):
            if s.get("definition"):
                mean[w] = {"fa": s["definition"]}
                break
            en = (s.get("translations", {}).get("en") or [None])[0]
            if en and w not in mean and "form of" not in en:
                mean[w] = {"en": en}

    core = ({w for w in common if rank.get(w, 10**9) < CORE_RANK and len(w) >= 3} | std | set(dari) | two) - wrong - block
    core = {w for w in core if len(w) >= 3 or w in two}
    dic = ({w for w in common if 3 <= len(w) <= 7} | core) - wrong - block
    C = collections.Counter
    core_l = [(w, mask(w), C(w)) for w in core]
    dic_l = [(w, mask(w), C(w)) for w in dic]

    def spells(seed, pool_list, minlen):
        m, pool = mask(seed), C(seed)
        return [w for w, wm, wc in pool_list if len(w) >= minlen and not (wm & ~m) and not (wc - pool)]

    def build(seed):
        minlen = 2 if len(seed) <= 3 else 3
        cands = sorted((w for w in spells(seed, core_l, minlen) if w != seed), key=lambda w: (rank.get(w, 10**9), w))
        placed = layout([seed] + cands[: MAX_WORDS * 2])
        if len(placed) > MAX_WORDS:
            keep = [seed] + [p["word"] for p in placed if p["word"] != seed][: MAX_WORDS - 1]
            placed = layout(keep)
        return placed

    # Seeds: every Dari golden word, then common words, 3 to 7 letters; one level per set of letters.
    seeds = sorted({w for w in dari if 3 <= len(w) <= 7}) + sorted(
        (w for w in core if 3 <= len(w) <= 7 and w not in dari), key=lambda w: (rank.get(w, 10**9), w))
    seen, built = set(), []
    for seed in seeds:
        sig = "".join(sorted(seed))
        if sig in seen:
            continue
        placed = build(seed)
        need = 3 if len(seed) <= 4 else 4
        if len(placed) < need:
            continue
        seen.add(sig)
        built.append((seed, placed))
    print("levels built:", len(built), file=sys.stderr)

    # Easy to hard: wheel size first, then how many answers; golden words spread evenly through each size.
    def diff(item):
        seed, placed = item
        return (len(seed), len(placed), rank.get(seed, 10**6))
    by_size = collections.defaultdict(list)
    for it in built:
        by_size[len(it[0])].append(it)
    ordered = []
    for size in sorted(by_size):
        group = sorted(by_size[size], key=diff)
        gold = [g for g in group if g[0] in dari]
        rest = [g for g in group if g[0] not in dari]
        step = max(1, len(rest) // (len(gold) + 1)) if gold else 0
        merged, gi = [], 0
        for i, it in enumerate(rest):
            merged.append(it)
            if gold and gi < len(gold) and (i + 1) % step == 0:
                merged.append(gold[gi]); gi += 1
        merged += gold[gi:]
        ordered += merged
    # A gentle ramp: mostly short wheels early, longer later, but sizes overlap so it never jumps.
    ordered.sort(key=lambda it: (len(it[0]) + rnd.random() * 1.6, len(it[1])))

    # Chapters: the 34 provinces; the first is short, later ones longer, together they hold every level.
    provs = {norm(p["name"]["fa"]): p for p in dataset("dataset-afghanistan-provinces", tmp)}
    provs = {ALIAS.get(k, k): v for k, v in provs.items()}
    missing = [o for o in ORDER if o not in provs]
    assert not missing, missing
    total = len(ordered)
    n = len(ORDER)
    # sizes grow linearly from FIRST_CHAPTER
    growth = max(0, 2 * (total - FIRST_CHAPTER * n) / (n * (n - 1)))
    sizes = [int(FIRST_CHAPTER + growth * i) for i in range(n)]
    sizes[-1] += total - sum(sizes)

    places = collections.defaultdict(list)
    for r in dataset("dataset-afghanistan-cities-villages", tmp):
        prov = ALIAS.get(norm(r["province"]), norm(r["province"]))
        name = norm(r.get("dari") or r.get("local") or "")
        if name and len(name) <= 18 and all(c in AL or c in " ‌" for c in name):
            places[prov].append((r["kind"] != "city", -(r.get("population") or 0), name))
    for k in places:
        uniq, s = [], set()
        for it in sorted(places[k]):
            if it[2] not in s:
                s.add(it[2]); uniq.append(it[2])
        places[k] = uniq

    sayings = [p for p in dataset("dataset-proverbs-idioms", tmp) if p["lang"] == "fa"]
    sayings.sort(key=lambda p: (p["kind"] != "proverb", len(p["text"]), p["id"]))
    sayings = [{"text": p["text"], "meaning": p["meaning"].get("fa", ""), "id": p["id"]} for p in sayings if p["meaning"].get("fa")]
    say_i = 0

    def next_saying():
        nonlocal say_i
        s = sayings[say_i % len(sayings)]
        say_i += 1
        return s

    shutil.rmtree(os.path.join(OUT, "chapters"), ignore_errors=True)
    os.makedirs(os.path.join(OUT, "chapters"))
    index, lid, pos = [], 0, 0
    for ci, (prov, size) in enumerate(zip(ORDER, sizes)):
        p = provs[prov]
        cid = p["iso_3166_2"].split("-")[1].lower()
        pl = places.get(prov, [])
        levels = []
        for k in range(size):
            seed, placed = ordered[pos]; pos += 1
            lid += 1
            answers = {x["word"] for x in placed}
            pool = C(seed)
            bonus = sorted((w for w in spells(seed, dic_l, 2) if w not in answers), key=lambda w: (rank.get(w, 10**9), w))[:MAX_BONUS]
            words = answers | set(bonus)
            letters = list(seed)
            for _ in range(8):  # never show the seed spelled out on the wheel
                rnd.shuffle(letters)
                if "".join(letters) != seed and "".join(reversed(letters)) != seed:
                    break
            lv = {
                "id": lid,
                "place": pl[k % len(pl)] if pl else prov,
                "letters": letters,
                "words": placed,
                "bonus": bonus,
            }
            if seed in dari:
                lv["golden"] = seed
            d = {w: dari[w] for w in sorted(words) if w in dari}
            if d:
                lv["dari"] = d
            ir = {dari[x]["iran"]: x for x in dari if dari[x]["iran"] in words and dari[x]["iran"] != x and dari[x]["iran"] not in IRAN_SKIP}
            if ir:
                lv["iran"] = ir
            m = {w: mean[w] for w in sorted(answers) if w in mean}
            if m:
                lv["mean"] = m
            if lid % SAYING_EVERY == 0:
                lv["saying"] = next_saying()
            levels.append(lv)
        json.dump({"id": cid, "levels": levels}, open(os.path.join(OUT, "chapters", f"{cid}.json"), "w", encoding="utf-8"),
                  ensure_ascii=False, separators=(",", ":"))
        index.append({
            "id": cid, "name": prov, "capital": norm(p["capital"]["fa"]), "region": p["region"]["fa"],
            "first": levels[0]["id"], "count": len(levels), "saying": next_saying(),
        })
    json.dump({"total": lid, "chapters": index}, open(os.path.join(OUT, "index.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    old = os.path.join(OUT, "levels.json")
    if os.path.exists(old):
        os.remove(old)
    print(f"{lid} levels in {len(index)} chapters; sizes {sizes[0]}..{sizes[-1]}; golden {sum(1 for s,_ in ordered if s in dari)}",
          file=sys.stderr)


if __name__ == "__main__":
    sys.exit(main())
