// Uddhar Resource Hub v1 — front end (vanilla JS, no build step)
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const api = async (path, method = "GET", body) => {
  const r = await fetch(path, { method, headers: body ? { "content-type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.message || r.statusText);
  return j;
};
const svg = (d, f = "none") => `<svg viewBox="0 0 24 24" fill="${f}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ic = (n) => ({
  hub: svg('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
  build: svg('<path d="M14.7 6.3a4 4 0 0 0-5 5L3 18l3 3 6.7-6.7a4 4 0 0 0 5-5l-2.5 2.5-2.4-.6-.6-2.4z"/>'),
  lib: svg('<path d="M4 4h4v16H4zM10 4h4v16h-4zM16.5 5l3.7-1 3 15.3-3.7 1z"/>'),
  cog: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  folder: svg('<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
  cloud: svg('<path d="M7 18a4 4 0 0 1-.6-7.96A6 6 0 0 1 18 9.5 4.3 4.3 0 0 1 17.5 18z"/>'),
  web: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
  copy: svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  file: svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'),
  video: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>'),
  img: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>'),
  carousel: svg('<rect x="7" y="5" width="10" height="14" rx="2"/><path d="M3 8v8M21 8v8"/>'),
  html: svg('<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>'),
  doc: svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
  bolt: svg('<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>'),
  eye: svg('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  up: svg('<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>'),
  trash: svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
}[n] || "");
const TYPE_IC = { reel: "video", carousel: "carousel", guide: "doc", html: "html", image: "img", doc: "doc", other: "file" };

let S = { settings: {}, env: {}, items: [], builds: [], library: { styles: [], brandKits: [], formats: [] }, types: {}, running: [] };
let route = { name: "hub" };
let B = null, BX = null, btab = "content";      // current build + extra info
let fil = { q: "", type: "", loc: "", sort: "new" };
let libTab = "styles";
let job = null;                                  // {id, since, lines, status, seconds, buildId}
let pollT = null;

const base = (p) => String(p || "").split(/[\\/]/).pop();
const kb = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : n >= 1024 ? Math.round(n / 1024) + " KB" : n + " B");
const ago = (iso) => (iso ? new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "");
function toast(msg, bad) { const t = document.createElement("div"); t.className = "toast glass"; t.style.borderColor = bad ? "var(--bad)" : "rgba(110,231,168,.5)"; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 4200); }
async function copy(text, what = "Copied") { try { await navigator.clipboard.writeText(text); toast(what + ": " + (text.length > 70 ? text.slice(0, 70) + "…" : text)); } catch { toast("Copy failed", true); } }
const openPath = async (path, mode) => { try { await api("/api/open", "POST", { path, mode }); } catch (e) { toast(e.message, true); } };
const openUrl = async (url) => { try { await api("/api/open", "POST", { url }); } catch (e) { toast(e.message, true); } };
async function refresh() { S = await api("/api/state"); }
async function pick(kind) { const r = await api("/api/pick", "POST", { kind }); return r.paths || []; }

// ---------- shell ----------
function renderRail() {
  const e = S.env || {}; const run = (S.running || []).length;
  const nav = [["hub", "Resource Hub", "hub"], ["builder", "Builder", "build"], ["library", "Styles & Brand", "lib"], ["settings", "Settings", "cog"]];
  const cur = route.name === "build" ? "builder" : route.name;
  $("#rail").innerHTML = `
    <div class="brand"><img src="logo.svg" alt="Uddhar"><div><b>Resource Hub</b><span>Uddhar · v1</span></div></div>
    ${nav.map(([k, l, i]) => `<button class="nav ${cur === k ? "on" : ""}" data-act="go" data-to="${k}">${ic(i)}<span>${l}</span></button>`).join("")}
    <div class="foot">
      <div style="margin-bottom:8px;color:var(--cream);font-weight:600">${S.items.length} resources · ${S.builds.length} builds</div>
      <div><i class="dot ${run ? "run" : e.claude ? "ok" : "bad"}"></i>${run ? "Working…" : e.claude ? "Claude ready" : "Claude CLI missing"}</div>
      <div><i class="dot ${e.playwright && e.chrome ? "ok" : "bad"}"></i>Exporter ${e.playwright && e.chrome ? "ready" : "not ready"}</div>
      <div><i class="dot ${e.driveOk ? "ok" : "bad"}"></i>Drive ${e.driveOk ? "mounted" : "not mounted"}</div>
    </div>`;
}
const go = (to) => { location.hash = "#/" + to; };
function parseRoute() { const p = location.hash.replace(/^#\/?/, "").split("/"); route = !p[0] ? { name: "hub" } : p[0] === "b" ? { name: "build", id: p[1] } : { name: p[0] }; }
async function render() {
  renderRail();
  const top = $("#top"), view = $("#view");
  if (route.name === "hub") return renderHub(top, view);
  if (route.name === "builder") return renderBuilderList(top, view);
  if (route.name === "build") return renderBuild(top, view);
  if (route.name === "library") return renderLibrary(top, view);
  if (route.name === "settings") return renderSettings(top, view);
}
function modal(html, cls = "") { const o = $("#overlay"); o.innerHTML = `<div class="modal"><div class="box glass ${cls}">${html}</div></div>`; }
const closeModal = () => { $("#overlay").innerHTML = ""; };

// ---------- HUB ----------
const locChip = (ok, set, label) => `<span class="chip ${ok ? "on" : set ? "miss" : "off"}">${ok ? "●" : set ? "▲" : "○"} ${label}${!ok && set ? " (not found)" : ""}</span>`;
function hubItems() {
  let a = S.items.slice();
  const q = fil.q.trim().toLowerCase();
  if (q) a = a.filter((i) => (i.title + " " + i.desc + " " + (i.tags || []).join(" ") + " " + i.local + " " + i.drive).toLowerCase().includes(q));
  if (fil.type) a = a.filter((i) => i.type === fil.type);
  if (fil.loc === "drive") a = a.filter((i) => i.driveOk);
  if (fil.loc === "nodrive") a = a.filter((i) => !i.driveOk);
  if (fil.loc === "local") a = a.filter((i) => i.localOk);
  if (fil.loc === "missing") a = a.filter((i) => (i.local && !i.localOk) || (i.drive && !i.driveOk));
  a.sort((x, y) => (fil.sort === "az" ? x.title.localeCompare(y.title) : (y.updatedAt || "").localeCompare(x.updatedAt || "")));
  return a;
}
function renderHub(top, view) {
  top.innerHTML = `<div class="grow"><h1>Resource Hub</h1><div class="muted sm">Everything produced: where it is on this PC, where it is on Drive, one click each.</div></div>
    <button class="btn" data-act="scan">${ic("folder")} Scan folder</button><button class="btn" data-act="additem">${ic("plus")} Add resource</button><button class="btn pri" data-act="go" data-to="builder">${ic("bolt")} Build new</button>`;
  const counts = {}; S.items.forEach((i) => (counts[i.type] = (counts[i.type] || 0) + 1));
  const items = hubItems();
  view.innerHTML = `
    <div class="toolbar"><input type="search" id="q" placeholder="Search title, tag, path…" value="${esc(fil.q)}">
      <select id="loc"><option value="">All locations</option><option value="drive" ${fil.loc === "drive" ? "selected" : ""}>On Drive</option><option value="nodrive" ${fil.loc === "nodrive" ? "selected" : ""}>Not on Drive yet</option><option value="local" ${fil.loc === "local" ? "selected" : ""}>On this PC</option><option value="missing" ${fil.loc === "missing" ? "selected" : ""}>Path missing</option></select>
      <select id="sort"><option value="new">Newest</option><option value="az" ${fil.sort === "az" ? "selected" : ""}>A → Z</option></select></div>
    <div class="typechips"><button class="tc ${fil.type ? "" : "on"}" data-act="ftype" data-v="">All · ${S.items.length}</button>${Object.entries(S.types).filter(([k]) => counts[k]).map(([k, l]) => `<button class="tc ${fil.type === k ? "on" : ""}" data-act="ftype" data-v="${k}">${esc(l)} · ${counts[k]}</button>`).join("")}</div>
    <div class="hub-grid">${items.map(hubCard).join("") || `<div class="muted">Nothing matches. Add a resource or scan a folder.</div>`}</div>`;
  $("#q").oninput = (e) => { fil.q = e.target.value; const g = $(".hub-grid"); g.innerHTML = hubItems().map(hubCard).join(""); };
  $("#loc").onchange = (e) => { fil.loc = e.target.value; render(); };
  $("#sort").onchange = (e) => { fil.sort = e.target.value; render(); };
}
function hubCard(i) {
  return `<div class="hcard glass" data-act="detail" data-id="${i.id}">
    <div class="hthumb">${i.posterUrl ? `<img src="${i.posterUrl}" loading="lazy" alt="">` : `<span class="big">${ic(TYPE_IC[i.type] || "file")}</span>`}<span class="chip badge">${esc(S.types[i.type] || i.type)}</span></div>
    <div class="t">${esc(i.title)}</div>
    ${i.tags?.length ? `<div class="tagrow">${i.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>` : ""}
    <div class="loc">${locChip(i.localOk, i.local, "PC")}${locChip(i.driveOk, i.drive, "Drive")}</div>
    <div class="acts">
      <button class="btn sm" data-act="openlocal" data-id="${i.id}" ${i.localOk ? "" : "disabled"} title="Open the folder on this PC">${ic("folder")} PC</button>
      <button class="btn sm" data-act="opendrive" data-id="${i.id}" ${i.driveOk ? "" : "disabled"} title="Open the Drive-synced folder">${ic("cloud")} Drive</button>
      <button class="btn sm" data-act="driveweb" data-id="${i.id}" title="${i.driveExact ? "Open in Google Drive (browser)" : "Search this in Google Drive (browser)"}">${ic("web")} ${i.driveExact ? "Web" : "Find"}</button>
      <button class="btn sm ghost" data-act="copyloc" data-id="${i.id}" title="Copy paths and link">${ic("copy")}</button>
    </div></div>`;
}
const item = (id) => S.items.find((i) => i.id === id);
async function showDetail(id) {
  const it = item(id); if (!it) return;
  let files = []; try { files = (await api(`/api/items/${id}/files`)).files; } catch {}
  const links = it.links || [];
  modal(`
    <div class="col">
      <div class="hthumb" style="aspect-ratio:4/3">${it.posterUrl ? `<img src="${it.posterUrl}">` : `<span class="big">${ic(TYPE_IC[it.type])}</span>`}</div>
      <div class="row gap-s wrap"><button class="btn sm" data-act="poster" data-id="${id}">Refresh thumbnail</button>${it.localOk ? "" : ""}</div>
      <div class="loc">${locChip(it.localOk, it.local, "PC")}${locChip(it.driveOk, it.drive, "Drive")}</div>
      <div class="acts">
        ${it.localOk && !it.driveOk ? `<button class="btn sm pri" data-act="sync" data-id="${id}">${ic("up")} Copy to Drive</button>` : ""}
        <button class="btn sm danger" data-act="rmitem" data-id="${id}">${ic("trash")} Remove from hub</button>
      </div>
      <div class="muted sm">Removing only forgets it here. Files on disk and Drive are never deleted.</div>
    </div>
    <div class="col" style="min-width:0">
      <div class="row sp"><h2>Resource details</h2><button class="btn sm ghost" data-act="mclose">${ic("x")}</button></div>
      <div class="field"><label>Title</label><input type="text" id="d-title" value="${esc(it.title)}"></div>
      <div class="two"><div class="field"><label>Type</label><select id="d-type">${Object.entries(S.types).map(([k, l]) => `<option value="${k}" ${it.type === k ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>
        <div class="field"><label>Tags (comma separated)</label><input type="text" id="d-tags" value="${esc((it.tags || []).join(", "))}"></div></div>
      <div class="field"><label>Note</label><input type="text" id="d-desc" value="${esc(it.desc || "")}"></div>
      <div class="field"><label>On this PC</label><div class="pathrow"><input type="text" id="d-local" value="${esc(it.local)}"><button class="btn sm" data-act="browse" data-t="d-local">Browse</button><button class="btn sm" data-act="openpath" data-t="d-local">${ic("folder")} Open</button></div></div>
      <div class="field"><label>On Drive (synced folder on this PC)</label><div class="pathrow"><input type="text" id="d-drive" value="${esc(it.drive)}"><button class="btn sm" data-act="browse" data-t="d-drive">Browse</button><button class="btn sm" data-act="openpath" data-t="d-drive">${ic("cloud")} Open</button></div></div>
      <div class="field"><label>Google Drive web link (paste the share/folder link)</label><div class="pathrow"><input type="text" id="d-url" value="${esc(it.url || "")}" placeholder="https://drive.google.com/…"><button class="btn sm" data-act="openurl" data-t="d-url">${ic("web")} Open</button><span></span></div></div>
      <div class="field"><label>Other links (one per line: label | url)</label><textarea id="d-links" style="min-height:62px">${esc(links.map((l) => `${l.label} | ${l.url}`).join("\n"))}</textarea>
        ${links.length ? `<div class="acts">${links.map((l) => `<button class="btn sm" data-act="openurlv" data-v="${esc(l.url)}">${ic("web")} ${esc(l.label)}</button>`).join("")}</div>` : ""}</div>
      <div class="row"><button class="btn pri" data-act="saveitem" data-id="${id}">Save</button></div>
      <h3 style="margin-top:6px">Files (${files.length})</h3>
      <div class="scroll" style="max-height:300px"><table class="ftable">${files.map((f, k) => `<tr><td class="n">${esc(f.rel)}<div class="muted xs">${kb(f.size)}${f.otherOk ? " · also on Drive/PC" : ""}</div></td><td><div class="acts">
        <button class="btn sm" data-act="ofile" data-p="${k}" data-id="${id}">Open</button><button class="btn sm" data-act="rfile" data-p="${k}" data-id="${id}">Show</button>
        <button class="btn sm" data-act="cfile" data-p="${k}" data-id="${id}" title="Copy PC path">${ic("copy")} PC</button>${f.otherOk || it.drive ? `<button class="btn sm" data-act="cdrive" data-p="${k}" data-id="${id}" title="Copy Drive path">${ic("copy")} Drive</button>` : ""}
        <button class="btn sm" data-act="wfile" data-p="${k}" data-id="${id}" title="Find in Google Drive">${ic("web")}</button></div></td></tr>`).join("") || `<tr><td class="muted">No files found at the saved path.</td></tr>`}</table></div>
    </div>`, "wide");
  window.__files = files;
}
async function saveItem(id) {
  const links = $("#d-links").value.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const [a, ...b] = l.split("|"); return b.length ? { label: a.trim(), url: b.join("|").trim() } : { label: "Link", url: a.trim() }; });
  await api("/api/items/" + id, "PUT", { title: $("#d-title").value, type: $("#d-type").value, tags: $("#d-tags").value.split(",").map((s) => s.trim()).filter(Boolean), desc: $("#d-desc").value, local: $("#d-local").value.trim(), drive: $("#d-drive").value.trim(), url: $("#d-url").value.trim(), links });
  await refresh(); toast("Saved"); closeModal(); render();
}
function addItemModal() {
  modal(`<div class="row sp"><h2>Add a resource to the hub</h2><button class="btn sm ghost" data-act="mclose">${ic("x")}</button></div>
    <p class="muted sm">Register something that already exists. Nothing is moved or copied.</p>
    <div class="col"><div class="field"><label>Title</label><input type="text" id="n-title"></div>
    <div class="two"><div class="field"><label>Type</label><select id="n-type">${Object.entries(S.types).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join("")}</select></div><div class="field"><label>Tags</label><input type="text" id="n-tags" placeholder="DSA, Facebook, Light"></div></div>
    <div class="field"><label>On this PC (file or folder)</label><div class="pathrow"><input type="text" id="n-local"><button class="btn sm" data-act="browse" data-t="n-local">Folder</button><button class="btn sm" data-act="browsefile" data-t="n-local">File</button></div></div>
    <div class="field"><label>On Drive (synced folder or file, optional)</label><div class="pathrow"><input type="text" id="n-drive"><button class="btn sm" data-act="browse" data-t="n-drive">Folder</button><button class="btn sm" data-act="browsefile" data-t="n-drive">File</button></div></div>
    <div class="field"><label>Google Drive web link (optional)</label><input type="text" id="n-url" placeholder="https://drive.google.com/…"></div>
    <div class="row"><button class="btn pri" data-act="doadd">Add to hub</button></div></div>`);
}
function scanModal() {
  modal(`<div class="row sp"><h2>Scan a folder</h2><button class="btn sm ghost" data-act="mclose">${ic("x")}</button></div>
    <p class="muted sm">Every sub-folder and common file (html, pdf, images, mp4, docs) inside it becomes a resource. Already-registered ones are skipped.</p>
    <div class="col"><div class="field"><label>Folder</label><div class="pathrow"><input type="text" id="s-root" value="${esc(S.settings.localRoot)}"><button class="btn sm" data-act="browse" data-t="s-root">Browse</button><span></span></div></div>
    <div class="field"><label>Tags for the new items</label><input type="text" id="s-tags"></div>
    <div class="row"><button class="btn pri" data-act="doscan">Scan and add</button></div></div>`);
}

// ---------- BUILDER list ----------
function renderBuilderList(top, view) {
  top.innerHTML = `<div class="grow"><h1>Builder</h1><div class="muted sm">Dump any content, choose a style, tick every format you need, get all of them at once.</div></div><button class="btn pri" data-act="newbuild">${ic("plus")} New build</button>`;
  view.innerHTML = `<div class="hub-grid">
    <div class="hcard glass new" style="align-items:center;justify-content:center;min-height:220px;border:2px dashed rgba(254,238,231,.22);background:transparent" data-act="newbuild"><div class="plus" style="width:54px;height:54px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,var(--orange-l),var(--orange-d));color:#fff;font-size:28px">+</div><b>New build</b><span class="muted sm">Content in, every format out</span></div>
    ${S.builds.map((b) => `<div class="hcard glass" data-act="openbuild" data-id="${b.id}"><div class="row sp"><span class="chip ${b.status}">${esc(b.status)}</span><span class="muted xs">${ago(b.updatedAt)}</span></div><div class="t">${esc(b.name)}</div><div class="muted sm">${b.kind} · ${b.formats} format(s) · ${b.outputs} file(s)</div>${b.hubItemId ? `<div class="acts"><button class="btn sm" data-act="tohub" data-id="${b.hubItemId}">${ic("hub")} In hub</button></div>` : ""}</div>`).join("")}</div>`;
}
async function newBuild() {
  modal(`<div class="row sp"><h2>New build</h2><button class="btn sm ghost" data-act="mclose">${ic("x")}</button></div><div class="col"><div class="field"><label>Name</label><input type="text" id="nb-name" placeholder="e.g. DSA Interview Cheat Sheet" autofocus></div><div class="row"><button class="btn pri" data-act="donewbuild">Create</button></div></div>`);
  setTimeout(() => $("#nb-name")?.focus(), 50);
}

// ---------- BUILD editor ----------
let saveT = null;
const dirty = () => { clearTimeout(saveT); saveT = setTimeout(saveBuild, 500); };
async function saveBuild() { if (!B) return; try { await api("/api/builds/" + B.id, "PUT", B); } catch (e) { toast(e.message, true); } }
async function loadBuild(id) { const r = await api("/api/builds/" + id); B = r.build; BX = r; return r; }
const BTABS = [["content", "1 · Content"], ["style", "2 · Style & Brand"], ["formats", "3 · Formats"], ["make", "4 · Generate & Export"], ["results", "5 · Results & Links"]];
async function renderBuild(top, view) {
  if (!B || B.id !== route.id) { try { await loadBuild(route.id); } catch { go("builder"); return; } btab = B.outputs?.length ? "results" : "content"; }
  top.innerHTML = `<button class="btn ghost" data-act="go" data-to="builder">← Builds</button><div class="grow"><h1>${esc(B.name)}</h1></div><span class="chip ${B.status}">${esc(B.status)}</span><button class="btn danger sm" data-act="delbuild">${ic("trash")}</button>`;
  view.innerHTML = `<div class="seg wrapseg" style="margin-bottom:16px">${BTABS.map(([k, l]) => `<button class="${btab === k ? "on o" : ""}" data-act="btab" data-v="${k}">${l}</button>`).join("")}</div><div id="bpane"></div>`;
  paneBuild();
}
function bind(root) {
  $$("[data-b]", root).forEach((el) => {
    const p = el.dataset.b.split("."); const get = () => p.reduce((a, k) => a?.[k], B);
    const set = (v) => { let o = B; for (const k of p.slice(0, -1)) o = o[k] ??= {}; o[p.at(-1)] = v; dirty(); };
    if (el.type === "checkbox") { el.checked = !!get(); el.onchange = () => set(el.checked); } else { el.value = get() ?? ""; el.oninput = () => set(el.value); }
  });
}
function paneBuild() {
  const el = $("#bpane"); if (!el) return;
  if (btab === "content") paneContent(el); else if (btab === "style") paneStyle(el); else if (btab === "formats") paneFormats(el); else if (btab === "make") paneMake(el); else paneResults(el);
}
const seg = (path, opts, cur) => `<div class="seg">${opts.map(([v, l]) => `<button class="${cur === v ? "on o" : ""}" data-act="bset" data-p="${path}" data-v="${v}">${l}</button>`).join("")}</div>`;
function paneContent(el) {
  el.innerHTML = `<div class="glass pane"><h2>Content</h2><p class="lead">Dump everything. Script text, notes, PDFs, Word files, images, spreadsheets, links, anything. Claude reads all of it.</p>
    <div class="two"><div class="field"><label>Name</label><input type="text" data-b="name"></div><div class="field"><label>Language of the content</label>${seg("language", [["bn", "বাংলা"], ["en", "English"], ["mix", "Bangla + English terms"]], B.language)}</div></div>
    <div class="field" style="margin-top:12px"><label>What do you want from the source</label>${seg("kind", [["slides", "Slides / graphics"], ["document", "A4 document / guide"], ["both", "Both"]], B.kind)}</div>
    <div class="two" style="margin-top:12px"><div class="field"><label>Goal</label><input type="text" data-b="goal" placeholder="e.g. Teach beginners the DSA order"></div><div class="field"><label>Audience</label><input type="text" data-b="audience" placeholder="e.g. Class 10–12 students"></div></div>
    <div class="field" style="margin-top:12px"><label>Size hint (optional)</label><input type="text" data-b="slideCount" placeholder="e.g. about 10 slides, or 4 A4 pages"></div>
    <div class="field" style="margin-top:12px"><label>Paste content / script / notes</label><textarea data-b="content" style="min-height:240px" placeholder="Paste here…"></textarea></div>
    <div class="field" style="margin-top:14px"><label>Files (any format)</label>
      <div class="drop" id="drop">Drag files here, or <button class="btn sm" data-act="addfiles">Browse files</button></div>
      <div class="list" style="margin-top:10px">${B.files.map((f, k) => `<div class="item glass"><div class="ic">${ic("file")}</div><div class="grow"><div class="nm">${esc(f.name)} <span class="muted xs">${f.size ? kb(f.size) : ""}</span></div><input type="text" data-b="files.${k}.note" placeholder="What to take from this file"></div><button class="btn sm ghost" data-act="rmfile" data-n="${esc(f.name)}">${ic("x")}</button></div>`).join("")}</div></div>
    <div class="field" style="margin-top:14px"><label>Links (one per line: url | what to take)</label><textarea id="linkbox" style="min-height:70px">${esc(B.links.map((l) => l.url + (l.note ? " | " + l.note : "")).join("\n"))}</textarea></div>
    <div class="field" style="margin-top:12px"><label>Extra instructions</label><textarea data-b="extra" style="min-height:90px" placeholder="Anything else: tone, must-include lines, things to avoid…"></textarea></div>
    <div class="row" style="margin-top:16px"><button class="btn pri" data-act="btab" data-v="style">Next: Style & Brand →</button></div></div>`;
  bind(el);
  $("#linkbox").oninput = (e) => { B.links = e.target.value.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const [u, ...n] = l.split("|"); return { url: u.trim(), note: n.join("|").trim() }; }); dirty(); };
  const drop = $("#drop");
  ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", async (e) => { for (const f of e.dataTransfer.files) { toast("Uploading " + f.name); const r = await fetch(`/api/builds/${B.id}/upload?name=${encodeURIComponent(f.name)}`, { method: "POST", body: f }); B = (await r.json()).build; } paneBuild(); });
}
function paneStyle(el) {
  const L = S.library, st = L.styles.find((s) => s.id === B.style.id);
  el.innerHTML = `<div class="glass pane"><h2>Style</h2><p class="lead">Pick a look. New styles (with reference images) are added in Styles & Brand.</p>
    <div class="hub-grid" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">${L.styles.map((s) => `<div class="hcard glass ${B.style.id === s.id ? "on" : ""}" style="${B.style.id === s.id ? "border-color:var(--orange);box-shadow:0 0 0 3px rgba(242,83,15,.25)" : ""}" data-act="bset" data-p="style.id" data-v="${s.id}"><div class="t">${esc(s.name)}</div><div class="muted sm">${esc(s.desc || s.rules || "")}</div></div>`).join("")}</div>
    ${st?.needsMode ? `<div class="field" style="margin-top:16px"><label>Mode (required for this style)</label>${seg("style.mode", [["light", "Light — cream #FEEEE7"], ["dark", "Dark — navy #101B49"]], B.style.mode)}</div>` : ""}
    <div class="field" style="margin-top:16px"><label>Style notes for this resource</label><textarea data-b="style.notes" style="min-height:80px" placeholder="e.g. use the character on slide 1 only, no gradients…"></textarea></div>
    <h2 style="margin-top:24px">Brand kit</h2>
    <div class="field"><select id="bk">${L.brandKits.map((k) => `<option value="${k.id}" ${B.brandKit.id === k.id ? "selected" : ""}>${esc(k.name)}</option>`).join("")}</select></div>
    ${(() => { const k = L.brandKits.find((x) => x.id === B.brandKit.id); return k ? `<div class="row wrap" style="margin-top:10px"><div class="palette">${(k.colors || []).map((c) => `<i style="background:${c}" title="${c}"></i>`).join("")}</div><span class="muted sm">${esc((k.fonts || []).join(" · "))}</span></div><p class="muted sm">${esc(k.desc || "")}</p>` : ""; })()}
    <div class="field"><label>Brand notes for this resource</label><textarea data-b="brandKit.notes" style="min-height:60px"></textarea></div>
    <div class="row" style="margin-top:16px"><button class="btn pri" data-act="btab" data-v="formats">Next: Formats →</button></div></div>`;
  bind(el); $("#bk").onchange = (e) => { B.brandKit.id = e.target.value; dirty(); paneBuild(); };
}
function ratioBox(f) { if (!f.w) return `<i style="width:20px;height:24px"></i>`; const k = 26 / Math.max(f.w, f.h); return `<i style="width:${Math.round(f.w * k)}px;height:${Math.round(f.h * k)}px"></i>`; }
function paneFormats(el) {
  const F = S.library.formats; const groups = [...new Set(F.map((f) => f.group || "Other"))];
  el.innerHTML = `<div class="glass pane"><h2>Formats</h2><p class="lead">Tick every format you need. One click exports all of them together.</p>
    <div class="row wrap" style="margin-bottom:14px"><button class="btn sm" data-act="fpreset" data-v="social">All social images</button><button class="btn sm" data-act="fpreset" data-v="fb">Facebook set (4:5 + 1:1 + link)</button><button class="btn sm" data-act="fpreset" data-v="all">Everything</button><button class="btn sm ghost" data-act="fpreset" data-v="none">Clear</button><span class="muted sm">${B.formats.length} selected</span></div>
    ${groups.map((g) => `<div class="lbl" style="margin:16px 0 8px">${esc(g)}</div><div class="fmtgrid">${F.filter((f) => (f.group || "Other") === g).map((f) => `<div class="fmt ${B.formats.includes(f.id) ? "on" : ""}" data-act="ftoggle" data-v="${f.id}"><div class="rt">${ratioBox(f)}</div><div><b>${esc(f.label)}</b><small>${f.w ? `${f.w} × ${f.h} px` : f.kind}</small></div></div>`).join("")}</div>`).join("")}
    <details class="fold"><summary>Add a custom size</summary><div class="row wrap" style="margin-top:10px"><input type="text" id="cf-name" placeholder="Name (e.g. Telegram 4:3)" style="max-width:260px"><input type="number" id="cf-w" placeholder="Width" style="max-width:110px"><input type="number" id="cf-h" placeholder="Height" style="max-width:110px"><button class="btn sm" data-act="addfmt">Add</button></div></details>
    <div class="hint" style="margin-top:18px">Slides are designed once and re-flowed to every size. Sizes far from the main one (for example 9:16 or 16:9 from a 4:5 design) are worth a quick look in Results.</div>
    <div class="row" style="margin-top:16px"><button class="btn pri" data-act="btab" data-v="make">Next: Generate →</button></div></div>`;
}
async function saveFormatPreset(v) {
  const F = S.library.formats;
  B.formats = v === "none" ? [] : v === "all" ? F.map((f) => f.id) : v === "social" ? F.filter((f) => f.group === "Social images").map((f) => f.id) : ["fb-4x5", "sq-1x1", "fb-link-191"];
  dirty(); paneBuild();
}
function paneMake(el) {
  const issues = []; if (!B.content.trim() && !B.files.length) issues.push("No content yet (paste text or add files)."); if (!B.formats.length) issues.push("No format selected."); const st = S.library.styles.find((s) => s.id === B.style.id); if (st?.needsMode && !B.style.mode) issues.push("This style needs Light or Dark.");
  const src = BX.sourceOk, hasSrc = src.slides || src.document;
  el.innerHTML = `<div class="glass pane"><h2>Generate & export</h2>
    ${issues.map((i) => `<div class="warnbox e">${esc(i)}</div>`).join("")}
    <div class="list" style="margin-top:12px">
      <div class="step glass"><div class="no">1</div><div><b>Generate source with Claude</b><div class="muted sm">Reads your content + style + brand and writes <code>slides.html</code> / <code>document.html</code>. ${hasSrc ? `<span style="color:#9fe8c3">Source ready (${[src.slides && "slides", src.document && "document"].filter(Boolean).join(" + ")}).</span>` : ""}</div></div><div class="row"><button class="btn pri" data-act="gen" ${issues.length || S.running.length ? "disabled" : ""}>${ic("bolt")} ${hasSrc ? "Regenerate" : "Generate"}</button></div></div>
      <div class="step glass"><div class="no">2</div><div><b>Export all ${B.formats.length} selected format(s)</b><div class="muted sm">PNG sizes, PDF, HTML site and ZIP together, saved to ${esc(BX.out)}${S.settings.autoDrive ? " and copied to Drive" : ""}.</div></div><div class="row"><button class="btn pri" data-act="exp" ${!hasSrc || !B.formats.length || S.running.length ? "disabled" : ""}>${ic("up")} Export</button></div></div>
    </div>
    <div class="row wrap" style="margin-top:12px"><button class="btn sm" data-act="opensrc" ${hasSrc ? "" : "disabled"}>${ic("folder")} Open source folder</button><button class="btn sm" data-act="prevsrc" ${src.slides ? "" : "disabled"}>${ic("eye")} Preview slides.html</button><span class="muted sm">You can edit the source by hand, then press Export again.</span></div>
    <h3 style="margin-top:20px">Log ${job ? `<span class="chip ${job.status === "done" ? "exported" : job.status === "failed" ? "failed" : "generating"}">${esc(job.status)} · ${job.seconds || 0}s</span>` : ""}</h3>
    <div class="log" id="log">${job ? job.lines.map(logLine).join("") : `<div class="muted">Nothing running.</div>`}</div>
    ${job?.status === "running" ? `<div class="row" style="margin-top:10px"><div class="prog grow"><i></i></div><button class="btn sm danger" data-act="stopjob">Stop</button></div>` : ""}</div>`;
}
const logLine = (l) => `<div class="l ${l.type}"><span class="muted">${new Date(l.t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span><span>${esc(l.text)}</span></div>`;
function startPoll(id, buildId) {
  job = { id, since: 0, lines: [], status: "running", buildId, seconds: 0 }; clearInterval(pollT);
  const tick = async () => {
    try {
      const r = await api(`/api/jobs/${id}?since=${job.since}`); job.lines.push(...r.lines); job.since = r.next; job.status = r.status; job.seconds = r.seconds;
      const lg = $("#log"); if (lg && btab === "make") { lg.insertAdjacentHTML("beforeend", r.lines.map(logLine).join("")); lg.scrollTop = lg.scrollHeight; }
      if (r.status !== "running") { clearInterval(pollT); await refresh(); if (B && B.id === buildId) { await loadBuild(buildId); if (r.status === "done" && job.lines.some((l) => /Exported/.test(l.text))) btab = "results"; } renderRail(); if (route.name === "build") render(); toast(r.status === "done" ? "Finished" : "Job " + r.status, r.status !== "done"); }
    } catch {}
  };
  pollT = setInterval(tick, 1100); tick();
}
async function paneResults(el) {
  const outs = B.outputs || [];
  if (!outs.length) { el.innerHTML = `<div class="glass pane"><h2>Results</h2><p class="lead">Nothing exported yet. Generate and export first.</p></div>`; return; }
  const fl = (await api(`/api/builds/${B.id}/files`)).files; const map = Object.fromEntries(fl.map((f) => [f.rel.replace(/\\/g, "/"), f]));
  window.__bf = fl;
  const hubId = BX.build.hubItemId;
  el.innerHTML = `<div class="glass pane"><div class="row sp wrap"><h2>Results & links</h2><div class="row wrap"><button class="btn sm" data-act="openout">${ic("folder")} PC folder</button><button class="btn sm" data-act="opendriveb" ${BX.driveOk ? "" : "disabled"}>${ic("cloud")} Drive folder</button><button class="btn sm" data-act="syncdrive">${ic("up")} ${BX.driveOk ? "Re-copy to Drive" : "Copy to Drive"}</button><button class="btn sm" data-act="copyall">${ic("copy")} Copy all links</button>${hubId ? `<button class="btn sm" data-act="tohub" data-id="${hubId}">${ic("hub")} In hub</button>` : ""}</div></div>
    <div class="muted sm" style="margin:6px 0 14px">PC: ${esc(BX.out)}<br>Drive: ${esc(BX.drive)} ${BX.driveOk ? "" : "(not copied yet)"}</div>
    ${outs.map((o) => `<div class="lbl" style="margin:18px 0 8px">${esc(o.label)} <span class="muted">· ${o.files.length} file(s)${o.w ? ` · ${o.w}×${o.h}` : ""}</span></div>
      ${o.kind === "png" ? `<div class="outgrid">${o.files.map((f) => { const x = map[f]; return `<div class="outimg"><img src="/file?p=${encodeURIComponent(x?.path || "")}" data-act="ofilep" data-p="${esc(x?.path || "")}" loading="lazy"><div class="acts"><button class="btn sm" data-act="ofilep" data-p="${esc(x?.path || "")}">Open</button><button class="btn sm" data-act="cpath" data-p="${esc(x?.path || "")}" title="Copy PC path">${ic("copy")}</button><button class="btn sm" data-act="cpath" data-p="${esc(x?.drivePath || "")}" title="Copy Drive path" ${x?.driveOk ? "" : "disabled"}>${ic("cloud")}</button></div></div>`; }).join("")}</div>`
      : `<table class="ftable">${o.files.slice(0, 40).map((f) => { const x = map[f]; return `<tr><td class="n">${esc(f)}<div class="muted xs">${x ? kb(x.size) : ""}</div></td><td><div class="acts"><button class="btn sm" data-act="ofilep" data-p="${esc(x?.path || "")}">Open</button><button class="btn sm" data-act="rfilep" data-p="${esc(x?.path || "")}">Show</button><button class="btn sm" data-act="cpath" data-p="${esc(x?.path || "")}">${ic("copy")} PC</button><button class="btn sm" data-act="cpath" data-p="${esc(x?.drivePath || "")}" ${x?.driveOk ? "" : "disabled"}>${ic("copy")} Drive</button><button class="btn sm" data-act="openurlv" data-v="${esc(x?.web || "")}">${ic("web")}</button></div></td></tr>`; }).join("")}${o.files.length > 40 ? `<tr><td class="muted">…and ${o.files.length - 40} more in the folder</td></tr>` : ""}</table>`}`).join("")}
  </div>`;
}

// ---------- LIBRARY ----------
function renderLibrary(top, view) {
  const L = S.library;
  top.innerHTML = `<div class="grow"><h1>Styles & Brand</h1><div class="muted sm">The look, brand guideline and output sizes the Builder uses.</div></div><button class="btn pri" data-act="newlib">${ic("plus")} New ${libTab === "styles" ? "style" : libTab === "brand" ? "brand kit" : "size"}</button>`;
  view.innerHTML = `<div class="seg" style="margin-bottom:16px">${[["styles", "Styles"], ["brand", "Brand kits"], ["formats", "Formats / sizes"]].map(([k, l]) => `<button class="${libTab === k ? "on o" : ""}" data-act="libtab" data-v="${k}">${l}</button>`).join("")}</div>
  ${libTab === "styles" ? `<div class="hub-grid">${L.styles.map((s) => `<div class="hcard glass" data-act="editlib" data-k="styles" data-id="${s.id}"><div class="row sp"><div class="t">${esc(s.name)}</div>${s.builtin ? `<span class="chip">built-in</span>` : ""}</div><div class="muted sm">${esc(s.desc || "")}</div><div class="muted xs">${esc((s.rules || "").slice(0, 160))}…</div>${s.refs?.length ? `<div class="muted xs">${s.refs.length} reference image(s)</div>` : ""}</div>`).join("")}</div>`
   : libTab === "brand" ? `<div class="hub-grid">${L.brandKits.map((k) => `<div class="hcard glass" data-act="editlib" data-k="brandKits" data-id="${k.id}"><div class="row sp"><div class="t">${esc(k.name)}</div>${k.builtin ? `<span class="chip">built-in</span>` : ""}</div><div class="palette">${(k.colors || []).map((c) => `<i style="background:${c}"></i>`).join("")}</div><div class="muted sm">${esc((k.fonts || []).join(" · "))}</div><div class="muted xs">${esc(k.desc || "")}</div></div>`).join("")}</div>`
   : `<div class="fmtgrid">${L.formats.map((f) => `<div class="fmt" data-act="${f.builtin ? "" : "editlib"}" data-k="formats" data-id="${f.id}"><div class="rt">${ratioBox(f)}</div><div><b>${esc(f.label)}</b><small>${f.w ? `${f.w} × ${f.h}` : f.kind} · ${esc(f.group || "")}${f.builtin ? " · built-in" : " · custom (click to delete)"}</small></div></div>`).join("")}</div>`}`;
}
function libModal(kind, id) {
  const L = S.library; const cur = id ? L[kind].find((x) => x.id === id) : null; const isNew = !cur;
  if (kind === "styles") {
    const s = cur || { id: "style-" + Date.now().toString(36), name: "", desc: "", rules: "", spec: "", needsMode: false, refs: [] };
    window.__st = JSON.parse(JSON.stringify(s));
    modal(`<div class="row sp"><h2>${isNew ? "New style" : "Edit style"}</h2><button class="btn sm ghost" data-act="mclose">${ic("x")}</button></div><div class="col">
      <div class="field"><label>Name</label><input type="text" id="l-name" value="${esc(s.name)}"></div>
      <div class="field"><label>One-line description</label><input type="text" id="l-desc" value="${esc(s.desc || "")}"></div>
      <div class="field"><label>Style rules (what makes this look this look: colours, shapes, type, do / don't)</label><textarea id="l-rules" style="min-height:150px">${esc(s.rules || "")}</textarea></div>
      <div class="field"><label>Spec / guideline file path (optional, Claude reads it)</label><div class="pathrow"><input type="text" id="l-spec" value="${esc(s.spec || "")}"><button class="btn sm" data-act="browsefile" data-t="l-spec">File</button><span></span></div></div>
      <label class="row"><span class="sw"><input type="checkbox" id="l-mode" ${s.needsMode ? "checked" : ""}><span></span></span> Must choose Light / Dark per resource</label>
      <div class="field"><label>Reference images / files (any examples of this look)</label><div class="drop" id="refdrop">Drop images here or <button class="btn sm" data-act="refpick">Browse</button></div><div id="reflist"></div></div>
      <div class="row"><button class="btn pri" data-act="savelib" data-k="styles">Save style</button>${!isNew && !s.builtin ? `<button class="btn danger" data-act="dellib" data-k="styles" data-id="${s.id}">Delete</button>` : ""}</div></div>`);
    drawRefs();
    const d = $("#refdrop"); ["dragenter", "dragover"].forEach((ev) => d.addEventListener(ev, (e) => { e.preventDefault(); d.classList.add("over"); })); ["dragleave", "drop"].forEach((ev) => d.addEventListener(ev, (e) => { e.preventDefault(); d.classList.remove("over"); }));
    d.addEventListener("drop", async (e) => { for (const f of e.dataTransfer.files) await uploadRef(f); drawRefs(); });
  } else if (kind === "brandKits") {
    const k = cur || { id: "brand-" + Date.now().toString(36), name: "", colors: [], fonts: [], desc: "", guideline: "" };
    window.__st = JSON.parse(JSON.stringify(k));
    modal(`<div class="row sp"><h2>${isNew ? "New brand kit" : "Edit brand kit"}</h2><button class="btn sm ghost" data-act="mclose">${ic("x")}</button></div><div class="col">
      <div class="field"><label>Name</label><input type="text" id="l-name" value="${esc(k.name)}"></div>
      <div class="field"><label>Colours (hex, comma separated)</label><input type="text" id="l-colors" value="${esc((k.colors || []).join(", "))}"></div>
      <div class="field"><label>Fonts (comma separated)</label><input type="text" id="l-fonts" value="${esc((k.fonts || []).join(", "))}"></div>
      <div class="field"><label>Short description / logo rule</label><input type="text" id="l-desc" value="${esc(k.desc || "")}"></div>
      <div class="field"><label>Brand guideline (paste the full text; Claude follows it)</label><textarea id="l-guide" style="min-height:220px">${esc(k.guideline || "")}</textarea></div>
      <div class="row"><button class="btn pri" data-act="savelib" data-k="brandKits">Save brand kit</button>${!isNew && !k.builtin ? `<button class="btn danger" data-act="dellib" data-k="brandKits" data-id="${k.id}">Delete</button>` : ""}</div></div>`);
  } else {
    if (cur) { if (confirm(`Delete custom size "${cur.label}"?`)) { S.library.formats = S.library.formats.filter((f) => f.id !== id); api("/api/library", "PUT", { formats: S.library.formats }).then(refresh).then(render); } return; }
    modal(`<div class="row sp"><h2>New size</h2><button class="btn sm ghost" data-act="mclose">${ic("x")}</button></div><div class="col"><div class="field"><label>Name</label><input type="text" id="l-name" placeholder="e.g. Telegram post"></div><div class="two"><div class="field"><label>Width px</label><input type="number" id="l-w" value="1080"></div><div class="field"><label>Height px</label><input type="number" id="l-h" value="1080"></div></div><div class="row"><button class="btn pri" data-act="savelib" data-k="formats">Add size</button></div></div>`);
  }
}
async function uploadRef(f) { const r = await fetch(`/api/library/upload?id=${encodeURIComponent(window.__st.id)}&name=${encodeURIComponent(f.name)}`, { method: "POST", body: f }); const j = await r.json(); (window.__st.refs ||= []).push({ path: j.path, note: "" }); }
function drawRefs() { const l = $("#reflist"); if (!l) return; l.innerHTML = (window.__st.refs || []).map((r, k) => `<div class="refrow">${/\.(png|jpe?g|webp|gif)$/i.test(r.path) ? `<img src="/file?p=${encodeURIComponent(r.path)}">` : `<span class="muted">file</span>`}<input type="text" placeholder="What to take from this reference" value="${esc(r.note || "")}" data-ref="${k}"><button class="btn sm ghost" data-act="rmref" data-k="${k}">${ic("x")}</button></div>`).join(""); $$("[data-ref]", l).forEach((i) => (i.oninput = () => (window.__st.refs[+i.dataset.ref].note = i.value))); }

// ---------- SETTINGS ----------
function renderSettings(top, view) {
  const s = S.settings, e = S.env; top.innerHTML = `<div class="grow"><h1>Settings</h1></div>`;
  const row = (l, k, browse) => `<div class="field"><label>${l}</label><div class="pathrow"><input type="text" data-s="${k}" value="${esc(s[k] ?? "")}">${browse ? `<button class="btn sm" data-act="browses" data-k="${k}">Browse</button>` : "<span></span>"}<button class="btn sm" data-act="openpathv" data-v="${esc(s[k] ?? "")}">${ic("folder")}</button></div></div>`;
  view.innerHTML = `<div class="glass pane"><h2>Locations</h2><p class="lead">New builds are written to the PC folder and copied to the Drive folder. Both are listed in the hub.</p>
    <div class="col">${row("PC folder for new builds", "localRoot", true)}${row("Google Drive folder (synced on this PC)", "driveDir", true)}
    <div class="two"><div class="field"><label>Sub-folder inside Drive folder</label><input type="text" data-s="driveSub" value="${esc(s.driveSub)}"></div><div class="field"><label>Drive root web link</label><input type="text" data-s="driveRootUrl" value="${esc(s.driveRootUrl)}"></div></div>
    <label class="row"><span class="sw"><input type="checkbox" data-s="autoDrive" ${s.autoDrive ? "checked" : ""}><span></span></span> Copy every export to Drive automatically</label></div>
    <h2 style="margin-top:24px">Claude Code</h2><div class="col"><div class="two"><div class="field"><label>Model (empty = default)</label><input type="text" data-s="model" value="${esc(s.model)}" placeholder="e.g. sonnet"></div><div class="field"><label>Thinking effort (empty = default)</label><input type="text" data-s="effort" value="${esc(s.effort)}" placeholder="low / medium / high"></div></div>
    <div class="field"><label>Claude executable (empty = auto-detect)</label><input type="text" data-s="claudePath" value="${esc(s.claudePath)}"></div></div>
    <h2 style="margin-top:24px">Environment</h2><div class="kv">${[["Claude", e.claude], ["Python", e.python], ["Playwright", e.playwright], ["Chromium", e.chrome], ["FFmpeg", e.ffmpeg], ["Drive", e.driveOk ? s.driveDir : ""]].map(([k, v]) => `<div><span class="muted xs">${k}</span><b style="font-size:12.5px;word-break:break-all;color:${v ? "var(--cream)" : "var(--bad)"}">${v ? esc(String(v).slice(-46)) : "missing"}</b></div>`).join("")}</div>
    <p class="muted sm">Data folder: ${esc(e.dataDir)}</p><div class="row"><button class="btn danger" data-act="quit">Quit app</button></div></div>`;
  $$("[data-s]", view).forEach((el) => { const k = el.dataset.s; const h = () => { S.settings[k] = el.type === "checkbox" ? el.checked : el.value; clearTimeout(window.__sT); window.__sT = setTimeout(() => api("/api/settings", "PUT", S.settings).catch((x) => toast(x.message, true)), 400); }; el.oninput = h; el.onchange = h; });
}

// ---------- actions ----------
const files = () => window.__files || [];
const A = {
  go: (el) => go(el.dataset.to), mclose: () => closeModal(),
  ftype: (el) => { fil.type = el.dataset.v; render(); },
  detail: (el) => showDetail(el.dataset.id),
  openlocal: (el) => openPath(item(el.dataset.id).local), opendrive: (el) => openPath(item(el.dataset.id).drive),
  driveweb: (el) => openUrl(item(el.dataset.id).driveWeb),
  copyloc: (el) => { const i = item(el.dataset.id); copy([i.title, "PC: " + (i.local || "-"), "Drive: " + (i.drive || "-"), "Web: " + i.driveWeb].join("\n"), "Copied location"); },
  additem: () => addItemModal(), scan: () => scanModal(),
  browse: async (el) => { const p = (await pick("folder"))[0]; if (p) $("#" + el.dataset.t).value = p; },
  browsefile: async (el) => { const p = (await pick("file"))[0]; if (p) $("#" + el.dataset.t).value = p; },
  browses: async (el) => { const p = (await pick("folder"))[0]; if (p) { S.settings[el.dataset.k] = p; await api("/api/settings", "PUT", S.settings); render(); } },
  openpath: (el) => openPath($("#" + el.dataset.t).value), openpathv: (el) => openPath(el.dataset.v), openurl: (el) => openUrl($("#" + el.dataset.t).value), openurlv: (el) => openUrl(el.dataset.v),
  doadd: async () => { const t = $("#n-title").value.trim(); if (!t) return toast("Give it a title", true); await api("/api/items", "POST", { title: t, type: $("#n-type").value, tags: $("#n-tags").value.split(",").map((s) => s.trim()).filter(Boolean), local: $("#n-local").value.trim(), drive: $("#n-drive").value.trim(), url: $("#n-url").value.trim() }); await refresh(); closeModal(); render(); toast("Added"); },
  doscan: async () => { const r = await api("/api/scan", "POST", { root: $("#s-root").value.trim(), tags: $("#s-tags").value.split(",").map((s) => s.trim()).filter(Boolean) }).catch((e) => toast(e.message, true)); if (r) { await refresh(); closeModal(); render(); toast(`Added ${r.added} resource(s)`); } },
  saveitem: (el) => saveItem(el.dataset.id).catch((e) => toast(e.message, true)),
  rmitem: async (el) => { if (!confirm("Remove from the hub? Files are NOT deleted.")) return; await api("/api/items/" + el.dataset.id, "DELETE"); await refresh(); closeModal(); render(); },
  poster: async (el) => { await api(`/api/items/${el.dataset.id}/poster`, "POST", {}); await refresh(); showDetail(el.dataset.id); render(); },
  sync: async (el) => { toast("Copying to Drive…"); try { const r = await api(`/api/items/${el.dataset.id}/sync`, "POST", {}); await refresh(); toast("Copied to " + r.to); showDetail(el.dataset.id); render(); } catch (e) { toast(e.message, true); } },
  ofile: (el) => openPath(files()[+el.dataset.p].path), rfile: (el) => openPath(files()[+el.dataset.p].path, "reveal"),
  cfile: (el) => copy(files()[+el.dataset.p].path, "PC path"), cdrive: (el) => { const f = files()[+el.dataset.p]; copy(f.otherPath || f.path, "Drive path"); }, wfile: (el) => openUrl(files()[+el.dataset.p].web),
  newbuild: () => newBuild(),
  donewbuild: async () => { const n = $("#nb-name").value.trim() || "Untitled resource"; const r = await api("/api/builds", "POST", { name: n }); await refresh(); closeModal(); B = null; go("b/" + r.build.id); },
  openbuild: (el) => { B = null; go("b/" + el.dataset.id); },
  tohub: (el) => { fil.q = ""; go("hub"); setTimeout(() => showDetail(el.dataset.id), 120); },
  delbuild: async () => { if (!confirm("Delete this build's working files? Exported files stay where they are.")) return; await api("/api/builds/" + B.id, "DELETE"); B = null; await refresh(); go("builder"); },
  btab: (el) => { btab = el.dataset.v; renderBuild($("#top"), $("#view")); },
  bset: (el) => { const p = el.dataset.p.split("."); let o = B; for (const k of p.slice(0, -1)) o = o[k]; o[p.at(-1)] = el.dataset.v; dirty(); paneBuild(); },
  ftoggle: (el) => { const v = el.dataset.v; B.formats = B.formats.includes(v) ? B.formats.filter((x) => x !== v) : [...B.formats, v]; dirty(); paneBuild(); },
  fpreset: (el) => saveFormatPreset(el.dataset.v),
  addfmt: async () => { const n = $("#cf-name").value.trim(), w = +$("#cf-w").value, h = +$("#cf-h").value; if (!n || !w || !h) return toast("Name, width and height needed", true); const f = { id: "c-" + w + "x" + h + "-" + Date.now().toString(36), label: `${n} ${w}×${h}`, kind: "png", w, h, ratio: `${w}:${h}`, group: "Custom sizes" }; await api("/api/library", "PUT", { formats: [...S.library.formats.filter((x) => !x.builtin), f] }); await refresh(); B.formats.push(f.id); dirty(); paneBuild(); },
  addfiles: async () => { const ps = await pick("file"); if (!ps.length) return; const r = await api(`/api/builds/${B.id}/addpath`, "POST", { paths: ps }); B = r.build; paneBuild(); },
  rmfile: async (el) => { const r = await api(`/api/builds/${B.id}/rmfile`, "POST", { name: el.dataset.n }); B = r.build; paneBuild(); },
  gen: async () => { await saveBuild(); try { const r = await api(`/api/builds/${B.id}/generate`, "POST"); await refresh(); await loadBuild(B.id); startPoll(r.job, B.id); renderRail(); paneBuild(); } catch (e) { toast(e.message, true); } },
  exp: async () => { await saveBuild(); try { const r = await api(`/api/builds/${B.id}/export`, "POST", { formats: B.formats }); await refresh(); startPoll(r.job, B.id); renderRail(); paneBuild(); } catch (e) { toast(e.message, true); } },
  stopjob: async () => { await api(`/api/jobs/${job.id}/stop`, "POST"); },
  opensrc: () => openPath(BX.srcDir), prevsrc: () => window.open("/file?p=" + encodeURIComponent(BX.srcDir + "\\slides.html"), "_blank"),
  openout: () => openPath(BX.out), opendriveb: () => openPath(BX.drive), syncdrive: async () => { try { const r = await api(`/api/builds/${B.id}/drive`, "POST"); await loadBuild(B.id); await refresh(); toast(r.ok ? "Copied to Drive" : "Drive not available", !r.ok); paneBuild(); } catch (e) { toast(e.message, true); } },
  ofilep: (el) => el.dataset.p && openPath(el.dataset.p), rfilep: (el) => el.dataset.p && openPath(el.dataset.p, "reveal"), cpath: (el) => el.dataset.p && copy(el.dataset.p, "Path"),
  copyall: () => { const L = [`${B.name}`, `PC folder: ${BX.out}`, `Drive folder: ${BX.drive}`, `Drive (web) search: https://drive.google.com/drive/search?q=${encodeURIComponent(B.slug)}`, ""]; for (const f of window.__bf || []) L.push(`${f.rel}\n  PC: ${f.path}\n  Drive: ${f.driveOk ? f.drivePath : "(not copied)"}`); copy(L.join("\n"), "All links copied"); },
  libtab: (el) => { libTab = el.dataset.v; render(); }, newlib: () => libModal(libTab === "brand" ? "brandKits" : libTab, null), editlib: (el) => libModal(el.dataset.k, el.dataset.id),
  refpick: async () => { const ps = await pick("file"); for (const p of ps) (window.__st.refs ||= []).push({ path: p, note: "" }); drawRefs(); },
  rmref: (el) => { window.__st.refs.splice(+el.dataset.k, 1); drawRefs(); },
  dellib: async (el) => { if (!confirm("Delete this?")) return; const k = el.dataset.k; S.library[k] = S.library[k].filter((x) => x.id !== el.dataset.id); await api("/api/library", "PUT", { [k]: S.library[k] }); await refresh(); closeModal(); render(); },
  savelib: async (el) => {
    const k = el.dataset.k; let o;
    if (k === "formats") { const n = $("#l-name").value.trim(), w = +$("#l-w").value, h = +$("#l-h").value; if (!n || !w || !h) return toast("Fill all fields", true); o = { id: "c-" + w + "x" + h + "-" + Date.now().toString(36), label: `${n} ${w}×${h}`, kind: "png", w, h, ratio: `${w}:${h}`, group: "Custom sizes" }; }
    else if (k === "styles") { o = { ...window.__st, name: $("#l-name").value.trim(), desc: $("#l-desc").value.trim(), rules: $("#l-rules").value, spec: $("#l-spec").value.trim(), needsMode: $("#l-mode").checked }; if (!o.name) return toast("Name needed", true); if (o.builtin) o.edited = true; }
    else { o = { ...window.__st, name: $("#l-name").value.trim(), colors: $("#l-colors").value.split(",").map((s) => s.trim()).filter(Boolean), fonts: $("#l-fonts").value.split(",").map((s) => s.trim()).filter(Boolean), desc: $("#l-desc").value.trim(), guideline: $("#l-guide").value }; if (!o.name) return toast("Name needed", true); if (o.builtin) o.edited = true; }
    const list = S.library[k].filter((x) => x.id !== o.id); list.push(o);
    await api("/api/library", "PUT", { [k]: list.filter((x) => k === "formats" ? !x.builtin : (!x.builtin || x.edited)) }); await refresh(); closeModal(); render(); toast("Saved");
  },
  quit: async () => { if (confirm("Quit the Resource Hub app?")) { await api("/api/quit", "POST").catch(() => {}); document.body.innerHTML = "<p style='padding:40px;color:#fff'>Closed. You can close this window.</p>"; } },
};
document.addEventListener("click", (e) => { if (e.target.classList?.contains("modal")) return closeModal(); const el = e.target.closest("[data-act]"); if (!el) return; const fn = A[el.dataset.act]; if (fn) { e.preventDefault(); Promise.resolve(fn(el)).catch((x) => toast(x.message, true)); } });
window.addEventListener("hashchange", async () => { parseRoute(); if (route.name !== "build") B = null; await refresh().catch(() => {}); render(); });
(async () => { parseRoute(); try { await refresh(); } catch { document.body.innerHTML = "<p style='padding:40px;color:#fff'>Open this app from its desktop shortcut.</p>"; return; } render(); if (S.running?.length) startPoll(S.running[0].id, S.running[0].buildId); })();
