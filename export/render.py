"""Uddhar Resource Hub exporter (Playwright).
  python render.py job   <job.json>            render every requested format
  python render.py check <source-dir>          quick preview PNGs (4:5 and 16:9) into <source>/../check
  python render.py thumb <html> <out> <w> <h>  one screenshot (hub poster)
job.json: {source, out, slug, chrome, formats:[{id,label,kind,w,h}]}
kinds: png | pdf-slides | pdf-a4 | html-site | zip
The source contract: slides.html with <section class="slide" data-name="..."> using --u units; document.html with .page elements (A4).
"""
import sys, json, pathlib, shutil, zipfile, re, glob, os

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass
from playwright.sync_api import sync_playwright


def chrome_path(hint=""):
    if hint and os.path.exists(hint):
        return hint
    base = pathlib.Path.home() / "AppData/Local/ms-playwright"
    c = sorted(base.glob("chromium-*/chrome-win64/chrome.exe"))
    return str(c[-1]) if c else None


def launch(p, hint=""):
    exe = chrome_path(hint)
    return p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()


def sizecss(w, h):
    # --u = 1 design unit; 1080px wide canvas = 1 unit per px.  Taller/shorter canvases keep the same scale by width.
    return (f":root,html:root{{--w:{w}px !important;--h:{h}px !important;--u:calc({w}px / 1080) !important}}"
            f".slide{{width:{w}px !important;height:{h}px !important;min-height:0 !important;max-height:none !important;overflow:hidden !important;position:relative}}"
            f"html,body{{margin:0}}")


def load(pg, f, w, h):
    pg.set_viewport_size({"width": max(w, 400), "height": max(h, 400)})
    pg.goto(pathlib.Path(f).resolve().as_uri())
    pg.evaluate("document.fonts.ready")
    pg.wait_for_timeout(400)


def safe(s):
    return re.sub(r"[^a-zA-Z0-9ঀ-৿_-]+", "-", s or "").strip("-")[:40] or "slide"


def slide_names(pg):
    return pg.evaluate("Array.from(document.querySelectorAll('.slide')).map((e,i)=>e.getAttribute('data-name')||('slide-'+(i+1)))")


def render_png(b, src, out, fm, manifest):
    f = src / "slides.html"
    if not f.exists():
        print(f"SKIP {fm['id']}: slides.html missing"); return
    w, h = fm["w"], fm["h"]
    d = out / fm["id"]
    if d.exists():
        shutil.rmtree(d)
    d.mkdir(parents=True)
    pg = b.new_page(viewport={"width": w, "height": h})
    load(pg, f, w, h)
    pg.add_style_tag(content=sizecss(w, h))
    pg.wait_for_timeout(300)
    names = slide_names(pg)
    els = pg.query_selector_all(".slide")
    files = []
    for i, el in enumerate(els, 1):
        name = f"{i:02d}-{safe(re.sub(r'^\d+[-_ ]*', '', names[i - 1]))}.png"
        el.scroll_into_view_if_needed()
        el.screenshot(path=str(d / name))
        files.append(f"{fm['id']}/{name}")
        print(f"{fm['label']}: {i}/{len(els)}")
    manifest.append({"format": fm["id"], "label": fm["label"], "kind": "png", "w": w, "h": h, "files": files})
    pg.close()


def render_pdf_slides(b, src, out, fm, manifest):
    f = src / "slides.html"
    if not f.exists():
        print(f"SKIP {fm['id']}: slides.html missing"); return
    w, h = fm["w"], fm["h"]
    d = out / fm["id"]; d.mkdir(parents=True, exist_ok=True)
    pg = b.new_page(viewport={"width": w, "height": h})
    load(pg, f, w, h)
    pg.add_style_tag(content=sizecss(w, h) + f"@page{{size:{w}px {h}px;margin:0}}.slide{{break-after:page;page-break-after:always}}body{{background:none!important}}")
    pg.wait_for_timeout(300)
    name = f"{out.name}-slides-{fm['id']}.pdf"
    pg.pdf(path=str(d / name), width=f"{w}px", height=f"{h}px", print_background=True, prefer_css_page_size=True)
    manifest.append({"format": fm["id"], "label": fm["label"], "kind": "pdf", "w": w, "h": h, "files": [f"{fm['id']}/{name}"]})
    print(f"{fm['label']}: done")
    pg.close()


def render_pdf_a4(b, src, out, fm, manifest):
    f = src / "document.html"
    if not f.exists():
        print(f"SKIP {fm['id']}: document.html missing (this format needs a document source)"); return
    d = out / fm["id"]; d.mkdir(parents=True, exist_ok=True)
    pg = b.new_page()
    pg.goto(f.resolve().as_uri())
    pg.evaluate("document.fonts.ready")
    pg.wait_for_timeout(500)
    name = f"{out.name}-A4.pdf"
    pg.pdf(path=str(d / name), prefer_css_page_size=True, print_background=True)
    manifest.append({"format": fm["id"], "label": fm["label"], "kind": "pdf", "files": [f"{fm['id']}/{name}"]})
    print(f"{fm['label']}: done")
    pg.close()


GALLERY = """<!doctype html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>%(t)s</title>
<style>body{margin:0;background:#101B49;display:flex;flex-direction:column;align-items:center;gap:28px;padding:28px 12px}.wrap{width:min(100%%,720px);aspect-ratio:1080/1350;position:relative;overflow:hidden;border-radius:14px;box-shadow:0 20px 50px rgba(0,0,0,.45)}.wrap .slide{position:absolute;left:0;top:0;transform-origin:0 0}</style></head><body>
%(body)s
<script>function fit(){document.querySelectorAll('.wrap').forEach(w=>{const s=w.querySelector('.slide');const k=w.clientWidth/s.offsetWidth;s.style.transform='scale('+k+')';w.style.height=(s.offsetHeight*k)+'px';w.style.aspectRatio='auto'})}addEventListener('load',fit);addEventListener('resize',fit)</script></body></html>"""


def render_html_site(b, src, out, fm, manifest):
    d = out / fm["id"]
    if d.exists():
        shutil.rmtree(d)
    shutil.copytree(src, d)
    if not (d / "index.html").exists():
        if (d / "slides.html").exists():
            html = (d / "slides.html").read_text(encoding="utf-8")
            m = re.search(r"<body[^>]*>(.*)</body>", html, re.S)
            head = re.search(r"<head[^>]*>(.*)</head>", html, re.S)
            slides = re.findall(r"<section\b[^>]*class=\"[^\"]*\bslide\b.*?</section>", m.group(1) if m else html, re.S)
            body = "\n".join(f'<div class="wrap">{s}</div>' for s in slides) if slides else (m.group(1) if m else html)
            page = GALLERY % {"t": out.name, "body": body}
            if head:
                page = page.replace("</head>", head.group(1) + "</head>", 1)
            (d / "index.html").write_text(page, encoding="utf-8")
        elif (d / "document.html").exists():
            shutil.copy(d / "document.html", d / "index.html")
    files = [str(p.relative_to(out)).replace("\\", "/") for p in sorted(d.rglob("*")) if p.is_file() and "assets" not in p.relative_to(d).parts[:1]]
    manifest.append({"format": fm["id"], "label": fm["label"], "kind": "html", "files": files})
    print(f"{fm['label']}: done ({len(files)} files)")


def make_zip(out, fm, manifest):
    name = f"{out.name}-all-formats.zip"
    z = out / name
    if z.exists():
        z.unlink()
    with zipfile.ZipFile(z, "w", zipfile.ZIP_DEFLATED) as zf:
        for p in sorted(out.rglob("*")):
            if p.is_file() and p != z and p.name != "manifest.json":
                zf.write(p, p.relative_to(out))
    manifest.append({"format": fm["id"], "label": fm["label"], "kind": "zip", "files": [name]})
    print(f"{fm['label']}: done")


def job(path):
    j = json.load(open(path, encoding="utf-8"))
    src, out = pathlib.Path(j["source"]), pathlib.Path(j["out"])
    out.mkdir(parents=True, exist_ok=True)
    manifest = []
    with sync_playwright() as p:
        b = launch(p, j.get("chrome", ""))
        zips = []
        for fm in j["formats"]:
            try:
                k = fm["kind"]
                if k == "png": render_png(b, src, out, fm, manifest)
                elif k == "pdf-slides": render_pdf_slides(b, src, out, fm, manifest)
                elif k == "pdf-a4": render_pdf_a4(b, src, out, fm, manifest)
                elif k == "html-site": render_html_site(b, src, out, fm, manifest)
                elif k == "zip": zips.append(fm)
            except Exception as e:
                print(f"ERROR {fm['id']}: {e}")
        b.close()
    for fm in zips:
        make_zip(out, fm, manifest)
    json.dump({"outputs": manifest, "slug": j.get("slug")}, open(out / "manifest.json", "w", encoding="utf-8"), indent=2, ensure_ascii=False)
    if not manifest:
        sys.exit(2)
    print("DONE")


def check(srcdir):
    src = pathlib.Path(srcdir).resolve()
    out = src.parent / "check"
    out.mkdir(exist_ok=True)
    with sync_playwright() as p:
        b = launch(p)
        for tag, (w, h) in {"4x5": (1080, 1350), "16x9": (1280, 720), "9x16": (1080, 1920)}.items():
            f = src / "slides.html"
            if not f.exists():
                break
            pg = b.new_page(viewport={"width": w, "height": h})
            load(pg, f, w, h)
            pg.add_style_tag(content=sizecss(w, h))
            els = pg.query_selector_all(".slide")
            for i, el in enumerate(els[:3], 1):
                el.screenshot(path=str(out / f"{tag}-{i:02d}.png"))
            pg.close()
        d = src / "document.html"
        if d.exists():
            pg = b.new_page(viewport={"width": 794, "height": 1123})
            pg.goto(d.resolve().as_uri()); pg.wait_for_timeout(400)
            pg.screenshot(path=str(out / "document.png"), full_page=True)
        b.close()
    print("check written to", out)


def thumb(html, out, w, h):
    with sync_playwright() as p:
        b = launch(p)
        pg = b.new_page(viewport={"width": int(w), "height": int(h)})
        pg.goto(pathlib.Path(html).resolve().as_uri())
        pg.wait_for_timeout(800)
        pg.screenshot(path=out, type="jpeg", quality=80)
        b.close()


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[0] == "job": job(a[1])
    elif a[0] == "check": check(a[1])
    elif a[0] == "thumb": thumb(*a[1:5])
