# Requirements

The installer (`install.ps1`, or the `*-Setup.exe`) runs `Install-Requirements.ps1`, which checks and installs all of this for you with winget/npm/pip. You can also run it alone: `powershell -ExecutionPolicy Bypass -File Install-Requirements.ps1`.

| Need | Why | Installed as |
|---|---|---|
| Windows 10/11 + winget | installer | built in |
| Node.js LTS | runs the app | `winget install OpenJS.NodeJS.LTS` |
| Git for Windows | render scripts (bash), style fetch | `winget install Git.Git` |
| Python 3.12+ | PNG/PDF export, style thumbnails | `winget install Python.Python.3.12` |
| Python packages `pillow`, `playwright` + Chromium | exporter, thumbnails | `pip install --user pillow playwright`, `python -m playwright install chromium` |
| FFmpeg | posters, video thumbnails, rendering | `winget install Gyan.FFmpeg` |
| Claude Code CLI (signed in once) | AI generation | `npm i -g @anthropic-ai/claude-code`, then run `claude` once |
| NVIDIA GPU + driver (optional) | fast NVENC video render | otherwise set GPU to Auto/CPU in Settings |
| Internet on first setup | fetches the Lemo film styles | |

## Lemo film styles (99)
Fetched on each machine at install time from [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) into `~/lemo-opuscar` by `lemo_styles.py`, and the Claude Code plugin `lemo-opuscar@lemolab` is installed. They are not stored in this repo: the style prompts are CC BY-NC 4.0 (non-commercial, credit Lemomo). Refresh later with `python lemo_styles.py --kind <vm|rh|cs>`.
