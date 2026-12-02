// Uddhar Resource Hub v1 — local app server (zero dependencies, Node 18+, binds 127.0.0.1 only).
// Two jobs: (1) HUB = one gallery of everything produced, with local + Google Drive locations one click away;
//           (2) BUILDER = dump content in any format, pick style/brand/formats, Claude Code CLI writes the source, the exporter renders every format at once.
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const VERSION = "1.0.0";
const rd = (p, d = "") => { try { return fs.readFileSync(p, "utf8").replace(/^﻿/, ""); } catch { return d; } };
const rj = (p, d) => { try { return JSON.parse(rd(p)); } catch { return d; } };
const wj = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); const t = p + ".tmp"; fs.writeFileSync(t, JSON.stringify(o, null, 2)); fs.renameSync(t, p); };
const uid = (n = 5) => crypto.randomBytes(n).toString("hex");
const slug = (s) => String(s || "resource").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "resource";
const exists = (p) => { try { return !!p && fs.existsSync(p); } catch { return false; } };
const norm = (p) => String(p || "").replace(/\//g, "\\").replace(/\\+$/, "");
const isImg = (f) => /\.(png|jpe?g|webp|gif)$/i.test(f);

// ---------- settings + data ----------
const BOOT = path.join(process.env.APPDATA || os.homedir(), "UddharResourceHub", "boot.json");
const DEFAULTS = {
  port: 4195, dataDir: "",
  localRoot: "C:\\Educational\\Phitron\\Uddhar\\Resource-Builds",     // new builds are written here: <localRoot>\<slug>\
  driveDir: "H:\\My Drive\\Projects_Shahriar", driveSub: "Resources", // and mirrored to <driveDir>\<driveSub>\<slug>\
  driveRootUrl: "https://drive.google.com/drive/folders/1L-l5LPTlUDMhgCyZJQJiH0R2E1si_gXj",
  autoDrive: true, claudePath: "", model: "", effort: "", permission: "acceptEdits", maxMinutes: 45, language: "bn",
  scanRoots: ["C:\\Educational\\Phitron\\Uddhar"],
};
const boot = rj(BOOT, {});
const DATA = boot.dataDir || process.env.URH_DATA || path.join(os.homedir(), "Documents", "Uddhar Resource Hub");
const D = (...p) => path.join(DATA, ...p);
for (const d of ["builds", "thumbs", "library", "locks"]) fs.mkdirSync(D(d), { recursive: true });
let settings = { ...DEFAULTS, ...rj(D("settings.json"), {}) };
settings.dataDir = DATA;
const saveSettings = () => wj(D("settings.json"), settings);
saveSettings();
const PORT = +process.env.URH_PORT || settings.port;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const TOKEN = uid(16);

// ---------- hub items ----------
const hubFile = () => D("hub.json");
let hub = rj(hubFile(), null);
const saveHub = () => wj(hubFile(), hub);

const TYPES = { reel: "Reel / Video", carousel: "Carousel", guide: "Guide / Document", html: "HTML page / site", image: "Image / Graphic", doc: "Doc / Data", other: "Other" };
function seedHub() {
  const U = "C:\\Educational\\Phitron\\Uddhar", DR = settings.driveDir, VP = path.join(DR, "Video Projects");
  const s = [
    { title: "DSA Roadmap — Facebook Carousel (2 parts)", type: "carousel", tags: ["DSA", "Facebook", "Light"], desc: "18 slides (4:5), 2 parts, plus the A4 guide PDF. Source HTML in the folder.", local: `${U}\\DSA-Roadmap-Carousel`, drive: "" },
    { title: "DS & Algorithms Resource (PDF + HTML)", type: "guide", tags: ["DSA", "Resource"], desc: "Chapter-wise notes, covers (light/dark), full PDF.", local: `${U}\\Resources\\DS-Algorithms`, drive: `${DR}\\DS-Algorithms-Resource` },
    { title: "EP01 — Mathematical Induction", type: "reel", tags: ["Discrete Math", "Whiteboard"], desc: "Whiteboard reel.", local: `${U}\\Deliverables\\EP01-mathematical-induction`, drive: `${VP}\\EP01-mathematical-induction` },
    { title: "EP01 — Mathematical Induction (Story, Dark)", type: "reel", tags: ["Discrete Math", "Animation Story", "Dark"], desc: "Animation Story style, dark mode.", local: `${U}\\Deliverables\\EP01-mathematical-induction-story-dark`, drive: `${VP}\\EP01-mathematical-induction-story-dark` },
    { title: "EP02 — Assignment Deadline", type: "reel", tags: ["Animation Story", "Dark"], desc: "Animation Story reel.", local: `${U}\\Deliverables\\EP02-Assignment-deadline`, drive: `${VP}\\EP02-Assignment-deadline` },
    { title: "EP02 — Assignment Deadline (Light)", type: "reel", tags: ["Animation Story", "Light"], desc: "Light-mode rebuild.", local: `${U}\\Deliverables\\EP02-Assignment-deadline-light`, drive: `${VP}\\EP02-Assignment-deadline-light` },
    { title: "DSA Guide reel — v1", type: "reel", tags: ["DSA"], desc: "", local: `${U}\\Deliverables\\dsa-guide-v1`, drive: "" },
    { title: "DSA Guide reel — v2", type: "reel", tags: ["DSA"], desc: "", local: `${U}\\Deliverables\\dsa-guide-v2`, drive: `${VP}\\CVM-dsa-guide` },
    { title: "Claude Video Maker — Guide", type: "html", tags: ["App", "Guide"], desc: "How to use the Claude Video Maker app.", local: `${U}\\Claude Video Maker Guide.html`, drive: "" },
    { title: "DS-01 Introduction to Data Structures", type: "html", tags: ["DSA", "HTML"], desc: "", local: `${U}\\DS-01_Introduction-to-Data-Structures.html`, drive: "" },
    { title: "DSA 10 Episodes", type: "doc", tags: ["DSA", "Series"], desc: "", local: `${U}\\DSA 10 Episodes`, drive: "" },
    { title: "DSA Course page — developer handoff", type: "doc", tags: ["DSA", "Course page"], desc: "Handoff doc, structure JSON, items CSV.", local: `${U}\\Uddhar DSA Course`, drive: "" },
    { title: "Banner + OG images", type: "image", tags: ["Brand", "Image"], desc: "Banner.jpg, OG image v1/v2.", local: `${U}\\OG image.png`, drive: "" },
  ];
  const t = new Date().toISOString();
  const DL = {"EP01-mathematical-induction": "1goSgN7825jmZvzgr8z_Om24DK7Im4izy", "EP01-mathematical-induction-story-dark": "19I2p6FOKIpseXa5tNeWDCSr0tFpbSpEX", "EP02-Assignment-deadline": "1s1DWPL1HRM08Pdo2IbTPP_7o9B3TRMzJ", "EP02-Assignment-deadline-light": "10ztuHXxAAFTyKUiqk65wtx3qr1OfcT-M", "CVM-dsa-guide": "1UrjZ1B7Ktiof_DLbUZYGWJap0qI_TZwE", "DS-Algorithms-Resource": "19VxxhbyD65NdMJ-hx9vF2NGVgBEtm3wc"};
  return { schema: 1, items: s.filter((x) => exists(x.local) || exists(x.drive)).map((x) => ({ id: slug(x.title).slice(0, 24) + "-" + uid(2), ...x, url: DL[path.basename(x.drive || "")] ? "https://drive.google.com/drive/folders/" + DL[path.basename(x.drive)] : "", links: [], poster: "", source: "registered", createdAt: t, updatedAt: t })) };
}
if (!hub) { hub = seedHub(); saveHub(); }

// ---------- thumbnails ----------
const PY = () => { const r = spawnSync("where.exe", ["python"], { encoding: "utf8" }); return r.status === 0 ? r.stdout.split(/\r?\n/).filter(Boolean)[0] : "python"; };
const FFMPEG = () => { const r = spawnSync("where.exe", ["ffmpeg"], { encoding: "utf8" }); return r.status === 0 ? r.stdout.split(/\r?\n/).filter(Boolean)[0] : ""; };
function walk(root, depth = 3, cap = 600) {
  const out = [];
  const rec = (d, n) => {
    if (out.length >= cap) return;
    let es = []; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of es) {
      if (e.name === "desktop.ini" || e.name.startsWith(".") || e.name === "node_modules") continue;
      const f = path.join(d, e.name);
      if (e.isDirectory()) { if (n < depth) rec(f, n + 1); } else out.push(f);
      if (out.length >= cap) return;
    }
  };
  const st = (() => { try { return fs.statSync(root); } catch { return null; } })();
  if (!st) return out;
  if (st.isFile()) return [root];
  rec(root, 0);
  return out;
}
function pickPoster(it) {
  for (const root of [it.local, it.drive]) {
    if (!exists(root)) continue;
    const files = walk(root, 3, 300);
    const imgs = files.filter(isImg).sort((a, b) => (/cover|thumb|poster|01|-1\./i.test(path.basename(b)) ? 1 : 0) - (/cover|thumb|poster|01|-1\./i.test(path.basename(a)) ? 1 : 0) || a.length - b.length);
    if (imgs.length) return imgs[0];
    const mp4 = files.find((f) => /\.mp4$/i.test(f));
    const ff = FFMPEG();
    if (mp4 && ff) {
      const out = D("thumbs", it.id + ".jpg");
      const r = spawnSync(ff, ["-y", "-ss", "1.5", "-i", mp4, "-frames:v", "1", "-vf", "scale=540:-2", out], { encoding: "utf8", windowsHide: true, timeout: 30000 });
      if (r.status === 0 && exists(out)) return out;
    }
    const html = files.find((f) => /\.html?$/i.test(f)) || (/\.html?$/i.test(root) ? root : "");
    if (html) {
      const out = D("thumbs", it.id + ".jpg");
      const r = spawnSync(PY(), [path.join(here, "export", "render.py"), "thumb", html, out, "1200", "900"], { encoding: "utf8", windowsHide: true, timeout: 60000 });
      if (r.status === 0 && exists(out)) return out;
    }
  }
  return "";
}
function ensurePosters() { let ch = false; for (const it of hub.items) if (!it.poster || !exists(it.poster)) { const p = pickPoster(it); if (p) { it.poster = p; ch = true; } } if (ch) saveHub(); }

// ---------- library (styles, brand kits, formats) ----------
const seedLib = rj(path.join(here, "seed", "library.json"), { styles: [], brandKits: [], formats: [] });
// Lemo film styles are generated at install time (lemo_styles.py), not committed: CC BY-NC.
seedLib.styles = [...(seedLib.styles || []), ...(rj(path.join(here, "seed", "lemo-styles.json"), { styles: [] }).styles || [])];
function loadLibrary() {
  const lib = rj(D("library", "library.json"), { styles: [], brandKits: [], formats: [] });
  for (const k of ["styles", "brandKits", "formats"]) { lib[k] = lib[k] || []; for (const s of seedLib[k] || []) if (!lib[k].some((x) => x.id === s.id)) lib[k].push({ ...s, builtin: true }); }
  lib.brandKits.forEach((b) => { if (b.builtin && b.guidelineFile) b.guideline = rd(path.join(here, b.guidelineFile), b.guideline || ""); });
  return lib;
}
const saveLibrary = (lib) => wj(D("library", "library.json"), { styles: lib.styles.filter((x) => !x.builtin || x.edited), brandKits: lib.brandKits.filter((x) => !x.builtin || x.edited), formats: lib.formats.filter((x) => !x.builtin) });

// ---------- environment ----------
const which = (c) => { const r = spawnSync("where.exe", [c], { encoding: "utf8" }); return r.status === 0 ? r.stdout.split(/\r?\n/).filter(Boolean) : []; };
let envCache = null, envAt = 0;
function envInfo() {
  if (envCache && Date.now() - envAt < 30000) return { ...envCache, driveOk: exists(settings.driveDir) };
  envCache = envInfo2(); envAt = Date.now(); return envCache;
}
function envInfo2() {
  const cl = settings.claudePath ? [settings.claudePath] : which("claude");
  const claude = cl.find((p) => /\.exe$/i.test(p)) || cl[0] || "";
  const pw = spawnSync(PY(), ["-c", "import playwright.sync_api;print('ok')"], { encoding: "utf8", windowsHide: true });
  const chrome = (() => { try { const b = path.join(os.homedir(), "AppData/Local/ms-playwright"); return fs.readdirSync(b).filter((d) => d.startsWith("chromium-")).sort().map((d) => path.join(b, d, "chrome-win64", "chrome.exe")).filter(exists).pop() || ""; } catch { return ""; } })();
  return { version: VERSION, node: process.version, claude, python: PY(), playwright: pw.status === 0 ? "ok" : "", chrome, ffmpeg: FFMPEG(), dataDir: DATA, driveOk: exists(settings.driveDir), localOk: exists(path.dirname(settings.localRoot)) };
}

// ---------- builds ----------
const BD = (id) => D("builds", id);
const safeId = (id) => /^[a-z0-9-]{4,60}$/.test(id || "") && exists(BD(id));
function blankBuild(name) {
  const id = slug(name).slice(0, 18) + "-" + uid(3), t = new Date().toISOString();
  return {
    schema: 1, id, name: name || "Untitled resource", slug: slug(name) || id, createdAt: t, updatedAt: t, status: "draft", tags: [],
    kind: "slides", language: "bn", goal: "", audience: "", slideCount: "", content: "", files: [], links: [],
    style: { id: "uddhar-light", mode: "", notes: "" }, brandKit: { id: "uddhar", notes: "" }, formats: ["fb-4x5"], extra: "",
    outputs: [], hubItemId: "", published: null, history: [],
  };
}
const loadBuild = (id) => (safeId(id) ? rj(path.join(BD(id), "build.json"), null) : null);
const saveBuild = (b) => { b.updatedAt = new Date().toISOString(); wj(path.join(BD(b.id), "build.json"), b); };
const buildSummary = (b) => ({ id: b.id, name: b.name, status: b.status, kind: b.kind, updatedAt: b.updatedAt, formats: b.formats.length, outputs: (b.outputs || []).reduce((n, o) => n + o.files.length, 0), tags: b.tags || [], published: !!b.published, hubItemId: b.hubItemId });
const listBuilds = () => fs.readdirSync(D("builds"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => loadBuild(d.name)).filter(Boolean).map(buildSummary).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
const outRoot = (b) => path.join(settings.localRoot, b.slug);
const driveRoot = (b) => path.join(settings.driveDir, settings.driveSub, b.slug);

function prepareSource(b) {
  const src = path.join(BD(b.id), "source"), as = path.join(src, "assets");
  fs.mkdirSync(path.join(as, "fonts"), { recursive: true }); fs.mkdirSync(path.join(as, "logos"), { recursive: true }); fs.mkdirSync(path.join(BD(b.id), "uploads"), { recursive: true });
  for (const f of fs.readdirSync(path.join(here, "brand", "fonts"))) fs.copyFileSync(path.join(here, "brand", "fonts", f), path.join(as, "fonts", f));
  for (const f of fs.readdirSync(path.join(here, "brand", "assets"))) fs.copyFileSync(path.join(here, "brand", "assets", f), path.join(as, f));
  fs.copyFileSync(path.join(here, "brand", "fonts.css"), path.join(as, "fonts.css"));
  return src;
}
function buildBrief(b, lib) {
  const st = lib.styles.find((s) => s.id === b.style.id), bk = lib.brandKits.find((k) => k.id === b.brandKit.id);
  const fm = b.formats.map((id) => lib.formats.find((f) => f.id === id)).filter(Boolean);
  const L = [`# Resource brief: ${b.name}`, "", `Build id: ${b.id}`, ""];
  L.push("## What to make", "", `- Type of source: **${b.kind === "slides" ? "slides.html (graphics / carousel / post slides)" : b.kind === "document" ? "document.html (A4 guide / handout / one long page)" : "BOTH slides.html and document.html"}**`);
  L.push(`- Language of the content: ${({ bn: "Bangla (Bengali script)", en: "English", mix: "Bangla with English technical terms" })[b.language] || b.language}`);
  if (b.goal) L.push(`- Goal: ${b.goal}`); if (b.audience) L.push(`- Audience: ${b.audience}`); if (b.slideCount) L.push(`- Target size: ${b.slideCount}`);
  L.push("", "## Content (use as given; do not invent facts, mark anything you add as 'added')", "", b.content.trim() || "(no text pasted; use the uploaded files)", "");
  if (b.files.length) { L.push("## Uploaded files (read each one)", ""); for (const f of b.files) L.push(`- \`uploads/${f.name}\`${f.note ? ` — ${f.note}` : ""}`); L.push(""); }
  if (b.links.length) { L.push("## Links", ""); for (const l of b.links) L.push(`- ${l.url}${l.note ? ` — ${l.note}` : ""}`); L.push(""); }
  L.push("## Style", "", `- Style: **${st ? st.name : "(none)"}**${b.style.mode ? `, mode: **${b.style.mode}**` : ""}`);
  if (st?.rules) L.push(`- Rules: ${st.rules}`);
  if (st?.spec) L.push(`- Full style spec to read first: \`${st.spec}\``);
  for (const r of st?.refs || []) L.push(`- Style reference image: \`${r.path}\`${r.note ? ` — take: ${r.note}` : ""}`);
  if (b.style.notes) L.push(`- Notes for this resource: ${b.style.notes}`);
  L.push("", "## Brand", "", `- Brand kit: **${bk ? bk.name : b.brandKit.id}**; colours: ${(bk?.colors || []).join(", ")}; fonts: ${(bk?.fonts || []).join(", ")}`, "- Logo files are in `source/assets/` (official only, NEVER redraw or recolour; the white-wordmark logo sits on a navy chip on light backgrounds).");
  if (bk?.guideline) L.push("", "### Brand guideline", "", bk.guideline.trim());
  if (b.brandKit.notes) L.push("", `Extra brand notes: ${b.brandKit.notes}`);
  L.push("", "## Formats that will be exported from your source (design so ALL of these work)", "");
  for (const f of fm) L.push(`- ${f.label}${f.w ? ` — ${f.w}×${f.h}px (${f.ratio || ""})` : ""}`);
  if (b.extra.trim()) L.push("", "## Extra instructions", "", b.extra.trim());
  return L.join("\n");
}
const CONTRACT = `SOURCE CONTRACT (the exporter depends on it):
1. Write files ONLY inside source/. Fonts, logos and the paper texture are already in source/assets/ (use source/assets/fonts.css, relative paths; never hotlink).
2. For slides: write source/slides.html. One <section class="slide" data-name="01-short-name"> per slide, in order. Do NOT set a fixed pixel width/height on slides. Define sizes with the CSS variable --u (1 design unit = 1px at 1080px width), e.g. font-size: calc(48 * var(--u)). The exporter sets --w, --h and --u per format and forces .slide { width: var(--w); height: var(--h) }. Put :root{--w:1080px;--h:1350px;--u:calc(var(--w) / 1080)} as defaults so the file also opens correctly on its own. Layout with flex/grid so it adapts to 4:5, 1:1, 9:16, 1.91:1 and 16:9; keep key content in the central safe area; text never touches the edges.
3. For documents: write source/document.html with <section class="page"> elements sized for A4 (210mm x 297mm) and @page { size: A4; margin: 0 }. Print backgrounds are enabled.
4. Also write source/index.html if you want a custom landing page for the HTML-site export (optional; otherwise the exporter makes a gallery from slides.html).
5. When finished write DONE.json in the build folder: {"status":"done","files":[...],"notes":"anything the user must review","assumptions":[...]}. If something blocking is missing write {"status":"blocked","question":"..."}.
6. Non-interactive: do not ask questions. Check your own work by rendering at least 2 formats with: python "{EXPORT}" check "source" (writes check/*.png you can view).`;
function genPrompt(b) {
  return [
    `You are the content builder of the Uddhar Resource Hub. Your working folder is the build folder: ${BD(b.id).replace(/\\/g, "/")}.`,
    `Read brief.md completely, then the style spec and every uploaded file it lists. Then write the source following this contract.`,
    CONTRACT.replace("{EXPORT}", path.join(here, "export", "render.py").replace(/\\/g, "/")),
    `Quality bar: real design, not a template dump. Brand colours, Hind Siliguri for Bangla and Plus Jakarta Sans for English, consistent grid, no overflow, no orphan words in titles.`,
  ].join("\n\n");
}

// ---------- jobs ----------
const jobs = new Map();
const running = () => [...jobs.values()].some((j) => j.status === "running");
function newJob(buildId, kind) {
  if (running()) throw new Error("Another job is running. One at a time.");
  const j = { id: uid(4), buildId, kind, status: "running", lines: [], started: Date.now(), proc: null };
  jobs.set(j.id, j);
  const log = path.join(BD(buildId), `log-${kind}.txt`);
  j.push = (type, text) => { const e = { t: Date.now(), type, text: String(text) }; j.lines.push(e); if (j.lines.length > 3000) j.lines.splice(0, 400); try { fs.appendFileSync(log, `[${type}] ${text}\n`); } catch {} };
  return j;
}
function finish(j, ok, msg) { j.status = ok ? "done" : "failed"; j.ended = Date.now(); j.push(ok ? "info" : "error", msg); const b = loadBuild(j.buildId); if (b && b.status === "generating") { b.status = ok ? "generated" : "failed"; saveBuild(b); } }

function runGenerate(b) {
  const info = envInfo();
  if (!info.claude) throw new Error("Claude Code CLI not found. Install it or set its path in Settings.");
  const lib = loadLibrary();
  prepareSource(b);
  fs.writeFileSync(path.join(BD(b.id), "brief.md"), buildBrief(b, lib));
  try { fs.unlinkSync(path.join(BD(b.id), "DONE.json")); } catch {}
  const j = newJob(b.id, "generate");
  b.status = "generating"; saveBuild(b);
  const st = lib.styles.find((s) => s.id === b.style.id);
  const addDirs = [here, ...(st?.addDirs || [])].filter(exists);
  const args = ["-p", "--output-format", "stream-json", "--verbose", "--permission-mode", settings.permission, "--allowedTools", "Bash", "Edit", "Write", "Read", "Glob", "Grep"];
  for (const d of addDirs) args.push("--add-dir", d);
  if (settings.model) args.push("--model", settings.model);
  if (settings.effort) args.push("--effort", settings.effort);
  j.push("info", `Generating "${b.name}" with Claude Code (${settings.model || "default model"})`);
  const proc = spawn(info.claude, args, { cwd: BD(b.id), shell: /\.(cmd|bat)$/i.test(info.claude), windowsHide: true, stdio: ["pipe", "pipe", "pipe"] });
  j.proc = proc;
  proc.stdin.on("error", () => {}); proc.stdin.end(genPrompt(b)); // prompt via stdin: --allowedTools/--add-dir are variadic and would swallow a trailing argument
  const timer = setTimeout(() => { try { proc.kill(); } catch {} j.push("error", "Stopped: time limit reached"); }, settings.maxMinutes * 60000);
  let buf = "";
  proc.stdout.on("data", (c) => {
    buf += c; let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (!line) continue;
      let o; try { o = JSON.parse(line); } catch { j.push("raw", line.slice(0, 300)); continue; }
      if (o.type === "assistant") for (const blk of o.message?.content || []) { if (blk.type === "text" && blk.text.trim()) j.push("say", blk.text.trim().slice(0, 500)); else if (blk.type === "tool_use") { const x = blk.input || {}; j.push("tool", `${blk.name}: ${String(x.command || x.file_path || x.pattern || x.path || "").replace(/\s+/g, " ").slice(0, 150)}`); } }
      else if (o.type === "result") { j.result = o; j.push(o.is_error ? "error" : "info", `Finished · ${o.num_turns || "?"} turns${o.total_cost_usd ? ` · $${(+o.total_cost_usd).toFixed(2)}` : ""}`); }
    }
  });
  proc.stderr.on("data", (c) => j.push("raw", String(c).slice(0, 300)));
  proc.on("close", (code) => {
    clearTimeout(timer);
    const done = rj(path.join(BD(b.id), "DONE.json"), null);
    const hasSrc = exists(path.join(BD(b.id), "source", "slides.html")) || exists(path.join(BD(b.id), "source", "document.html"));
    const bb = loadBuild(b.id);
    if (bb) { bb.generation = { at: new Date().toISOString(), done, code }; saveBuild(bb); }
    if (done?.status === "blocked") return finish(j, false, "Blocked: " + (done.question || "see log"));
    finish(j, hasSrc && code === 0, hasSrc ? "Source ready. You can export now." : `No slides.html / document.html produced (exit ${code})`);
  });
  proc.on("error", (e) => finish(j, false, "Could not start Claude: " + e.message));
  return j;
}

function runExport(b, formatIds) {
  const info = envInfo();
  if (!info.chrome) throw new Error("Chromium (Playwright) not found. Run: python -m playwright install chromium");
  const lib = loadLibrary();
  const fm = formatIds.map((id) => lib.formats.find((f) => f.id === id)).filter(Boolean);
  if (!fm.length) throw new Error("Pick at least one format.");
  const src = path.join(BD(b.id), "source");
  if (!exists(path.join(src, "slides.html")) && !exists(path.join(src, "document.html"))) throw new Error("Nothing to export yet: source/slides.html or source/document.html is missing.");
  const j = newJob(b.id, "export");
  const out = outRoot(b);
  fs.mkdirSync(out, { recursive: true });
  const jobFile = path.join(BD(b.id), "export-job.json");
  wj(jobFile, { source: src, out, slug: b.slug, chrome: info.chrome, formats: fm.map((f) => ({ id: f.id, label: f.label, kind: f.kind, w: f.w, h: f.h })) });
  j.push("info", `Exporting ${fm.length} format(s) to ${out}`);
  const proc = spawn(info.python, [path.join(here, "export", "render.py"), "job", jobFile], { windowsHide: true, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, PYTHONIOENCODING: "utf-8" } });
  j.proc = proc;
  let buf = "";
  proc.stdout.on("data", (c) => { buf += c; let i; while ((i = buf.indexOf("\n")) >= 0) { const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (l) j.push("tool", l.slice(0, 300)); } });
  proc.stderr.on("data", (c) => j.push("raw", String(c).slice(0, 400)));
  proc.on("close", (code) => {
    const man = rj(path.join(out, "manifest.json"), null);
    const bb = loadBuild(b.id);
    if (bb && man) {
      bb.outputs = man.outputs; bb.status = "exported"; bb.exportedAt = new Date().toISOString(); bb.formats = [...new Set([...bb.formats, ...formatIds])]; saveBuild(bb);
      if (settings.autoDrive && code === 0) { try { mirror(bb, j); } catch (e) { j.push("error", "Drive copy failed: " + e.message); } }
      if (code === 0) registerBuild(bb);
    }
    finish(j, code === 0 && !!man, code === 0 ? `Exported ${man?.outputs?.reduce((n, o) => n + o.files.length, 0) || 0} file(s).` : `Exporter exited with ${code}`);
  });
  proc.on("error", (e) => finish(j, false, "Could not start exporter: " + e.message));
  return j;
}
function mirror(b, j) {
  if (!exists(settings.driveDir)) { j?.push("error", `Drive folder not available: ${settings.driveDir}`); return false; }
  const to = driveRoot(b);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.cpSync(outRoot(b), to, { recursive: true, force: true });
  const srcTo = path.join(to, "_source");
  fs.cpSync(path.join(BD(b.id), "source"), srcTo, { recursive: true, force: true });
  j?.push("info", `Copied to Drive: ${to}`);
  return true;
}
function registerBuild(b) {
  let it = hub.items.find((x) => x.id === b.hubItemId);
  const t = new Date().toISOString();
  const type = b.kind === "document" ? "guide" : (b.formats.some((f) => /story|9x16/.test(f)) ? "carousel" : "carousel");
  if (!it) { it = { id: slug(b.name).slice(0, 24) + "-" + uid(2), title: b.name, type, tags: b.tags || [], desc: b.goal || "", url: "", links: [], poster: "", source: "builder", createdAt: t }; hub.items.unshift(it); b.hubItemId = it.id; saveBuild(b); }
  it.local = outRoot(b); it.drive = exists(driveRoot(b)) ? driveRoot(b) : it.drive || ""; it.updatedAt = t; it.buildId = b.id; it.poster = ""; it.poster = pickPoster(it); saveHub();
}

// ---------- helpers: open / pick / files ----------
const openFolder = (p) => spawn("explorer.exe", [norm(p)], { detached: true, stdio: "ignore" }).unref();
const reveal = (p) => spawn("explorer.exe", [`/select,${norm(p)}`], { detached: true, stdio: "ignore" }).unref();
const openFile = (p) => spawn("cmd", ["/c", "start", "", norm(p)], { detached: true, stdio: "ignore", windowsHide: true }).unref();
const openUrl = (u) => spawn("cmd", ["/c", "start", "", u], { detached: true, stdio: "ignore", windowsHide: true }).unref();
function pick(kind) {
  const ps = kind === "folder"
    ? "Add-Type -AssemblyName System.Windows.Forms;$d=New-Object System.Windows.Forms.FolderBrowserDialog;$d.ShowNewFolderButton=$true;if($d.ShowDialog() -eq 'OK'){$d.SelectedPath}"
    : "Add-Type -AssemblyName System.Windows.Forms;$d=New-Object System.Windows.Forms.OpenFileDialog;$d.Multiselect=$true;if($d.ShowDialog() -eq 'OK'){$d.FileNames -join \"`n\"}";
  const r = spawnSync("powershell.exe", ["-NoProfile", "-STA", "-Command", ps], { encoding: "utf8", windowsHide: false, timeout: 300000 });
  return (r.stdout || "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
}
const driveSearch = (q) => "https://drive.google.com/drive/search?q=" + encodeURIComponent(q);
function itemView(it) {
  const lo = exists(it.local), dr = exists(it.drive);
  return { ...it, localOk: lo, driveOk: dr, posterUrl: it.poster && exists(it.poster) ? "/file?p=" + encodeURIComponent(it.poster) : "", driveWeb: it.url || driveSearch(path.basename(it.drive || it.local || it.title)), driveExact: !!it.url, hasBuild: !!it.buildId };
}
function itemFiles(it) {
  const root = exists(it.local) ? it.local : it.drive, other = root === it.local ? it.drive : it.local;
  const isF = (() => { try { return fs.statSync(root).isFile(); } catch { return false; } })();
  const base = isF ? path.dirname(root) : root;
  return walk(root, 4, 400).map((f) => {
    const rel = path.relative(base, f);
    const o = other ? (isF ? path.join(other, path.basename(f)) : path.join(other, rel)) : "";
    const st = fs.statSync(f);
    return { rel, name: path.basename(f), path: f, size: st.size, mtime: st.mtimeMs, ext: path.extname(f).slice(1).toLowerCase(), otherPath: o, otherOk: exists(o), web: driveSearch(path.basename(f)) };
  }).sort((a, b) => a.rel.localeCompare(b.rel, undefined, { numeric: true }));
}
function allowed(p) {
  const rp = path.resolve(p).toLowerCase();
  const roots = [DATA, settings.localRoot, settings.driveDir, here, ...(settings.scanRoots || []), ...hub.items.flatMap((i) => [i.local, i.drive, i.poster])].filter(Boolean).map((x) => path.resolve(x).toLowerCase());
  return roots.some((r) => rp === r || rp.startsWith(r + path.sep));
}

// ---------- http ----------
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".woff2": "font/woff2", ".ttf": "font/ttf", ".pdf": "application/pdf", ".mp4": "video/mp4", ".webm": "video/webm", ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".wav": "audio/wav", ".txt": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8", ".ico": "image/x-icon", ".zip": "application/zip" };
const send = (res, code, obj) => { res.writeHead(code, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }); res.end(JSON.stringify(obj)); };
const body = (req) => new Promise((ok, no) => { let s = ""; req.on("data", (c) => { s += c; if (s.length > 8e6) { no(new Error("too large")); req.destroy(); } }); req.on("end", () => { try { ok(s ? JSON.parse(s) : {}); } catch (e) { no(e); } }); });
function serveFile(req, res, f) {
  let st; try { st = fs.statSync(f); } catch { res.writeHead(404); return res.end("not found"); }
  if (st.isDirectory()) { res.writeHead(400); return res.end("directory"); }
  const type = MIME[path.extname(f).toLowerCase()] || "application/octet-stream";
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || "");
  if (m) { const a = m[1] ? +m[1] : 0, z = m[2] ? +m[2] : st.size - 1; res.writeHead(206, { "content-type": type, "content-range": `bytes ${a}-${z}/${st.size}`, "accept-ranges": "bytes", "content-length": z - a + 1 }); return fs.createReadStream(f, { start: a, end: z }).pipe(res); }
  res.writeHead(200, { "content-type": type, "content-length": st.size, "accept-ranges": "bytes", "cache-control": "no-cache" }); fs.createReadStream(f).pipe(res);
}
const server = http.createServer(async (req, res) => {
  try {
    const host = req.headers.host || "";
    if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host)) { res.writeHead(403); return res.end("bad host"); }
    const u = new URL(req.url, ORIGIN), P = decodeURIComponent(u.pathname);
    const cookieOk = (req.headers.cookie || "").includes("urh=" + TOKEN);
    const isApi = P.startsWith("/api/") || P === "/file" || P.startsWith("/out/");
    if (isApi && !cookieOk) { res.writeHead(401); return res.end("Open the app from its shortcut."); }
    if (!isApi) {
      const f = path.join(here, "public", P === "/" ? "index.html" : P);
      if (!path.resolve(f).startsWith(path.join(here, "public"))) { res.writeHead(403); return res.end(); }
      if (P === "/") res.setHeader("set-cookie", `urh=${TOKEN}; HttpOnly; SameSite=Strict; Path=/`);
      return serveFile(req, res, f);
    }
    if (P === "/file") { const p = u.searchParams.get("p") || ""; if (!allowed(p)) { res.writeHead(403); return res.end("not allowed"); } return serveFile(req, res, p); }
    const m = req.method;

    if (P === "/api/state") { const lib = loadLibrary(); return send(res, 200, { settings, env: envInfo(), items: hub.items.map(itemView), builds: listBuilds(), library: lib, types: TYPES, running: [...jobs.values()].filter((j) => j.status === "running").map((j) => ({ id: j.id, buildId: j.buildId, kind: j.kind })) }); }
    if (P === "/api/settings" && m === "PUT") { const b = await body(req); const keep = settings.dataDir; settings = { ...settings, ...b, dataDir: keep }; saveSettings(); envCache = null; return send(res, 200, { settings }); }

    // ----- hub items -----
    if (P === "/api/items" && m === "POST") {
      const b = await body(req); const t = new Date().toISOString();
      const it = { id: slug(b.title).slice(0, 24) + "-" + uid(2), title: b.title || "Untitled", type: b.type || "other", tags: b.tags || [], desc: b.desc || "", local: b.local || "", drive: b.drive || "", url: b.url || "", links: b.links || [], poster: "", source: "registered", createdAt: t, updatedAt: t };
      it.poster = pickPoster(it); hub.items.unshift(it); saveHub(); return send(res, 200, { item: itemView(it) });
    }
    let mm = /^\/api\/items\/([a-z0-9-]+)(\/[a-z]+)?$/.exec(P);
    if (mm) {
      const it = hub.items.find((x) => x.id === mm[1]); if (!it) return send(res, 404, { message: "Not found" });
      if (!mm[2] && m === "PUT") { const b = await body(req); for (const k of ["title", "type", "tags", "desc", "local", "drive", "url", "links"]) if (k in b) it[k] = b[k]; it.updatedAt = new Date().toISOString(); if (!exists(it.poster)) it.poster = pickPoster(it); saveHub(); return send(res, 200, { item: itemView(it) }); }
      if (!mm[2] && m === "DELETE") { hub.items = hub.items.filter((x) => x !== it); saveHub(); return send(res, 200, { ok: true, note: "Removed from the hub only. No files were deleted." }); }
      if (mm[2] === "/files") return send(res, 200, { files: itemFiles(it), item: itemView(it) });
      if (mm[2] === "/poster" && m === "POST") { const b = await body(req); if (b.path) it.poster = b.path; else { it.poster = ""; it.poster = pickPoster(it); } saveHub(); return send(res, 200, { item: itemView(it) }); }
      if (mm[2] === "/sync" && m === "POST") {
        if (!exists(it.local)) return send(res, 400, { message: "No local copy to upload." });
        if (!exists(settings.driveDir)) return send(res, 400, { message: `Drive folder not available: ${settings.driveDir}` });
        const to = path.join(settings.driveDir, settings.driveSub, path.basename(it.local));
        fs.mkdirSync(path.dirname(to), { recursive: true });
        fs.cpSync(it.local, to, { recursive: true, force: true });
        it.drive = to; it.updatedAt = new Date().toISOString(); saveHub();
        return send(res, 200, { item: itemView(it), to });
      }
    }
    if (P === "/api/scan" && m === "POST") {
      const b = await body(req); const root = b.root; if (!exists(root)) return send(res, 404, { message: "Folder not found" });
      const known = new Set(hub.items.flatMap((i) => [i.local, i.drive].filter(Boolean).map((x) => path.resolve(x).toLowerCase())));
      let added = 0; const t = new Date().toISOString();
      for (const e of fs.readdirSync(root, { withFileTypes: true })) {
        if (e.name.startsWith(".") || e.name === "desktop.ini" || e.name === "node_modules") continue;
        const f = path.join(root, e.name); if (known.has(path.resolve(f).toLowerCase())) continue;
        if (!e.isDirectory() && !/\.(html?|pdf|png|jpe?g|webp|mp4|docx?|md|csv|zip)$/i.test(e.name)) continue;
        const ext = path.extname(e.name).toLowerCase();
        const type = ext === ".mp4" ? "reel" : /\.(png|jpe?g|webp)$/.test(ext) ? "image" : ext === ".html" ? "html" : ext === ".pdf" ? "guide" : e.isDirectory() ? (b.type || "other") : "doc";
        const it = { id: slug(e.name).slice(0, 24) + "-" + uid(2), title: path.basename(e.name, ext), type, tags: b.tags || [], desc: "", local: f, drive: "", url: "", links: [], poster: "", source: "scanned", createdAt: t, updatedAt: t };
        it.poster = pickPoster(it); hub.items.push(it); added++;
      }
      saveHub(); return send(res, 200, { added });
    }
    if (P === "/api/open" && m === "POST") {
      const b = await body(req);
      if (b.url) { if (!/^https:\/\//.test(b.url)) return send(res, 400, { message: "Only https links" }); openUrl(b.url); return send(res, 200, { ok: true }); }
      if (!exists(b.path)) return send(res, 404, { message: "That path does not exist (moved, or Drive not mounted?)" });
      const isDir = fs.statSync(b.path).isDirectory();
      if (b.mode === "reveal" && !isDir) reveal(b.path); else if (isDir) openFolder(b.path); else openFile(b.path);
      return send(res, 200, { ok: true });
    }
    if (P === "/api/pick" && m === "POST") { const b = await body(req); return send(res, 200, { paths: pick(b.kind === "folder" ? "folder" : "file") }); }
    if (P === "/api/quit" && m === "POST") { send(res, 200, { ok: true }); setTimeout(() => process.exit(0), 200); return; }

    // ----- library -----
    if (P === "/api/library" && m === "PUT") { const b = await body(req); const cur = loadLibrary(); const lib = { styles: b.styles ?? cur.styles, brandKits: b.brandKits ?? cur.brandKits, formats: b.formats ?? cur.formats }; saveLibrary(lib); return send(res, 200, { library: loadLibrary() }); }
    if (P === "/api/library/upload" && m === "POST") {
      const dir = D("library", "refs", slug(u.searchParams.get("id") || "style")); fs.mkdirSync(dir, { recursive: true });
      const name = (u.searchParams.get("name") || "ref").replace(/[\\/:*?"<>|]/g, "_"); const f = path.join(dir, name);
      await new Promise((ok, no) => { const w = fs.createWriteStream(f); req.pipe(w); w.on("finish", ok); w.on("error", no); });
      return send(res, 200, { path: f, name });
    }

    // ----- builds -----
    if (P === "/api/builds" && m === "POST") { const b = await body(req); const bd = blankBuild(b.name); fs.mkdirSync(BD(bd.id), { recursive: true }); if (b.kind) bd.kind = b.kind; saveBuild(bd); prepareSource(bd); return send(res, 200, { build: bd }); }
    mm = /^\/api\/builds\/([a-z0-9-]+)(\/[a-z]+)?$/.exec(P);
    if (mm) {
      const b = loadBuild(mm[1]); if (!b) return send(res, 404, { message: "Build not found" });
      const sub = mm[2];
      if (!sub && m === "GET") { const lib = loadLibrary(); return send(res, 200, { build: b, out: outRoot(b), drive: driveRoot(b), outOk: exists(outRoot(b)), driveOk: exists(driveRoot(b)), brief: exists(path.join(BD(b.id), "brief.md")), sourceOk: { slides: exists(path.join(BD(b.id), "source", "slides.html")), document: exists(path.join(BD(b.id), "source", "document.html")) }, srcDir: path.join(BD(b.id), "source"), lib: { n: lib.styles.length } }); }
      if (!sub && m === "PUT") { const nb = await body(req); const keep = { id: b.id, createdAt: b.createdAt, slug: b.slug, outputs: b.outputs, hubItemId: b.hubItemId, status: b.status, generation: b.generation, exportedAt: b.exportedAt }; Object.assign(b, nb, keep); saveBuild(b); return send(res, 200, { ok: true }); }
      if (!sub && m === "DELETE") { fs.rmSync(BD(b.id), { recursive: true, force: true }); return send(res, 200, { ok: true, note: "Build working files removed. Exported files in your output folders were NOT deleted." }); }
      if (sub === "/upload" && m === "POST") {
        const name = (u.searchParams.get("name") || "file").replace(/[\\/:*?"<>|]/g, "_"); fs.mkdirSync(path.join(BD(b.id), "uploads"), { recursive: true });
        const f = path.join(BD(b.id), "uploads", name);
        await new Promise((ok, no) => { const w = fs.createWriteStream(f); req.pipe(w); w.on("finish", ok); w.on("error", no); });
        if (!b.files.some((x) => x.name === name)) b.files.push({ name, size: fs.statSync(f).size, note: "" }); saveBuild(b); return send(res, 200, { build: b });
      }
      if (sub === "/addpath" && m === "POST") { const x = await body(req); for (const p of x.paths || []) { if (!exists(p)) continue; const name = path.basename(p); fs.mkdirSync(path.join(BD(b.id), "uploads"), { recursive: true }); fs.cpSync(p, path.join(BD(b.id), "uploads", name), { recursive: true }); if (!b.files.some((f) => f.name === name)) b.files.push({ name, size: fs.statSync(p).isFile() ? fs.statSync(p).size : 0, note: "", from: p }); } saveBuild(b); return send(res, 200, { build: b }); }
      if (sub === "/rmfile" && m === "POST") { const x = await body(req); b.files = b.files.filter((f) => f.name !== x.name); try { fs.rmSync(path.join(BD(b.id), "uploads", path.basename(x.name)), { recursive: true, force: true }); } catch {} saveBuild(b); return send(res, 200, { build: b }); }
      if (sub === "/generate" && m === "POST") { try { const j = runGenerate(b); return send(res, 200, { job: j.id }); } catch (e) { return send(res, 400, { message: e.message }); } }
      if (sub === "/export" && m === "POST") { const x = await body(req); try { const j = runExport(b, x.formats || b.formats); return send(res, 200, { job: j.id }); } catch (e) { return send(res, 400, { message: e.message }); } }
      if (sub === "/drive" && m === "POST") { try { const ok = mirror(b); registerBuild(b); return send(res, 200, { ok, to: driveRoot(b) }); } catch (e) { return send(res, 400, { message: e.message }); } }
      if (sub === "/files") { const out = walk(outRoot(b), 4, 500).map((f) => { const rel = path.relative(outRoot(b), f); const dp = path.join(driveRoot(b), rel); return { rel, path: f, size: fs.statSync(f).size, drivePath: dp, driveOk: exists(dp), web: driveSearch(path.basename(f)) }; }); return send(res, 200, { files: out }); }
    }
    mm = /^\/api\/jobs\/([a-f0-9]+)(\/stop)?$/.exec(P);
    if (mm) {
      const j = jobs.get(mm[1]); if (!j) return send(res, 404, { message: "No such job" });
      if (mm[2] && m === "POST") { try { j.proc?.kill(); } catch {} finish(j, false, "Stopped by user"); return send(res, 200, { ok: true }); }
      const since = +u.searchParams.get("since") || 0;
      return send(res, 200, { status: j.status, lines: j.lines.slice(since), next: j.lines.length, seconds: Math.round(((j.ended || Date.now()) - j.started) / 1000) });
    }
    send(res, 404, { message: "Not found" });
  } catch (e) { try { send(res, 500, { message: e.message }); } catch {} }
});
server.on("error", (e) => { if (e.code === "EADDRINUSE") { console.log("Already running at " + ORIGIN); if (process.argv.includes("--open")) openWindow(); setTimeout(() => process.exit(0), 300); } else throw e; });
function openWindow() {
  const cands = ["C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe", "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"].filter(exists);
  const url = ORIGIN + "/";
  if (cands.length) spawn(cands[0], [`--app=${url}`, "--window-size=1440,900"], { detached: true, stdio: "ignore" }).unref(); else openUrl(url);
}
server.listen(PORT, "127.0.0.1", () => { console.log(`Uddhar Resource Hub v${VERSION} at ${ORIGIN}/  (data: ${DATA})`); setTimeout(ensurePosters, 50); if (process.argv.includes("--open")) openWindow(); });
