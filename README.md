# Uddhar Resource Hub v1

One app for everything Uddhar produces.

- **Resource Hub** (gallery): every reel, carousel, guide, HTML page and image in one place. Each card shows whether it exists **on this PC** and **on Google Drive**, with one-click buttons: open the PC folder, open the Drive folder, open in Google Drive (browser), copy paths/link. Click a card for all files inside, each with Open / Show / Copy PC path / Copy Drive path / Find in Drive.
- **Builder**: dump content in any format (text, PDF, Word, images, sheets, links), choose a style + brand kit, tick any number of output formats, and get all of them at once, saved on the PC, copied to Drive, and registered in the Hub.
- **Styles & Brand**: styles (with reference images and rules), brand kits (colours, fonts, full guideline text), and the output size catalogue (add your own sizes).

## Run
`Install-Resource-Hub.cmd` (once) creates the Desktop and Start Menu shortcut "Uddhar Resource Hub". Or: `node server.mjs --open` (port 4195; `URH_PORT`, `URH_DATA` override port and data folder).

Needs Node.js. The exporter needs Python + Playwright (`pip install playwright`, `python -m playwright install chromium`). The Builder's Generate step needs the Claude Code CLI signed in. The Hub gallery works without them.

## How a build works
1. **Content**: name, language, what you want (slides / A4 document / both), pasted text, uploaded files with a "what to take" note, links.
2. **Style & Brand**: pick a style (Light/Dark where required) and a brand kit.
3. **Formats**: tick sizes: Facebook/Instagram 4:5, square, story 9:16, link/OG 1.91:1, LinkedIn, X 16:9, YouTube thumbnail, PDF of slides, PDF A4, HTML site, ZIP of everything. Custom sizes can be added.
4. **Generate**: Claude Code reads `brief.md` (content + style + brand) and writes the source: `source/slides.html` (and/or `document.html`). Slides use a `--u` unit so one design re-flows to every size. You can edit the source by hand.
5. **Export**: Playwright renders every ticked format together to `<PC folder>\<slug>\<format>\...`, then copies to `<Drive folder>\Resources\<slug>\` and registers the build in the Hub.
6. **Results & links**: previews, per-file Open / Show / Copy PC path / Copy Drive path / Drive search link, "Copy all links".

## Data
`Documents\Uddhar Resource Hub\`: `settings.json`, `hub.json` (resource list), `library\`, `builds\<id>\{build.json, brief.md, uploads\, source\, logs}`.
"Remove from hub" and "Delete build" never delete exported files on the PC or Drive.

## Notes
- Google Drive: paths come from the Drive for desktop mount (default `H:\My Drive\Projects_Shahriar`). Web links: paste an exact folder link on a resource, otherwise the button opens a Drive search for the name.
- Sizes far from the design's main ratio (for example 9:16 or 16:9 from a 4:5 design) should be checked in Results.
- Security: listens on 127.0.0.1 only, checks the Host header, API needs a cookie issued to the app page.

## Why this exists
Built to remove manual, repetitive work from a marketing and content team's production flow. Before, every reel, carousel and guide lived in scattered folders on one PC and one Google Drive, and each output size (Facebook 4:5, story 9:16, LinkedIn, YouTube thumbnail, A4 PDF) was rebuilt by hand. The Hub gives one searchable gallery with PC and Drive locations one click away, and the Builder turns a single content dump into every format in one pass, with brand kit and style applied consistently. Companion app: Claude Video Maker (project-based reel builder), in the [uddhar-discrete-math-reels](https://github.com/ShahriarAbir86/uddhar-discrete-math-reels) repo under `app/`.

## Public copy
Personal Google Drive links and folder ids were removed from this public copy. Set your own Drive folder in Settings; the seeded gallery entries only appear for paths that exist on your machine.
