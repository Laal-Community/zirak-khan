"""Build src/data/levels.json for Zirak Khan.

Inputs
  scripts/data/farsi-common-words.txt  common Persian words (rezakhosro/farsi-common-words, CC BY 4.0)
  scripts/data/frequency-rank.txt      the same words ordered by use (hermitdave/FrequencyWords fa, MIT)
  scripts/data/blocklist.txt           words never shown as answers or bonus words
  Laal datasets (downloaded):          dataset-dari-persian-differences (Dari words and their Iranian equivalents)
                                       dataset-dari-spelling (standard Dari spelling)
Each level is built around one Dari "seed" word (the golden word): its letters make the wheel, and the
answers are the common words those letters can spell. Run: python3 scripts/build_levels.py
"""
import collections, glob, json, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "scripts", "data")
AL = set("ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیآ")
CORE_RANK = 15000
MAX_WORDS = 6
# Iranian words that are also other words (a month, a country, a homograph): no "in Dari we say" note for them.
IRAN_SKIP = {"مهر", "کره", "مه", "گرم", "شکر", "پست", "دی"}

CHAPTERS = [
    {"id": "kabul", "name": "کابل", "seeds": ["دیگ", "صنف", "تار", "کمره", "زردک", "کریم", "جوزا", "مینو", "شادی",
        "کتله", "کامه", "زینه", "بروت", "کرمچ", "سرحد", "اردو", "تشکر", "گرام"]},
    {"id": "herat", "name": "هرات", "seeds": ["مالته", "بدرنگ", "داکتر", "خوراک", "کاریز", "تربوز", "تشناب", "چاینک",
        "پتنوس", "واسکت", "پارسل", "کراچی", "ولایت", "کلدار", "مقبول"]},
]

def norm(w):
    return w.replace("ي", "ی").replace("ك", "ک").replace("ى", "ی").strip()

def ok(w):
    return w and all(c in AL for c in w)

def lines(name):
    return [norm(l) for l in open(os.path.join(DATA, name), encoding="utf-8") if l.strip()]

def dataset(repo, tmp):
    path = os.path.join(tmp, repo)
    if not os.path.isdir(path):
        subprocess.run(["git", "clone", "-q", "--depth", "1", f"https://github.com/Laal-Community/{repo}.git", path], check=True)
    recs = []
    for f in sorted(glob.glob(os.path.join(path, "api", "data", "page-*.json"))):
        recs += json.load(open(f, encoding="utf-8"))
    return recs

def main():
    tmp = os.environ.get("LAAL_DATA_DIR") or tempfile.mkdtemp()
    common = {w for w in lines("farsi-common-words.txt") if ok(w)}
    rank = {w: i for i, w in reversed(list(enumerate(lines("frequency-rank.txt"))))}
    block = set(lines("blocklist.txt"))
    dari = {}
    for r in dataset("dataset-dari-persian-differences", tmp):
        w = norm(r["dari"]["text"])
        if r["kind"] == "lexical" and ok(w):
            dari[w] = {"iran": norm(r["iran"]["text"]), "en": r["meaning"].get("en", ""), "source": r["id"]}
    spell = dataset("dataset-dari-spelling", tmp)
    std = {norm(r["standard"]) for r in spell if ok(norm(r["standard"]))}
    wrong = {norm(o) for r in spell for o in r.get("others", [])}

    core = ({w for w in common if rank.get(w, 10**9) < CORE_RANK} | std | set(dari)) - wrong - block
    dic = ({w for w in common if 2 <= len(w) <= 7} | core) - wrong - block
    C = collections.Counter

    def formable(w, pool):
        return not (C(w) - pool)

    def layout(words):
        grid, placed = {}, []
        def fits(w, r, c, d):
            hits = 0
            for i, ch in enumerate(w):
                rr, cc = (r, c + i) if d == "h" else (r + i, c)
                g = grid.get((rr, cc))
                if g:
                    if g != ch: return -1
                    hits += 1
                else:
                    side = [(rr - 1, cc), (rr + 1, cc)] if d == "h" else [(rr, cc - 1), (rr, cc + 1)]
                    if any(s in grid for s in side): return -1
            before = (r, c - 1) if d == "h" else (r - 1, c)
            after = (r, c + len(w)) if d == "h" else (r + len(w), c)
            if before in grid or after in grid or hits == len(w): return -1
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
                        if cw != ch: continue
                        r, c = (pr - j, pc) if d == "v" else (pr, pc - j)
                        k = fits(w, r, c, d)
                        if k > 0:
                            rs = [x[0] for x in grid] + [r, r + (len(w) - 1 if d == "v" else 0)]
                            cs = [x[1] for x in grid] + [c, c + (len(w) - 1 if d == "h" else 0)]
                            score = k * 10 - (max(rs) - min(rs) + 1) * (max(cs) - min(cs) + 1)
                            if best is None or score > best[0]: best = (score, r, c, d)
            if best: put(w, best[1], best[2], best[3])
        r0 = min(p["row"] for p in placed); c0 = min(p["col"] for p in placed)
        for p in placed: p["row"] -= r0; p["col"] -= c0
        return placed

    def build(seed, minlen):
        pool = C(seed)
        cands = sorted((w for w in core if w != seed and len(w) >= minlen and formable(w, pool)), key=lambda w: rank.get(w, 10**9))
        placed = layout([seed] + cands[: MAX_WORDS * 2])
        if len(placed) > MAX_WORDS:
            keep = [seed] + [p["word"] for p in placed if p["word"] != seed][: MAX_WORDS - 1]
            placed = layout(keep)
        return placed

    levels, n = [], 0
    for ch in CHAPTERS:
        for seed in ch["seeds"]:
            assert seed in dari, seed
            placed = build(seed, 3)
            if len(placed) < 4: placed = build(seed, 2)
            answers = {p["word"] for p in placed}
            pool = C(seed)
            bonus = sorted(w for w in dic if w not in answers and formable(w, pool))
            n += 1
            words = sorted(answers | set(bonus))
            levels.append({
                "id": n, "chapter": ch["id"], "golden": seed, "letters": list(seed),
                "words": placed, "bonus": bonus,
                "dari": {w: dari[w] for w in words if w in dari},
                "iran": {dari[d]["iran"]: d for d in dari if dari[d]["iran"] in words and dari[d]["iran"] != d and dari[d]["iran"] not in IRAN_SKIP},
            })
    out = {"chapters": [{"id": c["id"], "name": c["name"], "levels": len(c["seeds"])} for c in CHAPTERS], "levels": levels}
    json.dump(out, open(os.path.join(ROOT, "src", "data", "levels.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for l in levels:
        print(l["id"], l["golden"], "|", " ".join(p["word"] for p in l["words"]), "| bonus", len(l["bonus"]), "| iran", l["iran"])

if __name__ == "__main__":
    sys.exit(main())
