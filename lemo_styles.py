"""Generate the Lemo-Opuscar film styles for an Uddhar app, at install time (the style prompts are
CC BY-NC 4.0, so they are fetched per machine instead of being committed to git).
Usage: python lemo_styles.py --kind vm|rh|cs [--root <app root>]   (re-run to refresh after an update)
Lemo library: $LEMO_DIR or ~/lemo-opuscar (cloned from github.com/lemomo-ai/lemo-opuscar if missing)."""
import argparse, colorsys, json, os, shutil, subprocess, sys
from pathlib import Path
try:
    from PIL import Image
except ImportError:
    subprocess.check_call([sys.executable, "-m", "pip", "install", "--user", "-q", "pillow"]); from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument("--kind", required=True, choices=["vm", "rh", "cs"]); ap.add_argument("--root", default=str(Path(__file__).resolve().parent))
a = ap.parse_args(); ROOT = Path(a.root)
LEMO = Path(os.environ.get("LEMO_DIR") or Path.home()/"lemo-opuscar")
if not (LEMO/"styles").exists():
    subprocess.check_call(["git", "clone", "--depth", "1", "https://github.com/lemomo-ai/lemo-opuscar.git", str(LEMO)])
else:
    subprocess.call(["git", "-C", str(LEMO), "pull", "--ff-only", "-q"])
S = LEMO/"styles"; GROUP = "Lemo Film Styles"
seed = ROOT/"seed"; out_json = seed/("styles/lemo-catalog.json" if a.kind == "cs" else "lemo-styles.json")

def hexc(c): return "#%02X%02X%02X" % tuple(c)
def palette(img):
    q = img.convert("RGB").resize((96, 54)).quantize(6).convert("RGB"); cols = sorted(q.getcolors(), reverse=True)
    bg = cols[0][1]; rest = [c for _, c in cols[1:]] or [bg]
    sat = lambda c: (lambda h, s, v: s*v)(*colorsys.rgb_to_hsv(*[x/255 for x in c]))
    o = sorted(rest, key=sat, reverse=True); txt = (255, 255, 255) if (.299*bg[0]+.587*bg[1]+.114*bg[2]) < 140 else (20, 20, 30)
    return bg, o[0], (o[1] if len(o) > 1 else o[0]), txt

items = []
for d in sorted(S.iterdir()):
    if d.name.startswith("_") or not (d/"style.json").exists() or not (d/"STYLE.md").exists(): continue
    m = json.load(open(d/"style.json", encoding="utf8")); slug = m["slug"]; sid = "lemo-"+slug
    im = Image.open(d/"poster.jpg"); th = im.convert("RGB"); th.thumbnail((480, 480))
    name = f'{m["en"]} (Lemo Film Style)'; desc = f'{m["line"]} Category: {m["category_en"]}. Suits: {", ".join(m.get("uses", []))}. ~{round(m.get("dur", 0))}s film.'
    if a.kind == "vm":
        (ROOT/"public/lemo-styles").mkdir(parents=True, exist_ok=True); th.save(ROOT/"public/lemo-styles"/f"{slug}.jpg", quality=80)
    if a.kind == "cs":
        (seed/"styles/thumbs").mkdir(parents=True, exist_ok=True); (seed/"styles/specs").mkdir(parents=True, exist_ok=True)
        th.save(seed/"styles/thumbs"/f"{sid}.jpg", quality=80); shutil.copyfile(d/"STYLE.md", seed/"styles/specs"/f"{sid}.md")
        bg, acc, acc2, txt = palette(im)
        items.append({"id": sid, "name": name, "group": GROUP, "mode": "dark" if txt[0] > 200 else "light", "bg": hexc(bg),
            "surface": hexc(tuple(min(255, int(c*1.15)+8) for c in bg)), "text": hexc(txt), "muted": hexc(tuple((x+y)//2 for x, y in zip(txt, bg))),
            "accent": hexc(acc), "accent2": hexc(acc2), "accent3": hexc(txt), "onAccent": "#FFFFFF" if sum(acc) < 380 else "#101B49",
            "border": hexc(acc), "bw": 3, "radius": 12, "shadow": None, "head": "Hind Siliguri", "headWeight": 700, "headTransform": "none", "headLs": 0,
            "body": "Hind Siliguri", "bodyWeight": 500, "glow": None, "real": False,
            "vibe": f'Colours sampled from the {m["en"]} film poster. {m["line"]} Full spec: specs/{sid}.md.'}); continue
    spec = str(d/"STYLE.md")
    rules = f'{m["line"]} FIRST read the full style prompt {spec} and follow it. It is a film-in-code style (no video model): keep the Uddhar brand (logo top-left, Hind Siliguri for Bangla) and render 9:16 on the NVIDIA GPU.'
    e = {"id": sid, "name": name, "needsMode": False, "group": GROUP, "rules": rules, "desc": desc}
    if a.kind == "vm": e.update({"skill": "lemo-opuscar", "spec": spec, "thumb": f"/lemo-styles/{slug}.jpg"})
    items.append(e)
out_json.parent.mkdir(parents=True, exist_ok=True)
json.dump(items if a.kind == "cs" else {"styles": items}, open(out_json, "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(f"Lemo film styles: {len(items)} -> {out_json}")
